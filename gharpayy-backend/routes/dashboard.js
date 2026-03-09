const express = require("express")
const router = express.Router()
const supabase = require("../supabaseClient")

router.get("/", async (req, res) => {
  const { data: leads } = await supabase.from("leads").select("status, source, created_at, last_activity, assigned_agent_name")
  const { data: visits } = await supabase.from("visits").select("outcome")

  if (!leads) return res.status(500).json({ error: "Failed to fetch data" })

  const total = leads.length
  const booked = leads.filter(l => l.status === "Booked").length
  const visitsScheduled = leads.filter(l => l.status === "Visit Scheduled" || l.status === "Visit Completed").length
  const visitsConfirmed = (visits || []).filter(v => v.outcome === "Confirmed").length

  const now = Date.now()
  const overdue = leads.filter(l => {
    const h = (now - new Date(l.last_activity).getTime()) / (1000 * 60 * 60)
    return h > 24 && l.status !== "Booked" && l.status !== "Lost"
  }).length

  const newToday = leads.filter(l => {
    const h = (now - new Date(l.created_at).getTime()) / (1000 * 60 * 60)
    return h < 24
  }).length

  const stageCounts = leads.reduce((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1
    return acc
  }, {})

  const sourceCounts = leads.reduce((acc, l) => {
    acc[l.source] = (acc[l.source] || 0) + 1
    return acc
  }, {})

  const agentCounts = leads.reduce((acc, l) => {
    if (l.assigned_agent_name) acc[l.assigned_agent_name] = (acc[l.assigned_agent_name] || 0) + 1
    return acc
  }, {})

  res.json({
    total,
    booked,
    visitsScheduled,
    visitsConfirmed,
    overdue,
    newToday,
    conversionRate: total > 0 ? Math.round((booked / total) * 100) : 0,
    stageCounts,
    sourceCounts,
    agentCounts,
  })
})

module.exports = router
