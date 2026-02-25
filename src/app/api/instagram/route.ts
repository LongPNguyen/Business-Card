import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { supabase, InstagramPost } from '@/lib/supabase'

/**
 * Instagram Posts API
 * 
 * Tries to fetch from Supabase first, falls back to local JSON file.
 * This enables real-time syncing while maintaining offline capability.
 * 
 * GET /api/instagram
 * Returns: { posts: InstagramPost[], lastSync: string, source: string }
 */

export const revalidate = 300 // Cache for 5 minutes

export async function GET() {
  try {
    // Try Supabase first
    const { data: supabasePosts, error } = await supabase
      .from('instagram_posts')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(12)

    if (!error && supabasePosts && supabasePosts.length > 0) {
      const posts = supabasePosts.map(p => ({
        id: p.id,
        imageUrl: p.image_url,
        localImage: p.local_image,
        caption: p.caption,
        permalink: p.permalink,
        timestamp: p.timestamp,
      }))

      return NextResponse.json({
        posts,
        lastSync: new Date().toISOString(),
        source: 'supabase',
        handle: 'origin_coinguon',
      })
    }

    // Fall back to local JSON
    const dataPath = path.join(process.cwd(), 'data', 'instagram-posts.json')
    
    try {
      const raw = await fs.readFile(dataPath, 'utf-8')
      const data = JSON.parse(raw)
      return NextResponse.json({
        ...data,
        source: 'local',
      })
    } catch {
      return NextResponse.json({
        posts: [],
        lastSync: null,
        source: 'none',
        message: 'No Instagram data available. Set up Supabase or add local JSON.',
      })
    }
  } catch (error) {
    console.error('Instagram API error:', error)
    return NextResponse.json(
      { error: 'Failed to load Instagram data' },
      { status: 500 }
    )
  }
}
