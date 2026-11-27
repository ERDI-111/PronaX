import { NextRequest, NextResponse } from 'next/server';
import { VerificationService } from '@/lib/auth/verification';
import { UserStore } from '@/lib/auth/user-store';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      code?: string;
      password?: string;
      purpose?: 'registration' | 'login' | 'password_reset' | 'email_verify';
    };
    const { email, code, password } = body;
    const allowedPurposes = ['registration', 'login', 'password_reset', 'email_verify'] as const;
    const purpose = allowedPurposes.includes(body.purpose as any) ? body.purpose! : 'login';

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

    // 1. Verify code against stored hash, expiry, purpose, and attempt limits
    const result = await VerificationService.verifyCode(normalizedEmail, cleanCode, purpose);

    if (!result.success) {
      const statusCode = result.expired ? 410 : 400;
      return NextResponse.json(
        {
          error: result.error,
          remainingAttempts: result.remainingAttempts,
          expired: result.expired,
        },
        { status: statusCode }
      );
    }

    // 2. Code is valid! Attempt Supabase session completion if credentials provided
    let supabaseSession = null;
    if (password) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
        try {
          const { createClient } = await import('@supabase/supabase-js');
          const supabase = createClient(supabaseUrl, supabaseKey);
          const { data } = await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });
          supabaseSession = data?.session || null;
        } catch {
          // Fall through to signed session creation
        }
      }
    }

    const userRecord = UserStore.findByEmail(normalizedEmail);
    const authoritativeRole = userRecord?.role || 'user';
    const fullName = userRecord?.fullName || normalizedEmail.split('@')[0];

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

    if (sessionToken) {
      const isSecure =
        req.nextUrl.protocol === 'https:' ||
        req.headers.get('x-forwarded-proto') === 'https';

      response.cookies.set(SESSION_COOKIE, sessionToken, {
        path: '/',
        httpOnly: true,
        secure: isSecure,
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE_SECONDS,
      });
    }

    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Dështoi verifikimi i kodit.';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
