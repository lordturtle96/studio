import type { SessionState } from "./types";

export type DistressLevel = "none" | "mild" | "moderate" | "high";

export function detectDistress(text: string): DistressLevel {
  const t = text.toLowerCase();
  if (/(suicid|self[- ]?harm|kill myself|end my life)/.test(t)) return "high";
  if (/(panic|overwhelmed|can't cope|cant cope|anxiety attack|breakdown)/.test(t)) return "moderate";
  if (/(stressed|anxious|confused|lost|burn( |-)out)/.test(t)) return "mild";
  return "none";
}

export function applyCalmModeIfNeeded(state: SessionState, level: DistressLevel): SessionState {
  if (level === "moderate" || level === "high") {
    return { ...state, calmMode: true, upsellsPaused: true };
  }
  return state;
}
