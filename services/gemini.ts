
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisReport, VerificationResult, Source } from "../types";

const API_KEY = process.env.API_KEY || '';

export const verifyContent = async (
  content: string, 
  mimeType: string = 'text/plain',
  isBase64: boolean = false
): Promise<AnalysisReport> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const modelName = 'gemini-3-flash-preview';

  let contents: any;
  const promptText = `Analyze the content and extract independent medical, scientific, and historical claims. 
  For each claim, find the exact quote or timestamp from the source. 
  Verify each claim against credible journals (e.g., Nature, NEJM, Lancet) or major news outlets. 
  Assign a veracity score (0-10) and provide a one-sentence summary of findings with source links. 
  Ignore opinions. Format as a pure JSON report.`;

  if (isBase64) {
    contents = {
      parts: [
        { inlineData: { data: content, mimeType } },
        { text: promptText }
      ]
    };
  } else {
    contents = `${promptText}\n\nCONTENT:\n${content}`;
  }

  const response = await ai.models.generateContent({
    model: modelName,
    contents: contents,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          claims: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                claim: { type: Type.STRING },
                quote: { type: Type.STRING, description: "Exact quote or timestamp reference." },
                veracityScore: { type: Type.INTEGER, description: "Score from 0 to 10" },
                summary: { type: Type.STRING, description: "Brief verification finding." },
                sources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      uri: { type: Type.STRING }
                    },
                    required: ["title", "uri"]
                  }
                }
              },
              required: ["claim", "quote", "veracityScore", "summary", "sources"]
            }
          }
        },
        required: ["claims"]
      }
    }
  });

  if (!response.text) {
    throw new Error("No response from AI fact-checker.");
  }

  return JSON.parse(response.text);
};
