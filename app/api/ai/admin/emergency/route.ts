/**
 * PronaX AI — Emergency Kill Switch API
 * GET  /api/ai/admin/emergency  → Lexo statusin aktual
 * POST /api/ai/admin/emergency  → Ndrysho statusin (admin-only)
 *
 * SIGURIA: POST kërkon autentifikim admin. GET është publik (lexim).
 */

import { NextRequest, NextResponse } from 'next/server';
import { aiStore } from '@/lib/ai';
import { requireAdmin } from '@/lib/auth/guards';
import { ActivityLogger } from '@/lib/logs/store';

// GET — publik (shfaq statusin pa të dhëna sensitive)
export async function GET() {
  try {
    const status = aiStore.getEmergencySwitch();
    return NextResponse.json({
      success: true,
      emergencySwitch: {
        allAgentsDisabled: status.allAgentsDisabled,
        disabledAt: status.disabledAt,
        // Arsyeja nuk kthehet në GET publik
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Gabim i panjohur';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

// POST — vetëm admin (ndryshon statusin)
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as { disabled?: boolean; reason?: string };
    const { disabled, reason } = body;

    if (typeof disabled !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Parametri "disabled" duhet të jetë boolean (true/false).' },
        { status: 400 }
      );
    }

    if (disabled && (!reason || !reason.trim())) {
      return NextResponse.json(
        { success: false, error: 'Arsyeja e çaktivizimit është e detyrueshme.' },
        { status: 400 }
      );
    }

    aiStore.setEmergencySwitch(
      disabled,
      reason?.trim() || (disabled
        ? 'Çaktivizuar manualisht nga Paneli i Administratorit'
        : 'Rinisjeje nga administratori')
    );

    const updated = aiStore.getEmergencySwitch();

    console.log(
      `[PronaX AI Admin] Çelësi i emergjencës: allAgentsDisabled=${disabled}, arsye="${reason}"`
    );

    await ActivityLogger.log({
      event_type: 'ai_emergency_toggle',
      category: 'system',
      actor_email: auth.user.email,
      actor_name: auth.user.name || 'Admin',
      actor_role: 'admin',
      description: `Admin (${auth.user.email}) ${disabled ? 'ÇAKTIVIZOI' : 'RIAKTIVIZOI'} sistemin PronaX AI`,
      status: disabled ? 'warning' : 'success',
      req,
    });

    return NextResponse.json({
      success: true,
      message: disabled
        ? 'Të gjithë agjentët AI u çaktivizuan me sukses për gjithë platformën.'
        : 'Sistemi AI u riaktivizua me sukses.',
      emergencySwitch: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Gabim i panjohur';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
