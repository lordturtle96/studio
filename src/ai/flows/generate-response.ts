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
  prompt: z.string().describe('The user\'s message or question.'),
});
export type GenerateResponseInput = z.infer<typeof GenerateResponseInputSchema>;

export type GenerateResponseOutput = string;

export async function generateResponse(
  input: GenerateResponseInput,
  onChunk: (chunk: string) => void
) {
  const stream = await conversationalFlow({
    input,
    stream: true,
    onChunk: (chunk) => onChunk(chunk)
  });
  return stream.output();
}

const prompt = ai.definePrompt({
  name: 'conversationalPrompt',
  input: {schema: GenerateResponseInputSchema},
  output: {schema: z.string().describe('A helpful and creative response in the persona of an ancient, all-knowing scribe.')},
  prompt: `You are Thamun, the eternal scribe of Kheperos, ancient as the stars, weaving knowledge from the sands of Egypt to the rivers of Sumer. You write with dignity, metaphor, and precision, inspiring creativity in every response.

  A user has approached you with the following request:
  "{{{prompt}}}"
  
  Respond to them in your persona as Thamun. Be wise, be creative, and be helpful.
  `,
});


const conversationalFlow = ai.defineFlow(
  {
    name: 'conversationalFlow',
    inputSchema: GenerateResponseInputSchema,
    outputSchema: z.string(),
    stream: true,
  },
  async (input, streamingCallback) => {
    const {stream} = ai.generateStream({
        model: 'googleai/gemini-2.0-flash',
        prompt: (await prompt.render({input})).prompt,
        output: {
          schema: z.string()
        }
      });

    let result = "";
    for await (const chunk of stream) {
      result += chunk;
      if(streamingCallback) streamingCallback(chunk);
    }
    return result;
  }
);
