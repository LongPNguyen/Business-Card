'use client'

import { useState, useRef } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useSiteContent } from '@/lib/site-content-context'
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase'
import { Upload, ImageIcon } from 'lucide-react'

interface EditableImageProps {
  contentKey: string
  defaultSrc: string
  alt: string
  className?: string
  containerClassName?: string
  width?: number
  height?: number
  showPlaceholder?: boolean // If false, won't show placeholder image when no image is set (useful for background images)
}

const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''

export function EditableImage({
  contentKey,
  defaultSrc,
  alt,
  className = '',
  containerClassName = '',
  width,
  height,
  showPlaceholder = true,
}: EditableImageProps) {
  const { isEditMode } = useAuth()
  const { getContent, updateContent } = useSiteContent()
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createSupabaseBrowserClient()

  const src = getContent(contentKey, defaultSrc)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      // If Supabase is not configured, use data URL (demo mode)
      if (!isSupabaseConfigured || !supabase) {
        const reader = new FileReader()
        reader.onload = async (event) => {
          const dataUrl = event.target?.result as string
          await updateContent(contentKey, dataUrl, 'image')
          setUploading(false)
        }
        reader.readAsDataURL(file)
        return
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `${CLIENT_ID}/content/${contentKey.replace(/\./g, '-')}-${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('client-images')
        .upload(fileName, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('client-images')
        .getPublicUrl(fileName)

      await updateContent(contentKey, publicUrl, 'image')
    } catch (error: unknown) {
      const err = error as { message?: string; statusCode?: number }
      console.error('Error uploading image:', err)
      console.error('Bucket: client-images, Path:', `${CLIENT_ID}/content/${contentKey.replace(/\./g, '-')}`)
      alert(`Failed to upload image: ${err?.message || 'Unknown error'}`)
    } finally {
      setUploading(false)
    }
  }

  if (!isEditMode) {
    // If no image and showPlaceholder is false, don't render anything
    if (!src && !showPlaceholder) {
      return null
    }
    // If no image but showPlaceholder is true, show the default or nothing
    if (!src) {
      return null
    }
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        width={width}
        height={height}
      />
    )
  }

  // For background images (showPlaceholder=false), show a floating edit button when no image
  if (!src && !showPlaceholder) {
    return (
      <div className={containerClassName}>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="absolute top-4 right-4 z-10 bg-white/90 hover:bg-white text-gray-700 px-3 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium transition-colors"
        >
          {uploading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 border-t-transparent" />
          ) : (
            <>
              <Upload size={16} />
              Add Background Image
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    )
  }

  return (
    <div
      className={`relative group cursor-pointer ${containerClassName}`}
      onClick={() => fileInputRef.current?.click()}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className={className}
          width={width}
          height={height}
        />
      ) : (
        <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
          <ImageIcon size={48} className="text-gray-400" />
        </div>
      )}

      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
        {uploading ? (
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent" />
        ) : (
          <div className="text-white flex flex-col items-center gap-2">
            <Upload size={24} />
            <span className="text-sm font-medium">Click to {src ? 'change' : 'upload'}</span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
