import { NextRequest, NextResponse } from 'next/server';
import { AuthVerificationAgent } from '@/lib/ai/agents/auth-verification';
import { UserStore } from '@/lib/auth/user-store';
import { OTP_CHALLENGE_COOKIE } from '@/lib/auth/verification';
import { ProfileStore } from '@/lib/profiles/store';
import { EmailTransporter } from '@/lib/email/transporter';
import { ActivityLogger } from '@/lib/logs/store';
import {
  findSupabaseAuthUserByEmail,
  getOtpChallengeCookieOptions,
} from '@/lib/auth/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; language?: 'sq' | 'en' };
    const rawEmail = body?.email;

    if (!rawEmail || typeof rawEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail.trim())) {
      return NextResponse.json(
        { error: 'Ju lutem shënoni një adresë të vlefshme email-i.' },
        { status: 400 }
      );
    }

    const normalizedEmail = rawEmail.toLowerCase().trim();
    const lang = body.language === 'en' ? 'en' : 'sq';

    // Check if account exists in local UserStore, Supabase Auth, user_profiles, or admin/bootstrap config
    const localUser = UserStore.findByEmail(normalizedEmail);
    const supabaseUser = localUser ? null : await findSupabaseAuthUserByEmail(normalizedEmail);
    const profileUser = (!localUser && !supabaseUser) ? await ProfileStore.getByEmail(normalizedEmail) : null;
    const configuredAdminEmail = (EmailTransporter.getConfig().adminEmail || EmailTransporter.ADMIN_EMAIL).toLowerCase().trim();
    const isAdminOrBootstrap =
      UserStore.isBootstrapAdminEmail(normalizedEmail) ||
      configuredAdminEmail === normalizedEmail;

    if (!localUser && !supabaseUser && !profileUser && !isAdminOrBootstrap) {
      return NextResponse.json({
        success: true,
        message: `Nëse adresa ${normalizedEmail} ekziston në sistemin tonë, kodi 6-shifror u dërgua në email-in tuaj.`,
        cooldownSeconds: 60,
      });
    }

    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const existingChallengeCookie = req.cookies.get(OTP_CHALLENGE_COOKIE)?.value || null;

    const otpResult = await AuthVerificationAgent.sendVerificationOtp(
      normalizedEmail,
      'password_reset',
      lang,
      {
        ipAddress: clientIp,
        deviceInfo: req.headers.get('user-agent') || undefined,
        sealedChallengeToken: existingChallengeCookie,
      }
    );

    if (!otpResult.success) {
      const status = otpResult.waitSeconds
        ? 429
        : otpResult.errorCode === 'email_sandbox_mode'
        ? 503
        : 500;
      return NextResponse.json(
        {
          error: otpResult.error || otpResult.message,
          errorCode: otpResult.errorCode,
          waitSeconds: otpResult.waitSeconds,
        },
        { status }
      );
    }

    if (otpResult.deliveryResult?.simulated) {
      return NextResponse.json(
        {
          error: 'Shërbimi i email-it nuk është konfiguruar ende në server. Ju lutem kontaktoni mbështetjen.',
          errorCode: 'email_not_configured',
        },
        { status: 503 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: `Kodi 6-shifror për rivendosjen e fjalëkalimit u dërgua në ${normalizedEmail}.`,
      cooldownSeconds: 60,
    });

    if (otpResult.sealedChallenge) {
      response.cookies.set(
        OTP_CHALLENGE_COOKIE,
        otpResult.sealedChallenge,
        getOtpChallengeCookieOptions(req, 300)
      );
    }

    await ActivityLogger.log({
      event_type: 'password_reset_request',
      category: 'auth',
      actor_email: normalizedEmail,
      description: `Kërkesë për rivendosjen e fjalëkalimit (OTP u dërgua) për ${normalizedEmail}`,
      status: 'success',
      req,
    });

    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Dështoi dërgimi i kodit të rivendosjes.';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
