import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenAI({ apiKey });

export async function generateProjectContent(
  systemInstruction: string,
  userPrompt: string,
  context: string,
  history: { role: 'user' | 'model', parts: { text: string }[] }[] = []
) {
  const model = genAI.models.generateContentStream({
    model: "gemini-3-flash-preview",
    contents: [
      ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: h.parts })),
      { role: 'user', parts: [{ text: `Contexto do Edital: ${context}\n\nPergunta/Instrução: ${userPrompt}` }] }
    ],
    config: {
      systemInstruction,
      temperature: 0.7,
    },
  });

  return model;
}
