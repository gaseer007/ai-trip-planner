import { GoogleGenAI } from '@google/genai'

// Server-side only — never import this file in client components
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

export async function generateContent(prompt: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  })
  return response.text ?? ''
}

export { ai }
