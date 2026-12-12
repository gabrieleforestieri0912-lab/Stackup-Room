import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { hashOtp } from '../otp';

// Permessi/RLS: le policy vivono nelle migrazioni SQL (il service role bypassa,
// il client è vincolato). Questo test di contratto garantisce che ogni tabella
// Room abbia RLS + policy e che le risorse private non abbiano mai SELECT pubblica.
const MIGRATIONS = ['003_room_auth_onboarding_profile.sql', '004_room_startups_planner_streak.sql', '005_room_verification_leaderboard.sql', '006_room_community.sql', '007_room_coach.sql', '008_room_feedback.sql', '009_room_custom_trackers.sql', '010_room_stripe_keys.sql', '015_room_security_hardening.sql', '016_room_client_read_only.sql', '018_room_subscriptions.sql'];

const PRIVATE_TABLES = [
  'tasks', 'standups', 'time_blocks', 'goals', 'ship_days',
  'otp_codes', 'ai_consents', 'ai_sessions', 'ai_messages', 'ai_usage',
  'stripe_links', 'revenue_snapshots', 'github_cache', 'leaderboard_audit',
  'chat_messages', 'forum_topics', 'forum_posts', 'network_posts', 'events', 'reports', 'blocks', 'notifications', 'feedback',
  'stripe_keys', 'custom_trackers', 'tracker_entries', 'event_rsvps', 'chat_reactions', 'forum_reactions',
  'room_subscriptions',
];

function sql(): string {
  return MIGRATIONS.map((f) => readFileSync(join(__dirname, '..', '..', '..', '..', 'supabase', 'migrations', f), 'utf8')).join('\n');
}

describe('RLS e permessi (contratto migrazioni)', () => {
  it('ogni tabella privata ha ENABLE ROW LEVEL SECURITY', () => {
    const all = sql();
    const missing = PRIVATE_TABLES.filter((t) => !new RegExp(`ALTER TABLE ${t} ENABLE ROW LEVEL SECURITY`).test(all));
    expect(missing).toEqual([]);
  });

  it('nessuna policy pubblica su risorse private (solo owner o FALSE)', () => {
    const all = sql();
    // Vietato: policy FOR SELECT USING (TRUE) su tabelle private
    for (const t of PRIVATE_TABLES) {
      const re = new RegExp(`CREATE POLICY \\S+ ON ${t} FOR SELECT USING \\(TRUE\\)`, 'i');
      expect(re.test(all), `policy pubblica su ${t}`).toBe(false);
    }
  });

  it('OTP: codici hashati, mai in chiaro', () => {
    const h1 = hashOtp('123456', 'a@b.it');
    expect(h1).not.toContain('123456');
    expect(h1).toHaveLength(64);
    expect(hashOtp('123456', 'a@b.it')).toBe(h1);
    expect(hashOtp('123456', 'c@d.it')).not.toBe(h1);
  });
});

describe('RLS: i dati "verified" non sono scrivibili dal client', () => {
  // Lo stato finale è quello dell'ultima migrazione: le policy di scrittura
  // delle tabelle "verified" devono essere state rimosse e sostituite da
  // policy solo-SELECT (le scritture restano al service role).
  const hardening = readFileSync(
    join(__dirname, '..', '..', '..', '..', 'supabase', 'migrations', '015_room_security_hardening.sql'),
    'utf8',
  );

  it('le tabelle "verified" hanno solo policy di lettura nel client', () => {
    for (const t of ['revenue_snapshots', 'stripe_links', 'github_cache']) {
      // La policy di scrittura del passato deve essere rimossa.
      expect(
        new RegExp(`DROP POLICY IF EXISTS \\w+ ON ${t};`).test(hardening),
        `policy di scrittura non rimossa su ${t}`,
      ).toBe(true);
      // E quella nuova deve essere solo SELECT.
      const policies = [...hardening.matchAll(new RegExp(`CREATE POLICY \\w+ ON ${t}\\s+FOR (\\w+)`, 'g'))];
      expect(policies.length, `nessuna policy su ${t}`).toBeGreaterThan(0);
      for (const p of policies) {
        expect(p[1], `policy di scrittura su ${t}`).toBe('SELECT');
      }
    }
  });

  it('rate limiter: nessun accesso anonimo alla RPC', () => {
    expect(hardening).toMatch(/REVOKE EXECUTE ON FUNCTION increment_rate_limit\(TEXT, INTEGER, INTEGER\) FROM anon, authenticated;/);
  });

  it('gate membership attivo di default', () => {
    expect(hardening).toMatch(/requiresMembership', TRUE\)/);
  });
});

describe('RLS: stato finale, il client non scrive mai direttamente', () => {
  // Ricostruisce le policy attive applicando in ordine CREATE/DROP POLICY di
  // tutte le migrazioni: il risultato è quello che gira in produzione.
  const dir = join(__dirname, '..', '..', '..', '..', 'supabase', 'migrations');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const active = new Map<string, { table: string; cmd: string; using: string }>();
  for (const f of files) {
    const text = readFileSync(join(dir, f), 'utf8');
    const re = /(DROP POLICY IF EXISTS\s+("?[\w]+"?)\s+ON\s+(\w+)\s*;)|(CREATE POLICY\s+("?[\w]+"?)\s+ON\s+(\w+)\s+FOR\s+(\w+)\s+USING\s*\(([^;]*?)\)\s*(?:WITH CHECK|;))/gi;
    for (const m of text.matchAll(re)) {
      if (m[1]) active.delete(`${m[3]}.${m[2].replace(/"/g, '')}`);
      else active.set(`${m[6]}.${m[5].replace(/"/g, '')}`, { table: m[6], cmd: m[7].toUpperCase(), using: m[8].trim() });
    }
  }

  it('profili e tabelle Room hanno solo policy SELECT (o USING FALSE)', () => {
    const bad = [...active.values()]
      .filter((p) => [...PRIVATE_TABLES, 'profiles', 'startups'].includes(p.table))
      .filter((p) => p.cmd !== 'SELECT' && p.using.toUpperCase() !== 'FALSE')
      .map((p) => `${p.table} FOR ${p.cmd}`);
    expect(bad).toEqual([]);
  });

  it('i privilegi di scrittura del client sono revocati', () => {
    const last = readFileSync(join(dir, '016_room_client_read_only.sql'), 'utf8');
    expect(last).toMatch(/REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON profiles FROM anon, authenticated;/);
    for (const t of ['tasks', 'ship_days', 'chat_messages', 'ai_usage', 'tracker_entries', 'startups']) {
      expect(last, `revoke mancante su ${t}`).toMatch(new RegExp(`REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON[\\s\\S]*\\b${t}\\b[\\s\\S]*FROM anon, authenticated;`));
    }
  });
});

describe('Funzioni riservate al service role', () => {
  // In Postgres ogni funzione è eseguibile da PUBLIC per default: revocare solo
  // ad anon/authenticated non basta (era il caso della 015).
  const dir = join(__dirname, '..', '..', '..', '..', 'supabase', 'migrations');
  const lockdown = readFileSync(join(dir, '017_room_rate_limit_lockdown.sql'), 'utf8');
  const coach = readFileSync(join(dir, '016_room_client_read_only.sql'), 'utf8');

  it('increment_rate_limit revocata anche a PUBLIC', () => {
    expect(lockdown).toMatch(/REVOKE EXECUTE ON FUNCTION increment_rate_limit\(TEXT, INTEGER, INTEGER\) FROM PUBLIC, anon, authenticated;/);
    expect(lockdown).toMatch(/SECURITY DEFINER\s+SET search_path = public/);
  });

  it('le funzioni del coach sono revocate a PUBLIC', () => {
    expect(coach).toMatch(/REVOKE EXECUTE ON FUNCTION reserve_ai_message\(UUID, DATE, INTEGER\) FROM PUBLIC/);
    expect(coach).toMatch(/REVOKE EXECUTE ON FUNCTION release_ai_message\(UUID, DATE\) FROM PUBLIC/);
  });
});

describe('Abbonamenti Room', () => {
  const sql18 = readFileSync(join(__dirname, '..', '..', '..', '..', 'supabase', 'migrations', '018_room_subscriptions.sql'), 'utf8');
  it('il client non può scrivere il proprio stato di abbonamento', () => {
    expect(sql18).toMatch(/REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON room_subscriptions FROM anon, authenticated;/);
    expect(sql18).toMatch(/CREATE POLICY room_subscriptions_read ON room_subscriptions FOR SELECT/);
  });
});
