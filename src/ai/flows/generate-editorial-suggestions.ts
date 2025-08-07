'use server';

/**
 * @fileOverview A flow for generating editorial suggestions for a piece of writing.
 *
 * - generateEditorialSuggestions - A function that analyzes content and provides suggestions.
 * - GenerateEditorialSuggestionsInput - The input type for the function.
 * - GenerateEditorialSuggestionsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateStream } from 'genkit/generate';

const GenerateEditorialSuggestionsInputSchema = z.object({
  projectType: z.string().describe('The type of project being written (e.g., Book, Research Paper, Blog Post).'),
  documentText: z.string().describe('The text content of the document to be analyzed.'),
});
export type GenerateEditorialSuggestionsInput = z.infer<typeof GenerateEditorialSuggestionsInputSchema>;

export type GenerateEditorialSuggestionsOutput = string;

export async function generateEditorialSuggestions(
  input: GenerateEditorialSuggestionsInput,
  onChunk: (chunk: string) => void
) {
  const stream = await editorialSuggestionsFlow({
    input,
    stream: true,
    onChunk: (chunk) => onChunk(chunk)
  });
  return stream.output();
}

const prompt = ai.definePrompt({
  name: 'editorialSuggestionsPrompt',
  input: {schema: GenerateEditorialSuggestionsInputSchema},
  output: {schema: z.string().describe('A markdown-formatted string with 3-5 specific, actionable editorial suggestions in a clear, numbered format.')},
  prompt: `You are a professional editor analyzing a document.

  The project type is: {{{projectType}}}

  Analyze the following content and provide 3-5 specific, actionable editorial suggestions. Focus on:
  1. Overall structure and organization.
  2. Content gaps or redundancies.
  3. Consistency in tone and style.
  4. Areas needing development or clarification.
  5. Suggestions for better integration of ideas.
  
  Content to analyze:
  {{{documentText}}}
  
  Return only the suggestions in a numbered list.
  `,
});


const editorialSuggestionsFlow = ai.defineFlow(
  {
    name: 'editorialSuggestionsFlow',
    inputSchema: GenerateEditorialSuggestionsInputSchema,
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

    let result = "";
    for await (const chunk of stream) {
      result += chunk;
      streamingCallback(chunk);
    }
    return result;
  }
);
