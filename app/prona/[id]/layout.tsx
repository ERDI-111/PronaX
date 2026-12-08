import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PaymentStore } from '@/lib/payments/store';
import { PropertyJsonLd } from '@/components/JsonLd';

function isPublicActiveProperty(property: { status?: string; expires_at?: string | null } | null): boolean {
  if (!property) return false;
  if (property.status !== 'published') return false;
  if (property.expires_at && new Date(property.expires_at) <= new Date()) return false;
  return true;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const property = await PaymentStore.getProperty(id).catch(() => null);

  if (!isPublicActiveProperty(property)) {
    return {
      title: 'Prona nuk është e disponueshme',
      description: 'Kjo shpallje nuk është aktive ose nuk ekziston në PronaX Kosovë.',
      robots: { index: false, follow: false },
    };
  }

  const activeProperty = property!;
  const priceText =
    typeof activeProperty.price === 'number'
      ? `${activeProperty.price.toLocaleString('sq-AL')} ${activeProperty.currency || 'EUR'}`
      : '';
  const description =
    (activeProperty.description || '').slice(0, 155) ||
    `${activeProperty.title} — ${priceText} në ${activeProperty.municipality_id || 'Kosovë'}.`;

  return {
    title: activeProperty.title,
    description,
    alternates: { canonical: `/prona/${id}` },
    openGraph: {
      title: `${activeProperty.title} | PronaX Kosovë`,
      description,
      url: `/prona/${id}`,
      type: 'article',
      ...((() => {
        const ogImage = Array.isArray(activeProperty.images)
          ? activeProperty.images.find(
              (img): img is string =>
                typeof img === 'string' && !img.startsWith('data:') && !img.includes('#pronax360')
            )
          : undefined;
        return ogImage ? { images: [{ url: ogImage, alt: activeProperty.title }] } : {};
      })()),
    },
  };
}

async function PropertyJsonLdLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await PaymentStore.getProperty(id).catch(() => null);
  return isPublicActiveProperty(property) && property ? <PropertyJsonLd property={property} /> : null;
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
