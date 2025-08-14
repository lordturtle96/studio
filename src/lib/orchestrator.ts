
import { LRU } from '@/lib/utils/cache';
import { TOKEN_BUDGET } from '@/lib/utils/costs';
import { personas } from '@/lib/personas';
import { decideTransition, buildPayload, nextPhaseOf } from '@/lib/decision';
import { InMemoryStore } from '@/lib/storage/store';
import { FirestoreStore } from '@/lib/storage/firestore';
import { GeminiClient } from '@/lib/clients/gemini';
import { OpenAIClient } from '@/lib/clients/openai';
import { PerplexityClient } from '@/lib/clients/perplexity';
import { HandoffPayload, LLMClient, Message, PersonaId, Phase, ProjectContext, Store } from '@/lib/types';

const cache = new LRU<string, string>(64);

function pickStore(): Store {
  return process.env.GOOGLE_PROJECT_ID ? new FirestoreStore() : new InMemoryStore();
}

function clientFor(persona: PersonaId): LLMClient {
  if (persona === 'hypatia') return new OpenAIClient('hypatia');
  if (persona === 'hectae') return new GeminiClient('hectae');
  return new PerplexityClient('hella');
}

function personaForPhase(phase: Phase): PersonaId {
  return phase === 'design' ? 'hypatia' : phase === 'manufacturing' ? 'hectae' : 'hella';
}

export async function processUserMessage(params: {
  sessionId: string;
  userText: string;
}): Promise<{ assistantText: string; persona: PersonaId; phase: Phase; handoff?: HandoffPayload }>
{
  const store = pickStore();
  const now = Date.now();
  
  let session = await store.getSession(params.sessionId);
  if (!session) {
    session = {
      projectId: params.sessionId,
      sessionId: params.sessionId,
      phase: 'design' as Phase,
    };
    await store.upsertSession(session);
  }

  const personaId = personaForPhase(session.phase);
  const persona = personas[personaId];
  const messages = await store.getMessages(params.sessionId, 40);

  const userMsg: Message = { id: `m_${now}`, role: 'user', content: params.userText, createdAt: now };
  await store.appendMessage(params.sessionId, userMsg);

  const llm = clientFor(personaId);
  const key = JSON.stringify({ p: personaId, sys: persona.instructions, msgs: messages.slice(-6), u: params.userText });
  const cached = cache.get(key);
  let assistantText: string;

  if (cached) {
    assistantText = cached;
  } else {
    const res = await llm.generate({
      system: persona.instructions,
      maxTokens: TOKEN_BUDGET[session.phase],
      temperature: 0.4,
      messages: [
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: params.userText }
      ]
    });
    assistantText = res.text;
    cache.set(key, assistantText);
  }

  const aMsg: Message = { id: `a_${now}`, role: 'assistant', persona: personaId, content: assistantText, createdAt: now };
  await store.appendMessage(params.sessionId, aMsg);

  const decision = decideTransition(personaId, assistantText);
  let handoff: HandoffPayload | undefined;
  let finalPhase = session.phase;

  if (decision.shouldHandoff && decision.to && decision.confidence >= 0.5) {
    handoff = buildPayload(personaId, decision.to, session, assistantText);
    const nextPhase = nextPhaseOf(personaId);
    
    // Update session with new phase and context delta
    session.phase = nextPhase;
    Object.assign(session, handoff.contextDelta);
    await store.upsertSession(session);
    finalPhase = nextPhase;
  }
  
  return {
    assistantText,
    persona: personaId,
    phase: finalPhase,
    handoff,
  }
}
