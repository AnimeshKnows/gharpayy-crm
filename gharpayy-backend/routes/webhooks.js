const express = require("express")
const router = express.Router()
const supabase = require("../supabaseClient")

// Round-robin agent assignment (same as leads.js)
async function assignAgent() {
  const { data: agents } = await supabase
    .from("agents")
    .select("*")
    .order("current_lead_count", { ascending: true })
  if (!agents || agents.length === 0) return null
  return agents[0]
}

async function createLeadFromWebhook(payload) {
  const agent = await assignAgent()

  const { _notes, ...leadData } = payload

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      ...leadData,
      status: leadData.status || "New Lead",
      assigned_agent_id: agent?.id || null,
      assigned_agent_name: agent?.name || "Unassigned",
      last_activity: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  if (agent) {
    await supabase
      .from("agents")
      .update({ current_lead_count: agent.current_lead_count + 1 })
      .eq("id", agent.id)
  }

  if (_notes) {
    await supabase.from("notes").insert({ lead_id: lead.id, text: _notes })
  }

  return lead
}
// ─────────────────────────────────────────────
// TALLY WEBHOOK
// Tally sends: { data: { fields: [...] } }
// ─────────────────────────────────────────────
router.post("/tally", async (req, res) => {
  try {
    const fields = req.body?.data?.fields || []

    const get = (label) => {
      const f = fields.find(f => f.label?.toLowerCase().includes(label.toLowerCase()))
      if (!f) return null
      if (Array.isArray(f.value)) return f.value.join(", ")
      return f.value || null
    }

    const name = get("name") || get("cx name") || "Unknown"
    const phone = get("contact") || get("phone") || get("mobile") || ""
    const email = get("email") || ""

    const pgTypeRaw = get("looking for") || get("you're looking for") || ""
    const pg_type = pgTypeRaw.includes("GIRLS") ? "Girls PG"
      : pgTypeRaw.includes("BOYS") ? "Boys PG"
      : pgTypeRaw.includes("COED") || pgTypeRaw.includes("COLIVING") ? "Coliving"
      : null

    const occupationRaw = get("are you a") || get("student") || ""
    const occupation = occupationRaw.toLowerCase().includes("student") ? "Student"
      : occupationRaw.toLowerCase().includes("working") ? "Working"
      : occupationRaw.toLowerCase().includes("intern") ? "Intern"
      : null

    const roomRaw = get("comfortable to stay") || get("sharing") || ""
    const room_sharing = roomRaw.includes("2") ? "2 Sharing"
      : roomRaw.includes("3") ? "3 Sharing"
      : roomRaw.toLowerCase().includes("private") ? "Private"
      : null

    const in_blr_raw = get("in blr") || get("location") || ""
    const in_blr = in_blr_raw.toLowerCase().includes("not") ? "No - Not in BLR"
      : in_blr_raw.toLowerCase().includes("blr") || in_blr_raw.toLowerCase().includes("yes") ? "Yes - In BLR"
      : null

    const budget = get("rental budget") || get("budget") || null
    const location = get("where you want accommodation") || get("location") || ""
    const moving_date = get("date") || get("shifting date") || null
    const stay_duration = get("stay duration") || null
    const notes = get("special expectations") || get("notes") || null

    const lead = await createLeadFromWebhook({
      name,
      phone: String(phone),
      email,
      source: "Tally Form",
      pg_type,
      occupation,
      room_sharing,
      in_blr,
      budget,
      location,
      moving_date: moving_date || null,
      stay_duration,
      _notes: notes,
    })

    console.log(`[Tally Webhook] Lead created: ${lead.name} (${lead.phone})`)
    res.status(200).json({ success: true, lead_id: lead.id, message: `Lead created for ${lead.name}` })
  } catch (err) {
    console.error("[Tally Webhook Error]", err.message)
    res.status(500).json({ success: false, error: err.message })
  }
})

// ─────────────────────────────────────────────
// GOOGLE FORMS WEBHOOK
// Triggered via Google Apps Script on form submit
// Script sends a POST with the form response fields
// ─────────────────────────────────────────────
router.post("/googleforms", async (req, res) => {
  try {
    const body = req.body

    // Google Apps Script sends flat key-value pairs
    const name = body["Name"] || body["name"] || "Unknown"
    const phone = body["Mobile number"] || body["Phone"] || body["mobile"] || ""
    const email = body["Email"] || body["email"] || ""

    const pgTypeRaw = body["Gender?"] || body["PG Type"] || ""
    const pg_type = pgTypeRaw.toLowerCase().includes("girl") ? "Girls PG"
      : pgTypeRaw.toLowerCase().includes("boy") ? "Boys PG"
      : pgTypeRaw.toLowerCase().includes("coliv") ? "Coliving"
      : null

    const occupationRaw = body["Student/Working?"] || body["Occupation"] || ""
    const occupation = occupationRaw.toLowerCase().includes("student") ? "Student"
      : occupationRaw.toLowerCase().includes("working") ? "Working"
      : occupationRaw.toLowerCase().includes("intern") ? "Intern"
      : null

    const in_blr_raw = body["BLR/Not In BLR?"] || ""
    const in_blr = in_blr_raw.toLowerCase().includes("not") ? "No - Not in BLR"
      : in_blr_raw.toLowerCase().includes("yes") || in_blr_raw.toLowerCase().includes("blr") ? "Yes - In BLR"
      : null

    const location = body["Location?"] || body["location"] || ""
    const budget = body["Budget"] || null
    const moving_date = body["Movin Date?"] || body["Moving Date"] || null
    const lead_score_raw = body["Lead score?"] || null
    const lead_score = lead_score_raw ? parseInt(lead_score_raw) : null

    const lead = await createLeadFromWebhook({
      name,
      phone: String(phone),
      email,
      source: "Google Form",
      pg_type,
      occupation,
      in_blr,
      location,
      budget,
      moving_date: moving_date || null,
      lead_score,
    })

    console.log(`[Google Forms Webhook] Lead created: ${lead.name} (${lead.phone})`)
    res.status(200).json({ success: true, lead_id: lead.id, message: `Lead created for ${lead.name}` })
  } catch (err) {
    console.error("[Google Forms Webhook Error]", err.message)
    res.status(500).json({ success: false, error: err.message })
  }
})

// ─────────────────────────────────────────────
// CALENDLY WEBHOOK
// Calendly sends: { event: "invitee.created", payload: {...} }
// ─────────────────────────────────────────────
router.post("/calendly", async (req, res) => {
  try {
    const event = req.body?.event
    const payload = req.body?.payload

    // Only handle new bookings
    if (event !== "invitee.created") {
      return res.status(200).json({ success: true, message: "Event ignored" })
    }

    const name = payload?.name || "Unknown"
    const email = payload?.email || ""
    const phone = payload?.questions_and_answers?.find(q =>
      q.question?.toLowerCase().includes("phone") || q.question?.toLowerCase().includes("mobile")
    )?.answer || ""

    const location_answer = payload?.questions_and_answers?.find(q =>
      q.question?.toLowerCase().includes("location") || q.question?.toLowerCase().includes("area")
    )?.answer || ""

    const pg_type_answer = payload?.questions_and_answers?.find(q =>
      q.question?.toLowerCase().includes("looking for") || q.question?.toLowerCase().includes("pg type")
    )?.answer || ""

    const pg_type = pg_type_answer.toLowerCase().includes("girl") ? "Girls PG"
      : pg_type_answer.toLowerCase().includes("boy") ? "Boys PG"
      : pg_type_answer.toLowerCase().includes("coliv") ? "Coliving"
      : null

    const visit_date = payload?.scheduled_event?.start_time
      ? new Date(payload.scheduled_event.start_time).toISOString().split("T")[0]
      : null

    const visit_time = payload?.scheduled_event?.start_time
      ? new Date(payload.scheduled_event.start_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      : null

    // Create the lead
    const lead = await createLeadFromWebhook({
      name,
      phone: String(phone),
      email,
      source: "Calendly",
      pg_type,
      location: location_answer,
      status: "Visit Scheduled",
      _notes: `Visit booked via Calendly on ${visit_date} at ${visit_time}`,
    })

    // Also create the visit record
    if (visit_date) {
      await supabase.from("visits").insert({
        lead_id: lead.id,
        property: "Gharpayy PG Visit",
        visit_date,
        visit_time: visit_time || "TBD",
        outcome: "Pending",
      })
    }

    console.log(`[Calendly Webhook] Lead + visit created: ${lead.name}`)
    res.status(200).json({ success: true, lead_id: lead.id, message: `Lead + visit created for ${lead.name}` })
  } catch (err) {
    console.error("[Calendly Webhook Error]", err.message)
    res.status(500).json({ success: false, error: err.message })
  }
})

// ─────────────────────────────────────────────
// SIMULATE ENDPOINT (for demo/testing)
// Frontend calls this to create a fake lead from any source
// ─────────────────────────────────────────────
router.post("/simulate/:source", async (req, res) => {
  const { source } = req.params

  const names = ["Priya Nair", "Arjun Mehta", "Sneha Iyer", "Rohit Sharma", "Kavya Reddy", "Deepak Joshi", "Meera Pillai", "Vikram Singh"]
  const locations = ["Koramangala", "HSR Layout", "Indiranagar", "Whitefield", "BTM Layout", "Marathahalli", "Bellandur", "Mahadevpura"]
  const phones = () => "9" + Math.floor(Math.random() * 900000000 + 100000000)
  const pick = arr => arr[Math.floor(Math.random() * arr.length)]

  try {
    if (source === "tally") {
      const lead = await createLeadFromWebhook({
        name: pick(names),
        phone: phones(),
        email: `lead${Date.now()}@gmail.com`,
        source: "Tally Form",
        pg_type: pick(["Boys PG", "Girls PG", "Coliving"]),
        occupation: pick(["Student", "Working", "Intern"]),
        room_sharing: pick(["Private", "2 Sharing", "3 Sharing"]),
        in_blr: pick(["Yes - In BLR", "No - Not in BLR"]),
        budget: pick(["₹6,000–₹9,000", "₹9,000–₹12,000", "₹12,000–₹18,000"]),
        location: pick(locations),
        stay_duration: pick(["3 Months", "5 Months", "7 Months", "11 Months"]),
        lead_score: Math.floor(Math.random() * 10) + 1,
        _notes: "Submitted via Tally form — AC required, vegetarian food preferred",
      })
      return res.status(201).json({ success: true, lead_id: lead.id, name: lead.name, source: "Tally Form" })
    }

    if (source === "googleforms") {
      const lead = await createLeadFromWebhook({
        name: pick(names),
        phone: phones(),
        email: `lead${Date.now()}@gmail.com`,
        source: "Google Form",
        pg_type: pick(["Boys PG", "Girls PG", "Coliving"]),
        occupation: pick(["Student", "Working", "Intern"]),
        in_blr: pick(["Yes - In BLR", "No - Not in BLR"]),
        location: pick(locations),
        budget: pick(["₹6,000–₹9,000", "₹9,000–₹12,000", "₹12,000–₹18,000"]),
        moving_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        lead_score: Math.floor(Math.random() * 10) + 1,
      })
      return res.status(201).json({ success: true, lead_id: lead.id, name: lead.name, source: "Google Form" })
    }

    if (source === "calendly") {
      const visitDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      const lead = await createLeadFromWebhook({
        name: pick(names),
        phone: phones(),
        email: `lead${Date.now()}@gmail.com`,
        source: "Calendly",
        pg_type: pick(["Boys PG", "Girls PG", "Coliving"]),
        location: pick(locations),
        status: "Visit Scheduled",
        _notes: `Visit booked via Calendly on ${visitDate.toISOString().split("T")[0]} at 11:00 AM`,
      })

      await supabase.from("visits").insert({
        lead_id: lead.id,
        property: "Gharpayy PG Visit",
        visit_date: visitDate.toISOString().split("T")[0],
        visit_time: "11:00 AM",
        outcome: "Pending",
      })

      return res.status(201).json({ success: true, lead_id: lead.id, name: lead.name, source: "Calendly" })
    }

    res.status(400).json({ error: "Unknown source. Use: tally, googleforms, calendly" })
  } catch (err) {
    console.error("[Simulate Error]", err.message)
    res.status(500).json({ success: false, error: err.message })
  }
})

module.exports = router
