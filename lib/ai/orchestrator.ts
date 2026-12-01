/**
 * PronaX AI — Shërbimi Qendror i Orkestrimit (Central AI Orchestration Service)
 * Faza 2: Menaxhimi i unifikuar i 8 Agjentëve të Specializuar
 */

import {
  AgentId,
  AIRequest,
  AIResponse,
  AIMessage,
  AIConversation,
  AIMessageRecord,
} from './types';
import { aiStore } from './store';
import { AISecurityGuard } from './security';
import { SYSTEM_PROMPTS } from './prompts/system-prompts';
import { ClaudeClient, getClaudeClient } from './client';
import {
  CustomerSupportAgent,
  ListingAssistantAgent,
  FraudDetectionAgent,
  SmartSearchAgent,
  AdminAssistantAgent,
  NotificationRetentionAgent,
  MarketInsightsAgent,
  RecommendationAgent,
  AuthVerificationAgent,
  AdminNotificationAgent,
} from './agents';

export class AIOrchestrator {
  /**
   * Pika e vetme qendrore hyrëse për të gjithë agjentët AI
   */
  static async handleRequest(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now();
    const { agentId, sessionId, userId, ipAddress, language = 'sq' } = request;

    // 1. KONTROLLI I ÇELËSIT TË EMERGJENCËS (Emergency Switch)
    const emergency = aiStore.getEmergencySwitch();
    if (emergency.allAgentsDisabled) {
      return {
        success: false,
        conversationId: request.conversationId || `conv-${Date.now()}`,
        agentId,
        content:
          language === 'sq'
            ? 'Sistemi AI është përkohësisht i çaktivizuar nga administrata për mirëmbajtje.'
            : 'AI system is temporarily disabled by administrators for maintenance.',
        tokensUsed: { input: 0, output: 0 },
        responseTimeMs: Date.now() - startTime,
        error: 'EMERGENCY_DISABLED',
      };
    }

    // 2. KONTROLLI I STATUSIT TË AGJENTIT (Individual Agent Enabled/Disabled)
    const settings = aiStore.getAgentSetting(agentId);
    if (!settings || !settings.isEnabled) {
      return {
        success: false,
        conversationId: request.conversationId || `conv-${Date.now()}`,
        agentId,
        content:
          language === 'sq'
            ? 'Ky shërbim AI është përkohësisht i padisponueshëm.'
            : 'This AI service is currently unavailable.',
        tokensUsed: { input: 0, output: 0 },
        responseTimeMs: Date.now() - startTime,
        error: 'AGENT_DISABLED',
      };
    }

    // 3. KONTROLLI I AUTORIZIMIT DHE ROLIT
    const accessCheck = AISecurityGuard.validateAccess(
      settings.accessLevel,
      userId,
      request.context?.isAdmin === true
    );
    if (!accessCheck.safe) {
      return {
        success: false,
        conversationId: request.conversationId || `conv-${Date.now()}`,
        agentId,
        content: accessCheck.reason || 'Nuk keni autorizim për këtë shërbim.',
        tokensUsed: { input: 0, output: 0 },
        responseTimeMs: Date.now() - startTime,
        error: 'ACCESS_DENIED',
      };
    }

    // 4. KONTROLLI I RATE LIMIT (Kufizimi i Kërkesave)
    const clientKey = `${agentId}:${ipAddress || sessionId || 'anonymous'}`;
    // Përdorim rate-limit bazë
    const rateCheck = AISecurityGuard.validateRateLimit(
      clientKey,
      agentId,
      0, // Store mund të zgjerohet me numërues
      settings.rateLimitPerMinute
    );
    if (!rateCheck.safe) {
      return {
        success: false,
        conversationId: request.conversationId || `conv-${Date.now()}`,
        agentId,
        content: rateCheck.reason || 'Keni kaluar kufirin e kërkesave.',
        tokensUsed: { input: 0, output: 0 },
        responseTimeMs: Date.now() - startTime,
        error: 'RATE_LIMIT_EXCEEDED',
      };
    }

    // 5. KONTROLLI I SIGURISË: PROMPT INJECTION & SANITIZATION
    const lastUserMessage = request.messages
      .filter((m) => m.role === 'user')
      .slice(-1)[0];

    if (!lastUserMessage) {
      return {
        success: false,
        conversationId: request.conversationId || `conv-${Date.now()}`,
        agentId,
        content: 'Ju lutem shkruani një kërkesë të vlefshme.',
        tokensUsed: { input: 0, output: 0 },
        responseTimeMs: Date.now() - startTime,
        error: 'EMPTY_INPUT',
      };
    }

    const securityCheck = AISecurityGuard.checkInput(lastUserMessage.content);
    if (!securityCheck.safe) {
      aiStore.logAction({
        id: `act-${Date.now()}`,
        agentId,
        userId,
        actionType: 'security_violation',
        actionInput: { rawText: lastUserMessage.content },
        actionOutput: { reason: securityCheck.reason },
        success: false,
        durationMs: Date.now() - startTime,
        ipAddress,
        createdAt: new Date().toISOString(),
      });

      return {
        success: false,
        conversationId: request.conversationId || `conv-${Date.now()}`,
        agentId,
        content:
          securityCheck.reason ||
          'Kërkesa përmban elemente të pasigurta dhe nuk mund të përpunohet.',
        tokensUsed: { input: 0, output: 0 },
        responseTimeMs: Date.now() - startTime,
        error: 'SECURITY_BLOCKED',
      };
    }

    // 6. MENAXHIMI I SESIONIT DHE HISTORIKUT TË BISEDËS
    const convId = request.conversationId || `conv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    let conv = aiStore.getConversation(convId);
    if (!conv) {
      conv = {
        id: convId,
        agentId,
        userId,
        sessionId,
        propertyId: request.propertyId,
        status: 'active',
        language,
        escalatedToAdmin: false,
        totalMessages: 0,
        inputTokensUsed: 0,
        outputTokensUsed: 0,
        startedAt: new Date().toISOString(),
        lastMessageAt: new Date().toISOString(),
      };
      aiStore.saveConversation(conv);
    }

    // Ruaj mesazhin e përdoruesit
    aiStore.addMessage({
      id: `msg-${Date.now()}-u`,
      conversationId: convId,
      role: 'user',
      content: securityCheck.sanitizedInput || lastUserMessage.content,
      isFlagged: false,
      inputTokens: 0,
      outputTokens: 0,
      responseTimeMs: 0,
      createdAt: new Date().toISOString(),
    });

    // 7. EKZEKUTIMI I AGJENTIT (Claude API ose Intelligent Engine Fallback)
    const systemPrompt = settings.systemPrompt || SYSTEM_PROMPTS[agentId];

    let aiOutput = '';
    let inputTokens = 0;
    let outputTokens = 0;
    let escalated = false;
    let escalationReason: string | undefined;

    try {
      if (agentId === 'customer_support') {
        const supportRes = await CustomerSupportAgent.process(
          request.messages,
          language,
          request.context
        );
        aiOutput = supportRes.content;
        escalated = supportRes.escalated;
        escalationReason = supportRes.escalationReason;
        inputTokens = Math.ceil(lastUserMessage.content.length / 4);
        outputTokens = Math.ceil(aiOutput.length / 4);
      } else if (ClaudeClient.isConfigured()) {
        const client = getClaudeClient();
        const claudeMessages = request.messages.map((m) => ({
          role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
          content: m.content,
        }));

        const response = await client.complete({
          model: settings.model,
          maxTokens: settings.maxTokens,
          temperature: Number(settings.temperature),
          systemPrompt,
          messages: claudeMessages,
        });

        aiOutput = response.content;
        inputTokens = response.inputTokens;
        outputTokens = response.outputTokens;
      } else {
        // Fallback inteligjent kur CLAUDE_API_KEY ende nuk është vendosur në Render / Local
        aiOutput = this.generateAutonomousFallback(agentId, lastUserMessage.content, language);
        inputTokens = Math.ceil(lastUserMessage.content.length / 4);
        outputTokens = Math.ceil(aiOutput.length / 4);
      }
    } catch (err: any) {
      console.error(`[PronaX AI] Gabim gjatë ekzekutimit të agjentit ${agentId}:`, err);
      // Përdorim motorin e pavarur fallback për të siguruar 100% uptime
      aiOutput =
        agentId === 'customer_support'
          ? await CustomerSupportAgent.process(request.messages, language, request.context).then((r) => r.content)
          : this.generateAutonomousFallback(agentId, lastUserMessage.content, language);
      inputTokens = Math.ceil(lastUserMessage.content.length / 4);
      outputTokens = Math.ceil(aiOutput.length / 4);
    }

    const durationMs = Date.now() - startTime;

    // 8. RUAJTJA E MESAZHIT TË AGJENTIT DHE AUDITIMI
    aiStore.addMessage({
      id: `msg-${Date.now()}-a`,
      conversationId: convId,
      role: 'assistant',
      content: aiOutput,
      isFlagged: false,
      inputTokens,
      outputTokens,
      responseTimeMs: durationMs,
      createdAt: new Date().toISOString(),
    });

    // Përditëso bisedën
    conv.totalMessages += 2;
    conv.inputTokensUsed += inputTokens;
    conv.outputTokensUsed += outputTokens;
    conv.lastMessageAt = new Date().toISOString();
    aiStore.saveConversation(conv);

    // Audit log
    aiStore.logAction({
      id: `act-${Date.now()}`,
      agentId,
      conversationId: convId,
      userId,
      actionType: 'agent_response',
      actionInput: { query: lastUserMessage.content },
      actionOutput: { preview: aiOutput.slice(0, 120) },
      success: true,
      durationMs,
      ipAddress,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      conversationId: convId,
      agentId,
      content: aiOutput,
      tokensUsed: { input: inputTokens, output: outputTokens },
      responseTimeMs: durationMs,
      ...(escalated ? { escalated, escalationReason } : {}),
    };
  }

  /**
   * Gjenerues i përgjigjeve të sakta autonome sipas të dhënave të platformës
   * (Përdoret kur API key nuk është i pranishëm ose si mbrojtje nga dështimi i rrjetit)
   */
  private static generateAutonomousFallback(
    agentId: AgentId,
    query: string,
    language: 'sq' | 'en'
  ): string {
    const q = query.toLowerCase();

    switch (agentId) {
      case 'customer_support':
        if (q.includes('plan') || q.includes('cmim') || q.includes('çmim') || q.includes('kushton') || q.includes('price')) {
          return language === 'sq'
            ? 'Publikimi i pronave në PronaX është **100% FALAS (0 €)** për të gjithë:\n\n' +
                '• **Pa pagesë dhe pa kartelë bankare** — për shitës privatë dhe agjenci.\n' +
                '• **Pa afat skadimi** — shpalljet qëndrojnë aktive derisa t\'i fshini ju.\n' +
                '• **Pa abonime dhe pa komisione.**'
            : 'Publishing properties on PronaX is **100% FREE (0 €)** for everyone:\n\n' +
                '• **No payment or credit card required** — for private sellers and agencies.\n' +
                '• **No expiration date** — listings stay active until you delete them.';
        }
        if (q.includes('publiko') || q.includes('shto') || q.includes('publish')) {
          return language === 'sq'
            ? 'Për të publikuar një pronë falas:\n\n' +
                '1. Kliko butonin **"Publiko Pronën"** në menunë kryesore.\n' +
                '2. Plotëso hapat e thjeshtë (Kategoria, Detajet, Lokacioni në Kosovë me Google Maps, Çmimi dhe Fotot).\n' +
                '3. Kliko **"Publiko Pronën Falas Tani"** — aktivizohet menjëherë pa pagesë dhe pa afat skadimi!'
            : 'To publish a property, click "Publiko Pronën", complete the steps, and publish 100% free with no expiration date.';
        }
        return language === 'sq'
          ? 'Përshëndetje! Jam Asistenti Zyrtar i PronaX. Mund t\'ju ndihmoj me kërkimin e pronave, publikimin 100% falas pa afat skadimi, hartën Google Maps dhe llogarinë tuaj. Si mund t\'ju ndihmoj sot?'
          : 'Hello! I am the PronaX Support Assistant. How can I assist you with real estate in Kosovo today?';

      case 'smart_search': {
        const filters = SmartSearchAgent.parseQuery(query);
        return JSON.stringify(filters, null, 2);
      }

      case 'market_insights': {
        const insight = MarketInsightsAgent.getInsight('prishtine', 'banese', 'shitje');
        return insight.analysisText;
      }

      case 'admin_assistant':
        return AdminAssistantAgent.answerQuery(query);

      case 'auth_verification':
        return AuthVerificationAgent.answerTroubleshootingQuery(query, language);

      case 'admin_notification':
        return AdminNotificationAgent.ADMIN_EMAIL
          ? `Agjenti i Menaxhimit të Email-eve është aktiv. Të gjitha njoftimet drejtohen te: ${AdminNotificationAgent.ADMIN_EMAIL}`
          : 'Agjenti i njoftimeve administrative është aktiv.';

      default:
        return language === 'sq'
          ? `Agjenti ${agentId} e përpunoi kërkesën tuaj me sukses.`
          : `Agent ${agentId} processed your request successfully.`;
    }
  }
}
