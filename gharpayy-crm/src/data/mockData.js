export const mockAgents = [
  { id: 1, name: "Priya Sharma", email: "priya@gharpayy.com", leads: 4 },
  { id: 2, name: "Rahul Verma", email: "rahul@gharpayy.com", leads: 3 },
  { id: 3, name: "Ananya Singh", email: "ananya@gharpayy.com", leads: 5 },
]

export const mockLeads = [
  { id: 1, name: "Arjun Mehta", phone: "9876543210", email: "arjun@gmail.com", source: "WhatsApp", status: "New Lead", assignedAgent: "Priya Sharma", assignedAgentId: 1, budget: "₹8,000–₹12,000", location: "Koramangala", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), notes: [], visits: [] },
  { id: 2, name: "Sneha Nair", phone: "9123456780", email: "sneha@gmail.com", source: "Website Form", status: "Contacted", assignedAgent: "Rahul Verma", assignedAgentId: 2, budget: "₹10,000–₹15,000", location: "HSR Layout", timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), notes: [], visits: [] },
  { id: 3, name: "Vikram Iyer", phone: "9988776655", email: "vikram@gmail.com", source: "Social Media", status: "Requirement Collected", assignedAgent: "Ananya Singh", assignedAgentId: 3, budget: "₹6,000–₹9,000", location: "Indiranagar", timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(), notes: [], visits: [] },
  { id: 4, name: "Kavya Reddy", phone: "9871234560", email: "kavya@gmail.com", source: "Phone Call", status: "Property Suggested", assignedAgent: "Priya Sharma", assignedAgentId: 1, budget: "₹12,000–₹18,000", location: "Whitefield", timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), notes: [], visits: [] },
  { id: 5, name: "Rohan Gupta", phone: "9765432100", email: "rohan@gmail.com", source: "Lead Form", status: "Visit Scheduled", assignedAgent: "Rahul Verma", assignedAgentId: 2, budget: "₹7,000–₹10,000", location: "Marathahalli", timestamp: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), notes: [], visits: [{ property: "PG Sunrise Koramangala", date: "2026-03-10", time: "11:00 AM", outcome: "Pending" }] },
  { id: 6, name: "Meera Pillai", phone: "9654321098", email: "meera@gmail.com", source: "WhatsApp", status: "Booked", assignedAgent: "Ananya Singh", assignedAgentId: 3, budget: "₹9,000–₹13,000", location: "BTM Layout", timestamp: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), notes: [], visits: [{ property: "PG Comfort BTM", date: "2026-03-07", time: "3:00 PM", outcome: "Confirmed" }] },
  { id: 7, name: "Deepak Joshi", phone: "9543210987", email: "deepak@gmail.com", source: "Website Form", status: "Lost", assignedAgent: "Priya Sharma", assignedAgentId: 1, budget: "₹5,000–₹7,000", location: "Electronic City", timestamp: new Date(Date.now() - 144 * 60 * 60 * 1000).toISOString(), lastActivity: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), notes: [], visits: [] },
]

export const PIPELINE_STAGES = ["New Lead","Contacted","Requirement Collected","Property Suggested","Visit Scheduled","Visit Completed","Booked","Lost"]

export const STAGE_COLORS = {
  "New Lead": "#6366f1", "Contacted": "#8b5cf6", "Requirement Collected": "#a855f7",
  "Property Suggested": "#f59e0b", "Visit Scheduled": "#3b82f6", "Visit Completed": "#06b6d4",
  "Booked": "#10b981", "Lost": "#ef4444",
}

export const LEAD_SCORES = {
  "New Lead": 15, "Contacted": 35, "Requirement Collected": 50,
  "Property Suggested": 65, "Visit Scheduled": 85, "Visit Completed": 90,
  "Booked": 100, "Lost": 10,
}

export const SOURCE_COLORS = {
  "WhatsApp": "#25D366", "Website Form": "#6366f1", "Social Media": "#f59e0b",
  "Phone Call": "#3b82f6", "Lead Form": "#ec4899",
}
