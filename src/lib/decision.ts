import type { Phase } from "./types";

export function choosePersona(phase: Phase) {
  return phase === "design" ? "hypatia" : phase === "manufacturing" ? "hectae" : "hella";
}

export function nextPhase(current: Phase, userText: string, assistantDraft: string): Phase {
  const t = `${userText} ${assistantDraft}`.toLowerCase();
  if (current === "design") {
    const specy = /(bill of materials|bom|dimensions|materials|cad|spec(ification)?)/.test(t);
    if (specy) return "manufacturing";
  }
  if (current === "manufacturing") {
    const ready = /(dfm ok|ready for production|pilot run ok|tolerance met|qc plan ready|po issued)/.test(t);
    if (ready) return "scaling";
  }
  return current;
}
