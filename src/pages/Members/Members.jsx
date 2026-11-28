import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Edit, User, Archive, Filter, Users } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import MemberForm from './MemberForm'
import { useToast } from '../../context/ToastContext'
import { memberAPI } from '../../services/api'

// Role-based access - will be used for hiding/showing
const currentUser = { name: 'Alex Morgan', role: 'admin' }

export default function Members() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({ ministry: 'All Programs', status: 'All Status' })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15
  const { showToast } = useToast()

  // Check if user has permission to edit/delete
  const canEdit = currentUser.role === 'admin' || currentUser.role === 'secretary'
  const canDelete = currentUser.role === 'admin'

  // Fetch members from API
  const fetchMembers = async () => {
    setLoading(true)
    try {
      const response = await memberAPI.getAll()
      setMembers(response.data)
    } catch (error) {
      console.error('Error fetching members:', error)
      showToast('Failed to load members', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Load members on component mount
  useEffect(() => {
    fetchMembers()
  }, [])

  // Memoized filtered members
  const filteredMembers = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return members.filter(m => {
      const searchMatch = 
        m.name?.toLowerCase().includes(term) ||
        m.member_id?.toLowerCase().includes(term) ||
        m.first_name?.toLowerCase().includes(term) ||
        m.last_name?.toLowerCase().includes(term)
      
      const ministryMatch = filters.ministry === 'All Programs' || m.ministry === filters.ministry
      const statusMatch = filters.status === 'All Status' || m.status === filters.status
      
      return searchMatch && ministryMatch && statusMatch
    })
  }, [members, searchTerm, filters])

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage)
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Handle page change
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  // Get full name from member object
  const getFullName = (member) => {
    if (member.name) return member.name
    return `${member.first_name || ''} ${member.last_name || ''}`.trim()
  }

  // Form handlers - NOW USING REAL API
  const handleAddMember = async (memberData) => {
    try {
      const response = await memberAPI.create({
        first_name: memberData.name.split(' ')[0] || memberData.name,
        last_name: memberData.name.split(' ').slice(1).join(' ') || 'Unknown',
        contact_number: memberData.contact,
        status: memberData.status,
        member_id: `GCH-${Date.now().toString().slice(-6)}`,
      })
      setMembers([response.data, ...members])
      showToast(`✅ ${memberData.name} added successfully!`, 'success')
      setIsModalOpen(false)
    } catch (error) {
      console.error('Error adding member:', error)
      showToast('Failed to add member', 'error')
    }
  }

  const handleEditMember = async (memberData) => {
    try {
      const response = await memberAPI.update(editingMember.id, {
        first_name: memberData.name.split(' ')[0] || memberData.name,
        last_name: memberData.name.split(' ').slice(1).join(' ') || 'Unknown',
        contact_number: memberData.contact,
        status: memberData.status,
      })
      setMembers(members.map(m =>
        m.id === editingMember.id ? { ...m, ...response.data } : m
      ))
      setEditingMember(null)
      showToast(`✅ ${memberData.name} updated successfully!`, 'success')
      setIsModalOpen(false)
    } catch (error) {
      console.error('Error updating member:', error)
      showToast('Failed to update member', 'error')
    }
  }

  const handleDeleteMember = async (memberId, memberName) => {
    if (!canDelete) {
      showToast('You do not have permission to delete members', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete ${memberName}?`)) {
      try {
        await memberAPI.delete(memberId)
        setMembers(members.filter(m => m.id !== memberId))
        showToast(`🗑️ ${memberName} has been removed.`, 'warning')
      } catch (error) {
        console.error('Error deleting member:', error)
        showToast('Failed to delete member', 'error')
      }
    }
  }

  // Get unique programs for filter dropdown
  const ministries = ['All Programs', ...new Set(members.map(m => m.ministry || 'Unknown'))]

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading members…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-3 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <Users className="inline mr-2 text-[#E8A94E]" size={22} />Members
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-white/10 border border-white/10 rounded-full px-3 py-1 gap-2">
            <Search size={14} className="text-white/60" />
            <input
              type="text"
              placeholder="Search members..."
              className="bg-transparent border-none outline-none text-sm w-28 py-1"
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
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus size={14} /> Add
            </Button>
          )}
        </div>
      </div>

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl mb-2 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-2.5 py-1 border border-white/10 rounded-full bg-white/10 text-xs outline-none"
          value={filters.ministry}
          onChange={(e) => setFilters({ ...filters, ministry: e.target.value })}
        >
          {ministries.map(ministry => (
            <option key={ministry} value={ministry}>{ministry}</option>
          ))}
        </select>
        <select 
          className="px-2.5 py-1 border border-white/10 rounded-full bg-white/10 text-xs outline-none"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="All Status">All Status</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Inactive">Inactive</option>
        </select>
        <Button 
          variant="accent" 
          size="sm" 
          className="px-3 py-0.5 text-xs"
          onClick={() => {
            setFilters({ ministry: 'All Programs', status: 'All Status' })
            setSearchTerm('')
            setCurrentPage(1)
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">
          {paginatedMembers.length} of {filteredMembers.length}
        </span>
      </div>

      {/* Table - Fills remaining space with internal scroll */}
      <div className="flex-1 overflow-hidden rounded-xl glass">
        <div className="h-full overflow-auto">
          <table className="w-full text-xs">
            <thead className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Member</th>
                <th className="text-left px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">ID</th>
                <th className="text-left px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Program</th>
                <th className="text-left px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Joined</th>
                <th className="text-left px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Contact</th>
                <th className="text-left px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Status</th>
                <th className="text-right px-3 py-2 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedMembers.length > 0 ? (
                paginatedMembers.map((member) => {
                  const name = getFullName(member)
                  const memberId = member.member_id || member.memberId
                  const ministry = member.ministry || 'Unassigned'
                  const joined = member.membership_date || member.joined || 'N/A'
                  const contact = member.contact_number || member.contact || 'N/A'
                  
                  return (
                    <tr key={member.id} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                      <td className="px-3 py-1.5 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-[10px]">
                          {name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <span className="text-xs">{name}</span>
                      </td>
                      <td className="px-3 py-1.5 text-xs font-medium">{memberId}</td>
                      <td className="px-3 py-1.5 text-xs">{ministry}</td>
                      <td className="px-3 py-1.5 text-xs">{joined}</td>
                      <td className="px-3 py-1.5 text-xs">{contact}</td>
                      <td className="px-3 py-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          member.status?.toLowerCase() === 'active' ? 'bg-emerald-400/15 text-emerald-300' :
                          member.status?.toLowerCase() === 'pending' ? 'bg-amber-400/15 text-amber-300' :
                          member.status?.toLowerCase() === 'inactive' ? 'bg-white/10 text-white/50' :
                          'bg-emerald-400/15 text-emerald-300'
                        }`}>
                          {member.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-right whitespace-nowrap">
                        {canEdit && (
                          <button
                            className="text-white/60 hover:text-white transition-colors px-1 py-0.5 rounded hover:bg-white/10"
                            onClick={() => { 
                              setEditingMember(member); 
                              setIsModalOpen(true) 
                            }}
                          >
                            <Edit size={13} />
                          </button>
                        )}
                        <Link 
                          to={`/members/${member.id}`}
                          className="text-white/60 hover:text-white transition-colors px-1 py-0.5 rounded hover:bg-white/10 inline-block"
                        >
                          <User size={13} />
                        </Link>
                        {canDelete && (
                          <button 
                            className="text-white/60 hover:text-rose-300 transition-colors px-1 py-0.5 rounded hover:bg-white/10"
                            onClick={() => handleDeleteMember(member.id, name)}
                          >
                            <Archive size={13} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-6 text-xs text-white/60">
                    No members found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination - Compact */}
      {totalPages > 1 && (
        <div className="flex justify-end items-center gap-1 mt-2 flex-shrink-0">
          <button 
            className="px-2.5 py-1 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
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
                className={`px-2.5 py-1 border rounded-full text-xs font-medium transition-colors ${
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
          {totalPages > 5 && currentPage < totalPages - 2 && (
            <span className="px-1 text-xs">…</span>
          )}
          {totalPages > 5 && currentPage < totalPages - 2 && (
            <button
              className="px-2.5 py-1 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10"
              onClick={() => goToPage(totalPages)}
            >
              {totalPages}
            </button>
          )}
          <button 
            className="px-2.5 py-1 border border-white/10 rounded-full text-xs font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            ›
          </button>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingMember(null) }}
        title={editingMember ? 'Edit Member' : 'Add Member'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); setEditingMember(null) }}>
              Cancel
            </Button>
            <Button size="sm" type="submit" form="memberForm">
              {editingMember ? 'Update' : 'Save'}
            </Button>
          </>
        }
      >
        <MemberForm
          member={editingMember ? {
            name: getFullName(editingMember),
            ministry: editingMember.ministry || '',
            status: editingMember.status || 'Active',
            contact: editingMember.contact_number || editingMember.contact || '',
          } : null}
          onSubmit={editingMember ? handleEditMember : handleAddMember}
        />
      </Modal>
    </div>
  )
}