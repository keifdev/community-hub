export const mockMembers = [
  { id: 1, name: 'John Dela Cruz', memberId: 'KKM-1024', ministry: 'Worship', joined: 'Feb 14, 2026', contact: '+63 912 3456', status: 'Active' },
  { id: 2, name: 'Maria Santos', memberId: 'KKM-0987', ministry: 'Youth', joined: 'Jan 22, 2026', contact: '+63 917 8901', status: 'Active' },
  { id: 3, name: 'Paul Lim', memberId: 'KKM-1123', ministry: 'Media', joined: 'Mar 2, 2026', contact: '+63 918 2345', status: 'Pending' },
  { id: 4, name: 'Chloe Garcia', memberId: 'KKM-1056', ministry: "Children's", joined: 'Dec 5, 2025', contact: '+63 915 6789', status: 'Inactive' },
  { id: 5, name: 'Rachel Tan', memberId: 'KKM-1189', ministry: 'Worship', joined: 'Mar 10, 2026', contact: '+63 920 1122', status: 'Active' },
  { id: 6, name: 'Mark Rivera', memberId: 'KKM-1072', ministry: 'Youth', joined: 'Feb 28, 2026', contact: '+63 916 5544', status: 'Active' },
  { id: 7, name: 'Sarah Villanueva', memberId: 'KKM-1210', ministry: 'Media', joined: 'Mar 18, 2026', contact: '+63 922 3344', status: 'Pending' },
  { id: 8, name: 'Luis Cruz', memberId: 'KKM-0993', ministry: "Children's", joined: 'Jan 10, 2026', contact: '+63 913 7788', status: 'Inactive' },
]

export const mockEvents = [
  { id: 1, title: 'Youth Fellowship', date: 'Aug 10, 2026', time: '6:00 PM', location: 'Youth Center', ministry: 'Youth', status: 'Upcoming', attendees: 0, capacity: 50 },
  { id: 2, title: 'Bible Study', date: 'Aug 12, 2026', time: '10:00 AM', location: 'Main Hall', ministry: 'All', status: 'Upcoming', attendees: 12, capacity: 40 },
  { id: 3, title: 'Worship Night', date: 'Aug 14, 2026', time: '7:00 PM', location: 'Sanctuary', ministry: 'Worship', status: 'Upcoming', attendees: 8, capacity: 100 },
  { id: 4, title: 'Sunday Service', date: 'Aug 16, 2026', time: '9:00 AM', location: 'Main Hall', ministry: 'All', status: 'Upcoming', attendees: 0, capacity: 200 },
  { id: 5, title: 'Prayer Meeting', date: 'Aug 19, 2026', time: '6:30 PM', location: 'Prayer Room', ministry: 'Prayer', status: 'Upcoming', attendees: 4, capacity: 30 },
]

export const mockTransactions = [
  { id: 'TX-1042', date: 'Aug 10, 2026', description: 'Sunday Offering', category: 'Offerings', type: 'Income', amount: 8500 },
  { id: 'TX-1041', date: 'Aug 09, 2026', description: 'Electricity Bill', category: 'Utilities', type: 'Expense', amount: -3200 },
  { id: 'TX-1040', date: 'Aug 08, 2026', description: 'Youth Ministry Donation', category: 'Donations', type: 'Income', amount: 5000 },
  { id: 'TX-1039', date: 'Aug 07, 2026', description: 'Outreach Program Supplies', category: 'Outreach', type: 'Expense', amount: -4500 },
  { id: 'TX-1038', date: 'Aug 06, 2026', description: 'Worship Night Offering', category: 'Offerings', type: 'Income', amount: 6200 },
]

export const mockUsers = [
  { id: 1, name: 'Pastor David', username: 'pastor.david', role: 'admin', email: 'pastor@kkm-lsfi.org', lastLogin: 'Aug 10, 2026 09:15 AM', status: 'Active' },
  { id: 2, name: 'Maria Santos', username: 'maria.santos', role: 'secretary', email: 'maria@kkm-lsfi.org', lastLogin: 'Aug 10, 2026 08:30 AM', status: 'Active' },
  { id: 3, name: 'John Rivera', username: 'john.rivera', role: 'treasurer', email: 'john@kkm-lsfi.org', lastLogin: 'Aug 09, 2026 04:20 PM', status: 'Active' },
]

export const mockAnnouncements = [
  { id: 1, title: 'Youth Fellowship Night', date: 'Aug 14, 2026', time: '6:00 PM', author: 'Pastor David', content: 'Join us for an evening of worship, games, and fellowship! All youth are invited.', status: 'Published', tags: ['Event', 'Youth'] },
  { id: 2, title: 'Special Prayer Gathering', date: 'Aug 12, 2026', time: '7:00 PM', author: 'Daniel Tan', content: 'A special prayer gathering for our community. All are welcome to come and pray.', status: 'Published', tags: ['Important', 'Prayer'] },
  { id: 3, title: 'Worship Team Auditions', date: 'Aug 20, 2026', time: '3:00 PM', author: 'Mark Rivera', content: 'We are looking for new members for our worship team! All skill levels welcome.', status: 'Draft', tags: ['Event', 'Worship'] },
]

export const mockMinistries = [
  { id: 1, name: 'Worship Ministry', leader: 'Pastor David', icon: '🎵', members: 24, leaders: 3, events: 6 },
  { id: 2, name: 'Youth Ministry', leader: 'Bro. Mark Rivera', icon: '👥', members: 32, leaders: 4, events: 8 },
  { id: 3, name: "Children's Ministry", leader: 'Sis. Chloe Garcia', icon: '👶', members: 18, leaders: 2, events: 4 },
  { id: 4, name: 'Media Ministry', leader: 'Bro. Paul Lim', icon: '📹', members: 12, leaders: 2, events: 3 },
]

export const mockAuditLogs = [
  { timestamp: 'Aug 10, 2026 09:15 AM', user: 'Pastor David', action: 'Create', module: 'Users', record: 'User #12', details: 'Added new user: Sarah Villanueva (Secretary)' },
  { timestamp: 'Aug 10, 2026 08:45 AM', user: 'Maria Santos', action: 'Update', module: 'Members', record: 'KKM-1024', details: 'Updated contact info for John Dela Cruz' },
  { timestamp: 'Aug 10, 2026 08:30 AM', user: 'Maria Santos', action: 'Login', module: 'System', record: '—', details: 'User logged in from 192.168.1.100' },
  { timestamp: 'Aug 09, 2026 04:30 PM', user: 'John Rivera', action: 'Finance', module: 'Finance', record: '#TX-1042', details: 'Recorded offering: ₱8,500 (Sunday Service)' },
]

// Add this to your mockData.js file
export const mockAttendance = [
  { memberId: 'KKM-1024', eventId: 1, date: '2026-08-10', status: 'Present' },
  { memberId: 'KKM-1024', eventId: 2, date: '2026-08-12', status: 'Present' },
  { memberId: 'KKM-0987', eventId: 1, date: '2026-08-10', status: 'Present' },
  { memberId: 'KKM-0987', eventId: 3, date: '2026-08-14', status: 'Present' },
  { memberId: 'KKM-1123', eventId: 1, date: '2026-08-10', status: 'Absent' },
  { memberId: 'KKM-1056', eventId: 1, date: '2026-08-10', status: 'Present' },
  { memberId: 'KKM-1189', eventId: 1, date: '2026-08-10', status: 'Present' },
  { memberId: 'KKM-1189', eventId: 4, date: '2026-08-16', status: 'Present' },
]