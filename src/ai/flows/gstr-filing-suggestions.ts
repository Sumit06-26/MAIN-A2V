'use server';
/**
 * @fileOverview AI-powered intelligent suggestions for preparing GSTR-1 and GSTR-3B filings.
 *
 * - generateFilingSuggestions - A function that generates filing suggestions based on input data.
 * - FilingSuggestionsInput - The input type for the generateFilingSuggestions function.
 * - FilingSuggestionsOutput - The return type for the generateFilingSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilingSuggestionsInputSchema = z.object({
  invoiceData: z.string().describe('JSON string of invoice data extracted via OCR.'),
  filingPeriod: z.string().describe('The GST filing period (e.g., "January 2024").'),
  gstrType: z.enum(['GSTR-1', 'GSTR-3B']).describe('The type of GSTR filing.'),
});
export type FilingSuggestionsInput = z.infer<typeof FilingSuggestionsInputSchema>;

const FilingSuggestionsOutputSchema = z.object({
  suggestions: z.string().describe('Intelligent suggestions for preparing the GSTR filing.'),
  confidenceScore: z.number().describe('A score (0-1) indicating the confidence level of the suggestions.'),
});
export type FilingSuggestionsOutput = z.infer<typeof FilingSuggestionsOutputSchema>;

export async function generateFilingSuggestions(input: FilingSuggestionsInput): Promise<FilingSuggestionsOutput> {
  return gstrFilingSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gstrFilingSuggestionsPrompt',
  input: {schema: FilingSuggestionsInputSchema},
  output: {schema: FilingSuggestionsOutputSchema},
  prompt: `You are an AI assistant that provides intelligent suggestions for preparing GSTR-1 and GSTR-3B filings for Indian businesses.

  Based on the provided invoice data and filing period, generate suggestions to help the user accurately complete their GSTR filing.
  Also, provide a confidence score (0-1) indicating how confident you are in the suggestions.

  Invoice Data: {{{invoiceData}}}
  Filing Period: {{{filingPeriod}}}
  GSTR Type: {{{gstrType}}}

  Ensure that the suggestions are clear, concise, and easy to understand.
  Return the suggestions and confidence score in a structured format.
  `,
});

const gstrFilingSuggestionsFlow = ai.defineFlow(
  {
    name: 'gstrFilingSuggestionsFlow',
    inputSchema: FilingSuggestionsInputSchema,
    outputSchema: FilingSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
