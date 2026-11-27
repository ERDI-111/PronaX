import { NextRequest, NextResponse } from 'next/server';
import { PaymentService } from '@/lib/payments/service';
import { getPlanById, PricingPlanId } from '@/lib/payments/plans';
import { RateLimiter } from '@/lib/security/rate-limiter';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { requireUser } from '@/lib/auth/guards';
import { PaymentStore } from '@/lib/payments/store';

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';

    // 1. Rate Limiting Protection (Max 15 checkout attempts per minute per IP)
    const rateCheck = RateLimiter.check(`checkout:${clientIp}`, 15, 60000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { 
          error: `Shumë kërkesa nga kjo adresë. Ju lutem prisni ${rateCheck.resetInSeconds} sekonda para se të provoni sërish.` 
        },
        { status: 429, headers: { 'Retry-After': String(rateCheck.resetInSeconds) } }
      );
    }

    const body = (await req.json()) as {
      propertyId?: string;
      planId?: string;
      purpose?: 'new_listing' | 'renewal';
      preferredProvider?: string;
    };
    const { propertyId, planId = 'monthly', purpose = 'new_listing', preferredProvider } = body;

    if (!propertyId) {
      return NextResponse.json(
        { error: 'Parametri "propertyId" është i detyrueshëm.' },
        { status: 400 }
      );
    }

    const cleanPropertyId = SecuritySanitizer.sanitizeString(propertyId);
    const property = await PaymentStore.getProperty(cleanPropertyId);
    if (
      property &&
      auth.user.role !== 'admin' &&
      property.owner_id !== (auth.user.id || auth.user.email) &&
      property.owner_id !== auth.user.email &&
      property.owner_email?.toLowerCase() !== auth.user.email
    ) {
      return NextResponse.json(
        { error: 'Qasja e ndaluar — nuk jeni pronari i kësaj shpalljeje.' },
        { status: 403 }
      );
    }

    const cleanPlanId = SecuritySanitizer.sanitizeString(planId) as PricingPlanId;
    const plan = getPlanById(cleanPlanId);
    const userId = auth.user.id || auth.user.email;
    const userEmail = auth.user.email;
    const userName = SecuritySanitizer.sanitizeString(auth.user.name || auth.user.email.split('@')[0]);

    const originUrl = req.nextUrl.origin;

    const session = await PaymentService.initiatePayment({
      propertyId: cleanPropertyId,
      userId,
      userEmail,
      userName,
      planId: plan.id,
      purpose,
      preferredProvider,
      originUrl,
    });

    return NextResponse.json({
      success: true,
      paymentId: session.paymentId,
      checkoutUrl: session.checkoutUrl,
      planId: plan.id,
      planName: plan.name,
      amount: (plan.priceCents / 100).toFixed(2),
      amountCents: plan.priceCents,
      currency: 'EUR',
      durationDays: plan.durationDays,
      isFree: plan.priceCents === 0,
    });
  } catch (error: any) {
    console.error('Gabim gjatë krijimit të pagesës:', error);
    return NextResponse.json(
      { error: error?.message || 'Ndodhi një gabim i papritur gjatë krijimit të pagesës.' },
      { status: 400 }
    );
  }
}
