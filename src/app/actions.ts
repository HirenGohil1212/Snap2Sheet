"use server";

import { enhanceOcrAccuracy } from "@/ai/flows/enhance-ocr-accuracy";

export async function extractTextFromImageAction(photoDataUri: string) {
  if (!photoDataUri) {
    return { data: null, error: "Image data is missing." };
  }
  
  try {
    const result = await enhanceOcrAccuracy({
      photoDataUri,
    });
    return { data: result.structuredData, error: null };
  } catch (error) {
    console.error("Error during text extraction:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return { data: null, error: `Failed to extract text. ${errorMessage}` };
  }
}
