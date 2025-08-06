// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview Generates world-building details such as cultures, factions, regions, and cities.
 *
 * - generateWorldBuildingDetails - A function that generates world-building details.
 * - GenerateWorldBuildingDetailsInput - The input type for the generateWorldBuildingDetails function.
 * - GenerateWorldBuildingDetailsOutput - The return type for the generateWorldBuildingDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWorldBuildingDetailsInputSchema = z.object({
  genre: z.string().describe('The genre of the world (e.g., fantasy, sci-fi, steampunk).'),
  theme: z.string().describe('The overall theme or tone of the world (e.g., dark, utopian, mysterious).'),
  details: z.string().describe('Specific aspects or elements to focus on in world-building (e.g., cultures, factions, regions, cities).'),
  existingWorldInfo: z.string().optional().describe('Any existing information about the world to build upon.'),
});
export type GenerateWorldBuildingDetailsInput = z.infer<typeof GenerateWorldBuildingDetailsInputSchema>;

const GenerateWorldBuildingDetailsOutputSchema = z.object({
  worldDetails: z.string().describe('Detailed description of the world-building elements generated.'),
});
export type GenerateWorldBuildingDetailsOutput = z.infer<typeof GenerateWorldBuildingDetailsOutputSchema>;

export async function generateWorldBuildingDetails(
  input: GenerateWorldBuildingDetailsInput
): Promise<GenerateWorldBuildingDetailsOutput> {
  return generateWorldBuildingDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWorldBuildingDetailsPrompt',
  input: {schema: GenerateWorldBuildingDetailsInputSchema},
  output: {schema: GenerateWorldBuildingDetailsOutputSchema},
  prompt: `You are a world-building assistant that helps generate details for fictional worlds based on a given genre, theme, and specific aspects to focus on.

  Genre: {{{genre}}}
  Theme: {{{theme}}}
  Details to Focus On: {{{details}}}
  Existing World Information: {{{existingWorldInfo}}}

  Generate detailed descriptions for the specified aspects of the world, ensuring they align with the given genre and theme. Be creative and provide unique and engaging details.

  World Details:`, 
});

const generateWorldBuildingDetailsFlow = ai.defineFlow(
  {
    name: 'generateWorldBuildingDetailsFlow',
    inputSchema: GenerateWorldBuildingDetailsInputSchema,
    outputSchema: GenerateWorldBuildingDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
