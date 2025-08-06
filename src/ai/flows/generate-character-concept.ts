'use server';

/**
 * @fileOverview Character concept generation flow.
 *
 * - generateCharacterConcept - A function that generates character concepts and a visual portrait.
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
  characterPortrait: z.string().optional().describe("A data URI of a portrait of the character. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type GenerateCharacterConceptOutput = z.infer<typeof GenerateCharacterConceptOutputSchema>;

export async function generateCharacterConcept(input: GenerateCharacterConceptInput): Promise<GenerateCharacterConceptOutput> {
  const [conceptResult, imageResult] = await Promise.all([
    generateCharacterConceptFlow(input),
    generateCharacterImageFlow(input)
  ]);

  return {
    characterConcept: conceptResult.characterConcept,
    characterPortrait: imageResult.characterPortrait
  }
}

const textPrompt = ai.definePrompt({
  name: 'generateCharacterConceptPrompt',
  input: {schema: GenerateCharacterConceptInputSchema},
  output: {schema: z.object({ characterConcept: z.string().describe('A creative character concept.') })},
  prompt: `You are a creative character concept generator for various genres.

  Generate a character concept based on the given genre and description.

  Genre: {{{genre}}}
  Description: {{{description}}}
  Concept:`,
});

const imagePrompt = ai.definePrompt({
  name: 'generateCharacterImagePrompt',
  input: {schema: GenerateCharacterConceptInputSchema},
  prompt: `Generate a photorealistic portrait of a character based on the following details. The portrait should be dramatic and cinematic.

  Genre: {{{genre}}}
  Description: {{{description}}}`,
});

const generateCharacterConceptFlow = ai.defineFlow(
  {
    name: 'generateCharacterConceptFlow',
    inputSchema: GenerateCharacterConceptInputSchema,
    outputSchema: z.object({ characterConcept: z.string() }),
  },
  async (input) => {
    const {output} = await textPrompt(input);
    return output!;
  }
);

const generateCharacterImageFlow = ai.defineFlow(
  {
    name: 'generateCharacterImageFlow',
    inputSchema: GenerateCharacterConceptInputSchema,
    outputSchema: z.object({ characterPortrait: z.string().optional() }),
  },
  async (input) => {
    try {
      const {media} = await ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: (await imagePrompt.render({input})).prompt,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      });
      return { characterPortrait: media.url };
    } catch (e) {
      console.error("Image generation failed", e);
      // Return successfully without an image if generation fails
      return { characterPortrait: undefined };
    }
  }
);
