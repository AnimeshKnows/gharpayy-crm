const supabase = require("../supabaseClient")

// Runs every hour, flags leads inactive for 24h+
const start = () => {
  console.log("Reminder job started — checking every hour")

  setInterval(async () => {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    const { data: overdueLeads } = await supabase
      .from("leads")
      .select("id, name, assigned_agent_name, status, last_activity")
      .lt("last_activity", cutoff)
      .not("status", "in", '("Booked","Lost")')

    if (overdueLeads && overdueLeads.length > 0) {
      console.log(`[Reminder] ${overdueLeads.length} leads need follow-up:`)
      overdueLeads.forEach(l => {
        const hours = Math.floor((Date.now() - new Date(l.last_activity).getTime()) / (1000 * 60 * 60))
        console.log(`  - ${l.name} (${l.status}) — inactive ${hours}h — Agent: ${l.assigned_agent_name}`)
      })
    } else {
      console.log("[Reminder] All leads are up to date.")
    }
  }, 60 * 60 * 1000) // every 1 hour
}

module.exports = { start }
