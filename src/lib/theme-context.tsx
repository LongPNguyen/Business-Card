'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { createSupabaseBrowserClient, isSupabaseConfigured } from './supabase'

const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''

// Default colors (Dragon Wagon's current colors as fallback)
const DEFAULT_THEME = {
  colors: {
    primary: '#D62828',
    secondary: '#F77F00',
    accent: '#FCBF49',
    background: '#FAF9F6',
    text: '#1D1D1D',
  },
  vibe: {
    keywords: ['vibrant', 'playful', 'bold'],
    mood: 'energetic' as const,
    temperature: 'warm' as const,
  },
  typography: {
    headingStyle: 'bold-sans' as const,
    bodyStyle: 'clean-sans' as const,
  },
  layout: {
    density: 'balanced' as const,
    style: 'bold' as const,
    imageEmphasis: 'high' as const,
  },
}

export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
}

export interface Theme {
  colors: ThemeColors
  vibe: {
    keywords: string[]
    mood: 'energetic' | 'calm' | 'bold' | 'elegant' | 'playful' | 'professional'
    temperature: 'warm' | 'cool' | 'neutral'
  }
  typography: {
    headingStyle: 'bold-sans' | 'elegant-serif' | 'playful-rounded' | 'modern-geometric' | 'hand-written'
    bodyStyle: 'clean-sans' | 'readable-serif' | 'modern-sans'
  }
  layout: {
    density: 'spacious' | 'balanced' | 'compact'
    style: 'minimal' | 'editorial' | 'bold' | 'classic'
    imageEmphasis: 'high' | 'medium' | 'low'
  }
  isLoading: boolean
}

const ThemeContext = createContext<Theme>({ ...DEFAULT_THEME, isLoading: true })

export function useTheme() {
  return useContext(ThemeContext)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>({ ...DEFAULT_THEME, isLoading: true })
  const supabase = createSupabaseBrowserClient()

  useEffect(() => {
    async function loadTheme() {
      // TEMP FIX: Skip Supabase fetching - the CLIENT_ID isn't being inlined correctly
      // The site already has custom colors in globals.css, no need to fetch from DB
      console.log('[ThemeProvider] Skipping Supabase fetch - using CSS-defined theme')
      setTheme({ ...DEFAULT_THEME, isLoading: false })
      return

      // If Supabase is not configured, use default theme
      if (!isSupabaseConfigured || !supabase) {
        setTheme({ ...DEFAULT_THEME, isLoading: false })
        return
      }

      try {
        // Fetch client's aesthetic profile
        const { data: client, error } = await supabase!
          .from('clients')
          .select('aesthetic_profile')
          .eq('id', CLIENT_ID)
          .single()

        if (error) {
          console.error('Error loading theme:', error)
          setTheme({ ...DEFAULT_THEME, isLoading: false })
          return
        }

        const profile = client?.aesthetic_profile

        if (profile?.colors) {
          setTheme({
            colors: {
              primary: profile.colors.primary || DEFAULT_THEME.colors.primary,
              secondary: profile.colors.secondary || DEFAULT_THEME.colors.secondary,
              accent: profile.colors.accent || DEFAULT_THEME.colors.accent,
              background: profile.colors.background || DEFAULT_THEME.colors.background,
              text: profile.colors.text || DEFAULT_THEME.colors.text,
            },
            vibe: profile.vibe || DEFAULT_THEME.vibe,
            typography: profile.typography || DEFAULT_THEME.typography,
            layout: profile.layout || DEFAULT_THEME.layout,
            isLoading: false,
          })
        } else {
          setTheme({ ...DEFAULT_THEME, isLoading: false })
        }
      } catch (err) {
        console.error('Error loading theme:', err)
        setTheme({ ...DEFAULT_THEME, isLoading: false })
      }
    }

    loadTheme()
  }, [supabase])

  // Inject CSS variables when theme changes
  useEffect(() => {
    if (!theme.isLoading) {
      const root = document.documentElement
      root.style.setProperty('--color-primary', theme.colors.primary)
      root.style.setProperty('--color-secondary', theme.colors.secondary)
      root.style.setProperty('--color-accent', theme.colors.accent)
      root.style.setProperty('--color-background', theme.colors.background)
      root.style.setProperty('--color-text', theme.colors.text)
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  )
}

// Helper to get CSS variable reference
export function themeColor(color: keyof ThemeColors): string {
  return `var(--color-${color})`
}
