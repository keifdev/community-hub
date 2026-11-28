import { useState, useMemo, useEffect } from 'react'
import { Search, Plus, Coins, ArrowUp, ArrowDown, Filter, Calendar, Edit, Printer, Shield, Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { financeAPI } from '../../services/api'

// Role-based access - only treasurer and admin can access finance
const currentUser = { name: 'Alex Morgan', role: 'admin' }

// Demo transactions shown when the API is offline or returns nothing
const mockTransactions = [
  { id: 'TX-1010', date: '2026-11-18', description: 'Monthly Membership Dues', category: 'Memberships', type: 'Income', amount: 12500 },
  { id: 'TX-1009', date: '2026-11-17', description: 'Electricity & Water', category: 'Utilities', type: 'Expense', amount: 4600 },
  { id: 'TX-1008', date: '2026-11-16', description: 'Weekend Food Drive Donations', category: 'Donations', type: 'Income', amount: 8200 },
  { id: 'TX-1007', date: '2026-11-14', description: 'Art Supplies', category: 'Supplies', type: 'Expense', amount: 2150 },
  { id: 'TX-1006', date: '2026-11-12', description: 'Teen Coding Bootcamp Fees', category: 'Program Fees', type: 'Income', amount: 6400 },
  { id: 'TX-1005', date: '2026-11-10', description: 'Senior Services Transport', category: 'Other', type: 'Expense', amount: 2700 },
  { id: 'TX-1004', date: '2026-11-08', description: 'Community Grant (Q4)', category: 'Grants', type: 'Income', amount: 15000 },
  { id: 'TX-1003', date: '2026-11-06', description: 'Cleaning Supplies', category: 'Supplies', type: 'Expense', amount: 950 },
  { id: 'TX-1002', date: '2026-11-04', description: 'Fitness Class Passes', category: 'Program Fees', type: 'Income', amount: 3900 },
  { id: 'TX-1001', date: '2026-11-02', description: 'Town Hall Sound Rental', category: 'Other', type: 'Expense', amount: 1800 },
]

export default function Finance() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [transactionType, setTransactionType] = useState('income')
  const [activeTab, setActiveTab] = useState('all')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [formData, setFormData] = useState({
    description: '',
    category: 'Memberships',
    date: '',
    amount: ''
  })
  const [filters, setFilters] = useState({ 
    type: 'All Types', 
    category: 'All Categories',
    dateFrom: '',
    dateTo: ''
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const { showToast } = useToast()

  // Check permissions
  const canEdit = currentUser.role === 'admin' || currentUser.role === 'treasurer'
  const canDelete = currentUser.role === 'admin' || currentUser.role === 'treasurer'

  // Fetch transactions from API
  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const [incomeRes, expenseRes] = await Promise.all([
        financeAPI.getIncome(),
        financeAPI.getExpenses()
      ])
      
      // Combine income and expenses into one array
      const income = (incomeRes.data || []).map(t => ({ ...t, type: 'Income' }))
      const expenses = (expenseRes.data || []).map(t => ({ ...t, type: 'Expense' }))
      const all = [...income, ...expenses]
      
      setTransactions(all.length > 0 ? all : mockTransactions)
    } catch (error) {
      // Backend offline: keep the page populated with demo data
      console.error('Error fetching transactions:', error)
      setTransactions(mockTransactions)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  // Memoized filtered transactions
  const filteredTransactions = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    
    return transactions.filter(t => {
      const searchMatch = 
        t.description?.toLowerCase().includes(term) ||
        t.category?.toLowerCase().includes(term) ||
        String(t.id ?? '').toLowerCase().includes(term)
      
      const typeMatch = filters.type === 'All Types' || t.type === filters.type
      const categoryMatch = filters.category === 'All Categories' || t.category === filters.category
      const dateMatch = 
        (!filters.dateFrom || t.date?.includes(filters.dateFrom)) &&
        (!filters.dateTo || t.date?.includes(filters.dateTo))
      
      return searchMatch && typeMatch && categoryMatch && dateMatch
    })
  }, [transactions, searchTerm, filters])

  // Get filtered by tab
  const getTabFiltered = () => {
    if (activeTab === 'income') return filteredTransactions.filter(t => t.type === 'Income')
    if (activeTab === 'expense') return filteredTransactions.filter(t => t.type === 'Expense')
    return filteredTransactions
  }

  const displayTransactions = getTabFiltered()

  // Pagination
  const totalPages = Math.ceil(displayTransactions.length / itemsPerPage)
  const paginatedTransactions = displayTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  // Stats calculations
  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + (t.amount || 0), 0)
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + Math.abs(t.amount || 0), 0)
  const netBalance = totalIncome - totalExpenses

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      description: '',
      category: 'Memberships',
      date: '',
      amount: ''
    })
    setEditingTransaction(null)
  }

  // Add Transaction - USING REAL API
  const handleAddTransaction = async () => {
    if (!formData.description.trim()) {
      showToast('Please enter a description', 'error')
      return
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      showToast('Please enter a valid amount', 'error')
      return
    }
    if (!formData.date) {
      showToast('Please select a date', 'error')
      return
    }

    try {
      const amount = parseFloat(formData.amount)
      const isIncome = transactionType === 'income'
      
      const data = {
        description: formData.description,
        category: formData.category,
        amount: amount,
        transaction_date: formData.date
      }
      
      let response
      if (isIncome) {
        response = await financeAPI.createIncome(data)
      } else {
        response = await financeAPI.createExpense(data)
      }
      
      // Add type to response
      const newTransaction = { ...response.data, type: isIncome ? 'Income' : 'Expense' }
      setTransactions([newTransaction, ...transactions])
      showToast(`✅ ${isIncome ? 'Income' : 'Expense'} "${formData.description}" added!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding transaction:', error)
      showToast('Failed to add transaction', 'error')
    }
  }

  // Edit Transaction - USING REAL API
  const handleEditTransaction = async () => {
    if (!formData.description.trim()) {
      showToast('Please enter a description', 'error')
      return
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      showToast('Please enter a valid amount', 'error')
      return
    }

    try {
      const amount = parseFloat(formData.amount)
      const isIncome = transactionType === 'income'
      
      const data = {
        description: formData.description,
        category: formData.category,
        amount: amount,
        transaction_date: formData.date
      }
      
      let response
      if (isIncome) {
        response = await financeAPI.updateIncome(editingTransaction.id, data)
      } else {
        response = await financeAPI.updateExpense(editingTransaction.id, data)
      }
      
      setTransactions(transactions.map(t =>
        t.id === editingTransaction.id ? { ...t, ...response.data, type: isIncome ? 'Income' : 'Expense' } : t
      ))
      showToast(`✅ "${formData.description}" updated!`, 'success')
      setIsModalOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error updating transaction:', error)
      showToast('Failed to update transaction', 'error')
    }
  }

  // Open modal for editing
  const openEditModal = (transaction) => {
    const isIncome = transaction.type === 'Income'
    setTransactionType(isIncome ? 'income' : 'expense')
    setEditingTransaction(transaction)
    setFormData({
      description: transaction.description,
      category: transaction.category || 'Memberships',
      date: transaction.transaction_date || transaction.date || '',
      amount: Math.abs(transaction.amount || 0).toString()
    })
    setIsModalOpen(true)
  }

  // Delete transaction - USING REAL API
  const handleDeleteTransaction = async (id, description) => {
    if (!canDelete) {
      showToast('You do not have permission to delete transactions', 'error')
      return
    }
    if (window.confirm(`Are you sure you want to delete "${description}"?`)) {
      try {
        // Check if it's income or expense by looking at the transaction in state
        const tx = transactions.find(t => t.id === id)
        if (tx?.type === 'Income') {
          await financeAPI.deleteIncome(id)
        } else {
          await financeAPI.deleteExpense(id)
        }
        setTransactions(transactions.filter(t => t.id !== id))
        showToast(`🗑️ "${description}" has been deleted.`, 'warning')
      } catch (error) {
        console.error('Error deleting transaction:', error)
        showToast('Failed to delete transaction', 'error')
      }
    }
  }

  // Get unique categories for filter
  const categories = ['All Categories', ...new Set(transactions.map(t => t.category))]

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading transactions…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <h2 className="text-2xl font-bold text-white">
          <Coins className="inline mr-2 text-[#E8A94E]" size={22} />Finance
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-white/10 border border-white/10 rounded-full px-3 py-1 gap-2">
            <Search size={14} className="text-white/60" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none outline-none text-base w-44 py-1.5"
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
            <>
              <Button size="sm" variant="success" onClick={() => { setTransactionType('income'); resetForm(); setIsModalOpen(true) }}>
                <Plus size={14} /> Income
              </Button>
              <Button size="sm" variant="danger" onClick={() => { setTransactionType('expense'); resetForm(); setIsModalOpen(true) }}>
                <Plus size={14} /> Expense
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-4 mb-4 flex-shrink-0">
        <div className="p-4 rounded-xl text-center glass">
          <div className="text-xs text-white/60 uppercase font-medium">Total Income</div>
          <div className="text-2xl font-bold text-emerald-300">₱{totalIncome.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl text-center glass">
          <div className="text-xs text-white/60 uppercase font-medium">Total Expenses</div>
          <div className="text-2xl font-bold text-rose-300">₱{totalExpenses.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl text-center glass">
          <div className="text-xs text-white/60 uppercase font-medium">Net Balance</div>
          <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            ₱{netBalance.toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-xl text-center glass">
          <div className="text-xs text-white/60 uppercase font-medium">Transactions</div>
          <div className="text-2xl font-bold text-white">{displayTransactions.length}</div>
        </div>
      </div>

      {/* Tabs - Compact */}
      <div className="flex gap-0.5 p-0.5 rounded-md mb-4 flex-shrink-0 glass">
        {['All Transactions', 'Income', 'Expenses', 'Categories'].map((tab, idx) => {
          const tabKey = ['all', 'income', 'expense', 'categories'][idx]
          return (
            <button 
              key={tab}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                activeTab === tabKey ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/10'
              }`}
              onClick={() => { setActiveTab(tabKey); setCurrentPage(1) }}
            >
              {tab}
            </button>
          )
        })}
        <button className="px-4 py-2 rounded-lg font-semibold text-sm text-white/60 hover:bg-white/10 ml-auto">
          Summary
        </button>
      </div>

      {/* Charts - Compact */}
      {(activeTab === 'all' || activeTab === 'income' || activeTab === 'expense') && (
        <div className="grid grid-cols-2 gap-4 mb-4 flex-shrink-0">
          <Card className="p-4">
            <h4 className="font-semibold text-white text-sm mb-1">Monthly Income vs Expenses</h4>
            <div className="h-32 flex items-end gap-2 px-1">
              {[
                { income: 80, expense: 40 },
                { income: 60, expense: 50 },
                { income: 90, expense: 45 },
                { income: 70, expense: 60 },
                { income: 100, expense: 55 },
                { income: 85, expense: 70 },
                { income: 95, expense: 65 },
                { income: 75, expense: 80 },
              ].map((data, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className="w-full flex flex-col items-center gap-0.5">
                    <div className="w-full bg-emerald-400 rounded-t-sm" style={{ height: `${data.income * 0.5}px`, opacity: 0.7 }} />
                    <div className="w-full bg-rose-400 rounded-t-sm" style={{ height: `${data.expense * 0.4}px`, opacity: 0.6 }} />
                  </div>
                  <span className="text-[11px] text-white/60">{['J','F','M','A','M','J','J','A'][i]}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-0.5 text-[11px]">
              <span><span className="inline-block w-2 h-2 bg-emerald-400 rounded-sm align-middle mr-0.5"></span> Income</span>
              <span><span className="inline-block w-2 h-2 bg-rose-400 rounded-sm align-middle mr-0.5"></span> Expenses</span>
            </div>
          </Card>

          <Card className="p-4">
            <h4 className="font-semibold text-white text-sm mb-1">Income by Category</h4>
            <div className="space-y-1">
              <div>
                <div className="flex justify-between text-xs"><span className="font-medium">Memberships</span><span className="font-semibold">₱48.2k</span></div>
                <div className="h-1.5 bg-white/10 rounded-full mt-0.5"><div className="h-full w-[65%] bg-emerald-400 rounded-full"></div></div>
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="font-medium">Donations</span><span className="font-semibold">₱32.8k</span></div>
                <div className="h-1.5 bg-white/10 rounded-full mt-0.5"><div className="h-full w-[44%] bg-[#E8A94E] rounded-full"></div></div>
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="font-medium">Program Fees</span><span className="font-semibold">₱18.5k</span></div>
                <div className="h-1.5 bg-white/10 rounded-full mt-0.5"><div className="h-full w-[25%] bg-white/15 rounded-full"></div></div>
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="font-medium">Other</span><span className="font-semibold">₱25k</span></div>
                <div className="h-1.5 bg-white/10 rounded-full mt-0.5"><div className="h-full w-[34%] bg-[#5a7a5a] rounded-full"></div></div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Categories View */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-2 gap-1 mb-4 flex-shrink-0">
          {categories.filter(c => c !== 'All Categories').map((category) => {
            const total = transactions
              .filter(t => t.category === category)
              .reduce((sum, t) => sum + (t.type === 'Income' ? (t.amount || 0) : -(Math.abs(t.amount || 0))), 0)
            const count = transactions.filter(t => t.category === category).length
            return (
              <div key={category} className="flex items-center justify-between p-1.5 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium text-sm">{category}</div>
                  <div className="text-xs text-white/60">{count} txns</div>
                </div>
                <div className={`font-bold text-sm ${total >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  ₱{total.toLocaleString()}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Filters - Compact */}
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl mb-4 flex-shrink-0 glass">
        <Filter size={14} className="text-white/60" />
        <select 
          className="px-3 py-1.5 border border-white/10 rounded-full bg-white/10 text-xs outline-none"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        >
          <option>All Types</option>
          <option>Income</option>
          <option>Expense</option>
        </select>
        <select 
          className="px-3 py-1.5 border border-white/10 rounded-full bg-white/10 text-xs outline-none"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input 
          type="date" 
          className="px-3 py-1.5 border border-white/10 rounded-full bg-white/10 text-xs outline-none w-36"
          value={filters.dateFrom}
          onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
          placeholder="From"
        />
        <input 
          type="date" 
          className="px-3 py-1.5 border border-white/10 rounded-full bg-white/10 text-xs outline-none w-36"
          value={filters.dateTo}
          onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
          placeholder="To"
        />
        <Button 
          variant="accent" 
          size="sm" 
          className="px-3 py-1.5 text-xs"
          onClick={() => {
            setFilters({ type: 'All Types', category: 'All Categories', dateFrom: '', dateTo: '' })
            setSearchTerm('')
            setCurrentPage(1)
          }}
        >
          Reset
        </Button>
        <span className="ml-auto text-xs text-white/60">{paginatedTransactions.length} of {displayTransactions.length}</span>
      </div>

      {/* Transactions Table - Fills remaining space */}
      <div className="flex-1 overflow-hidden rounded-xl glass">
        <div className="h-full overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">ID</th>
                <th className="text-left px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Description</th>
                <th className="text-left px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Type</th>
                <th className="text-right px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Amount</th>
                <th className="text-center px-4 py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTransactions.length > 0 ? (
                paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-medium text-white text-xs">{tx.id}</td>
                    <td className="px-4 py-3 text-xs">{tx.date || tx.transaction_date}</td>
                    <td className="px-4 py-3 text-xs">{tx.description}</td>
                    <td className="px-4 py-3 text-xs">{tx.category}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                        tx.type === 'Income' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-rose-400/15 text-rose-300'
                      }`}>{tx.type}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold text-xs ${tx.type === 'Income' ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {tx.type === 'Income' ? '+' : '-'}₱{Math.abs(tx.amount || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {canEdit && (
                        <button 
                          className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10"
                          onClick={() => openEditModal(tx)}
                        >
                          <Edit size={12} />
                        </button>
                      )}
                      <button className="text-white/60 hover:text-white px-1 py-0.5 rounded hover:bg-white/10">
                        <Printer size={12} />
                      </button>
                      {canDelete && (
                        <button 
                          className="text-white/60 hover:text-rose-300 px-1 py-0.5 rounded hover:bg-white/10"
                          onClick={() => handleDeleteTransaction(tx.id, tx.description)}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-sm text-white/60">No transactions found</td>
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
            className="px-3 py-1.5 border border-white/10 rounded-full text-sm font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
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
                className={`px-3 py-1.5 border rounded-full text-sm font-medium transition-colors ${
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
          {totalPages > 5 && currentPage < totalPages - 2 && <span className="px-1 text-sm">…</span>}
          {totalPages > 5 && currentPage < totalPages - 2 && (
            <button className="px-3 py-1.5 border border-white/10 rounded-full text-sm font-medium hover:bg-white/10" onClick={() => goToPage(totalPages)}>
              {totalPages}
            </button>
          )}
          <button 
            className="px-3 py-1.5 border border-white/10 rounded-full text-sm font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            ›
          </button>
        </div>
      )}

      {/* Audit Trail Note */}
      <div className="mt-3 bg-white/5 p-3 rounded-md text-xs text-white/60 flex items-center gap-2 flex-shrink-0">
        <Shield size={14} className="text-[#E8A94E]" />
        <span>All financial transactions are logged for audit purposes.</span>
      </div>

      {/* Modal - Add/Edit Transaction */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); resetForm() }}
        title={editingTransaction ? 'Edit Transaction' : `Add ${transactionType === 'income' ? 'Income' : 'Expense'}`}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => { setIsModalOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button size="sm" variant={transactionType === 'income' ? 'success' : 'danger'} onClick={editingTransaction ? handleEditTransaction : handleAddTransaction}>
              {editingTransaction ? 'Update' : 'Save'}
            </Button>
          </>
        }
      >
        <div>
          <div className="mb-3">
            <label className="text-xs font-semibold text-white/60 block mb-1">Description *</label>
            <input 
              type="text" 
              name="description"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-base" 
              placeholder="e.g. Monthly Membership Dues"
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-white/60 block mb-1">Category *</label>
              <select 
                name="category"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-base"
                value={formData.category}
                onChange={handleInputChange}
              >
                <option>Memberships</option>
                <option>Donations</option>
                <option>Program Fees</option>
                <option>Grants</option>
                <option>Utilities</option>
                <option>Supplies</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 block mb-1">Date *</label>
              <input 
                type="date" 
                name="date"
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-base"
                value={formData.date}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="text-xs font-semibold text-white/60 block mb-1">Amount (₱) *</label>
            <input 
              type="number" 
              name="amount"
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-base" 
              placeholder="0.00"
              min="0"
              step="0.01"
              value={formData.amount}
              onChange={handleInputChange}
            />
          </div>
          <p className="text-xs text-white/60 mt-2">* Required fields</p>
        </div>
      </Modal>
    </div>
  )
}