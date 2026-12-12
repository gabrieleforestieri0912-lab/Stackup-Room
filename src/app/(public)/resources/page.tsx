/* eslint-disable react/no-unescaped-entities */
'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, Tag, ArrowRight, Info } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { RESOURCE_HUBS, ALL_RESOURCES } from '@/data/landingData';
import { AI_SKILLS } from '@/data/aiSkillsData';

const ResourcesPage: React.FC = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://stackup.academy').replace(/\/$/, '');
  const resourcesItemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: ALL_RESOURCES.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: r.title,
      url: `${siteUrl}${r.href}`,
    })),
  };
  const resourcesBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Risorse', item: `${siteUrl}/resources` },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto px-6 pt-20 sm:pt-24 pb-12 sm:pb-16 flex flex-col gap-24"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(resourcesItemList).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(resourcesBreadcrumb).replace(/</g, '\\u003c') }} />
      {/* Resource Hubs */}
      <section className="relative text-left">
        <div className="absolute inset-0 bg-orange-500/3 blur-3xl -z-10" />
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge small>Risorse</Badge>
          <h1 className="max-w-5xl text-balance text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.05] tracking-tight text-white mb-6">
            Centro risorse
          </h1>
          <p className="text-lg text-zinc-400 font-medium leading-relaxed max-w-lg">
            Guide, checklist e kit pratici, divisi per argomento.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12"
        >
          {[
            { value: `${RESOURCE_HUBS.length}`, label: 'Hub tematici' },
            { value: `${ALL_RESOURCES.length}`, label: 'Risorse totali' },
            { value: `${AI_SKILLS.length}`, label: 'Schede skill AI' },
            { value: '5-30', label: 'Minuti per risorsa' },
          ].map((stat, i) => (
            <div key={i} className="p-5 bg-black/40 border border-zinc-800 rounded-xl text-center">
              <div className="text-xl sm:text-2xl font-semibold text-white">{stat.value}</div>
              <div className="text-[10px] font-bold text-zinc-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {RESOURCE_HUBS.map((hub, i) => {
            return (
              <motion.div
                key={hub.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
              <Link
                href="/guide"
                className="block p-6 bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors h-full group relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/60"
              >
                <ArrowRight size={16} className="absolute top-5 right-5 text-orange-300/40 group-hover:text-orange-300 transition-colors" />
                <h3 className="text-lg font-semibold text-white pr-8 mb-2 group-hover:text-orange-300 transition-colors">{hub.title}</h3>
                <p className="text-sm text-zinc-400 font-medium leading-relaxed line-clamp-3">{hub.desc}</p>
              </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* AI Skills Section */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-12"
        >
          <Badge small>Skill AI</Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jakarta font-semibold text-white tracking-tight">
            Skill per agenti AI
          </h2>
          <p className="text-zinc-400 font-medium text-base sm:text-lg mt-4 max-w-xl mx-auto">
            Schede che descrivono alcune skill per agenti AI. Per ora non c'&egrave; niente da scaricare.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 max-w-3xl mx-auto mb-20">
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
              className="p-8 bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors flex flex-col"
              >
                  <div className="w-12 h-12 bg-orange-500/10 text-orange-300 rounded-xl flex items-center justify-center mb-6">
                  <Icon size={22} />
                </div>
                    <span className="inline-block px-3 py-1 rounded-lg bg-orange-500/10 text-orange-300 text-[10px] font-semibold mb-4 self-start">
                  {card.category}
                </span>
                <h3 className="text-lg font-semibold text-white mb-3">{card.title}</h3>
                <p className="text-sm text-zinc-400 font-medium leading-relaxed flex-1">{card.desc}</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {card.tags.map((t, j) => (
                    <span key={j} className="inline-flex items-center gap-1 px-2 py-0.5 bg-zinc-900 text-zinc-400 text-[9px] font-bold rounded-md">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-800">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 font-bold">
                    <Info size={12} />
                    {card.memberNote}
                  </span>
                  <Link
                    href={card.href}
                    className="text-sm font-semibold text-white hover:text-orange-400 transition-colors inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/60 rounded-lg"
                  >
                    Leggi la scheda <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Griglia risorse */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-12"
        >
          <Badge small>Tutte le risorse</Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jakarta font-semibold text-white tracking-tight">
            Guide, checklist e kit
          </h2>
          <p className="text-zinc-400 font-medium text-base sm:text-lg mt-4 max-w-xl mx-auto">
            {ALL_RESOURCES.length} risorse da leggere e applicare al tuo progetto.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {ALL_RESOURCES.map((res, i) => {
            const Icon = res.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: i * 0.04 }}
              >
              <Link
                href={res.href}
                className="p-5 bg-[#111] border border-zinc-800 rounded-2xl hover:border-orange-300/30 transition-colors flex flex-col group h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/60"
              >
                  <div className="w-11 h-11 bg-orange-500/10 text-orange-300 rounded-xl flex items-center justify-center mb-4">
                  <Icon size={20} />
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {res.tags.slice(0, 3).map((t, j) => (
                    <span key={j} className="inline-flex items-center gap-1 px-2 py-0.5 bg-zinc-900 text-zinc-400 text-[9px] font-bold rounded-md">
                      <Tag size={9} />
                      {t}
                    </span>
                  ))}
                </div>
                <h3 className="text-base font-semibold text-white mb-1.5 leading-snug group-hover:text-orange-300 transition-colors">{res.title}</h3>
                <p className="text-sm text-zinc-400 font-medium leading-relaxed flex-1">{res.desc}</p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-zinc-800">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 font-bold">
                    <Clock size={12} />
                    {res.minutes} min
                  </span>
                  {res.free ? (
                    <span className="text-[10px] font-semibold text-emerald-400">Gratuita</span>
                  ) : (
                    <span className="text-[10px] font-semibold text-zinc-500">
                      Kit operativo
                    </span>
                  )}
                </div>
              </Link>
              </motion.div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
};

export default ResourcesPage;