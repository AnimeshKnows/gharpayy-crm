const express = require("express")
const router = express.Router()
const supabase = require("../supabaseClient")

// Round-robin assignment
async function assignAgent() {
  const { data: agents } = await supabase
    .from("agents")
    .select("*")
    .order("current_lead_count", { ascending: true })
  if (!agents || agents.length === 0) return null
  return agents[0]
}

// GET all leads
router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("leads")
    .select("*, visits(*), notes(*)")
    .order("created_at", { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET single lead
router.get("/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("leads")
    .select("*, visits(*), notes(*)")
    .eq("id", req.params.id)
    .single()
  if (error) return res.status(404).json({ error: "Lead not found" })
  res.json(data)
})

// POST create lead (auto-assign)
router.post("/", async (req, res) => {
  const {
    name, phone, email, source, location, budget, notes,
    pg_type, occupation, room_sharing, in_blr,
    moving_date, stay_duration, lead_score
  } = req.body

  if (!name || !phone || !source) {
    return res.status(400).json({ error: "Name, phone, and source are required" })
  }

  const agent = await assignAgent()

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      name, phone, email, source, location, budget,
      pg_type: pg_type || null,
      occupation: occupation || null,
      room_sharing: room_sharing || null,
      in_blr: in_blr || null,
      moving_date: moving_date || null,
      stay_duration: stay_duration || null,
      lead_score: lead_score ? parseInt(lead_score) : null,
      status: "New Lead",
      assigned_agent_id: agent?.id || null,
      assigned_agent_name: agent?.name || "Unassigned",
      last_activity: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  // Save initial note if provided
  if (notes) {
    await supabase.from("notes").insert({ lead_id: lead.id, text: notes })
  }

  // Increment agent lead count
  if (agent) {
    await supabase
      .from("agents")
      .update({ current_lead_count: agent.current_lead_count + 1 })
      .eq("id", agent.id)
  }

  res.status(201).json(lead)
})

// PATCH update lead stage
router.patch("/:id/stage", async (req, res) => {
  const { status } = req.body
  const { data, error } = await supabase
    .from("leads")
    .update({ status, last_activity: new Date().toISOString() })
    .eq("id", req.params.id)
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// PATCH reassign agent
router.patch("/:id/assign", async (req, res) => {
  const { agent_id } = req.body
  const { data: agent } = await supabase.from("agents").select("*").eq("id", agent_id).single()
  if (!agent) return res.status(404).json({ error: "Agent not found" })

  const { data, error } = await supabase
    .from("leads")
    .update({ assigned_agent_id: agent.id, assigned_agent_name: agent.name, last_activity: new Date().toISOString() })
    .eq("id", req.params.id)
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// POST add note to lead
router.post("/:id/notes", async (req, res) => {
  const { text } = req.body
  const { data, error } = await supabase
    .from("notes")
    .insert({ lead_id: req.params.id, text })
    .select()
    .single()

  await supabase.from("leads").update({ last_activity: new Date().toISOString() }).eq("id", req.params.id)

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

module.exports = router
