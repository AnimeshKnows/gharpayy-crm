const express = require("express")
const router = express.Router()
const supabase = require("../supabaseClient")

// GET all visits
router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("visits")
    .select("*, leads(name, phone, assigned_agent_name)")
    .order("visit_date", { ascending: true })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// POST schedule a visit
router.post("/", async (req, res) => {
  const { lead_id, property, visit_date, visit_time } = req.body
  if (!lead_id || !property || !visit_date || !visit_time) {
    return res.status(400).json({ error: "All fields required" })
  }

  const { data, error } = await supabase
    .from("visits")
    .insert({ lead_id, property, visit_date, visit_time, outcome: "Pending" })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  // Update lead stage and last activity
  await supabase
    .from("leads")
    .update({ status: "Visit Scheduled", last_activity: new Date().toISOString() })
    .eq("id", lead_id)

  res.status(201).json(data)
})

// PATCH update visit outcome
router.patch("/:id/outcome", async (req, res) => {
  const { outcome } = req.body
  const { data, error } = await supabase
    .from("visits")
    .update({ outcome })
    .eq("id", req.params.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  // If confirmed, update lead stage
  if (outcome === "Confirmed") {
    await supabase
      .from("leads")
      .update({ status: "Visit Completed", last_activity: new Date().toISOString() })
      .eq("id", data.lead_id)
  }

  res.json(data)
})

module.exports = router
