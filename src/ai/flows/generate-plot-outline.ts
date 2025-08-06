'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating plot outlines.
 *
 * - generatePlotOutline - A function that generates a plot outline based on user input.
 * - GeneratePlotOutlineInput - The input type for the generatePlotOutline function.
 * - GeneratePlotOutlineOutput - The return type for the generatePlotOutline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePlotOutlineInputSchema = z.object({
  genre: z.string().describe('The genre of the story (e.g., fantasy, sci-fi, mystery).'),
  theme: z.string().describe('The central theme or message of the story.'),
  characters: z.string().describe('A brief description of the main characters.'),
  setting: z.string().describe('The setting of the story.'),
  additionalDetails: z
    .string()
    .optional()
    .describe('Any additional details or preferences for the plot outline.'),
});
export type GeneratePlotOutlineInput = z.infer<typeof GeneratePlotOutlineInputSchema>;

const GeneratePlotOutlineOutputSchema = z.object({
  plotOutline: z.string().describe('A detailed plot outline for the story.'),
});
export type GeneratePlotOutlineOutput = z.infer<typeof GeneratePlotOutlineOutputSchema>;

export async function generatePlotOutline(input: GeneratePlotOutlineInput): Promise<GeneratePlotOutlineOutput> {
  return generatePlotOutlineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePlotOutlinePrompt',
  input: {schema: GeneratePlotOutlineInputSchema},
  output: {schema: GeneratePlotOutlineOutputSchema},
  prompt: `You are a creative story writer. Your task is to generate a detailed plot outline for a story based on the provided information.

  Genre: {{{genre}}}
  Theme: {{{theme}}}
  Characters: {{{characters}}}
  Setting: {{{setting}}}
  Additional Details: {{{additionalDetails}}}

  Please provide a plot outline that includes a clear beginning, rising action, climax, falling action, and resolution. The plot outline should be well-structured and engaging.
  `,
});

const generatePlotOutlineFlow = ai.defineFlow(
  {
    name: 'generatePlotOutlineFlow',
    inputSchema: GeneratePlotOutlineInputSchema,
    outputSchema: GeneratePlotOutlineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
