 
/* eslint-disable react/no-unescaped-entities */
"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Users,
  Target,
  Code,
  Sparkles,
  Check,
  Star,
  Lightbulb,
  Rocket,
  BookOpen,
  Zap,
  Lock,
  Calendar,
  Megaphone,
  Wrench,
  TrendingUp,
  DollarSign,
  Code2,
  RefreshCw,
  Terminal,
  Search,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import { useAuth } from "@/context/AuthContext";
import { FAQ, SHIP_RESOURCES, GUIDE_CARDS, PATHS, COURSES_PREVIEW } from "@/data/landingData";
import { PAID_FEATURES } from "@/data/subscriptionOffer";
import { AI_SKILLS } from "@/data/aiSkillsData";

function highlightText(text: string) {
  const greenWords = ['certificato', 'LinkedIn', 'curriculum', 'community privata', 'progetti guidati'];
  const redWords: string[] = [];

  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const greenPattern = greenWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const redPattern = redWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const pattern = `(${greenPattern}|${redPattern})`;
  const regex = new RegExp(pattern, 'gi');

  const parts = text.split(regex);
  return parts.map((part, i) => {
    if (!part) return null;
    const lower = part.toLowerCase();
    if (greenWords.some(w => lower === w.toLowerCase())) {
      return <span key={i} className="text-emerald-400 font-semibold">{part}</span>;
    }
    if (redWords.some(w => lower === w.toLowerCase())) {
      return <span key={i} className="text-red-400 font-semibold">{part}</span>;
    }
    return part;
  });
}

function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function coursesItemListJsonLd() {
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://stackup.academy').replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: COURSES_PREVIEW.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.title,
      url: `${siteUrl}/courses/${c.id}`,
    })),
  };
}

const Home: React.FC = () => {
  const { user } = useAuth();
  // Utenti loggati: le CTA pricing portano al catalogo corsi (acquisto),
  // non alla registrazione.
  // Piani a pagamento: chi è loggato va al paywall della community con il
  // piano scelto; chi non lo è si registra prima.
  const planHref = (plan: string) => (user ? `/room/community?piano=${plan}` : "/register");
  const pricingLabel = user ? "Abbonati" : "Inizia ora";
  return (
    <div className="bg-[#0a0a0a] min-h-screen overflow-x-hidden">
      {/* JSON-LD: FAQ (AEO/GEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()).replace(/</g, '\\u003c') }}
      />
      {/* JSON-LD: catalogo corsi in evidenza */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(coursesItemListJsonLd()).replace(/</g, '\\u003c') }}
      />
      {/* ===== HERO ===== */}
      <section className="relative pt-24 pb-8 lg:pt-32 lg:pb-16 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col items-center text-center gap-8">
            <p className="text-sm font-medium text-orange-300/90">
              Per chi costruisce app da solo, con l&apos;IA, e vuole che paghino
            </p>

            <h1 className="max-w-4xl text-balance text-[40px] font-semibold leading-[1.04] tracking-[-0.025em] text-white sm:text-6xl md:text-[76px]">
              Smettila di creare app che non generano alcun profitto
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
              className="flex flex-col items-center gap-8"
            >
              <p className="text-lg sm:text-xl text-zinc-400 max-w-xl leading-relaxed">
                Una videochiamata 1 a 1 ogni settimana, progetti veri e una
                community di founder che lavorano ogni giorno. L&apos;obiettivo
                è arrivare al primo cliente pagante.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <Link
                  href="/register"
                  className="h-12 px-6 bg-white text-black rounded-xl font-semibold text-[15px] hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
                >
                  Unisciti alla community <ArrowRight size={16} />
                </Link>
                <Link
                  href="/courses"
                  className="h-12 px-6 bg-white/[0.03] border border-white/10 rounded-xl text-zinc-200 font-medium text-[15px] hover:bg-white/[0.06] transition-colors flex items-center justify-center gap-2"
                >
                  Esplora i corsi
                </Link>
              </div>

              <dl className="grid grid-cols-3 divide-x divide-white/[0.08] border-y border-white/[0.08] text-center">
                {[
                  { n: "1 a 1", l: "Videochiamata ogni settimana" },
                  { n: "Gruppo", l: "Videochiamata riservata" },
                  { n: "Ogni giorno", l: "Standup e community" },
                ].map((s) => (
                  <div key={s.l} className="px-5 sm:px-8 py-3">
                    <dt className="sr-only">{s.l}</dt>
                    <dd className="font-mono text-lg sm:text-xl font-medium text-white tabular-nums">{s.n}</dd>
                    <dd className="text-xs sm:text-[13px] text-zinc-500 mt-0.5">{s.l}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>

            {/* Guide rapide rettangolari */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto mt-12"
            >
              {[
                {
                  title: "Validare un'idea",
                  desc: "Trova un problema reale e verifica la domanda prima di scrivere codice.",
                  href: "/guide/validare-idea",
                },
                {
                  title: "Scegliere lo stack",
                  desc: "Next.js, Supabase, Vercel: gli strumenti per pubblicare in fretta.",
                  href: "/guide/scegliere-stack",
                },
                {
                  title: "Pricing & go-to-market",
                  desc: "Modelli di revenue e strategie di lancio per founder solitari.",
                  href: "/guide/pricing-gtm",
                },
              ].map((g, i) => (
                <Link
                  key={i}
                  href={g.href}
                  className="flex items-center gap-4 p-5 bg-[#111] border border-zinc-800 rounded-xl hover:border-orange-300/30 hover:bg-black/80 transition-colors group"
                >
                  <Lock
                    size={24}
                    className="text-orange-400/40 group-hover:text-orange-300 transition-colors shrink-0"
                  />
                  <div className="min-w-0 text-left">
                    <h4 className="text-sm font-semibold text-white group-hover:text-orange-300 transition-colors truncate">
                      {g.title}
                    </h4>
                    <p className="text-xs text-zinc-400 font-medium leading-relaxed mt-0.5">
                      {g.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== RESOURCE ROADMAP ===== */}
      <section className="py-20 lg:py-28 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-14"
          >
            <Badge small textOnly>Resource Roadmap</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jakarta font-semibold text-white tracking-tight">
              Strumenti e Risorse
            </h2>
            <p className="text-zinc-400 font-medium text-base sm:text-lg mt-4">
              Link diretti a strumenti e documentazione che userai ogni giorno.
            </p>
            <Link
              href="/resources"
              className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-orange-400 hover:text-orange-300 transition-colors"
            >
              Vedi tutte le risorse →
            </Link>
          </motion.div>

          <div className="flex flex-col gap-0 border border-zinc-800 overflow-hidden rounded-2xl max-w-5xl mx-auto">
            {SHIP_RESOURCES.map((res, i) => {
              const Icon = res.icon;
              return (
                <Link
                  key={i}
                  href={res.href}
                  className={`group flex flex-wrap items-start gap-5 px-6 py-7 bg-zinc-950 hover:bg-zinc-900/60 transition-colors duration-200 no-underline ${
                    i < SHIP_RESOURCES.length - 1
                      ? "border-b border-zinc-800"
                      : ""
                  }`}
                >
                  <span className="w-9 h-9 border border-zinc-700 text-zinc-400 text-[11px] font-semibold flex items-center justify-center shrink-0 mt-1 rounded-xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="w-10 h-10 bg-orange-500/15 text-orange-400 flex items-center justify-center shrink-0 mt-0.5 rounded-xl">
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-orange-400 font-mono text-[9px] font-semibold mb-1">
                      {res.category}
                    </p>
                    <h3 className="text-base font-semibold text-white font-mono leading-snug mb-2">
                      {res.title}
                    </h3>
                    <p className="text-sm text-zinc-400 font-medium leading-relaxed">
                      {res.desc}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0 w-full sm:w-auto sm:ml-4 mt-1">
                    <p className="text-xs text-zinc-500 text-right max-w-[200px] leading-snug flex items-start gap-1.5">
                      <Lock size={11} className="shrink-0 mt-0.5" />
                      {res.memberNote}
                    </p>
                    <span className="text-sm font-semibold text-white group-hover:text-orange-300 transition-colors whitespace-nowrap">
                      Visualizza l'anteprima →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== PLAYBOOKS + AI SKILLS ===== */}
      <section
        id="metodo"
        className="pt-10 lg:pt-16 pb-20 lg:pb-28 relative overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mt-20 mb-16 max-w-5xl mx-auto"
          >
            <Badge>Playbook + competenze di intelligenza artificiale</Badge>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-6xl mx-auto">
            {AI_SKILLS.map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.6,
                    delay: i * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ scale: 1.02 }}
                  className="p-5 bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors flex flex-col"
                >
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-orange-500/10 text-orange-400 text-[9px] font-semibold mb-2 self-start">
                    {card.category}
                  </span>
                  <div className="flex items-start gap-3 mb-2">
                    <div className="w-10 h-10 bg-orange-500/10 text-orange-400 rounded-xl flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-white">{card.title}</h3>
                      <p className="text-xs text-zinc-400 font-medium leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {card.tags.map((t, j) => (
                      <span key={j} className="inline-flex items-center gap-1 px-2 py-0.5 bg-zinc-900 text-zinc-400 text-[8px] font-bold rounded-md">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center flex-col justify-between mt-auto pt-3 border-t border-zinc-800">
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 font-bold">
                      <Lock size={24} className="translate-y-px" />
                      {card.memberNote}
                    </span>
                    <Link
                      href={card.href}
                      className="text-xs font-semibold text-white hover:text-orange-400 transition-colors inline-flex items-center gap-1"
                    >
                      Anteprima →
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== CORSI ===== */}
      <section className="py-20 lg:py-28 bg-black/30 border-y border-zinc-900 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-14"
          >
            <Badge small textOnly>I Nostri Corsi</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jakarta font-semibold text-white tracking-tight">
              Corsi professionali
            </h2>
            <p className="text-zinc-400 font-medium text-base sm:text-lg mt-4">
              Dal frontend al backend, con esercizi e un progetto per ogni corso.
            </p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-orange-400 hover:text-orange-300 transition-colors"
            >
              Vedi tutti i corsi →
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {COURSES_PREVIEW.map((course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={`/courses/${course.id}`}
                    className="flex flex-col h-full bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors overflow-hidden group no-underline"
                >
                  <div className="p-5 flex flex-col flex-1 gap-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: course.color || '#f97316' }}
                        />
                        <span className="text-[10px] font-semibold text-zinc-400">
                          {course.tag}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 bg-zinc-900 text-zinc-400 text-[9px] font-semibold rounded-md">
                        {course.level}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white leading-snug group-hover:text-orange-300 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs text-zinc-500 font-medium leading-relaxed line-clamp-2 flex-1">
                      {course.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {course.skills?.slice(0, 3).map((skill, j) => (
                        <span key={j} className="px-2 py-0.5 bg-zinc-900 text-zinc-500 text-[9px] font-bold rounded-md">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500 mt-2 pt-3 border-t border-zinc-800/50">
                      <span className="flex items-center gap-1">
                        <BookOpen size={12} />
                        {course.duration}h
                      </span>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-zinc-900/50 border-t border-zinc-800/50 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white group-hover:text-orange-300 transition-colors flex items-center gap-1">
                      Scopri il corso <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== JOIN STACKUP ROOM ===== */}
      <section id="prezzi" className="py-20 lg:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-b from-orange-500/5 to-transparent -z-10" />
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-16"
          >
            <Badge className="mx-auto">Entra in Stackup Room</Badge>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-7xl mx-auto">
            {/* Piano Gratuito */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              whileHover={{ scale: 1.02 }}
              className="p-12 bg-[#111] border border-zinc-800 hover:border-orange-300/60 rounded-2xl relative flex flex-col transition-colors hover:shadow-[0_0_30px_oklch(.837_.128_66.29/.15)]"
            >
              <h3 className="text-2xl font-semibold text-white mb-3">Gratuito</h3>
              <div className="mb-5">
                <span className="text-5xl font-semibold text-white">€0</span>
                <span className="text-zinc-400 text-base font-medium ml-2">
                  per sempre
                </span>
              </div>
              <p className="text-lg text-zinc-400 font-medium mb-3">
                Per iniziare
              </p>
              <p className="text-base text-zinc-500 leading-relaxed mb-8">
                Inizia senza costi: corsi gratuiti, guide e risorse, e gli
                strumenti della Room per lavorare ogni giorno.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {[
                  "Accesso ai corsi gratuiti",
                  "Planner, streak e coach AI della Room",
                  "Guide e risorse gratuite",
                  "Profilo nel portfolio",
                  "Accesso al catalogo corsi",
                ].map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-zinc-300 font-medium"
                  >
                    <Check
                      size={14}
                      className="text-emerald-400 shrink-0 mt-0.5"
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="flex items-start gap-2 text-sm text-zinc-500 mb-6">
                <Lock size={14} className="shrink-0 mt-0.5" aria-hidden />
                Community e classifiche sono incluse solo nei piani a pagamento
              </p>
              <Link
                href={user ? "/courses" : "/register"}
                className="w-full py-4 bg-white text-black rounded-xl font-bold text-base hover:bg-zinc-200 transition-colors text-center block"
              >
                {user ? "Vai ai corsi" : "Inizia gratis"}
              </Link>
            </motion.div>

            {/* Piano Annuale */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ scale: 1.02 }}
              className="p-12 bg-[#111] border-2 border-orange-300 rounded-2xl relative flex flex-col shadow-[0_0_30px_oklch(.837_.128_66.29/.25)]"
            >
              <div className="absolute -top-3 right-6 px-3 py-1 rounded-lg bg-orange-300 text-black text-[10px] font-semibold">
                Un anno intero
              </div>
              <h3 className="text-2xl font-semibold text-white mb-3">Annuale</h3>
              <div className="mb-5">
                <span className="text-5xl font-semibold text-white">€297</span>
                <span className="text-zinc-400 text-base font-medium ml-2">
                  / anno
                </span>
                <div className="text-base text-orange-300 font-bold mt-1">
                  €24,75 al mese
                </div>
              </div>
              <p className="text-lg text-zinc-400 font-medium mb-3">
                Un anno per costruire
              </p>
              <p className="text-base text-zinc-500 leading-relaxed mb-8">
                Lo stesso accesso degli altri piani, pagato una volta per
                dodici mesi.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {PAID_FEATURES.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-zinc-300 font-medium"
                  >
                    <Check
                      size={14}
                      className="text-emerald-400 shrink-0 mt-0.5"
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={planHref("annuale")}
                className="w-full py-4 bg-orange-300 text-black rounded-xl font-bold text-base hover:bg-orange-200 transition-colors text-center block"
              >
                {pricingLabel}
              </Link>
            </motion.div>

            {/* Piano 6 Mesi */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.05 }}
              whileHover={{ scale: 1.02 }}
              className="p-12 bg-[#111] border border-zinc-800 hover:border-orange-300/60 rounded-2xl relative flex flex-col transition-colors hover:shadow-[0_0_30px_oklch(.837_.128_66.29/.15)]"
            >
              <h3 className="text-2xl font-semibold text-white mb-3">6 Mesi</h3>
              <div className="mb-5">
                <span className="text-5xl font-semibold text-white">€147</span>
                <span className="text-zinc-400 text-base font-medium ml-2">
                  / 6 mesi
                </span>
                <div className="text-base text-zinc-500 font-medium mt-1">
                  €24,50 al mese
                </div>
              </div>
              <p className="text-lg text-zinc-400 font-medium mb-3">
                Sei mesi
              </p>
              <p className="text-base text-zinc-500 leading-relaxed mb-8">
                Il tempo per lanciare un prodotto e trovare i primi utenti.
                Stesso accesso del piano annuale.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {PAID_FEATURES.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-zinc-300 font-medium"
                  >
                    <Check
                      size={14}
                      className="text-emerald-400 shrink-0 mt-0.5"
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={planHref("6mesi")}
                className="w-full py-4 bg-white text-black rounded-xl font-bold text-base hover:bg-zinc-200 transition-colors text-center block"
              >
                {pricingLabel}
              </Link>
            </motion.div>

            {/* Piano 3 Mesi */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="p-12 bg-[#111] border border-zinc-800 hover:border-orange-300/60 rounded-2xl relative flex flex-col transition-colors hover:shadow-[0_0_30px_oklch(.837_.128_66.29/.15)]"
            >
              <h3 className="text-2xl font-semibold text-white mb-3">3 Mesi</h3>
              <div className="mb-5">
                <span className="text-5xl font-semibold text-white">€74</span>
              <span className="text-zinc-400 text-base font-medium ml-2">
                / 3 mesi
              </span>
              <div className="text-base text-zinc-500 font-medium mt-1">
                €24,67 al mese
              </div>
            </div>
            <p className="text-lg text-zinc-400 font-medium mb-3">
              Tre mesi
            </p>
            <p className="text-base text-zinc-500 leading-relaxed mb-8">
              Per provare con un impegno breve. Stesso accesso degli altri
              piani.
            </p>
            <ul className="space-y-2 mb-6 flex-1">
              {PAID_FEATURES.map((f, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-zinc-300 font-medium"
                >
                  <Check
                    size={14}
                    className="text-emerald-400 shrink-0 mt-0.5"
                  />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={planHref("3mesi")}
              className="w-full py-4 bg-white text-black rounded-xl font-bold text-base hover:bg-zinc-200 transition-colors text-center block"
            >
              {pricingLabel}
            </Link>
            </motion.div>
          </div>

          <p className="text-center text-zinc-500 text-sm font-medium mt-8 max-w-lg mx-auto">
            Puoi annullare il rinnovo in qualsiasi momento. L'accesso rimarrà attivo per tutto il periodo per cui hai già pagato.{" "}
            <Link href="/abbonamento" className="text-orange-300 hover:text-orange-200 underline underline-offset-4">
              Cosa include l&apos;abbonamento
            </Link>
          </p>
        </div>
      </section>

      {/* ===== HO UNA DOMANDA ===== */}
      <section id="faq" className="py-20 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-16"
          >
            <Badge className="mx-auto">Domande Frequenti</Badge>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-6">
            {FAQ.map((item, idx) => (
              <motion.div
                key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              whileHover={{ scale: 1.02 }}
              className="bg-[#111] border border-zinc-800 rounded-2xl px-6 sm:px-8 py-6"
              >
                <h3 className="text-lg font-bold text-zinc-200 mb-3">
                  {item.q}
                </h3>
                <p className="text-base text-zinc-400 font-medium leading-relaxed">
                  {highlightText(item.a)}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center mt-10"
          >
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
            >
              Unisciti alla Community <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ===== PER CHI È FATTO ===== */}
      <section
        id="per-chi"
        className="py-20 lg:py-28 bg-black/30 border-y border-zinc-900 relative overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-14"
          >
            <Badge className="mx-auto">Questo posto è per te se...</Badge>
          </motion.div>

          {/* Card quadrate */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-8">
            {[
              {
                chi: "Hai appena iniziato",
                desc: "Conosci le basi ma non hai ancora pubblicato niente. Ti serve un ordine con cui procedere e qualcuno a cui chiedere.",
                icon: Rocket,
                color: "red",
              },
              {
                chi: "Vuoi cambiare lavoro",
                desc: "Lavori in un altro settore e vuoi passare allo sviluppo, ma non sai da quale linguaggio partire.",
                icon: RefreshCw,
                color: "blue",
              },
              {
                chi: "Programmi già",
                desc: "Scrivi codice per lavoro e vuoi costruire un prodotto tuo, dall'idea ai primi clienti.",
                icon: Zap,
                color: "yellow",
              },
            ].map((item, i) => {
              const colors = {
                red: "bg-red-500/15 text-red-400",
                blue: "bg-blue-500/15 text-blue-400",
                yellow: "bg-yellow-500/15 text-yellow-400",
              };
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  className="p-8 bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors flex flex-col items-center text-center aspect-square justify-center"
                >
                  <div
                    className={`w-14 h-14 flex items-center justify-center mb-4 rounded-xl ${colors[item.color as keyof typeof colors]}`}
                  >
                    <item.icon size={28} />
                  </div>
                <h3 className="text-lg font-semibold text-white mb-3">
                  {item.chi}
                </h3>
                <p className="text-sm text-zinc-400 font-medium leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
          </div>

          {/* Rettangolare verde */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.15 }}
            whileHover={{ scale: 1.02 }}
            className="max-w-5xl mx-auto p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-5"
            >
              <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                 <Check size={24} className="text-emerald-400" />
            </div>
            <div>
              <h4 className="text-base font-semibold text-emerald-400 mb-1">
                Perfetto per te se:
              </h4>
              <p className="text-sm text-zinc-300 font-medium leading-relaxed">
                Hai tempo da dedicare ogni settimana e preferisci un percorso
                in ordine ai tutorial sparsi. Studi costruendo progetti, e una
                volta a settimana ne parliamo in videochiamata.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== ABOUT ME ===== */}
      <section className="py-20 lg:py-28 bg-black/30 border-y border-zinc-900 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center text-center mb-10"
          >
            <Badge className="mx-auto">
              Gabriele Forestieri
            </Badge>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="flex justify-center mb-12"
          >
            <div className="w-72 h-72 sm:w-80 sm:h-80 bg-linear-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/10 rounded-2xl flex items-center justify-center overflow-hidden relative">
              <div className="absolute inset-0 bg-linear-to-br from-orange-500/5 to-transparent" />
              <div className="text-center relative z-10">
                <div className="w-24 h-24 mx-auto mb-4 bg-linear-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <span className="text-sm font-bold text-zinc-500">Gabriele Forestieri</span>
              </div>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="max-w-3xl mx-auto space-y-5 text-zinc-400 font-medium leading-[1.8] text-base sm:text-lg mb-12"
          >
            <p>
              Ho imparato a programmare da autodidatta. Studiando ho notato che molti corsi
              spiegano bene la sintassi, ma si fermano prima della parte difficile: mettere online
              un prodotto, collegare un database, gestire i pagamenti, trovare il primo utente.
            </p>
            <p>
              Stackup Room nasce per coprire quella parte. Corsi, progetti e videochiamate partono
              da quello che serve per pubblicare qualcosa di funzionante. L&apos;obiettivo è
              <span className="text-zinc-300"> costruire software che qualcuno paga.</span>
            </p>

            <p>
              Il metodo è semplice: si impara costruendo. Ogni corso ha esercizi e un progetto,
              e ogni settimana in videochiamata guardiamo insieme a che punto sei e cosa ti blocca.
            </p>

            <div className="w-full h-48 sm:h-64 bg-linear-to-br from-zinc-900/80 to-black border border-zinc-800 rounded-xl flex items-center justify-center my-8 overflow-hidden relative">
              <div className="absolute inset-0 bg-linear-to-t from-orange-500/3 to-transparent" />
              <div className="text-center relative z-10">
                <div className="w-16 h-16 mx-auto mb-3 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                </div>
                <span className="text-sm font-bold text-zinc-500">Sessione di mentoring</span>
              </div>
            </div>
          </motion.div>



          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/register"
              className="px-8 py-3.5 bg-orange-600 text-white font-bold text-sm hover:bg-orange-500 transition-colors rounded-xl inline-flex items-center gap-2"
            >
              Inizia il percorso <ArrowRight size={16} />
            </Link>
            <Link
              href="/courses"
              className="px-8 py-3.5 bg-black border border-zinc-800 text-zinc-200 font-bold text-sm hover:border-orange-400 hover:text-orange-400 transition-colors rounded-xl inline-flex items-center gap-2"
            >
              Esplora i corsi
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ===== COSA OTTERRAI ===== */}
      <section className="py-20 lg:py-28 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-16"
          >
            <Badge className="mx-auto">
              Cosa ottieni entrando in{" "}
              Stackup Room
            </Badge>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Star,
                title: "Videochiamata 1 a 1 ogni settimana",
                desc: "Per rivedere il codice, sbloccare un problema o decidere il prossimo passo del tuo progetto.",
                gradient: "from-orange-500/10 via-orange-500/5 to-transparent",
              },
              {
                icon: Users,
                title: "Videochiamata di gruppo",
                desc: "Un incontro riservato agli iscritti per mostrare i progressi e confrontarsi su cosa funziona.",
                gradient: "from-blue-500/10 via-blue-500/5 to-transparent",
              },
              {
                icon: Rocket,
                title: "Progetti funzionanti",
                desc: "Impari costruendo applicazioni vere, dal frontend al database, e le pubblichi online.",
                gradient: "from-emerald-500/10 via-emerald-500/5 to-transparent",
              },
              {
                icon: Target,
                title: "Supporto per la tua startup",
                desc: "Aiuto 1 a 1 per passare dall'idea al prodotto: cosa costruire prima, come lanciarlo, come trovare i primi clienti.",
                gradient: "from-purple-500/10 via-purple-500/5 to-transparent",
              },
            ].map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                whileHover={{ scale: 1.02 }}
                className="bg-[#111] border border-zinc-800 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className={`flex items-center justify-center p-8 bg-linear-to-br ${benefit.gradient} border-b border-zinc-800`}>
                  <motion.div
                    animate={{
                      scale: [1, 1.15, 1],
                      rotate: [0, 30, 0],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-16 h-16 flex items-center justify-center"
                  >
                    <benefit.icon size={28} className="text-white" />
                  </motion.div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-zinc-400 font-medium leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== GUIDES ===== */}
      <section className="py-20 lg:py-28 bg-black/30 border-y border-zinc-900 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-14"
          >
            <Badge small textOnly>Guide</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jakarta font-semibold text-white tracking-tight">
              Guide pratiche per{" "}
              sviluppare
            </h2>
            <p className="text-zinc-400 font-medium text-base sm:text-lg mt-4">
              Dalla teoria al codice: guide pratiche per costruire, lanciare e monetizzare la tua idea.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16 max-w-5xl mx-auto">
            {GUIDE_CARDS.map((guide, i) => {
              const Icon = guide.icon;
              return (
                <motion.div
                  key={guide.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  className="p-6 bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors flex flex-col"
                >
                  <div className="w-10 h-10 bg-orange-500/10 text-orange-400 rounded-xl flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <span className="inline-block px-2.5 py-1 bg-zinc-900 text-zinc-400 text-[9px] font-semibold rounded-lg mb-3 self-start">
                    {guide.tag}
                  </span>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-zinc-400 font-medium leading-relaxed flex-1">
                    {guide.desc}
                  </p>
                  <Link
                    href={guide.href}
                    className="mt-4 text-sm font-semibold text-orange-400 hover:text-orange-300 transition-colors inline-flex items-center gap-1"
                  >
                    Leggi →
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Separator */}
          <div className="relative mb-16">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-6 py-2 bg-black text-zinc-500 text-[10px] font-semibold border border-zinc-800 rounded-full">
                Oppure segui un percorso
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-12"
          >
            <Badge small textOnly>Percorsi di Carriera</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jakarta font-semibold text-white tracking-tight">
              Percorsi di{" "}
              carriera
            </h2>
            <p className="text-zinc-400 font-medium text-base sm:text-lg mt-4">
              Scegli il tuo percorso e diventa membro per sbloccare tutto.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {PATHS.map((path, i) => {
              const colorMap: Record<string, string> = {
                orange: "bg-orange-500/15 text-orange-400",
                blue: "bg-blue-500/15 text-blue-400",
                purple: "bg-purple-500/15 text-purple-400",
                emerald: "bg-emerald-500/15 text-emerald-400",
              };
              const iconMap: Record<string, React.ReactNode> = {
                orange: <Code size={18} />,
                blue: <Code size={18} />,
                purple: <Star size={18} />,
                emerald: <Code size={18} />,
              };
              return (
                <motion.div
                  key={path.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                >
                  <Link
                    href={path.href}
                  className="flex flex-col h-full bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors overflow-hidden group no-underline"
                  >
                    <div className="p-5 flex flex-col flex-1 gap-3">
                      <div className="flex items-start justify-between">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[path.color] || colorMap.orange}`}>
                          {iconMap[path.color] || <Code size={18} />}
                        </div>
                        <span className="px-2.5 py-1 bg-zinc-900 text-zinc-400 text-[10px] font-semibold rounded-lg">
                          {path.duration}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white leading-snug group-hover:text-orange-300 transition-colors">
                        {path.title}
                      </h3>
                      <p className="text-xs text-zinc-500 font-medium leading-relaxed line-clamp-2">
                        {path.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-auto">
                        {path.highlights.slice(0, 2).map((h, j) => (
                          <span key={j} className="px-2 py-0.5 bg-zinc-900 text-zinc-500 text-[9px] font-bold rounded-md">{h}</span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] font-bold text-zinc-500 mt-2 pt-3 border-t border-zinc-800/50">
                        <span className="flex items-center gap-1"><BookOpen size={12} />{path.courses} corsi</span>
                      </div>
                    </div>
                    <div className="px-5 py-3 bg-zinc-900/50 border-t border-zinc-800/50 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[10px] text-zinc-500 font-bold"><Lock size={11} />Membri</span>
                      <span className="text-xs font-semibold text-white group-hover:text-orange-300 transition-colors flex items-center gap-1">Scopri <ArrowRight size={12} /></span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="text-center"
          >
            <p className="text-zinc-400 font-medium text-base mb-6">
              Vuoi un ordine preciso in cui studiare? Parti da un percorso.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/paths"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors group"
              >
                Vedi tutti i percorsi{" "}
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/guide"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-black border border-zinc-800 text-zinc-200 rounded-xl font-bold text-sm hover:border-zinc-600 transition-colors group"
              >
                Vai alla Guida Founder{" "}
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;