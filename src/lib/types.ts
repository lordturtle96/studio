export type Persona = "hypatia" | "hectae" | "hella";
export type Phase = "design" | "manufacturing" | "scaling";
export type Provider = "openai" | "gemini" | "perplexity";

export type SessionState = {
  sessionId: string;
  userId: string;
  phase: Phase;
  calmMode: boolean;
  upsellsPaused: boolean;
  prefs?: { plainLanguage?: boolean };
  variant?: string; // active prompt variant
};

export type ChatMessage = { role: "user" | "assistant" | "system"; content: string; ts?: number };

export type OrchestratorOutput = {
  reply: string;
  phase: Phase;
  calmMode: boolean;
  variant?: string;
  telemetryToken?: string;
};
