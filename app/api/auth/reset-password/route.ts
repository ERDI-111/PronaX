import { NextRequest, NextResponse } from 'next/server';
import { OTP_CHALLENGE_COOKIE, VerificationService } from '@/lib/auth/verification';
import { UserStore } from '@/lib/auth/user-store';
import { ActivityLogger } from '@/lib/logs/store';
import {
  findSupabaseAuthUserByEmail,
  getOtpChallengeCookieOptions,
  getSupabaseAdmin,
} from '@/lib/auth/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      code?: string;
      newPassword?: string;
    };

    const { email, code, newPassword } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Ju lutem shënoni një adresë të vlefshme email-i.' },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Fjalëkalimi i ri duhet të ketë të paktën 8 karaktere.' },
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

    // Strict purpose check: ONLY 'password_reset' OTPs can reset passwords
    const verifyResult = await VerificationService.verifyCode(
      normalizedEmail,
      cleanCode,
      'password_reset',
      challengeCookie
    );

    if (!verifyResult.success) {
      const status = verifyResult.expired ? 410 : 400;
      const errResp = NextResponse.json(
        {
          error: verifyResult.error,
          remainingAttempts: verifyResult.remainingAttempts,
          expired: verifyResult.expired,
        },
        { status }
      );
      if (verifyResult.updatedChallengeToken) {
        errResp.cookies.set(
          OTP_CHALLENGE_COOKIE,
          verifyResult.updatedChallengeToken,
          getOtpChallengeCookieOptions(req, 300)
        );
      } else if (verifyResult.clearChallenge) {
        errResp.cookies.set(OTP_CHALLENGE_COOKIE, '', getOtpChallengeCookieOptions(req, 0));
      }
      return errResp;
    }

    // Update password in local UserStore (if present) and Supabase Auth (if configured)
    let updatedAnyStore = false;

    const localUpdate = UserStore.updatePassword(normalizedEmail, newPassword);
    if (localUpdate.success) {
      updatedAnyStore = true;
    }

    const supabaseAdmin = await getSupabaseAdmin();
    if (supabaseAdmin) {
      const sbUser = await findSupabaseAuthUserByEmail(normalizedEmail);
      if (sbUser) {
        const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(sbUser.id, {
          password: newPassword,
          email_confirm: true,
        });
        if (updateErr) {
          console.error('[reset-password] Supabase password update failed:', updateErr.message);
          return NextResponse.json(
            { error: 'Dështoi përditësimi i fjalëkalimit në bazën e të dhënave. Ju lutem provoni përsëri.' },
            { status: 500 }
          );
        }
        updatedAnyStore = true;
      } else {
        // User exists in profile/bootstrap config but not yet in Supabase Auth — create their Auth account
        const { error: createErr } = await supabaseAdmin.auth.admin.createUser({
          email: normalizedEmail,
          password: newPassword,
          email_confirm: true,
        });
        if (!createErr) {
          updatedAnyStore = true;
        }
      }
    }

    if (!updatedAnyStore) {
      return NextResponse.json(
        { error: 'Nuk u gjet asnjë llogari e regjistruar me këtë adresë email.' },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: 'Fjalëkalimi u ndryshua me sukses! Tani mund të kyçeni me fjalëkalimin e ri.',
    });

    response.cookies.set(OTP_CHALLENGE_COOKIE, '', getOtpChallengeCookieOptions(req, 0));

    await ActivityLogger.log({
      event_type: 'password_reset_success',
      category: 'auth',
      actor_email: normalizedEmail,
      description: `Fjalëkalimi u ndryshua me sukses për ${normalizedEmail}`,
      status: 'success',
      req,
    });

    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Dështoi rivendosja e fjalëkalimit.';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
