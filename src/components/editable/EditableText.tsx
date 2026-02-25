'use client'

import { useState, useRef, useEffect, KeyboardEvent } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useSiteContent } from '@/lib/site-content-context'

interface EditableTextProps {
  contentKey: string
  defaultValue: string
  className?: string
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div'
  multiline?: boolean
}

export function EditableText({
  contentKey,
  defaultValue,
  className = '',
  as = 'span',
  multiline = false,
}: EditableTextProps) {
  const { isEditMode } = useAuth()
  const { getContent, updateContent } = useSiteContent()
  const [isEditing, setIsEditing] = useState(false)
  const elementRef = useRef<HTMLElement | null>(null)
  const originalValue = useRef<string>('')

  const value = getContent(contentKey, defaultValue)

  // Update content when value changes from external source
  useEffect(() => {
    if (elementRef.current && !isEditing) {
      elementRef.current.textContent = value
    }
  }, [value, isEditing])

  const handleStartEdit = (e: React.MouseEvent) => {
    // Prevent navigation if inside a link
    e.preventDefault()
    e.stopPropagation()
    // Also stop native event for extra safety with anchor tags
    e.nativeEvent.stopImmediatePropagation()

    if (elementRef.current) {
      originalValue.current = elementRef.current.textContent || ''
      setIsEditing(true)
      // Use setTimeout to ensure the element is focusable
      setTimeout(() => {
        if (elementRef.current) {
          elementRef.current.focus()
          // Select all text
          const range = document.createRange()
          range.selectNodeContents(elementRef.current)
          const selection = window.getSelection()
          selection?.removeAllRanges()
          selection?.addRange(range)
        }
      }, 0)
    }
  }

  const handleSave = () => {
    if (elementRef.current) {
      const newValue = elementRef.current.textContent || ''
      updateContent(contentKey, newValue)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    if (elementRef.current) {
      elementRef.current.textContent = originalValue.current
      setIsEditing(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      handleCancel()
    }
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault()
      handleSave()
    }
  }

  const handleBlur = () => {
    if (isEditing) {
      handleSave()
    }
  }

  if (!isEditMode) {
    const Tag = as
    return <Tag className={className}>{value}</Tag>
  }

  const Tag = as

  return (
    <Tag
      ref={elementRef as React.RefObject<never>}
      contentEditable={isEditing}
      suppressContentEditableWarning
      onClick={!isEditing ? handleStartEdit : undefined}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`
        ${className}
        ${isEditing
          ? 'outline outline-2 outline-brand-primary outline-offset-2 rounded bg-white/10'
          : 'cursor-pointer hover:outline hover:outline-2 hover:outline-dashed hover:outline-brand-primary hover:outline-offset-2 rounded'
        }
        transition-all
      `}
      style={isEditing ? { minWidth: '50px' } : undefined}
    >
      {value}
    </Tag>
  )
}
