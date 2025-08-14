
import {NextRequest, NextResponse} from 'next/server';
import {processUserMessage} from '@/lib/orchestrator';
import {rateLimit, requireApiKey} from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    // Basic Auth and Rate Limiting
    // requireApiKey(req); 
    // rateLimit(req);

    const {sessionId, userText} = await req.json();

    if (!sessionId || !userText) {
      return NextResponse.json(
        {error: 'Missing sessionId or userText'},
        {status: 400}
      );
    }

    const response = await processUserMessage({ sessionId, userText });
    
    return NextResponse.json(response);

  } catch (e: any) {
    console.error('API Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An internal server error occurred';
    return NextResponse.json(
      {error: errorMessage },
      {status: 500}
    );
  }
}
