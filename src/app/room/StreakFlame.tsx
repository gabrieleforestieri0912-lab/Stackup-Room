import { useId } from 'react';

// Fiamma della streak: piena (nucleo dorato, corpo ember) e viva (due strati
// che tremolano a ritmi diversi). Spenta = sagoma grigia, ferma: si accende
// quando la streak è in corso. Le animazioni rispettano "riduci animazioni"
// (media query e classe .reduced-motion in globals.css).

export default function StreakFlame({
  size = 24,
  lit = true,
  className = '',
  title,
}: {
  size?: number;
  lit?: boolean;
  className?: string;
  /** Testo accessibile; senza, la fiamma è decorativa. */
  title?: string;
}) {
  const id = useId().replace(/:/g, '');
  const body = `flame-body-${id}`;
  const core = `flame-core-${id}`;
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 64 77"
      className={`shrink-0 overflow-visible ${lit ? 'streak-flame-lit' : ''} ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lit ? '#FFD86B' : '#52525b'} />
          <stop offset="0.55" stopColor={lit ? '#FF8A3D' : '#3f3f46'} />
          <stop offset="1" stopColor={lit ? '#E8590C' : '#27272a'} />
        </linearGradient>
        <linearGradient id={core} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lit ? '#FFF6D6' : '#71717a'} />
          <stop offset="1" stopColor={lit ? '#FFC94D' : '#52525b'} />
        </linearGradient>
      </defs>
      <path
        className={lit ? 'flame-anim' : undefined}
        fill={`url(#${body})`}
        d="M32 2c4 12 18 20 21 36 3 18-7 37-21 37S8 66 10 49c1-10 7-16 10-24 3 7 6 10 9 12 0-12-1-23 3-35z"
      />
      <path
        className={lit ? 'flame-anim-inner' : undefined}
        fill={`url(#${core})`}
        d="M32 35c3 8 11 14 11 25 0 9-5 14-11 14s-11-5-11-13c0-8 6-12 8-18 1 4 3 5 4 6 0-5-2-9-1-14z"
      />
    </svg>
  );
}
