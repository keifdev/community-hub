import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Layers, Users, Calendar, UserPlus, Edit, Filter, Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { ministryAPI } from '../../services/api'

// Role-based access
const currentUser = { name: 'Alex Morgan', role: 'admin' }

const iconMap = {
  'fa-music': '🎵',
  'fa-users': '👥',
  'fa-child': '👶',
  'fa-video': '📹',
  'fa-hands-praying': '🧘',
  'fa-globe': '🌍',
  'fa-male': '👨',
  'fa-female': '👩',
  'fa-hand-holding-heart': '❤️',
}

const iconColors = ['accent', '', 'secondary', 'light']

export default function Ministries() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [ministries, setMinistries] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingMinistry, setEditingMinistry] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    leader: '',
    icon: 'fa-music'
  })
  const [filters, setFilters] = useState({ 
    type: 'All Programs',
    leader: 'All Leaders'
  })
  const { showToast } = useToast()

  // Check permissions
  const canEdit = currentUser.role === 'admin' || currentUser.role === 'secretary'
  const canDelete = currentUser.role === 'admin'

  // Fetch ministries from API
  const fetchMinistries = async () => {
    setLoading(true)
    try {
      const response = await ministryAPI.getAll()
      setMinistries(response.data || [])
    } catch (error) {
      console.error('Error fetching ministries:', error)
      showToast('Failed to load programs', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMinistries()
  }, [])

  // Memoized filtered ministries
  const filteredMinistries = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return ministries.filter(m => {
      const searchMatch = 
        m.name?.toLowerCase().includes(term) ||
        m.leader?.toLowerCase().includes(term)
      
      const typeMatch = filters.type === 'All Programs' || m.name === filters.type
      const leaderMatch = filters.leader === 'All Leaders' || m.leader === filters.leader
      
      return searchMatch && typeMatch && leaderMatch
    })
  }, [ministries, searchTerm, filters])

  // Get unique values for filter dropdowns
  const ministryTypes = ['All Programs', ...new Set(ministries.map(m => m.name))]
  const leaders = ['All Leaders', ...new Set(ministries.map(m => m.leader))]

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      leader: '',
      icon: 'fa-music'
    })
    setEditingMinistry(null)
  }

  // Add Ministry - USING REAL API
  const handleAddMinistry = async () => {
    if (!formData.name.trim()) {
      showToast('Please enter a program name', 'error')
      return
    }
    if (!formData.leader.trim()) {
      showToast('Please enter a leader name', 'error')
      return
    }

    try {
      const response = await ministryAPI.create({
        name: formData.name,
        leader: formData.leader,
        icon: formData.icon
      })
      
      setMinistries([response.data, ...ministries])
      showToast(`✅ "${formData.name}" program created!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding ministry:', error)
      showToast('Failed to create program', 'error')
    }
  }

  // Edit Ministry - USING REAL API
  const handleEditMinistry = async () => {
    if (!formData.name.trim()) {
      showToast('Please enter a program name', 'error')
      return
    }
    if (!formData.leader.trim()) {
      showToast('Please enter a leader name', 'error')
      return
    }

    try {
      const response = await ministryAPI.update(editingMinistry.id, {
        name: formData.name,
        leader: formData.leader,
        icon: formData.icon
      })
      
      setMinistries(ministries.map(m =>
        m.id === editingMinistry.id ? { ...m, ...response.data } : m
      ))
      showToast(`✅ "${formData.name}" updated successfully!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error updating ministry:', error)
      showToast('Failed to update program', 'error')
    }
  }

  // Open modal for editing
  const openEditModal = (ministry) => {
    setEditingMinistry(ministry)
    setFormData({
      name: ministry.name,
      leader: ministry.leader || '',
      icon: ministry.icon || 'fa-music'
    })
    setIsModalOpen(true)
  }

  // Delete ministry - USING REAL API
  const handleDeleteMinistry = async (id, name) => {
    if (!canDelete) {
      showToast('You do not have permission to delete programs', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await ministryAPI.delete(id)
        setMinistries(ministries.filter(m => m.id !== id))
        showToast(`🗑️ "${name}" has been deleted.`, 'warning')
      } catch (error) {
        console.error('Error deleting ministry:', error)
        showToast('Failed to delete program', 'error')
      }
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading programs…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <Layers className="inline mr-2 text-[#E8A94E]" size={22} />Programs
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
          <div className="text-xl font-bold text-white">{ministries.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Members</div>
          <div className="text-xl font-bold text-white">{ministries.reduce((sum, m) => sum + (m.members || 0), 0)}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Leaders</div>
          <div className="text-xl font-bold text-white">{ministries.reduce((sum, m) => sum + (m.leaders || 1), 0)}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Events</div>
          <div className="text-xl font-bold text-white">{ministries.reduce((sum, m) => sum + (m.events || 0), 0)}</div>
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
          {ministryTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.leader}
          onChange={(e) => setFilters({ ...filters, leader: e.target.value })}
        >
          {leaders.map(leader => (
            <option key={leader} value={leader}>{leader}</option>
          ))}
        </select>
        <Button 
          variant="accent" 
          size="sm" 
          className="px-2 py-0.5 text-[10px]"
          onClick={() => {
            setFilters({ type: 'All Programs', leader: 'All Leaders' })
            setSearchTerm('')
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">{filteredMinistries.length} of {ministries.length}</span>
      </div>

      {/* Program Cards Grid - Scrollable */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-3 gap-2 pb-1">
          {filteredMinistries.length > 0 ? (
            filteredMinistries.map((ministry, idx) => {
              const colorClass = iconColors[idx % iconColors.length]
              return (
                <div key={ministry.id} className="rounded-xl p-2 hover:shadow-md transition-all hover:-translate-y-0.5 glass">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-base ${
                      colorClass === 'accent' ? 'bg-[#E8A94E] text-[#1E3D32]' :
                      colorClass === 'secondary' ? 'bg-[#5a7a5a] text-white' :
                      colorClass === 'light' ? 'bg-white/15 text-white' :
                      'bg-white/15 text-white'
                    }`}>
                      {iconMap[ministry.icon] || '🏛️'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-white truncate">{ministry.name}</div>
                      <div className="text-[10px] text-white/60 truncate"><Users size={10} className="inline mr-0.5" /> {ministry.leader || 'Unassigned'}</div>
                    </div>
                  </div>
                  <div className="flex gap-2 py-1 border-y border-white/10 text-center">
                    <div className="flex-1">
                      <div className="text-sm font-bold text-white">{ministry.members || 0}</div>
                      <div className="text-[8px] text-white/60 uppercase">Members</div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-white">{ministry.leaders || 1}</div>
                      <div className="text-[8px] text-white/60 uppercase">Leaders</div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-white">{ministry.events || 0}</div>
                      <div className="text-[8px] text-white/60 uppercase">Events</div>
                    </div>
                  </div>
                  <div className="flex gap-1 mt-1">
                    <Link to={`/ministries/${ministry.id}`} className="flex-1">
                      <Button size="sm" className="w-full justify-center text-[10px] py-1">View</Button>
                    </Link>
                    {canEdit && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-[10px] py-1 px-2"
                        onClick={() => openEditModal(ministry)}
                      >
                        Edit
                      </Button>
                    )}
                    {canDelete && (
                      <Button 
                        variant="danger" 
                        size="sm" 
                        className="text-[10px] py-1 px-2"
                        onClick={() => handleDeleteMinistry(ministry.id, ministry.name)}
                      >
                        <Trash2 size={12} />
                      </Button>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="col-span-full text-center py-8 text-white/60">
              <Layers size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">No programs found</p>
            </div>
          )}
        </div>
      </div>

      {/* Program Members Table - Compact */}
      <Card className="p-2 mt-1 flex-shrink-0">
        <h4 className="font-semibold text-white flex justify-between items-center mb-1 text-xs">
          Fitness &amp; Wellness Members
          <span className="font-normal text-[10px] text-white/60"><Users size={12} className="inline mr-0.5" /> 24 members · 3 leaders</span>
        </h4>
        <div className="overflow-x-auto max-h-20 overflow-y-auto">
          <table className="w-full text-[10px]">
            <thead className="border-b border-white/10 sticky top-0 bg-white/5 backdrop-blur-md">
              <tr>
                <th className="text-left py-0.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Member</th>
                <th className="text-left py-0.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">ID</th>
                <th className="text-left py-0.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Role</th>
                <th className="text-left py-0.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Status</th>
                <th className="text-right py-0.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/10 last:border-0">
                <td className="py-0.5 flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-[8px]">JD</div>
                  <span className="text-[10px]">John Dela Cruz</span>
                </td>
                <td className="py-0.5 text-[10px]">GCH-1024</td>
                <td className="py-0.5"><span className="px-1 py-0.5 rounded-full text-[8px] font-semibold bg-[#F4C57D] text-[#1E3D32]">Leader</span></td>
                <td className="py-0.5"><span className="px-1 py-0.5 rounded-full text-[8px] font-semibold bg-emerald-400/15 text-emerald-300">Active</span></td>
                <td className="py-0.5 text-right">
                  <button className="text-white/60 hover:text-white px-0.5 py-0.5 rounded hover:bg-white/10">
                    <Edit size={10} />
                  </button>
                  <button className="text-white/60 hover:text-rose-300 px-0.5 py-0.5 rounded hover:bg-white/10">
                    <UserPlus size={10} />
                  </button>
                </td>
              </tr>
              <tr className="border-b border-white/10 last:border-0">
                <td className="py-0.5 flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-[8px]">RT</div>
                  <span className="text-[10px]">Rachel Tan</span>
                </td>
                <td className="py-0.5 text-[10px]">GCH-1189</td>
                <td className="py-0.5"><span className="px-1 py-0.5 rounded-full text-[8px] font-semibold bg-[#F4C57D] text-[#1E3D32]">Leader</span></td>
                <td className="py-0.5"><span className="px-1 py-0.5 rounded-full text-[8px] font-semibold bg-emerald-400/15 text-emerald-300">Active</span></td>
                <td className="py-0.5 text-right">
                  <button className="text-white/60 hover:text-white px-0.5 py-0.5 rounded hover:bg-white/10">
                    <Edit size={10} />
                  </button>
                  <button className="text-white/60 hover:text-rose-300 px-0.5 py-0.5 rounded hover:bg-white/10">
                    <UserPlus size={10} />
                  </button>
                </td>
              </tr>
              <tr className="border-b border-white/10 last:border-0">
                <td className="py-0.5 flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-[8px]">MR</div>
                  <span className="text-[10px]">Mark Rivera</span>
                </td>
                <td className="py-0.5 text-[10px]">GCH-1072</td>
                <td className="py-0.5">Member</td>
                <td className="py-0.5"><span className="px-1 py-0.5 rounded-full text-[8px] font-semibold bg-emerald-400/15 text-emerald-300">Active</span></td>
                <td className="py-0.5 text-right">
                  <button className="text-white/60 hover:text-white px-0.5 py-0.5 rounded hover:bg-white/10">
                    <Edit size={10} />
                  </button>
                  <button className="text-white/60 hover:text-rose-300 px-0.5 py-0.5 rounded hover:bg-white/10">
                    <UserPlus size={10} />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal - Add/Edit Program */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); resetForm() }}
        title={editingMinistry ? 'Edit Program' : 'New Program'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button size="sm" onClick={editingMinistry ? handleEditMinistry : handleAddMinistry}>
              {editingMinistry ? 'Update' : 'Save'} Program
            </Button>
          </>
        }
      >
        <div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Program Name *</label>
            <input 
              type="text" 
              name="name"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Arts &amp; Crafts"
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Leader Name *</label>
            <input 
              type="text" 
              name="leader"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Alex Morgan"
              value={formData.leader}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Icon</label>
            <select 
              name="icon"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
              value={formData.icon}
              onChange={handleInputChange}
            >
              <option value="fa-music">🎵 Music</option>
              <option value="fa-users">👥 People</option>
              <option value="fa-child">👶 Children</option>
              <option value="fa-video">📹 Video</option>
              <option value="fa-hands-praying">🧘 Wellness</option>
              <option value="fa-globe">🌍 Global</option>
              <option value="fa-hand-holding-heart">❤️ Heart</option>
            </select>
          </div>
          <p className="text-[10px] text-white/60 mt-2">* Required fields</p>
        </div>
      </Modal>
    </div>
  )
}