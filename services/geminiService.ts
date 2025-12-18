
import { GoogleGenAI, Type } from "@google/genai";
import { Category, Difficulty, Question } from "../types";

// Always use the process.env.API_KEY directly as a named parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestions = async (category: Category, difficulty: Difficulty, count: number = 10): Promise<Question[]> => {
  const prompt = `Generate ${count} unique, high-quality trivia questions for the category "${category}" at a "${difficulty}" difficulty level. 
  Ensure questions are accurate and challenging for the given difficulty.
  Difficulty Guidelines:
  - Easy: Well-known facts, basic concepts.
  - Medium: Requires specific knowledge, not common trivia.
  - Hard: Deep dives, obscure facts, complex relationships.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING, description: 'The question text' },
                  options: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: 'Four possible answer options'
                  },
                  correctAnswerIndex: { 
                    type: Type.INTEGER, 
                    description: 'Index of the correct answer (0-3)' 
                  },
                  explanation: { type: Type.STRING, description: 'A brief interesting fact about the answer' }
                },
                required: ['text', 'options', 'correctAnswerIndex', 'explanation']
              }
            }
          }
        }
      }
    });

    // Extract text directly from the response property.
    const text = response.text;
    const data = JSON.parse(text || '{"questions":[]}');
    
    return data.questions.map((q: any, idx: number) => ({
      ...q,
      id: `q-${Date.now()}-${idx}`,
      category,
      difficulty
    }));
  } catch (error) {
    console.error("Error generating questions:", error);
    // Fallback if AI fails (mocked for stability in this demo environment)
    return [
      {
        id: 'fallback-1',
        text: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correctAnswerIndex: 2,
        explanation: "Paris has been the capital of France since the late 10th century.",
        category: Category.HISTORY,
        difficulty: Difficulty.EASY
      }
    ];
  }
};
