'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getAccessToken } from '@/lib/auth-token';
import { User, CalendarClock, Users, Sparkles, Settings, Mail, Lightbulb, Bug } from 'lucide-react';
import { initials, avatarGradient } from '@/lib/avatar';

export const LINKS = [
  { href: '/room/planner', label: 'Oggi', icon: CalendarClock, match: '/room/planner' },
  { href: '/room/community', label: 'Room', icon: Users, match: '/room/community' },
  { href: '/room/coach', label: 'Coach', icon: Sparkles, match: '/room/coach' },
  { href: '/room/you', label: 'Tu', icon: User, match: '/room/you' },
];

const SUPPORT: Array<{ href: string; label: string; icon: typeof Mail; external?: boolean }> = [
  { href: 'mailto:gabriele.forestieri0912@gmail.com', label: 'Scrivici', icon: Mail },
  { href: '/room/feature', label: 'Richiedi una funzione', icon: Lightbulb },
  { href: '/room/report', label: 'Segnala un bug', icon: Bug },
];

export default function RoomSidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    (async () => {
      const token = await getAccessToken();
      if (!token) return;
      const p = await fetch('/api/room/profile', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({}));
      if (p.profile) setProfile(p.profile);
    })();
  }, []);

  const name = String(profile?.name || user?.name || user?.email || 'Utente');
  const handle = profile?.handle as string | null;
  const avatar = !imgErr ? String((profile?.avatar_url as string) || (profile?.avatar as string) || user?.avatar || '') : '';

  return (
    <div className="room-sidebar flex flex-col h-full">
      {/* Logo */}
      <Link href="/room" className="flex items-center gap-2.5 px-3 h-14 mb-1">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo statico del progetto */}
        <img src="/stackup.png" alt="" width={28} height={28} className="w-7 h-7 object-contain shrink-0" />
        <span className="font-mono text-[15px] font-semibold text-white">Stackup Room</span>
      </Link>
      <div className="border-t border-white/[0.06] mx-1 mb-3" />

      {/* Nav principale */}
      <nav className="space-y-0.5 overflow-y-auto" aria-label="Room">
        {LINKS.map((n) => {
          const active = (pathname || '') === n.match || (pathname || '').startsWith(`${n.match}/`);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-3 h-9 font-mono text-[13px] font-medium rounded-lg transition-colors ${
                active
                  ? 'bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <n.icon size={16} strokeWidth={1.75} className={active ? 'text-room' : 'text-zinc-500'} />
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      {/* Support */}
      <div className="border-t border-white/[0.06] pt-4 mt-3">
        <p className="px-3 mb-1.5 text-xs font-medium text-zinc-600">Supporto</p>
        <nav className="space-y-0.5" aria-label="Supporto">
          {SUPPORT.map((s) => {
            const cls = 'flex items-center gap-2.5 px-3 h-8 text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] rounded-lg transition-colors';
            const inner = (<>
              <s.icon size={16} strokeWidth={1.75} className="text-zinc-500" />
              {s.label}
            </>);
            return s.external ? (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
            ) : (
              <Link key={s.href} href={s.href} className={cls}>{inner}</Link>
            );
          })}
        </nav>
      </div>

      {/* Utente in basso */}
      <div className="border-t border-white/[0.06] mt-3 pt-3 flex items-center gap-2 px-1">
        <Link href="/room/settings" className="flex items-center gap-2.5 flex-1 min-w-0 py-1" title="Impostazioni">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatar da URL arbitrario
            <img src={avatar} alt={name} onError={() => setImgErr(true)} className="w-8 h-8 rounded-full object-cover border border-white/10 shrink-0" />
          ) : (
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0" style={{ background: avatarGradient(handle || name) }} aria-hidden>
              {initials(name)}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-white">{name}</span>
            <span className="block truncate font-mono text-[11px] text-zinc-500">{handle ? `@${handle}` : 'Piano gratuito'}</span>
          </span>
        </Link>
        <Link href="/room/settings" aria-label="Impostazioni" title="Impostazioni"
          className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900/60 transition-colors shrink-0">
          <Settings size={16} />
        </Link>
      </div>
    </div>
  );
}
