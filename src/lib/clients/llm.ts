import { LLMClient, LLMRequest, LLMResponse, PersonaId } from '@/lib/types';

export class StaticErrorClient implements LLMClient {
  constructor(public id: PersonaId, private err: string) {}
  async generate(_: LLMRequest): Promise<LLMResponse> { throw new Error(this.err); }
}
