/**
 * PronaX AI — API e Statusit të Plotë të Sistemit AI
 * GET /api/ai/admin/status
 * Kthehet vetëm për administratorë të autentifikuar.
 */

import { NextRequest, NextResponse } from 'next/server';
import { aiStore } from '@/lib/ai/store';
import { requireAdmin } from '@/lib/auth/guards';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const emergencySwitch = aiStore.getEmergencySwitch();
    const agents = aiStore.getAllAgentSettings();
    const actionLogs = aiStore.getActionLogs(100);
    const moderationFlags = aiStore.getModerationFlags();

    // Statistika të shpejta
    const totalRequestsToday = actionLogs.filter(log => {
      try {
        const logDate = new Date(log.createdAt).toDateString();
        return logDate === new Date().toDateString();
      } catch { return false; }
    }).length;

    const pendingFlagsCount = moderationFlags.filter(f => !f.adminReviewed).length;
    const highRiskFlagsCount = moderationFlags.filter(
      f => f.riskLevel === 'high' || f.riskLevel === 'critical'
    ).length;

    const enabledAgentsCount = agents.filter(a => a.isEnabled).length;
    const disabledAgentsCount = agents.filter(a => !a.isEnabled).length;

    // Statistika për agentin sipas tipit
    const agentRequestCounts: Record<string, number> = {};
    for (const log of actionLogs) {
      const key = String(log.agentId || 'unknown');
      agentRequestCounts[key] = (agentRequestCounts[key] || 0) + 1;
    }

    // Raste gabimesh (success = false)
    const errorCount = actionLogs.filter(log => !log.success).length;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      system: {
        emergencySwitch,
        enabledAgentsCount,
        disabledAgentsCount,
        totalAgents: agents.length,
        aiProvider: process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY
          ? 'Claude API (i Lidhur)'
          : 'Fallback Autonom (pa çelës API)',
      },
      stats: {
        totalRequestsToday,
        pendingFlagsCount,
        highRiskFlagsCount,
        errorCount,
        agentRequestCounts,
      },
      agents,
      moderationFlags: moderationFlags.slice(0, 50),
      recentLogs: actionLogs.slice(0, 50),
    });  } catch (err) {
    console.error('[AI Status API] Gabim:', err);
    return NextResponse.json(
      { error: 'Gabim i brendshëm i serverit.' },
      { status: 500 }
    );
  }
}
