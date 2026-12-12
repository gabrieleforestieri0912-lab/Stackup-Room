'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { roomAuthHeaders } from '@/lib/auth-token';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { avatarGradient } from '@/lib/avatar';
import { isAllowedGifUrl } from '@/lib/room/validation';
import { Loader2, Mic, Trash2, Flag, Reply, Pencil, Hash, SmilePlus, Ban, X, ArrowUp, Play } from 'lucide-react';

// Chat della Room in stile Discord: messaggi raggruppati per autore, separatori
// per giorno, barra azioni al passaggio del mouse, reazioni sotto il messaggio,
// "sta scrivendo" sopra il composer. Le conferme sono dentro la pagina (niente
// alert/confirm del browser).

type Reaction = { emoji: string; count: number; mine: boolean };
export type Msg = {
  id: string; body: string; gif_url: string | null; audio_path: string | null;
  audio_seconds: number | null; created_at: string; author: string; mine: boolean; reactions: Reaction[];
  reply_to: string | null; edited_at: string | null;
  reply: { author: string; body: string; hidden: boolean } | null;
};

// Stesse reazioni accettate dal server (EMOJI in src/lib/room/community.ts).
export const REACTIONS = ['🔥', '🚀', '💡', '🙌'] as const;
const REPORT_REASONS = [
  { id: 'spam', label: 'Spam' },
  { id: 'odio', label: 'Odio' },
  { id: 'nsfw', label: 'NSFW' },
  { id: 'altro', label: 'Altro' },
] as const;
const GROUP_MS = 5 * 60 * 1000;

async function authed(path: string, init?: RequestInit) {
  return fetch(path, { ...init, headers: { ...(init?.headers || {}), ...(await roomAuthHeaders()) } });
}

// Le emoji nel testo dei messaggi restano fuori (scelta di prodotto): le
// reazioni sono il posto per le emoji.
const EMOJI_RE = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{FE0E}\u{FE0F}\u{200D}\u{20E3}]/gu;
function stripEmoji(text: string) {
  return text.replace(EMOJI_RE, '').replace(/\s{2,}/g, ' ').trim();
}

function renderBody(body: string, myHandle: string | null) {
  const parts = stripEmoji(body).split(/(@[a-z0-9_]{3,24})/gi);
  return parts.map((p, i) => {
    if (!/^@[a-z0-9_]{3,24}$/i.test(p)) return <span key={i}>{p}</span>;
    const me = myHandle && p.slice(1).toLowerCase() === myHandle.toLowerCase();
    return (
      <span key={i} className={`rounded px-0.5 font-medium ${me ? 'bg-ember/20 text-ember' : 'bg-room/15 text-room-bright'}`}>{p}</span>
    );
  });
}

export function mentionsMe(body: string, myHandle: string | null): boolean {
  if (!myHandle) return false;
  return new RegExp(`(^|\\W)@${myHandle}(\\W|$)`, 'i').test(body);
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export function dayLabel(d: Date, now = new Date()): string {
  if (sameDay(d, now)) return 'Oggi';
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return 'Ieri';
  return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
}

function stamp(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const day = dayLabel(d);
  return day === 'Oggi' || day === 'Ieri' ? `${day} alle ${time}` : `${d.toLocaleDateString('it-IT')} ${time}`;
}

/** Un messaggio continua il gruppo del precedente: stesso autore, stesso giorno, entro 5 minuti. */
export function isGrouped(prev: Msg | null, m: Msg): boolean {
  if (!prev || prev.author !== m.author || prev.mine !== m.mine || m.reply) return false;
  const a = new Date(prev.created_at);
  const b = new Date(m.created_at);
  return sameDay(a, b) && b.getTime() - a.getTime() < GROUP_MS;
}

function Avatar({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) {
  const clean = name.replace(/^@/, '');
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- avatar da URL arbitrario
    return <img src={src} alt="" width={size} height={size} className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden className="rounded-full shrink-0 flex items-center justify-center font-semibold text-white"
      style={{ width: size, height: size, background: avatarGradient(clean), fontSize: size * 0.34 }}>
      {clean.slice(0, 2).toUpperCase()}
    </span>
  );
}

function VoiceNote({ path, seconds }: { path: string; seconds: number | null }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const load = async () => {
    if (url) return;
    const r = await authed(`/api/room/voice?path=${encodeURIComponent(path)}`);
    if (!r.ok) { setError(true); return; }
    setUrl(await r.json().then((d) => d.url));
  };
  if (url) return <audio controls autoPlay src={url} className="mt-1 h-8 max-w-[260px]" />;
  return (
    <button onClick={load}
      className="mt-1 inline-flex items-center gap-2 h-9 pl-2 pr-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[13px] text-zinc-200 hover:bg-white/[0.07] transition-colors"
      aria-label={`Riproduci nota vocale${seconds ? ` di ${seconds} secondi` : ''}`}>
      <span className="w-6 h-6 rounded-full bg-room text-[#0B0D12] flex items-center justify-center"><Play size={12} fill="currentColor" /></span>
      <span className="font-mono tabular-nums">{error ? 'Audio non disponibile' : seconds ? `0:${String(seconds).padStart(2, '0')}` : 'Nota vocale'}</span>
    </button>
  );
}

function ToolbarButton({ label, onClick, children, danger }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label}
      className={`w-8 h-8 flex items-center justify-center rounded-md text-zinc-400 transition-colors ${danger ? 'hover:text-red-400 hover:bg-red-500/10' : 'hover:text-white hover:bg-white/[0.08]'}`}>
      {children}
    </button>
  );
}

export default function ChatTab({ onPresence }: { onPresence?: (p: { online: number; typing: number }) => void }) {
  const { user } = useAuth();
  const userId = user?.id || user?._id || null;
  const myHandle = ((user as { handle?: string | null } | null)?.handle) || null;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const [replyTo, setReplyTo] = useState<Msg | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [reportFor, setReportFor] = useState<string | null>(null);
  const [blockFor, setBlockFor] = useState<string | null>(null);
  const [online, setOnline] = useState(1);
  const [typing, setTyping] = useState(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chanRef = useRef<{ track: (s: object) => void } | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const r = await authed('/api/room/chat?limit=50');
      if (r.ok) setMsgs(await r.json().then((d) => d.messages || []));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 5000);
    return () => clearInterval(t);
  }, [load]);

  // Presenza: chiave stabile = utente + "sta scrivendo" altrui. Solo conteggi.
  useEffect(() => {
    if (!userId) return;
    const chan = supabase.channel('room-chat', { config: { presence: { key: userId } } });
    const sync = () => {
      const state = chan.presenceState() as Record<string, Array<{ typing?: boolean }>>;
      setOnline(Math.max(1, Object.keys(state).length));
      setTyping(Object.entries(state).filter(([k]) => k !== userId).filter(([, metas]) => metas.some((p) => p.typing)).length);
    };
    chan.on('presence', { event: 'sync' }, sync).subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        chanRef.current = chan;
        chan.track({ typing: false });
      }
    });
    return () => { supabase.removeChannel(chan); chanRef.current = null; };
  }, [userId]);

  useEffect(() => { onPresence?.({ online, typing }); }, [online, typing, onPresence]);

  // Resta in fondo quando arrivano messaggi, se l'utente era già in fondo.
  const atBottom = useRef(true);
  useEffect(() => {
    const el = listRef.current;
    if (el && atBottom.current) el.scrollTop = el.scrollHeight;
  }, [msgs.length]);

  const signalTyping = () => {
    chanRef.current?.track({ typing: true });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => chanRef.current?.track({ typing: false }), 2500);
  };

  const send = async (extra?: { audio_path?: string; audio_seconds?: number }) => {
    const bodyText = stripEmoji(text);
    if (!bodyText && !extra?.audio_path) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: Msg = {
      id: tempId, body: bodyText, gif_url: null, audio_path: extra?.audio_path || null,
      audio_seconds: extra?.audio_seconds || null, created_at: new Date().toISOString(),
      author: myHandle ? `@${myHandle}` : user?.name || 'Tu', mine: true, reactions: [],
      reply_to: replyTo?.id || null, edited_at: null,
      reply: replyTo ? { author: replyTo.author, body: replyTo.body, hidden: false } : null,
    };
    atBottom.current = true;
    setMsgs((prev) => [...prev, optimistic]);
    setText(''); setReplyTo(null);
    const r = await authed('/api/room/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: bodyText, reply_to: optimistic.reply_to, ...extra }),
    });
    if (r.ok) load(true);
    else {
      setMsgs((prev) => prev.filter((m) => m.id !== tempId));
      const d = await r.json().catch(() => ({}));
      toast.error(d.message || 'Messaggio non inviato. Riprova.');
    }
  };

  const react = async (m: Msg, emoji: string) => {
    setPickerFor(null);
    // Ottimistico: aggiorna subito il contatore, poi riallinea dal server.
    setMsgs((prev) => prev.map((x) => {
      if (x.id !== m.id) return x;
      const existing = x.reactions.find((r) => r.emoji === emoji);
      let reactions: Reaction[];
      if (existing?.mine) reactions = x.reactions.map((r) => r.emoji === emoji ? { ...r, count: r.count - 1, mine: false } : r).filter((r) => r.count > 0);
      else if (existing) reactions = x.reactions.map((r) => r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r);
      else reactions = [...x.reactions, { emoji, count: 1, mine: true }];
      return { ...x, reactions };
    }));
    const r = await authed(`/api/room/chat/${m.id}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ emoji }),
    });
    if (!r.ok) toast.error('Reazione non salvata.');
    load(true);
  };

  const saveEdit = async (id: string) => {
    const body = stripEmoji(editText);
    if (!body) return;
    const r = await authed(`/api/room/chat/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body }),
    });
    if (r.ok) { setEditingId(null); load(true); }
    else toast.error('Si può modificare solo entro 15 minuti.');
  };

  const remove = async (id: string) => {
    setConfirmDelete(null);
    setMsgs((prev) => prev.filter((m) => m.id !== id));
    const r = await authed(`/api/room/chat/${id}`, { method: 'DELETE' });
    if (!r.ok) toast.error('Messaggio non eliminato.');
    load(true);
  };

  const report = async (id: string, reason: string) => {
    setReportFor(null);
    const r = await authed('/api/room/reports', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_type: 'chat', target_id: id, reason }),
    });
    if (r.ok) toast.success('Segnalazione inviata');
    else toast.error('Segnalazione non inviata.');
  };

  const block = async (author: string) => {
    setBlockFor(null);
    const r = await authed('/api/room/blocks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handle: author }),
    });
    if (r.ok) toast.success(`${author} bloccato`);
    load(true);
  };

  const toggleRec = async () => {
    if (recording) { recRef.current?.stop(); setRecording(false); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        if (blob.size === 0) return;
        const fd = new FormData();
        fd.append('audio', blob, 'voce.webm');
        const r = await authed('/api/room/voice', { method: 'POST', body: fd });
        const d = await r.json().catch(() => ({}));
        if (r.ok) send({ audio_path: d.audio_path, audio_seconds: Math.round(blob.size / 16000) });
        else toast.error(d.message || 'Nota vocale non inviata.');
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      toast.error('Microfono non disponibile.');
    }
  };

  const rows = useMemo(() => msgs.map((m, i) => {
    const prev = i > 0 ? msgs[i - 1] : null;
    const newDay = !prev || !sameDay(new Date(prev.created_at), new Date(m.created_at));
    return { m, grouped: !newDay && isGrouped(prev, m), newDay };
  }), [msgs]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60dvh]" role="status" aria-label="Caricamento">
        <Loader2 className="animate-spin text-room" />
      </div>
    );
  }

  return (
    <section aria-label="Chat generale"
      className="flex flex-col h-[calc(100dvh-300px)] min-h-[440px] rounded-2xl border border-white/[0.07] bg-[#0b0d12]/90 overflow-hidden">
      {/* Testata canale */}
      <header className="flex items-center gap-2 h-12 px-4 border-b border-white/[0.06] shrink-0">
        <Hash size={18} className="text-zinc-500" aria-hidden />
        <h2 className="text-[15px] font-semibold text-white">generale</h2>
        <span className="hidden sm:block w-px h-5 bg-white/10 mx-1" aria-hidden />
        <p className="hidden sm:block text-[13px] text-zinc-500 truncate">Si parla di quello che shippi. I messaggi restano 7 giorni.</p>
        <span className="ml-auto flex items-center gap-1.5 text-[12px] text-zinc-400 font-mono tabular-nums shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden /> {online} online
        </span>
      </header>

      {/* Messaggi */}
      <div ref={listRef} className="flex-1 overflow-y-auto overflow-x-hidden py-4" aria-live="polite" aria-label="Messaggi"
        onScroll={(e) => { const el = e.currentTarget; atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }}>
        {msgs.length === 0 ? (
          <div className="h-full flex flex-col items-start justify-end px-4 pb-2">
            <span className="w-16 h-16 rounded-full bg-white/[0.05] flex items-center justify-center mb-4"><Hash size={32} className="text-zinc-400" /></span>
            <h3 className="text-2xl font-semibold text-white">Benvenuto in #generale</h3>
            <p className="text-sm text-zinc-400 mt-1">Nessun messaggio negli ultimi 7 giorni. Scrivi il primo.</p>
          </div>
        ) : (
          <ul>
            {rows.map(({ m, grouped, newDay }) => {
              const mention = !m.mine && mentionsMe(m.body, myHandle);
              const busy = pickerFor === m.id || confirmDelete === m.id || reportFor === m.id || blockFor === m.author;
              return (
                <li key={m.id} className="list-none">
                  {newDay && (
                    <div className="flex items-center gap-2 px-4 my-4" role="separator" aria-label={dayLabel(new Date(m.created_at))}>
                      <span className="flex-1 h-px bg-white/[0.08]" />
                      <span className="text-[12px] font-medium text-zinc-500 first-letter:uppercase">{dayLabel(new Date(m.created_at))}</span>
                      <span className="flex-1 h-px bg-white/[0.08]" />
                    </div>
                  )}
                  <div className={`group relative flex gap-4 pl-4 pr-12 ${grouped ? 'py-0.5' : 'pt-2 pb-0.5 mt-2'} ${
                    mention ? 'bg-ember/[0.07] border-l-2 border-ember' : busy ? 'bg-white/[0.035]' : 'hover:bg-white/[0.035]'
                  } ${m.id.startsWith('temp-') ? 'opacity-60' : ''}`}>
                    {/* Gutter: avatar oppure ora al passaggio del mouse */}
                    <div className="w-10 shrink-0 flex justify-center">
                      {grouped ? (
                        <time className="text-[11px] leading-[22px] text-zinc-600 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                          {new Date(m.created_at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                        </time>
                      ) : (
                        <Avatar name={m.author} src={m.mine ? user?.avatar : null} />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      {m.reply && (
                        <div className="relative flex items-center gap-1.5 mb-1 -ml-7 text-[12px] text-zinc-400 min-w-0">
                          <span aria-hidden className="w-6 h-2.5 border-l-2 border-t-2 border-zinc-700 rounded-tl-md mt-2 shrink-0" />
                          <Avatar name={m.reply.author} size={16} />
                          <span className="font-medium text-zinc-300 shrink-0">{m.reply.author}</span>
                          <span className="truncate">{m.reply.hidden ? 'Messaggio nascosto (autore bloccato)' : stripEmoji(m.reply.body) || 'Allegato'}</span>
                        </div>
                      )}
                      {!grouped && (
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className={`text-[15px] font-medium truncate ${m.mine ? 'text-room-bright' : 'text-white'}`}>{m.author}</span>
                          <time className="text-[12px] text-zinc-500 shrink-0">{stamp(m.created_at)}</time>
                        </div>
                      )}

                      {editingId === m.id ? (
                        <div className="mt-1">
                          <textarea aria-label="Modifica messaggio" autoFocus rows={2} maxLength={2000} value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(m.id); }
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="w-full resize-none rounded-lg bg-white/[0.05] border border-white/10 focus:border-room/60 outline-none px-3 py-2 text-[15px] text-zinc-100" />
                          <p className="text-[12px] text-zinc-500 mt-1">Esc per annullare · Invio per salvare</p>
                        </div>
                      ) : (
                        m.body && (
                          <p className="text-[15px] leading-[1.4] text-zinc-200 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                            {renderBody(m.body, myHandle)}
                            {m.edited_at && <span className="text-[11px] text-zinc-500 ml-1">(modificato)</span>}
                          </p>
                        )
                      )}

                      {m.gif_url && isAllowedGifUrl(m.gif_url) && (
                        // eslint-disable-next-line @next/next/no-img-element -- GIF Tenor
                        <img src={m.gif_url} alt="GIF" loading="lazy" className="mt-1.5 max-w-[280px] max-h-[220px] rounded-lg" />
                      )}
                      {m.audio_path && <VoiceNote path={m.audio_path} seconds={m.audio_seconds} />}

                      {m.reactions.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {m.reactions.map((r) => (
                            <button key={r.emoji} type="button" onClick={() => react(m, r.emoji)} aria-pressed={r.mine}
                              aria-label={`${r.emoji} ${r.count}, ${r.mine ? 'rimuovi la tua reazione' : 'aggiungi la tua reazione'}`}
                              className={`h-6 px-1.5 inline-flex items-center gap-1 rounded-md border text-[13px] transition-colors ${
                                r.mine ? 'bg-room/15 border-room/50 text-room-bright' : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:border-white/20'
                              }`}>
                              <span>{r.emoji}</span><span className="font-mono text-[12px] tabular-nums">{r.count}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Conferme dentro la pagina */}
                      {confirmDelete === m.id && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]" role="alertdialog" aria-label="Conferma eliminazione">
                          <span className="text-zinc-300">Eliminare questo messaggio?</span>
                          <button onClick={() => remove(m.id)} className="h-7 px-3 rounded-md bg-red-600 hover:bg-red-500 text-white font-medium">Elimina</button>
                          <button onClick={() => setConfirmDelete(null)} className="h-7 px-3 rounded-md text-zinc-400 hover:text-white">Annulla</button>
                        </div>
                      )}
                      {reportFor === m.id && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[13px]" role="dialog" aria-label="Motivo della segnalazione">
                          <span className="text-zinc-300 mr-1">Segnala come</span>
                          {REPORT_REASONS.map((r) => (
                            <button key={r.id} onClick={() => report(m.id, r.id)} className="h-7 px-2.5 rounded-md bg-white/[0.05] border border-white/10 text-zinc-200 hover:border-white/25">{r.label}</button>
                          ))}
                          <button onClick={() => setReportFor(null)} className="h-7 px-2 text-zinc-500 hover:text-white">Annulla</button>
                        </div>
                      )}
                      {blockFor === m.author && !grouped && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]" role="alertdialog" aria-label="Conferma blocco">
                          <span className="text-zinc-300">Bloccare {m.author}? Non vedrai più i suoi messaggi.</span>
                          <button onClick={() => block(m.author)} className="h-7 px-3 rounded-md bg-red-600 hover:bg-red-500 text-white font-medium">Blocca</button>
                          <button onClick={() => setBlockFor(null)} className="h-7 px-3 rounded-md text-zinc-400 hover:text-white">Annulla</button>
                        </div>
                      )}
                    </div>

                    {/* Barra azioni in stile Discord */}
                    {!m.id.startsWith('temp-') && editingId !== m.id && (
                      <div className={`absolute right-4 -top-4 z-10 flex items-center gap-0.5 p-0.5 rounded-lg bg-[#14171d] border border-white/10 shadow-lg shadow-black/40 ${
                        pickerFor === m.id ? 'flex' : 'hidden group-hover:flex group-focus-within:flex'
                      }`}>
                        {pickerFor === m.id ? (
                          <>
                            {REACTIONS.map((e) => (
                              <button key={e} type="button" onClick={() => react(m, e)} aria-label={`Reagisci con ${e}`}
                                className="w-8 h-8 rounded-md text-[17px] hover:bg-white/[0.08] transition-transform active:scale-90">{e}</button>
                            ))}
                            <ToolbarButton label="Chiudi reazioni" onClick={() => setPickerFor(null)}><X size={16} /></ToolbarButton>
                          </>
                        ) : (
                          <>
                            <ToolbarButton label="Aggiungi reazione" onClick={() => setPickerFor(m.id)}><SmilePlus size={17} /></ToolbarButton>
                            <ToolbarButton label={`Rispondi a ${m.author}`} onClick={() => { setReplyTo(m); inputRef.current?.focus(); }}><Reply size={17} /></ToolbarButton>
                            {m.mine ? (
                              <>
                                {m.body && !m.audio_path && (
                                  <ToolbarButton label="Modifica messaggio" onClick={() => { setEditingId(m.id); setEditText(m.body); }}><Pencil size={16} /></ToolbarButton>
                                )}
                                <ToolbarButton label="Elimina messaggio" danger onClick={() => setConfirmDelete(m.id)}><Trash2 size={16} /></ToolbarButton>
                              </>
                            ) : (
                              <>
                                <ToolbarButton label="Segnala messaggio" onClick={() => setReportFor(m.id)}><Flag size={16} /></ToolbarButton>
                                {m.author.startsWith('@') && (
                                  <ToolbarButton label={`Blocca ${m.author}`} danger onClick={() => setBlockFor(m.author)}><Ban size={16} /></ToolbarButton>
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Composer */}
      <div className="px-4 pb-4 shrink-0">
        <p className="h-5 text-[12px] text-zinc-400 flex items-center gap-1.5" aria-live="polite">
          {typing > 0 && (
            <>
              <span className="typing-dots" aria-hidden><span /><span /><span /></span>
              {typing === 1 ? 'Qualcuno sta scrivendo…' : `${typing} persone stanno scrivendo…`}
            </>
          )}
        </p>
        <div className="rounded-xl bg-white/[0.05] border border-white/[0.06] focus-within:border-white/15 transition-colors">
          {replyTo && (
            <div className="flex items-center gap-2 px-3 h-9 border-b border-white/[0.06] text-[13px] text-zinc-400">
              <span className="truncate min-w-0">Rispondi a <span className="font-medium text-zinc-200">{replyTo.author}</span></span>
              <button onClick={() => setReplyTo(null)} aria-label="Annulla risposta" className="ml-auto w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 text-zinc-400"><X size={14} /></button>
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-1 p-1.5">
            <textarea ref={inputRef} aria-label="Scrivi un messaggio" rows={1} maxLength={2000} value={text}
              onChange={(e) => { setText(e.target.value); signalTyping(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Scrivi in #generale"
              className="flex-1 min-w-0 max-h-40 resize-none bg-transparent outline-none px-2.5 py-2 text-[15px] text-zinc-100 placeholder:text-zinc-500 [field-sizing:content]" />
            <button type="button" onClick={toggleRec} aria-label={recording ? 'Ferma registrazione' : 'Registra nota vocale'} aria-pressed={recording}
              className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${recording ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/[0.08]'}`}>
              <Mic size={18} />
            </button>
            <button aria-label="Invia" disabled={!text.trim()}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-room text-[#0B0D12] disabled:bg-white/[0.06] disabled:text-zinc-600 transition-colors">
              <ArrowUp size={18} />
            </button>
          </form>
        </div>
        {recording && <p className="mt-1.5 text-[12px] text-red-400">Registrazione in corso… tocca di nuovo il microfono per inviare</p>}
      </div>
    </section>
  );
}
