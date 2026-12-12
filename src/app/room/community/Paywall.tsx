'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { roomAuthHeaders } from '@/lib/auth-token';
import { Loader2, Lock, X } from 'lucide-react';

export type SubscriptionState = {
  active: boolean;
  available: boolean;
  status: string | null;
  can_manage: boolean;
  plans?: string[];
};

export type PremiumSection = 'chat' | 'forum' | 'ranks' | 'network' | 'eventi';

const PLAN_LABELS: Record<string, string> = { annuale: 'Annuale', '6mesi': '6 mesi', '3mesi': '3 mesi' };

// Blocco graduato della community per chi non è abbonato:
// - LockedPreview: contenuto d'esempio sfocato con una piccola pillola al centro;
// - JoinBar: barra fissa in basso, sempre presente, che apre la scelta del piano.
// Il controllo d'accesso vero è lato server (requireSubscriber e righe mascherate).

export function LockedPreview({
  caption,
  sample = true,
  className = '',
  children,
}: {
  caption: string;
  /** true = sotto c'è un'anteprima d'esempio, non dati reali. */
  sample?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`relative isolate overflow-hidden rounded-2xl ${className}`}>
      <div aria-hidden inert className="pointer-events-none select-none blur-[6px] saturate-[0.7] opacity-80">
        {children}
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#05070b]/10 via-[#05070b]/35 to-[#05070b]/70" />
      {sample && (
        <span className="absolute top-3 left-3 rounded-md bg-black/50 border border-white/10 px-2 py-1 text-[11px] text-zinc-400">
          Anteprima d&apos;esempio
        </span>
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center" role="note">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 backdrop-blur px-3 py-1.5 text-[12px] font-medium text-white">
          <Lock size={13} aria-hidden /> Solo abbonati
        </span>
        <p className="text-[14px] font-medium text-zinc-200 max-w-xs">{caption}</p>
      </div>
    </div>
  );
}

export default function JoinBar({
  state,
  onRetry,
  initialPlan,
  open,
  onOpenChange,
}: {
  state: SubscriptionState | null;
  onRetry: () => void;
  initialPlan?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const plans = state?.plans ?? [];
  const [plan, setPlan] = useState<string | null>(initialPlan && plans.includes(initialPlan) ? initialPlan : plans[0] ?? null);
  const pastDue = state?.status === 'past_due' || state?.status === 'unpaid';
  const canPay = Boolean(state?.available) || pastDue;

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

  // Un solo piano (o pagamento da aggiornare): si va diretti, senza pannello.
  const primary = () => {
    if (!canPay) return;
    if (!pastDue && plans.length > 1 && !open) onOpenChange(true);
    else subscribe();
  };

  return (
    <div className="fixed z-40 inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] lg:bottom-5 lg:left-[calc(16rem+2rem)] lg:right-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-[#0b0d12]/90 backdrop-blur-xl shadow-2xl shadow-black/60">
        {open && canPay && !pastDue && plans.length > 1 && (
          <div className="border-b border-white/[0.06] p-4" role="dialog" aria-label="Scegli il piano">
            <div className="flex items-center mb-3">
              <p className="text-[14px] font-medium text-white">Scegli il piano</p>
              <button onClick={() => onOpenChange(false)} aria-label="Chiudi" className="ml-auto w-7 h-7 flex items-center justify-center rounded-full text-zinc-400 hover:text-white hover:bg-white/10">
                <X size={15} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Piani disponibili">
              {plans.map((p) => (
                <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => setPlan(p)}
                  className={`h-9 px-4 rounded-lg border text-[14px] font-medium transition-colors ${
                    plan === p ? 'bg-room/10 border-room/60 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
                  }`}>
                  {PLAN_LABELS[p] ?? p}
                </button>
              ))}
              <Link href="/#prezzi" className="h-9 px-2 inline-flex items-center text-[13px] text-zinc-400 hover:text-white">Confronta i piani</Link>
            </div>
          </div>
        )}
        <div className="flex items-center gap-3 p-3 pl-4">
          <span className="w-9 h-9 rounded-xl bg-room/10 border border-room/30 flex items-center justify-center text-room shrink-0">
            <Lock size={16} aria-hidden />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[14px] font-medium text-white truncate">
              {pastDue ? 'Pagamento non riuscito' : 'Entra nella Room'}
            </span>
            <span className="block text-[12px] text-zinc-400 truncate">
              {pastDue
                ? 'Aggiorna il metodo di pagamento per rientrare'
                : canPay ? 'Chat, stanze, classifiche, rete ed eventi' : 'Gli abbonamenti apriranno a breve'}
            </span>
          </span>
          {canPay ? (
            <button onClick={primary} disabled={busy}
              className="h-10 px-4 rounded-xl bg-room text-[#0B0D12] text-[14px] font-semibold hover:bg-room-bright transition-colors disabled:opacity-60 inline-flex items-center gap-2 shrink-0">
              {busy && <Loader2 size={15} className="animate-spin" />}
              {pastDue ? 'Aggiorna' : open && plans.length > 1 ? `Continua con ${PLAN_LABELS[plan ?? ''] ?? 'il piano'}` : 'Abbonati'}
            </button>
          ) : (
            <Link href="/#prezzi" className="h-10 px-4 inline-flex items-center rounded-xl border border-white/10 text-[14px] text-zinc-300 hover:text-white shrink-0">
              Vedi i prezzi
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
