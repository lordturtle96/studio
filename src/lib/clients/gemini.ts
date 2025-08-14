import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMClient, LLMRequest, LLMResponse } from '@/lib/types';

export class GeminiClient implements LLMClient {
  private gen: any;
  constructor(public id: 'hectae') {
    const gem = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    this.gen = gem.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-pro' });
  }
  async generate(req: LLMRequest): Promise<LLMResponse> {
    const parts = [
      { text: req.system },
      ...req.messages.map(m => ({ text: `${m.role.toUpperCase()}: ${m.content}` }))
    ];
    const r = await this.gen.generateContent({ contents: [{ role: 'user', parts }] });
    const text = r.response.text();
    return { text };
  }
}
