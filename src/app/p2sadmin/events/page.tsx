'use client'

import { useEffect, useState } from 'react'
import { createSupabaseBrowserClient, Event } from '@/lib/supabase'
import { siteConfig } from '@/lib/site-config'
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  RotateCcw,
  Calendar,
  MapPin,
} from 'lucide-react'

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [deletedEvents, setDeletedEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<Event>>({})
  const [showTrash, setShowTrash] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    start_time: '',
    end_time: '',
    location: '',
    address: '',
    status: 'draft' as const,
  })
  const [saving, setSaving] = useState(false)

  const supabase = createSupabaseBrowserClient()
  const clientId = process.env.NEXT_PUBLIC_CLIENT_ID
  const { colors } = siteConfig

  const fetchEvents = async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data: activeEvents } = await supabase
        .from('events')
        .select('*')
        .eq('client_id', clientId)
        .is('deleted_at', null)
        .order('date', { ascending: true })

      const { data: trashedEvents } = await supabase
        .from('events')
        .select('*')
        .eq('client_id', clientId)
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false })

      setEvents(activeEvents || [])
      setDeletedEvents(trashedEvents || [])
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [clientId])

  const handleEdit = (event: Event) => {
    setEditingId(event.id)
    setEditForm({
      title: event.title,
      description: event.description,
      date: event.date,
      start_time: event.start_time,
      end_time: event.end_time,
      location: event.location,
      address: event.address,
      status: event.status,
    })
  }

  const handleSave = async (id: string) => {
    if (!supabase) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('events')
        .update({
          title: editForm.title,
          description: editForm.description,
          date: editForm.date || null,
          start_time: editForm.start_time || null,
          end_time: editForm.end_time || null,
          location: editForm.location || null,
          address: editForm.address || null,
          status: editForm.status,
        })
        .eq('id', id)

      if (error) throw error

      setEditingId(null)
      fetchEvents()
    } catch (error) {
      console.error('Error saving event:', error)
      alert('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!supabase) return
    if (!confirm('Move this event to trash?')) return

    try {
      const { error } = await supabase
        .from('events')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)

      if (error) throw error
      fetchEvents()
    } catch (error) {
      console.error('Error deleting event:', error)
      alert('Failed to delete event')
    }
  }

  const handleRestore = async (id: string) => {
    if (!supabase) return
    try {
      const { error } = await supabase
        .from('events')
        .update({ deleted_at: null })
        .eq('id', id)

      if (error) throw error
      fetchEvents()
    } catch (error) {
      console.error('Error restoring event:', error)
    }
  }

  const handleAddEvent = async () => {
    if (!supabase) return
    if (!newEvent.title) {
      alert('Title is required')
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase.from('events').insert({
        client_id: clientId,
        title: newEvent.title,
        description: newEvent.description || null,
        date: newEvent.date || null,
        start_time: newEvent.start_time || null,
        end_time: newEvent.end_time || null,
        location: newEvent.location || null,
        address: newEvent.address || null,
        status: newEvent.status || 'draft',
        source: 'manual',
      })

      if (error) throw error

      setShowAddForm(false)
      setNewEvent({
        title: '',
        description: '',
        date: '',
        start_time: '',
        end_time: '',
        location: '',
        address: '',
        status: 'draft',
      })
      fetchEvents()
    } catch (error) {
      console.error('Error adding event:', error)
      alert('Failed to add event')
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'TBA'
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const isPastEvent = (dateStr: string | null) => {
    if (!dateStr) return false
    return new Date(dateStr) < new Date(new Date().toDateString())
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-600 mt-1">Manage your upcoming and past events</p>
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
            Trash ({deletedEvents.length})
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-colors"
            style={{ backgroundColor: colors.primary }}
          >
            <Plus size={18} className="inline mr-2" />
            Add Event
          </button>
        </div>
      </div>

      {/* Add Event Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Add New Event</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                placeholder="Event title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                <input
                  type="text"
                  value={newEvent.start_time}
                  onChange={(e) => setNewEvent({ ...newEvent, start_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                  placeholder="5:00 PM"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                <input
                  type="text"
                  value={newEvent.end_time}
                  onChange={(e) => setNewEvent({ ...newEvent, end_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                  placeholder="10:00 PM"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={newEvent.location}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                placeholder="Venue name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={newEvent.address}
                onChange={(e) => setNewEvent({ ...newEvent, address: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                placeholder="123 Main St, City, State"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent outline-none"
                rows={2}
                placeholder="Describe the event..."
              />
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
              onClick={handleAddEvent}
              disabled={saving}
              className="text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50"
              style={{ backgroundColor: colors.primary }}
            >
              {saving ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </div>
      )}

      {/* Events List */}
      {showTrash ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="font-semibold text-gray-900">Deleted Events</h2>
          </div>
          {deletedEvents.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No deleted events</div>
          ) : (
            <div className="divide-y">
              {deletedEvents.map((event) => (
                <div key={event.id} className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{event.title}</h3>
                    <p className="text-sm text-gray-500">{formatDate(event.date)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestore(event.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    >
                      <RotateCcw size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {events.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500">
              No events yet. Add your first event!
            </div>
          ) : (
            events.map((event) => (
              <div
                key={event.id}
                className={`bg-white rounded-xl shadow-sm p-6 ${
                  isPastEvent(event.date) ? 'opacity-60' : ''
                }`}
              >
                {editingId === event.id ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={editForm.title || ''}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-lg font-semibold"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input
                        type="date"
                        value={editForm.date || ''}
                        onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                      />
                      <input
                        type="text"
                        value={editForm.start_time || ''}
                        onChange={(e) => setEditForm({ ...editForm, start_time: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                        placeholder="Start time"
                      />
                      <input
                        type="text"
                        value={editForm.end_time || ''}
                        onChange={(e) => setEditForm({ ...editForm, end_time: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                        placeholder="End time"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={editForm.location || ''}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                        placeholder="Location"
                      />
                      <input
                        type="text"
                        value={editForm.address || ''}
                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                        placeholder="Address"
                      />
                    </div>
                    <textarea
                      value={editForm.description || ''}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      rows={2}
                      placeholder="Description"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                      >
                        <X size={18} className="inline mr-1" /> Cancel
                      </button>
                      <button
                        onClick={() => handleSave(event.id)}
                        disabled={saving}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        <Save size={18} className="inline mr-1" /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{event.title}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            event.status === 'published'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {event.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                        {event.source === 'ai_extracted' && (
                          <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">
                            AI Extracted
                          </span>
                        )}
                        {isPastEvent(event.date) && (
                          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                            Past
                          </span>
                        )}
                      </div>
                      {event.description && (
                        <p className="text-gray-600 mb-3">{event.description}</p>
                      )}
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar size={16} />
                          {formatDate(event.date)}
                          {event.start_time && ` at ${event.start_time}`}
                          {event.end_time && ` - ${event.end_time}`}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={16} />
                            {event.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(event)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
