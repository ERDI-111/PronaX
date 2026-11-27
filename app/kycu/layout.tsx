import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kyçu në PronaX',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function KycuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
