import { Firestore } from '@google-cloud/firestore';
import { Message, ProjectContext, Store } from '@/lib/types';

export class FirestoreStore implements Store {
  private db: Firestore;
  constructor() {
    this.db = new Firestore({ projectId: process.env.GOOGLE_PROJECT_ID });
  }
  private s(sessionId: string) { return this.db.collection('sessions').doc(sessionId); }
  async getSession(sessionId: string) {
    const snap = await this.s(sessionId).get();
    return (snap.exists ? (snap.data() as ProjectContext) : null);
  }
  async upsertSession(ctx: ProjectContext) {
    await this.s(ctx.sessionId).set(ctx, { merge: true });
  }
  async appendMessage(sessionId: string, message: Message) {
    await this.s(sessionId).collection('messages').doc(message.id).set(message);
  }
  async getMessages(sessionId: string, limit = 50) {
    const qs = await this.s(sessionId).collection('messages')
      .orderBy('createdAt', 'asc').limitToLast(limit).get();
    return qs.docs.map(d => d.data() as Message);
  }
}
