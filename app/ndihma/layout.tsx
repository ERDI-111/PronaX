import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Qendra e Ndihmës',
  description:
    'Udhëzues hap pas hapi për publikimin e pronës, menaxhimin e llogarisë dhe pagesat në PronaX.',
  alternates: { canonical: '/ndihma' },
};

export default function NdihmaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
