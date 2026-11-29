/**
 * PronaX AI — AGENT 1: Customer Support Agent
 * Analizon pyetjen e përdoruesit, kërkon prona reale në databazë dhe kthen
 * përgjigje të plota në shqip/anglisht për çdo funksion të faqes.
 */

import { AIMessage } from '../types';
import { SYSTEM_PROMPTS } from '../prompts/system-prompts';
import { ClaudeClient, getClaudeClient } from '../client';
import {
  analyzeUserQuestion,
  buildLiveContextSummary,
  normalizeAiText,
} from '../knowledge/pronax-knowledge';

export class CustomerSupportAgent {
  static readonly agentId = 'customer_support';

  static async process(
    messages: AIMessage[],
    language: 'sq' | 'en' = 'sq',
    context?: Record<string, unknown>
  ): Promise<{ content: string; escalated: boolean; escalationReason?: string }> {
    const lastMsg = messages[messages.length - 1]?.content || '';
    const norm = normalizeAiText(lastMsg);

    // Kontroll për eskalim te administratori
    let escalated = false;
    let escalationReason: string | undefined;

    if (
      norm.includes('mashtrim') ||
      norm.includes('vodhen') ||
      norm.includes('polici') ||
      norm.includes('avokat') ||
      norm.includes('rimbursim') ||
      norm.includes('scam') ||
      norm.includes('refund') ||
      norm.includes('legal')
    ) {
      escalated = true;
      escalationReason = 'Përdoruesi kërkon ndërhyrje njerëzore për çështje ligjore/financiare/mashtrimi.';
    }

    // Nëse Claude API është i konfiguruar, pasuroje promptin me të dhëna reale nga databaza
    if (ClaudeClient.isConfigured()) {
      try {
        const liveContext = await buildLiveContextSummary(lastMsg);
        const client = getClaudeClient();
        const response = await client.complete({
          model: 'claude-sonnet-4-5',
          maxTokens: 1024,
          temperature: 0.4,
          systemPrompt: `${SYSTEM_PROMPTS.customer_support}${liveContext}`,
          messages: messages.map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: m.content,
          })),
        });

        return {
          content: response.content,
          escalated,
          escalationReason,
        };
      } catch (err) {
        console.warn('[CustomerSupportAgent] Claude API dështoi, përdorim analizuesin autonom:', err);
      }
    }

    // Analizuesi autonom i pyetjeve + kërkimi real në databazën e PronaX
    const content = await analyzeUserQuestion(messages, language, escalated);
    return { content, escalated, escalationReason };
  }
}
