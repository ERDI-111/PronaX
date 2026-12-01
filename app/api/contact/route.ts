import { NextRequest, NextResponse } from 'next/server';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { RateLimiter } from '@/lib/security/rate-limiter';
import { MessageStore } from '@/lib/messages/store';
import { EmailService } from '@/lib/email/service';
import { EmailTransporter } from '@/lib/email/transporter';
import { AdminNotificationAgent } from '@/lib/ai/agents/admin-notification';
import { PaymentStore } from '@/lib/payments/store';
import { ActivityLogger } from '@/lib/logs/store';

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const adminEmail = EmailTransporter.getConfig().adminEmail || 'pronaxestate@outlook.com';

    // Rate Limiting Protection (Max 10 messages per minute per IP)
    const rateCheck = RateLimiter.check(`contact:${clientIp}`, 10, 60000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Shumë mesazhe të dërguara. Ju lutem prisni ${rateCheck.resetInSeconds} sekonda para se të provoni sërish.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { name, email, phone, subject, message, propertyId, propertyTitle, recipientEmail } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Emri, email-i dhe mesazhi janë fusha të detyrueshme.' },
        { status: 400 }
      );
    }

    const cleanName = SecuritySanitizer.cleanPropertyText(String(name), 120);
    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Ju lutem shënoni një adresë të vlefshme email-i.' },
        { status: 400 }
      );
    }

    const cleanPhone = phone ? SecuritySanitizer.cleanPropertyText(String(phone), 40) : '';
    const cleanPropertyId = propertyId ? SecuritySanitizer.cleanPropertyText(String(propertyId), 80) : undefined;
    const cleanPropertyTitle = propertyTitle ? SecuritySanitizer.cleanPropertyText(String(propertyTitle), 200) : undefined;
    const cleanSubject = subject
      ? SecuritySanitizer.cleanPropertyText(String(subject), 200)
      : cleanPropertyTitle
      ? `Pyetje për pronën: ${cleanPropertyTitle}`
      : 'Mesazh i ri nga forma e kontaktit';
    const cleanMessage = SecuritySanitizer.cleanPropertyText(String(message), 4000);
    const targetRecipient = recipientEmail
      ? String(recipientEmail).trim().toLowerCase()
      : adminEmail;

    // 1. Store message in Database / MessageStore (always persists locally even if email fails)
    const savedRecord = await MessageStore.addMessage({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      subject: cleanSubject,
      message: cleanMessage,
      property_id: cleanPropertyId,
      property_title: cleanPropertyTitle,
      recipient_email: targetRecipient,
    });

    // 2. Delegate to Agent 10 (Email Management & Admin Notification Agent)
    let deliveryStatus: 'accepted' | 'simulated' | 'failed' = 'simulated';
    let deliveryProvider = EmailTransporter.getActiveProvider();
    let deliveryError: string | undefined;

    try {
      const adminDelivery = await AdminNotificationAgent.notifyContactFormSubmitted({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
        propertyId: cleanPropertyId,
        propertyTitle: cleanPropertyTitle,
      });

      deliveryProvider = adminDelivery.provider || deliveryProvider;
      deliveryStatus = adminDelivery.success
        ? adminDelivery.simulated
          ? 'simulated'
          : 'accepted'
        : 'failed';
      deliveryError = adminDelivery.error;
      await MessageStore.updateDeliveryStatus(savedRecord.id, deliveryStatus);

      if (!adminDelivery.success) {
        console.warn('[Agent 10] Admin contact email delivery failed:', adminDelivery.error);
      }

      // If this is an inquiry for a property owner different from admin, also send to owner
      if (targetRecipient && targetRecipient !== adminEmail.toLowerCase()) {
        await EmailService.sendNewMessageEmail({
          to: targetRecipient,
          propertyTitle: cleanPropertyTitle || 'Prona juaj në PronaX',
          senderName: `${cleanName} (${cleanEmail})`,
          messagePreview: cleanMessage,
        });
      }

      // Create in-app notification(s) for property owner and/or admin
      try {
        const notifTitle = cleanPropertyTitle
          ? `Interesim i ri për "${cleanPropertyTitle}"`
          : `Mesazh i ri nga ${cleanName}`;
        const notifMsg = `${cleanName}: "${cleanMessage.length > 80 ? cleanMessage.slice(0, 80) + '...' : cleanMessage}"`;

        const notifiedKeys = new Set<string>();
        const notifyTarget = async (key?: string | null) => {
          const clean = key?.trim();
          if (!clean || notifiedKeys.has(clean.toLowerCase())) return;
          notifiedKeys.add(clean.toLowerCase());
          await PaymentStore.createNotification({
            user_id: clean,
            property_id: cleanPropertyId || null,
            type: 'new_message',
            title: notifTitle,
            message: notifMsg,
            action_url: '/dashboard/mesazhet',
          });
        };

        if (cleanPropertyId) {
          const prop = await PaymentStore.getProperty(cleanPropertyId);
          if (prop) {
            await notifyTarget(prop.owner_id);
            await notifyTarget(prop.owner_email);
          }
        }
        await notifyTarget(targetRecipient);
        await notifyTarget(adminEmail.toLowerCase());
      } catch {
        // Non-fatal
      }
    } catch (emailErr) {
      deliveryStatus = 'failed';
      deliveryError = emailErr instanceof Error ? emailErr.message : 'Email error';
      await MessageStore.updateDeliveryStatus(savedRecord.id, 'failed');
      console.warn('[Agent 10] Email delivery warning:', emailErr);
    }

    await ActivityLogger.log({
      event_type: 'contact_message_sent',
      category: 'message',
      actor_email: cleanEmail,
      actor_name: cleanName,
      actor_role: 'guest',
      target_id: cleanPropertyId || savedRecord.id,
      target_label: cleanPropertyTitle || cleanSubject,
      description: `${cleanName} (${cleanEmail}) dërgoi mesazh: "${cleanSubject}"`,
      status: 'success',
      req,
    });

    return NextResponse.json({
      success: true,
      messageId: savedRecord.id,
      deliveryStatus,
      deliveryProvider,
      ...(deliveryError ? { deliveryError } : {}),
      message: 'Mesazhi juaj u dërgua me sukses! Do t\'ju kontaktojmë së shpejti.',
    });
  } catch (error: any) {
    console.error('Gabim gjatë dërgimit të mesazhit:', error);
    return NextResponse.json(
      { error: error?.message || 'Ndodhi një gabim gjatë dërgimit të mesazhit.' },
      { status: 500 }
    );
  }
}
