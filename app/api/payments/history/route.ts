import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { requireUser } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const requestedUserId = req.nextUrl.searchParams.get('userId');
  const userId =
    auth.user.role === 'admin' && requestedUserId
      ? requestedUserId
      : auth.user.id || auth.user.email;

  try {
    const payments = await PaymentStore.listUserPayments(userId);
    return NextResponse.json({
      success: true,
      payments: payments.map(p => ({
        id: p.id,
        propertyId: p.property_id,
        amount: (p.amount_cents / 100).toFixed(2),
        currency: p.currency,
        purpose: p.purpose,
        provider: p.provider,
        providerTransactionId: p.provider_transaction_id,
        status: p.status,
        paymentMethod: p.payment_method,
        createdAt: p.created_at,
        metadata: p.metadata,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi leximi i historisë së pagesave.' },
      { status: 500 }
    );
  }
}
