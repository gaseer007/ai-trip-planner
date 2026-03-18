import { NextRequest, NextResponse } from 'next/server'
import { ai } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const { lat, lng, locationName } = await req.json()

    const prompt = `
      You are a knowledgeable local guide for ${locationName}
      (coordinates: ${lat}, ${lng}).

      Return a JSON array of exactly 12 discovery spots in this format:
      [
        {
          "name": string,
          "category": "food" | "event" | "attraction" | "hidden_gem",
          "description": string (2 sentences, specific and evocative),
          "lat": number,
          "lng": number,
          "estimatedCost": string (e.g. "Free", "$5-15", "$$"),
          "bestTime": string (e.g. "Sunset", "Weekend mornings"),
          "rating": number (1-5, your honest assessment),
          "tags": string[] (3-5 descriptive tags)
        }
      ]

      Rules:
      - Return 3 food spots, 3 events/activities, 3 attractions, 3 hidden gems
      - Include lat/lng close to (${lat}, ${lng})
      - Prioritize local authenticity over tourist traps
      - hidden_gem must genuinely be lesser-known
      - Return ONLY the JSON array, no markdown
    `

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    })

    const text = response.text ?? ''
    
    // Clean potential markdown from response
    const jsonStr = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim()
      
    const spots = JSON.parse(jsonStr)

    return NextResponse.json(spots)
  } catch (error: any) {
    console.error('Discovery error:', error)
    return NextResponse.json(
      { error: error.message ?? 'Discovery request failed' }, 
      { status: 500 }
    )
  }
}
