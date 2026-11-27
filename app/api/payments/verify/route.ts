import { NextRequest, NextResponse } from 'next/server';
import { PaymentService } from '@/lib/payments/service';
import { requireUser } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const paymentId = req.nextUrl.searchParams.get('paymentId');

  if (!paymentId) {
    return NextResponse.json(
      { error: 'Parametri paymentId mungon.' },
      { status: 400 }
    );
  }

  const result = await PaymentService.verifyPaymentForClient(paymentId);
  if (!result || !result.payment) {
    return NextResponse.json(
      { error: 'Pagesa nuk u gjet në sistem.' },
      { status: 404 }
    );
  }

  const callerId = auth.user.id || auth.user.email;
  if (
    auth.user.role !== 'admin' &&
    result.payment.user_id !== callerId &&
    result.payment.user_id !== auth.user.email
  ) {
    return NextResponse.json(
      { error: 'Qasja e ndaluar për këtë transaksion.' },
      { status: 403 }
    );
  }

  return NextResponse.json({
    success: true,
    payment: {
      id: result.payment.id,
      status: result.payment.status,
      amount: (result.payment.amount_cents / 100).toFixed(2),
      currency: result.payment.currency,
      purpose: result.payment.purpose,
      provider: result.payment.provider,
      providerTransactionId: result.payment.provider_transaction_id,
      createdAt: result.payment.created_at,
    },
    property: result.property ? {
      id: result.property.id,
      title: result.property.title,
      status: result.property.status,
      publishedAt: result.property.published_at,
      expiresAt: result.property.expires_at,
      renewalCount: result.property.renewal_count,
    } : null,
  });
}
