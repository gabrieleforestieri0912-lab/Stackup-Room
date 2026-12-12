'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Mail, Lock, User, UserPlus, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const PASSWORD_RULES = [
  { label: 'Min. 8 caratteri', test: (v: string) => v.length >= 8 },
  { label: 'Una lettera', test: (v: string) => /[a-zA-Z]/.test(v) },
  { label: 'Un numero', test: (v: string) => /\d/.test(v) },
];

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  // Secondo passo: codice inviato all'email, l'account nasce solo dopo la verifica.
  const [codeStep, setCodeStep] = useState(false);
  const [code, setCode] = useState('');
  const { register } = useAuth();
  const router = useRouter();

  const strength = PASSWORD_RULES.filter((r) => r.test(password)).length;
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-emerald-500'];
  const match = confirmPw ? password === confirmPw : null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPw) {
      setError('Le password non coincidono.');
      return;
    }
    if (strength < 3) {
      setError('Password troppo debole.');
      return;
    }
    if (!acceptedTerms) {
      setError('Devi accettare i termini e condizioni.');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      setCodeStep(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante la registrazione.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const u = await register(name, email, password, code.trim());
      router.push(u?.onboardingCompleted === false ? '/onboarding' : '/room');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Codice non valido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 sm:px-6 py-6 bg-black relative overflow-hidden">

      <Link
        href="/"
        className="absolute top-6 left-6 text-zinc-500 hover:text-orange-400 transition-colors text-xs font-bold font-mono"
      >
        Home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-orange-500/20 text-orange-400 flex items-center justify-center mx-auto mb-4 rounded-xl">
            <UserPlus size={24} />
          </div>
          <h1 className="text-2xl font-jakarta font-semibold text-zinc-100">Unisciti a noi.</h1>
          <p className="text-sm text-zinc-400 mt-1 font-medium">Inizia il tuo viaggio verso l&apos;eccellenza tecnica.</p>
        </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold rounded-xl flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
              {error}
            </motion.div>
          )}

          {codeStep ? (
            <form onSubmit={handleVerify} className="space-y-4" aria-label="Verifica email">
              <p className="text-sm text-zinc-400 leading-relaxed">
                Ti abbiamo inviato un codice a <span className="text-zinc-100 font-medium">{email}</span>. Inseriscilo per creare l&apos;account.
              </p>
              <div>
                <label htmlFor="reg-code" className="block text-xs font-medium text-zinc-400 mb-1.5">Codice a 6 cifre</label>
                <input
                  id="reg-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoFocus
                  className="w-full px-4 py-3.5 bg-black border border-zinc-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 outline-none transition-colors font-mono text-lg tracking-[0.3em] text-zinc-100 rounded-xl"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full py-3.5 bg-orange-600 text-white font-semibold hover:bg-orange-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed rounded-xl flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={16} />}
                {loading ? 'Verifica in corso' : 'Verifica e crea account'}
              </button>
              <button
                type="button"
                onClick={() => { setCodeStep(false); setCode(''); setError(''); }}
                className="w-full text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Modifica i dati o reinvia il codice
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-mono font-semibold text-zinc-400 mb-1.5">Nome Completo</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-orange-400 transition-colors" size={16} />
                <input
                  type="text"
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-black border border-zinc-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 outline-none transition-colors font-medium text-zinc-100 text-sm rounded-xl"
                  placeholder="Mario Rossi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-semibold text-zinc-400 mb-1.5">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-orange-400 transition-colors" size={16} />
                <input
                  type="email"
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-black border border-zinc-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 outline-none transition-colors font-medium text-zinc-100 text-sm rounded-xl"
                  placeholder="nome@esempio.it"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-semibold text-zinc-400 mb-1.5">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-orange-400 transition-colors" size={16} />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  className="w-full pl-11 pr-11 py-3.5 bg-black border border-zinc-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 outline-none transition-colors font-medium text-zinc-100 text-sm rounded-xl"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {password && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${strength > i ? colors[i] : 'bg-zinc-800'}`} />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {PASSWORD_RULES.map((rule) => {
                      const ok = rule.test(password);
                      return (
                        <span key={rule.label} className={`text-[10px] font-bold font-mono flex items-center gap-1 ${ok ? 'text-emerald-400' : 'text-zinc-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
                          {rule.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-mono font-semibold text-zinc-400 mb-1.5">Conferma Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-orange-400 transition-colors" size={16} />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  className="w-full pl-11 pr-11 py-3.5 bg-black border border-zinc-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 outline-none transition-colors font-medium text-zinc-100 text-sm rounded-xl"
                  placeholder="••••••••"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {confirmPw && (
                <p className={`mt-1 text-[10px] font-bold font-mono flex items-center gap-1 ${match ? 'text-emerald-400' : 'text-red-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${match ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {match ? 'Corrispondono' : 'Non coincidono'}
                </p>
              )}
            </div>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 bg-black border border-zinc-700 rounded-md accent-orange-500 cursor-pointer"
              />
              <span className="text-xs text-zinc-400 group-hover:text-zinc-300 transition-colors leading-relaxed">
                Accetto i{' '}
                <Link href="/terms" className="text-orange-400 hover:text-orange-300 font-bold">Termini e Condizioni</Link>{' '}
                e la{' '}
                <Link href="/privacy" className="text-orange-400 hover:text-orange-300 font-bold">Privacy Policy</Link>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-orange-600 text-white font-bold hover:bg-orange-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={16} />}
              {loading ? 'Invio codice' : 'Crea account'}
            </button>
          </form>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="bg-black px-4 text-zinc-500 font-mono font-bold">Oppure</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback` } })}
              className="w-full py-3.5 bg-zinc-900 border border-zinc-700/60 text-zinc-300 font-bold hover:bg-[#4285F4]/10 hover:border-[#4285F4]/30 hover:text-white transition-colors flex items-center justify-center gap-3 text-sm rounded-xl"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continua con Google
            </button>

            <button
              onClick={() => supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: `${window.location.origin}/auth/callback` } })}
              className="w-full py-3.5 bg-zinc-900 border border-zinc-700/60 text-zinc-300 font-bold hover:bg-zinc-700/30 hover:border-zinc-500/30 hover:text-white transition-colors flex items-center justify-center gap-3 text-sm rounded-xl"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              Continua con GitHub
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500 font-medium">
            Hai già un account?{' '}
            <Link href="/login" className="text-orange-400 hover:text-orange-300 font-bold transition-colors">Accedi</Link>
          </p>
      </motion.div>
    </main>
  );
};

export default Register;

