import { NextRequest, NextResponse } from 'next/server';
import { ExpirationService } from '@/lib/expiration/service';
import { PaymentStore } from '@/lib/payments/store';
import { requireAdmin } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const metrics = await ExpirationService.getExpirationMetrics();
    const allProps = await PaymentStore.getAllProperties();

    const enhanced = allProps.map((p) => {
      const expirationInfo = ExpirationService.calculateDaysRemaining(p.expires_at);
      return {
        ...p,
        expirationInfo,
      };
    });

    return NextResponse.json({
      success: true,
      metrics,
      properties: enhanced,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi leximi i të dhënave administrative të skadimeve.' },
      { status: 500 }
    );
  }
}
