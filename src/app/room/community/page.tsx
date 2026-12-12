'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ChatTab from './ChatTab';
import ForumTab from './ForumTab';
import RanksTab from './RanksTab';
import NetworkTab from './NetworkTab';
import EventsTab from './EventsTab';
import JoinBar, { LockedPreview, type SubscriptionState, type PremiumSection } from './Paywall';
import { PremiumPreview, ChatPreview } from './PremiumPreviews';
import { roomAuthHeaders } from '@/lib/auth-token';
import { MessageCircle, Headphones, Trophy, Globe, CalendarDays, Loader2, Lock } from 'lucide-react';

const TABS = [
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'forum', label: 'Stanze', icon: Headphones },
  { id: 'ranks', label: 'Classifiche', icon: Trophy },
  { id: 'network', label: 'Rete', icon: Globe },
  { id: 'eventi', label: 'Eventi', icon: CalendarDays },
] as const;

type TabId = (typeof TABS)[number]['id'];

function CommunityInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const raw = searchParams?.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'chat';
  const sub = searchParams?.get('sub') === 'forum' ? 'forum' : 'live';
  const justPaid = searchParams?.get('abbonamento') === 'ok';
  const lockedSection: PremiumSection = tab === 'chat' && sub === 'forum' ? 'forum' : (tab as PremiumSection);
  const [access, setAccess] = useState<SubscriptionState | null>(null);
  const [checking, setChecking] = useState(true);
  const [joinOpen, setJoinOpen] = useState(false);

  const select = (id: TabId) => router.replace(`/room/community?tab=${id}`, { scroll: false });
  const selectSub = (s: 'live' | 'forum') => router.replace(`/room/community?tab=chat&sub=${s}`, { scroll: false });

  const checkAccess = useCallback(async () => {
    const r = await fetch('/api/room/subscription', { headers: await roomAuthHeaders() }).catch(() => null);
    const d = r && r.ok ? ((await r.json()) as SubscriptionState) : null;
    setAccess(d);
    setChecking(false);
    return d;
  }, []);

  // Dopo il pagamento il webhook Stripe può arrivare con qualche secondo di
  // ritardo: si ricontrolla per ~30 secondi prima di mostrare il paywall.
  useEffect(() => {
    let alive = true;
    let tries = 0;
    const tick = async () => {
      const d = await checkAccess();
      if (alive && justPaid && !d?.active && tries++ < 10) setTimeout(tick, 3000);
    };
    tick();
    return () => { alive = false; };
  }, [checkAccess, justPaid]);

  return (
    <div className="w-full max-w-4xl mx-auto min-w-0 overflow-x-hidden">
      <div className="mb-4 min-w-0">
        <h1 className="text-[26px] leading-tight font-semibold text-white">La Room</h1>
        <p className="text-sm text-zinc-500 mt-1">La community dei founder che shippano ogni giorno</p>
      </div>

      {/* Nav principale */}
      <div className="border-b border-zinc-900 mb-5" role="tablist" aria-label="Sezioni Room">
        <div className="flex justify-between max-w-3xl mx-auto min-w-0 overflow-x-auto">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button key={t.id} role="tab" aria-selected={active} onClick={() => select(t.id)}
                className={`flex flex-col items-center gap-1 px-4 pt-1.5 pb-2 min-w-[64px] shrink-0 transition-colors ${active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                <t.icon size={17} className={active ? 'text-room' : ''} />
                <span className="font-mono text-xs font-medium">{t.label}</span>
                <span className={`h-0.5 w-full rounded-full transition-colors ${active ? 'bg-room' : 'bg-transparent'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Sotto-sezioni per Chat: Live Chat | Forum */}
      {tab === 'chat' && (
        <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-2xl mb-5" role="tablist" aria-label="Tipo chat">
          {(['live', 'forum'] as const).map((s) => (
            <button key={s} role="tab" aria-selected={sub === s} onClick={() => selectSub(s)}
              className={`py-2.5 font-mono text-[13px] font-medium rounded-xl transition-colors ${sub === s ? 'bg-zinc-900 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300 border border-transparent'}`}>
              {s === 'live' ? 'Chat live' : 'Forum'}
            </button>
          ))}
        </div>
      )}

      {checking ? (
        <div className="flex justify-center py-20" role="status" aria-label="Verifica abbonamento"><Loader2 className="animate-spin text-room" /></div>
      ) : !access?.active ? (
        justPaid ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#0b0d12]/90 p-8 text-center" role="status">
            <Loader2 className="animate-spin text-room mx-auto mb-3" />
            <p className="text-white font-medium">Pagamento ricevuto, attivazione in corso</p>
            <p className="text-sm text-zinc-500 mt-1">Di solito bastano pochi secondi.</p>
          </div>
        ) : (
          // Blocco graduato: si vede cosa c'è dentro, si blocca l'identità o l'azione.
          <div className="pb-32 lg:pb-24">
            {lockedSection === 'chat' && (
              <>
                <LockedPreview caption="I founder della Room si scrivono qui ogni giorno">
                  <ChatPreview />
                </LockedPreview>
                <button type="button" onClick={() => setJoinOpen(true)} aria-label="Abbonati per scrivere nella chat"
                  className="mt-3 w-full h-12 flex items-center gap-2 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[15px] text-zinc-500 hover:text-zinc-300 transition-colors">
                  <Lock size={15} aria-hidden /> Abbonati per scrivere in #generale
                </button>
              </>
            )}
            {lockedSection === 'forum' && (
              <LockedPreview caption="Domande, lavori da mostrare e discussioni tra founder">
                <PremiumPreview section="forum" />
              </LockedPreview>
            )}
            {lockedSection === 'network' && (
              <LockedPreview caption="Collaborazioni, offerte e richieste tra founder">
                <PremiumPreview section="network" />
              </LockedPreview>
            )}
            {lockedSection === 'ranks' && <RanksTab locked />}
            {lockedSection === 'eventi' && <EventsTab locked onJoin={() => setJoinOpen(true)} />}
            <JoinBar state={access} onRetry={checkAccess} initialPlan={searchParams?.get('piano')} open={joinOpen} onOpenChange={setJoinOpen} />
          </div>
        )
      ) : (
        <>
          {tab === 'chat' && (sub === 'live' ? <ChatTab /> : <ForumTab />)}
          {tab === 'forum' && <ForumTab />}
          {tab === 'ranks' && <RanksTab />}
          {tab === 'network' && <NetworkTab />}
          {tab === 'eventi' && <EventsTab />}
          <p className="text-[12px] text-zinc-600 mt-4">Segnala contenuti scorretti e blocca chi disturba: la moderazione rivede le segnalazioni entro 24 ore.</p>
        </>
      )}
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Suspense>
      <CommunityInner />
    </Suspense>
  );
}
