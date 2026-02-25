'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase'
import { siteConfig } from '@/lib/site-config'
import { User } from '@supabase/supabase-js'

// Super admin emails that can access any client site
const SUPER_ADMIN_EMAILS = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS?.split(',').map(e => e.trim().toLowerCase()) || []

import {
  LayoutDashboard,
  UtensilsCrossed,
  Calendar,
  Sparkles,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/p2sadmin/dashboard', icon: LayoutDashboard },
  { name: 'Menu Items', href: '/p2sadmin/menu', icon: UtensilsCrossed },
  { name: 'Events', href: '/p2sadmin/events', icon: Calendar },
  { name: 'Features', href: '/p2sadmin/features', icon: Sparkles },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createSupabaseBrowserClient()
  const { colors, name, clientId } = siteConfig

  // Check if user is authorized to access this client's CMS
  const checkUserAuthorization = async (userId: string, userEmail: string | undefined): Promise<boolean> => {
    // Super admins can access any client
    if (userEmail && SUPER_ADMIN_EMAILS.includes(userEmail.toLowerCase())) {
      return true
    }

    if (!supabase) return false

    // Check if user is linked to this client
    const { data } = await supabase
      .from('client_users')
      .select('id')
      .eq('client_id', clientId)
      .eq('user_id', userId)
      .single()

    return !!data
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      if (pathname !== '/p2sadmin') {
        router.push('/p2sadmin')
      }
      return
    }

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        // Verify user is authorized for this client
        const isAuthorized = await checkUserAuthorization(user.id, user.email)
        if (!isAuthorized) {
          await supabase.auth.signOut()
          router.push('/p2sadmin')
          setLoading(false)
          return
        }
      }

      setUser(user)
      setLoading(false)

      // If not logged in and not on login page, redirect to login
      if (!user && pathname !== '/p2sadmin') {
        router.push('/p2sadmin')
      }
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const isAuthorized = await checkUserAuthorization(session.user.id, session.user.email)
          if (!isAuthorized) {
            await supabase.auth.signOut()
            setUser(null)
            router.push('/p2sadmin')
            return
          }
        }
        setUser(session?.user ?? null)
        if (event === 'SIGNED_OUT') {
          router.push('/p2sadmin')
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [pathname, router, supabase])

  const handleSignOut = () => {
    if (supabase) {
      supabase.auth.signOut().catch(() => {}) // Ignore abort errors
    }
    router.replace('/p2sadmin')
  }

  // Show login page without sidebar
  if (pathname === '/p2sadmin') {
    return <>{children}</>
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div
          className="animate-spin rounded-full h-12 w-12 border-b-2"
          style={{ borderColor: colors.primary }}
        ></div>
      </div>
    )
  }

  // If no user and not loading, they'll be redirected
  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: colors.dark }}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-700">
          <span className="text-white font-bold text-lg">Post2Site CMS</span>
          <button
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
                style={isActive ? { backgroundColor: colors.primary } : {}}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon size={20} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <div className="text-sm text-gray-400 mb-2 truncate">
            {user.email}
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-gray-300 hover:text-white text-sm"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white shadow-sm">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              className="lg:hidden text-gray-600 hover:text-gray-900"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="text-lg font-semibold text-gray-900">
              {name}
            </div>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
