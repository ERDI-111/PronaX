import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kalkulatori i Kredisë Hipotekare',
  description:
    'Llogarit këstin mujor të kredisë për blerjen e banesës ose shtëpisë në Kosovë me kalkulatorin e PronaX.',
  alternates: { canonical: '/kalkulatori' },
};

export default function KalkulatoriLayout({ children }: { children: React.ReactNode }) {
  return children;
}
