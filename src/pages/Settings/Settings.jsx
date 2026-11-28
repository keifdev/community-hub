import { useState } from 'react'
import { 
  Settings as SettingsIcon, 
  Save, 
  Shield, 
  Bell, 
  Palette, 
  Globe, 
  Database,
  Mail,
  Users,
  Building,
  Calendar,
  Coins,
  HardDrive
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general')

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'center', label: 'Center Info', icon: Building },
    { id: 'users', label: 'Users & Roles', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'finance', label: 'Finance', icon: Coins },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'backup', label: 'Backup', icon: HardDrive },
  ]

  return (
    <div>
      <div className="page-header">
        <h2><SettingsIcon className="inline mr-2 text-[#E8A94E]" size={28} />Settings</h2>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Save size={16} /> Save Changes
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg mb-6 glass">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-white/15 text-white'
                : 'text-white/60 hover:bg-white/10'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Settings Content */}
      {activeTab === 'general' && (
        <div className="space-y-4">
          <Card>
            <h4 className="font-semibold text-white mb-4">General Settings</h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">System Name</label>
                <input 
                  type="text" 
                  className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors" 
                  defaultValue="Greenfield Community Hub" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">Default Language</label>
                <select className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors">
                  <option>English</option>
                  <option>Tagalog</option>
                  <option>Cebuano</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">Time Zone</label>
                <select className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors">
                  <option>UTC +8 (Philippines)</option>
                  <option>UTC +0 (GMT)</option>
                  <option>UTC -5 (EST)</option>
                </select>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'center' && (
        <div className="space-y-4">
          <Card>
            <h4 className="font-semibold text-white mb-4">Center Information</h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">Center Name</label>
                <input 
                  type="text" 
                  className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors" 
                  defaultValue="Greenfield Community Center" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">Address</label>
                <input 
                  type="text" 
                  className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors" 
                  defaultValue="123 Greenfield Avenue, Community District" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">Contact Email</label>
                <input 
                  type="email" 
                  className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors" 
                  defaultValue="hello@greenfield-center.org" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 block mb-1">Contact Phone</label>
                <input 
                  type="tel" 
                  className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors" 
                  defaultValue="+63 912 345 6789" 
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="space-y-4">
          <Card>
            <h4 className="font-semibold text-white mb-4">Security Settings</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">Two-Factor Authentication</div>
                  <div className="text-sm text-white/60">Enable 2FA for enhanced security</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-white/20 rounded-full peer peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
              </div>
              <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">Session Timeout</div>
                  <div className="text-sm text-white/60">Automatically logout after inactivity</div>
                </div>
                <select className="px-3 py-1.5 border border-white/10 rounded-md bg-white/10 text-sm outline-none">
                  <option>30 minutes</option>
                  <option>1 hour</option>
                  <option>2 hours</option>
                  <option>Never</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">Audit Logging</div>
                  <div className="text-sm text-white/60">Log all administrative actions</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-accent rounded-full peer peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'backup' && (
        <div className="space-y-4">
          <Card>
            <h4 className="font-semibold text-white mb-4">Backup & Maintenance</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">Database Backup</div>
                  <div className="text-sm text-white/60">Last backup: Nov 16, 2026 02:00 AM</div>
                </div>
                <Button variant="accent" size="sm">Backup Now</Button>
              </div>
              <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">Restore Database</div>
                  <div className="text-sm text-white/60">Restore from a previous backup</div>
                </div>
                <Button variant="outline" size="sm">Restore</Button>
              </div>
              <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">Data Export</div>
                  <div className="text-sm text-white/60">Export all data as CSV</div>
                </div>
                <Button variant="outline" size="sm">Export</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'notifications' && (
        <Card>
          <h4 className="font-semibold text-white mb-4">Notification Settings</h4>
          <div className="space-y-3">
            {[
              { label: 'Email Notifications', desc: 'Receive notifications via email' },
              { label: 'Push Notifications', desc: 'Receive browser notifications' },
              { label: 'Attendance Reminders', desc: 'Get reminders for upcoming sessions' },
              { label: 'Event Updates', desc: 'Be notified about event changes' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
                <div>
                  <div className="font-medium">{item.label}</div>
                  <div className="text-sm text-white/60">{item.desc}</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked={idx < 2} />
                  <div className="w-11 h-6 bg-white/20 rounded-full peer peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'finance' && (
        <Card>
          <h4 className="font-semibold text-white mb-4">Finance Settings</h4>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/60 block mb-1">Currency</label>
              <select className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors">
                <option>Philippine Peso (₱)</option>
                <option>US Dollar ($)</option>
                <option>Euro (€)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 block mb-1">Fiscal Year Start</label>
              <input type="date" className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors" defaultValue="2026-01-01" />
            </div>
            <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
              <div>
                <div className="font-medium">Financial Audit Log</div>
                <div className="text-sm text-white/60">Enable detailed financial logging</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-accent rounded-full peer peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'users' && (
        <Card>
          <h4 className="font-semibold text-white mb-4">User & Role Settings</h4>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/60 block mb-1">Default Role for New Users</label>
              <select className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors">
                <option>Member</option>
                <option>Program Leader</option>
                <option>Secretary</option>
                <option>Treasurer</option>
                <option>Administrator</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 block mb-1">Password Requirements</label>
              <select className="w-full px-3.5 py-2.5 border border-white/10 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors">
                <option>Minimum 8 characters</option>
                <option>Minimum 12 characters</option>
                <option>Strong (mix of letters, numbers, symbols)</option>
              </select>
            </div>
            <div className="flex items-center justify-between p-3 border border-white/10 rounded-lg">
              <div>
                <div className="font-medium">Allow Self-Registration</div>
                <div className="text-sm text-white/60">Allow users to create their own accounts</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-white/20 rounded-full peer peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}