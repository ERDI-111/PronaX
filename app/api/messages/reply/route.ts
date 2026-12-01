import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { EmailService } from '@/lib/email/service';
import { PaymentStore } from '@/lib/payments/store';
import { ActivityLogger } from '@/lib/logs/store';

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
      messageId: string;
      toEmail: string;
      toName?: string;
      replyText: string;
      propertyTitle?: string;
      userId?: string;
    };

    const { messageId, toEmail, toName, replyText, propertyTitle, userId } = body;

    if (!toEmail || !replyText?.trim() || !messageId) {
      return NextResponse.json(
        { error: 'Mungon email, messageId ose teksti i përgjigjes.' },
        { status: 400 }
      );
    }

    const cleanEmail = toEmail.toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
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

    // 2. Create in-app notification for the user (keyed by normalized email AND userId if present)
    const notifTitle = 'Përgjigje e re nga stafi i PronaX';
    const notifMessage = `"${text.length > 90 ? text.slice(0, 90) + '...' : text}"`;
    try {
      await PaymentStore.createNotification({
        user_id: cleanEmail,
        type: 'new_message',
        title: notifTitle,
        message: notifMessage,
        action_url: '/dashboard/mesazhet',
      });
      if (userId && userId !== cleanEmail) {
        await PaymentStore.createNotification({
          user_id: userId,
          type: 'new_message',
          title: notifTitle,
          message: notifMessage,
          action_url: '/dashboard/mesazhet',
        });
      }
    } catch {
      // Non-fatal
    }

    // 3. Send reply email to the user
    const emailResult = await EmailService.sendStaffReplyEmail({
      to: cleanEmail,
      toName,
      propertyTitle: propertyTitle || undefined,
      messagePreview: text,
    });

    await ActivityLogger.log({
      event_type: 'admin_reply_sent',
      category: 'message',
      actor_email: auth.user.email,
      actor_name: auth.user.name || 'Admin PronaX',
      actor_role: auth.user.role,
      target_id: messageId,
      target_label: cleanEmail,
      description: `${auth.user.email} i ktheu përgjigje përdoruesit ${cleanEmail}`,
      status: emailResult.success ? 'success' : 'warning',
      req,
    });

    return NextResponse.json({
      success: true,
      delivered: emailResult.success && !emailResult.simulated,
      simulated: emailResult.simulated,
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
