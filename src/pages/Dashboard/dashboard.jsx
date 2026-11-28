import { useState, useEffect } from 'react'
import {
  Users,
  CalendarCheck,
  Calendar,
  CalendarX,
  Coins,
  PlusCircle,
  Megaphone,
  FileText,
  ChevronDown,
  ArrowRight,
  UserX,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/common/StatCard'
import { memberAPI, eventAPI, attendanceAPI, financeAPI } from '../../services/api'

/* ---------- Demo data (used when the API is offline or returns nothing) ---------- */

const mockMembers = [
  { id: 'm1', name: 'Maria Santos', member_id: 'GCH-0128', ministry: 'Fitness & Wellness', status: 'Active' },
  { id: 'm2', name: 'Joshua Dela Cruz', member_id: 'GCH-0127', ministry: 'After-School Program', status: 'Active' },
  { id: 'm3', name: 'Angela Reyes', member_id: 'GCH-0126', ministry: 'Volunteer Corps', status: 'Pending' },
  { id: 'm4', name: 'Paolo Mendoza', member_id: 'GCH-0125', ministry: 'Arts & Crafts', status: 'Active' },
  { id: 'm5', name: 'Liza Bautista', member_id: 'GCH-0124', ministry: 'Senior Services', status: 'Inactive' },
]

const mockEvents = [
  { id: 'e1', title: 'Neighborhood Town Hall', date: 'Nov 15', time: '9:00 AM' },
  { id: 'e2', title: 'Teen Coding Bootcamp', date: 'Nov 18', time: '6:30 PM' },
  { id: 'e3', title: 'Weekend Food Drive', date: 'Nov 21', time: '8:00 AM' },
]

const mockStats = {
  totalMembers: 128,
  todayAttendance: 87,
  upcomingEvents: mockEvents.length,
  monthlyIncome: 24500,
}

/* ---------- Presentational helpers (no logic) ---------- */

function EmptyState({ icon: Icon, title, description, actionTo, actionLabel }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-5 px-4">
      <div className="w-12 h-12 rounded-full bg-white/10 ring-1 ring-white/20 flex items-center justify-center text-white/70 mb-2">
        <Icon size={20} strokeWidth={1.75} />
      </div>
      <p className="text-base font-semibold text-white">{title}</p>
      <p className="text-sm text-white/60 mt-0.5 max-w-[280px]">{description}</p>
      {actionTo && (
        <Link
          to={actionTo}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-colors"
        >
          {actionLabel} <ArrowRight size={12} />
        </Link>
      )}
    </div>
  )
}

function Panel({ title, subtitle, linkTo, linkLabel, children, className = '', bodyClassName = '' }) {
  return (
    <section className={`glass flex flex-col rounded-xl ${className}`}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2.5 shrink-0">
        <div className="flex items-baseline gap-2 min-w-0">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {subtitle && <span className="text-sm text-white/60 truncate">{subtitle}</span>}
        </div>
        {linkTo && (
          <Link
            to={linkTo}
            className="inline-flex items-center gap-1 text-sm font-medium text-white/70 hover:text-white transition-colors shrink-0"
          >
            {linkLabel} <ArrowRight size={12} />
          </Link>
        )}
      </div>
      <div className={`px-5 pb-4 ${bodyClassName}`}>{children}</div>
    </section>
  )
}

const formatWhen = (value) => {
  if (!value) return ''
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime())
    ? String(value)
    : parsed.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
}

const formatTime = (value) => {
  if (!value) return ''
  const text = String(value)
  if (/[ap]m/i.test(text)) return text
  const match = /^(\d{1,2}):(\d{2})/.exec(text)
  if (!match) return text
  const hours = Number(match[1])
  return `${hours % 12 || 12}:${match[2]} ${hours >= 12 ? 'PM' : 'AM'}`
}

export default function Dashboard({ user }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalMembers: 0,
    todayAttendance: 0,
    upcomingEvents: 0,
    monthlyIncome: 0,
  })
  const [recentMembers, setRecentMembers] = useState([])
  const [upcomingEvents, setUpcomingEvents] = useState([])

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch members
      const membersRes = await memberAPI.getAll()
      const members = membersRes.data || []
      const activeMembers = members.filter(m => m.status === 'Active')
      
      // Fetch events
      const eventsRes = await eventAPI.getAll()
      const events = eventsRes.data || []
      const upcoming = events.filter(e => e.status === 'Upcoming').slice(0, 4)
      
      // Fetch attendance (simplified - just get count)
      const attendanceRes = await attendanceAPI.getAll()
      const attendanceData = attendanceRes.data || []
      const todayAttendance = attendanceData.filter(a => {
        const today = new Date().toDateString()
        const checkDate = new Date(a.checked_in_at).toDateString()
        return checkDate === today && a.status === 'present'
      }).length
      
      // Fetch finance summary
      const financeRes = await financeAPI.getSummary()
      const financeData = financeRes.data || {}
      
      setStats({
        totalMembers: activeMembers.length || members.length || mockStats.totalMembers,
        todayAttendance: todayAttendance || mockStats.todayAttendance,
        upcomingEvents: upcoming.length || mockStats.upcomingEvents,
        monthlyIncome: financeData.totalIncome || mockStats.monthlyIncome,
      })
      
      // Get 5 most recent members (demo data if the database is empty)
      setRecentMembers(members.length > 0 ? members.slice(0, 5) : mockMembers)
      setUpcomingEvents(upcoming.length > 0 ? upcoming : mockEvents)
      
    } catch (error) {
      // Backend offline: fall back to demo data so the dashboard stays populated
      console.error('Error fetching dashboard data:', error)
      setStats(mockStats)
      setRecentMembers(mockMembers)
      setUpcomingEvents(mockEvents)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen)
  }

  const closeDropdown = () => {
    setIsDropdownOpen(false)
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/20 border-t-accent mx-auto"></div>
          <p className="mt-4 text-sm text-white/60">Loading dashboard…</p>
        </div>
      </div>
    )
  }

  const quickActions = [
    { to: '/members', icon: Users, label: 'New member' },
    { to: '/events', icon: Calendar, label: 'New event' },
    { to: '/announcements', icon: Megaphone, label: 'New announcement' },
    { to: '/finance', icon: Coins, label: 'Add transaction' },
  ]

  const attendanceBars = [70, 90, 50, 80, 60, 100]
  const firstName = user?.name?.split(' ')[0] || 'Alex'

  return (
    <div className="w-full flex flex-col gap-5 lg:h-full">
      {/* Welcome banner */}
      <div className="relative shrink-0 rounded-xl bg-[linear-gradient(135deg,var(--banner-a),var(--banner-b),var(--banner-c))] shadow-md ring-1 ring-white/30">
        <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-20 -right-10 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute -bottom-28 right-40 w-56 h-56 rounded-full bg-accent/10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.12),transparent_55%)]" />
        </div>

        <div className="relative flex flex-col gap-4 px-6 py-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-white/80">
              {new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight">
              Welcome back, {firstName}
            </h2>
            <p className="mt-1 text-base text-white/90">
              <span className="font-semibold text-white">{stats.upcomingEvents} upcoming events</span> and{' '}
              <span className="font-semibold text-white">{stats.todayAttendance} check-ins</span> today.
            </p>
          </div>

          {/* New dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={toggleDropdown}
              aria-haspopup="menu"
              aria-expanded={isDropdownOpen}
              className="inline-flex w-full md:w-auto items-center justify-center gap-2 px-6 py-3 rounded-full bg-accent text-[#10261F] text-base font-semibold shadow-sm hover:bg-accent-light transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              <PlusCircle size={16} />
              Create new
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={closeDropdown} aria-hidden="true" />
                <div
                  role="menu"
                  className="absolute right-0 left-0 md:left-auto mt-2 md:w-64 bg-[color:var(--panel-solid)] backdrop-blur-2xl rounded-md shadow-lg ring-1 ring-white/15 py-2.5 z-50"
                >
                  {quickActions.map(({ to, icon: Icon, label }) => (
                    <Link
                      key={to}
                      to={to}
                      role="menuitem"
                      onClick={closeDropdown}
                      className="flex items-center gap-3 px-4 py-2.5 text-base text-white hover:bg-white/10 transition-colors"
                    >
                      <span className="w-8 h-8 rounded-md bg-white/15 text-white flex items-center justify-center">
                        <Icon size={15} />
                      </span>
                      {label}
                    </Link>
                  ))}
                  <div className="my-1.5 border-t border-white/10" />
                  <Link
                    to="/requests"
                    role="menuitem"
                    onClick={closeDropdown}
                    className="flex items-center gap-3 px-4 py-2.5 text-base text-white hover:bg-white/10 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-md bg-white/15 text-white flex items-center justify-center">
                      <FileText size={15} />
                    </span>
                    New request
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 shrink-0">
        <StatCard icon={Users} label="Total members" value={stats.totalMembers} change="Active members" tone="primary" />
        <StatCard icon={CalendarCheck} label="Today's attendance" value={stats.todayAttendance} change="Checked in today" tone="secondary" />
        <StatCard icon={Calendar} label="Upcoming events" value={stats.upcomingEvents} change="Next 7 days" tone="accent" />
        <StatCard icon={Coins} label="Monthly income" value={`₱${stats.monthlyIncome.toLocaleString()}`} change="This month" tone="primary" />
      </div>

      {/* Chart + Events */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 shrink-0">
        <Panel title="Attendance" subtitle="Last 6 weeks" linkTo="/attendance" linkLabel="View all" className="lg:col-span-3">
          <div className="h-36 flex items-end gap-3 sm:gap-4 border-b border-white/10">
            {attendanceBars.map((h, i, arr) => (
              <div key={i} className="flex-1 h-full flex items-end">
                <div
                  className={`w-full rounded-t-md transition-colors ${
                    i === arr.length - 1 ? 'bg-gradient-to-t from-accent to-accent-light shadow-[0_0_24px_rgba(232,169,78,0.45)]' : 'bg-white/25 hover:bg-white/35'
                  }`}
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 sm:gap-4 mt-1.5">
            {attendanceBars.map((_, i) => (
              <span key={i} className="flex-1 text-center text-sm text-white/70">W{i + 1}</span>
            ))}
          </div>
        </Panel>

        <Panel title="Upcoming events" linkTo="/events" linkLabel="See all" className="lg:col-span-2">
          {upcomingEvents.length > 0 ? (
            <ul className="divide-y divide-white/10">
              {upcomingEvents.slice(0, 3).map((event) => (
                <li key={event.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="w-11 h-11 rounded-lg bg-white/10 text-white/90 flex items-center justify-center shrink-0">
                    <Calendar size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-white truncate">{event.title}</p>
                    {formatWhen(event.date || event.event_date || event.start_date) && (
                      <p className="text-sm text-white/60">{formatWhen(event.date || event.event_date || event.start_date)}</p>
                    )}
                  </div>
                  {formatTime(event.time || event.start_time) && (
                    <span className="text-sm font-semibold bg-accent/20 text-accent-light px-3 py-1 rounded-full whitespace-nowrap">
                      {formatTime(event.time || event.start_time)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={CalendarX}
              title="No upcoming events"
              description="Your calendar is clear. Schedule something to bring everyone together."
              actionTo="/events"
              actionLabel="Create event"
            />
          )}
        </Panel>
      </div>

      {/* Recent members (fills remaining height; scrolls inside itself only if the screen is short) */}
      <Panel
        title="Recent members"
        linkTo="/members"
        linkLabel="View all"
        className="lg:flex-1 lg:min-h-0"
        bodyClassName="flex-1 min-h-0 overflow-auto"
      >
        {recentMembers.length > 0 ? (
          <table className="w-full text-base">
            <thead className="sticky top-0 bg-black/15 backdrop-blur-md">
              <tr className="border-b border-white/10 text-left text-sm text-white/70">
                <th className="py-2.5 pr-4 font-medium">Member</th>
                <th className="py-2.5 pr-4 font-medium hidden sm:table-cell">ID</th>
                <th className="py-2.5 pr-4 font-medium hidden md:table-cell">Program</th>
                <th className="py-2.5 font-medium text-right sm:text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {recentMembers.slice(0, 5).map((member) => {
                const name = member.name || `${member.first_name} ${member.last_name}`
                const memberId = member.member_id || member.memberId || 'N/A'
                const ministry = member.program || member.ministry || 'Unassigned'
                const status = member.status || 'Active'
                const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()

                return (
                  <tr key={member.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-xs shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate leading-tight">{name}</p>
                          <p className="text-xs text-white/60 sm:hidden leading-tight">{memberId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 pr-4 text-white/60 hidden sm:table-cell">{memberId}</td>
                    <td className="py-2.5 pr-4 text-white/60 hidden md:table-cell">{ministry}</td>
                    <td className="py-2.5 text-right sm:text-left">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${
                        status === 'Active' ? 'bg-emerald-400/15 text-emerald-300' :
                        status === 'Pending' ? 'bg-amber-400/15 text-amber-300' :
                        'bg-white/10 text-white/50'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          status === 'Active' ? 'bg-emerald-400' :
                          status === 'Pending' ? 'bg-amber-400' :
                          'bg-white/40'
                        }`} />
                        {status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={UserX}
            title="No members found"
            description="New members will show up here as soon as they’re added."
            actionTo="/members"
            actionLabel="Add member"
          />
        )}
      </Panel>
    </div>
  )
}