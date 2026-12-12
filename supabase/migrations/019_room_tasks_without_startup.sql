-- Stackup Room: task anche senza startup.
--
-- Chi salta il passo "startup" dell'onboarding deve poter avere le sue prime
-- task e accendere la streak da subito: la pagina "Oggi" non resta vuota. Le
-- task senza startup restano dell'utente (user_id) e le policy non cambiano:
-- il client le legge soltanto, le scritture passano dalle API. Rieseguibile.

ALTER TABLE tasks ALTER COLUMN startup_id DROP NOT NULL;

-- Le task "in arrivo" (senza startup) si leggono per utente.
CREATE INDEX IF NOT EXISTS idx_tasks_user_unassigned ON tasks(user_id) WHERE startup_id IS NULL;
