'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { roomAuthHeaders } from '@/lib/auth-token';
import { Hash, Trophy, Headphones, Globe, CalendarDays, Loader2, Lock } from 'lucide-react';

export type SubscriptionState = {
  active: boolean;
  available: boolean;
  status: string | null;
  can_manage: boolean;
  plans?: string[];
};

const PLAN_LABELS: Record<string, string> = { annuale: 'Annuale', '6mesi': '6 mesi', '3mesi': '3 mesi' };

const INCLUDED = [
  { icon: Hash, title: 'Chat della Room', desc: 'Founder che shippano ogni giorno, in tempo reale.' },
  { icon: Headphones, title: 'Stanze', desc: 'Chiedi alla room, mostra il tuo lavoro, discuti.' },
  { icon: Trophy, title: 'Classifiche', desc: 'Ricavi verificati con Stripe, streak e contributi.' },
  { icon: Globe, title: 'Rete', desc: 'Collaborazioni, offerte e richieste tra founder.' },
  { icon: CalendarDays, title: 'Eventi', desc: 'Demo day, call e lanci della community.' },
] as const;

// Paywall della community: chi non è abbonato vede cosa include e può
// abbonarsi con Stripe Checkout. Il controllo vero è lato server.
export default function Paywall({ state, onRetry, initialPlan }: { state: SubscriptionState | null; onRetry: () => void; initialPlan?: string | null }) {
  const [busy, setBusy] = useState(false);
  const plans = state?.plans ?? [];
  const [plan, setPlan] = useState<string | null>(initialPlan && plans.includes(initialPlan) ? initialPlan : plans[0] ?? null);
  const pastDue = state?.status === 'past_due' || state?.status === 'unpaid';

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
    <section className="rounded-2xl border border-white/[0.07] bg-[#0b0d12]/90 p-6 sm:p-8" aria-labelledby="paywall-title">
      <span className="w-11 h-11 rounded-xl bg-room/10 border border-room/30 flex items-center justify-center text-room mb-5">
        <Lock size={20} />
      </span>
      <h2 id="paywall-title" className="text-2xl font-semibold text-white">La community è per gli abbonati</h2>
      <p className="text-[15px] text-zinc-400 mt-2 max-w-xl">
        {pastDue
          ? 'Il pagamento del tuo abbonamento non è andato a buon fine. Aggiorna il metodo di pagamento per rientrare.'
          : 'Chat, stanze, classifiche, rete ed eventi sono riservati a chi è abbonato alla Room. Coach, planner e streak restano tuoi anche senza.'}
      </p>

      <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-4">
        {INCLUDED.map((f) => (
          <li key={f.title} className="flex gap-3">
            <f.icon size={18} className="text-zinc-400 mt-0.5 shrink-0" aria-hidden />
            <span>
              <span className="block text-[14px] font-medium text-zinc-100">{f.title}</span>
              <span className="block text-[13px] text-zinc-500">{f.desc}</span>
            </span>
          </li>
        ))}
      </ul>

      {!pastDue && plans.length > 1 && (
        <div className="mt-8" role="radiogroup" aria-label="Scegli il piano">
          <p className="text-[13px] text-zinc-500 mb-2">Piano</p>
          <div className="flex flex-wrap gap-2">
            {plans.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => setPlan(p)}
                className={`h-9 px-4 rounded-lg border text-[14px] font-medium transition-colors ${
                  plan === p ? 'bg-room/10 border-room/60 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
                }`}>
                {PLAN_LABELS[p] ?? p}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={`${!pastDue && plans.length > 1 ? 'mt-5' : 'mt-8'} flex flex-wrap items-center gap-3`}>
        {state?.available || pastDue ? (
          <button onClick={subscribe} disabled={busy}
            className="h-11 px-5 rounded-xl bg-room text-[#0B0D12] font-semibold hover:bg-room-bright transition-colors disabled:opacity-60 inline-flex items-center gap-2">
            {busy && <Loader2 size={16} className="animate-spin" />}
            {pastDue ? 'Aggiorna il pagamento' : 'Abbonati alla Room'}
          </button>
        ) : (
          <p className="text-[14px] text-zinc-400">Gli abbonamenti apriranno a breve.</p>
        )}
        <Link href="/#prezzi" className="text-[14px] text-zinc-400 hover:text-white transition-colors">Vedi i prezzi</Link>
      </div>
    </section>
  );
}
