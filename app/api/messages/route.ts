import { NextRequest, NextResponse } from 'next/server';
import { MessageStore } from '@/lib/messages/store';
import { requireUser } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const allMessages = await MessageStore.getMessages();
    const userEmail = auth.user.email.toLowerCase().trim();
    const messages =
      auth.user.role === 'admin'
        ? allMessages
        : allMessages.filter(
            (m) => (m.recipient_email || '').toLowerCase().trim() === userEmail
          );

    return NextResponse.json({
      success: true,
      unreadCount: messages.filter((m) => !m.is_read).length,
      messages,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ngarkimi i mesazheve.' },
      { status: 500 }
    );
  }
}
