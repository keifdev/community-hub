import { useState, useMemo, useEffect } from 'react'
import { Search, Plus, Users as UsersIcon, Edit, Key, Ban, Filter, UserCog } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { userAPI } from '../../services/api'

// Role-based access - only admin can manage users
const currentUser = { name: 'Alex Morgan', role: 'admin' }

const roleColors = {
  admin: 'bg-emerald-400/20 text-emerald-200',
  secretary: 'bg-[#5a7a5a] text-white',
  treasurer: 'bg-[#E8A94E] text-[#1E3D32]',
  leader: 'bg-sky-400/20 text-sky-200',
}

const statusColors = {
  Active: 'bg-emerald-400/15 text-emerald-300',
  Inactive: 'bg-white/10 text-white/50',
  Suspended: 'bg-rose-400/15 text-rose-300',
}

export default function Users() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    role: 'admin',
    status: 'Active'
  })
  const [filters, setFilters] = useState({ 
    role: 'All Roles',
    status: 'All Status'
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const { showToast } = useToast()

  // Check permissions - only admin can manage users
  const canEdit = currentUser.role === 'admin'
  const canDelete = currentUser.role === 'admin'

  // Fetch users from API
  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await userAPI.getAll()
      setUsers(response.data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      showToast('Failed to load users', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // Memoized filtered users
  const filteredUsers = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return users.filter(u => {
      const searchMatch = 
        u.name?.toLowerCase().includes(term) ||
        u.username?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.role?.toLowerCase().includes(term) ||
        u.status?.toLowerCase().includes(term)
      
      const roleMatch = filters.role === 'All Roles' || u.role === filters.role
      const statusMatch = filters.status === 'All Status' || u.status === filters.status
      
      return searchMatch && roleMatch && statusMatch
    })
  }, [users, searchTerm, filters])

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const paginatedUsers = filteredUsers.slice(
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
      name: '',
      username: '',
      email: '',
      role: 'admin',
      status: 'Active'
    })
    setEditingUser(null)
  }

  // Generate username from name
  const generateUsername = (name) => {
    return name.toLowerCase().replace(/[^a-z\s]/g, '').trim().replace(/\s+/g, '.')
  }

  // Add User - USING REAL API
  const handleAddUser = async () => {
    if (!formData.name.trim()) {
      showToast('Please enter a name', 'error')
      return
    }
    if (!formData.email.trim()) {
      showToast('Please enter an email', 'error')
      return
    }

    const username = formData.username.trim() || generateUsername(formData.name)

    try {
      const response = await userAPI.create({
        name: formData.name,
        username: username,
        email: formData.email,
        role: formData.role,
        status: formData.status
      })
      
      setUsers([response.data, ...users])
      showToast(`✅ ${response.data.name} added as ${response.data.role}!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding user:', error)
      showToast('Failed to add user', 'error')
    }
  }

  // Edit User - USING REAL API
  const handleEditUser = async () => {
    if (!formData.name.trim()) {
      showToast('Please enter a name', 'error')
      return
    }
    if (!formData.email.trim()) {
      showToast('Please enter an email', 'error')
      return
    }

    const username = formData.username.trim() || generateUsername(formData.name)

    try {
      const response = await userAPI.update(editingUser.id, {
        name: formData.name,
        username: username,
        email: formData.email,
        role: formData.role,
        status: formData.status
      })
      
      setUsers(users.map(u =>
        u.id === editingUser.id ? { ...u, ...response.data } : u
      ))
      showToast(`✅ ${formData.name} updated successfully!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error updating user:', error)
      showToast('Failed to update user', 'error')
    }
  }

  // Open modal for editing
  const openEditModal = (user) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      username: user.username || '',
      email: user.email,
      role: user.role,
      status: user.status
    })
    setIsModalOpen(true)
  }

  // Delete user - USING REAL API
  const handleDeleteUser = async (id, name) => {
    if (!canDelete) {
      showToast('You do not have permission to delete users', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await userAPI.delete(id)
        setUsers(users.filter(u => u.id !== id))
        showToast(`🗑️ "${name}" has been deleted.`, 'warning')
      } catch (error) {
        console.error('Error deleting user:', error)
        showToast('Failed to delete user', 'error')
      }
    }
  }

  // Toggle user status (Active/Inactive/Suspended cycle) - USING REAL API
  const handleToggleStatus = async (id, currentStatus) => {
    if (!canEdit) {
      showToast('You do not have permission to change user status', 'error')
      return
    }
    const statusCycle = {
      'Active': 'Inactive',
      'Inactive': 'Suspended',
      'Suspended': 'Active'
    }
    const newStatus = statusCycle[currentStatus] || 'Active'
    
    try {
      await userAPI.update(id, { status: newStatus })
      setUsers(users.map(u => 
        u.id === id ? { ...u, status: newStatus } : u
      ))
      const user = users.find(u => u.id === id)
      showToast(`✅ ${user?.name} is now ${newStatus}`, 'success')
    } catch (error) {
      console.error('Error updating status:', error)
      showToast('Failed to update status', 'error')
    }
  }

  // Get unique values for filter dropdowns
  const roles = ['All Roles', ...new Set(users.map(u => u.role || 'user'))]
  const statuses = ['All Status', ...new Set(users.map(u => u.status || 'Active'))]

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading users…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <UserCog className="inline mr-2 text-[#E8A94E]" size={22} />User Management
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-white/10 border border-white/10 rounded-full px-3 py-1 gap-2">
            <Search size={14} className="text-white/60" />
            <input 
              type="text" 
              placeholder="Search users..." 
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
          {canEdit && (
            <Button size="sm" onClick={() => { resetForm(); setIsModalOpen(true) }}>
              <Plus size={14} /> Add
            </Button>
          )}
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-2 mb-2 flex-shrink-0">
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Total</div>
          <div className="text-xl font-bold text-white">{users.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Admins</div>
          <div className="text-xl font-bold text-white">{users.filter(u => u.role === 'admin').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Active</div>
          <div className="text-xl font-bold text-emerald-300">{users.filter(u => u.status === 'Active').length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Roles</div>
          <div className="text-xl font-bold text-white">{new Set(users.map(u => u.role)).size}</div>
        </div>
      </div>

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl mb-2 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        >
          {roles.map(role => (
            <option key={role} value={role}>{role === 'All Roles' ? 'All Roles' : role.charAt(0).toUpperCase() + role.slice(1)}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          {statuses.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <Button 
          variant="accent" 
          size="sm" 
          className="px-2 py-0.5 text-[10px]"
          onClick={() => {
            setFilters({ role: 'All Roles', status: 'All Status' })
            setSearchTerm('')
            setCurrentPage(1)
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">{paginatedUsers.length} of {filteredUsers.length}</span>
      </div>

      {/* Users Table - Fills remaining space */}
      <div className="flex-1 overflow-hidden rounded-xl glass">
        <div className="h-full overflow-auto">
          <table className="w-full text-[11px]">
            <thead className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
              <tr>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">User</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Username</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Role</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Email</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Last Login</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Status</th>
                <th className="text-center px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="px-2 py-1.5 flex items-center gap-1.5">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-semibold text-[10px] ${roleColors[user.role] || 'bg-gray-500 text-white'}`}>
                        {user.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
                      </div>
                      <span className="text-xs">{user.name}</span>
                    </td>
                    <td className="px-2 py-1.5 text-xs">{user.username}</td>
                    <td className="px-2 py-1.5">
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold capitalize ${roleColors[user.role] || 'bg-gray-500 text-white'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-xs truncate max-w-[100px]">{user.email}</td>
                    <td className="px-2 py-1.5 text-[10px]">{user.last_login || user.lastLogin || 'Never'}</td>
                    <td className="px-2 py-1.5">
                      <button 
                        onClick={() => handleToggleStatus(user.id, user.status)}
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer hover:opacity-80 transition-opacity ${statusColors[user.status] || statusColors.Active}`}
                        title="Click to change status"
                        disabled={!canEdit}
                      >
                        {user.status}
                      </button>
                    </td>
                    <td className="px-2 py-1.5 text-center whitespace-nowrap">
                      {canEdit && (
                        <>
                          <button 
                            className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10"
                            onClick={() => openEditModal(user)}
                            title="Edit User"
                          >
                            <Edit size={12} />
                          </button>
                          <button 
                            className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10"
                            onClick={() => handleToggleStatus(user.id, user.status)}
                            title={`${user.status === 'Active' ? 'Deactivate' : 'Activate'} User`}
                          >
                            <Key size={12} />
                          </button>
                        </>
                      )}
                      {canDelete && (
                        <button 
                          className="text-white/60 hover:text-rose-300 px-1 py-0.5 rounded hover:bg-white/10"
                          onClick={() => handleDeleteUser(user.id, user.name)}
                          title="Delete User"
                        >
                          <Ban size={12} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-xs text-white/60">No users found</td>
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

      {/* Modal - Add/Edit User */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); resetForm() }}
        title={editingUser ? 'Edit User' : 'Add User'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button size="sm" onClick={editingUser ? handleEditUser : handleAddUser}>
              {editingUser ? 'Update' : 'Save'} User
            </Button>
          </>
        }
      >
        <div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Full Name *</label>
            <input 
              type="text" 
              name="name"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Angela Reyes"
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Username</label>
            <input 
              type="text" 
              name="username"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. angela.reyes"
              value={formData.username}
              onChange={handleInputChange}
            />
            <p className="text-[10px] text-white/60 mt-0.5">Leave blank to auto-generate</p>
          </div>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Email *</label>
            <input 
              type="email" 
              name="email"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="name@greenfield-center.org"
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Role *</label>
              <select 
                name="role"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.role}
                onChange={handleInputChange}
              >
                <option value="admin">Administrator</option>
                <option value="secretary">Secretary</option>
                <option value="treasurer">Treasurer</option>
                <option value="leader">Program Leader</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Status *</label>
              <select 
                name="status"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.status}
                onChange={handleInputChange}
              >
                <option>Active</option>
                <option>Inactive</option>
                <option>Suspended</option>
              </select>
            </div>
          </div>
          <p className="text-[10px] text-white/60 mt-2">* Required fields</p>
        </div>
      </Modal>
    </div>
  )
}