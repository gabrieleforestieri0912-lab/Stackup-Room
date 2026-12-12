// Primitivi UI condivisi della Room.
// Arancione (#FF6900) = primario della piattaforma (azioni, nav attiva, progress, link)
// ember (#FF8A3D) / gold = solo streak & gamification
// Tutte le pagine Room devono usare questi componenti per restare consistenti.

import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export const ROOM = {
  bg: '#0A0B0E',
  primary: '#FF6900',
  primaryBright: '#FFB86A',
  ember: '#FF8A3D',
  gold: '#FFC94D',
  inkOnPrimary: '#0B0D12',
} as const;

export function RoomLoader({ label = 'Caricamento' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-20" role="status" aria-label={label}>
      <Loader2 className="animate-spin text-room" />
    </div>
  );
}

export function RoomHeader({
  eyebrow,
  title,
  sub,
  actions,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-zinc-500 text-sm font-medium mb-1">{eyebrow}</p>
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.01em] text-white mb-1">{title}</h1>
          {sub && <p className="text-sm text-zinc-400">{sub}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function RoomCard({
  children,
  className = '',
  href,
}: {
  children: React.ReactNode;
  className?: string;
  href?: string;
}) {
  const cls = `bg-room-bg border border-white/[0.07] rounded-2xl p-6 transition-colors ${className}`;
  if (href) {
    return (
      <Link href={href} className={`${cls} block hover:border-white/15`}>
        {children}
      </Link>
    );
  }
  return <div className={cls}>{children}</div>;
}

export function StatCard({
  icon: Icon,
  value,
  label,
  href,
  accent = 'primary',
}: {
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  value: React.ReactNode;
  label: string;
  href?: string;
  accent?: 'primary' | 'ember' | 'gold';
}) {
  const color =
    accent === 'ember' ? 'text-ember' : accent === 'gold' ? 'text-gold' : 'text-room';
  const body = (
    <>
      <div className="flex items-center gap-2 text-zinc-500">
        <Icon size={16} className={color} />
        <p className="text-[13px] font-medium">{label}</p>
      </div>
      <p className="mt-2 font-mono text-2xl font-medium text-white tabular-nums">{value}</p>
    </>
  );
  const cls =
    'bg-room-bg border border-white/[0.07] rounded-2xl p-4 transition-colors hover:border-white/15';
  if (href) {
    return (
      <Link href={href} className={cls}>
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}

export function RoomButton({
  children,
  className = '',
  variant = 'primary',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }) {
  const base =
    variant === 'primary'
      ? 'bg-room text-[#0B0D12] hover:bg-room-bright font-semibold'
      : 'bg-white/[0.04] border border-white/10 text-zinc-100 hover:bg-white/[0.07] font-medium';
  return (
    <button className={`h-10 px-4 text-sm rounded-[10px] transition-[background-color,border-color,transform] active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100 ${base} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export const roomInput =
  'w-full h-10 px-3.5 bg-black/40 border border-white/10 focus:border-room/70 outline-none text-zinc-100 text-sm rounded-[10px] placeholder:text-zinc-600 transition-colors';

// Colonne di contenuto: centralizzate e non a tutta la larghezza.
export const roomNarrow = 'w-full max-w-2xl mx-auto'; // form e impostazioni
export const roomColumn = 'w-full max-w-3xl mx-auto'; // chat e contenuti conversazionali
