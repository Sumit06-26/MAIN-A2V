'use server';
/**
 * @fileOverview Detects potentially fraudulent invoices.
 *
 * - detectFraudulentInvoice - A function that detects fraudulent invoices.
 * - DetectFraudulentInvoiceInput - The input type for the detectFraudulentInvoice function.
 * - DetectFraudulentInvoiceOutput - The return type for the detectFraudulentInvoice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectFraudulentInvoiceInputSchema = z.object({
  invoiceData: z.string().describe('The invoice data as a string.'),
});
export type DetectFraudulentInvoiceInput = z.infer<typeof DetectFraudulentInvoiceInputSchema>;

const DetectFraudulentInvoiceOutputSchema = z.object({
  isFraudulent: z.boolean().describe('Whether the invoice is potentially fraudulent.'),
  reason: z.string().describe('The reason why the invoice is flagged as potentially fraudulent.'),
});
export type DetectFraudulentInvoiceOutput = z.infer<typeof DetectFraudulentInvoiceOutputSchema>;

export async function detectFraudulentInvoice(input: DetectFraudulentInvoiceInput): Promise<DetectFraudulentInvoiceOutput> {
  return detectFraudulentInvoiceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectFraudulentInvoicePrompt',
  input: {schema: DetectFraudulentInvoiceInputSchema},
  output: {schema: DetectFraudulentInvoiceOutputSchema},
  prompt: `You are an expert fraud detection system for invoices.

  Analyze the following invoice data and determine if it is potentially fraudulent.
  Provide a reason for your determination.

  Invoice Data: {{{invoiceData}}}

  Return a JSON object with 'isFraudulent' (true or false) and 'reason' fields.
`,
});

const detectFraudulentInvoiceFlow = ai.defineFlow(
  {
    name: 'detectFraudulentInvoiceFlow',
    inputSchema: DetectFraudulentInvoiceInputSchema,
    outputSchema: DetectFraudulentInvoiceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
