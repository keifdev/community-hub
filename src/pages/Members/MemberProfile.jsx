import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, Calendar, Users, Edit, User, Clock, BookOpen, CheckCircle, XCircle } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { mockMembers, mockEvents, mockAttendance } from '../../data/mockData'

export default function MemberProfile() {
  const { id } = useParams()
  // Convert id to number and find member
  const member = mockMembers.find(m => m.id === parseInt(id))

  // Get member's attendance records
  const memberAttendance = mockAttendance?.filter(a => a.memberId === member?.memberId) || []
  
  // Get events the member attended
  const attendedEvents = mockEvents.filter(e => 
    memberAttendance.some(a => a.eventId === e.id)
  )

  if (!member) {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 rounded-full bg-rose-400/15 text-rose-300 flex items-center justify-center mx-auto mb-4">
          <User size={40} />
        </div>
        <h2 className="text-2xl font-bold text-white">Member Not Found</h2>
        <p className="text-white/60 mt-2">The member you're looking for doesn't exist.</p>
        <Link to="/members" className="mt-4 inline-block btn btn-primary">
          <ArrowLeft size={16} className="mr-2" /> Back to Members
        </Link>
      </div>
    )
  }

  // Calculate attendance stats
  const totalServices = 28 // mock total sessions
  const attendedCount = memberAttendance.length
  const attendanceRate = Math.round((attendedCount / totalServices) * 100)

  return (
    <div>
      {/* Header with Back Button */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/members" className="text-white/60 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-white">Member Profile</h2>
          <p className="text-sm text-white/60">View and manage member information</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Card */}
        <div className="lg:col-span-1">
          <Card>
            <div className="text-center">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-white/15 text-white flex items-center justify-center font-bold text-3xl mx-auto shadow-lg">
                {member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
              
              <h3 className="text-xl font-bold text-white mt-4">{member.name}</h3>
              <p className="text-sm text-white/60">{member.memberId}</p>
              
              <div className="mt-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  member.status === 'Active' ? 'bg-emerald-400/15 text-emerald-300' :
                  member.status === 'Pending' ? 'bg-amber-400/15 text-amber-300' :
                  'bg-white/10 text-white/50'
                }`}>{member.status}</span>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-white/10 mt-4 pt-4 space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <User size={16} className="text-white/60" />
                <span className="text-white/60">Program:</span>
                <span className="font-medium">{member.ministry}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={16} className="text-white/60" />
                <span className="text-white/60">Contact:</span>
                <span className="font-medium">{member.contact}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-white/60" />
                <span className="text-white/60">Joined:</span>
                <span className="font-medium">{member.joined}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex gap-2">
              <Button className="flex-1 justify-center">
                <Edit size={14} /> Edit
              </Button>
              <Button variant="outline" className="flex-1 justify-center">
                <Mail size={14} /> Message
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* About / Bio */}
          <Card>
            <h4 className="font-semibold text-white flex items-center gap-2 mb-3">
              <BookOpen size={18} /> About
            </h4>
            <p className="text-sm text-white/60 leading-relaxed">
              Active member of the <strong>{member.ministry}</strong> program since {member.joined}. 
              Regularly takes part in classes, community activities and neighborhood events. 
              Committed to learning, wellbeing and volunteering.
            </p>
          </Card>

          {/* Attendance Stats */}
          <Card>
            <h4 className="font-semibold text-white flex items-center gap-2 mb-3">
              <Clock size={18} /> Attendance Summary
            </h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white/10 p-4 rounded-lg text-center">
                <div className={`text-2xl font-bold ${
                  attendanceRate >= 70 ? 'text-emerald-300' : 
                  attendanceRate >= 50 ? 'text-amber-300' : 
                  'text-rose-300'
                }`}>{attendanceRate}%</div>
                <div className="text-xs text-white/60 mt-1">Overall Attendance</div>
              </div>
              <div className="bg-white/10 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-white">{attendedCount}</div>
                <div className="text-xs text-white/60 mt-1">Sessions Attended</div>
              </div>
              <div className="bg-white/10 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-[#E8A94E]">{attendedEvents.length}</div>
                <div className="text-xs text-white/60 mt-1">Events Participated</div>
              </div>
            </div>
          </Card>

          {/* Recent Events */}
          <Card>
            <h4 className="font-semibold text-white flex items-center gap-2 mb-3">
              <Calendar size={18} /> Recent Events
            </h4>
            {attendedEvents.length > 0 ? (
              <div className="space-y-2">
                {attendedEvents.slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-center justify-between py-2.5 border-b border-white/10 last:border-0">
                    <div>
                      <div className="font-medium text-sm">{event.title}</div>
                      <div className="text-xs text-white/60">{event.date} · {event.time}</div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      event.status === 'Upcoming' ? 'bg-emerald-400/15 text-emerald-300' :
                      event.status === 'Ongoing' ? 'bg-amber-400/15 text-amber-300' :
                      'bg-white/10 text-white/50'
                    }`}>{event.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-white/60">
                <Calendar size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">No events attended yet</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}