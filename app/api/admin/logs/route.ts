import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { ActivityLogger } from '@/lib/logs/store';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const category = req.nextUrl.searchParams.get('category') || 'all';
    const status = req.nextUrl.searchParams.get('status') || 'all';
    const q = (req.nextUrl.searchParams.get('q') || '').toLowerCase().trim();
    const limitParam = Number(req.nextUrl.searchParams.get('limit') || '250');
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 10), 500) : 250;

    const allLogs = await ActivityLogger.getLogs(limit);

    const filtered = allLogs.filter((log) => {
      if (category !== 'all' && log.category !== category) return false;
      if (status !== 'all' && log.status !== status) return false;
      if (q) {
        const hay = `${log.actor_email || ''} ${log.actor_name || ''} ${log.description} ${log.target_label || ''} ${log.target_id || ''} ${log.ip_address || ''} ${log.event_type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const stats = {
      total: allLogs.length,
      today: allLogs.filter((l) => l.created_at.startsWith(todayStr)).length,
      auth: allLogs.filter((l) => l.category === 'auth').length,
      properties: allLogs.filter((l) => l.category === 'property' || l.category === 'moderation').length,
      warningsOrErrors: allLogs.filter((l) => l.status === 'warning' || l.status === 'error').length,
    };

    return NextResponse.json({
      success: true,
      logs: filtered,
      stats,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ngarkimi i logsave.' },
      { status: 500 }
    );
  }
}
