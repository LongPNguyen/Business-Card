'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { useAuth } from '@/lib/auth-context'
import { useSiteContent } from '@/lib/site-content-context'
import {
  X,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  Clock,
  Calendar,
  Heart,
  Star,
  ShoppingBag,
  ShoppingCart,
  Utensils,
  Coffee,
  Pizza,
  Truck,
  Home,
  User,
  Users,
  Settings,
  Search,
  Menu,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Link as LinkIcon,
  Image as ImageIcon,
  Camera,
  Gift,
  Sparkles,
  Flame,
  Leaf,
  Sun,
  Moon,
  Music,
  Play,
  Pause,
  Volume2,
  Bell,
  MessageCircle,
  Send,
  Share2,
  Download,
  Upload,
  Check,
  Plus,
  Minus,
  X as XIcon,
  LucideIcon,
} from 'lucide-react'

// Map of available icons
const iconMap: Record<string, LucideIcon> = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  youtube: Youtube,
  linkedin: Linkedin,
  mail: Mail,
  phone: Phone,
  'map-pin': MapPin,
  clock: Clock,
  calendar: Calendar,
  heart: Heart,
  star: Star,
  'shopping-bag': ShoppingBag,
  'shopping-cart': ShoppingCart,
  utensils: Utensils,
  coffee: Coffee,
  pizza: Pizza,
  truck: Truck,
  home: Home,
  user: User,
  users: Users,
  settings: Settings,
  search: Search,
  menu: Menu,
  'arrow-right': ArrowRight,
  'arrow-left': ArrowLeft,
  'chevron-right': ChevronRight,
  'chevron-left': ChevronLeft,
  'external-link': ExternalLink,
  link: LinkIcon,
  image: ImageIcon,
  camera: Camera,
  gift: Gift,
  sparkles: Sparkles,
  flame: Flame,
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  music: Music,
  play: Play,
  pause: Pause,
  volume: Volume2,
  bell: Bell,
  message: MessageCircle,
  send: Send,
  share: Share2,
  download: Download,
  upload: Upload,
  check: Check,
  plus: Plus,
  minus: Minus,
  x: XIcon,
}

const iconCategories = {
  'Social': ['instagram', 'facebook', 'twitter', 'youtube', 'linkedin'],
  'Contact': ['mail', 'phone', 'map-pin', 'clock', 'calendar'],
  'Actions': ['heart', 'star', 'share', 'send', 'download', 'upload'],
  'Shopping': ['shopping-bag', 'shopping-cart', 'gift'],
  'Food': ['utensils', 'coffee', 'pizza', 'truck'],
  'Navigation': ['home', 'menu', 'search', 'arrow-right', 'arrow-left', 'chevron-right', 'chevron-left', 'external-link', 'link'],
  'People': ['user', 'users', 'message', 'bell'],
  'Media': ['image', 'camera', 'music', 'play', 'pause', 'volume'],
  'Misc': ['sparkles', 'flame', 'leaf', 'sun', 'moon', 'settings', 'check', 'plus', 'minus', 'x'],
}

interface EditableIconProps {
  contentKey: string
  defaultIcon: string
  size?: number
  className?: string
}

function IconPickerModal({
  isOpen,
  onClose,
  onSelect,
  currentIcon,
}: {
  isOpen: boolean
  onClose: () => void
  onSelect: (icon: string) => void
  currentIcon: string
}) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [searchTerm, setSearchTerm] = useState('')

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

  const filteredIcons = searchTerm
    ? Object.keys(iconMap).filter(name => name.includes(searchTerm.toLowerCase()))
    : null

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[calc(100vh-2rem)] overflow-y-auto flex flex-col"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Choose Icon</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search icons..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
            autoFocus
          />
        </div>

        {/* Icon Grid */}
        <div className="overflow-y-auto flex-1">
          {filteredIcons ? (
            <div className="grid grid-cols-6 gap-2">
              {filteredIcons.map((iconName) => {
                const IconComponent = iconMap[iconName]
                return (
                  <button
                    key={iconName}
                    onClick={() => {
                      onSelect(iconName)
                      onClose()
                    }}
                    className={`p-3 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center ${
                      currentIcon === iconName ? 'bg-brand-primary/10 ring-2 ring-brand-primary' : ''
                    }`}
                    title={iconName}
                  >
                    <IconComponent size={20} className="text-gray-700" />
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(iconCategories).map(([category, icons]) => (
                <div key={category}>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">{category}</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {icons.map((iconName) => {
                      const IconComponent = iconMap[iconName]
                      if (!IconComponent) return null
                      return (
                        <button
                          key={iconName}
                          onClick={() => {
                            onSelect(iconName)
                            onClose()
                          }}
                          className={`p-3 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center ${
                            currentIcon === iconName ? 'bg-brand-primary/10 ring-2 ring-brand-primary' : ''
                          }`}
                          title={iconName}
                        >
                          <IconComponent size={20} className="text-gray-700" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Current selection */}
        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            Selected: <span className="font-medium text-gray-700">{currentIcon}</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export function EditableIcon({
  contentKey,
  defaultIcon,
  size = 24,
  className = '',
}: EditableIconProps) {
  const { isEditMode } = useAuth()
  const { getContent, updateContent } = useSiteContent()
  const [isEditing, setIsEditing] = useState(false)
  const [mounted, setMounted] = useState(false)

  const iconName = getContent(contentKey, defaultIcon)
  const IconComponent = iconMap[iconName] || iconMap[defaultIcon] || Heart

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSelect = (newIcon: string) => {
    updateContent(contentKey, newIcon, 'text')
  }

  if (!isEditMode) {
    return <IconComponent size={size} className={className} />
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    e.nativeEvent.stopImmediatePropagation()
    setIsEditing(true)
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={`cursor-pointer hover:outline hover:outline-2 hover:outline-dashed hover:outline-brand-primary hover:outline-offset-2 rounded p-1 ${className}`}
      >
        <IconComponent size={size} />
      </button>

      {mounted && (
        <IconPickerModal
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
          onSelect={handleSelect}
          currentIcon={iconName}
        />
      )}
    </>
  )
}

// Export the icon map for use in other components
export { iconMap }
