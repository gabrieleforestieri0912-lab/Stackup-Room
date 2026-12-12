import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Abbonamento',
  description:
    "Cosa include l'abbonamento Stackup Room: videochiamata 1 a 1 settimanale, videochiamata di gruppo, supporto per la tua startup, corsi, percorsi e community.",
  alternates: { canonical: '/abbonamento' },
};

export default function AbbonamentoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
