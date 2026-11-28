import { useState, useMemo, useEffect } from 'react'
import { Search, Filter, Download, History, Shield, Eye, Edit, Trash, Calendar } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { useToast } from '../../context/ToastContext'
import { auditAPI } from '../../services/api'

// Role-based access - only admin can export
const currentUser = { name: 'Alex Morgan', role: 'admin' }

const actionColors = {
  Create: 'bg-emerald-400/15 text-emerald-300',
  Update: 'bg-amber-400/15 text-amber-300',
  Delete: 'bg-rose-400/15 text-rose-300',
  Login: 'bg-sky-400/15 text-sky-300',
  Finance: 'bg-violet-400/15 text-violet-300',
}

export default function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({ 
    action: 'All Actions',
    module: 'All Modules',
    dateFrom: '',
    dateTo: ''
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  // Check permissions
  const canExport = currentUser.role === 'admin'

  // Fetch audit logs from API
  const fetchLogs = async () => {
    setLoading(true)
    try {
      const response = await auditAPI.getAll()
      setLogs(response.data || [])
    } catch (error) {
      console.error('Error fetching audit logs:', error)
      showToast('Failed to load audit logs', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  // Memoized filtered logs
  const filteredLogs = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return logs.filter(log => {
      const searchMatch = 
        log.user?.toLowerCase().includes(term) ||
        log.action?.toLowerCase().includes(term) ||
        log.module?.toLowerCase().includes(term) ||
        log.record?.toLowerCase().includes(term) ||
        log.details?.toLowerCase().includes(term)
      
      const actionMatch = filters.action === 'All Actions' || log.action === filters.action
      const moduleMatch = filters.module === 'All Modules' || log.module === filters.module
      const dateMatch = 
        (!filters.dateFrom || (log.created_at || log.timestamp)?.includes(filters.dateFrom)) &&
        (!filters.dateTo || (log.created_at || log.timestamp)?.includes(filters.dateTo))
      
      return searchMatch && actionMatch && moduleMatch && dateMatch
    })
  }, [logs, searchTerm, filters])

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  // Get unique values for filter dropdowns
  const actions = ['All Actions', ...new Set(logs.map(l => l.action || 'Unknown'))]
  const modules = ['All Modules', ...new Set(logs.map(l => l.module || 'Unknown'))]

  // Export function - USING REAL API
  const handleExport = async () => {
    if (!canExport) {
      showToast('You do not have permission to export logs', 'error')
      return
    }
    if (filteredLogs.length === 0) {
      showToast('No logs to export', 'warning')
      return
    }
    
    try {
      const response = await auditAPI.export()
      const blob = new Blob([response.data], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `audit-logs-${new Date().toISOString().slice(0,10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast(`📊 Exported ${filteredLogs.length} logs`, 'success')
    } catch (error) {
      console.error('Error exporting logs:', error)
      showToast('Failed to export logs', 'error')
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading audit logs…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <History className="inline mr-2 text-[#E8A94E]" size={22} />Audit Logs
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
          {canExport && (
            <Button size="sm" variant="accent" onClick={handleExport}>
              <Download size={14} /> Export
            </Button>
          )}
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-2 mb-2 flex-shrink-0">
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Total</div>
          <div className="text-xl font-bold text-white">{logs.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Filtered</div>
          <div className="text-xl font-bold text-white">{filteredLogs.length}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Actions</div>
          <div className="text-xl font-bold text-white">{new Set(logs.map(l => l.action)).size}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Modules</div>
          <div className="text-xl font-bold text-white">{new Set(logs.map(l => l.module)).size}</div>
        </div>
      </div>

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl mb-2 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
        >
          {actions.map(action => (
            <option key={action} value={action}>{action}</option>
          ))}
        </select>
        <select 
          className="px-2 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none"
          value={filters.module}
          onChange={(e) => setFilters({ ...filters, module: e.target.value })}
        >
          {modules.map(module => (
            <option key={module} value={module}>{module}</option>
          ))}
        </select>
        <input 
          type="date" 
          className="px-1.5 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none w-20"
          value={filters.dateFrom}
          onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
          placeholder="From"
        />
        <input 
          type="date" 
          className="px-1.5 py-0.5 border border-white/10 rounded-full bg-white/10 text-[10px] outline-none w-20"
          value={filters.dateTo}
          onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
          placeholder="To"
        />
        <Button 
          variant="accent" 
          size="sm" 
          className="px-2 py-0.5 text-[10px]"
          onClick={() => {
            setFilters({ action: 'All Actions', module: 'All Modules', dateFrom: '', dateTo: '' })
            setSearchTerm('')
            setCurrentPage(1)
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-[10px] text-white/60">{paginatedLogs.length} of {filteredLogs.length}</span>
      </div>

      {/* Audit Logs Table - Fills remaining space */}
      <div className="flex-1 overflow-hidden rounded-xl glass">
        <div className="h-full overflow-auto">
          <table className="w-full text-[11px]">
            <thead className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
              <tr>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Timestamp</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">User</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Action</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Module</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Record</th>
                <th className="text-left px-2 py-1.5 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Details</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.length > 0 ? (
                paginatedLogs.map((log, idx) => (
                  <tr key={idx} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="px-2 py-1.5 text-[10px] text-white/60 whitespace-nowrap">
                      {log.created_at || log.timestamp || 'N/A'}
                    </td>
                    <td className="px-2 py-1.5 font-medium text-xs">{log.user}</td>
                    <td className="px-2 py-1.5">
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${actionColors[log.action] || 'bg-white/10 text-white/50'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-2 py-1.5">
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-white/60">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 font-medium text-[10px]">{log.record}</td>
                    <td className="px-2 py-1.5 text-[10px] text-white/60 truncate max-w-[150px]">{log.details}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-xs text-white/60">
                    <Shield size={24} className="mx-auto mb-1 opacity-30" />
                    No logs found
                  </td>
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

      {/* Security Note - Compact */}
      <div className="mt-1 bg-white/5 p-1.5 rounded-md text-[10px] text-white/60 flex items-center gap-2 flex-shrink-0">
        <Shield size={14} className="text-[#E8A94E]" />
        <span>All actions are logged for security. Retained 12 months.</span>
      </div>
    </div>
  )
}