import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session';

/**
 * PronaX Edge/Request Middleware
 *
 * IMPORTANT SECURITY NOTE:
 * All `/api/*` routes are intentionally bypassed by this middleware so that API
 * endpoints return structured JSON `401` / `403` responses rather than HTML
 * login redirects. Therefore, EVERY protected and administrative API route
 * MUST enforce `requireUser()` or `requireAdmin()` directly inside its handler.
 */

// Routes that require authentication
const PROTECTED_ROUTES = [
  '/dashboard',
  '/publiko',
  '/pagesa',
];

// Routes that require admin role
const ADMIN_ROUTES = [
  '/admin',
];

const STATIC_EXACT_PATHS = new Set([
  '/favicon.ico',
  '/manifest.json',
  '/robots.txt',
  '/sitemap.xml',
  '/sw.js',
]);

const STATIC_ASSET_EXT_RE = /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|map)$/i;

function matchesRoutePrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => matchesRoutePrefix(pathname, route));
}

function isAdminRoute(pathname: string): boolean {
  return ADMIN_ROUTES.some((route) => matchesRoutePrefix(pathname, route));
}

function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith('/_next/') ||
    STATIC_EXACT_PATHS.has(pathname) ||
    STATIC_ASSET_EXT_RE.test(pathname)
  );
}

function redirectToLogin(request: NextRequest, pathname: string, errorCode?: string): NextResponse {
  const loginUrl = new URL('/kycu', request.url);
  loginUrl.searchParams.set('redirectTo', pathname);
  if (errorCode) {
    loginUrl.searchParams.set('error', errorCode);
  }
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes (enforced individually via requireUser/requireAdmin) and exact static assets
  if (pathname === '/api' || pathname.startsWith('/api/') || isStaticAsset(pathname)) {
    return NextResponse.next();
  }

  const protectedRoute = isProtectedRoute(pathname);
  const adminRoute = isAdminRoute(pathname);
  const authRoute = pathname === '/kycu' || pathname === '/regjistrohu';

  // Public pages and Next.js prefetches do not depend on middleware auth;
  // skipping auth checks avoids blocking every navigation/prefetch on network RTT.
  if (!protectedRoute && !adminRoute && !authRoute) {
    return NextResponse.next();
  }

  // Check if Supabase is configured and whether any Supabase session cookie exists
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseConfigured = Boolean(
    supabaseUrl &&
    !supabaseUrl.includes('your-project') &&
    supabaseKey &&
    !supabaseKey.includes('your-anon')
  );
  const hasSupabaseCookie = request.cookies.getAll().some((c) => c.name.startsWith('sb-'));

  try {
    // Check signed HMAC `pronax_session` cookie (local crypto, ~0.1ms)
    const signedSession = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

    // Fast path for private routes when signedSession already satisfies authorization
    if (!adminRoute && protectedRoute && signedSession) {
      return NextResponse.next();
    }

    // If Supabase is NOT configured or there is no Supabase cookie: handle purely via signedSession
    if (!supabaseConfigured || !hasSupabaseCookie) {
      if (adminRoute) {
        if (!signedSession) {
          return redirectToLogin(request, pathname);
        }
        if (signedSession.role !== 'admin') {
          return NextResponse.redirect(new URL('/dashboard/pronat', request.url));
        }
      } else if (protectedRoute && !signedSession) {
        return redirectToLogin(request, pathname);
      } else if (authRoute && signedSession) {
        return NextResponse.redirect(new URL('/dashboard/pronat', request.url));
      }

      return NextResponse.next();
    }

    // Supabase is configured — check Supabase session alongside signed session
    const { createServerClient } = await import('@supabase/ssr');

    let response = NextResponse.next({
      request: { headers: request.headers },
    });

    const supabase = createServerClient(supabaseUrl!, supabaseKey!, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: request.headers } });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });

    const { data: { user } } = await supabase.auth.getUser();
    const googleSession = user ? null : signedSession;
    const isSignedIn = Boolean(user || googleSession);

    // Handle protected routes
    if (protectedRoute && !isSignedIn) {
      return redirectToLogin(request, pathname);
    }

    // Handle admin routes
    if (adminRoute) {
      if (!isSignedIn) {
        return redirectToLogin(request, pathname);
      }

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (!profile || profile.role !== 'admin') {
          return NextResponse.redirect(new URL('/dashboard/pronat', request.url));
        }
      } else if (googleSession?.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard/pronat', request.url));
      }
    }

    // If user is logged in and trying to access login/register, redirect to dashboard
    if (user && (pathname === '/kycu' || pathname === '/regjistrohu')) {
      return NextResponse.redirect(new URL('/dashboard/pronat', request.url));
    }

    return response;
  } catch (error) {
    console.error('Middleware error:', error);
    // Fail-closed for private and admin routes; keep public pages operational
    if (protectedRoute || adminRoute) {
      return redirectToLogin(request, pathname, 'auth_unavailable');
    }
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|map)$).*)',
  ],
};
