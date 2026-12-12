'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { AI_SKILLS } from '@/data/aiSkillsData';

const AISkillPage: React.FC = () => {
  const params = useParams();
  const slug = params?.slug as string;
  const skill = AI_SKILLS.find((s) => s.id === slug);

  if (!skill) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-semibold text-white mb-4">Skill non trovata</h1>
        <p className="text-zinc-400 font-medium mb-8">La skill che cerchi non esiste o &egrave; stata rimossa.</p>
        <Link
          href="/resources"
          className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
        >
          Torna alle risorse <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <section className="pt-24 pb-12 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link
              href="/resources"
              className="inline-flex items-center gap-2 text-sm font-bold text-zinc-400 hover:text-orange-400 transition-colors mb-6"
            >
              <ArrowLeft size={16} />
              Torna alle risorse
            </Link>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 bg-orange-500/10 text-orange-400 rounded-xl flex items-center justify-center">
                <skill.icon size={28} />
              </div>
              <div>
                <span className="inline-block px-3 py-1 rounded-lg bg-orange-500/10 text-orange-400 text-[10px] font-semibold mb-2">
                  {skill.category}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-jakarta font-semibold text-white tracking-tight">
                  {skill.title}
                </h1>
              </div>
            </div>

            <p className="text-lg sm:text-xl text-zinc-400 max-w-3xl leading-relaxed font-medium mb-8">
              {skill.desc}
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              {skill.tags.map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center px-3 py-1.5 bg-zinc-900 text-zinc-300 text-xs font-bold rounded-lg"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-12 relative">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#111] border border-zinc-800 rounded-2xl p-8"
              >
                <h2 className="text-2xl font-semibold text-white mb-4">
                  A che punto è
                </h2>
                <p className="text-zinc-400 font-medium leading-relaxed">
                  Per ora questa pagina descrive la skill e a cosa serve. Non c&apos;&egrave; ancora
                  un file da scaricare o da installare nel tuo agente. Se ti interessa, scrivici dalla
                  pagina contatti.
                </p>
              </motion.div>
            </div>

            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#111] border border-zinc-800 rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Info size={16} className="text-orange-400" />
                  <p className="text-sm text-zinc-400 font-medium">
                    {skill.memberNote}
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="w-full py-3 bg-orange-400 text-black rounded-xl font-bold text-sm hover:bg-orange-300 transition-colors flex items-center justify-center gap-2"
                >
                  Scrivici
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AISkillPage;
