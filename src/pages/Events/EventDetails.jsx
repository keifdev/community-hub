import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, MapPin, Users, User, Edit, Trash, Download } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { mockEvents } from '../../data/mockData'

export default function EventDetails() {
  const { id } = useParams()
  const event = mockEvents.find(e => e.id === parseInt(id))

  if (!event) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-white">Event Not Found</h2>
        <p className="text-white/60 mt-2">The event you're looking for doesn't exist.</p>
        <Link to="/events" className="mt-4 inline-block btn btn-primary">Back to Events</Link>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/events" className="text-white/60 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h2 className="text-2xl font-bold text-white">Event Details</h2>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Event Info */}
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-2xl font-bold text-white">{event.title}</h3>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                event.status === 'Upcoming' ? 'bg-emerald-400/15 text-emerald-300' :
                event.status === 'Ongoing' ? 'bg-amber-400/15 text-amber-300' :
                'bg-white/10 text-white/50'
              }`}>{event.status}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Edit size={14} /> Edit
              </Button>
              <Button variant="danger" size="sm">
                <Trash size={14} />
              </Button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
              <Calendar size={18} className="text-white" />
              <div>
                <div className="text-xs text-white/60">Date</div>
                <div className="font-medium">{event.date}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
              <Clock size={18} className="text-white" />
              <div>
                <div className="text-xs text-white/60">Time</div>
                <div className="font-medium">{event.time}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
              <MapPin size={18} className="text-white" />
              <div>
                <div className="text-xs text-white/60">Location</div>
                <div className="font-medium">{event.location}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
              <Users size={18} className="text-white" />
              <div>
                <div className="text-xs text-white/60">Attendees</div>
                <div className="font-medium">{event.attendees} / {event.capacity}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white/10 rounded-lg">
            <div className="text-xs text-white/60 mb-1">Description</div>
            <p className="text-sm">No additional description provided for this event.</p>
          </div>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <h4 className="font-semibold text-white mb-3">Event Details</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Program</span>
                <span className="font-medium">{event.ministry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Status</span>
                <span className={`font-medium ${event.status === 'Upcoming' ? 'text-emerald-300' : event.status === 'Ongoing' ? 'text-amber-300' : 'text-white/50'}`}>{event.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Capacity</span>
                <span className="font-medium">{event.capacity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Registered</span>
                <span className="font-medium">{event.attendees}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h4 className="font-semibold text-white mb-3">Quick Actions</h4>
            <div className="space-y-2">
              <Button className="w-full justify-center">
                <Users size={14} /> View Attendees
              </Button>
              <Button variant="accent" className="w-full justify-center">
                <Download size={14} /> Export Attendance
              </Button>
            </div>
          </Card>

          <Card>
            <h4 className="font-semibold text-white mb-3">Organizer</h4>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center font-bold">
                AM
              </div>
              <div>
                <div className="font-medium">Alex Morgan</div>
                <div className="text-xs text-white/60">Event Coordinator</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}