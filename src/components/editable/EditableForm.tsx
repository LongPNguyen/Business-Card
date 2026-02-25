'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Send, CheckCircle, Settings, X, AlertCircle } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { useSiteContent } from '@/lib/site-content-context'
import { EditableText } from './EditableText'

const POST2SITE_API_URL = process.env.NEXT_PUBLIC_POST2SITE_API_URL || 'https://post2site.com'
const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''

interface FormSettings {
  recipientEmail: string
  siteName: string
  successTitle: string
  successMessage: string
}

// Brand colors - in the future, pull from aesthetic_profile
const BRAND_COLORS = {
  primary: '#D62828',
  secondary: '#F77F00',
  accent: '#FCBF49',
}

interface EditableFormProps {
  contentKey: string
  defaultSettings: FormSettings
}

function FormSettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: {
  isOpen: boolean
  onClose: () => void
  settings: FormSettings
  onSave: (settings: FormSettings) => void
}) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [editSettings, setEditSettings] = useState<FormSettings>(settings)

  useEffect(() => {
    setEditSettings(settings)
  }, [settings])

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
    onSave(editSettings)
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">Form Settings</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Recipient Email *
            </label>
            <input
              type="email"
              value={editSettings.recipientEmail}
              onChange={(e) => setEditSettings({ ...editSettings, recipientEmail: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="your@email.com"
            />
            <p className="text-xs text-gray-500 mt-1">
              Form submissions will be sent to this email
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Site Name
            </label>
            <input
              type="text"
              value={editSettings.siteName}
              onChange={(e) => setEditSettings({ ...editSettings, siteName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="Dragon Wagon KC"
            />
            <p className="text-xs text-gray-500 mt-1">
              Shown in email notifications
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Success Title
            </label>
            <input
              type="text"
              value={editSettings.successTitle}
              onChange={(e) => setEditSettings({ ...editSettings, successTitle: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900"
              placeholder="Message Sent!"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Success Message
            </label>
            <textarea
              value={editSettings.successMessage}
              onChange={(e) => setEditSettings({ ...editSettings, successMessage: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none text-gray-900 resize-none"
              placeholder="Thanks for reaching out! We'll get back to you soon."
            />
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
            onClick={handleSave}
            disabled={!editSettings.recipientEmail}
            className="flex-1 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export function EditableForm({
  contentKey,
  defaultSettings,
}: EditableFormProps) {
  const { isEditMode } = useAuth()
  const { getContent, updateContent } = useSiteContent()
  const [mounted, setMounted] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: 'general',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Get settings from content or use defaults
  const storedSettings = getContent(contentKey, null)
  const settings: FormSettings = storedSettings
    ? JSON.parse(storedSettings)
    : defaultSettings

  const handleSaveSettings = (newSettings: FormSettings) => {
    updateContent(contentKey, JSON.stringify(newSettings), 'text')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch(`${POST2SITE_API_URL}/api/form-submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId: CLIENT_ID,
          recipientEmail: settings.recipientEmail,
          siteName: settings.siteName,
          branding: BRAND_COLORS,
          formData: formState,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      setIsSubmitted(true)
      setFormState({ name: '', email: '', subject: 'general', message: '' })
    } catch (err) {
      console.error('Form submission error:', err)
      setError(err instanceof Error ? err.message : 'Failed to send message. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Check if recipient email is configured
  const isConfigured = !!settings.recipientEmail

  return (
    <div className="relative">
      {/* Settings button - only in edit mode */}
      {isEditMode && (
        <button
          onClick={() => setShowSettings(true)}
          className={`absolute -top-3 -right-3 z-10 p-2 rounded-full shadow-lg transition-colors ${
            isConfigured
              ? 'bg-brand-primary text-white hover:bg-brand-secondary'
              : 'bg-yellow-500 text-white hover:bg-yellow-600 animate-pulse'
          }`}
          title={isConfigured ? 'Form Settings' : 'Configure recipient email'}
        >
          <Settings size={18} />
        </button>
      )}

      {/* Not configured warning */}
      {isEditMode && !isConfigured && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2 text-yellow-800">
          <AlertCircle size={18} />
          <span className="text-sm">Click the settings button to configure the recipient email</span>
        </div>
      )}

      {isSubmitted ? (
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-brand-text mb-2">
            {settings.successTitle || 'Message Sent!'}
          </h3>
          <p className="text-gray-600">
            {settings.successMessage || "Thanks for reaching out! We'll get back to you as soon as possible."}
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="mt-4 text-brand-primary hover:text-brand-secondary font-medium"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8">
          <EditableText
            contentKey={`${contentKey}.title`}
            defaultValue="Send a Message"
            as="h3"
            className="text-2xl font-bold text-brand-text mb-6"
          />

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Your Name
              </label>
              <input
                type="text"
                id="name"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                required
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <select
                id="subject"
                value={formState.subject}
                onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-colors text-gray-900"
              >
                <option value="general">General Inquiry</option>
                <option value="catering">Catering Request</option>
                <option value="feedback">Feedback</option>
                <option value="collab">Collaboration / Partnership</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                id="message"
                required
                rows={5}
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-colors resize-none text-gray-900 placeholder:text-gray-500"
                placeholder="Tell us what's on your mind..."
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || (isEditMode && !isConfigured)}
              className="w-full flex items-center justify-center gap-2 bg-brand-primary text-white px-6 py-4 rounded font-bold text-lg hover:bg-brand-secondary disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors tracking-wider uppercase"
            >
              {isSubmitting ? (
                'Sending...'
              ) : (
                <>
                  <Send size={20} />
                  Send Message
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Settings Modal */}
      {mounted && (
        <FormSettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          settings={settings}
          onSave={handleSaveSettings}
        />
      )}
    </div>
  )
}
