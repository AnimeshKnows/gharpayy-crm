const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

const handle = async (res) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }))
    throw new Error(err.error || "Request failed")
  }
  return res.json()
}

// LEADS
export const getLeads = () => fetch(`${BASE}/leads`).then(handle)
export const createLead = (data) => fetch(`${BASE}/leads`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(handle)
export const updateLeadStage = (id, status) => fetch(`${BASE}/leads/${id}/stage`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }).then(handle)
export const assignLeadAgent = (id, agent_id) => fetch(`${BASE}/leads/${id}/assign`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ agent_id }) }).then(handle)
export const addNote = (id, text) => fetch(`${BASE}/leads/${id}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) }).then(handle)

// VISITS
export const getVisits = () => fetch(`${BASE}/visits`).then(handle)
export const createVisit = (data) => fetch(`${BASE}/visits`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(handle)
export const updateVisitOutcome = (id, outcome) => fetch(`${BASE}/visits/${id}/outcome`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ outcome }) }).then(handle)

// AGENTS
export const getAgents = () => fetch(`${BASE}/agents`).then(handle)

// DASHBOARD
export const getDashboard = () => fetch(`${BASE}/dashboard`).then(handle)
