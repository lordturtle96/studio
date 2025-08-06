'use server';

/**
 * @fileOverview Character concept generation flow.
 *
 * - generateCharacterConcept - A function that generates character concepts.
 * - GenerateCharacterConceptInput - The input type for the generateCharacterConcept function.
 * - GenerateCharacterConceptOutput - The return type for the generateCharacterConcept function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateStream } from 'genkit/generate';

const GenerateCharacterConceptInputSchema = z.object({
  genre: z.string().describe('The genre of the character concept.'),
  description: z.string().optional().describe('A description or additional details for the character concept.'),
});
export type GenerateCharacterConceptInput = z.infer<typeof GenerateCharacterConceptInputSchema>;

export type GenerateCharacterConceptOutput = string;

export async function generateCharacterConcept(input: GenerateCharacterConceptInput, onChunk: (chunk: string) => void): Promise<GenerateCharacterConceptOutput> {
  const stream = await generateCharacterConceptFlow({
    input,
    stream: true,
    onChunk: (chunk) => onChunk(chunk.characterConcept),
  });
  return stream.output();
}

const prompt = ai.definePrompt({
  name: 'generateCharacterConceptPrompt',
  input: {schema: GenerateCharacterConceptInputSchema},
  output: {schema: z.object({ characterConcept: z.string().describe('A creative character concept.') })},
  prompt: `You are a creative character concept generator for various genres.

  Generate a character concept based on the given genre and description.

  Genre: {{{genre}}}
  Description: {{{description}}}
  Concept:`,
});

const generateCharacterConceptFlow = ai.defineFlow(
  {
    name: 'generateCharacterConceptFlow',
    inputSchema: GenerateCharacterConceptInputSchema,
    outputSchema: z.object({ characterConcept: z.string() }),
    stream: true,
  },
  async (input, streamingCallback) => {
    const {stream} = ai.generateStream({
        prompt: (await prompt.render({input})).prompt,
        output: {
          schema: z.object({ characterConcept: z.string() })
        }
      });
    
    let result = { characterConcept: '' };
    for await (const chunk of stream) {
      if (chunk.characterConcept) {
        result.characterConcept += chunk.characterConcept;
        streamingCallback(chunk);
      }
    }
    return result;
  }
);
