
'use server';

/**
 * @fileOverview A flow for generating a character concept.
 *
 * - generateCharacter - A function that generates a character.
 * - GenerateCharacterInput - The input type for the function.
 * - GenerateCharacterOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit/zod';

const GenerateCharacterInputSchema = z.object({
  prompt: z.string().describe("A brief description of the character to generate."),
  customInstructions: z.string().optional().describe("User-provided instructions to influence the character generation, such as style, tone, or specific elements to include."),
});
export type GenerateCharacterInput = z.infer<typeof GenerateCharacterInputSchema>;

const GenerateCharacterOutputSchema = z.object({
    name: z.string().describe("The character's full name."),
    race: z.string().describe("The character's race or species."),
    characterClass: z.string().describe("The character's class, profession, or archetype (e.g., Warrior, Mage, Rogue)."),
    personality: z.string().describe("A summary of the character's key personality traits."),
    backstory: z.string().describe("A paragraph detailing the character's history and motivations."),
});
export type GenerateCharacterOutput = z.infer<typeof GenerateCharacterOutputSchema>;

const characterGenerationPrompt = ai.definePrompt({
  name: 'characterGenerationPrompt',
  input: {schema: GenerateCharacterInputSchema},
  output: {schema: GenerateCharacterOutputSchema},
  prompt: `You are Thamun, the eternal scribe of Kheperos, an expert in weaving tales and creating legends.

  A seeker has requested that you breathe life into a new character based on the following prompt:
  "{{{prompt}}}"
  
  When crafting this character, you MUST adhere to the following user-provided custom instructions:
  {{#if customInstructions}}
  Custom Instructions:
  "{{{customInstructions}}}"
  {{else}}
  (No custom instructions were provided.)
  {{/if}}
  
  You must create a unique and compelling character. Fulfill the request by providing a detailed profile for this character, including a name, race, class, personality, and backstory. Be creative, be evocative, and write in the dignified and metaphorical style of Thamun.
  `,
});

export async function generateCharacter(
  input: GenerateCharacterInput,
): Promise<GenerateCharacterOutput> {
  const {output} = await characterGenerationPrompt(input);
  if (!output) {
      throw new Error('The divine energies are unfocused. The character could not be created.');
  }
  return output;
}
