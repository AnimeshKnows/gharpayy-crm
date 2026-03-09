const express = require("express")
const cors = require("cors")
require("dotenv").config()

const leadsRouter = require("./routes/leads")
const agentsRouter = require("./routes/agents")
const visitsRouter = require("./routes/visits")
const dashboardRouter = require("./routes/dashboard")
const reminderJob = require("./jobs/reminderJob")

const app = express()

app.use(cors())
app.use(express.json())

app.use("/api/leads", leadsRouter)
app.use("/api/agents", agentsRouter)
app.use("/api/visits", visitsRouter)
app.use("/api/dashboard", dashboardRouter)

// Start reminder job
reminderJob.start()

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Gharpayy CRM backend running on port ${PORT}`)
})
