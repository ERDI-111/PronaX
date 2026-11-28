import { NextRequest, NextResponse } from 'next/server';
import { MessageStore } from '@/lib/messages/store';
import { requireAdmin } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const messages = await MessageStore.getMessages();
    const unreadCount = messages.filter((m) => !m.is_read).length;

    return NextResponse.json({
      success: true,
      unreadCount,
      messages,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ngarkimi i mesazheve të kontaktit.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as { id?: string };
    if (!body?.id || typeof body.id !== 'string') {
      return NextResponse.json({ error: 'Mungon ID e mesazhit.' }, { status: 400 });
    }

    const updated = await MessageStore.markAsRead(body.id);
    if (!updated) {
      return NextResponse.json({ error: 'Mesazhi nuk u gjet.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi përditësimi i mesazhit.' },
      { status: 500 }
    );
  }
}
