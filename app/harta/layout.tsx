import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Harta Interaktive e Pronave',
  description:
    'Eksploro pronat në shitje dhe me qira drejtpërdrejt në hartën interaktive të Republikës së Kosovës.',
  alternates: { canonical: '/harta' },
};

export default function HartaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
