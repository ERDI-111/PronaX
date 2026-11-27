import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shpalljet e Pronave në Kosovë',
  description:
    'Shfleto banesa, shtëpi, troje dhe lokale afariste në shitje ose me qira në të gjitha 38 komunat e Kosovës.',
  alternates: { canonical: '/prona' },
};

export default function PronaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
