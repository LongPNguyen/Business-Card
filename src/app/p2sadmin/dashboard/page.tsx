'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import {
  Palette,
  Save,
  ArrowLeft,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  Check,
  Home,
} from 'lucide-react'

const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''

interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
  pink?: string
}

interface SiteSettings {
  showSpecialFeature: boolean
  specialFeatureBackground: string
}

const DEFAULT_COLORS: ThemeColors = {
  primary: '#D62828',
  secondary: '#F77F00',
  accent: '#FCBF49',
  background: '#FAF9F6',
  text: '#1D1D1D',
  pink: '#EC4899',
}

const COLOR_PRESETS = [
  { name: 'Dragon Wagon (Current)', colors: { primary: '#D62828', secondary: '#F77F00', accent: '#FCBF49', background: '#FAF9F6', text: '#1D1D1D', pink: '#EC4899' } },
  { name: 'Ocean Blue', colors: { primary: '#0077B6', secondary: '#00B4D8', accent: '#90E0EF', background: '#F8FAFC', text: '#1E293B', pink: '#EC4899' } },
  { name: 'Forest Green', colors: { primary: '#2D6A4F', secondary: '#40916C', accent: '#95D5B2', background: '#F0FDF4', text: '#1C1917', pink: '#EC4899' } },
  { name: 'Royal Purple', colors: { primary: '#7C3AED', secondary: '#A78BFA', accent: '#DDD6FE', background: '#FAF5FF', text: '#1F2937', pink: '#EC4899' } },
  { name: 'Sunset', colors: { primary: '#EA580C', secondary: '#FB923C', accent: '#FED7AA', background: '#FFFBEB', text: '#1C1917', pink: '#EC4899' } },
]

const BACKGROUND_PRESETS = [
  { name: 'Pink', color: '#EC4899' },
  { name: 'Red', color: '#D62828' },
  { name: 'Orange', color: '#F77F00' },
  { name: 'Yellow', color: '#FCBF49' },
  { name: 'Green', color: '#22C55E' },
  { name: 'Blue', color: '#3B82F6' },
  { name: 'Purple', color: '#8B5CF6' },
  { name: 'Dark', color: '#1D1D1D' },
]

function ColorPicker({
  label,
  value,
  onChange
}: {
  label: string
  value: string
  onChange: (color: string) => void
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded cursor-pointer border-2 border-gray-200"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-24 px-2 py-1 text-sm border border-gray-300 rounded font-mono"
        />
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { user, isEditMode, loading: authLoading } = useAuth()
  const router = useRouter()
  const supabase = createSupabaseBrowserClient()

  const [colors, setColors] = useState<ThemeColors>(DEFAULT_COLORS)
  const [settings, setSettings] = useState<SiteSettings>({
    showSpecialFeature: true,
    specialFeatureBackground: '#EC4899',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  // Redirect if not logged in or Supabase not configured
  useEffect(() => {
    if (!isSupabaseConfigured) {
      router.push('/p2sadmin')
      return
    }
    if (!authLoading && !user) {
      router.push('/p2sadmin')
    }
  }, [user, authLoading, router])

  // Load current theme and settings
  useEffect(() => {
    async function loadSettings() {
      if (!supabase) {
        setLoading(false)
        return
      }
      try {
        const { data: client, error } = await supabase
          .from('clients')
          .select('aesthetic_profile, site_settings')
          .eq('id', CLIENT_ID)
          .single()

        if (error) throw error

        if (client?.aesthetic_profile?.colors) {
          setColors({
            ...DEFAULT_COLORS,
            ...client.aesthetic_profile.colors,
          })
        }

        if (client?.site_settings) {
          setSettings({
            showSpecialFeature: client.site_settings.showSpecialFeature ?? true,
            specialFeatureBackground: client.site_settings.specialFeatureBackground || '#EC4899',
          })
        }
      } catch (error) {
        console.error('Error loading settings:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadSettings()
    }
  }, [user, supabase])

  const handleSave = async () => {
    if (!supabase) return

    setSaving(true)
    setSaved(false)

    try {
      // Get current aesthetic_profile to preserve other settings
      const { data: client } = await supabase
        .from('clients')
        .select('aesthetic_profile')
        .eq('id', CLIENT_ID)
        .single()

      const updatedProfile = {
        ...(client?.aesthetic_profile || {}),
        colors,
      }

      const { error } = await supabase
        .from('clients')
        .update({
          aesthetic_profile: updatedProfile,
          site_settings: settings,
        })
        .eq('id', CLIENT_ID)

      if (error) throw error

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)

      // Update CSS variables immediately
      const root = document.documentElement
      root.style.setProperty('--color-primary', colors.primary)
      root.style.setProperty('--color-secondary', colors.secondary)
      root.style.setProperty('--color-accent', colors.accent)
      root.style.setProperty('--color-background', colors.background)
      root.style.setProperty('--color-text', colors.text)
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setColors(preset.colors)
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={20} />
                <span>Back to Site</span>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-bold text-gray-900">Site Settings</h1>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                saved
                  ? 'bg-green-500 text-white'
                  : 'bg-brand-primary text-white hover:bg-brand-secondary'
              } disabled:opacity-50`}
            >
              {saving ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : saved ? (
                <Check size={18} />
              ) : (
                <Save size={18} />
              )}
              {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Theme Colors */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-brand-primary/10 rounded-lg">
                  <Palette className="text-brand-primary" size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Theme Colors</h2>
                  <p className="text-sm text-gray-500">Customize your site's color scheme</p>
                </div>
              </div>

              {/* Color Presets */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(preset)}
                      className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                    >
                      <div className="flex -space-x-1">
                        <div
                          className="w-4 h-4 rounded-full border border-white"
                          style={{ backgroundColor: preset.colors.primary }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-white"
                          style={{ backgroundColor: preset.colors.secondary }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-white"
                          style={{ backgroundColor: preset.colors.accent }}
                        />
                      </div>
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Individual Colors */}
              <div className="space-y-3">
                <ColorPicker
                  label="Primary Color"
                  value={colors.primary}
                  onChange={(c) => setColors({ ...colors, primary: c })}
                />
                <ColorPicker
                  label="Secondary Color"
                  value={colors.secondary}
                  onChange={(c) => setColors({ ...colors, secondary: c })}
                />
                <ColorPicker
                  label="Accent Color"
                  value={colors.accent}
                  onChange={(c) => setColors({ ...colors, accent: c })}
                />
                <ColorPicker
                  label="Background Color"
                  value={colors.background}
                  onChange={(c) => setColors({ ...colors, background: c })}
                />
                <ColorPicker
                  label="Text Color"
                  value={colors.text}
                  onChange={(c) => setColors({ ...colors, text: c })}
                />
              </div>
            </div>

            {/* Special Feature Section */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-pink-100 rounded-lg">
                  <Sparkles className="text-pink-500" size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Special Feature Section</h2>
                  <p className="text-sm text-gray-500">Control the pink trinket box section on the shop page</p>
                </div>
              </div>

              {/* Show/Hide Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
                <div className="flex items-center gap-3">
                  {settings.showSpecialFeature ? (
                    <Eye className="text-green-600" size={20} />
                  ) : (
                    <EyeOff className="text-gray-400" size={20} />
                  )}
                  <div>
                    <p className="font-medium text-gray-900">Show Special Feature</p>
                    <p className="text-sm text-gray-500">
                      {settings.showSpecialFeature ? 'Visible on the shop page' : 'Hidden from visitors'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, showSpecialFeature: !settings.showSpecialFeature })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showSpecialFeature ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showSpecialFeature ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Section Background Color
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {BACKGROUND_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => setSettings({ ...settings, specialFeatureBackground: preset.color })}
                      className={`w-8 h-8 rounded-lg border-2 transition-all ${
                        settings.specialFeatureBackground === preset.color
                          ? 'border-gray-900 scale-110'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.color }}
                      title={preset.name}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.specialFeatureBackground}
                    onChange={(e) => setSettings({ ...settings, specialFeatureBackground: e.target.value })}
                    className="w-10 h-10 rounded cursor-pointer border-2 border-gray-200"
                  />
                  <input
                    type="text"
                    value={settings.specialFeatureBackground}
                    onChange={(e) => setSettings({ ...settings, specialFeatureBackground: e.target.value })}
                    className="w-28 px-2 py-1 text-sm border border-gray-300 rounded font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Preview & Quick Links */}
          <div className="space-y-6">
            {/* Color Preview */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-4">Preview</h3>
              <div className="space-y-3">
                <div
                  className="p-4 rounded-lg text-white font-medium"
                  style={{ backgroundColor: colors.primary }}
                >
                  Primary Button
                </div>
                <div
                  className="p-4 rounded-lg text-white font-medium"
                  style={{ backgroundColor: colors.secondary }}
                >
                  Secondary Button
                </div>
                <div
                  className="p-4 rounded-lg font-medium"
                  style={{ backgroundColor: colors.accent, color: colors.text }}
                >
                  Accent Element
                </div>
                <div
                  className="p-4 rounded-lg border"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <p className="font-bold">Sample Text</p>
                  <p className="text-sm opacity-75">This is how your text will look</p>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Links</h3>
              <div className="space-y-2">
                <Link
                  href="/"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Home size={18} className="text-gray-400" />
                  <span className="text-gray-700">Home Page</span>
                </Link>
              </div>
              <p className="text-xs text-gray-400 mt-4">
                More pages will appear here as they are created.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
