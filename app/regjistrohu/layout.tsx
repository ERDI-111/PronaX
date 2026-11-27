import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Regjistrohu në PronaX',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function RegjistrohuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
