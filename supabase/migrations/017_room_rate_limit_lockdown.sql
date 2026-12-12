-- Stackup Room: rate limiter eseguibile solo dal service role.
--
-- Stessa funzione della 015 (atomica, SECURITY DEFINER, search_path fissato),
-- più la revoca da PUBLIC che lì mancava: in Postgres ogni funzione è
-- eseguibile da PUBLIC per default, e anon/authenticated ne fanno parte, quindi
-- `REVOKE ... FROM anon, authenticated` da solo non toglieva nulla. Con
-- l'esecuzione aperta il client poteva azzerare o gonfiare il contatore di
-- un'altra chiave (es. login di un altro IP/email) e aggirare il rate limit.
--
-- Contiene SOLO la parte rate limit: la 015 attiva anche il gate "solo membri"
-- della community, che in produzione resta volutamente disattivato.
-- Rieseguibile.

CREATE OR REPLACE FUNCTION increment_rate_limit(
  p_key TEXT,
  p_window_ms INTEGER,
  p_max_requests INTEGER
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
  v_expires_at TIMESTAMPTZ;
  v_now CONSTANT TIMESTAMPTZ := NOW();
BEGIN
  -- Singola istruzione: niente race tra lettura e aggiornamento.
  INSERT INTO rate_limits (key, count, expires_at)
  VALUES (p_key, 1, v_now + (p_window_ms || ' milliseconds')::INTERVAL)
  ON CONFLICT (key) DO UPDATE
    SET count = CASE WHEN rate_limits.expires_at < v_now THEN 1 ELSE rate_limits.count + 1 END,
        expires_at = CASE
          WHEN rate_limits.expires_at < v_now THEN v_now + (p_window_ms || ' milliseconds')::INTERVAL
          ELSE rate_limits.expires_at
        END
  RETURNING count, expires_at INTO v_count, v_expires_at;

  IF v_count > p_max_requests THEN
    RETURN JSONB_BUILD_OBJECT(
      'allowed', false,
      'retryAfter', GREATEST(1, EXTRACT(EPOCH FROM (v_expires_at - v_now))::INTEGER),
      'count', v_count
    );
  END IF;

  IF random() < 0.01 THEN
    DELETE FROM rate_limits WHERE expires_at < v_now;
  END IF;

  RETURN JSONB_BUILD_OBJECT('allowed', true, 'count', v_count);
END;
$$;

REVOKE EXECUTE ON FUNCTION increment_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;
