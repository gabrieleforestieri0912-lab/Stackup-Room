export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HANDLE_RE = /^[a-z0-9_]{3,24}$/;

export function normalizeHandle(v: unknown): string {
  return typeof v === 'string' ? v.trim().toLowerCase() : '';
}

export function isValidHandle(h: string): boolean {
  return HANDLE_RE.test(h);
}

export function isValidUrlOrEmpty(v: unknown): boolean {
  if (v === '' || v == null) return true;
  if (typeof v !== 'string') return false;
  if (v.length > 500) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isAdult16(birthDate: string): boolean {
  const d = new Date(birthDate);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  const min = new Date(now.getFullYear() - 16, now.getMonth(), now.getDate());
  return d <= min;
}

/**
 * GIF in chat: solo https da Tenor (il fornitore di /api/room/gifs). Un URL
 * qualunque diventerebbe un pixel di tracciamento sull'IP di chi legge la chat.
 */
export function isAllowedGifUrl(v: unknown): boolean {
  if (typeof v !== 'string' || !v) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' && (u.hostname === 'tenor.com' || u.hostname.endsWith('.tenor.com'));
  } catch {
    return false;
  }
}
