import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard/Dashboard'
import Members from './pages/Members/Members'
import MemberProfile from './pages/Members/MemberProfile'
import Attendance from './pages/Attendance/Attendance'
import Events from './pages/Events/Events'
import EventDetails from './pages/Events/EventDetails'
import Ministries from './pages/Ministries/Ministries'
import MinistryDetails from './pages/Ministries/MinistryDetails'
import Finance from './pages/Finance/Finance'
import Reports from './pages/Reports/Reports'
import Users from './pages/Users/Users'
import AuditLogs from './pages/AuditLogs/AuditLogs'
import Announcements from './pages/Announcements/Announcements'
import Requests from './pages/Requests/Requests'
import Settings from './pages/Settings/Settings'
import { authAPI } from './services/api'

function App() {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const initDemo = async () => {
      if (authAPI.isAuthenticated()) {
        setUser(authAPI.getUser())
        setIsReady(true)
        return
      }

      try {
        const response = await authAPI.login('admin@greenfield.org', 'admin123')
        localStorage.setItem('access_token', response.data.access_token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
        setUser(response.data.user)
      } catch (error) {
        console.error("Auto-login failed.", error)
        setUser({ name: 'Alex Morgan', role: 'admin' })
      } finally {
        setIsReady(true)
      }
    }

    initDemo()
  }, [])

  if (!isReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-border border-t-primary mb-4"></div>
        <p className="text-sm font-medium text-text-muted">Initializing Community Hub...</p>
      </div>
    )
  }

  return (
    <DashboardLayout user={user}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        {/* NOTICE: Added user={user} here! */}
        <Route path="/dashboard" element={<Dashboard user={user} />} />
        <Route path="/members" element={<Members />} />
        <Route path="/members/:id" element={<MemberProfile />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/ministries" element={<Ministries />} />
        <Route path="/ministries/:id" element={<MinistryDetails />} />
        <Route path="/finance" element={<Finance />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/users" element={<Users />} />
        <Route path="/audit-logs" element={<AuditLogs />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  )
}

export default App