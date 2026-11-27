import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Krahaso Pronat',
  description:
    'Krahaso çmimin, sipërfaqen, lokacionin dhe karakteristikat e pronave të përzgjedhura krah për krah.',
  alternates: { canonical: '/krahaso' },
};

export default function KrahasoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
