import { useState, useEffect } from 'react'
import { Search, Plus, CalendarCheck, Users, Clock, QrCode, Camera, ChevronDown, CheckCircle } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { attendanceAPI, memberAPI } from '../../services/api'

export default function Attendance() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [checkedInIds, setCheckedInIds] = useState([])
  const [checkinMembers, setCheckinMembers] = useState([])
  const [recentCheckins, setRecentCheckins] = useState([])
  const [attendanceHistory, setAttendanceHistory] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
  })
  const { showToast } = useToast()
  
  const [formData, setFormData] = useState({
    name: '',
    ministry: 'Fitness & Wellness',
    status: 'Present'
  })

  // Fetch data from API
  const fetchData = async () => {
    setLoading(true)
    try {
      // Fetch members for check-in list
      const membersRes = await memberAPI.getAll()
      const members = membersRes.data || []
      // Take first 5 members for check-in list
      setCheckinMembers(members.slice(0, 5).map(m => ({
        id: m.id,
        name: m.name || `${m.first_name} ${m.last_name}`,
        ministry: m.ministry || 'Unassigned',
        initials: (m.name || `${m.first_name} ${m.last_name}`).split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
      })))

      // Fetch attendance
      const attendanceRes = await attendanceAPI.getAll()
      const attendanceData = attendanceRes.data || []
      
      // Process attendance stats
      const today = new Date().toDateString()
      const todayAttendance = attendanceData.filter(a => {
        const checkDate = new Date(a.checked_in_at).toDateString()
        return checkDate === today
      })
      
      setStats({
        total: todayAttendance.length || 0,
        present: todayAttendance.filter(a => a.status === 'present').length || 0,
        absent: todayAttendance.filter(a => a.status === 'absent').length || 0,
        late: todayAttendance.filter(a => a.status === 'late').length || 0,
      })

      // Set recent checkins (last 3)
      const recent = attendanceData
        .filter(a => a.status === 'present' || a.status === 'late')
        .slice(0, 3)
        .map(a => ({
          name: a.member_name || 'Unknown',
          ministry: a.ministry || 'Unassigned',
          status: a.status === 'present' ? 'Present' : 'Late',
          initials: (a.member_name || 'U').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        }))
      setRecentCheckins(recent)

      // Set attendance history (last 5)
      const history = attendanceData.slice(0, 5).map(a => ({
        member: a.member_name || 'Unknown',
        service: a.service || 'Community Gathering',
        date: new Date(a.checked_in_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date(a.checked_in_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        status: a.status === 'present' ? 'Present' : a.status === 'late' ? 'Late' : 'Absent'
      }))
      setAttendanceHistory(history)

    } catch (error) {
      console.error('Error fetching attendance data:', error)
      showToast('Failed to load attendance data', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCheckIn = async (memberId, memberName) => {
    if (checkedInIds.includes(memberId)) {
      showToast(`${memberName} is already checked in!`, 'warning')
      return
    }
    
    try {
      // Create attendance record
      await attendanceAPI.create({
        member_id: memberId,
        status: 'present',
        service: 'Community Gathering'
      })
      
      setCheckedInIds([...checkedInIds, memberId])
      
      // Update recent checkins
      const member = checkinMembers.find(m => m.id === memberId)
      if (member) {
        setRecentCheckins([
          { 
            name: member.name, 
            ministry: member.ministry, 
            status: 'Present', 
            initials: member.initials 
          },
          ...recentCheckins
        ])
      }
      
      // Update stats
      setStats({
        ...stats,
        total: stats.total + 1,
        present: stats.present + 1,
      })
      
      showToast(`✅ ${memberName} checked in successfully!`, 'success')
    } catch (error) {
      console.error('Error checking in:', error)
      showToast('Failed to check in', 'error')
    }
  }

  const handleMarkAttendance = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      showToast('Please enter a name', 'error')
      return
    }

    try {
      // Create attendance record for visitor
      await attendanceAPI.create({
        member_name: formData.name,
        status: formData.status.toLowerCase(),
        ministry: formData.ministry,
        service: 'Community Gathering'
      })
      
      // Add to check-in list
      const newMember = {
        id: Date.now(),
        name: formData.name,
        ministry: formData.ministry,
        initials: formData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
      }
      setCheckinMembers([newMember, ...checkinMembers])

      if (formData.status !== 'Absent') {
        setRecentCheckins([
          { 
            name: formData.name, 
            ministry: formData.ministry, 
            status: formData.status, 
            initials: newMember.initials 
          },
          ...recentCheckins
        ])
      }

      const now = new Date()
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      
      setAttendanceHistory([
        {
          member: formData.name,
          service: 'Community Gathering',
          date: dateStr,
          time: formData.status !== 'Absent' ? timeStr : '—',
          status: formData.status
        },
        ...attendanceHistory
      ])

      // Update stats
      const statusKey = formData.status.toLowerCase()
      setStats({
        ...stats,
        total: stats.total + 1,
        [statusKey]: stats[statusKey] + 1,
      })

      setFormData({ name: '', ministry: 'Fitness & Wellness', status: 'Present' })
      setIsModalOpen(false)
      showToast(`✅ ${formData.name} marked as ${formData.status}`, 'success')
    } catch (error) {
      console.error('Error marking attendance:', error)
      showToast('Failed to mark attendance', 'error')
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-white/60">Loading attendance…</p>
        </div>
      </div>
    )
  }

  const todayStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="h-full overflow-hidden flex flex-col">
      {/* Header - Compact */}
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <h2 className="text-xl font-bold text-white">
          <CalendarCheck className="inline mr-2 text-[#E8A94E]" size={22} />Attendance
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-white/10 border border-white/10 rounded-full px-3 py-1 gap-2">
            <Search size={14} className="text-white/60" />
            <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none text-xs w-24 py-1" />
          </div>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={14} /> Mark
          </Button>
        </div>
      </div>

      {/* Stats - 4 Compact Cards */}
      <div className="grid grid-cols-4 gap-2 mb-2 flex-shrink-0">
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Today</div>
          <div className="text-xl font-bold text-white">{stats.total}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Present</div>
          <div className="text-xl font-bold text-emerald-300">{stats.present}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Absent</div>
          <div className="text-xl font-bold text-white/50">{stats.absent}</div>
        </div>
        <div className="p-2 rounded-xl text-center glass">
          <div className="text-[10px] text-white/60 uppercase font-medium">Late</div>
          <div className="text-xl font-bold text-amber-300">{stats.late}</div>
        </div>
      </div>

      {/* Controls - Compact */}
      <div className="p-2 rounded-xl flex flex-wrap gap-2 items-center mb-2 flex-shrink-0 glass">
        <select className="px-2 py-1 border border-white/10 rounded-full bg-white/10 text-xs outline-none">
          <option>Community Gathering</option>
          <option>Fitness Class</option>
          <option>Teen Workshop</option>
        </select>
        <input type="date" className="px-2 py-1 border border-white/10 rounded-full bg-white/10 text-xs outline-none" />
        <select className="px-2 py-1 border border-white/10 rounded-full bg-white/10 text-xs outline-none">
          <option>All Programs</option>
          <option>Fitness &amp; Wellness</option>
          <option>After-School Program</option>
        </select>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[10px] text-white/60">Quick Check-in</span>
          <button className="bg-white/15 text-white px-2 py-1 rounded-full text-[10px] flex items-center gap-1 hover:bg-white/25 transition-colors">
            <QrCode size={12} /> QR
          </button>
          <button className="bg-[#5a7a5a] text-white px-2 py-1 rounded-full text-[10px] flex items-center gap-1 hover:bg-[#4a6a4a] transition-colors">
            <Camera size={12} /> Scan
          </button>
        </div>
      </div>

      {/* Main Content - 2 Columns */}
      <div className="grid grid-cols-2 gap-2 flex-1 min-h-0">
        {/* Left - Check-in List */}
        <Card className="p-2 flex flex-col h-full">
          <h4 className="font-semibold text-white flex justify-between items-center mb-1 text-xs">
            Check-in
            <span className="font-normal text-[10px] text-white/60">{todayStr}</span>
          </h4>
          <div className="flex-1 overflow-auto">
            {checkinMembers.length > 0 ? (
              checkinMembers.map((member) => {
                const isCheckedIn = checkedInIds.includes(member.id)
                return (
                  <div key={member.id} className="flex items-center justify-between py-1.5 border-b border-white/10 last:border-0">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-[10px]">
                        {member.initials}
                      </div>
                      <div>
                        <div className="font-medium text-xs">{member.name}</div>
                        <div className="text-[10px] text-white/60">{member.ministry}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleCheckIn(member.id, member.name)}
                      disabled={isCheckedIn}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                        isCheckedIn 
                          ? 'bg-emerald-500 text-white cursor-default' 
                          : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {isCheckedIn ? (
                        <><CheckCircle size={12} className="inline mr-0.5" /> Done</>
                      ) : (
                        <><Users size={12} className="inline mr-0.5" /> Check</>
                      )}
                    </button>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-4 text-xs text-white/60">No members to check in</div>
            )}
          </div>
          <button className="w-full text-center text-[10px] text-white/60 hover:text-white py-1 transition-colors">
            Load more <ChevronDown size={12} className="inline" />
          </button>
        </Card>

        {/* Right - Summary & Recent */}
        <div className="flex flex-col gap-2 h-full">
          <Card className="p-2 flex-1">
            <h4 className="font-semibold text-white mb-1 text-xs">Summary</h4>
            <div className="grid grid-cols-2 gap-1">
              <div className="bg-white/10 p-1.5 rounded text-center">
                <div className="text-lg font-bold text-emerald-300">{stats.present}</div>
                <div className="text-[10px] text-white/60">Present</div>
              </div>
              <div className="bg-white/10 p-1.5 rounded text-center">
                <div className="text-lg font-bold text-white/50">{stats.absent}</div>
                <div className="text-[10px] text-white/60">Absent</div>
              </div>
              <div className="bg-white/10 p-1.5 rounded text-center">
                <div className="text-lg font-bold text-amber-300">{stats.late}</div>
                <div className="text-[10px] text-white/60">Late</div>
              </div>
              <div className="bg-white/10 p-1.5 rounded text-center">
                <div className="text-lg font-bold text-white">{stats.total}</div>
                <div className="text-[10px] text-white/60">Total</div>
              </div>
            </div>
          </Card>

          <Card className="p-2 flex-1">
            <h4 className="font-semibold text-white mb-1 text-xs">Recent</h4>
            <div className="overflow-auto max-h-24">
              {recentCheckins.length > 0 ? (
                recentCheckins.map((member, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-white/10 last:border-0">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-[8px]">
                        {member.initials}
                      </div>
                      <div>
                        <div className="font-medium text-xs">{member.name}</div>
                        <div className="text-[10px] text-white/60">{member.ministry}</div>
                      </div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      member.status === 'Present' ? 'bg-emerald-400/15 text-emerald-300' :
                      member.status === 'Late' ? 'bg-amber-400/15 text-amber-300' :
                      'bg-white/10 text-white/50'
                    }`}>{member.status}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-2 text-[10px] text-white/60">No recent check-ins</div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* History Table - Compact */}
      <Card className="p-2 mt-2 flex-shrink-0">
        <h4 className="font-semibold text-white flex justify-between items-center mb-1 text-xs">
          History
          <a href="#" className="font-normal text-[10px] text-white/60 hover:underline">view all</a>
        </h4>
        <div className="overflow-x-auto max-h-28 overflow-y-auto">
          <table className="w-full text-[10px]">
            <thead className="border-b border-white/10 sticky top-0 bg-white/5 backdrop-blur-md">
              <tr>
                <th className="text-left py-1 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Member</th>
                <th className="text-left py-1 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Session</th>
                <th className="text-left py-1 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Date</th>
                <th className="text-left py-1 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Time</th>
                <th className="text-left py-1 font-semibold text-white/60 text-[10px] uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {attendanceHistory.length > 0 ? (
                attendanceHistory.map((record, idx) => (
                  <tr key={idx} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="py-1 font-medium">{record.member}</td>
                    <td className="py-1">{record.service}</td>
                    <td className="py-1">{record.date}</td>
                    <td className="py-1">{record.time}</td>
                    <td className="py-1">
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        record.status === 'Present' ? 'bg-emerald-400/15 text-emerald-300' :
                        record.status === 'Late' ? 'bg-amber-400/15 text-amber-300' :
                        'bg-white/10 text-white/50'
                      }`}>{record.status}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-2 text-[10px] text-white/60">No attendance records</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal - Mark Attendance */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={<span><CalendarCheck className="inline mr-2" size={16} /> Mark Attendance</span>}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleMarkAttendance}>Save</Button>
          </>
        }
      >
        <form onSubmit={handleMarkAttendance}>
          <div className="mb-3">
            <label className="text-[10px] font-semibold text-white/60 block mb-1">Name</label>
            <input 
              type="text" 
              className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm" 
              placeholder="e.g. Angela Reyes"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Program</label>
              <select 
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.ministry}
                onChange={(e) => setFormData({ ...formData, ministry: e.target.value })}
              >
                <option>Fitness &amp; Wellness</option>
                <option>After-School Program</option>
                <option>Arts &amp; Crafts</option>
                <option>Senior Services</option>
                <option>Visitor</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/60 block mb-1">Status</label>
              <select 
                className="w-full px-3 py-2 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors text-sm"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option>Present</option>
                <option>Late</option>
                <option>Absent</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}