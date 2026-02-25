'use client'

import { useAuth } from '@/lib/auth-context'
import { LogOut, LayoutDashboard, MoreHorizontal, X, Home } from 'lucide-react'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'

function Tooltip({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="group relative">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        {label}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
      </div>
    </div>
  )
}

function IconButton({
  onClick,
  children,
  className = ''
}: {
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-all duration-200 text-gray-400 hover:text-white hover:bg-white/10 ${className}`}
    >
      {children}
    </button>
  )
}

export function EditBar() {
  const { isEditMode, user, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const isOnDashboard = pathname.startsWith('/p2sadmin')

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!isEditMode) return null

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-[#0a0a0a]/90 backdrop-blur-xl border border-white/10 text-white px-2 py-2 rounded-2xl shadow-2xl flex items-center gap-1">
        {/* Status indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5">
          <div className="relative">
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            <div className="absolute inset-0 w-2 h-2 bg-emerald-500 rounded-full animate-ping opacity-75" />
          </div>
          <span className="text-xs font-medium text-gray-300">
            {isOnDashboard ? 'Dashboard' : 'Editing'}
          </span>
        </div>

        <div className="w-px h-5 bg-white/10" />

        {/* Action buttons */}
        <div className="flex items-center gap-0.5 px-1">
          {/* Home button - go to homepage */}
          {!isOnDashboard && pathname !== '/' && (
            <Tooltip label="Home">
              <IconButton onClick={() => router.push('/')}>
                <Home size={16} />
              </IconButton>
            </Tooltip>
          )}

          {/* Dashboard / Edit Website toggle */}
          {isOnDashboard ? (
            <Tooltip label="Edit Website">
              <IconButton onClick={() => router.push('/')}>
                <Home size={16} />
              </IconButton>
            </Tooltip>
          ) : (
            <Tooltip label="Dashboard">
              <IconButton onClick={() => router.push('/p2sadmin/dashboard')}>
                <LayoutDashboard size={16} />
              </IconButton>
            </Tooltip>
          )}

          {/* More menu */}
          <div className="relative" ref={menuRef}>
            <Tooltip label="More">
              <IconButton onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X size={16} /> : <MoreHorizontal size={16} />}
              </IconButton>
            </Tooltip>

            {menuOpen && (
              <div className="absolute bottom-full right-0 mb-2 w-56 bg-[#0a0a0a]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2">
                <div className="px-4 py-2 border-b border-white/10">
                  <p className="text-xs text-gray-500">Signed in as</p>
                  <p className="text-sm text-white truncate">{user?.email}</p>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      signOut()
                      setMenuOpen(false)
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <LogOut size={16} />
                    Exit Edit Mode
                  </button>
                </div>

                <div className="px-4 py-2 border-t border-white/10">
                  <p className="text-[10px] text-gray-500">
                    Tip: Shift+click links to navigate while editing
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
