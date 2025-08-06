'use server';
/**
 * @fileOverview An LLM Alignment Tool to refine the AI's output.
 *
 * - alignLlmOutput - A function that handles the alignment of LLM output based on user preferences.
 * - AlignLlmOutputInput - The input type for the alignLlmOutput function.
 * - AlignLlmOutputOutput - The return type for the alignLlmOutput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateStream } from 'genkit/generate';

const AlignLlmOutputInputSchema = z.object({
  initialOutput: z.string().describe('The initial output from the LLM.'),
  feedback: z.string().describe('User feedback on the initial output.'),
  guidance: z.string().optional().describe('Additional guidance or preferences for the LLM.'),
});
export type AlignLlmOutputInput = z.infer<typeof AlignLlmOutputInputSchema>;

export type AlignLlmOutputOutput = string;

export async function alignLlmOutput(input: AlignLlmOutputInput, onChunk: (chunk: string) => void) {
  const stream = await alignLlmOutputFlow({
    input,
    stream: true,
    onChunk: (chunk) => onChunk(chunk.refinedOutput)
  });
  return stream.output();
}

const prompt = ai.definePrompt({
  name: 'alignLlmOutputPrompt',
  input: {schema: AlignLlmOutputInputSchema},
  output: {schema: z.object({ refinedOutput: z.string().describe('The refined output from the LLM based on user feedback and guidance.') })},
  prompt: `You are an AI alignment tool. You will refine the initial LLM output based on user feedback and guidance to better align with the user's vision and preferences.\n\nInitial Output: {{{initialOutput}}}\n\nFeedback: {{{feedback}}}\n\nGuidance: {{{guidance}}}\n\nRefined Output:`,
});

const alignLlmOutputFlow = ai.defineFlow(
  {
    name: 'alignLlmOutputFlow',
    inputSchema: AlignLlmOutputInputSchema,
    outputSchema: z.object({ refinedOutput: z.string() }),
    stream: true,
  },
  async (input, streamingCallback) => {
    const {stream} = ai.generateStream({
        prompt: (await prompt.render({input})).prompt,
        output: {
          schema: z.object({ refinedOutput: z.string() })
        }
      });
    
    let result = { refinedOutput: '' };
    for await (const chunk of stream) {
      if(chunk.refinedOutput) {
        result.refinedOutput += chunk.refinedOutput;
        streamingCallback(chunk);
      }
    }
    return result;
  }
);
