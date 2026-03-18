'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase'
import { useItineraryStore } from '@/hooks/useItinerary'
import { Itinerary, UserProfile } from '@/types'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Plane,
  Map as MapIcon,
  Flame,
  DollarSign,
  Settings,
  LogOut,
  Trophy,
  ChevronRight,
  Trash2
} from 'lucide-react'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

export default function ProfilePage() {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const { setActiveItinerary } = useItineraryStore()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [itineraries, setItineraries] = useState<Itinerary[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    if (!user) return
    setLoading(true)
    try {
      // Fetch profile
      const { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (profErr) throw profErr

      // Fetch itineraries (only active or completed)
      const { data: itins, error: itinsErr } = await supabase
        .from('itineraries')
        .select('*')
        .eq('user_id', user.id)
        .in('status', ['active', 'completed'])
        .order('created_at', { ascending: false })

      if (itinsErr) throw itinsErr

      setProfile(prof ? {
        id: prof.id,
        displayName: prof.display_name || user.email?.split('@')[0] || 'Voyager',
        avatarUrl: prof.avatar_url || '',
        tripsCount: prof.trips_count || 0,
        streakDays: prof.streak_days || 0,
        lastTripDate: prof.last_trip_date || ''
      } : {
        id: user.id,
        displayName: user.email?.split('@')[0] || 'Voyager',
        avatarUrl: '',
        tripsCount: 0,
        streakDays: 0,
        lastTripDate: ''
      })

      const mappedItineraries: Itinerary[] = itins.map((i: any) => ({
        id: i.id,
        title: i.title,
        destination: i.destination,
        startDate: i.start_date,
        endDate: i.end_date,
        budgetTotal: Number(i.budget_total),
        budgetSpent: Number(i.budget_spent),
        currency: i.currency,
        days: i.days,
        status: i.status,
        created_at: i.created_at,
        updated_at: i.updated_at
      }))

      setItineraries(mappedItineraries)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [user])

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this journey?')) return
    const { error } = await supabase.from('itineraries').delete().eq('id', id)
    if (error) toast.error('Failed to delete')
    else {
      toast.success('Journey deleted')
      setItineraries(itineraries.filter(i => i.id !== id))
    }
  }

  const handleView = (itin: Itinerary) => {
    setActiveItinerary(itin)
    router.push('/plan')
  }

  const totalBudgeted = itineraries.reduce((sum, i) => sum + Number(i.budgetTotal || 0), 0)

  const achievements = [
    { title: 'First Journey', icon: Plane, unlocked: (profile?.tripsCount || 0) >= 1 },
    { title: 'Globe Trotter', icon: MapIcon, unlocked: (profile?.tripsCount || 0) >= 5 },
    { title: 'On a Roll', icon: Flame, unlocked: (profile?.streakDays || 0) >= 3 },
    { title: 'Budget Master', icon: DollarSign, unlocked: itineraries.some(i => (i.budgetSpent || 0) < i.budgetTotal) },
  ]

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <section className="pt-20 pb-12 px-4 border-b border-white/5 relative overflow-hidden bg-slate-900/30">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-amber-500/5 to-transparent" />
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative group">
            <div className="w-32 h-32 rounded-3xl bg-slate-800 border-2 border-white/10 overflow-hidden shadow-2xl">
              <img
                src={profile?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <Button size="icon" variant="secondary" className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 bg-amber-500 text-slate-950 border-2 border-slate-900 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity">
              <Settings className="w-4 h-4" />
            </Button>
          </div>

          <div className="text-center md:text-left flex-1">
            <h1 className="text-4xl font-display font-bold text-white mb-2">{profile?.displayName}</h1>
            <p className="text-slate-400 font-body mb-4">{user?.email}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <Badge variant="outline" className="bg-slate-900 border-white/10 text-slate-300 px-3 py-1">
                Member since {new Date(user?.created_at || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </Badge>
              {profile?.streakDays && profile.streakDays > 0 && (
                <Badge className="bg-amber-500 text-slate-950 px-3 py-1 font-bold animate-pulse">
                  🔥 {profile.streakDays} Day Streak
                </Badge>
              )}
            </div>
          </div>

          <Button variant="outline" className="border-white/10 text-rose-400 hover:bg-rose-500/10 hover:text-rose-500" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Trips Completed" value={profile?.tripsCount || 0} icon={Plane} color="text-blue-400" loading={loading} />
        <StatCard label="Saved Journeys" value={itineraries.length} icon={MapIcon} color="text-amber-400" loading={loading} />
        <StatCard label="Day Streak" value={profile?.streakDays || 0} icon={Flame} color="text-orange-400" loading={loading} />
        <StatCard label="Total Budgeted" value={`$${Math.round(totalBudgeted / 1000)}k`} icon={DollarSign} color="text-emerald-400" loading={loading} />
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-white">Saved Journeys</h2>
          </div>

          <div className="space-y-4">
            {loading ? (
              [...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl bg-slate-900" />)
            ) : itineraries.length > 0 ? (
              itineraries.map((itin) => (
                <Card
                  key={itin.id}
                  className="bg-slate-900/50 border-white/5 hover:border-amber-500/30 transition-all overflow-hidden group cursor-pointer"
                  onClick={() => handleView(itin)}
                >
                  <div className="flex items-center p-4 gap-4">
                    <div className="w-16 h-16 rounded-xl bg-slate-800 flex items-center justify-center border border-white/5 group-hover:scale-105 transition-transform">
                      <MapIcon className="w-8 h-8 text-amber-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-white group-hover:text-amber-500">{itin.title}</h4>
                        <Badge variant="outline" className={cn(
                          "text-[10px] uppercase tracking-tighter",
                          itin.status === 'completed' ? "text-emerald-400 border-emerald-400/20" : "text-amber-400 border-amber-400/20"
                        )}>
                          {itin.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">{itin.destination} • {new Date(itin.startDate).toLocaleDateString()}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-slate-400">${itin.budgetSpent || 0} / ${itin.budgetTotal}</span>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-slate-600 hover:text-rose-500"
                            onClick={(e) => handleDelete(itin.id, e)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-amber-500 transform group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
                <p className="text-slate-500">No journeys saved yet. Go to Plan to create one!</p>
                <Button variant="link" className="text-amber-500 mt-2" onClick={() => router.push('/plan')}>Start Planning</Button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            Badges
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {achievements.map((ach) => (
              <Card key={ach.title} className={cn(
                "bg-slate-900/50 p-4 flex flex-col items-center text-center gap-3 transition-all",
                ach.unlocked ? "border-amber-500/50 shadow-lg shadow-amber-500/10" : "border-white/5 opacity-40 grayscale"
              )}>
                <div className={cn(
                  "p-3 rounded-2xl",
                  ach.unlocked ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-500"
                )}>
                  <ach.icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white leading-tight">{ach.title}</span>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, color, loading }: any) {
  return (
    <Card className="bg-slate-900/50 border-white/5 p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
        <Icon className={cn("w-12 h-12", color)} />
      </div>
      <div className="relative z-10">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">{label}</p>
        {loading ? (
          <Skeleton className="h-8 w-16 bg-slate-800" />
        ) : (
          <h3 className="text-3xl font-display font-bold text-white">{value}</h3>
        )}
      </div>
    </Card>
  )
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ')
}
