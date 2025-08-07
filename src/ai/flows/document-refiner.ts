'use server';

/**
 * @fileOverview A flow for refining documents.
 *
 * - refineDocument - A function that refines a document based on instructions.
 * - DocumentRefinerInput - The input type for the refineDocument function.
 * - DocumentRefinerOutput - The return type for the refineDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateStream } from 'genkit/generate';

const DocumentRefinerInputSchema = z.object({
  document: z.string().describe('The document to be refined.'),
  instructions: z.string().describe('The instructions for refining the document.'),
});
export type DocumentRefinerInput = z.infer<typeof DocumentRefinerInputSchema>;

export type DocumentRefinerOutput = string;

export async function refineDocument(input: DocumentRefinerInput, onChunk: (chunk: string) => void) {
  const stream = await documentRefinerFlow({
    input,
    stream: true,
    onChunk: (chunk) => onChunk(chunk)
  });
  return stream.output();
}

const prompt = ai.definePrompt({
  name: 'documentRefinerPrompt',
  input: {schema: DocumentRefinerInputSchema},
  output: {schema: z.string().describe('The refined document.')},
  prompt: `You are a document editor. Refine the following document based on the provided instructions.

  Document:
  {{{document}}}
  
  Instructions:
  {{{instructions}}}
  
  Return only the refined document.`,
});

const documentRefinerFlow = ai.defineFlow(
  {
    name: 'documentRefinerFlow',
    inputSchema: DocumentRefinerInputSchema,
    outputSchema: z.string(),
    stream: true,
  },
  async (input, streamingCallback) => {
    const {stream} = ai.generateStream({
      prompt: (await prompt.render({input})).prompt,
      output: {
        schema: z.string()
      }
    });

    let result = '';
    for await (const chunk of stream) {
      result += chunk;
      streamingCallback(chunk);
    }
    return result;
  }
);
