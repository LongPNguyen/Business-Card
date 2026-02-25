'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '@/lib/auth-context'
import { useSiteContent } from '@/lib/site-content-context'
import {
  X,
  Plus,
  Trash2,
  GripVertical,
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
  Globe,
  MessageCircle,
  LucideIcon,
} from 'lucide-react'

// Icon map for contact items
const contactIconMap: Record<string, LucideIcon> = {
  phone: Phone,
  mail: Mail,
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  youtube: Youtube,
  linkedin: Linkedin,
  'map-pin': MapPin,
  clock: Clock,
  calendar: Calendar,
  heart: Heart,
  star: Star,
  globe: Globe,
  message: MessageCircle,
}

const iconOptions = Object.keys(contactIconMap)

// Preset styles for different contact types
const presetStyles: Record<string, { bg: string; iconBg: string }> = {
  phone: { bg: 'bg-white', iconBg: 'bg-brand-primary' },
  mail: { bg: 'bg-white', iconBg: 'bg-brand-secondary' },
  instagram: { bg: 'bg-white', iconBg: 'bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-brand-accent' },
  facebook: { bg: 'bg-white', iconBg: 'bg-[#1877F2]' },
  twitter: { bg: 'bg-white', iconBg: 'bg-[#1DA1F2]' },
  default: { bg: 'bg-white', iconBg: 'bg-brand-text' },
}

interface ContactItem {
  id: string
  icon: string
  label: string
  value: string
  href: string
}

interface EditableContactListProps {
  contentKey: string
  defaultItems: ContactItem[]
}

function EditContactModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  item,
  isNew,
}: {
  isOpen: boolean
  onClose: () => void
  onSave: (item: ContactItem) => void
  onDelete?: () => void
  item: ContactItem
  isNew?: boolean
}) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [editItem, setEditItem] = useState<ContactItem>(item)

  useEffect(() => {
    setEditItem(item)
  }, [item])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSave = () => {
    onSave(editItem)
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">
            {isNew ? 'Add Contact Link' : 'Edit Contact Link'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Icon Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Icon
            </label>
            <div className="grid grid-cols-7 gap-2">
              {iconOptions.map((iconName) => {
                const IconComponent = contactIconMap[iconName]
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setEditItem({ ...editItem, icon: iconName })}
                    className={`p-3 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center ${
                      editItem.icon === iconName ? 'bg-brand-primary/10 ring-2 ring-brand-primary' : 'bg-gray-50'
                    }`}
                    title={iconName}
                  >
                    <IconComponent size={20} className="text-gray-700" />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Label */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Label (small text above)
            </label>
            <input
              type="text"
              value={editItem.label}
              onChange={(e) => setEditItem({ ...editItem, label: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="e.g., Call or text us"
            />
          </div>

          {/* Value */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Display Value
            </label>
            <input
              type="text"
              value={editItem.value}
              onChange={(e) => setEditItem({ ...editItem, value: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="e.g., 816-718-9113 or @dragonwagon.kc"
            />
          </div>

          {/* Link/URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Link URL
            </label>
            <input
              type="text"
              value={editItem.href}
              onChange={(e) => setEditItem({ ...editItem, href: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="e.g., tel:816-718-9113 or https://instagram.com/..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Use tel: for phone, mailto: for email, or full URL for websites
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          {!isNew && onDelete && (
            <button
              onClick={() => {
                onDelete()
                onClose()
              }}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 font-medium flex items-center gap-2"
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary font-medium"
          >
            {isNew ? 'Add' : 'Save'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export function EditableContactList({
  contentKey,
  defaultItems,
}: EditableContactListProps) {
  const { isEditMode } = useAuth()
  const { getContent, updateContent } = useSiteContent()
  const [mounted, setMounted] = useState(false)
  const [editingItem, setEditingItem] = useState<ContactItem | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Get items from content or use defaults
  const storedItems = getContent(contentKey, null)
  const items: ContactItem[] = storedItems ? JSON.parse(storedItems) : defaultItems

  const handleSaveItem = (updatedItem: ContactItem) => {
    let newItems: ContactItem[]
    if (isAddingNew) {
      newItems = [...items, updatedItem]
    } else {
      newItems = items.map(item =>
        item.id === updatedItem.id ? updatedItem : item
      )
    }
    updateContent(contentKey, JSON.stringify(newItems), 'text')
    setEditingItem(null)
    setIsAddingNew(false)
  }

  const handleDeleteItem = (itemId: string) => {
    const newItems = items.filter(item => item.id !== itemId)
    updateContent(contentKey, JSON.stringify(newItems), 'text')
    setEditingItem(null)
  }

  const handleAddNew = () => {
    const newItem: ContactItem = {
      id: `contact-${Date.now()}`,
      icon: 'globe',
      label: 'New Contact',
      value: 'Click to edit',
      href: '#',
    }
    setEditingItem(newItem)
    setIsAddingNew(true)
  }

  const handleItemClick = (e: React.MouseEvent, item: ContactItem) => {
    if (isEditMode) {
      e.preventDefault()
      e.stopPropagation()
      e.nativeEvent.stopImmediatePropagation()
      setIsAddingNew(false)
      setEditingItem(item)
    }
  }

  const getStyleForIcon = (icon: string) => {
    return presetStyles[icon] || presetStyles.default
  }

  return (
    <>
      <div className="space-y-6">
        {items.map((item) => {
          const IconComponent = contactIconMap[item.icon] || Globe
          const style = getStyleForIcon(item.icon)
          const isExternal = item.href.startsWith('http')

          return (
            <a
              key={item.id}
              href={isEditMode ? undefined : item.href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              onClick={(e) => handleItemClick(e, item)}
              className={`flex items-center gap-4 p-4 ${style.bg} rounded-xl shadow-md hover:shadow-lg transition-shadow ${
                isEditMode ? 'cursor-pointer hover:outline hover:outline-2 hover:outline-dashed hover:outline-brand-primary hover:outline-offset-2' : ''
              }`}
            >
              <div className={`w-12 h-12 ${style.iconBg} rounded-full flex items-center justify-center`}>
                <IconComponent size={24} className="text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{item.label}</p>
                <p className="text-lg font-semibold text-brand-text">{item.value}</p>
              </div>
            </a>
          )
        })}

        {/* Add button - only in edit mode */}
        {isEditMode && (
          <button
            onClick={handleAddNew}
            className="flex items-center justify-center gap-2 w-full p-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-brand-primary hover:text-brand-primary transition-colors"
          >
            <Plus size={20} />
            Add Contact Link
          </button>
        )}
      </div>

      {/* Edit Modal */}
      {mounted && editingItem && (
        <EditContactModal
          isOpen={!!editingItem}
          onClose={() => {
            setEditingItem(null)
            setIsAddingNew(false)
          }}
          onSave={handleSaveItem}
          onDelete={isAddingNew ? undefined : () => handleDeleteItem(editingItem.id)}
          item={editingItem}
          isNew={isAddingNew}
        />
      )}
    </>
  )
}
