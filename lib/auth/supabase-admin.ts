import { NextRequest } from 'next/server';

function cleanEnv(value: string | undefined): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export async function getSupabaseAdmin() {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !serviceKey || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Looks up an existing Supabase Auth user by email without creating a new user or sending email.
 */
export async function findSupabaseAuthUserByEmail(
  email: string
): Promise<{ id: string; email?: string; user_metadata?: Record<string, unknown> } | null> {
  const admin = await getSupabaseAdmin();
  if (!admin) return null;
  try {
    const { data, error } = await admin.auth.admin.generateLink({
      type: 'recovery',
      email: email.toLowerCase().trim(),
    });
    if (error || !data?.user?.id) return null;
    return {
      id: data.user.id,
      email: data.user.email,
      user_metadata: data.user.user_metadata,
    };
  } catch {
    return null;
  }
}

export function getOtpChallengeCookieOptions(req: NextRequest, maxAgeSeconds: number) {
  const isSecure =
    req.nextUrl.protocol === 'https:' ||
    req.headers.get('x-forwarded-proto') === 'https';
  return {
    path: '/api/auth',
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax' as const,
    maxAge: maxAgeSeconds,
  };
}
