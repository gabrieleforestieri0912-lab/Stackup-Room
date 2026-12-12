-- Verifica comportamentale RLS: due utenti non devono vedere i dati l'uno
-- dell'altro (tasks, chat_messages) e non devono poter scrivere per altri.

-- 0) Privilegi lasciati dalle migrazioni (prima di ri-concedere tutto sotto):
--    il client non deve avere privilegi di scrittura su profili e tabelle Room.
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles', 'tasks', 'standups', 'ship_days', 'chat_messages', 'ai_usage', 'tracker_entries', 'startups', 'room_subscriptions'] LOOP
    IF has_table_privilege('authenticated', t, 'INSERT')
       OR has_table_privilege('authenticated', t, 'UPDATE')
       OR has_table_privilege('authenticated', t, 'DELETE') THEN
      RAISE EXCEPTION 'FAIL privilegi: authenticated può ancora scrivere su %', t;
    END IF;
  END LOOP;
  RAISE NOTICE 'OK privilegi: nessuna scrittura client su profili e tabelle Room';

  -- Funzioni riservate al service role (attenzione al grant implicito a PUBLIC).
  IF has_function_privilege('anon', 'increment_rate_limit(text,integer,integer)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'increment_rate_limit(text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'FAIL privilegi: il client può eseguire increment_rate_limit';
  END IF;
  IF has_function_privilege('authenticated', 'reserve_ai_message(uuid,date,integer)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'release_ai_message(uuid,date)', 'EXECUTE') THEN
    RAISE EXCEPTION 'FAIL privilegi: il client può eseguire le funzioni del coach';
  END IF;
  RAISE NOTICE 'OK privilegi: rate limit e coach eseguibili solo dal service role';
END $$;

-- Da qui si simulano i GRANT di default di Supabase (ALL ad authenticated):
-- così si verifica che anche le sole policy RLS blocchino le scritture.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

INSERT INTO auth.users (id, email) VALUES
  ('11111111-1111-1111-1111-111111111111', 'a@test.it'),
  ('22222222-2222-2222-2222-222222222222', 'b@test.it')
ON CONFLICT DO NOTHING;

INSERT INTO profiles (id, email, name, auth_method) VALUES
  ('11111111-1111-1111-1111-111111111111', 'a@test.it', 'A', 'local')
ON CONFLICT DO NOTHING;
INSERT INTO ai_usage (user_id, day, messages) VALUES
  ('11111111-1111-1111-1111-111111111111', CURRENT_DATE, 20)
ON CONFLICT DO NOTHING;

INSERT INTO startups (id, user_id, name) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Startup A')
ON CONFLICT DO NOTHING;
INSERT INTO startups (id, user_id, name) VALUES
  ('bbbbbbbb-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'Startup B')
ON CONFLICT DO NOTHING;

INSERT INTO tasks (user_id, startup_id, title) VALUES
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 'task di A')
ON CONFLICT DO NOTHING;
INSERT INTO tasks (user_id, startup_id, title) VALUES
  ('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-0000-0000-0000-000000000002', 'task di B')
ON CONFLICT DO NOTHING;
INSERT INTO chat_messages (user_id, body) VALUES
  ('11111111-1111-1111-1111-111111111111', 'msg di A')
ON CONFLICT DO NOTHING;
INSERT INTO chat_messages (user_id, body) VALUES
  ('22222222-2222-2222-2222-222222222222', 'msg di B')
ON CONFLICT DO NOTHING;

SET ROLE authenticated;
SET request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

DO $$
DECLARE
  v_tasks INT;
  v_tasks_b INT;
  v_chat INT;
  v_chat_b INT;
BEGIN
  SELECT count(*) INTO v_tasks FROM tasks;
  SELECT count(*) INTO v_tasks_b FROM tasks WHERE user_id = '22222222-2222-2222-2222-222222222222';
  SELECT count(*) INTO v_chat FROM chat_messages;
  SELECT count(*) INTO v_chat_b FROM chat_messages WHERE user_id = '22222222-2222-2222-2222-222222222222';

  IF v_tasks <> 1 THEN RAISE EXCEPTION 'FAIL RLS tasks: utente A vede % righe (atteso 1)', v_tasks; END IF;
  IF v_tasks_b <> 0 THEN RAISE EXCEPTION 'FAIL RLS tasks: utente A vede dati di B (% righe)', v_tasks_b; END IF;
  IF v_chat <> 1 THEN RAISE EXCEPTION 'FAIL RLS chat: utente A vede % righe (atteso 1)', v_chat; END IF;
  IF v_chat_b <> 0 THEN RAISE EXCEPTION 'FAIL RLS chat: utente A vede messaggi di B (% righe)', v_chat_b; END IF;

  RAISE NOTICE 'OK RLS: tasks e chat_messages isolati per utente';
END $$;

-- Utente B non deve poter creare task per A
SET request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
DO $$
DECLARE
  v_seen INT;
BEGIN
  BEGIN
    INSERT INTO tasks (user_id, startup_id, title) VALUES ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 'task forgiato');
    RAISE EXCEPTION 'FAIL RLS: utente B ha potuto scrivere un task per A';
  EXCEPTION
    WHEN check_violation THEN RAISE NOTICE 'OK RLS: inserimento per altri utenti bloccato (check_violation)';
    WHEN insufficient_privilege THEN RAISE NOTICE 'OK RLS: inserimento per altri utenti bloccato (insufficient_privilege)';
  END;

  SELECT count(*) INTO v_seen FROM tasks WHERE title = 'task forgiato';
  IF v_seen <> 0 THEN RAISE EXCEPTION 'FAIL RLS: il task forgiato è stato persistito'; END IF;
END $$;

-- B scrive sul proprio startup ma dichiara user_id = A -> WITH CHECK deve bloccarlo
DO $$
DECLARE
  v_seen INT;
BEGIN
  BEGIN
    INSERT INTO tasks (user_id, startup_id, title)
    VALUES ('11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0000-0000-0000-000000000002', 'task con user_id falsificato');
    RAISE EXCEPTION 'FAIL RLS: B ha potuto scrivere con user_id di A (WITH CHECK non applicato)';
  EXCEPTION
    WHEN check_violation THEN RAISE NOTICE 'OK RLS: WITH CHECK blocca user_id falsificato';
    WHEN insufficient_privilege THEN RAISE NOTICE 'OK RLS: inserimento con user_id falsificato bloccato';
  END;

  SELECT count(*) INTO v_seen FROM tasks WHERE title = 'task con user_id falsificato';
  IF v_seen <> 0 THEN RAISE EXCEPTION 'FAIL RLS: task con user_id falsificato persistito'; END IF;
END $$;

-- B non deve leggere i messaggi di A
DO $$
DECLARE
  v_chat_a INT;
BEGIN
  SELECT count(*) INTO v_chat_a FROM chat_messages WHERE user_id = '11111111-1111-1111-1111-111111111111';
  IF v_chat_a <> 0 THEN RAISE EXCEPTION 'FAIL RLS: utente B legge i chat di A (% righe)', v_chat_a; END IF;
  RAISE NOTICE 'OK RLS: chat di A invisibile a B';
END $$;

-- Il client non scrive nemmeno sui PROPRI dati: tutto passa dalle API.
SET request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
DO $$
DECLARE
  v_method TEXT;
  v_usage INT;
  v_ship INT;
BEGIN
  -- profilo: auth_method non modificabile (bypass ri-autenticazione)
  UPDATE profiles SET auth_method = 'otp' WHERE id = '11111111-1111-1111-1111-111111111111';
  SELECT auth_method INTO v_method FROM profiles WHERE id = '11111111-1111-1111-1111-111111111111';
  IF v_method IS DISTINCT FROM 'local' THEN RAISE EXCEPTION 'FAIL RLS: il client ha modificato profiles.auth_method'; END IF;

  -- ai_usage: la riga del limite giornaliero non si cancella
  DELETE FROM ai_usage WHERE user_id = '11111111-1111-1111-1111-111111111111';
  SELECT count(*) INTO v_usage FROM ai_usage WHERE user_id = '11111111-1111-1111-1111-111111111111';
  IF v_usage <> 1 THEN RAISE EXCEPTION 'FAIL RLS: il client ha azzerato ai_usage'; END IF;

  -- ship_days: niente streak inventati
  BEGIN
    INSERT INTO ship_days (user_id, day) VALUES ('11111111-1111-1111-1111-111111111111', CURRENT_DATE - 1);
    RAISE EXCEPTION 'FAIL RLS: il client ha inserito uno ship_day';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
    WHEN check_violation THEN NULL;
  END;
  SELECT count(*) INTO v_ship FROM ship_days WHERE user_id = '11111111-1111-1111-1111-111111111111';
  IF v_ship <> 0 THEN RAISE EXCEPTION 'FAIL RLS: ship_day persistito'; END IF;

  -- task sul proprio startup: bloccato anche questo (le scritture passano dalle API)
  BEGIN
    INSERT INTO tasks (user_id, startup_id, title) VALUES ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 'task diretto');
    RAISE EXCEPTION 'FAIL RLS: il client ha scritto un task via PostgREST';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
    WHEN check_violation THEN NULL;
  END;

  RAISE NOTICE 'OK RLS: profilo, ai_usage, ship_days e tasks non scrivibili dal client';
END $$;

RESET ROLE;

-- Limite coach: la prenotazione atomica non supera mai il limite.
DO $$
DECLARE
  r1 JSONB; r2 JSONB; r3 JSONB;
  v INT;
BEGIN
  r1 := reserve_ai_message('22222222-2222-2222-2222-222222222222', CURRENT_DATE, 2);
  r2 := reserve_ai_message('22222222-2222-2222-2222-222222222222', CURRENT_DATE, 2);
  r3 := reserve_ai_message('22222222-2222-2222-2222-222222222222', CURRENT_DATE, 2);
  IF NOT (r1->>'ok')::BOOLEAN OR NOT (r2->>'ok')::BOOLEAN THEN RAISE EXCEPTION 'FAIL coach: prenotazioni valide rifiutate'; END IF;
  IF (r3->>'ok')::BOOLEAN THEN RAISE EXCEPTION 'FAIL coach: superato il limite giornaliero'; END IF;
  PERFORM release_ai_message('22222222-2222-2222-2222-222222222222', CURRENT_DATE);
  SELECT messages INTO v FROM ai_usage WHERE user_id = '22222222-2222-2222-2222-222222222222' AND day = CURRENT_DATE;
  IF v <> 1 THEN RAISE EXCEPTION 'FAIL coach: release non ha restituito il posto (messages=%)', v; END IF;
  RAISE NOTICE 'OK coach: limite giornaliero atomico e release funzionante';
END $$;

-- Abbonamento: il client non può dichiararsi abbonato.
SET ROLE authenticated;
SET request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
DO $$
DECLARE v INT;
BEGIN
  BEGIN
    INSERT INTO room_subscriptions (user_id, status) VALUES ('11111111-1111-1111-1111-111111111111', 'active');
    RAISE EXCEPTION 'FAIL RLS: il client si è dichiarato abbonato';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
    WHEN check_violation THEN NULL;
  END;
  SELECT count(*) INTO v FROM room_subscriptions;
  IF v <> 0 THEN RAISE EXCEPTION 'FAIL RLS: abbonamento falso persistito'; END IF;
  RAISE NOTICE 'OK RLS: lo stato di abbonamento non è scrivibile dal client';
END $$;
RESET ROLE;

-- Task senza startup (019): il server può crearle, il client non le vede degli altri.
DO $$
DECLARE v INT;
BEGIN
  INSERT INTO tasks (user_id, startup_id, title) VALUES ('11111111-1111-1111-1111-111111111111', NULL, 'Prima task senza startup');
  SELECT count(*) INTO v FROM tasks WHERE startup_id IS NULL;
  IF v <> 1 THEN RAISE EXCEPTION 'FAIL tasks: task senza startup non salvata'; END IF;
  RAISE NOTICE 'OK tasks: si possono creare task senza startup';
END $$;
SET ROLE authenticated;
SET request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
DO $$
DECLARE v INT;
BEGIN
  SELECT count(*) INTO v FROM tasks WHERE startup_id IS NULL;
  IF v <> 0 THEN RAISE EXCEPTION 'FAIL RLS: un utente vede le task senza startup di un altro'; END IF;
  RAISE NOTICE 'OK RLS: le task senza startup restano private';
END $$;
RESET ROLE;
