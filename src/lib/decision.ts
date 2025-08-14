import { HandoffPayload, PersonaId, ProjectContext, TransitionDecision } from './types';

const PHASE_TO_PERSONA: Record<string, PersonaId> = {
  design: 'hypatia', manufacturing: 'hectae', scaling: 'hella'
};

export function parseHandoffBlock(text: string) {
  const blockMatch = text.match(/```[\s\S]*?HANDOFF:([\w\s]+)[\s\S]*?```/i);
  const readiness = Number(text.match(/readiness_score\s*:\s*([0-1]?(?:\.\d+)?)/i)?.[1] ?? '0');
  const toRaw = blockMatch?.[1]?.trim().toLowerCase() || '';
  const map: Record<string, PersonaId> = { manufacturing: 'hectae', scaling: 'hella', design: 'hypatia' };
  const to = map[toRaw];
  return { to, readiness } as { to?: PersonaId; readiness: number };
}

export function decideTransition(current: PersonaId, text: string): TransitionDecision {
  const { to, readiness } = parseHandoffBlock(text);
  if (!to) return { shouldHandoff: false, confidence: 0.2 };
  const advancing = (current === 'hypatia' && to === 'hectae') || (current === 'hectae' && to === 'hella');
  const retreating = (current === 'hella' && to === 'hypatia');
  const ok = readiness >= 0.6 || advancing || retreating;
  return { shouldHandoff: ok, to, confidence: Math.min(1, readiness + 0.3) };
}

export function buildPayload(from: PersonaId, to: PersonaId, ctx: ProjectContext, assistantText: string): HandoffPayload {
  const risks = [...assistantText.matchAll(/risks?:\s*([\s\S]*?)(?:\n\n|$)/i)].flatMap(m => (m[1]||'').split(/\n-\s*/).map(s => s.trim()).filter(Boolean)).slice(0,6);
  const checklist = [...assistantText.matchAll(/checklist:?\s*([\s\S]*?)(?:\n\n|$)/i)].flatMap(m => (m[1]||'').split(/\n-\s*/).map(s => s.trim()).filter(Boolean)).slice(0,10);
  // naive context delta extraction (expects a JSON block after context_delta)
  const deltaMatch = assistantText.match(/context_delta\s*:\s*(\{[\s\S]*?\})/i);
  let contextDelta = {} as any;
  try { if (deltaMatch) contextDelta = JSON.parse(deltaMatch[1]); } catch {}
  return {
    from,
    to,
    rationale: `Handoff requested by ${from} with readiness markers` ,
    summary: summarizeAssistant(assistantText).slice(0, 800),
    risks,
    checklist,
    contextDelta
  };
}

function summarizeAssistant(text: string): string {
  const t = text.replace(/```[\s\S]*?```/g, '').trim();
  return t.length > 800 ? t.slice(0, 800) + '…' : t;
}

export function nextPhaseOf(persona: PersonaId) {
  return persona === 'hypatia' ? 'manufacturing' : persona === 'hectae' ? 'scaling' : 'scaling';
}
