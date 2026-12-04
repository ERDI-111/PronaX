/**
 * Normalizes a Kosovo/international phone number to digits-only international format
 * (without leading '+' or '00'), e.g. "044 123 456" -> "38344123456".
 */
export function normalizePhoneDigits(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  let cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned) return null;

  if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith('00')) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length >= 8 && cleaned.length <= 10) {
    // Local Kosovo mobile/landline (044, 045, 048, 049, 038...)
    cleaned = `383${cleaned.slice(1)}`;
  }

  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

export function buildWhatsAppUrl(phoneRaw: string | null | undefined, message: string): string | null {
  const digits = normalizePhoneDigits(phoneRaw);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildViberUrl(phoneRaw: string | null | undefined): string | null {
  const digits = normalizePhoneDigits(phoneRaw);
  if (!digits) return null;
  return `viber://chat?number=%2B${digits}`;
}
