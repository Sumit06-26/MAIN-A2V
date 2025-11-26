'use server';
/**
 * @fileOverview Extracts structured data from an invoice document.
 *
 * - extractInvoiceData - A function that extracts data from a PDF or image invoice.
 * - ExtractInvoiceDataInput - The input type for the extractInvoiceData function.
 * - ExtractInvoiceDataOutput - The return type for the extractInvoiceData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractInvoiceDataInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "An invoice document (PDF or image), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractInvoiceDataInput = z.infer<typeof ExtractInvoiceDataInputSchema>;

const ExtractInvoiceDataOutputSchema = z.object({
    invoiceId: z.string().optional().describe('The invoice number or ID.'),
    sellerGstin: z.string().optional().describe("The GSTIN of the seller."),
    buyerGstin: z.string().optional().describe("The GSTIN of the buyer."),
    invoiceDate: z.string().optional().describe("The date of the invoice."),
    totalAmount: z.number().describe("The final total amount of the invoice."),
}).describe('Structured data extracted from the invoice document.');
export type ExtractInvoiceDataOutput = z.infer<typeof ExtractInvoiceDataOutputSchema>;

export async function extractInvoiceData(input: ExtractInvoiceDataInput): Promise<ExtractInvoiceDataOutput> {
  return extractInvoiceDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractInvoiceDataPrompt',
  input: {schema: ExtractInvoiceDataInputSchema},
  output: {schema: ExtractInvoiceDataOutputSchema},
  prompt: `You are an expert OCR system for Indian GST invoices.
  Extract the main fields from the provided invoice document.
  The document is provided as a data URI.
  
  Document: {{media url=documentDataUri}}
  
  Return the extracted data in a structured JSON format. Focus on invoiceId, sellerGstin, buyerGstin, invoiceDate, and totalAmount. If a field is not present, omit it from the output.`,
});

const extractInvoiceDataFlow = ai.defineFlow(
  {
    name: 'extractInvoiceDataFlow',
    inputSchema: ExtractInvoiceDataInputSchema,
    outputSchema: ExtractInvoiceDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
