import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  Calendar, 
  Layers, 
  Coins, 
  ChartPie, 
  UserCog,
  History, 
  Megaphone, 
  X,
  FileText,
  Settings
} from 'lucide-react'
import logo from '../assets/images/logo.svg'

const navGroups = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/members', icon: Users, label: 'Members', badge: '128' },
      { to: '/attendance', icon: CalendarCheck, label: 'Attendance' },
      { to: '/events', icon: Calendar, label: 'Events' },
      { to: '/ministries', icon: Layers, label: 'Programs' }, // Rebranded from Ministries to Programs
    ]
  },
  {
    label: 'Finance',
    items: [
      { to: '/finance', icon: Coins, label: 'Transactions', badge: '42' },
      { to: '/reports', icon: ChartPie, label: 'Reports' },
    ]
  },
  {
    label: 'Administration',
    items: [
      { to: '/users', icon: UserCog, label: 'Users' },
      { to: '/audit-logs', icon: History, label: 'Audit Logs' },
      { to: '/announcements', icon: Megaphone, label: 'Announcements', badge: '3' },
      { to: '/requests', icon: FileText, label: 'Requests' },
      { to: '/settings', icon: Settings, label: 'Settings' },
    ]
  }
]

const themes = {
  light: {
    aside: 'bg-white border-r border-border',
    divider: 'border-primary/10',
    logo: 'bg-white/80 ring-1 ring-primary/10',
    title: 'text-primary',
    muted: 'text-text-muted',
    close: 'text-text-muted hover:text-text',
    active: 'bg-primary text-white shadow-sm',
    idle: 'text-text hover:bg-primary/5 hover:text-primary',
    badge: 'bg-accent text-text',
    avatar: 'bg-primary text-white',
    name: 'text-text',
    demo: 'text-accent-dark bg-accent/15',
  },
  dark: {
    aside: 'bg-[color:var(--panel)] backdrop-blur-2xl border-r border-white/10',
    divider: 'border-white/10',
    logo: 'bg-white/90 ring-1 ring-white/30',
    title: 'text-white',
    muted: 'text-white/60',
    close: 'text-white/60 hover:text-white',
    active: 'bg-white/15 text-white ring-1 ring-white/20 shadow-lg shadow-black/10',
    idle: 'text-white/75 hover:bg-white/10 hover:text-white',
    badge: 'bg-accent text-[#10261F]',
    avatar: 'bg-[linear-gradient(135deg,var(--banner-c),var(--banner-a))] ring-1 ring-white/30 text-white',
    name: 'text-white',
    demo: 'text-accent-light bg-accent/20',
  },
}

export default function Sidebar({ user, onClose, dark = false }) {
  const t = dark ? themes.dark : themes.light
  return (
    <aside className={`w-64 ${t.aside} h-screen flex flex-col`}>
      <div className={`flex items-center gap-3 px-5 py-5 border-b ${t.divider}`}>
        <img src={logo} alt="Community Hub Logo" className={`w-11 h-11 object-contain ${t.logo} rounded-md p-1`} />
        <div className="flex-1 min-w-0">
          <h1 className={`text-sm font-bold ${t.title} leading-tight`}>Community Hub</h1>
          <span className={`text-xs ${t.muted} block`}>Greenfield Center</span>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" className={`md:hidden ${t.close}`}>
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-3 overflow-y-auto">
        {navGroups.map((group, idx) => (
          <div key={idx} className={idx > 0 ? 'mt-3' : ''}>
            <div className={`text-[11px] font-semibold ${t.muted} uppercase tracking-wider px-3 py-1.5`}>
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive ? t.active : t.idle
                    }`
                  }
                >
                  <item.icon size={18} className="flex-shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className={`text-xs font-semibold ${t.badge} px-2 py-0.5 rounded-full flex-shrink-0`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer without Logout */}
      <div className={`border-t ${t.divider} p-4`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full ${t.avatar} flex items-center justify-center font-semibold text-sm flex-shrink-0`}>
            {user?.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className={`text-sm font-semibold ${t.name} truncate`}>{user?.name}</div>
            <div className={`text-xs ${t.muted} capitalize`}>{user?.role}</div>
          </div>
          <div className={`text-[10px] font-semibold ${t.demo} px-2 py-1 rounded-md`}>
            DEMO
          </div>
        </div>
      </div>
    </aside>
  )
}