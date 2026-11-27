import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session';
import { UserStore } from '@/lib/auth/user-store';

export interface AuthenticatedUser {
  id?: string;
  email: string;
  role: string;
  name?: string;
  provider: 'supabase' | 'google' | 'password';
}

export type AuthGuardResult =
  | { user: AuthenticatedUser; response?: never }
  | { user?: never; response: NextResponse };

function isSupabaseConfigured(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || url.includes('your-project') || anonKey.includes('your-anon')) {
    return null;
  }
  return { url, anonKey };
}

/**
 * Verifies the caller's server-side session (Supabase Auth or signed HMAC `pronax_session` cookie).
 * Fail-closed: never trusts plain-text cookies (`pronax_verified_login`), `localStorage`, or email hints.
 * Returns 401 when unauthenticated or when verification fails.
 */
export async function requireUser(req: NextRequest): Promise<AuthGuardResult> {
  try {
    // 1. Check signed HMAC `pronax_session` cookie
    const signedCookie = req.cookies.get(SESSION_COOKIE)?.value;
    if (signedCookie) {
      const payload = await verifySessionToken(signedCookie);
      if (payload?.email) {
        const storedUser = UserStore.findByEmail(payload.email);
        const authoritativeRole = storedUser?.role || payload.role || 'user';
        return {
          user: {
            id: storedUser?.id,
            email: payload.email.toLowerCase().trim(),
            role: authoritativeRole,
            name: payload.name || storedUser?.fullName,
            provider: payload.provider || 'google',
          },
        };
      }
    }

    // 2. Check Supabase Auth session (Bearer token or SSR cookies)
    const sbConfig = isSupabaseConfigured();
    if (sbConfig) {
      const authHeader = req.headers.get('authorization') || '';
      if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        if (token) {
          const { createClient } = await import('@supabase/supabase-js');
          const key = process.env.SUPABASE_SERVICE_ROLE_KEY || sbConfig.anonKey;
          const supabase = createClient(sbConfig.url, key);
          const { data: { user }, error } = await supabase.auth.getUser(token);
          if (!error && user?.email) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('role, full_name')
              .eq('id', user.id)
              .single();

            const role = profile?.role || (typeof user.user_metadata?.user_role === 'string' ? user.user_metadata.user_role : 'user');
            return {
              user: {
                id: user.id,
                email: user.email.toLowerCase().trim(),
                role,
                name: profile?.full_name || user.user_metadata?.full_name,
                provider: 'supabase',
              },
            };
          }
        }
      }

      const { createServerClient } = await import('@supabase/ssr');
      const supabase = createServerClient(sbConfig.url, sbConfig.anonKey, {
        cookies: {
          getAll() {
            return req.cookies.getAll();
          },
          setAll() {
            // Read-only in API guard
          },
        },
      });

      const { data: { user }, error } = await supabase.auth.getUser();
      if (!error && user?.email) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, full_name')
          .eq('id', user.id)
          .single();

        const role = profile?.role || (typeof user.user_metadata?.user_role === 'string' ? user.user_metadata.user_role : 'user');
        return {
          user: {
            id: user.id,
            email: user.email.toLowerCase().trim(),
            role,
            name: profile?.full_name || user.user_metadata?.full_name,
            provider: 'supabase',
          },
        };
      }
    }
  } catch (err) {
    // Allow Next.js prerender bailout signals to propagate cleanly without polluting build logs
    if (err && typeof err === 'object' && 'digest' in err && (err as { digest?: string }).digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw err;
    }
    // Fail-closed: any unexpected error during session verification denies access
    console.error('Auth guard verification error:', err);
  }

  return {
    response: NextResponse.json(
      { success: false, error: 'Kërkohet autentifikimi.' },
      { status: 401 }
    ),
  };
}

/**
 * Verifies that the caller is authenticated AND holds the authoritative `admin` role.
 * Returns 401 if unauthenticated, 403 if authenticated without admin privileges.
 */
export async function requireAdmin(req: NextRequest): Promise<AuthGuardResult> {
  const auth = await requireUser(req);
  if (auth.response) {
    return auth;
  }

  if (auth.user.role !== 'admin') {
    return {
      response: NextResponse.json(
        { success: false, error: 'Qasja e ndaluar — kërkohen privilegje administratori.' },
        { status: 403 }
      ),
    };
  }

  return auth;
}
