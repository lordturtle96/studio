import type { Provider } from "./types";

export type LLMRequest = { provider: Provider; model?: string; system?: string; user: string };
export async function callLLM(req: LLMRequest): Promise<string> {
  switch (req.provider) {
    case "openai":
      return callOpenAI(req);
    case "gemini":
      return callGemini(req);
    case "perplexity":
      return callPerplexity(req);
    default:
      throw new Error("Unknown provider");
  }
}

async function callOpenAI({ model = "gpt-4o-mini", system, user }: LLMRequest): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return "(OpenAI key missing) — Hypatia suggests: capture your product idea in 1–2 sentences.";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        system ? { role: "system", content: system } : undefined,
        { role: "user", content: user },
      ].filter(Boolean),
      temperature: 0.3,
    }),
  });
  const json = await res.json();
  return json?.choices?.[0]?.message?.content ?? "(no reply)";
}

async function callGemini({ model = "gemini-1.5-pro", system, user }: LLMRequest): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return "(Gemini key missing) — Hectae recommends listing materials + processes for one component.";
  const sys = system ? `${system}\n\n` : "";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${sys}${user}` }] }],
        generationConfig: { temperature: 0.2 },
      }),
    }
  );
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ?? "(no reply)";
}

async function callPerplexity({ model = "sonar", system, user }: LLMRequest): Promise<string> {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) return "(Perplexity key missing) — Hella proposes 3 channels: email, TikTok, and partner outreach.";
  const res = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        system ? { role: "system", content: system } : undefined,
        { role: "user", content: user },
      ].filter(Boolean),
      temperature: 0.3,
    }),
  });
  const json = await res.json();
  return json?.choices?.[0]?.message?.content ?? "(no reply)";
}
