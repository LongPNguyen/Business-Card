'use client'

import { useEffect, useState } from 'react'
import { createSupabaseBrowserClient, SpecialFeature } from '@/lib/supabase'
import { siteConfig } from '@/lib/site-config'
import { Edit2, Save, X, Eye, EyeOff } from 'lucide-react'

export default function FeaturesPage() {
  const [features, setFeatures] = useState<SpecialFeature[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<SpecialFeature>>({})
  const [saving, setSaving] = useState(false)

  const supabase = createSupabaseBrowserClient()
  const clientId = process.env.NEXT_PUBLIC_CLIENT_ID
  const { colors } = siteConfig

  const fetchFeatures = async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data } = await supabase
        .from('special_features')
        .select('*')
        .eq('client_id', clientId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      setFeatures(data || [])
    } catch (error) {
      console.error('Error fetching features:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFeatures()
  }, [clientId])

  const handleEdit = (feature: SpecialFeature) => {
    setEditingId(feature.id)
    setEditForm({
      title: feature.title,
      description: feature.description,
      image_url: feature.image_url,
      link_url: feature.link_url,
      link_text: feature.link_text,
      is_active: feature.is_active,
    })
  }

  const handleSave = async (id: string) => {
    if (!supabase) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('special_features')
        .update({
          title: editForm.title,
          description: editForm.description,
          image_url: editForm.image_url || null,
          link_url: editForm.link_url || null,
          link_text: editForm.link_text || null,
          is_active: editForm.is_active,
        })
        .eq('id', id)

      if (error) throw error

      setEditingId(null)
      fetchFeatures()
    } catch (error) {
      console.error('Error saving feature:', error)
      alert('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (feature: SpecialFeature) => {
    if (!supabase) return
    try {
      const { error } = await supabase
        .from('special_features')
        .update({ is_active: !feature.is_active })
        .eq('id', feature.id)

      if (error) throw error
      fetchFeatures()
    } catch (error) {
      console.error('Error toggling feature:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div
          className="animate-spin rounded-full h-12 w-12 border-b-2"
          style={{ borderColor: colors.primary }}
        ></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Special Features</h1>
        <p className="text-gray-600 mt-1">
          Manage featured content that appears on your homepage
        </p>
      </div>

      {features.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500">
          No special features yet. Features are usually extracted from your Instagram posts
          about special promotions or offerings.
        </div>
      ) : (
        <div className="space-y-6">
          {features.map((feature) => (
            <div key={feature.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              {editingId === feature.id ? (
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={editForm.title || ''}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={editForm.description || ''}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                      rows={4}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={editForm.image_url || ''}
                      onChange={(e) => setEditForm({ ...editForm, image_url: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Link URL (optional)
                      </label>
                      <input
                        type="text"
                        value={editForm.link_url || ''}
                        onChange={(e) => setEditForm({ ...editForm, link_url: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Link Text
                      </label>
                      <input
                        type="text"
                        value={editForm.link_text || ''}
                        onChange={(e) => setEditForm({ ...editForm, link_text: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                        placeholder="Learn More"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={editForm.is_active}
                      onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                      className="w-4 h-4 rounded"
                      style={{ accentColor: colors.primary }}
                    />
                    <label htmlFor="is_active" className="text-sm text-gray-700">
                      Show on website
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-900"
                    >
                      <X size={18} className="inline mr-1" /> Cancel
                    </button>
                    <button
                      onClick={() => handleSave(feature.id)}
                      disabled={saving}
                      className="text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50"
                      style={{ backgroundColor: colors.primary }}
                    >
                      <Save size={18} className="inline mr-1" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex">
                  {feature.image_url && (
                    <div className="w-48 h-48 flex-shrink-0 bg-gray-100">
                      <img
                        src={feature.image_url}
                        alt={feature.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {feature.title}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              feature.is_active
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {feature.is_active ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <p className="text-gray-600">{feature.description}</p>
                        {feature.link_url && (
                          <a
                            href={feature.link_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-2 text-sm hover:underline"
                            style={{ color: colors.primary }}
                          >
                            {feature.link_text || 'View Link'} &rarr;
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => toggleActive(feature)}
                          className={`p-2 rounded-lg ${
                            feature.is_active
                              ? 'text-gray-600 hover:bg-gray-100'
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={feature.is_active ? 'Hide' : 'Show'}
                        >
                          {feature.is_active ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                        <button
                          onClick={() => handleEdit(feature)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Preview */}
      {features.some((f) => f.is_active) && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview</h2>
          <div
            className="rounded-xl p-8 text-white"
            style={{ backgroundColor: colors.accent }}
          >
            {features
              .filter((f) => f.is_active)
              .map((feature) => (
                <div key={feature.id} className="flex items-center gap-8">
                  <div className="flex-1">
                    <span className="text-white/80 text-sm uppercase tracking-wider">
                      Special Feature
                    </span>
                    <h3 className="text-2xl font-bold mt-1">{feature.title}</h3>
                    <p className="text-white/90 mt-2">{feature.description}</p>
                  </div>
                  {feature.image_url && (
                    <div className="w-32 h-32 rounded-lg overflow-hidden bg-white">
                      <img
                        src={feature.image_url}
                        alt={feature.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
