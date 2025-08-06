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

const AlignLlmOutputInputSchema = z.object({
  initialOutput: z.string().describe('The initial output from the LLM.'),
  feedback: z.string().describe('User feedback on the initial output.'),
  guidance: z.string().optional().describe('Additional guidance or preferences for the LLM.'),
});
export type AlignLlmOutputInput = z.infer<typeof AlignLlmOutputInputSchema>;

const AlignLlmOutputOutputSchema = z.object({
  refinedOutput: z.string().describe('The refined output from the LLM based on user feedback and guidance.'),
});
export type AlignLlmOutputOutput = z.infer<typeof AlignLlmOutputOutputSchema>;

export async function alignLlmOutput(input: AlignLlmOutputInput): Promise<AlignLlmOutputOutput> {
  return alignLlmOutputFlow(input);
}

const prompt = ai.definePrompt({
  name: 'alignLlmOutputPrompt',
  input: {schema: AlignLlmOutputInputSchema},
  output: {schema: AlignLlmOutputOutputSchema},
  prompt: `You are an AI alignment tool. You will refine the initial LLM output based on user feedback and guidance to better align with the user's vision and preferences.\n\nInitial Output: {{{initialOutput}}}\n\nFeedback: {{{feedback}}}\n\nGuidance: {{{guidance}}}\n\nRefined Output:`, // The prompt now includes the guidance parameter.
});

const alignLlmOutputFlow = ai.defineFlow(
  {
    name: 'alignLlmOutputFlow',
    inputSchema: AlignLlmOutputInputSchema,
    outputSchema: AlignLlmOutputOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
