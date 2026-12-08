import fs from "node:fs";
import pdfParse from "pdf-parse";
import { sanitizeUntrustedText } from "./file-utils.js";

export interface ExtractedPdfText {
  filePath: string;
  fileBuffer: Buffer;
  rawText: string;
  sanitizedText: string;
  numPages: number;
}

export async function extractTextFromPdf(filePath: string, maxChars = 40000): Promise<ExtractedPdfText> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`PDF file not found: ${filePath}`);
  }

  let fileBuffer: Buffer;
  try {
    fileBuffer = fs.readFileSync(filePath);
  } catch (err) {
    throw new Error(`Failed reading PDF file "${filePath}": ${(err as Error).message}`);
  }

  if (fileBuffer.length === 0) {
    throw new Error(`PDF file "${filePath}" is empty (0 bytes).`);
  }

  try {
    const parsed = await pdfParse(fileBuffer);
    const rawText = (parsed.text || "").trim();
    if (!rawText) {
      throw new Error(
        `PDF "${filePath}" yielded no extractable text (it may be a scanned image PDF).`
      );
    }
    return {
      filePath,
      fileBuffer,
      rawText,
      sanitizedText: sanitizeUntrustedText(rawText, maxChars),
      numPages: parsed.numpages || 1,
    };
  } catch (err) {
    const msg = (err as Error).message;
    if (msg.includes("yielded no extractable text") || msg.includes("is empty")) {
      throw err;
    }
    throw new Error(`PDF parsing error for "${filePath}": ${msg}`);
  }
}