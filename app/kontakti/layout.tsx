import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kontakti & Mbështetja',
  description:
    'Na kontakto për ndihmë teknike, pyetje rreth shpalljeve ose bashkëpunim me PronaX Kosovë.',
  alternates: { canonical: '/kontakti' },
};

export default function KontaktiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
