import { useState } from 'react'

export default function MemberForm({ member, onSubmit }) {
  const [formData, setFormData] = useState({
    name: member?.name || '',
    ministry: member?.ministry || 'Fitness & Wellness',
    status: member?.status || 'Active',
    contact: member?.contact || '',
  })

  // Auto-format phone number to +63 format
  const formatPhoneNumber = (value) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '')
    
    // If empty, return empty
    if (!digits) return ''
    
    // If it starts with 63, keep it
    if (digits.startsWith('63')) {
      // Format as +63 XXX XXX XXXX
      const rest = digits.slice(2)
      if (rest.length <= 3) return `+63 ${rest}`
      if (rest.length <= 6) return `+63 ${rest.slice(0, 3)} ${rest.slice(3)}`
      return `+63 ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6, 10)}`
    }
    
    // If it starts with 0 (like 09123456789), convert to +63
    if (digits.startsWith('0')) {
      const rest = digits.slice(1)
      if (rest.length <= 3) return `+63 ${rest}`
      if (rest.length <= 6) return `+63 ${rest.slice(0, 3)} ${rest.slice(3)}`
      return `+63 ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6, 10)}`
    }
    
    // If it's a 10-digit number (like 9123456789), add +63
    if (digits.length <= 10) {
      if (digits.length <= 3) return `+63 ${digits}`
      if (digits.length <= 6) return `+63 ${digits.slice(0, 3)} ${digits.slice(3)}`
      return `+63 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`
    }
    
    // Fallback: return as is
    return `+63 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`
  }

  const handleContactChange = (e) => {
    const rawValue = e.target.value
    // Only format if user is typing
    if (rawValue) {
      const formatted = formatPhoneNumber(rawValue)
      setFormData({ ...formData, contact: formatted })
    } else {
      setFormData({ ...formData, contact: '' })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form id="memberForm" onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-white/60 block mb-1">Full Name</label>
        <input
          type="text"
          className="w-full px-3.5 py-2.5 border border-white/15 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors"
          placeholder="e.g. Angela Reyes"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-white/60 block mb-1">Program</label>
          <select
            className="w-full px-3.5 py-2.5 border border-white/15 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors"
            value={formData.ministry}
            onChange={(e) => setFormData({ ...formData, ministry: e.target.value })}
          >
            <option>Fitness &amp; Wellness</option>
            <option>After-School Program</option>
            <option>Arts &amp; Crafts</option>
            <option>Senior Services</option>
            <option>Volunteer Corps</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-white/60 block mb-1">Status</label>
          <select
            className="w-full px-3.5 py-2.5 border border-white/15 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option>Active</option>
            <option>Pending</option>
            <option>Inactive</option>
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-white/60 block mb-1">Contact Number</label>
        <input
          type="text"
          className="w-full px-3.5 py-2.5 border border-white/15 rounded-md bg-white/10 outline-none focus:border-white/40 focus:bg-white/15 transition-colors"
          placeholder="+63 912 345 6789"
          value={formData.contact}
          onChange={handleContactChange}
        />
        <p className="text-xs text-white/60 mt-1">Auto-formats to +63 format</p>
      </div>
    </form>
  )
}