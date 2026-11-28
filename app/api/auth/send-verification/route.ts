import { NextRequest, NextResponse } from 'next/server';
import { AuthVerificationAgent } from '@/lib/ai/agents/auth-verification';
import { UserStore } from '@/lib/auth/user-store';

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
      const user = UserStore.findByEmail(normalizedEmail);

      // Check against Supabase if configured
      let supabaseFound = false;
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project') && password) {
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
            return NextResponse.json(
              { error: 'Email ose fjalëkalimi janë të gabuar. Ju lutem provoni përsëri.' },
              { status: 401 }
            );
          }
        } catch {
          // Supabase offline, fallback to UserStore
        }
      }

      // Require an existing account in local store or Supabase (no auto-provisioning with default passwords)
      if (!user && !supabaseFound) {
        return NextResponse.json(
          { error: 'Llogaria nuk ekziston ose kredencialet janë të gabuara.' },
          { status: 401 }
        );
      }

      // If user exists in local store, verify password
      if (user && !supabaseFound) {
        if (!password) {
          return NextResponse.json(
            { error: 'Ju lutem shënoni fjalëkalimin.' },
            { status: 400 }
          );
        }
        const isPasswordValid = UserStore.verifyPassword(normalizedEmail, password);
        if (!isPasswordValid) {
          return NextResponse.json(
            { error: 'Fjalëkalimi i dhënë është i pasaktë. Ju lutem provoni përsëri.' },
            { status: 401 }
          );
        }
      }
    }

    const lang = (body.language || 'sq') as 'sq' | 'en';
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';

    // 2. Delegate to Agent 9 (Auth & 2FA Verification Agent)
    const otpResult = await AuthVerificationAgent.sendVerificationOtp(normalizedEmail, purpose, lang, {
      ipAddress: clientIp,
      deviceInfo: req.headers.get('user-agent') || undefined,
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

    return NextResponse.json({
      success: true,
      message: otpResult.message,
      challengeId: otpResult.challengeId,
      cooldownSeconds: 60,
      deliveryResult: otpResult.deliveryResult,
      isSimulated: otpResult.deliveryResult?.simulated,
      errorCode: otpResult.errorCode,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Dështoi dërgimi i kodit të verifikimit.';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
