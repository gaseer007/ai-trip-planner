import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: itineraries, error } = await supabase
      .from('itineraries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (error) throw error

    const mappedItineraries = itineraries.map((i: any) => ({
      id: i.id,
      title: i.title,
      destination: i.destination,
      startDate: i.start_date,
      endDate: i.end_date,
      budgetTotal: Number(i.budget_total),
      budgetSpent: Number(i.budget_spent || 0),
      currency: i.currency,
      days: i.days,
      status: i.status,
      created_at: i.created_at,
      updated_at: i.updated_at
    }))

    return NextResponse.json(mappedItineraries)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
