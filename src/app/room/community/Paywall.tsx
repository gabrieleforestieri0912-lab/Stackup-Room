'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { roomAuthHeaders } from '@/lib/auth-token';
import { Loader2, Lock } from 'lucide-react';

export type SubscriptionState = {
  active: boolean;
  available: boolean;
  status: string | null;
  can_manage: boolean;
  plans?: string[];
};

export type PremiumSection = 'chat' | 'forum' | 'ranks' | 'network' | 'eventi';

const PLAN_LABELS: Record<string, string> = { annuale: 'Annuale', '6mesi': '6 mesi', '3mesi': '3 mesi' };

const COPY: Record<PremiumSection, { title: string; desc: string }> = {
  chat: { title: 'La chat è per gli abbonati', desc: 'Parla ogni giorno con founder che shippano, in tempo reale.' },
  forum: { title: 'Le stanze sono per gli abbonati', desc: 'Chiedi alla room, mostra il tuo lavoro e discuti con altri founder.' },
  ranks: { title: 'Le classifiche sono per gli abbonati', desc: 'Ricavi verificati con Stripe, streak e contributi GitHub, a confronto.' },
  network: { title: 'La rete è per gli abbonati', desc: 'Collaborazioni, offerte e richieste tra founder della Room.' },
  eventi: { title: 'Gli eventi sono per gli abbonati', desc: 'Demo day, call e lanci organizzati dalla community.' },
};

// Contenuto premium sfocato con la card di abbonamento sopra. Sotto la patina
// c'è solo un'anteprima d'esempio (children): la sfocatura è CSS e si toglie
// dagli strumenti del browser, quindi non deve mai coprire dati veri. Il
// controllo d'accesso vero è lato server (requireSubscriber).
export default function Paywall({
  state,
  onRetry,
  initialPlan,
  section = 'chat',
  children,
}: {
  state: SubscriptionState | null;
  onRetry: () => void;
  initialPlan?: string | null;
  section?: PremiumSection;
  children?: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const plans = state?.plans ?? [];
  const [plan, setPlan] = useState<string | null>(initialPlan && plans.includes(initialPlan) ? initialPlan : plans[0] ?? null);
  const pastDue = state?.status === 'past_due' || state?.status === 'unpaid';
  const copy = COPY[section];

  const subscribe = async () => {
    setBusy(true);
    try {
      const path = pastDue && state?.can_manage ? '/api/room/subscription/portal' : '/api/room/subscription/checkout';
      const r = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await roomAuthHeaders()) },
        body: JSON.stringify(plan ? { plan } : {}),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.url) {
        window.location.assign(d.url);
        return;
      }
      if (r.status === 409) onRetry();
      toast.error(d.message || 'Pagamento non disponibile. Riprova.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative isolate min-h-[520px] overflow-hidden rounded-2xl">
      {/* Anteprima: non interattiva, fuori dall'albero accessibile */}
      <div aria-hidden inert className="pointer-events-none select-none blur-[6px] saturate-[0.6] opacity-80">
        {children}
      </div>
      {/* Patina: la sfocatura si scurisce verso il basso, la card resta leggibile */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#05070b]/20 via-[#05070b]/60 to-[#05070b]/90" />
      {children && (
        <span className="absolute top-3 left-3 rounded-md bg-black/50 border border-white/10 px-2 py-1 text-[11px] text-zinc-400">
          Anteprima d&apos;esempio
        </span>
      )}

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <section aria-labelledby="paywall-title"
          className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0d12]/80 backdrop-blur-xl p-6 sm:p-7 text-center shadow-2xl shadow-black/60">
          <span className="mx-auto w-11 h-11 rounded-full bg-room/10 border border-room/30 flex items-center justify-center text-room mb-4">
            <Lock size={19} />
          </span>
          <h2 id="paywall-title" className="text-xl font-semibold text-white">
            {pastDue ? 'Pagamento non riuscito' : copy.title}
          </h2>
          <p className="text-[14px] text-zinc-400 mt-1.5">
            {pastDue
              ? 'Aggiorna il metodo di pagamento per rientrare nella community.'
              : copy.desc}
          </p>

          {!pastDue && plans.length > 1 && (
            <div className="mt-5 flex justify-center flex-wrap gap-2" role="radiogroup" aria-label="Scegli il piano">
              {plans.map((p) => (
                <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => setPlan(p)}
                  className={`h-8 px-3.5 rounded-lg border text-[13px] font-medium transition-colors ${
                    plan === p ? 'bg-room/10 border-room/60 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
                  }`}>
                  {PLAN_LABELS[p] ?? p}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-col items-center gap-3">
            {state?.available || pastDue ? (
              <button onClick={subscribe} disabled={busy}
                className="w-full h-11 px-5 rounded-xl bg-room text-[#0B0D12] font-semibold hover:bg-room-bright transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2">
                {busy && <Loader2 size={16} className="animate-spin" />}
                {pastDue ? 'Aggiorna il pagamento' : 'Abbonati alla Room'}
              </button>
            ) : (
              <p className="text-[14px] text-zinc-300">Gli abbonamenti apriranno a breve.</p>
            )}
            <Link href="/#prezzi" className="text-[13px] text-zinc-400 hover:text-white transition-colors">Vedi i prezzi</Link>
          </div>
          {!pastDue && (
            <p className="mt-4 text-[12px] text-zinc-500">Coach, planner e streak restano tuoi anche senza abbonamento.</p>
          )}
        </section>
      </div>
    </div>
  );
}
