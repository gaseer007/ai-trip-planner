import { NextRequest, NextResponse } from 'next/server'
import { ai } from '@/lib/gemini'
import { createClient } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  try {
    const { prompt, userId } = await req.json()
    const supabase = await createClient()

    console.log('Generating itinerary for:', prompt)

    const systemPrompt = `
      You are a luxury travel planner. Generate a detailed travel itinerary for the user request.
      Return ONLY valid JSON — no markdown fences, no explanation — matching this schema:
      {
        "title": string,
        "destination": string,
        "startDate": string (ISO),
        "endDate": string (ISO),
        "budgetTotal": number,
        "currency": string,
        "days": [
          {
            "day": number,
            "date": string (ISO),
            "theme": string,
            "dayBudget": number,
            "activities": [
              {
                "time": string,
                "title": string,
                "description": string (max 2 sentences),
                "location": string,
                "lat": number,
                "lng": number,
                "estimatedCost": number,
                "category": "transport"|"food"|"attraction"|"accommodation"|"other",
                "tips": string
              }
            ]
          }
        ]
      }
      Rules: Max 4 activities per day. Include precise lat/lng. No markdown blocks.
    `

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${systemPrompt}\n\nUser request: ${prompt}`,
    })

    const text = response.text ?? ''
    console.log('Gemini response received')

    // Clean potential markdown from response
    const jsonStr = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim()
      
    const itineraryData = JSON.parse(jsonStr)
    console.log('Parsed itinerary:', itineraryData.title)

    // Save to Supabase
    const { data: itinerary, error } = await supabase
      .from('itineraries')
      .insert({
        user_id: userId,
        title: itineraryData.title,
        destination: itineraryData.destination,
        start_date: itineraryData.startDate,
        end_date: itineraryData.endDate,
        budget_total: itineraryData.budgetTotal,
        currency: itineraryData.currency,
        days: itineraryData.days,
        status: 'draft'
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }

    console.log('Successfully saved to Supabase')
    
    const mappedItinerary = {
      id: itinerary.id,
      title: itinerary.title,
      destination: itinerary.destination,
      startDate: itinerary.start_date,
      endDate: itinerary.end_date,
      budgetTotal: Number(itinerary.budget_total),
      budgetSpent: Number(itinerary.budget_spent || 0),
      currency: itinerary.currency,
      days: itinerary.days,
      status: itinerary.status,
      created_at: itinerary.created_at,
      updated_at: itinerary.updated_at
    }

    return NextResponse.json(mappedItinerary)
  } catch (error: any) {
    console.error('Itinerary generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Itinerary generation failed' }, 
      { status: 500 }
    )
  }
}
