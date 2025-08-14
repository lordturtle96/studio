import { NextRequest } from 'next/server';

const WINDOW_MS = 15_000;
const MAX_REQ = 12;
const buckets = new Map<string, { count: number; ts: number }>();

export function requireApiKey(req: NextRequest) {
  const key = req.headers.get('authorization')?.replace('Bearer ', '')
    || req.nextUrl.searchParams.get('key')
    || '';
  if (process.env.NEXUS_API_KEY && key !== process.env.NEXUS_API_KEY) {
    throw new Error('Unauthorized');
  }
}

export function rateLimit(req: NextRequest) {
  const ip = req.ip || 'anon';
  const now = Date.now();
  const b = buckets.get(ip) ?? { count: 0, ts: now };
  if (now - b.ts > WINDOW_MS) { b.count = 0; b.ts = now; }
  b.count += 1; buckets.set(ip, b);
  if (b.count > MAX_REQ) throw new Error('Rate limit');
}
