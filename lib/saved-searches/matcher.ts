import { EmailService } from '@/lib/email/service';
import { getMunicipality } from '@/lib/locations/kosovo-data';
import { PaymentStore } from '@/lib/payments/store';
import { PropertySummary } from '@/lib/payments/types';
import { SavedSearchStore } from './store';
import { SavedSearchFilters } from './types';

export function buildSavedSearchName(filters: SavedSearchFilters): string {
  const parts: string[] = [];
  if (filters.kategoria) parts.push(filters.kategoria);
  if (filters.tipi === 'shitje') parts.push('Në Shitje');
  if (filters.tipi === 'qira') parts.push('Me Qira');
  if (filters.komuna) parts.push(filters.komuna);
  if (filters.cmimi_min && filters.cmimi_max) {
    parts.push(`${filters.cmimi_min.toLocaleString('sq-AL')}–${filters.cmimi_max.toLocaleString('sq-AL')} €`);
  } else if (filters.cmimi_max) {
    parts.push(`deri ${filters.cmimi_max.toLocaleString('sq-AL')} €`);
  } else if (filters.cmimi_min) {
    parts.push(`nga ${filters.cmimi_min.toLocaleString('sq-AL')} €`);
  }
  if (filters.q) parts.push(`"${filters.q}"`);
  return parts.length > 0 ? parts.join(' • ') : 'Të gjitha pronat e reja';
}

export function doesPropertyMatchFilters(
  property: PropertySummary,
  filters: SavedSearchFilters
): boolean {
  if (property.status !== 'published') return false;

  if (filters.tipi && property.listing_type !== filters.tipi) {
    return false;
  }

  if (filters.kategoria) {
    const pTypeNorm = String(property.property_type || '').toLowerCase().trim();
    const targetNorm = filters.kategoria.toLowerCase().trim();
    if (pTypeNorm !== targetNorm && !pTypeNorm.includes(targetNorm)) {
      return false;
    }
  }

  if (filters.komuna) {
    const targetMuni = getMunicipality(filters.komuna);
    const propMuni = getMunicipality(property.municipality_id || '');
    const sameMuniId = Boolean(targetMuni && propMuni && targetMuni.id === propMuni.id);
    const needle = filters.komuna.toLowerCase().trim();
    const directMatch =
      String(property.municipality_id || '').toLowerCase().trim() === needle ||
      String(propMuni?.name || '').toLowerCase().trim() === needle;
    if (!sameMuniId && !directMatch) {
      return false;
    }
  }

  const price = Number(property.price || 0);
  if (typeof filters.cmimi_min === 'number' && Number.isFinite(filters.cmimi_min) && price < filters.cmimi_min) {
    return false;
  }
  if (typeof filters.cmimi_max === 'number' && Number.isFinite(filters.cmimi_max) && price > filters.cmimi_max) {
    return false;
  }

  if (filters.q && filters.q.trim()) {
    const needle = filters.q.trim().toLowerCase();
    const propMuni = getMunicipality(property.municipality_id || '');
    const hay = [
      property.title,
      property.description,
      propMuni?.name,
      property.municipality_id,
      property.settlement_id,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!hay.includes(needle)) {
      return false;
    }
  }

  return true;
}

/**
 * Checks all active saved searches against a newly published property and
 * sends at most one email + in-app notification per recipient.
 */
export async function notifyMatchingSavedSearches(property: PropertySummary): Promise<number> {
  if (!property || property.status !== 'published') return 0;

  try {
    const activeSearches = await SavedSearchStore.listAllActive();
    if (activeSearches.length === 0) return 0;

    const ownerEmail = (property.owner_email || '').toLowerCase().trim();
    const ownerId = (property.owner_id || '').trim();
    const muniMeta = getMunicipality(property.municipality_id || '');
    const municipalityLabel = muniMeta?.name || property.municipality_id || 'Kosovë';

    const notifiedEmails = new Set<string>();
    const nowIso = new Date().toISOString();
    let totalSent = 0;

    for (const search of activeSearches) {
      const recipientEmail = (search.email || '').toLowerCase().trim();
      if (!recipientEmail) continue;

      // Never notify the listing owner about their own property
      if ((ownerEmail && recipientEmail === ownerEmail) || (ownerId && search.user_id === ownerId)) {
        continue;
      }

      if (!doesPropertyMatchFilters(property, search.filters)) {
        continue;
      }

      // Update match stats on the saved search
      await SavedSearchStore.update(search.id, {
        match_count: (search.match_count || 0) + 1,
        last_notified_at: nowIso,
      }).catch(() => {});

      // Deduplicate per email for this property
      if (notifiedEmails.has(recipientEmail)) continue;
      notifiedEmails.add(recipientEmail);

      // In-app notification for registered users
      if (search.user_id && !search.user_id.startsWith('guest:')) {
        PaymentStore.createNotification({
          user_id: search.user_id,
          property_id: property.id,
          type: 'saved_search_match',
          title: `Pronë e re: ${property.title}`,
          message: `U publikua një pronë e re në ${municipalityLabel} (${Number(property.price || 0).toLocaleString('sq-AL')} €) sipas kërkimit "${search.name}".`,
          action_url: `/prona/${property.id}`,
        }).catch(() => {});
      }

      // Email notification
      if (search.notify_email) {
        EmailService.sendSavedSearchMatchEmail({
          to: recipientEmail,
          propertyId: property.id,
          propertySlug: property.id,
          propertyTitle: property.title,
          price: Number(property.price || 0),
          propertyType: property.property_type || 'Pronë',
          areaM2: Number(property.area_m2 || 0),
          municipality: municipalityLabel,
        }).catch((err) => {
          console.warn('[SavedSearch] Email alert warning:', err);
        });
      }

      totalSent++;
    }

    return totalSent;
  } catch (err) {
    console.warn('[SavedSearch] notifyMatchingSavedSearches failed:', err);
    return 0;
  }
}
