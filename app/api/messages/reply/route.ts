import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { EmailService } from '@/lib/email/service';
import { PaymentStore } from '@/lib/payments/store';

async function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key);
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as {
      messageId: string;       // contact_messages.id
      toEmail: string;
      toName: string;
      replyText: string;
      propertyTitle?: string;
      userId?: string;         // buyer's user_id for notification
    };

    const { messageId, toEmail, toName, replyText, propertyTitle, userId } = body;

    if (!toEmail || !replyText?.trim() || !messageId) {
      return NextResponse.json(
        { error: 'Mungon email, messageId ose teksti i përgjigjes.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      return NextResponse.json({ error: 'Email adresa e pavlefshme.' }, { status: 400 });
    }

    const text = replyText.trim();

    // 1. Save reply to Supabase message_replies table
    const sb = await getSupabaseAdmin();
    if (sb) {
      await sb.from('message_replies').insert({
        message_id: messageId,
        reply_text: text,
        sender_name: 'Ekipi PronaX',
      });
    }

    // 2. Create in-app notification for the buyer (if we have their userId)
    // We'll store notifications keyed by email since buyer may not be logged in
    const notifUserId = userId || toEmail; // fallback: use email as userId key
    try {
      await PaymentStore.createNotification({
        user_id: notifUserId,
        type: 'new_message',
        title: 'Përgjigje e re nga PronaX',
        message: `"${text.length > 80 ? text.slice(0, 80) + '...' : text}"`,
        action_url: '/dashboard/mesazhet',
      });
    } catch {
      // Notification failure is non-fatal
    }

    // 3. Send reply email to the buyer
    const emailResult = await EmailService.sendNewMessageEmail({
      to: toEmail,
      propertyTitle: propertyTitle || 'PronaX',
      senderName: 'Ekipi PronaX',
      messagePreview: text,
    });

    return NextResponse.json({
      success: true,
      delivered: emailResult.success,
      provider: emailResult.provider,
      error: emailResult.error,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi dërgimi i përgjigjes.' },
      { status: 500 }
    );
  }
}
