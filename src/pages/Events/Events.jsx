import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Calendar, Clock, Users, Edit, Trash, Eye, Filter, Calendar as CalendarIcon } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { eventAPI } from '../../services/api'

// Role-based access
const currentUser = { name: 'Alex Morgan', role: 'admin' }

export default function Events() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingEvent, setEditingEvent] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    ministry: 'All',
    capacity: 50
  })
  const [filters, setFilters] = useState({ 
    type: 'All Types', 
    ministry: 'All Programs', 
    status: 'All Status' 
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const { showToast } = useToast()

  // Check permissions
  const canEdit = currentUser.role === 'admin' || currentUser.role === 'secretary'
  const canDelete = currentUser.role === 'admin'

  // Fetch events from API
  const fetchEvents = async () => {
    setLoading(true)
    try {
      const response = await eventAPI.getAll()
      setEvents(response.data || [])
    } catch (error) {
      console.error('Error fetching events:', error)
      showToast('Failed to load events', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  // Memoized filtered events
  const filteredEvents = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return events.filter(e => {
      const searchMatch = 
        e.title?.toLowerCase().includes(term) ||
        e.ministry?.toLowerCase().includes(term) ||
        e.location?.toLowerCase().includes(term)
      
      const typeMatch = filters.type === 'All Types' || e.type === filters.type
      const ministryMatch = filters.ministry === 'All Programs' || e.ministry === filters.ministry
      const statusMatch = filters.status === 'All Status' || e.status === filters.status
      
      return searchMatch && typeMatch && ministryMatch && statusMatch
    })
  }, [events, searchTerm, filters])

  // Pagination
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage)
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      date: '',
      time: '',
      location: '',
      ministry: 'All',
      capacity: 50
    })
    setEditingEvent(null)
  }

  // Add Event - USING REAL API
  const handleAddEvent = async () => {
    if (!formData.title.trim()) {
      showToast('Please enter an event title', 'error')
      return
    }
    if (!formData.date) {
      showToast('Please select a date', 'error')
      return
    }
    if (!formData.time) {
      showToast('Please select a time', 'error')
      return
    }

    try {
      const dateObj = new Date(formData.date)
      const startDate = new Date(`${formData.date}T${formData.time}`)
      
      const response = await eventAPI.create({
        title: formData.title,
        description: '',
        location: formData.location || 'TBA',
        ministry_id: formData.ministry !== 'All' ? formData.ministry : null,
        start_date: startDate.toISOString(),
        capacity: parseInt(formData.capacity) || 50,
        status: 'Upcoming'
      })
      
      setEvents([response.data, ...events])
      showToast(`✅ "${formData.title}" created successfully!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding event:', error)
      showToast('Failed to create event', 'error')
    }
  }

  // Edit Event - USING REAL API
  const handleEditEvent = async () => {
    if (!formData.title.trim()) {
      showToast('Please enter an event title', 'error')
      return
    }

    try {
      const startDate = new Date(`${formData.date}T${formData.time}`)
      
      const response = await eventAPI.update(editingEvent.id, {
        title: formData.title,
        location: formData.location || 'TBA',
        ministry_id: formData.ministry !== 'All' ? formData.ministry : null,
        start_date: startDate.toISOString(),
        capacity: parseInt(formData.capacity) || 50
      })
      
      setEvents(events.map(e =>
        e.id === editingEvent.id ? { ...e, ...response.data } : e
      ))
      showToast(`✅ "${formData.title}" updated successfully!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error updating event:', error)
      showToast('Failed to update event', 'error')
    }
  }

  // Open modal for editing
  const openEditModal = (event) => {
    setEditingEvent(event)
    // Convert date format for input
    const dateObj = new Date(event.start_date)
    const dateStr = dateObj.toISOString().split('T')[0]
    const timeStr = dateObj.toTimeString().slice(0, 5)
    
    setFormData({
      title: event.title,
      date: dateStr,
      time: timeStr,
      location: event.location || '',
      ministry: event.ministry || 'All',
      capacity: event.capacity || 50
    })
    setIsModalOpen(true)
  }

  // Delete Event - USING REAL API
  const handleDeleteEvent = async (eventId, eventTitle) => {
    if (!canDelete) {
      showToast('You do not have permission to delete events', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete "${eventTitle}"?`)) {
      try {
        await eventAPI.delete(eventId)
        setEvents(events.filter(e => e.id !== eventId))
        showToast(`🗑️ "${eventTitle}" has been deleted.`, 'warning')
      } catch (error) {
        console.error('Error deleting event:', error)
        showToast('Failed to delete event', 'error')
      }
    }
  }

  // Toggle Event Status
  const handleToggleStatus = async (eventId, currentStatus) => {
    const statusCycle = {
      'Upcoming': 'Ongoing',
      'Ongoing': 'Past',
      'Past': 'Upcoming'
    }
    const newStatus = statusCycle[currentStatus] || 'Upcoming'
    try {
      await eventAPI.update(eventId, { status: newStatus })
      setEvents(events.map(e => 
        e.id === eventId ? { ...e, status: newStatus } : e
      ))
      const event = events.find(e => e.id === eventId)
      showToast(`✅ "${event?.title}" is now ${newStatus}`, 'success')
    } catch (error) {
      console.error('Error updating status:', error)
      showToast('Failed to update status', 'error')
    }
  }

  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  const calendarDays = [
    ['26', '27', '28', '29', '30', '31', '1'],
    ['2', '3', '4', '5', '6', '7', '8'],
    ['9', '10', '11', '12', '13', '14', '15'],
    ['16', '17', '18', '19', '20', '21', '22'],
    ['23', '24', '25', '26', '27', '28', '29'],
    ['30', '31', '1', '2', '3', '4', '5'],
  ]

  const ministries = ['All Programs', ...new Set(events.map(e => e.ministry || 'All'))]

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading events…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <Calendar className="inline mr-2 text-[#E8A94E]" size={22} />Events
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
              <Plus size={14} /> Create
            </Button>
          )}
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-2 mb-2 flex-shrink-0">
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Total</div>
          <div className="text-xl font-bold text-white">{events.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Upcoming</div>
          <div className="text-xl font-bold text-emerald-300">{events.filter(e => e.status === 'Upcoming').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Ongoing</div>
          <div className="text-xl font-bold text-amber-300">{events.filter(e => e.status === 'Ongoing').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Past</div>
          <div className="text-xl font-bold text-white/50">{events.filter(e => e.status === 'Past').length}</div>
        </div>
      </div>

      {/* Calendar + Upcoming - 2 Columns */}
      <div className="grid grid-cols-3 gap-2 mb-2 flex-shrink-0">
        <Card className="p-2 col-span-1">
          <h4 className="font-semibold text-white text-center text-xs mb-1">August 2026</h4>
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {days.map((d, i) => (
              <div key={i} className="text-[8px] font-semibold text-white/60 py-0.5">{d}</div>
            ))}
            {calendarDays.flat().map((day, i) => (
              <div key={i} className={`py-0.5 text-[10px] rounded cursor-pointer hover:bg-white/10 ${
                day === '10' ? 'bg-white/15 text-white font-semibold' :
                ['14', '19', '25'].includes(day) ? 'bg-[#F4C57D] text-[#1E3D32] font-semibold' :
                ['26', '27', '28', '29', '30', '31', '1', '2', '3', '4', '5'].includes(day) ? 'text-white/60' : ''
              }`}>{day}</div>
            ))}
          </div>
          <div className="flex justify-between mt-1 text-[8px] text-white/60">
            <span><span className="inline-block w-2 h-2 bg-[#F4C57D] rounded align-middle mr-0.5"></span> Event</span>
            <span><span className="inline-block w-2 h-2 bg-white/15 rounded align-middle mr-0.5"></span> Today</span>
          </div>
        </Card>

        <Card className="p-2 col-span-2">
          <h4 className="font-semibold text-white flex justify-between items-center text-xs mb-1">
            Upcoming
            <span className="font-normal text-[10px] text-white/60">Next 7 days</span>
          </h4>
          <div className="space-y-1 max-h-28 overflow-auto">
            {events.filter(e => e.status === 'Upcoming').slice(0, 4).map((event) => (
              <div key={event.id} className="flex items-center gap-2 py-1 border-b border-white/10 last:border-0">
                <div className="text-center min-w-[35px]">
                  <div className="text-sm font-bold text-white leading-none">{new Date(event.start_date).getDate()}</div>
                  <div className="text-[8px] font-semibold text-white/60 uppercase">{new Date(event.start_date).toLocaleString('default', { month: 'short' })}</div>
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-xs">{event.title}</div>
                  <div className="text-[10px] text-white/60">
                    <Clock size={10} className="inline mr-0.5" /> 
                    {new Date(event.start_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · {event.location}
                  </div>
                </div>
                <button 
                  onClick={() => handleToggleStatus(event.id, event.status)}
                  className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-400/15 text-emerald-300 cursor-pointer hover:opacity-80 transition-opacity whitespace-nowrap"
                >
                  {event.status}
                </button>
                {canEdit && (
                  <div className="flex gap-0.5">
                    <button className="text-white/60 hover:text-white p-0.5 rounded hover:bg-white/10" onClick={() => openEditModal(event)}>
                      <Edit size={12} />
                    </button>
                    <Link to={`/events/${event.id}`} className="text-white/60 hover:text-white p-0.5 rounded hover:bg-white/10">
                      <Eye size={12} />
                    </Link>
                  </div>
                )}
              </div>
            ))}
            {events.filter(e => e.status === 'Upcoming').length === 0 && (
              <div className="text-center py-2 text-[10px] text-white/60">No upcoming events</div>
            )}
          </div>
        </Card>
      </div>

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl mb-1 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        >
          <option>All Types</option>
          <option>Workshop</option>
          <option>Social</option>
          <option>Class</option>
          <option>Fitness</option>
          <option>Volunteer</option>
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.ministry}
          onChange={(e) => setFilters({ ...filters, ministry: e.target.value })}
        >
          {ministries.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option>All Status</option>
          <option>Upcoming</option>
          <option>Ongoing</option>
          <option>Past</option>
        </select>
        <Button 
          variant="accent" 
          size="sm" 
          className="px-2 py-0.5 text-[10px]"
          onClick={() => {
            setFilters({ type: 'All Types', ministry: 'All Programs', status: 'All Status' })
            setSearchTerm('')
            setCurrentPage(1)
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">{paginatedEvents.length} of {filteredEvents.length}</span>
      </div>

      {/* Events Table - Fills remaining space */}
      <div className="flex-1 overflow-hidden rounded-xl glass">
        <div className="h-full overflow-auto">
          <table className="w-full text-[11px]">
            <thead className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
              <tr>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Event</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Date</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Time</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Program</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Status</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Attendees</th>
                <th className="text-right px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedEvents.length > 0 ? (
                paginatedEvents.map((event) => (
                  <tr key={event.id} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="px-2 py-1.5 font-medium text-xs">{event.title}</td>
                    <td className="px-2 py-1.5 text-xs">{new Date(event.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className="px-2 py-1.5 text-xs">{new Date(event.start_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</td>
                    <td className="px-2 py-1.5 text-xs">{event.ministry || 'All'}</td>
                    <td className="px-2 py-1.5">
                      <button 
                        onClick={() => handleToggleStatus(event.id, event.status)}
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer hover:opacity-80 transition-opacity ${
                          event.status === 'Upcoming' ? 'bg-emerald-400/15 text-emerald-300' :
                          event.status === 'Ongoing' ? 'bg-amber-400/15 text-amber-300' :
                          'bg-white/10 text-white/50'
                        }`}
                      >
                        {event.status}
                      </button>
                    </td>
                    <td className="px-2 py-1.5 text-xs">{event.attendees || 0} / {event.capacity || 0}</td>
                    <td className="px-2 py-1.5 text-right whitespace-nowrap">
                      {canEdit && (
                        <button 
                          className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10"
                          onClick={() => openEditModal(event)}
                        >
                          <Edit size={12} />
                        </button>
                      )}
                      <Link to={`/events/${event.id}`} className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10 inline-block">
                        <Eye size={12} />
                      </Link>
                      {canDelete && (
                        <button 
                          className="text-white/60 hover:text-rose-300 px-1 py-0.5 rounded hover:bg-white/10"
                          onClick={() => handleDeleteEvent(event.id, event.title)}
                        >
                          <Trash size={12} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-xs text-white/60">No events found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination - Compact */}
      {totalPages > 1 && (
        <div className="flex justify-end items-center gap-1 mt-1 flex-shrink-0">
          <button 
            className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            ‹
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            let pageNum
            if (totalPages <= 5) {
              pageNum = i + 1
            } else if (currentPage <= 3) {
              pageNum = i + 1
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i
            } else {
              pageNum = currentPage - 2 + i
            }
            return (
              <button
                key={pageNum}
                className={`px-2 py-0.5 border rounded-full text-xs font-medium transition-colors ${
                  currentPage === pageNum
                    ? 'border-accent bg-accent text-[#10261F]'
                    : 'border-white/10 hover:bg-white/10'
                }`}
                onClick={() => goToPage(pageNum)}
              >
                {pageNum}
              </button>
            )
          })}
          {totalPages > 5 && currentPage < totalPages - 2 && <span className="px-1 text-xs">…</span>}
          {totalPages > 5 && currentPage < totalPages - 2 && (
            <button className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10" onClick={() => goToPage(totalPages)}>
              {totalPages}
            </button>
          )}
          <button 
            className="px-2 py-0.5 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            ›
          </button>
        </div>
      )}

      {/* Modal - Add/Edit Event */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); resetForm() }}
        title={editingEvent ? 'Edit Event' : 'Create Event'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button size="sm" onClick={editingEvent ? handleEditEvent : handleAddEvent}>
              {editingEvent ? 'Update' : 'Save'} Event
            </Button>
          </>
        }
      >
        <div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Event Title *</label>
            <input 
              type="text" 
              name="title"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Neighborhood Town Hall"
              value={formData.title}
              onChange={handleInputChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Date *</label>
              <input 
                type="date" 
                name="date"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.date}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Time *</label>
              <input 
                type="time" 
                name="time"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.time}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Location</label>
            <input 
              type="text" 
              name="location"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Main Hall"
              value={formData.location}
              onChange={handleInputChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Program</label>
              <select 
                name="ministry"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.ministry}
                onChange={handleInputChange}
              >
                <option>All</option>
                <option>Fitness &amp; Wellness</option>
                <option>After-School Program</option>
                <option>Arts &amp; Crafts</option>
                <option>Senior Services</option>
                <option>Volunteer Corps</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Capacity</label>
              <input 
                type="number" 
                name="capacity"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
                placeholder="50"
                min="0"
                value={formData.capacity}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <p className="text-[10px] text-white/60 mt-2">* Required fields</p>
        </div>
      </Modal>
    </div>
  )
}