'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Map as MapIcon, 
  Sparkles, 
  Compass, 
  User, 
  LayoutDashboard, 
  Menu,
  X
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

const navItems = [
  { name: 'Plan', href: '/plan', icon: Sparkles },
  { name: 'Map', href: '/map', icon: MapIcon },
  { name: 'Discover', href: '/discover', icon: Compass },
  { name: 'Profile', href: '/profile', icon: User },
]

export default function Navigation() {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)

  if (pathname === '/auth') return null

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col fixed left-0 top-0 h-screen bg-slate-950 border-r border-white/5 transition-all duration-300 z-50",
        isCollapsed ? "w-20" : "w-64"
      )}>
        <div className="p-6 flex items-center justify-between">
          {!isCollapsed && (
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                <Compass className="w-5 h-5 text-slate-950" />
              </div>
              <span className="font-display font-bold text-xl text-white tracking-widest">VOYAGER</span>
            </Link>
          )}
          <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white" onClick={() => setIsCollapsed(!isCollapsed)}>
            {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </Button>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-all group relative overflow-hidden",
                  isActive ? "text-amber-500 bg-amber-500/10" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive && "fill-amber-500/20")} />
                {!isCollapsed && <span className="font-medium tracking-wide">{item.name}</span>}
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-6 bg-amber-500 rounded-r-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Removed placeholder block */}
      </aside>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-slate-950/80 backdrop-blur-xl border-t border-white/10 px-4 py-2 flex justify-around items-center z-50">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl transition-all min-w-[64px]",
                isActive ? "text-amber-500" : "text-slate-500"
              )}
            >
              <div className="relative">
                <item.icon className={cn("w-6 h-6", isActive && "fill-amber-500/10")} />
                {isActive && (
                  <motion.div 
                    layoutId="active-dot"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-amber-500 rounded-full"
                  />
                )}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
