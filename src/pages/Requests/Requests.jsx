import { useState, useMemo, useEffect } from 'react'
import { 
  Search, Plus, FileText, Filter, Calendar, User, 
  CheckCircle, XCircle, Clock, Eye, Edit, Trash, 
  MessageSquare, Users, Building, Heart, Package
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { requestAPI } from '../../services/api'

// Role-based access
const currentUser = { name: 'Alex Morgan', role: 'admin' }

const statusColors = {
  'Pending': 'bg-amber-400/15 text-amber-300',
  'Under Review': 'bg-sky-400/15 text-sky-300',
  'Approved': 'bg-emerald-400/15 text-emerald-300',
  'Rejected': 'bg-rose-400/15 text-rose-300',
  'Scheduled': 'bg-violet-400/15 text-violet-300',
  'Completed': 'bg-white/10 text-white/70',
}

const priorityColors = {
  'High': 'bg-rose-400/15 text-rose-300',
  'Medium': 'bg-amber-400/15 text-amber-300',
  'Low': 'bg-emerald-400/15 text-emerald-300',
}

const requestIcons = {
  'Facility Booking': <Building size={14} className="text-[#E8A94E]" />,
  'Equipment Rental': <Package size={14} className="text-[#E8A94E]" />,
  'Volunteer Application': <Heart size={14} className="text-[#E8A94E]" />,
  'General Inquiry': <MessageSquare size={14} className="text-[#E8A94E]" />,
}

const requestTypes = ['Facility Booking', 'Equipment Rental', 'Volunteer Application', 'General Inquiry']
const statuses = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Scheduled', 'Completed']
const priorities = ['High', 'Medium', 'Low']

export default function Requests() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingRequest, setEditingRequest] = useState(null)
  const [formData, setFormData] = useState({
    type: 'Facility Booking',
    requester: '',
    description: '',
    date: '',
    priority: 'Medium'
  })
  const [filters, setFilters] = useState({ 
    type: 'All Types',
    status: 'All Status',
    priority: 'All Priorities'
  })
  const { showToast } = useToast()

  // Check permissions
  const canEdit = currentUser.role === 'admin' || currentUser.role === 'secretary'
  const canDelete = currentUser.role === 'admin'

  // Fetch requests from API
  const fetchRequests = async () => {
    setLoading(true)
    try {
      const response = await requestAPI.getAll()
      setRequests(response.data || [])
    } catch (error) {
      console.error('Error fetching requests:', error)
      showToast('Failed to load requests', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  // Memoized filtered requests
  const filteredRequests = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return requests.filter(req => {
      const searchMatch = 
        req.requester?.toLowerCase().includes(term) ||
        req.type?.toLowerCase().includes(term) ||
        req.status?.toLowerCase().includes(term) ||
        req.priority?.toLowerCase().includes(term) ||
        req.description?.toLowerCase().includes(term) ||
        req.assigned_to?.toLowerCase().includes(term)
      
      const typeMatch = filters.type === 'All Types' || req.type === filters.type
      const statusMatch = filters.status === 'All Status' || req.status === filters.status
      const priorityMatch = filters.priority === 'All Priorities' || req.priority === filters.priority
      
      return searchMatch && typeMatch && statusMatch && priorityMatch
    })
  }, [requests, searchTerm, filters])

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      type: 'Facility Booking',
      requester: '',
      description: '',
      date: '',
      priority: 'Medium'
    })
    setEditingRequest(null)
  }

  // Add Request - USING REAL API
  const handleAddRequest = async () => {
    if (!formData.requester.trim()) {
      showToast('Please enter a requester name', 'error')
      return
    }
    if (!formData.description.trim()) {
      showToast('Please enter a description', 'error')
      return
    }
    if (!formData.date) {
      showToast('Please select a date', 'error')
      return
    }

    try {
      const response = await requestAPI.create({
        type: formData.type,
        requester: formData.requester,
        description: formData.description,
        request_date: formData.date,
        priority: formData.priority,
        status: 'Pending'
      })
      
      setRequests([response.data, ...requests])
      showToast(`✅ "${response.data.type}" request submitted!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding request:', error)
      showToast('Failed to submit request', 'error')
    }
  }

  // Edit Request - USING REAL API
  const handleEditRequest = async () => {
    if (!formData.requester.trim()) {
      showToast('Please enter a requester name', 'error')
      return
    }
    if (!formData.description.trim()) {
      showToast('Please enter a description', 'error')
      return
    }

    try {
      const response = await requestAPI.update(editingRequest.id, {
        type: formData.type,
        requester: formData.requester,
        description: formData.description,
        request_date: formData.date,
        priority: formData.priority
      })
      
      setRequests(requests.map(r =>
        r.id === editingRequest.id ? { ...r, ...response.data } : r
      ))
      showToast(`✅ "${formData.type}" request updated!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error updating request:', error)
      showToast('Failed to update request', 'error')
    }
  }

  // Open modal for editing
  const openEditModal = (request) => {
    setEditingRequest(request)
    let dateValue = ''
    if (request.request_date) {
      const d = new Date(request.request_date)
      dateValue = d.toISOString().split('T')[0]
    }
    
    setFormData({
      type: request.type,
      requester: request.requester,
      description: request.description,
      date: dateValue,
      priority: request.priority || 'Medium'
    })
    setIsModalOpen(true)
  }

  // Delete request - USING REAL API
  const handleDeleteRequest = async (id, requester, type) => {
    if (!canDelete) {
      showToast('You do not have permission to delete requests', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete "${type}" request from ${requester}?`)) {
      try {
        await requestAPI.delete(id)
        setRequests(requests.filter(r => r.id !== id))
        showToast(`🗑️ "${type}" request from ${requester} has been deleted.`, 'warning')
      } catch (error) {
        console.error('Error deleting request:', error)
        showToast('Failed to delete request', 'error')
      }
    }
  }

  // Toggle status - USING REAL API
  const handleToggleStatus = async (id, currentStatus) => {
    if (!canEdit) {
      showToast('You do not have permission to change status', 'error')
      return
    }
    const statusCycle = {
      'Pending': 'Under Review',
      'Under Review': 'Approved',
      'Approved': 'Scheduled',
      'Scheduled': 'Completed',
      'Completed': 'Pending'
    }
    const newStatus = statusCycle[currentStatus] || 'Pending'
    
    try {
      await requestAPI.update(id, { status: newStatus })
      setRequests(requests.map(r => 
        r.id === id ? { ...r, status: newStatus } : r
      ))
      const request = requests.find(r => r.id === id)
      showToast(`✅ "${request?.type}" request is now ${newStatus}`, 'success')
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
          <p className="mt-4 text-white/60">Loading requests…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <FileText className="inline mr-2 text-[#E8A94E]" size={22} />Requests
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
          <div className="text-xl font-bold text-white">{requests.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Pending</div>
          <div className="text-xl font-bold text-amber-300">{requests.filter(r => r.status === 'Pending' || r.status === 'Under Review').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Approved</div>
          <div className="text-xl font-bold text-emerald-300">{requests.filter(r => r.status === 'Approved' || r.status === 'Scheduled').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Completed</div>
          <div className="text-xl font-bold text-white/60">{requests.filter(r => r.status === 'Completed').length}</div>
        </div>
      </div>

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl mb-2 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        >
          <option>All Types</option>
          {requestTypes.map(type => (
            <option key={type}>{type}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option>All Status</option>
          {statuses.map(status => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
        >
          <option>All Priorities</option>
          {priorities.map(priority => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
        <Button 
          variant="accent" 
          size="sm" 
          className="px-2 py-0.5 text-[10px]"
          onClick={() => {
            setFilters({ type: 'All Types', status: 'All Status', priority: 'All Priorities' })
            setSearchTerm('')
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">{filteredRequests.length} of {requests.length}</span>
      </div>

      {/* Requests Grid - Scrollable */}
      <div className="flex-1 overflow-auto">
        <div className="space-y-1.5">
          {filteredRequests.length > 0 ? (
            filteredRequests.map((request) => (
              <div key={request.id} className="rounded-xl p-2 hover:shadow-md transition-shadow glass">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                      {requestIcons[request.type]}
                      <span className="font-semibold text-white text-xs">{request.type}</span>
                      <button 
                        onClick={() => handleToggleStatus(request.id, request.status)}
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer hover:opacity-80 transition-opacity ${statusColors[request.status]}`}
                        title="Click to change status"
                        disabled={!canEdit}
                      >
                        {request.status}
                      </button>
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${priorityColors[request.priority]}`}>
                        {request.priority}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-white/60 mb-0.5">
                      <span><User size={10} className="inline mr-0.5" /> {request.requester}</span>
                      <span><Calendar size={10} className="inline mr-0.5" /> {request.request_date || request.date}</span>
                      <span><Users size={10} className="inline mr-0.5" /> Assigned: {request.assigned_to || request.assignedTo || 'Unassigned'}</span>
                    </div>
                    <p className="text-[11px] text-white line-clamp-1">{request.description}</p>
                  </div>
                  <div className="flex gap-0.5 flex-shrink-0">
                    <button className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10">
                      <Eye size={12} />
                    </button>
                    {canEdit && (
                      <button 
                        className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10"
                        onClick={() => openEditModal(request)}
                      >
                        <Edit size={12} />
                      </button>
                    )}
                    {canDelete && (
                      <button 
                        className="text-white/60 hover:text-rose-300 px-1 py-0.5 rounded hover:bg-white/10"
                        onClick={() => handleDeleteRequest(request.id, request.requester, request.type)}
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
              <FileText size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">No requests found</p>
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

      {/* Modal - Add/Edit Request */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); resetForm() }}
        title={editingRequest ? 'Edit Request' : 'New Request'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button size="sm" onClick={editingRequest ? handleEditRequest : handleAddRequest}>
              {editingRequest ? 'Update' : 'Submit'}
            </Button>
          </>
        }
      >
        <div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Request Type *</label>
            <select 
              name="type"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
              value={formData.type}
              onChange={handleInputChange}
            >
              {requestTypes.map(type => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Requester Name *</label>
            <input 
              type="text" 
              name="requester"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="Full name"
              value={formData.requester}
              onChange={handleInputChange}
            />
          </div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Description *</label>
            <textarea 
              name="description"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm min-h-[60px]" 
              placeholder="Provide details about your request..."
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Preferred Date *</label>
              <input 
                type="date" 
                name="date"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.date}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Priority</label>
              <select 
                name="priority"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.priority}
                onChange={handleInputChange}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>
          <p className="text-[10px] text-white/60 mt-2">* Required fields</p>
        </div>
      </Modal>
    </div>
  )
}