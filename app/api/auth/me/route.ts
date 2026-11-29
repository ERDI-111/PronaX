import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { PaymentStore } from '@/lib/payments/store';

/**
 * Returns the authoritative server-verified session user.
 * Replaces client-side reliance on plain-text cookies or localStorage for identity checks.
 */
export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const isAdmin = auth.user.role === 'admin';
  const hasUsedFree = isAdmin
    ? false
    : await PaymentStore.hasUsedFreePlan(auth.user.id || auth.user.email, auth.user.email);

  return NextResponse.json(
    {
      authenticated: true,
      canUseFreePlan: !hasUsedFree,
      user: {
        id: auth.user.id,
        email: auth.user.email,
        fullName: auth.user.name || auth.user.email.split('@')[0],
        role: auth.user.role,
        provider: auth.user.provider,
      },
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
