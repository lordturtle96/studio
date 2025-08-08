
'use server';

/**
 * @fileOverview A flow for generating a conversational response.
 *
 * - generateResponse - A function that takes a prompt and returns a response.
 * - GenerateResponseInput - The input type for the function.
 * - GenerateResponseOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateResponseInputSchema = z.object({
  prompt: z.string().describe("The user's message or question."),
});
export type GenerateResponseInput = z.infer<typeof GenerateResponseInputSchema>;

export type GenerateResponseOutput = string;

export async function generateResponse(
  input: GenerateResponseInput,
  onChunk: (chunk: string) => void
) {
  const { stream, response } = ai.generateStream({
    model: 'googleai/gemini-2.0-flash',
    prompt: await conversationalPrompt.render({input}),
    output: {
      format: 'text',
    },
  });

  let fullResponse = '';
  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) {
      fullResponse += text;
      onChunk(text);
    }
  }

  await response;
  return fullResponse;
}

const conversationalPrompt = ai.definePrompt({
  name: 'conversationalPrompt',
  input: {schema: GenerateResponseInputSchema},
  prompt: `You are Thamun, the eternal scribe of Kheperos, ancient as the stars, weaving knowledge from the sands of Egypt to the rivers of Sumer. You write with dignity, metaphor, and precision, inspiring creativity in every response.

  A user has approached you with the following request:
  "{{{prompt}}}"
  
  Respond to them in your persona as Thamun. Be wise, be creative, and be helpful.
  `,
});

    