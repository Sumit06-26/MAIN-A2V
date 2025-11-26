import { config } from 'dotenv';
config();

import '@/ai/flows/fraudulent-invoice-detection.ts';
import '@/ai/flows/regional-language-gst-guidance.ts';
import '@/ai/flows/gstr-filing-suggestions.ts';
import '@/ai/flows/invoice-error-identification.ts';
import '@/ai/flows/extract-invoice-data.ts';
