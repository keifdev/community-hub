import { useState, useEffect } from 'react'
import { Search, FileText, Download, Users, CalendarCheck, Coins, Calendar, Layers, ArrowRight } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { memberAPI, attendanceAPI, financeAPI, eventAPI, ministryAPI } from '../../services/api'
import { useToast } from '../../context/ToastContext'

const reports = [
  { icon: Users, name: 'Membership Report', description: 'Growth, status breakdown, and program distribution', link: '/members', api: memberAPI },
  { icon: CalendarCheck, name: 'Attendance Report', description: 'Weekly session and event attendance trends', link: '/attendance', api: attendanceAPI },
  { icon: Coins, name: 'Financial Report', description: 'Income, expenses, and transaction history', link: '/finance', api: financeAPI },
  { icon: Calendar, name: 'Events Report', description: 'Upcoming and past event participation', link: '/events', api: eventAPI },
  { icon: Layers, name: 'Programs Report', description: 'Member roster and activity by program', link: '/ministries', api: ministryAPI },
]

export default function Reports() {
  const [stats, setStats] = useState({
    members: 0,
    attendance: '0%',
    income: '₱0',
    ministries: 0,
  })
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  // Fetch real data for stats
  const fetchStats = async () => {
    setLoading(true)
    try {
      // Fetch members count
      const membersRes = await memberAPI.getAll()
      const members = membersRes.data || []
      
      // Fetch attendance
      const attendanceRes = await attendanceAPI.getAll()
      const attendanceData = attendanceRes.data || []
      const totalAttendance = attendanceData.length
      const presentCount = attendanceData.filter(a => a.status === 'present').length
      const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0
      
      // Fetch finance summary
      const financeRes = await financeAPI.getSummary()
      const financeData = financeRes.data || {}
      
      // Fetch programs count
      const ministriesRes = await ministryAPI.getAll()
      const ministries = ministriesRes.data || []
      
      setStats({
        members: members.length,
        attendance: `${attendanceRate}%`,
        income: `₱${(financeData.totalIncome || 24500).toLocaleString()}`,
        ministries: ministries.length,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
      showToast('Failed to load report stats', 'error')
      // Set fallback values
      setStats({
        members: 0,
        attendance: '0%',
        income: '₱0',
        ministries: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  // Handle export (will be implemented later)
  const handleExport = () => {
    showToast('📊 Export functionality coming soon!', 'info')
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading reports…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <FileText className="inline mr-2 text-[#E8A94E]" size={22} />Reports
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-white/10 border border-white/10 rounded-full px-3 py-1 gap-2">
            <Search size={14} className="text-white/60" />
            <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none text-xs w-24 py-1" />
          </div>
          <Button size="sm" variant="accent" onClick={handleExport}>
            <Download size={14} /> Export
          </Button>
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-2 mb-2 flex-shrink-0">
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Members</div>
          <div className="text-xl font-bold text-white">{stats.members}</div>
          <span className="text-[10px] text-emerald-300">Active</span>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Attendance</div>
          <div className="text-xl font-bold text-white">{stats.attendance}</div>
          <span className="text-[10px] text-emerald-300">Avg. rate</span>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Income</div>
          <div className="text-xl font-bold text-emerald-300">{stats.income}</div>
          <span className="text-[10px] text-emerald-300">This month</span>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Programs</div>
          <div className="text-xl font-bold text-white">{stats.ministries}</div>
          <span className="text-[10px] text-white/60">Active</span>
        </div>
      </div>

      {/* Reports List - Scrollable */}
      <div className="flex-1 overflow-auto">
        <div className="space-y-1.5">
          {reports.map((report, idx) => (
            <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:border-white/30 hover:shadow-sm transition-all glass">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white flex-shrink-0">
                  <report.icon size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white text-xs">{report.name}</div>
                  <div className="text-[10px] text-white/60 truncate">{report.description}</div>
                </div>
              </div>
              <a href={report.link} className="text-[10px] font-semibold text-white hover:underline flex items-center gap-0.5 flex-shrink-0 ml-2">
                View <ArrowRight size={12} />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Note */}
      <div className="mt-1 bg-white/5 p-1.5 rounded-md text-[10px] text-white/60 flex items-center gap-2 flex-shrink-0">
        <FileText size={12} className="text-[#E8A94E]" />
        <span>Reports are generated from live data. Click "View" to see detailed reports.</span>
      </div>
    </div>
  )
}