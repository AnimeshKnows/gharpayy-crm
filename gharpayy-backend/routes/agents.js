const express = require("express")
const router = express.Router()
const supabase = require("../supabaseClient")

// GET all agents
router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .order("name")
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// POST create agent
router.post("/", async (req, res) => {
  const { name, email } = req.body
  const { data, error } = await supabase
    .from("agents")
    .insert({ name, email, current_lead_count: 0 })
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

module.exports = router
