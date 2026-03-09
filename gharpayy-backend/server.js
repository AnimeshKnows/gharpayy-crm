const express = require("express")
const cors = require("cors")
require("dotenv").config()

const leadsRouter = require("./routes/leads")
const agentsRouter = require("./routes/agents")
const visitsRouter = require("./routes/visits")
const dashboardRouter = require("./routes/dashboard")
const webhooksRouter = require("./routes/webhooks")
const reminderJob = require("./jobs/reminderJob")

const app = express()

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://gharpayy-crm-rho.vercel.app",
    "https://gharpayy-bhm4z8kp8-animeshknows-projects.vercel.app"
  ],
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(express.json())

app.use("/api/leads", leadsRouter)
app.use("/api/agents", agentsRouter)
app.use("/api/visits", visitsRouter)
app.use("/api/dashboard", dashboardRouter)
app.use("/api/webhooks", webhooksRouter)

reminderJob.start()

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Gharpayy CRM backend running on port ${PORT}`)
})