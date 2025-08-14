import { LLMClient, LLMRequest, LLMResponse } from '@/lib/types';

export class PerplexityClient implements LLMClient {
  constructor(public id: 'hella') {}
  async generate(req: LLMRequest): Promise<LLMResponse> {
    const base = process.env.PPLX_BASE_URL || 'https://api.perplexity.ai';
    const model = process.env.PPLX_MODEL || 'pplx-70b-online';
    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.PPLX_API_KEY}`
      },
      body: JSON.stringify({
        model,
        temperature: req.temperature ?? 0.3,
        max_tokens: req.maxTokens ?? 800,
        messages: [ { role: 'system', content: req.system }, ...req.messages ]
      })
    });
    if (!resp.ok) throw new Error(`PPLX ${resp.status}`);
    const json = await resp.json();
    const text = json.choices?.[0]?.message?.content || '';
    return { text };
  }
}
