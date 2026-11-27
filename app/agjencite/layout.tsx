import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agjencitë e Patundshmërisë në Kosovë',
  description:
    'Zbulo agjencitë e verifikuara të patundshmërive dhe ndërmjetësit profesionalë në të gjithë Kosovën.',
  alternates: { canonical: '/agjencite' },
};

export default function AgjenciteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
