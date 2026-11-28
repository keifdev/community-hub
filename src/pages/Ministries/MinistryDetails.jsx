import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Users, Calendar, User, Edit, UserPlus, Mail } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { mockMinistries, mockMembers } from '../../data/mockData'

export default function MinistryDetails() {
  const { id } = useParams()
  const ministry = mockMinistries.find(m => m.id === parseInt(id))
  const ministryMembers = mockMembers.filter(m => m.ministry === ministry?.name.replace(' Ministry', ''))

  if (!ministry) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-white">Program Not Found</h2>
        <p className="text-white/60 mt-2">The program you're looking for doesn't exist.</p>
        <Link to="/ministries" className="mt-4 inline-block btn btn-primary">Back to Programs</Link>
      </div>
    )
  }

  const iconMap = {
    'fa-music': '🎵',
    'fa-users': '👥',
    'fa-child': '👶',
    'fa-video': '📹',
    'fa-hands-praying': '🧘',
    'fa-globe': '🌍',
    'fa-male': '👨',
    'fa-female': '👩',
    'fa-hand-holding-heart': '❤️',
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/ministries" className="text-white/60 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h2 className="text-2xl font-bold text-white">Program Details</h2>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Program Info */}
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/15 text-white flex items-center justify-center text-3xl">
                {iconMap[ministry.icon] || '🏛️'}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">{ministry.name}</h3>
                <div className="text-sm text-white/60 mt-1">
                  <User size={14} className="inline mr-1" /> Led by {ministry.leader}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Edit size={14} /> Edit
              </Button>
              <Button size="sm">
                <UserPlus size={14} /> Add Member
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-white/10 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-white">{ministry.members}</div>
              <div className="text-xs text-white/60 uppercase">Members</div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-white">{ministry.leaders}</div>
              <div className="text-xs text-white/60 uppercase">Leaders</div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-white">{ministry.events}</div>
              <div className="text-xs text-white/60 uppercase">Events</div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white/10 rounded-lg">
            <p className="text-sm text-white/60">
              The {ministry.name} program brings neighbors together through classes,
              activities and community events. Members take part in learning, wellness
              and volunteering throughout the year.
            </p>
          </div>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <h4 className="font-semibold text-white mb-3">Program Quick Stats</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Type</span>
                <span className="font-medium">{ministry.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Leader</span>
                <span className="font-medium">{ministry.leader}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Total Members</span>
                <span className="font-medium">{ministry.members}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h4 className="font-semibold text-white mb-3">Quick Actions</h4>
            <div className="space-y-2">
              <Button className="w-full justify-center">
                <UserPlus size={14} /> Add Member
              </Button>
              <Button variant="accent" className="w-full justify-center">
                <Calendar size={14} /> Schedule Event
              </Button>
              <Button variant="outline" className="w-full justify-center">
                <Mail size={14} /> Send Message
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Members List */}
      <Card className="mt-6">
        <h4 className="font-semibold text-white flex justify-between items-center mb-4">
          Program Members
          <span className="font-normal text-xs text-white/60">{ministryMembers.length} members</span>
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10">
              <tr>
                <th className="text-left py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Member</th>
                <th className="text-left py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Member ID</th>
                <th className="text-left py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Joined</th>
                <th className="text-left py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Status</th>
                <th className="text-right py-3 font-semibold text-white/60 text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ministryMembers.map((member) => (
                <tr key={member.id} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                  <td className="py-3.5 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center font-semibold text-xs">
                      {member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                    {member.name}
                  </td>
                  <td className="py-3.5 font-medium">{member.memberId}</td>
                  <td className="py-3.5">{member.joined}</td>
                  <td className="py-3.5">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      member.status === 'Active' ? 'bg-emerald-400/15 text-emerald-300' :
                      member.status === 'Pending' ? 'bg-amber-400/15 text-amber-300' :
                      'bg-white/10 text-white/50'
                    }`}>{member.status}</span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button className="text-white/60 hover:text-white transition-colors px-1.5 py-1 rounded hover:bg-white/10">
                      <User size={14} />
                    </button>
                    <button className="text-white/60 hover:text-rose-300 transition-colors px-1.5 py-1 rounded hover:bg-white/10">
                      <UserPlus size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}