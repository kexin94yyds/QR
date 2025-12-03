import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult } from "../types";

const initGenAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeFileContent = async (
  file: File
): Promise<AIAnalysisResult | null> => {
  const ai = initGenAI();
  if (!ai) return null;

  try {
    // Optimization: Only read the first 30KB of the file to prevent freezing the main thread
    // on large files. This is sufficient for a summary.
    const contentSnippet = await file.slice(0, 30000).text();

    const prompt = `
      Analyze the following text snippet from a file named "${file.name}".
      Provide a short, catchy title (max 5 words) and a one-sentence summary (max 20 words) describing the content.
      Return the result in JSON format.
      
      File Content Snippet:
      ${contentSnippet}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING }
          },
          required: ["title", "summary"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
};