import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { ExpirationService } from '@/lib/expiration/service';
import { requireUser } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const requestedUserId = req.nextUrl.searchParams.get('userId');
    const requestedEmail = req.nextUrl.searchParams.get('email');

    const userId =
      auth.user.role === 'admin' && requestedUserId
        ? requestedUserId
        : auth.user.id || auth.user.email;
    const email =
      auth.user.role === 'admin' && requestedEmail
        ? requestedEmail
        : auth.user.email;

    const allProps = await PaymentStore.getAllProperties();
    const properties = allProps.filter((p) => {
      if (p.owner_id === userId || p.owner_id === email) return true;
      if (p.owner_email?.toLowerCase() === email.toLowerCase()) return true;
      return false;
    });

    const enhanced = properties.map((prop) => {
      const expirationInfo = ExpirationService.calculateDaysRemaining(prop.expires_at);
      return {
        ...prop,
        expirationInfo,
        canRenew: prop.status === 'expired' || expirationInfo.isExpiringSoon,
      };
    });

    return NextResponse.json({
      success: true,
      properties: enhanced,
      counts: {
        total: enhanced.length,
        published: enhanced.filter(p => p.status === 'published').length,
        expiringSoon: enhanced.filter(p => p.status === 'published' && p.expirationInfo.isExpiringSoon).length,
        expired: enhanced.filter(p => p.status === 'expired').length,
        pending: enhanced.filter(p => p.status === 'pending_payment' || p.status === 'pending_moderation').length,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi leximi i pronave të përdoruesit.' },
      { status: 500 }
    );
  }
}
