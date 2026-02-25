import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Check if Supabase is configured
export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey)
}

// Browser client for client-side usage
export function createSupabaseBrowserClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

// Direct client export for server-side/API usage
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Types for Origin Coi Nguon
export interface InstagramPost {
  id: string
  image_url: string
  local_image?: string
  caption: string
  permalink: string
  timestamp: string
  created_at?: string
}

export interface MenuItem {
  id: string
  category: string
  name: string
  name_vn?: string
  description: string
  price: number
  status?: string
  image_url?: string
  is_available: boolean
  is_featured: boolean
  sort_order: number
  created_at?: string
}

export interface BusinessInfo {
  id: string
  key: string
  value: string
  updated_at?: string
}

// Legacy types used by admin pages
export interface Event {
  id: string
  title: string
  description: string
  date: string
  start_time?: string
  end_time?: string
  location?: string
  address?: string
  status?: string
  source?: string
  image_url?: string
  is_active: boolean
  created_at?: string
}

export interface SpecialFeature {
  id: string
  title: string
  description: string
  icon?: string
  image_url?: string
  link_url?: string
  link_text?: string
  is_active: boolean
  sort_order: number
  created_at?: string
}
