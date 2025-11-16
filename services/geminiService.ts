
import { GoogleGenAI } from "@google/genai";
import { systemPrompt, hardcodedMockData } from '../constants';

export const analyzeSpike = async (userInput: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const fullPrompt = `${hardcodedMockData}\n\nUSER REQUEST:\n${userInput}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Using gemini-2.5-flash as requested for fast tasks.
      contents: fullPrompt,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `Error: An error occurred while communicating with the AI. Details: ${error.message}`;
    }
    return "Error: An unknown error occurred while communicating with the AI.";
  }
};
