
'use server';

import {NextRequest, NextResponse} from 'next/server';
import {generateResponse} from '@/ai/flows/generate-response';
import {rateLimit, requireApiKey} from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    // Basic Auth and Rate Limiting
    // requireApiKey(req);
    // rateLimit(req);

    const {messages, customInstructions} = await req.json();

    if (!messages) {
      return NextResponse.json(
        {error: 'Missing messages'},
        {status: 400}
      );
    }
    
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== 'user') {
        return NextResponse.json(
            {error: 'Last message must be from the user'},
            {status: 400}
        );
    }

    const readableStream = new ReadableStream({
      async start(controller) {
        await generateResponse(
            { 
              prompt: lastMessage.content,
              customInstructions: customInstructions
            },
            (chunk) => {
              controller.enqueue(chunk);
            }
        );
        controller.close();
      },
    });

    return new Response(readableStream, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
        }
    });

  } catch (e: any) {
    console.error('API Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An internal server error occurred';
    return NextResponse.json(
      {error: errorMessage },
      {status: 500}
    );
  }
}
