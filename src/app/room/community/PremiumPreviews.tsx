import { Hash } from 'lucide-react';
import { avatarGradient } from '@/lib/avatar';
import type { PremiumSection } from './Paywall';

// Le classifiche non sono qui: per chi non è abbonato usano dati veri con
// identità mascherate dal server (vedi maskLeaderboardRows).

// Anteprime d'ESEMPIO mostrate sotto la patina sfocata a chi non è abbonato.
// Mai dati reali: la sfocatura è solo CSS. Riprendono la forma delle sezioni
// vere così si capisce cosa c'è dentro.

function Dot({ seed, size = 40 }: { seed: string; size?: number }) {
  return <span className="rounded-full shrink-0" style={{ width: size, height: size, background: avatarGradient(seed) }} />;
}

const CHAT = [
  { who: '@giulia', when: 'Oggi alle 09:12', text: 'Chiuso il checkout con Stripe: primi 3 clienti paganti', react: '🔥 4' },
  { who: '@marco', when: 'Oggi alle 09:20', text: 'Grande. Che prezzo hai messo per il piano base?' },
  { who: '@giulia', when: 'Oggi alle 09:22', text: '19 euro al mese, piano unico per adesso', react: '💡 2' },
  { who: '@luca', when: 'Oggi alle 10:05', text: 'Lancio su Product Hunt domani alle 9, chi mi dà una mano?' },
  { who: '@sara', when: 'Oggi alle 10:31', text: 'Ci sono. Mandami il link della pagina appena è pronta', react: '🙌 3' },
  { who: '@ale', when: 'Oggi alle 11:02', text: 'Qualcuno ha provato a vendere su LinkedIn con contenuti tecnici?' },
];

export function ChatPreview() {
  return (
    <div className="h-[calc(100dvh-360px)] min-h-[440px] rounded-2xl border border-white/[0.07] bg-[#0b0d12]/90 overflow-hidden">
      <div className="flex items-center gap-2 h-12 px-4 border-b border-white/[0.06]">
        <Hash size={18} className="text-zinc-500" />
        <span className="text-[15px] font-semibold text-white">generale</span>
        <span className="ml-auto text-[12px] text-zinc-400 font-mono">12 online</span>
      </div>
      <ul className="py-4 space-y-4">
        {CHAT.map((m) => (
          <li key={m.text} className="flex gap-4 px-4">
            <Dot seed={m.who} />
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-white">{m.who} <span className="text-[12px] text-zinc-500 font-normal">{m.when}</span></p>
              <p className="text-[15px] text-zinc-200">{m.text}</p>
              {m.react && <span className="mt-1 inline-flex h-6 px-1.5 items-center rounded-md border border-white/[0.08] bg-white/[0.04] text-[13px] text-zinc-300">{m.react}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListPreview({ items, action }: { items: Array<{ title: string; meta: string }>; action: string }) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0d12]/90 p-4 space-y-2">
        <div className="h-10 rounded-[10px] bg-white/[0.05]" />
        <div className="h-16 rounded-[10px] bg-white/[0.05]" />
        <div className="h-10 rounded-[10px] bg-white/[0.08] flex items-center justify-center text-sm text-zinc-300">{action}</div>
      </div>
      {items.map((it) => (
        <div key={it.title} className="rounded-2xl border border-white/[0.07] bg-[#0b0d12]/90 px-4 py-3.5">
          <p className="text-[15px] font-medium text-white">{it.title}</p>
          <p className="text-[12px] text-zinc-500 mt-0.5">{it.meta}</p>
        </div>
      ))}
    </div>
  );
}

const FORUM = [
  { title: 'Come avete trovato i primi 10 clienti?', meta: '@marco · 14 risposte' },
  { title: 'Show: la mia landing per un SaaS di fatture', meta: '@giulia · 9 risposte' },
  { title: 'Stripe o Lemon Squeezy per vendere in Europa?', meta: '@luca · 21 risposte' },
  { title: 'Feedback sul pricing: 9, 19 o 29 euro?', meta: '@sara · 12 risposte' },
];
const NETWORK = [
  { title: 'Cerco co-founder tecnico per app B2B', meta: 'Cerco · @ale' },
  { title: 'Offro revisione UX gratuita a 3 founder', meta: 'Offro · @marta' },
  { title: 'Scambio feedback sulle landing page', meta: 'Offro · @sara' },
  { title: 'Cerco beta tester per un tool di newsletter', meta: 'Cerco · @luca' },
];
const EVENTS = [
  { title: 'Demo day di dicembre', meta: 'Giovedì 18 · 18:30 · 23 partecipanti' },
  { title: 'Call: pricing e primi clienti', meta: 'Martedì 23 · 21:00 · 11 partecipanti' },
  { title: 'Lancio collettivo su Product Hunt', meta: 'Mercoledì 7 gennaio · 9:00' },
];

export function PremiumPreview({ section }: { section: PremiumSection }) {
  if (section === 'chat') return <ChatPreview />;
  if (section === 'network') return <ListPreview items={NETWORK} action="Pubblica in bacheca" />;
  if (section === 'eventi') return <ListPreview items={EVENTS} action="Crea evento" />;
  return <ListPreview items={FORUM} action="Pubblica" />;
}
