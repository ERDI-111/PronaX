import { NextRequest, NextResponse } from 'next/server';
import { AuthVerificationAgent } from '@/lib/ai/agents/auth-verification';
import { UserStore } from '@/lib/auth/user-store';
import { OTP_CHALLENGE_COOKIE } from '@/lib/auth/verification';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      purpose?: 'registration' | 'login' | 'password_reset' | 'email_verify';
      language?: 'sq' | 'en';
    };
    const { email, password } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Ju lutem shënoni një adresë të vlefshme email-i.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const allowedPurposes = ['registration', 'login', 'password_reset', 'email_verify'] as const;
    const purpose = allowedPurposes.includes(body.purpose as any) ? body.purpose! : 'login';

    // 1. Account existence and credential check (ALWAYS required server-side for login)
    if (purpose === 'login') {
      if (!password || typeof password !== 'string') {
        return NextResponse.json(
          { error: 'Ju lutem shënoni fjalëkalimin.' },
          { status: 400 }
        );
      }

      const localUser = UserStore.findByEmail(normalizedEmail);
      const localPasswordValid = Boolean(localUser && UserStore.verifyPassword(normalizedEmail, password));

      let supabaseFound = false;
      let supabaseAuthError = '';
      const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
      const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

      if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
        try {
          const { createClient } = await import('@supabase/supabase-js');
          const supabase = createClient(supabaseUrl, supabaseKey);
          const { data, error: authError } = await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });
          if (!authError && data?.user) {
            supabaseFound = true;
          } else if (authError) {
            supabaseAuthError = authError.message || '';
          }
        } catch {
          // Supabase unreachable; rely on local UserStore check below
        }
      }

      // Fail closed unless validated by either Supabase Auth or local UserStore
      if (!supabaseFound && !localPasswordValid) {
        if (supabaseAuthError.toLowerCase().includes('email not confirmed')) {
          return NextResponse.json(
            {
              error:
                'Llogaria juaj në Supabase kërkon konfirmimin e email-it të regjistrimit (ose krijoni llogari të re / kyçuni me Google).',
            },
            { status: 401 }
          );
        }
        return NextResponse.json(
          {
            error: localUser
              ? 'Fjalëkalimi i dhënë është i pasaktë. Ju lutem provoni përsëri.'
              : 'Email ose fjalëkalimi janë të gabuar. Ju lutem provoni përsëri.',
          },
          { status: 401 }
        );
      }
    }

    const lang = (body.language || 'sq') as 'sq' | 'en';
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const existingChallengeCookie = req.cookies.get(OTP_CHALLENGE_COOKIE)?.value || null;

    // 2. Delegate to Agent 9 (Auth & 2FA Verification Agent)
    const otpResult = await AuthVerificationAgent.sendVerificationOtp(normalizedEmail, purpose, lang, {
      ipAddress: clientIp,
      deviceInfo: req.headers.get('user-agent') || undefined,
      sealedChallengeToken: existingChallengeCookie,
    });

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

    const response = NextResponse.json({
      success: true,
      message: otpResult.message,
      challengeId: otpResult.challengeId,
      cooldownSeconds: 60,
      deliveryResult: otpResult.deliveryResult,
      isSimulated: otpResult.deliveryResult?.simulated,
      errorCode: otpResult.errorCode,
    });

    if (otpResult.sealedChallenge) {
      const forwardedProto = (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
      const isSecure =
        req.nextUrl.protocol === 'https:' ||
        forwardedProto === 'https';

      response.cookies.set(OTP_CHALLENGE_COOKIE, otpResult.sealedChallenge, {
        path: '/api/auth',
        httpOnly: true,
        secure: isSecure,
        sameSite: 'lax',
        maxAge: 300,
      });
    }

    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Dështoi dërgimi i kodit të verifikimit.';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
