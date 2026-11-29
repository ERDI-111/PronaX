import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { requireUser } from '@/lib/auth/guards';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { notificationId, markAll = false } = body;

    const auth = await requireUser(req);
    const keys: string[] = [];
    if (!auth.response) {
      if (auth.user.id) keys.push(auth.user.id);
      if (auth.user.email) keys.push(auth.user.email.toLowerCase().trim());
    } else if (body.userId) {
      keys.push(String(body.userId));
    }

    const uniqueKeys = [...new Set(keys.filter(Boolean))];
    if (uniqueKeys.length === 0) {
      return NextResponse.json({ success: true, markedCount: 0 });
    }

    if (markAll) {
      let total = 0;
      for (const k of uniqueKeys) {
        total += await PaymentStore.markAllNotificationsAsRead(k);
      }
      return NextResponse.json({ success: true, markedCount: total });
    }

    if (!notificationId) {
      return NextResponse.json({ error: 'notificationId është i nevojshëm.' }, { status: 400 });
    }

    let updated = false;
    for (const k of uniqueKeys) {
      if (await PaymentStore.markNotificationAsRead(notificationId, k)) {
        updated = true;
      }
    }
    return NextResponse.json({ success: true, updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi përditësimi i njoftimit.' },
      { status: 500 }
    );
  }
}
