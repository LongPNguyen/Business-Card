'use client'

import { useState, useEffect } from 'react'

interface InstagramPost {
  id: string
  imageUrl: string
  caption: string
  permalink: string
  timestamp: string
  localImage?: string
}

interface InstagramData {
  posts: InstagramPost[]
  lastSync: string | null
  source?: string
  handle?: string
  followerCount?: string
}

/**
 * InstagramFeed - Modern Instagram grid with real posts from API.
 * Falls back to local images if Supabase isn't set up.
 */
export default function InstagramFeed({ maxPosts = 8 }: { maxPosts?: number }) {
  const [data, setData] = useState<InstagramData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/instagram')
      .then(res => res.json())
      .then((d: InstagramData) => {
        setData(d)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const hasPosts = data?.posts && data.posts.length > 0
  const posts = hasPosts ? data!.posts.slice(0, maxPosts) : null

  // Loading skeleton
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {Array.from({ length: maxPosts }).map((_, i) => (
          <div 
            key={i} 
            className="aspect-square bg-[#2C1810]/50 rounded-2xl animate-pulse"
            style={{ animationDelay: `${i * 100}ms` }}
          />
        ))}
      </div>
    )
  }

  // No posts fallback
  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[#E8D5B7]/70">
          Follow us on Instagram for the latest updates
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      {posts.map((post, index) => (
        <a
          key={post.id}
          href={post.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="aspect-square overflow-hidden rounded-2xl group relative bg-[#2C1810]/30"
          style={{ 
            animationDelay: `${index * 50}ms`,
          }}
        >
          {/* Image */}
          <img
            src={post.localImage || post.imageUrl}
            alt={post.caption?.slice(0, 100) || 'Instagram post'}
            className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
            loading="lazy"
          />
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
            {/* Caption preview */}
            {post.caption && (
              <p className="text-white text-sm line-clamp-3 mb-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                {post.caption.slice(0, 120)}...
              </p>
            )}
            
            {/* Instagram icon */}
            <div className="flex items-center gap-2 text-white/80 text-xs transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
              <span>View on Instagram</span>
            </div>
          </div>

          {/* Corner badge for featured posts */}
          {index === 0 && (
            <div className="absolute top-3 left-3 px-2 py-1 bg-[#D4A574] text-[#3D2314] text-xs font-semibold rounded-full">
              Latest
            </div>
          )}
        </a>
      ))}
    </div>
  )
}
