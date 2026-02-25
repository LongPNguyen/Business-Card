'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase'
import { LogIn, Mail, Lock, AlertCircle, Eye, EyeOff, Settings } from 'lucide-react'

// Client ID for this site
const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''

// Super admin emails that can access any client site
const SUPER_ADMIN_EMAILS = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS?.split(',').map(e => e.trim().toLowerCase()) || []

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const router = useRouter()
  const supabase = createSupabaseBrowserClient()

  // Show setup message if Supabase is not configured
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Settings className="text-amber-600" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Setup Required</h1>
          <p className="text-gray-600 mb-6">
            The CMS requires Supabase to be configured. Please add your Supabase credentials to <code className="bg-gray-100 px-2 py-1 rounded">.env.local</code>
          </p>
          <div className="bg-gray-50 rounded-lg p-4 text-left text-sm font-mono text-gray-700">
            <p>NEXT_PUBLIC_SUPABASE_URL=...</p>
            <p>NEXT_PUBLIC_SUPABASE_ANON_KEY=...</p>
            <p>NEXT_PUBLIC_CLIENT_ID=...</p>
          </div>
        </div>
      </div>
    )
  }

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
      .eq('client_id', CLIENT_ID)
      .eq('user_id', userId)
      .single()

    return !!data
  }

  useEffect(() => {
    if (!supabase) {
      setCheckingAuth(false)
      return
    }
    // Check if already logged in and authorized
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const isAuthorized = await checkUserAuthorization(user.id, user.email)
        if (isAuthorized) {
          router.push('/p2sadmin/dashboard')
        } else {
          // User is logged in but not authorized for this client
          await supabase.auth.signOut()
          setCheckingAuth(false)
        }
      } else {
        setCheckingAuth(false)
      }
    }
    checkAuth()
  }, [router, supabase])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) {
      setError('Supabase is not configured')
      return
    }
    setError('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      if (data.user) {
        // Check if user is authorized for this client
        const isAuthorized = await checkUserAuthorization(data.user.id, data.user.email)
        if (!isAuthorized) {
          await supabase.auth.signOut()
          setError('You do not have access to this site\'s CMS')
          setLoading(false)
          return
        }
        router.push('/p2sadmin/dashboard')
      }
    } catch (err) {
      setError('An unexpected error occurred')
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-brand-text to-gray-800 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-text to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-2xl mb-4">
            <span className="text-white font-bold text-2xl">P2S</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Post2Site CMS</h1>
          <p className="text-gray-400 mt-2">Sign in to manage your site</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <AlertCircle size={20} />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition-all text-gray-900 placeholder:text-gray-500"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-11 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition-all text-gray-900 placeholder:text-gray-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-brand-primary text-white py-3 px-4 rounded-lg font-semibold hover:bg-brand-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <LogIn size={20} />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" className="text-sm text-gray-500 hover:text-brand-primary transition-colors">
              &larr; Back to website
            </a>
          </div>
        </div>

        <p className="text-center text-gray-500 text-sm mt-8">
          Powered by Post2Site
        </p>
      </div>
    </div>
  )
}
