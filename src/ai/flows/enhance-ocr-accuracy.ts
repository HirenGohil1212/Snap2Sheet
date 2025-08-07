'use server';

/**
 * @fileOverview Flow for enhancing OCR accuracy and extracting structured data using GenAI.
 *
 * - enhanceOcrAccuracy - A function that takes an image data URI, then leverages GenAI to extract and structure the text.
 * - EnhanceOcrAccuracyInput - The input type for the enhanceOcrAccuracy function.
 * - EnhanceOcrAccuracyOutput - The return type for the enhanceOcrAccuracy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceOcrAccuracyInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EnhanceOcrAccuracyInput = z.infer<typeof EnhanceOcrAccuracyInputSchema>;

const EnhanceOcrAccuracyOutputSchema = z.object({
  structuredData: z.array(z.array(z.string())).describe('The extracted data in a table format, as an array of arrays where each inner array represents a row.'),
});
export type EnhanceOcrAccuracyOutput = z.infer<typeof EnhanceOcrAccuracyOutputSchema>;

export async function enhanceOcrAccuracy(input: EnhanceOcrAccuracyInput): Promise<EnhanceOcrAccuracyOutput> {
  return enhanceOcrAccuracyFlow(input);
}

const enhanceOcrAccuracyPrompt = ai.definePrompt({
  name: 'enhanceOcrAccuracyPrompt',
  input: {schema: EnhanceOcrAccuracyInputSchema},
  output: {schema: EnhanceOcrAccuracyOutputSchema},
  prompt: `You are an AI expert in extracting structured data from images.

You will be provided with an image of a document. Your task is to analyze the image, identify any table-like structures, and extract the data, preserving the row and column format. The output should be an array of arrays, where each inner array represents a row of the table.

Image: {{media url=photoDataUri}}`,
});

const enhanceOcrAccuracyFlow = ai.defineFlow(
  {
    name: 'enhanceOcrAccuracyFlow',
    inputSchema: EnhanceOcrAccuracyInputSchema,
    outputSchema: EnhanceOcrAccuracyOutputSchema,
  },
  async input => {
    const {output} = await enhanceOcrAccuracyPrompt(input);
    return output!;
  }
);
