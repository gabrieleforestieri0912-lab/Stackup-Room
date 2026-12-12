'use client';

import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SUBSCRIPTION_OFFER, SUBSCRIPTION_PLANS } from '@/data/subscriptionOffer';

// Pagina dell'offerta: cosa si ottiene con l'abbonamento e i tre piani.
export default function AbbonamentoPage() {
  const { user } = useAuth();
  // Chi ha già un account va al pagamento con il piano scelto; gli altri si registrano.
  const planHref = (plan: string) => (user ? `/room/community?piano=${plan}` : '/register');

  return (
    <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white text-balance">
          Cosa include l&apos;abbonamento
        </h1>
        <p className="mt-4 text-lg text-zinc-400 leading-relaxed">
          Impari a programmare costruendo progetti e ogni settimana ne parliamo insieme in videochiamata.
          Tutti i piani danno lo stesso accesso: cambia solo la durata.
        </p>
      </header>

      <section aria-labelledby="offerta" className="mt-12">
        <h2 id="offerta" className="sr-only">L&apos;offerta</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {SUBSCRIPTION_OFFER.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5 text-[15px] leading-relaxed text-zinc-200"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
                <Check size={14} aria-hidden />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="piani" className="mt-16">
        <h2 id="piani" className="text-2xl font-semibold text-white">Piani</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((p) => (
            <div key={p.id} className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6">
              <h3 className="text-lg font-medium text-white">{p.label}</h3>
              <p className="mt-3">
                <span className="font-mono text-4xl font-medium text-white tabular-nums">{p.price}</span>
                <span className="ml-2 text-sm text-zinc-400">{p.period}</span>
              </p>
              <p className="mt-1 text-sm text-zinc-500 tabular-nums">{p.monthly}</p>
              <Link
                href={planHref(p.id)}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-500"
              >
                Scegli {p.label.toLowerCase()} <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-zinc-500 max-w-xl">
          Il pagamento avviene con Stripe. Puoi annullare il rinnovo in qualsiasi momento: l&apos;accesso resta attivo
          fino alla fine del periodo già pagato.
        </p>
      </section>
    </div>
  );
}
