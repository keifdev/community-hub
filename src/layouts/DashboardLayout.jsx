import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'

// Pick the dashboard mood: 'scene-emerald' (default, no class needed), 'scene-violet', 'scene-ocean' or 'scene-rose'
const SCENE = 'scene-emerald'

export default function DashboardLayout({ children, user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // Dark glass scene on every page
  const dark = true

  return (
    <div className={`relative flex h-screen overflow-hidden text-white ${SCENE} ${dark ? 'app-bg' : 'app-bg-light'}`}>
      {dark && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          {/* Glowing "lights" behind the panes: this is what the glass blurs */}
          <div className="absolute top-[8%] right-[14%] w-72 h-72 rounded-full bg-[color:var(--orb-a)] blur-3xl" />
          <div className="absolute top-[46%] left-[34%] w-80 h-80 rounded-full bg-[color:var(--orb-b)] blur-3xl" />
          <div className="absolute bottom-[2%] right-[6%] w-96 h-96 rounded-full bg-[color:var(--orb-c)] blur-3xl" />
          <div className="absolute top-[34%] left-[8%] w-24 h-24 rounded-full bg-[color:var(--orb-d)] blur-xl" />
        </div>
      )}

      <div className="hidden md:block shrink-0 relative z-10">
        <Sidebar user={user} theme={dark ? 'glass' : 'rail'} />
      </div>

      <div 
        className={`md:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className={`relative w-64 h-full transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <Sidebar user={user} theme={dark ? 'glass' : 'rail'} onClose={() => setSidebarOpen(false)} />
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col min-w-0 h-screen">
        <Header onMenuClick={() => setSidebarOpen(true)} user={user} dark={dark} />
        {/* Scrolls for long pages; the Dashboard is sized to fit without scrolling on desktop */}
        <main className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5">
          {children}
        </main>
      </div>
    </div>
  )
}