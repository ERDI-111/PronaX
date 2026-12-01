import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { ActivityLogger } from '@/lib/logs/store';

// In-memory runtime settings store (fallback when DB credentials not configured)
let runtimeSettings: Record<string, string> = {
  plan_free_price_eur: '0.00',
  plan_free_duration_days: '3',
  plan_weekly_price_eur: '2.99',
  plan_weekly_duration_days: '7',
  plan_monthly_price_eur: '9.99',
  plan_monthly_duration_days: '30',
  moderation_mode: 'manual', // 'manual' | 'auto'
  payment_provider: 'sandbox', // 'sandbox' | 'paysera' | 'kosovo_pos'
  contact_email: 'pronaxestate@outlook.com',
  admin_notification_email: 'pronaxestate@outlook.com',
  max_images_per_listing: '30',
  max_image_size_mb: '10',
  maintenance_mode: 'false',
};

type SettingValidator = (raw: unknown) => { ok: true; value: string } | { ok: false; error: string };

const validateDecimal = (min: number, max: number, label: string): SettingValidator => (raw) => {
  const str = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw.trim() : '';
  const num = Number(str);
  if (!str || !Number.isFinite(num) || num < min || num > max) {
    return { ok: false, error: `${label} duhet të jetë numër ndërmjet ${min} dhe ${max}.` };
  }
  return { ok: true, value: num.toFixed(2) };
};

const validateInt = (min: number, max: number, label: string): SettingValidator => (raw) => {
  const str = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw.trim() : '';
  const num = Number(str);
  if (!str || !Number.isInteger(num) || num < min || num > max) {
    return { ok: false, error: `${label} duhet të jetë numër i plotë ndërmjet ${min} dhe ${max}.` };
  }
  return { ok: true, value: String(num) };
};

const validateEnum = (allowed: readonly string[], label: string): SettingValidator => (raw) => {
  const str = typeof raw === 'string' ? raw.trim().toLowerCase() : typeof raw === 'boolean' ? String(raw) : '';
  if (!allowed.includes(str)) {
    return { ok: false, error: `${label} duhet të jetë një nga vlerat: ${allowed.join(', ')}.` };
  }
  return { ok: true, value: str };
};

const validateEmailSetting = (label: string): SettingValidator => (raw) => {
  const str = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (!str || str.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
    return { ok: false, error: `${label} duhet të jetë adresë valide email-i.` };
  }
  return { ok: true, value: str };
};

const SETTINGS_VALIDATORS: Record<string, SettingValidator> = {
  plan_free_price_eur: validateDecimal(0, 10000, 'plan_free_price_eur'),
  plan_free_duration_days: validateInt(1, 365, 'plan_free_duration_days'),
  plan_weekly_price_eur: validateDecimal(0, 10000, 'plan_weekly_price_eur'),
  plan_weekly_duration_days: validateInt(1, 365, 'plan_weekly_duration_days'),
  plan_monthly_price_eur: validateDecimal(0, 10000, 'plan_monthly_price_eur'),
  plan_monthly_duration_days: validateInt(1, 365, 'plan_monthly_duration_days'),
  moderation_mode: validateEnum(['manual', 'auto'], 'moderation_mode'),
  payment_provider: validateEnum(['sandbox', 'paysera', 'kosovo_pos'], 'payment_provider'),
  contact_email: validateEmailSetting('contact_email'),
  admin_notification_email: validateEmailSetting('admin_notification_email'),
  max_images_per_listing: validateInt(1, 50, 'max_images_per_listing'),
  max_image_size_mb: validateInt(1, 50, 'max_image_size_mb'),
  maintenance_mode: validateEnum(['true', 'false'], 'maintenance_mode'),
};

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  return NextResponse.json({
    success: true,
    settings: runtimeSettings,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as { settings?: unknown };

    if (!body?.settings || typeof body.settings !== 'object' || Array.isArray(body.settings)) {
      return NextResponse.json(
        { success: false, error: 'Të dhëna të pavlefshme të konfigurimit.' },
        { status: 400 }
      );
    }

    const incoming = body.settings as Record<string, unknown>;
    const validatedUpdates: Record<string, string> = {};

    for (const [key, value] of Object.entries(incoming)) {
      const validator = SETTINGS_VALIDATORS[key];
      if (!validator) {
        return NextResponse.json(
          { success: false, error: `Fushë e panjohur e konfigurimit: ${key}` },
          { status: 400 }
        );
      }
      const res = validator(value);
      if (!res.ok) {
        return NextResponse.json(
          { success: false, error: res.error },
          { status: 400 }
        );
      }
      validatedUpdates[key] = res.value;
    }

    runtimeSettings = {
      ...runtimeSettings,
      ...validatedUpdates,
    };

    await ActivityLogger.log({
      event_type: 'admin_settings_updated',
      category: 'system',
      actor_email: auth.user.email,
      actor_name: auth.user.name || 'Admin',
      actor_role: 'admin',
      description: `Admin (${auth.user.email}) përditësoi konfigurimet: ${Object.keys(validatedUpdates).join(', ')}`,
      status: 'success',
      req,
    });

    return NextResponse.json({
      success: true,
      message: 'Konfigurimet e platformës u përditësuan me sukses.',
      settings: runtimeSettings,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Gabim gjatë ruajtjes së konfigurimeve.';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
