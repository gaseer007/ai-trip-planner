'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useItineraryStore } from '@/hooks/useItinerary'
import { useVoice } from '@/hooks/useVoice'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Loader2, Mic, Send, History as HistoryIcon, Sparkles, X, Map as MapIcon, Bookmark } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import BudgetPanel from '@/components/itinerary/BudgetPanel'
import DayBlock from '@/components/itinerary/DayBlock'
import { Itinerary } from '@/types'
import { cn } from '@/lib/utils'

export default function PlanPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { activeItinerary, setActiveItinerary, loading, setLoading } = useItineraryStore()
  const { isListening, transcript, toggleListening } = useVoice()
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState<Itinerary[]>([])
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (transcript) {
      setPrompt((prev) => prev ? `${prev} ${transcript}` : transcript)
    }
  }, [transcript])

  useEffect(() => {
    if (user && isHistoryOpen) {
      fetchHistory()
    }
  }, [user, isHistoryOpen])

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/itinerary/history')
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setHistory(data)
    } catch (error: any) {
      console.error('History fetch failed:', error)
    }
  }

  const handleGenerate = async () => {
    if (!prompt.trim() || !user) return

    setLoading(true)
    try {
      const res = await fetch('/api/itinerary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, userId: user.id }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setActiveItinerary(data)
      toast.success('Your journey has been crafted!')
      fetchHistory() // Refresh history list
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!activeItinerary) return
    setSaving(true)
    try {
      const res = await fetch('/api/itinerary/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeItinerary.id, status: 'active' }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setActiveItinerary(data)
      toast.success('Journey saved to your profile!')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 pb-20 relative">
      {/* History Sidebar Button */}
      <Button 
        variant="ghost" 
        size="icon" 
        className="fixed top-6 right-6 z-40 bg-slate-900 shadow-xl border border-white/5 rounded-full text-white"
        onClick={() => setIsHistoryOpen(!isHistoryOpen)}
      >
        <HistoryIcon className="w-5 h-5" />
      </Button>

      {/* History Sidebar Overlay */}
      <AnimatePresence>
        {isHistoryOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 h-full w-full max-w-sm bg-slate-900 z-50 shadow-2xl border-l border-white/5 p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-display font-bold text-white">Recent Journeys</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsHistoryOpen(false)}><X className="w-5 h-5 text-slate-400" /></Button>
              </div>

              <div className="space-y-4">
                {history.length === 0 ? (
                  <p className="text-slate-500 text-sm">No recent journeys found.</p>
                ) : (
                  history.map((item) => (
                    <Card 
                      key={item.id} 
                      className={cn(
                        "bg-slate-800/40 border-white/5 p-4 hover:border-amber-500/50 cursor-pointer transition-all",
                        activeItinerary?.id === item.id && "border-amber-500"
                      )}
                      onClick={() => {
                        setActiveItinerary(item)
                        setIsHistoryOpen(false)
                      }}
                    >
                      <p className="text-white font-medium truncate">{item.title}</p>
                      <p className="text-slate-400 text-xs mt-1">{item.destination} • {new Date(item.created_at || '').toLocaleDateString()}</p>
                    </Card>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hero / Prompt Section */}
      <section className="relative pt-12 pb-8 px-4 overflow-hidden border-b border-white/5">
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mb-4"
          >
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-amber-500 uppercase tracking-widest">AI Travel Assistant</span>
          </motion.div>
          
          <h1 className="text-5xl font-display font-bold text-white mb-8 leading-tight">
            Where shall your <br />
            <span className="text-amber-500 italic">curiosity</span> lead you?
          </h1>

          <Card className="bg-slate-900/50 backdrop-blur-xl border-white/10 p-2 overflow-hidden shadow-2xl">
            <div className="relative">
              <Textarea
                placeholder="e.g. '7 days in Kyoto, Japan. Budget $2000. Interested in temples, street food, and hidden gardens.'"
                className="w-full bg-transparent border-0 focus-visible:ring-0 min-h-[120px] text-lg text-slate-200 resize-none p-4"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <div className="flex items-center justify-between p-2 border-t border-white/5 bg-slate-900/30">
                <div className="flex items-center gap-2 px-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "rounded-full transition-all duration-300",
                      isListening ? "bg-amber-500/20 text-amber-500 scale-110" : "text-slate-400 hover:text-white"
                    )}
                    onClick={toggleListening}
                  >
                    <Mic className={cn("w-5 h-5", isListening && "animate-pulse")} />
                  </Button>
                </div>
                <Button
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2 rounded-full h-auto transition-all"
                  onClick={handleGenerate}
                  disabled={loading || !prompt.trim()}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                  Generate Journey
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Itinerary Display Section */}
      <section className="flex-1 w-full mt-4">
        {loading ? (
          <div className="max-w-4xl mx-auto px-4 py-20 flex flex-col items-center justify-center space-y-6">
            <div className="relative">
              <div className="w-24 h-24 border-b-2 border-amber-500 rounded-full animate-spin" />
              <MapIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-amber-500 animate-pulse" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-display text-white mb-2">AI is weaving your story...</h2>
              <p className="text-slate-400">Finding the perfect rhythm between iconic gems and local secrets.</p>
            </div>
          </div>
        ) : activeItinerary ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full"
          >
            <BudgetPanel itinerary={activeItinerary} />
            <div className="max-w-4xl mx-auto px-4 mt-8 space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
                <div>
                  <h2 className="text-3xl font-display font-bold text-white">{activeItinerary.title}</h2>
                  <p className="text-slate-400">{activeItinerary.destination} • {activeItinerary.days.length} Days</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="border-white/10 text-white rounded-full hover:bg-white/5" 
                    onClick={() => {
                      if (!activeItinerary) return
                      const points = activeItinerary.days.flatMap(day => 
                        day.activities
                          .filter(a => a.lat && a.lng)
                          .map(a => ({ 
                            lat: a.lat, 
                            lng: a.lng, 
                            name: a.title,
                            day: day.day
                          }))
                      )
                      const params = new URLSearchParams({
                        points: JSON.stringify(points)
                      })
                      router.push(`/map?${params.toString()}`)
                    }}
                  >
                    <MapIcon className="w-4 h-4 mr-2" />
                    View on Map
                  </Button>
                  <Button 
                    className={cn(
                      "rounded-full font-bold",
                      activeItinerary.status === 'active' ? "bg-green-500/20 text-green-500 border border-green-500/50" : "bg-amber-500 text-slate-950"
                    )}
                    onClick={handleSave}
                    disabled={saving || activeItinerary.status === 'active'}
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Bookmark className="w-4 h-4 mr-2" />}
                    {activeItinerary.status === 'active' ? 'Saved' : 'Save to Profile'}
                  </Button>
                </div>
              </div>

              {activeItinerary.days.map((day, idx) => (
                <DayBlock key={day.date} day={day} index={idx} />
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-20 text-center">
            <div className="w-20 h-20 bg-slate-900 rounded-3xl mx-auto mb-6 flex items-center justify-center border border-white/5">
              <HistoryIcon className="w-8 h-8 text-slate-500" />
            </div>
            <h2 className="text-xl font-display text-slate-300">No active itinerary</h2>
            <p className="text-slate-500">The world is waiting for your next adventure.</p>
          </div>
        )}
      </section>
    </div>
  )
}
