import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Corsi',
  description:
    'Catalogo corsi Stackup Room: dal frontend al backend, con esercizi e un progetto in ogni corso.',
  alternates: { canonical: '/courses' },
};

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
