'use client'

import { useSiteContent } from '@/lib/site-content-context'
import { useAuth } from '@/lib/auth-context'
import { Save, Undo2 } from 'lucide-react'

export function GlobalSaveBar() {
  const { isEditMode } = useAuth()
  const { pendingChangeCount, saveAllChanges, discardAllChanges, saving } = useSiteContent()

  // Don't show if not in edit mode or no pending changes
  if (!isEditMode || pendingChangeCount === 0) {
    return null
  }

  const handleSave = async () => {
    try {
      await saveAllChanges()
    } catch {
      alert('Failed to save changes. Please try again.')
    }
  }

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40">
      <div className="bg-blue-600 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-4">
        <span className="text-sm font-medium">
          {pendingChangeCount} unsaved change{pendingChangeCount !== 1 ? 's' : ''}
        </span>
        <div className="flex gap-2">
          <button
            onClick={discardAllChanges}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Undo2 size={14} />
            Undo All
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-blue-600 hover:bg-blue-50 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {saving ? (
              <div className="size-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
