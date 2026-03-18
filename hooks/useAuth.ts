'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { storage } from '@/lib/storage'
import { User } from '@supabase/supabase-js'

const CACHE_KEY = 'trip_user_cache'

interface CachedUser {
  id: string
  email: string
  displayName: string
  avatarUrl: string
  expiresAt: number
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // 1. Check Cache first
    const cached = storage.get<CachedUser>(CACHE_KEY)
    if (cached && cached.expiresAt > Date.now()) {
      // Mock user from cache for instant load
      setUser({
        id: cached.id,
        email: cached.email,
        user_metadata: {
          full_name: cached.displayName,
          avatar_url: cached.avatarUrl,
        },
      } as any)
      setLoading(false)
    }

    // 2. Fetch real session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUser(session.user)
        updateCache(session.user)
      } else {
        setUser(null)
        storage.remove(CACHE_KEY)
      }
      setLoading(false)
    }

    getSession()

    // 3. Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user)
        updateCache(session.user)
      } else {
        setUser(null)
        storage.remove(CACHE_KEY)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const updateCache = (user: User) => {
    const cached: CachedUser = {
      id: user.id,
      email: user.email!,
      displayName: user.user_metadata.full_name || '',
      avatarUrl: user.user_metadata.avatar_url || '',
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }
    storage.set(CACHE_KEY, cached)
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    storage.remove(CACHE_KEY)
    setUser(null)
  }

  return { user, loading, signOut }
}
