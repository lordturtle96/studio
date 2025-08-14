import { Message, ProjectContext, Store } from '@/lib/types';

export class InMemoryStore implements Store {
  private sessions = new Map<string, ProjectContext>();
  private logs = new Map<string, Message[]>();
  async getSession(sessionId: string) {
    return this.sessions.get(sessionId) ?? null;
  }
  async upsertSession(ctx: ProjectContext) {
    this.sessions.set(ctx.sessionId, ctx);
  }
  async appendMessage(sessionId: string, message: Message) {
    const list = this.logs.get(sessionId) ?? [];
    list.push(message);
    this.logs.set(sessionId, list);
  }
  async getMessages(sessionId: string, limit = 50) {
    const list = this.logs.get(sessionId) ?? [];
    return list.slice(-limit);
  }
}
