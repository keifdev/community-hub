import { useState, useMemo, useEffect } from 'react'
import { Search, Plus, Megaphone, Edit, Trash, Eye, Filter, Calendar, User } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { announcementAPI } from '../../services/api'

// Role-based access
const currentUser = { name: 'Alex Morgan', role: 'admin' }

const statusColors = {
  Published: 'bg-emerald-400/15 text-emerald-300',
  Draft: 'bg-white/10 text-white/50',
  Archived: 'bg-rose-400/15 text-rose-300',
}

const tagColors = {
  Event: 'bg-amber-400/15 text-amber-300',
  Program: 'bg-sky-400/15 text-sky-300',
  Important: 'bg-rose-400/15 text-rose-300',
  General: 'bg-white/10 text-white/60',
}

export default function Announcements() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingAnnouncement, setEditingAnnouncement] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tag: 'General',
    status: 'Published'
  })
  const [filters, setFilters] = useState({ 
    status: 'All Status',
    tag: 'All Tags'
  })
  const { showToast } = useToast()

  // Check permissions
  const canEdit = currentUser.role === 'admin' || currentUser.role === 'secretary'
  const canDelete = currentUser.role === 'admin'

  // Fetch announcements from API
  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const response = await announcementAPI.getAll()
      setAnnouncements(response.data || [])
    } catch (error) {
      console.error('Error fetching announcements:', error)
      showToast('Failed to load announcements', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  // Memoized filtered announcements
  const filteredAnnouncements = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return announcements.filter(a => {
      const searchMatch = 
        a.title?.toLowerCase().includes(term) ||
        a.content?.toLowerCase().includes(term) ||
        a.author?.toLowerCase().includes(term) ||
        (a.tags || []).some(tag => tag.toLowerCase().includes(term))
      
      const statusMatch = filters.status === 'All Status' || a.status === filters.status
      const tagMatch = filters.tag === 'All Tags' || (a.tags || []).includes(filters.tag)
      
      return searchMatch && statusMatch && tagMatch
    })
  }, [announcements, searchTerm, filters])

  // Get unique values for filter dropdowns
  const statuses = ['All Status', ...new Set(announcements.map(a => a.status || 'Draft'))]
  const tags = ['All Tags', ...new Set(announcements.flatMap(a => a.tags || []))]

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      tag: 'General',
      status: 'Published'
    })
    setEditingAnnouncement(null)
  }

  // Add Announcement - USING REAL API
  const handleAddAnnouncement = async () => {
    if (!formData.title.trim()) {
      showToast('Please enter a title', 'error')
      return
    }
    if (!formData.content.trim()) {
      showToast('Please enter content', 'error')
      return
    }

    try {
      const response = await announcementAPI.create({
        title: formData.title,
        content: formData.content,
        status: formData.status,
        tags: [formData.tag]
      })
      
      setAnnouncements([response.data, ...announcements])
      showToast(`✅ "${formData.title}" posted!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding announcement:', error)
      showToast('Failed to post announcement', 'error')
    }
  }

  // Edit Announcement - USING REAL API
  const handleEditAnnouncement = async () => {
    if (!formData.title.trim()) {
      showToast('Please enter a title', 'error')
      return
    }
    if (!formData.content.trim()) {
      showToast('Please enter content', 'error')
      return
    }

    try {
      const response = await announcementAPI.update(editingAnnouncement.id, {
        title: formData.title,
        content: formData.content,
        status: formData.status,
        tags: [formData.tag]
      })
      
      setAnnouncements(announcements.map(a =>
        a.id === editingAnnouncement.id ? { ...a, ...response.data } : a
      ))
      showToast(`✅ "${formData.title}" updated!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error updating announcement:', error)
      showToast('Failed to update announcement', 'error')
    }
  }

  // Open modal for editing
  const openEditModal = (announcement) => {
    setEditingAnnouncement(announcement)
    setFormData({
      title: announcement.title,
      content: announcement.content,
      tag: (announcement.tags || ['General'])[0],
      status: announcement.status || 'Draft'
    })
    setIsModalOpen(true)
  }

  // Delete announcement - USING REAL API
  const handleDeleteAnnouncement = async (id, title) => {
    if (!canDelete) {
      showToast('You do not have permission to delete announcements', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await announcementAPI.delete(id)
        setAnnouncements(announcements.filter(a => a.id !== id))
        showToast(`🗑️ "${title}" has been deleted.`, 'warning')
      } catch (error) {
        console.error('Error deleting announcement:', error)
        showToast('Failed to delete announcement', 'error')
      }
    }
  }

  // Toggle status (Published/Draft/Archived) - USING REAL API
  const handleToggleStatus = async (id, currentStatus) => {
    if (!canEdit) {
      showToast('You do not have permission to change status', 'error')
      return
    }
    const statusCycle = {
      'Published': 'Draft',
      'Draft': 'Archived',
      'Archived': 'Published'
    }
    const newStatus = statusCycle[currentStatus] || 'Published'
    
    try {
      await announcementAPI.update(id, { status: newStatus })
      setAnnouncements(announcements.map(a => 
        a.id === id ? { ...a, status: newStatus } : a
      ))
      const announcement = announcements.find(a => a.id === id)
      showToast(`✅ "${announcement?.title}" is now ${newStatus}`, 'success')
    } catch (error) {
      console.error('Error updating status:', error)
      showToast('Failed to update status', 'error')
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading announcements…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <Megaphone className="inline mr-2 text-[#E8A94E]" size={22} />Announcements
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-white/10 border border-white/10 rounded-full px-3 py-1 gap-2">
            <Search size={14} className="text-white/60" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none outline-none text-xs w-24 py-1"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
          {(canEdit || canDelete) && (
            <Button size="sm" onClick={() => { resetForm(); setIsModalOpen(true) }}>
              <Plus size={14} /> New
            </Button>
          )}
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-2 mb-2 flex-shrink-0">
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Total</div>
          <div className="text-xl font-bold text-white">{announcements.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Published</div>
          <div className="text-xl font-bold text-emerald-300">{announcements.filter(a => a.status === 'Published').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Drafts</div>
          <div className="text-xl font-bold text-white/50">{announcements.filter(a => a.status === 'Draft').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Archived</div>
          <div className="text-xl font-bold text-rose-300">{announcements.filter(a => a.status === 'Archived').length}</div>
        </div>
      </div>

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl mb-2 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          {statuses.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.tag}
          onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
        >
          {tags.map(tag => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>
        <Button 
          variant="accent" 
          size="sm" 
          className="px-2 py-0.5 text-[10px]"
          onClick={() => {
            setFilters({ status: 'All Status', tag: 'All Tags' })
            setSearchTerm('')
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">{filteredAnnouncements.length} of {announcements.length}</span>
      </div>

      {/* Announcements List - Scrollable */}
      <div className="flex-1 overflow-auto">
        <div className="space-y-1.5">
          {filteredAnnouncements.length > 0 ? (
            filteredAnnouncements.map((announcement) => (
              <div key={announcement.id} className="rounded-xl p-2 hover:shadow-md transition-shadow glass">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white text-sm truncate">{announcement.title}</div>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[10px] text-white/60">
                      <span><Calendar size={10} className="inline mr-0.5" /> {announcement.published_at || announcement.created_at || 'N/A'}</span>
                      <span><User size={10} className="inline mr-0.5" /> {announcement.author || 'Admin'}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleToggleStatus(announcement.id, announcement.status)}
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0 ml-2 ${statusColors[announcement.status] || statusColors.Draft}`}
                    title="Click to change status"
                    disabled={!canEdit}
                  >
                    {announcement.status}
                  </button>
                </div>
                <div className="mt-1 text-[11px] text-white leading-relaxed line-clamp-2">
                  {announcement.content}
                </div>
                <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-white/10">
                  <div className="flex gap-1">
                    {(announcement.tags || []).map((tag, idx) => (
                      <span key={idx} className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold ${tagColors[tag] || 'bg-white/10 text-white/60'}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-0.5">
                    {canEdit && (
                      <button 
                        className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10"
                        onClick={() => openEditModal(announcement)}
                      >
                        <Edit size={12} />
                      </button>
                    )}
                    <button className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10">
                      <Eye size={12} />
                    </button>
                    {canDelete && (
                      <button 
                        className="text-white/60 hover:text-rose-300 px-1 py-0.5 rounded hover:bg-white/10"
                        onClick={() => handleDeleteAnnouncement(announcement.id, announcement.title)}
                      >
                        <Trash size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-white/60">
              <Megaphone size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">No announcements found</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination - Compact */}
      <div className="flex justify-end items-center gap-1 mt-1 flex-shrink-0">
        <button className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10">‹</button>
        <button className="px-2 py-0.5 border border-accent bg-accent text-[#10261F] rounded-full text-xs font-medium">1</button>
        <button className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10">2</button>
        <button className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10">3</button>
        <button className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10">›</button>
      </div>

      {/* Modal - Add/Edit Announcement */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); resetForm() }}
        title={editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button size="sm" onClick={editingAnnouncement ? handleEditAnnouncement : handleAddAnnouncement}>
              {editingAnnouncement ? 'Update' : 'Post'}
            </Button>
          </>
        }
      >
        <div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Title *</label>
            <input 
              type="text" 
              name="title"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Community Potluck Night"
              value={formData.title}
              onChange={handleInputChange}
            />
          </div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Content *</label>
            <textarea 
              name="content"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm min-h-[80px]" 
              placeholder="Write the announcement details..."
              value={formData.content}
              onChange={handleInputChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Tag</label>
              <select 
                name="tag"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.tag}
                onChange={handleInputChange}
              >
                <option>General</option>
                <option>Event</option>
                <option>Program</option>
                <option>Important</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Status</label>
              <select 
                name="status"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.status}
                onChange={handleInputChange}
              >
                <option>Published</option>
                <option>Draft</option>
              </select>
            </div>
          </div>
          <p className="text-[10px] text-white/60 mt-2">* Required fields</p>
        </div>
      </Modal>
    </div>
  )
}