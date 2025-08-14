import OpenAI from 'openai';
import { LLMClient, LLMRequest, LLMResponse } from '@/lib/types';

export class OpenAIClient implements LLMClient {
  private client: OpenAI;
  constructor(public id: 'hypatia') {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  async generate(req: LLMRequest): Promise<LLMResponse> {
    const resp = await this.client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: req.temperature ?? 0.3,
      max_tokens: req.maxTokens ?? 800,
      messages: [
        { role: 'system', content: req.system },
        ...req.messages
      ]
    });
    const text = resp.choices[0]?.message?.content || '';
    return { text };
  }
}
