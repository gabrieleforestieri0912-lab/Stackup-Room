-- Stackup Room: abbonamento alla Room.
--
-- Community (chat, stanze, rete, eventi) e classifiche sono riservate agli
-- abbonati. Lo stato arriva solo dal webhook Stripe (service role): il client
-- può leggere la propria riga ma non scriverla, altrimenti potrebbe
-- dichiararsi abbonato da solo. Rieseguibile.

CREATE TABLE IF NOT EXISTS room_subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL,
  price_id TEXT,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_subscriptions_customer ON room_subscriptions(stripe_customer_id);

ALTER TABLE room_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS room_subscriptions_read ON room_subscriptions;
CREATE POLICY room_subscriptions_read ON room_subscriptions FOR SELECT USING (auth.uid() = user_id);

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON room_subscriptions FROM anon, authenticated;
