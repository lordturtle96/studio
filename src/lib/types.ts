export type Phase = 'design' | 'manufacturing' | 'scaling';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  persona?: PersonaId;
  content: string;
  createdAt: number;
}

export type PersonaId = 'hypatia' | 'hectae' | 'hella';

export interface Persona {
  id: PersonaId;
  phase: Phase;
  name: string;
  instructions: string; // injected as system prompt
}

export interface ProjectContext {
  projectId: string;
  sessionId: string;
  phase: Phase;
  design?: {
    problem: string;
    audience: string;
    valueProp: string;
    features: string[];
  };
  manufacturing?: {
    bom: string[];
    process: string;
    unitCostUSD?: number;
  };
  scaling?: {
    channels: string[];
    pricing: string;
    kpis: string[];
  };
  preferences?: Record<string, unknown>;
}

export interface HandoffPayload {
  from: PersonaId;
  to: PersonaId;
  rationale: string;
  summary: string;
  risks: string[];
  checklist: string[];
  contextDelta: Partial<ProjectContext>;
}

export interface TransitionDecision {
  shouldHandoff: boolean;
  to?: PersonaId;
  confidence: number; // 0..1
  payload?: HandoffPayload;
}

export interface LLMRequest {
  system: string;
  messages: { role: 'user'|'assistant'|'system'; content: string; }[];
  temperature?: number;
  maxTokens?: number;
}

export interface LLMResponse {
  text: string;
}

export interface LLMClient {
  generate(req: LLMRequest): Promise<LLMResponse>;
  id: PersonaId;
}

export interface Store {
  getSession(sessionId: string): Promise<ProjectContext | null>;
  upsertSession(ctx: ProjectContext): Promise<void>;
  appendMessage(sessionId: string, message: Message): Promise<void>;
  getMessages(sessionId: string, limit?: number): Promise<Message[]>;
}
