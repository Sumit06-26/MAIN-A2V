'use server';
/**
 * @fileOverview An AI chatbot providing GST guidance in multiple Indian regional languages.
 *
 * - getRegionalLanguageGSTGuidance - A function that handles the GST guidance process in regional languages.
 * - RegionalLanguageGSTGuidanceInput - The input type for the getRegionalLanguageGSTGuidance function.
 * - RegionalLanguageGSTGuidanceOutput - The return type for the getRegionalLanguageGSTGuidance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RegionalLanguageGSTGuidanceInputSchema = z.object({
  query: z.string().describe('The GST-related question in the local Indian language.'),
  language: z.string().describe('The local Indian language of the query.'),
});
export type RegionalLanguageGSTGuidanceInput = z.infer<typeof RegionalLanguageGSTGuidanceInputSchema>;

const RegionalLanguageGSTGuidanceOutputSchema = z.object({
  answer: z.string().describe('The answer to the GST-related question in the local Indian language.'),
});
export type RegionalLanguageGSTGuidanceOutput = z.infer<typeof RegionalLanguageGSTGuidanceOutputSchema>;

export async function getRegionalLanguageGSTGuidance(input: RegionalLanguageGSTGuidanceInput): Promise<RegionalLanguageGSTGuidanceOutput> {
  return regionalLanguageGSTGuidanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'regionalLanguageGSTGuidancePrompt',
  input: {schema: RegionalLanguageGSTGuidanceInputSchema},
  output: {schema: RegionalLanguageGSTGuidanceOutputSchema},
  prompt: `You are a helpful AI chatbot providing GST guidance in multiple Indian regional languages.

  The user will ask a question about GST in their local Indian language, and you will provide a clear and helpful answer in the same language.

  Language: {{{language}}}
  Question: {{{query}}}
  Answer:`, // keep empty to let the model generate an appropriate answer
});

const regionalLanguageGSTGuidanceFlow = ai.defineFlow(
  {
    name: 'regionalLanguageGSTGuidanceFlow',
    inputSchema: RegionalLanguageGSTGuidanceInputSchema,
    outputSchema: RegionalLanguageGSTGuidanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
