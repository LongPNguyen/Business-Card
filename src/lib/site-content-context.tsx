'use client'

import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react'
import { createSupabaseBrowserClient, isSupabaseConfigured } from './supabase'

interface SiteContent {
  [key: string]: string
}

interface PendingChange {
  key: string
  value: string
  type: 'text' | 'image'
}

interface SiteContentContextType {
  content: SiteContent
  loading: boolean
  updateContent: (key: string, value: string, type?: 'text' | 'image') => Promise<void>
  getContent: <T extends string | null>(key: string, defaultValue: T) => T
  // Batch save functionality
  pendingChanges: Map<string, PendingChange>
  pendingChangeCount: number
  saveAllChanges: () => Promise<void>
  discardAllChanges: () => void
  saving: boolean
}

const SiteContentContext = createContext<SiteContentContextType>({
  content: {},
  loading: true,
  updateContent: async () => {},
  getContent: (key, defaultValue) => defaultValue,
  pendingChanges: new Map(),
  pendingChangeCount: 0,
  saveAllChanges: async () => {},
  discardAllChanges: () => {},
  saving: false,
})

export function useSiteContent() {
  return useContext(SiteContentContext)
}

const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pendingChanges, setPendingChanges] = useState<Map<string, PendingChange>>(new Map())
  // Store the original content before any edits for undo functionality
  const originalContent = useRef<SiteContent>({})
  const supabase = createSupabaseBrowserClient()

  useEffect(() => {
    const fetchContent = async () => {
      // TEMP FIX: Skip Supabase fetching entirely to show server-rendered content
      // The CLIENT_ID env var isn't being read correctly by the client bundle
      // TODO: Debug why NEXT_PUBLIC_CLIENT_ID isn't being inlined by Next.js
      console.log('[SiteContentProvider] Skipping Supabase fetch - using server-rendered defaults')
      setLoading(false)
      return

      // If Supabase is not configured, just use empty content (demo mode)
      if (!isSupabaseConfigured || !supabase) {
        setLoading(false)
        return
      }

      try {
        const { data, error } = await supabase!
          .from('site_content')
          .select('content_key, content_value')
          .eq('client_id', CLIENT_ID)

        if (error) throw error

        const contentMap: SiteContent = {}
        data?.forEach(item => {
          contentMap[item.content_key] = item.content_value || ''
        })
        setContent(contentMap)
        originalContent.current = { ...contentMap }
      } catch (error) {
        console.error('Error fetching site content:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchContent()
  }, [])

  // Update content locally (batch mode - doesn't save to DB immediately)
  const updateContent = useCallback(async (key: string, value: string, type: 'text' | 'image' = 'text') => {
    // Update local state immediately for UI responsiveness
    setContent(prev => ({ ...prev, [key]: value }))

    // Track as a pending change
    setPendingChanges(prev => {
      const newMap = new Map(prev)
      // Only track if value differs from original
      if (originalContent.current[key] !== value) {
        newMap.set(key, { key, value, type })
      } else {
        // If value is back to original, remove from pending
        newMap.delete(key)
      }
      return newMap
    })
  }, [])

  // Save all pending changes to database
  const saveAllChanges = useCallback(async () => {
    if (pendingChanges.size === 0) return

    // If Supabase is not configured, just update local state (demo mode)
    if (!isSupabaseConfigured || !supabase) {
      const changes = Array.from(pendingChanges.values())
      changes.forEach(change => {
        originalContent.current[change.key] = change.value
      })
      setPendingChanges(new Map())
      return
    }

    setSaving(true)
    try {
      const changes = Array.from(pendingChanges.values())

      // Batch upsert all changes
      const { error } = await supabase!
        .from('site_content')
        .upsert(
          changes.map(change => ({
            client_id: CLIENT_ID,
            content_key: change.key,
            content_type: change.type,
            content_value: change.value,
            updated_at: new Date().toISOString(),
          })),
          { onConflict: 'client_id,content_key' }
        )

      if (error) throw error

      // Update original content reference after successful save
      changes.forEach(change => {
        originalContent.current[change.key] = change.value
      })

      // Clear pending changes
      setPendingChanges(new Map())
    } catch (error) {
      console.error('Error saving changes:', error)
      throw error
    } finally {
      setSaving(false)
    }
  }, [pendingChanges, supabase])

  // Discard all pending changes and revert to original
  const discardAllChanges = useCallback(() => {
    // Revert content to original values
    setContent(prev => {
      const reverted = { ...prev }
      pendingChanges.forEach((change) => {
        if (originalContent.current[change.key] !== undefined) {
          reverted[change.key] = originalContent.current[change.key]
        } else {
          delete reverted[change.key]
        }
      })
      return reverted
    })

    // Clear pending changes
    setPendingChanges(new Map())
  }, [pendingChanges])

  const getContent = useCallback(<T extends string | null>(key: string, defaultValue: T): T => {
    return (content[key] ?? defaultValue) as T
  }, [content])

  return (
    <SiteContentContext.Provider
      value={{
        content,
        loading,
        updateContent,
        getContent,
        pendingChanges,
        pendingChangeCount: pendingChanges.size,
        saveAllChanges,
        discardAllChanges,
        saving,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  )
}
