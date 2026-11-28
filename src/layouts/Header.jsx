import { useLocation } from 'react-router-dom'
import { Menu, Search, Bell } from 'lucide-react'

const titles = {
  dashboard: 'Dashboard',
  members: 'Members',
  attendance: 'Attendance',
  events: 'Events',
  ministries: 'Programs',
  finance: 'Transactions',
  reports: 'Reports',
  users: 'Users',
  'audit-logs': 'Audit Logs',
  announcements: 'Announcements',
  requests: 'Requests',
  settings: 'Settings',
}

const detailTitles = {
  members: 'Member Profile',
  events: 'Event Details',
  ministries: 'Program Details',
}

const themes = {
  light: {
    bar: 'bg-white/60 backdrop-blur-xl border-b border-primary/10',
    title: 'text-primary',
    icon: 'text-text-muted hover:text-text',
    search: 'bg-white/60 border border-primary/10 focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10',
    input: 'text-text placeholder:text-text-muted',
    searchIcon: 'text-text-muted',
    bell: 'hover:bg-primary/5 text-text-muted hover:text-primary',
    dotRing: 'ring-surface',
    chip: 'hover:bg-primary/5',
    avatar: 'bg-primary',
    name: 'text-text',
    role: 'text-text-muted',
  },
  dark: {
    bar: 'bg-[color:var(--panel-soft)] backdrop-blur-xl border-b border-white/10',
    title: 'text-white',
    icon: 'text-white/70 hover:text-white',
    search: 'bg-white/10 border border-white/15 focus-within:border-white/30 focus-within:ring-2 focus-within:ring-white/10',
    input: 'text-white placeholder:text-white/50',
    searchIcon: 'text-white/60',
    bell: 'hover:bg-white/10 text-white/70 hover:text-white',
    dotRing: 'ring-[color:var(--panel-solid)]',
    chip: 'hover:bg-white/10',
    avatar: 'bg-[linear-gradient(135deg,var(--banner-c),var(--banner-a))] ring-1 ring-white/30',
    name: 'text-white',
    role: 'text-white/60',
  },
}

export default function Header({ onMenuClick, user, dark = false }) {
  const t = dark ? themes.dark : themes.light
  const { pathname } = useLocation()
  const [section, detail] = pathname.split('/').filter(Boolean)
  const title = (detail && detailTitles[section]) || titles[section] || 'Dashboard'
  return (
    <header className={`${t.bar} px-5 py-3 sticky top-0 z-30 shrink-0`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            aria-label="Open menu"
            className={`md:hidden ${t.icon} transition-colors`}
          >
            <Menu size={24} />
          </button>
          <h2 className={`text-lg font-bold ${t.title} hidden sm:block`}>{title}</h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className={`hidden md:flex items-center rounded-full px-4 py-1 gap-2 transition ${t.search}`}>
            <Search size={16} className={t.searchIcon} />
            <input
              type="text"
              placeholder="Search..."
              className={`bg-transparent border-none outline-none text-sm w-36 py-1.5 ${t.input}`}
            />
          </div>

          {/* Notifications */}
          <button
            aria-label="Notifications"
            className={`relative p-2 rounded-full transition-colors ${t.bell}`}
          >
            <Bell size={20} />
            <span className={`absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full ring-2 ${t.dotRing}`} />
          </button>

          {/* User Menu (No Logout) */}
          <div className={`flex items-center gap-2 p-1 rounded-full transition-colors ${t.chip}`}>
            <div className={`w-8 h-8 rounded-full ${t.avatar} flex items-center justify-center text-white font-semibold text-xs`}>
              {user?.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
            </div>
            <div className="hidden sm:block text-sm pr-2">
              <div className={`font-semibold ${t.name} leading-tight`}>{user?.name || 'User'}</div>
              <div className={`text-xs ${t.role} capitalize leading-tight`}>{user?.role || 'User'}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}