'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

interface EditModeLinkProps {
  href: string
  children: ReactNode
  className?: string
  external?: boolean
}

/**
 * A link wrapper that disables navigation in edit mode.
 * In edit mode: Shift+click to navigate, regular click does nothing.
 * In view mode: Normal link behavior.
 */
export function EditModeLink({
  href,
  children,
  className = '',
  external = false,
}: EditModeLinkProps) {
  const { isEditMode } = useAuth()
  const router = useRouter()

  const handleClick = (e: React.MouseEvent) => {
    if (isEditMode) {
      e.preventDefault()
      e.stopPropagation()
      e.nativeEvent.stopImmediatePropagation()

      // Shift+click to navigate
      if (e.shiftKey) {
        if (external || href.startsWith('http')) {
          window.open(href, '_blank')
        } else if (href.startsWith('mailto:') || href.startsWith('tel:')) {
          window.location.href = href
        } else {
          router.push(href)
        }
      }
    }
  }

  // Determine if this is an external link
  const isExternal = external || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')

  if (isExternal) {
    return (
      <a
        href={href}
        onClick={handleClick}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={`${className} ${isEditMode ? 'cursor-default' : ''}`}
      >
        {children}
      </a>
    )
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`${className} ${isEditMode ? 'cursor-default' : ''}`}
    >
      {children}
    </Link>
  )
}
