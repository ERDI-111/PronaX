import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PaymentStore } from '@/lib/payments/store';
import { PropertyJsonLd } from '@/components/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const property = await PaymentStore.getProperty(id).catch(() => null);

  if (!property) {
    return {
      title: 'Detajet e Pronës',
      description: 'Shiko detajet, çmimin, fotografitë dhe lokacionin e pronës në PronaX Kosovë.',
      alternates: { canonical: `/prona/${id}` },
    };
  }

  const priceText =
    typeof property.price === 'number'
      ? `${property.price.toLocaleString('sq-AL')} ${property.currency || 'EUR'}`
      : '';
  const description =
    (property.description || '').slice(0, 155) ||
    `${property.title} — ${priceText} në ${property.municipality_id || 'Kosovë'}.`;

  return {
    title: property.title,
    description,
    alternates: { canonical: `/prona/${id}` },
    openGraph: {
      title: `${property.title} | PronaX Kosovë`,
      description,
      type: 'article',
      ...(Array.isArray(property.images) && property.images.length > 0
        ? { images: [{ url: property.images[0], alt: property.title }] }
        : {}),
    },
  };
}

async function PropertyJsonLdLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await PaymentStore.getProperty(id).catch(() => null);
  return property ? <PropertyJsonLd property={property} /> : null;
}

export default function PropertyDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <PropertyJsonLdLoader params={params} />
      </Suspense>
      {children}
    </>
  );
}
