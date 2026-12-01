import { NextRequest, NextResponse } from 'next/server';
import { LOGIN_COOKIE, SESSION_COOKIE } from '@/lib/auth/session';
import { requireUser } from '@/lib/auth/guards';
import { ActivityLogger } from '@/lib/logs/store';

/** Signs the visitor out by clearing the login cookies (including the httpOnly one). */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireUser(req);
    if (!auth.response && auth.user?.email) {
      await ActivityLogger.log({
        event_type: 'user_logout',
        category: 'auth',
        actor_email: auth.user.email,
        actor_name: auth.user.name || auth.user.email,
        actor_role: auth.user.role,
        description: `${auth.user.name || auth.user.email} (${auth.user.email}) doli nga llogaria`,
        status: 'success',
        req,
      });
    }
  } catch {}

  const response = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  response.cookies.set(LOGIN_COOKIE, '', { sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}
