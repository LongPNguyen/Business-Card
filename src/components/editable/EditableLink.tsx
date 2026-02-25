'use client'

import { useState, useRef, useEffect, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useSiteContent } from '@/lib/site-content-context'
import { X, ExternalLink, Link as LinkIcon } from 'lucide-react'

interface EditableLinkProps {
  contentKey: string
  href: string
  defaultText: string
  className?: string
  external?: boolean
  icon?: ReactNode
}

function EditLinkModal({
  isOpen,
  onClose,
  onSave,
  editText,
  setEditText,
  editHref,
  setEditHref,
  external,
}: {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  editText: string
  setEditText: (v: string) => void
  editHref: string
  setEditHref: (v: string) => void
  external?: boolean
}) {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Edit Link</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Button Text
            </label>
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="Button text"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <span className="flex items-center gap-1">
                <LinkIcon size={14} />
                Link URL
              </span>
            </label>
            <input
              type="text"
              value={editHref}
              onChange={(e) => setEditHref(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="https://example.com or /page"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use / for internal links (e.g., /menu) or full URL for external links
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="flex-1 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary font-medium"
          >
            Save
          </button>
        </div>

        {external && (
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <ExternalLink size={14} />
            <span>This link opens in a new tab</span>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export function EditableLink({
  contentKey,
  href,
  defaultText,
  className = '',
  external = false,
  icon,
}: EditableLinkProps) {
  const { isEditMode } = useAuth()
  const { getContent, updateContent } = useSiteContent()
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState('')
  const [editHref, setEditHref] = useState('')
  const [mounted, setMounted] = useState(false)

  const router = useRouter()
  const text = getContent(`${contentKey}.text`, defaultText)
  const linkHref = getContent(`${contentKey}.href`, href)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setEditText(text)
    setEditHref(linkHref)
  }, [text, linkHref])

  const handleSave = () => {
    updateContent(`${contentKey}.text`, editText, 'text')
    updateContent(`${contentKey}.href`, editHref, 'text')
    setIsEditing(false)
  }

  const handleClick = (e: React.MouseEvent) => {
    if (isEditMode) {
      e.preventDefault()
      e.stopPropagation()
      e.nativeEvent.stopImmediatePropagation()

      // Shift+click to navigate instead of edit
      if (e.shiftKey) {
        if (external || linkHref.startsWith('http') || linkHref.startsWith('mailto:') || linkHref.startsWith('tel:')) {
          window.open(linkHref, '_blank')
        } else {
          router.push(linkHref)
        }
        return
      }

      setIsEditing(true)
    }
  }

  // In view mode, render normal link
  if (!isEditMode) {
    if (external) {
      return (
        <a
          href={linkHref}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {icon}
          {text}
        </a>
      )
    }
    return (
      <Link href={linkHref} className={className}>
        {icon}
        {text}
      </Link>
    )
  }

  // In edit mode
  return (
    <>
      <button
        onClick={handleClick}
        className={`${className} cursor-pointer hover:outline hover:outline-2 hover:outline-dashed hover:outline-brand-primary hover:outline-offset-2 rounded`}
      >
        {icon}
        {text}
      </button>

      {mounted && (
        <EditLinkModal
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
          onSave={handleSave}
          editText={editText}
          setEditText={setEditText}
          editHref={editHref}
          setEditHref={setEditHref}
          external={external}
        />
      )}
    </>
  )
}
