import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pagesa e Shpalljes',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function PagesaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
