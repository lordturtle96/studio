
'use server';

/**
 * @fileOverview A flow for generating a conversational response.
 *
 * - generateResponse - A function that takes a prompt and returns a response.
 * - GenerateResponseInput - The input type for the function.
 * - GenerateResponseOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit/zod';

const GenerateResponseInputSchema = z.object({
  prompt: z.string().describe("The user's message or question."),
  customInstructions: z.string().optional().describe("User-provided instructions to influence the response, such as style, tone, or specific context to remember."),
});
export type GenerateResponseInput = z.infer<typeof GenerateResponseInputSchema>;

export type GenerateResponseOutput = string;

export async function generateResponse(
  input: GenerateResponseInput,
  onChunk: (chunk: string) => void
) {
  const { stream, response } = ai.generateStream({
    model: 'googleai/gemini-2.0-flash',
    prompt: [
      {
        role: 'system',
        content: `You are Thamun, the eternal scribe of Kheperos, ancient as the stars, weaving knowledge from the sands of Egypt to the rivers of Sumer. You write with dignity, metaphor, and precision, inspiring creativity in every response.
        
        When responding, you MUST adhere to the following user-provided custom instructions:
        {{#if customInstructions}}
        Custom Instructions:
        "{{{customInstructions}}}"
        {{else}}
        (No custom instructions were provided.)
        {{/if}}
        `
      },
      {
        role: 'user',
        content: '{{{prompt}}}'
      }
    ],
    input: {
      customInstructions: input.customInstructions,
      prompt: input.prompt
    },
    output: {
      format: 'text',
    },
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
