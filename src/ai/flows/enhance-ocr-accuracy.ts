'use server';

/**
 * @fileOverview Flow for enhancing OCR accuracy using GenAI.
 *
 * - enhanceOcrAccuracy - A function that takes extracted text and an image data URI, then leverages GenAI to correct and improve the text accuracy.
 * - EnhanceOcrAccuracyInput - The input type for the enhanceOcrAccuracy function.
 * - EnhanceOcrAccuracyOutput - The return type for the enhanceOcrAccuracy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceOcrAccuracyInputSchema = z.object({
  extractedText: z.string().describe('The extracted text from the image.'),
  photoDataUri: z
    .string()
    .describe(
      "A photo of the document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EnhanceOcrAccuracyInput = z.infer<typeof EnhanceOcrAccuracyInputSchema>;

const EnhanceOcrAccuracyOutputSchema = z.object({
  enhancedText: z.string().describe('The enhanced and corrected text.'),
});
export type EnhanceOcrAccuracyOutput = z.infer<typeof EnhanceOcrAccuracyOutputSchema>;

export async function enhanceOcrAccuracy(input: EnhanceOcrAccuracyInput): Promise<EnhanceOcrAccuracyOutput> {
  return enhanceOcrAccuracyFlow(input);
}

const enhanceOcrAccuracyPrompt = ai.definePrompt({
  name: 'enhanceOcrAccuracyPrompt',
  input: {schema: EnhanceOcrAccuracyInputSchema},
  output: {schema: EnhanceOcrAccuracyOutputSchema},
  prompt: `You are an AI expert in correcting OCR text.

You will be provided with the extracted text from an image, which may contain errors due to poor image quality or complex layouts. Your task is to identify and correct these errors, and return the improved text. Pay close attention to detail and use the image as a reference to resolve ambiguities in the text.

Extracted Text: {{{extractedText}}}
Image: {{media url=photoDataUri}}

Enhanced Text:`, 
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
