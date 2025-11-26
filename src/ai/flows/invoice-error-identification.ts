'use server';

/**
 * @fileOverview An AI agent for identifying errors in invoices extracted via OCR.
 *
 * - identifyInvoiceErrors - A function that handles the invoice error identification process.
 * - IdentifyInvoiceErrorsInput - The input type for the identifyInvoiceErrors function.
 * - IdentifyInvoiceErrorsOutput - The return type for the identifyInvoiceErrors function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyInvoiceErrorsInputSchema = z.object({
  invoiceData: z
    .string()
    .describe('The extracted data from the invoice, as a string.'),
});
export type IdentifyInvoiceErrorsInput = z.infer<typeof IdentifyInvoiceErrorsInputSchema>;

const IdentifyInvoiceErrorsOutputSchema = z.object({
  errors: z
    .array(z.string())
    .describe('A list of identified errors in the invoice data.'),
  correctedData: z
    .string()
    .describe('The invoice data with identified errors corrected.'),
});
export type IdentifyInvoiceErrorsOutput = z.infer<typeof IdentifyInvoiceErrorsOutputSchema>;

export async function identifyInvoiceErrors(
  input: IdentifyInvoiceErrorsInput
): Promise<IdentifyInvoiceErrorsOutput> {
  return identifyInvoiceErrorsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyInvoiceErrorsPrompt',
  input: {schema: IdentifyInvoiceErrorsInputSchema},
  output: {schema: IdentifyInvoiceErrorsOutputSchema},
  prompt: `You are an expert AI assistant specializing in identifying errors in invoice data extracted via OCR.

  You will analyze the provided invoice data and identify any potential errors, such as incorrect dates, amounts, or missing information. You will provide a list of identified errors and the corrected invoice data.

  Invoice Data: {{{invoiceData}}}
  
  Respond in the following JSON format:
  {
   "errors": ["List of identified errors"],
   "correctedData": "The invoice data with identified errors corrected"
  }`,
});

const identifyInvoiceErrorsFlow = ai.defineFlow(
  {
    name: 'identifyInvoiceErrorsFlow',
    inputSchema: IdentifyInvoiceErrorsInputSchema,
    outputSchema: IdentifyInvoiceErrorsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
