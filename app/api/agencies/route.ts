import { NextRequest, NextResponse } from 'next/server';
import { ProfileStore } from '@/lib/profiles/store';
import { UserStore } from '@/lib/auth/user-store';
import { PaymentStore } from '@/lib/payments/store';

function toSlug(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/ë/g, 'e')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'agjenci';
}

export async function GET(req: NextRequest) {
  try {
    const slugFilter = req.nextUrl.searchParams.get('slug')?.trim().toLowerCase() || '';

    const [agencyProfiles, localUsers, allProperties] = await Promise.all([
      ProfileStore.listAgencies(),
      Promise.resolve(UserStore.getAll()),
      PaymentStore.getAllProperties(),
    ]);

    const now = new Date();
    const publishedProps = allProperties.filter((p) => {
      if (p.status !== 'published') return false;
      if (p.expires_at && new Date(p.expires_at) <= now) return false;
      return true;
    });

    const agencyMap = new Map<string, {
      id: string;
      slug: string;
      name: string;
      logo: string;
      municipality: string;
      address: string;
      arbk_license: string;
      verified: boolean;
      active_listings: number;
      phone: string;
      email: string;
      description: string;
      founded_year: number;
      agents_count: number;
    }>();

    for (const p of agencyProfiles) {
      const email = p.email.toLowerCase().trim();
      const displayName = p.agency_name || p.full_name || email.split('@')[0];
      agencyMap.set(email, {
        id: p.id,
        slug: toSlug(`${displayName}-${p.id.slice(-4)}`),
        name: displayName,
        logo: p.avatar_url || '/images/logo.jpg',
        municipality: p.municipality || 'Prishtinë',
        address: p.address || `${p.municipality || 'Prishtinë'}, Kosovë`,
        arbk_license: p.arbk_license || 'ARBK në verifikim',
        verified: Boolean(p.is_verified),
        active_listings: 0,
        phone: p.phone || p.whatsapp || '',
        email,
        description: p.bio || 'Agjenci e pasurive të paluajtshme e regjistruar në PronaX.',
        founded_year: new Date(p.created_at || Date.now()).getFullYear(),
        agents_count: 1,
      });
    }

    for (const u of localUsers) {
      if (u.role !== 'agency') continue;
      const email = u.email.toLowerCase().trim();
      if (agencyMap.has(email)) continue;
      const displayName = u.agencyName || u.fullName || email.split('@')[0];
      agencyMap.set(email, {
        id: u.id,
        slug: toSlug(`${displayName}-${u.id.slice(-4)}`),
        name: displayName,
        logo: '/images/logo.jpg',
        municipality: u.municipality || 'Prishtinë',
        address: `${u.municipality || 'Prishtinë'}, Kosovë`,
        arbk_license: u.arbkLicense || 'ARBK në verifikim',
        verified: Boolean(u.isVerified),
        active_listings: 0,
        phone: u.phone || '',
        email,
        description: 'Agjenci e pasurive të paluajtshme e regjistruar në PronaX.',
        founded_year: new Date(u.createdAt || Date.now()).getFullYear(),
        agents_count: 1,
      });
    }

    for (const prop of publishedProps) {
      const email = (prop.owner_email || '').toLowerCase().trim();
      if (!email) continue;
      if (prop.owner_type === 'agjenci' && !agencyMap.has(email)) {
        const displayName = prop.owner_name || email.split('@')[0];
        agencyMap.set(email, {
          id: prop.owner_id || email,
          slug: toSlug(`${displayName}-${(prop.owner_id || email).slice(-4)}`),
          name: displayName,
          logo: '/images/logo.jpg',
          municipality: prop.municipality_id || 'Prishtinë',
          address: `${prop.municipality_id || 'Prishtinë'}, Kosovë`,
          arbk_license: 'ARBK në verifikim',
          verified: false,
          active_listings: 0,
          phone: prop.owner_phone || '',
          email,
          description: 'Agjenci e pasurive të paluajtshme e regjistruar në PronaX.',
          founded_year: new Date(prop.created_at || Date.now()).getFullYear(),
          agents_count: 1,
        });
      }
      const existing = agencyMap.get(email);
      if (existing) {
        existing.active_listings += 1;
      }
    }

    const agencies = Array.from(agencyMap.values());

    if (slugFilter) {
      const agency =
        agencies.find(
          (a) =>
            a.slug.toLowerCase() === slugFilter ||
            a.id.toLowerCase() === slugFilter ||
            a.email.toLowerCase() === slugFilter
        ) || null;

      if (!agency) {
        return NextResponse.json({ error: 'Agjencia nuk u gjet.' }, { status: 404 });
      }

      const listings = publishedProps
        .filter(
          (p) =>
            (p.owner_email || '').toLowerCase().trim() === agency.email ||
            (p.owner_id && p.owner_id === agency.id)
        )
        .map((p) => ({
          id: p.id,
          title: p.title,
          price: p.price,
          type: p.listing_type,
          municipality: p.municipality_id,
          settlement: p.settlement_id || '',
          image: p.cover_image || (p.images && p.images[0]) || '/images/cities/prishtine.jpg',
        }));

      return NextResponse.json({ success: true, agency, listings });
    }

    return NextResponse.json({ success: true, agencies });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Gabim gjatë ngarkimit të agjencive.' },
      { status: 500 }
    );
  }
}
