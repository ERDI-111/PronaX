import { NextRequest, NextResponse } from 'next/server';
import { MessageStore } from '@/lib/messages/store';
import { requireUser } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const userEmail = auth.user.email.toLowerCase().trim();

    if (auth.user.role === 'admin') {
      // Admin sees all messages (without replies — they use admin dashboard)
      const allMessages = await MessageStore.getMessages();
      return NextResponse.json({
        success: true,
        unreadCount: allMessages.filter((m) => !m.is_read).length,
        messages: allMessages,
      });
    }

    // Normal user: return their messages WITH owner replies
    const messagesWithReplies = await MessageStore.getMessagesWithRepliesForEmail(userEmail);

    return NextResponse.json({
      success: true,
      unreadCount: messagesWithReplies.filter((m) => !m.is_read).length,
      messages: messagesWithReplies,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ngarkimi i mesazheve.' },
      { status: 500 }
    );
  }
}
