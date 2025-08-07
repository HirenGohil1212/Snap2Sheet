"use server";

import { enhanceOcrAccuracy } from "@/ai/flows/enhance-ocr-accuracy";

export async function extractTextFromImageAction(photoDataUri: string) {
  if (!photoDataUri) {
    return { data: null, error: "Image data is missing." };
  }
  
  try {
    // Pass an empty string for `extractedText` and rely on the model's multimdodal capabilities
    // to perform OCR directly from the image.
    const result = await enhanceOcrAccuracy({
      extractedText: "", 
      photoDataUri,
    });
    return { data: result.enhancedText, error: null };
  } catch (error) {
    console.error("Error during text extraction:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return { data: null, error: `Failed to extract text. ${errorMessage}` };
  }
}
