import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { requireUser } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  try {
    // Try to get the logged-in user first
    const auth = await requireUser(req);
    const userId = auth.response
      ? (req.nextUrl.searchParams.get('userId') || 'guest')
      : (auth.user.id ?? auth.user.email ?? 'guest');

    // Also fetch by email (for message reply notifications stored with email as userId)
    const userEmail = auth.response ? null : (auth.user.email?.toLowerCase().trim() ?? null);

    let notifications = await PaymentStore.getUserNotifications(userId);

    // If we have an email, also fetch notifications stored with email as user_id key
    if (userEmail && userEmail !== userId) {
      const emailNotifs = await PaymentStore.getUserNotifications(userEmail);
      // Merge, dedup by id
      const seen = new Set(notifications.map((n) => n.id));
      for (const n of emailNotifs) {
        if (!seen.has(n.id)) {
          notifications.push(n);
          seen.add(n.id);
        }
      }
      // Sort by date descending
      notifications.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return NextResponse.json({ success: true, unreadCount, notifications });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ngarkimi i njoftimeve.' },
      { status: 500 }
    );
  }
}
