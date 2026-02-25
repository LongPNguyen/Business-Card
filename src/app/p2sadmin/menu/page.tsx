'use client'

import { useEffect, useState } from 'react'
import { createSupabaseBrowserClient, MenuItem } from '@/lib/supabase'
import { siteConfig } from '@/lib/site-config'
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  CheckCircle,
  Clock,
  RotateCcw,
  Search,
} from 'lucide-react'

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [deletedItems, setDeletedItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<MenuItem>>({})
  const [showTrash, setShowTrash] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    category: siteConfig.categories[0] || 'featured',
    status: 'draft' as 'draft' | 'published',
  })
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('')

  const supabase = createSupabaseBrowserClient()
  const clientId = process.env.NEXT_PUBLIC_CLIENT_ID
  const { colors, categories } = siteConfig

  const fetchItems = async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      // Fetch active items
      const { data: activeItems } = await supabase
        .from('menu_items')
        .select('*')
        .eq('client_id', clientId)
        .is('deleted_at', null)
        .order('sort_order')

      // Fetch deleted items
      const { data: trashedItems } = await supabase
        .from('menu_items')
        .select('*')
        .eq('client_id', clientId)
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false })

      setItems(activeItems || [])
      setDeletedItems(trashedItems || [])
    } catch (error) {
      console.error('Error fetching items:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [clientId])

  const handleEdit = (item: MenuItem) => {
    setEditingId(item.id)
    setEditForm({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      status: item.status,
    })
  }

  const handleSave = async (id: string) => {
    if (!supabase) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({
          name: editForm.name,
          description: editForm.description,
          price: editForm.price,
          category: editForm.category,
          status: editForm.status,
        })
        .eq('id', id)

      if (error) throw error

      setEditingId(null)
      fetchItems()
    } catch (error) {
      console.error('Error saving item:', error)
      alert('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!supabase) return
    if (!confirm('Move this item to trash?')) return

    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)

      if (error) throw error
      fetchItems()
    } catch (error) {
      console.error('Error deleting item:', error)
      alert('Failed to delete item')
    }
  }

  const handleRestore = async (id: string) => {
    if (!supabase) return
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ deleted_at: null })
        .eq('id', id)

      if (error) throw error
      fetchItems()
    } catch (error) {
      console.error('Error restoring item:', error)
      alert('Failed to restore item')
    }
  }

  const handlePermanentDelete = async (id: string) => {
    if (!supabase) return
    if (!confirm('Permanently delete this item? This cannot be undone.')) return

    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', id)

      if (error) throw error
      fetchItems()
    } catch (error) {
      console.error('Error permanently deleting item:', error)
      alert('Failed to delete item')
    }
  }

  const handleAddItem = async () => {
    if (!supabase) return
    if (!newItem.name) {
      alert('Name is required')
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase.from('menu_items').insert({
        client_id: clientId,
        name: newItem.name,
        description: newItem.description || null,
        price: newItem.price || null,
        category: newItem.category || null,
        status: newItem.status || 'draft',
        source: 'manual',
        sort_order: items.length,
      })

      if (error) throw error

      setShowAddForm(false)
      setNewItem({
        name: '',
        description: '',
        price: '',
        category: categories[0] || 'featured',
        status: 'draft',
      })
      fetchItems()
    } catch (error) {
      console.error('Error adding item:', error)
      alert('Failed to add item')
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (item: MenuItem) => {
    if (!supabase) return
    const newStatus = item.status === 'published' ? 'draft' : 'published'
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ status: newStatus })
        .eq('id', item.id)

      if (error) throw error
      fetchItems()
    } catch (error) {
      console.error('Error toggling status:', error)
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !filterCategory || item.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const getCategoryLabel = (value: string | null) =>
    value?.replace(/_/g, ' ') || 'Uncategorized'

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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Items</h1>
          <p className="text-gray-600 mt-1">Manage your menu items</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowTrash(!showTrash)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              showTrash
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Trash2 size={18} className="inline mr-2" />
            Trash ({deletedItems.length})
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-colors"
            style={{ backgroundColor: colors.primary }}
          >
            <Plus size={18} className="inline mr-2" />
            Add Item
          </button>
        </div>
      </div>

      {/* Filters */}
      {!showTrash && (
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Add Item Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Add New Menu Item</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                placeholder="Item name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
              <input
                type="text"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                placeholder="e.g., $14"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                rows={2}
                placeholder="Describe the item..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={newItem.status}
                onChange={(e) => setNewItem({ ...newItem, status: e.target.value as 'draft' | 'published' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              onClick={handleAddItem}
              disabled={saving}
              className="text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50"
              style={{ backgroundColor: colors.primary }}
            >
              {saving ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </div>
      )}

      {/* Items List */}
      {showTrash ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="font-semibold text-gray-900">Deleted Items</h2>
            <p className="text-sm text-gray-500">Restore or permanently delete items</p>
          </div>
          {deletedItems.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No deleted items
            </div>
          ) : (
            <div className="divide-y">
              {deletedItems.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.price}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestore(item.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                      title="Restore"
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete permanently"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Item</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Price</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  {editingId === item.id ? (
                    <>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editForm.name || ''}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                        <textarea
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="w-full px-2 py-1 border rounded mt-1 text-sm"
                          rows={2}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={editForm.category || ''}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                          className="px-2 py-1 border rounded"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editForm.price || ''}
                          onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                          className="w-20 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={editForm.status || ''}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value as 'draft' | 'published' })}
                          className="px-2 py-1 border rounded"
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleSave(item.id)}
                          disabled={saving}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                        >
                          <Save size={18} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <X size={18} />
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {item.description}
                        </div>
                        {item.source === 'ai_extracted' && (
                          <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                            AI Extracted
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600 capitalize">
                        {getCategoryLabel(item.category)}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">{item.price}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(item)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'published'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {item.status === 'published' ? (
                            <>
                              <CheckCircle size={12} /> Published
                            </>
                          ) : (
                            <>
                              <Clock size={12} /> Draft
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No menu items found
            </div>
          )}
        </div>
      )}
    </div>
  )
}
