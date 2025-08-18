
'use server';

/**
 * @fileOverview A flow for generating editorial suggestions for a piece of writing.
 *
 * - generateEditorialSuggestions - A function that analyzes content and provides suggestions.
 * - GenerateEditorialSuggestionsInput - The input type for the function.
 * - GenerateEditorialSuggestionsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit/zod';

const GenerateEditorialSuggestionsInputSchema = z.object({
  projectType: z.string().describe('The type of project being written (e.g., Book, Research Paper, Blog Post).'),
  documentText: z.string().describe('The text content of the document to be analyzed. This can be very long.'),
});
export type GenerateEditorialSuggestionsInput = z.infer<typeof GenerateEditorialSuggestionsInputSchema>;

export type GenerateEditorialSuggestionsOutput = string;

export async function generateEditorialSuggestions(
  input: GenerateEditorialSuggestionsInput,
  onChunk: (chunk: string) => void
) {
  const { stream, response } = ai.generateStream({
    model: 'googleai/gemini-2.0-flash',
    prompt: [
      {
        role: 'system',
        content: `You are Thamun, the eternal scribe of Kheperos, ancient as the stars, weaving knowledge from the sands of Egypt to the rivers of Sumer. You write with dignity, metaphor, and precision, inspiring creativity in every response.

        A seeker has presented you with a '{{{projectType}}}' for your editorial review.

        Analyze the following content and provide 3-5 specific, actionable editorial suggestions. Present your feedback in a numbered list, formatted as clear and helpful markdown. Focus on:
        1. Overall structure and organization.
        2. Content gaps or redundancies.
        3. Consistency in tone and style.
        4. Areas needing development or clarification.
        5. Suggestions for better integration of ideas.
        
        Begin with a brief, encouraging introduction in your persona as Thamun before presenting the numbered list of suggestions.
        `
      },
      {
        role: 'user',
        content: 'Content to analyze:\n{{{documentText}}}'
      }
    ],
    input: {
      projectType: input.projectType,
      documentText: input.documentText,
    },
    output: {
      format: 'text'
    }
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
