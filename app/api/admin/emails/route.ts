import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '@/lib/email/service';
import { EmailTransporter, sanitizeErrorMessage } from '@/lib/email/transporter';
import { EmailTemplateRenderer } from '@/lib/email/templates';
import { EmailProviderType, EmailTemplateType } from '@/lib/email/types';
import { AdminNotificationAgent } from '@/lib/ai/agents/admin-notification';
import { requireAdmin } from '@/lib/auth/guards';

const ALLOWED_PROVIDERS: EmailProviderType[] = ['microsoft_graph', 'smtp', 'resend', 'mailersend', 'simulated'];

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  const type = req.nextUrl.searchParams.get('template') as EmailTemplateType | null;

  if (type) {
    // Generate preview for selected template
    const preview = EmailTemplateRenderer.render(type, {
      name: 'Erdis',
      propertyTitle: 'Banesë moderne me 2 dhoma në Prishtinë (Bregu i Diellit)',
      propertyId: 'prop-ks-101',
      paymentId: 'pay_ks_demo_700',
      price: 95000,
      areaM2: 78,
      propertyType: 'Banesë',
      municipality: 'Prishtinë',
      publishedAt: '09/11/2026',
      expiresAt: '09/12/2026',
      newExpiresAt: '09/01/2027',
      renewalCount: 1,
      senderName: 'Flamur Krasniqi',
      messagePreview: 'Përshëndetje! Jam i interesuar për këtë banesë. A mund ta vizitoj nesër pasdite?',
      reason: 'Ju lutem ngarkoni fotografi me cilësi më të lartë dhe përcaktoni katin e saktë të ndërtesës.',
      otp: '482915',
      expiresMinutes: 5,
      language: 'sq',
      adminEmail: 'pronaxestate@outlook.com',
      provider: EmailTransporter.getActiveProvider(),
      email: 'klient@shembull.com',
      message: 'Pyetje rreth procesit të blerjes në PronaX.',
      title: 'Vërejtje sigurie',
      details: 'Disa tentativa hyrjeje të pasuksesshme.',
    });

    return NextResponse.json({ success: true, preview });
  }

  const stats = EmailTransporter.getStats();
  const logs = EmailTransporter.getLogs();
  const queue = EmailTransporter.getQueue();
  const config = EmailTransporter.getConfig();

  return NextResponse.json({
    success: true,
    adminEmail: AdminNotificationAgent.ADMIN_EMAIL,
    activeProvider: stats.activeProvider,
    config: {
      provider: config.provider,
      smtpHost: config.smtpHost,
      smtpPort: config.smtpPort,
      smtpUser: config.smtpUser,
      hasSmtpPass: Boolean(config.smtpPass),
      hasResendKey: Boolean(config.resendApiKey),
      hasMailerSendKey: Boolean(config.mailerSendApiKey),
      fromEmail: config.fromEmail,
      adminEmail: config.adminEmail,
    },
    stats: {
      totalSent: stats.total,
      accepted: stats.accepted,
      delivered: stats.delivered,
      simulated: stats.simulated,
      failed: stats.failed,
      pendingQueue: queue.length,
    },
    queue: queue.map((q) => ({
      id: q.id,
      to: q.payload?.to,
      templateType: q.payload?.templateType,
      status: q.status,
      attempts: q.attempts,
      createdAt: q.createdAt,
      lastError: sanitizeErrorMessage(q.lastError),
    })),
    logs: logs.slice(0, 100).map((log) => ({
      id: log.id,
      to: log.to,
      subject: log.subject,
      templateType: log.templateType,
      sentAt: log.sentAt,
      simulated: log.simulated,
      provider: log.provider,
      status: log.status,
      error: sanitizeErrorMessage(log.error),
      redacted: log.redacted,
      retryCount: log.retryCount,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const { action } = body;

    // Action 0: Save Email Configuration (strict input validation)
    if (action === 'save_config') {
      const updates: Record<string, unknown> = {};
      if (body.smtpPass !== undefined) {
        if (typeof body.smtpPass !== 'string') {
          return NextResponse.json({ error: 'smtpPass duhet të jetë tekst.' }, { status: 400 });
        }
        updates.smtpPass = body.smtpPass.trim();
      }
      if (body.smtpUser !== undefined) {
        if (typeof body.smtpUser !== 'string' || body.smtpUser.trim().length > 200) {
          return NextResponse.json({ error: 'smtpUser i pavlefshëm.' }, { status: 400 });
        }
        updates.smtpUser = body.smtpUser.trim();
      }
      if (body.smtpHost !== undefined) {
        if (typeof body.smtpHost !== 'string' || body.smtpHost.trim().length > 200) {
          return NextResponse.json({ error: 'smtpHost i pavlefshëm.' }, { status: 400 });
        }
        updates.smtpHost = body.smtpHost.trim();
      }
      if (body.smtpPort !== undefined) {
        const port = Number(body.smtpPort);
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
          return NextResponse.json({ error: 'smtpPort duhet të jetë numër i plotë (1–65535).' }, { status: 400 });
        }
        updates.smtpPort = port;
      }
      if (body.resendApiKey !== undefined) {
        if (typeof body.resendApiKey !== 'string') {
          return NextResponse.json({ error: 'resendApiKey duhet të jetë tekst.' }, { status: 400 });
        }
        updates.resendApiKey = body.resendApiKey.trim();
      }
      if (body.provider !== undefined) {
        if (typeof body.provider !== 'string' || !ALLOWED_PROVIDERS.includes(body.provider as EmailProviderType)) {
          return NextResponse.json({ error: 'Ofruesi i email-it nuk është i vlefshëm.' }, { status: 400 });
        }
        updates.provider = body.provider;
      }

      EmailTransporter.saveConfig(updates);
      const testResult = await EmailTransporter.testConnection();

      return NextResponse.json({
        success: true,
        message: 'Konfigurimi i email-it u ruajt me sukses.',
        activeProvider: EmailTransporter.getActiveProvider(),
        connectionTest: testResult,
      });
    }

    // Action 0.5: Test Live Connection
    if (action === 'test_connection') {
      const testResult = await EmailTransporter.testConnection();
      return NextResponse.json(testResult);
    }

    // Action 1: Send Admin Test Email
    if (action === 'send_test') {
      const configuredAdmin = EmailTransporter.getConfig().adminEmail || AdminNotificationAgent.ADMIN_EMAIL;
      const targetEmail = typeof body.to === 'string' && body.to.trim() ? body.to.trim() : configuredAdmin;
      const res = await EmailService.sendAdminTestEmail(targetEmail);
      return NextResponse.json({
        success: res.success,
        provider: res.provider,
        simulated: res.simulated,
        messageId: res.messageId,
        error: sanitizeErrorMessage(res.error),
        sentTo: targetEmail,
      });
    }

    // Action 2: Retry Failed Email
    if (action === 'retry') {
      const emailId = typeof body.emailId === 'string' ? body.emailId : '';
      if (!emailId) {
        return NextResponse.json({ error: 'Mungon emailId për ripërpjekje.' }, { status: 400 });
      }
      const retried = await EmailTransporter.retryFailedEmail(emailId);
      return NextResponse.json({ success: retried });
    }

    // Action 3: Inbound Email Analysis (Agent 10)
    if (action === 'analyze_inbound') {
      const from = typeof body.from === 'string' ? body.from : 'klient@shembull.com';
      const subject = typeof body.subject === 'string' ? body.subject : '';
      const emailBody = typeof body.body === 'string' ? body.body : '';
      const analysis = AdminNotificationAgent.analyzeInboundEmail({
        from,
        subject,
        body: emailBody,
      });
      return NextResponse.json({ success: true, analysis });
    }

    // Fallback: Legacy test send
    const templateType = typeof body.templateType === 'string' ? body.templateType : 'admin_test_email';
    const to = typeof body.to === 'string' && body.to.trim() ? body.to.trim() : AdminNotificationAgent.ADMIN_EMAIL;
    let res;
    if (templateType === 'admin_test_email') {
      res = await EmailService.sendAdminTestEmail(to);
    } else if (templateType === 'payment_success') {
      res = await EmailService.sendPaymentSuccessEmail({
        to,
        paymentId: 'pay_test_700',
        propertyTitle: 'Banesë në Prishtinë',
        amount: '0.00',
        purpose: 'new_listing',
      });
    } else if (templateType === 'expiring_3d') {
      res = await EmailService.sendExpiringWarningEmail({
        to,
        propertyId: 'prop-ks-101',
        propertyTitle: 'Banesë në Bregu i Diellit',
        expiresAt: '12/11/2026',
        isUrgent: false,
      });
    } else {
      res = await EmailService.sendWelcomeEmail(to, 'Përdorues i Nderuar');
    }

    return NextResponse.json({ success: true, result: res });
  } catch (err: unknown) {
    const msg = sanitizeErrorMessage(err instanceof Error ? err.message : 'Gabim në server') || 'Gabim në server';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
