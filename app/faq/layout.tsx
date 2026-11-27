import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pyetjet e Shpeshta (FAQ)',
  description:
    'Përgjigje për pyetjet më të shpeshta rreth publikimit të pronave, planeve të pagesës dhe sigurisë në PronaX.',
  alternates: { canonical: '/faq' },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return children;
}
