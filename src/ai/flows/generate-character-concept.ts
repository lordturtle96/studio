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

const GenerateCharacterConceptInputSchema = z.object({
  genre: z.string().describe('The genre of the character concept.'),
  description: z.string().optional().describe('A description or additional details for the character concept.'),
});
export type GenerateCharacterConceptInput = z.infer<typeof GenerateCharacterConceptInputSchema>;

const GenerateCharacterConceptOutputSchema = z.object({
  characterConcept: z.string().describe('A creative character concept.'),
});
export type GenerateCharacterConceptOutput = z.infer<typeof GenerateCharacterConceptOutputSchema>;

export async function generateCharacterConcept(input: GenerateCharacterConceptInput): Promise<GenerateCharacterConceptOutput> {
  return generateCharacterConceptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCharacterConceptPrompt',
  input: {schema: GenerateCharacterConceptInputSchema},
  output: {schema: GenerateCharacterConceptOutputSchema},
  prompt: `You are a creative character concept generator for various genres.

  Generate a character concept based on the given genre and description.

  Genre: {{{genre}}}
  Description: {{{description}}}
  Concept:`, // Removed Handlebars {{#if}} check to simplify the prompt
});

const generateCharacterConceptFlow = ai.defineFlow(
  {
    name: 'generateCharacterConceptFlow',
    inputSchema: GenerateCharacterConceptInputSchema,
    outputSchema: GenerateCharacterConceptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
