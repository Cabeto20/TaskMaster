import { GoogleGenAI, Type } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  /**
   * Suggests a breakdown of smaller tasks for a given main task.
   */
  breakdownTask: async (taskText: string): Promise<string[]> => {
    try {
      const model = 'gemini-3-flash-preview';
      const prompt = `Break down the following task into 3-5 smaller, actionable subtasks. Keep them concise. Task: "${taskText}"`;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING
            }
          }
        }
      });

      const text = response.text;
      if (!text) return [];
      
      return JSON.parse(text) as string[];
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
};