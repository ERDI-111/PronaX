import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { EmailService } from '@/lib/email/service';

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as {
      toEmail: string;
      toName: string;
      replyText: string;
      propertyTitle?: string;
    };

    const { toEmail, toName, replyText, propertyTitle } = body;

    if (!toEmail || !replyText?.trim()) {
      return NextResponse.json(
        { error: 'Mungon email ose teksti i përgjigjes.' },
        { status: 400 }
      );
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      return NextResponse.json(
        { error: 'Email adresa e pavlefshme.' },
        { status: 400 }
      );
    }

    // Send reply email to the buyer/user
    const result = await EmailService.sendNewMessageEmail({
      to: toEmail,
      propertyTitle: propertyTitle || 'PronaX',
      senderName: 'Ekipi PronaX',
      messagePreview: replyText.trim(),
    });

    return NextResponse.json({
      success: true,
      delivered: result.success,
      provider: result.provider,
      error: result.error,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi dërgimi i përgjigjes.' },
      { status: 500 }
    );
  }
}
