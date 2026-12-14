import { NextRequest, NextResponse } from 'next/server';
import { OTP_CHALLENGE_COOKIE, VerificationService } from '@/lib/auth/verification';
import { UserStore } from '@/lib/auth/user-store';
import { getOtpChallengeCookieOptions } from '@/lib/auth/supabase-admin';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from '@/lib/auth/session';
import { ActivityLogger } from '@/lib/logs/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      code?: string;
      password?: string;
      purpose?: 'registration' | 'login' | 'password_reset' | 'email_verify';
    };
    const { email, code, password } = body;
    const purpose = body.purpose || 'login';

    if (purpose !== 'login') {
      return NextResponse.json(
        { error: 'Ky endpoint vlen vetëm për verifikimin e hyrjes (login).' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Ju lutem shënoni një adresë të vlefshme email-i.' },
        { status: 400 }
      );
    }

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Ju lutem shënoni kodin 6-shifror të verifikimit.' },
        { status: 400 }
      );
    }

    const cleanCode = code.replace(/\D/g, '').trim();

    if (cleanCode.length !== 6) {
      return NextResponse.json(
        { error: 'Kodi duhet të përmbajë saktësisht 6 shifra numerike.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const challengeCookie = req.cookies.get(OTP_CHALLENGE_COOKIE)?.value || null;
    const forwardedProto = (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
    const isSecure =
      req.nextUrl.protocol === 'https:' ||
      forwardedProto === 'https';

    // 1. Verify code against stored hash, expiry, purpose, and attempt limits
    const result = await VerificationService.verifyCode(
      normalizedEmail,
      cleanCode,
      purpose,
      challengeCookie
    );

    if (!result.success) {
      await ActivityLogger.log({
        event_type: 'user_login_failed',
        category: 'auth',
        actor_email: normalizedEmail,
        description: `Tentativë e dështuar kyçjeje (kod OTP i pasaktë ose i skaduar) për ${normalizedEmail}`,
        status: 'warning',
        req,
      });
      const statusCode = result.expired ? 410 : 400;
      const errResp = NextResponse.json(
        {
          error: result.error,
          remainingAttempts: result.remainingAttempts,
          expired: result.expired,
        },
        { status: statusCode }
      );
      if (result.updatedChallengeToken) {
        errResp.cookies.set(OTP_CHALLENGE_COOKIE, result.updatedChallengeToken, getOtpChallengeCookieOptions(req, 300));
      } else if (result.clearChallenge) {
        errResp.cookies.set(OTP_CHALLENGE_COOKIE, '', getOtpChallengeCookieOptions(req, 0));
      }
      return errResp;
    }

    // 2. Code is valid! Attempt Supabase session & user metadata lookup
    let supabaseSession = null;
    let supabaseUser: {
      id?: string;
      user_metadata?: Record<string, unknown>;
    } | null = null;
    let supabaseProfileRole: string | null = null;

    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
    const supabaseServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

    if (password && supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('your-project')) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, supabaseAnonKey);
        const { data } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        supabaseSession = data?.session || null;
        supabaseUser = data?.user || null;

        if (supabaseUser?.id && supabaseServiceKey) {
          try {
            const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
              auth: { persistSession: false, autoRefreshToken: false },
            });
            const { data: profile } = await supabaseAdmin
              .from('profiles')
              .select('role')
              .eq('id', supabaseUser.id)
              .single();
            if (typeof profile?.role === 'string') {
              supabaseProfileRole = profile.role;
            }
          } catch {
            // Optional if profiles table doesn't exist
          }
        }
      } catch {
        // Fall through to signed session creation
      }
    }

    const userRecord = UserStore.findByEmail(normalizedEmail);
    const metaRole =
      typeof supabaseUser?.user_metadata?.user_role === 'string' &&
      supabaseUser.user_metadata.user_role === 'agency'
        ? 'agency'
        : null;

    const authoritativeRole = UserStore.isBootstrapAdminEmail(normalizedEmail)
      ? 'admin'
      : userRecord?.role || supabaseProfileRole || metaRole || 'user';

    const metaFullName =
      typeof supabaseUser?.user_metadata?.full_name === 'string'
        ? supabaseUser.user_metadata.full_name.trim()
        : '';

    const fullName = userRecord?.fullName || metaFullName || normalizedEmail.split('@')[0];

    // 3. Issue unified HttpOnly signed session cookie
    const sessionToken = await createSessionToken({
      email: normalizedEmail,
      role: authoritativeRole,
      name: fullName,
      provider: supabaseSession ? 'supabase' : 'password',
    });

    if (!sessionToken && !supabaseSession) {
      return NextResponse.json(
        {
          error:
            'Nuk u arrit krijimi i sesionit të sigurt (AUTH_SECRET mungon në server). Kyçja nuk u përfundua.',
        },
        { status: 500 }
      );
    }

    const userPayload = {
      email: normalizedEmail,
      fullName,
      role: authoritativeRole,
    };

    const response = NextResponse.json({
      success: true,
      message: 'Verifikimi u krye me sukses! Po ridrejtoheni...',
      email: normalizedEmail,
      user: userPayload,
      sessionCreated: true,
    });

    // Clear consumed OTP challenge cookie
    response.cookies.set(OTP_CHALLENGE_COOKIE, '', getOtpChallengeCookieOptions(req, 0));

    if (sessionToken) {
      response.cookies.set(SESSION_COOKIE, sessionToken, {
        path: '/',
        httpOnly: true,
        secure: isSecure,
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE_SECONDS,
      });
    }

    await ActivityLogger.log({
      event_type: 'user_login',
      category: 'auth',
      actor_email: normalizedEmail,
      actor_name: fullName,
      actor_role: authoritativeRole,
      description: `${fullName} (${normalizedEmail}) u kyç në platformë me Email/OTP (${authoritativeRole})`,
      status: 'success',
      req,
    });

    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Dështoi verifikimi i kodit.';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
