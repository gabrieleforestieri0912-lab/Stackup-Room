-- Stackup Room: il client (anon key + JWT utente) può solo LEGGERE i propri dati.
--
-- Tutte le scritture passano dalle API Next.js, che usano il service role e
-- applicano validazione, gate membri, rate limit e controlli di ownership.
-- Le policy `FOR ALL` lasciavano invece scrivere direttamente via PostgREST
-- (/rest/v1/...), saltando le API:
--   * profiles: auth_method, email, handle, birth_date, onboarding_completed,
--     exp modificabili a piacere (bypass della ri-autenticazione, dei controlli
--     su handle ed età, della mappatura email -> account dell'OTP);
--   * chat_messages: audio_path impostato sul file di un altro utente, poi
--     cancellato dal server con il service role;
--   * ai_usage: riga cancellata = limite giornaliero del coach azzerato;
--   * ship_days: streak finti e migliaia di date future che svuotano la classifica;
--   * tasks/standups/goals/tracker_entries: righe inserite sulle startup di
--     altri utenti, che finivano nel contesto del loro coach AI.
--
-- Stato finale: per le tabelle sotto resta solo SELECT sulle proprie righe, e
-- i privilegi di scrittura di anon/authenticated vengono revocati (difesa in
-- profondità: anche una policy aggiunta per errore non basterebbe a scrivere).

-- ---------------------------------------------------------------------------
-- profiles: nessuna scrittura dal client
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_own_update" ON profiles;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON profiles FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tabelle Room: da FOR ALL a FOR SELECT (solo le proprie righe)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS ai_consents_owner ON ai_consents;
DROP POLICY IF EXISTS ai_consents_read ON ai_consents;
CREATE POLICY ai_consents_read ON ai_consents FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS startups_owner ON startups;
DROP POLICY IF EXISTS startups_read ON startups;
CREATE POLICY startups_read ON startups FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS tasks_owner ON tasks;
DROP POLICY IF EXISTS tasks_read ON tasks;
CREATE POLICY tasks_read ON tasks FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS standups_owner ON standups;
DROP POLICY IF EXISTS standups_read ON standups;
CREATE POLICY standups_read ON standups FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS blocks_owner ON time_blocks;
DROP POLICY IF EXISTS time_blocks_read ON time_blocks;
CREATE POLICY time_blocks_read ON time_blocks FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS goals_owner ON goals;
DROP POLICY IF EXISTS goals_read ON goals;
CREATE POLICY goals_read ON goals FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS ship_owner ON ship_days;
DROP POLICY IF EXISTS ship_days_read ON ship_days;
CREATE POLICY ship_days_read ON ship_days FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS chat_owner ON chat_messages;
DROP POLICY IF EXISTS chat_messages_read ON chat_messages;
CREATE POLICY chat_messages_read ON chat_messages FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS chatreact_owner ON chat_reactions;
DROP POLICY IF EXISTS chat_reactions_read ON chat_reactions;
CREATE POLICY chat_reactions_read ON chat_reactions FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS ftopic_owner ON forum_topics;
DROP POLICY IF EXISTS forum_topics_read ON forum_topics;
CREATE POLICY forum_topics_read ON forum_topics FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS fpost_owner ON forum_posts;
DROP POLICY IF EXISTS forum_posts_read ON forum_posts;
CREATE POLICY forum_posts_read ON forum_posts FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS freact_owner ON forum_reactions;
DROP POLICY IF EXISTS forum_reactions_read ON forum_reactions;
CREATE POLICY forum_reactions_read ON forum_reactions FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS net_owner ON network_posts;
DROP POLICY IF EXISTS network_posts_read ON network_posts;
CREATE POLICY network_posts_read ON network_posts FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS ev_owner ON events;
DROP POLICY IF EXISTS events_read ON events;
CREATE POLICY events_read ON events FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS rsvp_owner ON event_rsvps;
DROP POLICY IF EXISTS event_rsvps_read ON event_rsvps;
CREATE POLICY event_rsvps_read ON event_rsvps FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS blocks_owner ON blocks;
DROP POLICY IF EXISTS blocks_read ON blocks;
CREATE POLICY blocks_read ON blocks FOR SELECT USING (auth.uid() = blocker_id);

DROP POLICY IF EXISTS notif_owner ON notifications;
DROP POLICY IF EXISTS notifications_read ON notifications;
CREATE POLICY notifications_read ON notifications FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS ais_owner ON ai_sessions;
DROP POLICY IF EXISTS ai_sessions_read ON ai_sessions;
CREATE POLICY ai_sessions_read ON ai_sessions FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS aim_owner ON ai_messages;
DROP POLICY IF EXISTS ai_messages_read ON ai_messages;
CREATE POLICY ai_messages_read ON ai_messages FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS aiu_owner ON ai_usage;
DROP POLICY IF EXISTS ai_usage_read ON ai_usage;
CREATE POLICY ai_usage_read ON ai_usage FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS trackers_owner ON custom_trackers;
DROP POLICY IF EXISTS custom_trackers_read ON custom_trackers;
CREATE POLICY custom_trackers_read ON custom_trackers FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS entries_owner ON tracker_entries;
DROP POLICY IF EXISTS tracker_entries_read ON tracker_entries;
CREATE POLICY tracker_entries_read ON tracker_entries FOR SELECT USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Privilegi: nessuna scrittura per anon/authenticated sulle tabelle Room
-- ---------------------------------------------------------------------------
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON
  ai_consents, startups, tasks, standups, time_blocks, goals, ship_days,
  stripe_links, revenue_snapshots, github_cache, leaderboard_audit,
  chat_messages, chat_reactions, forum_topics, forum_posts, forum_reactions,
  network_posts, events, event_rsvps, reports, blocks, notifications,
  ai_sessions, ai_messages, ai_usage, feedback, custom_trackers,
  tracker_entries, stripe_keys, otp_codes
FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- Limite giornaliero del coach: prenotazione atomica
-- ---------------------------------------------------------------------------
-- Prima: lettura del contatore, chiamata al provider, poi incremento. Più
-- richieste in parallelo passavano tutte il controllo. Ora il posto si prenota
-- in un'unica istruzione PRIMA di chiamare il provider, e si restituisce se la
-- risposta fallisce.
CREATE OR REPLACE FUNCTION reserve_ai_message(p_user UUID, p_day DATE, p_limit INTEGER)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_used INTEGER;
BEGIN
  INSERT INTO ai_usage (user_id, day, messages)
  VALUES (p_user, p_day, 1)
  ON CONFLICT (user_id, day) DO UPDATE
    SET messages = ai_usage.messages + 1
    WHERE ai_usage.messages < p_limit
  RETURNING messages INTO v_used;

  IF v_used IS NULL OR v_used > p_limit THEN
    SELECT messages INTO v_used FROM ai_usage WHERE user_id = p_user AND day = p_day;
    RETURN JSONB_BUILD_OBJECT('ok', false, 'used', COALESCE(v_used, 0));
  END IF;
  RETURN JSONB_BUILD_OBJECT('ok', true, 'used', v_used);
END;
$$;

CREATE OR REPLACE FUNCTION release_ai_message(p_user UUID, p_day DATE)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE ai_usage SET messages = GREATEST(0, messages - 1)
  WHERE user_id = p_user AND day = p_day;
$$;

REVOKE EXECUTE ON FUNCTION reserve_ai_message(UUID, DATE, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION release_ai_message(UUID, DATE) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION reserve_ai_message(UUID, DATE, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION release_ai_message(UUID, DATE) TO service_role;
