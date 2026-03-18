import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  try {
    const { id, status } = await req.json()
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('itineraries')
      .update({ status: status || 'active' })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    const mappedItinerary = {
      id: data.id,
      title: data.title,
      destination: data.destination,
      startDate: data.start_date,
      endDate: data.end_date,
      budgetTotal: Number(data.budget_total),
      budgetSpent: Number(data.budget_spent || 0),
      currency: data.currency,
      days: data.days,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at
    }

    return NextResponse.json(mappedItinerary)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
