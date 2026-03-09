import { useState, useEffect } from "react"
import { ThemeProvider, useTheme } from "./context/ThemeContext"
import Sidebar from "./components/Sidebar"
import Dashboard from "./pages/Dashboard"
import Pipeline from "./pages/Pipeline"
import LeadCapture from "./pages/LeadCapture"
import LeadProfile from "./pages/LeadProfile"
import Visits from "./pages/Visits"
import Agents from "./pages/Agents"
import Analytics from "./pages/Analytics"
import Integrations from "./pages/Integrations"
import { getLeads, getAgents, createLead, updateLeadStage, createVisit } from "./api/api"

function AppInner() {
  const { dark } = useTheme()
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [leads, setLeads] = useState([])
  const [agents, setAgents] = useState([])
  const [localAgents, setLocalAgents] = useState([])
  const [selectedLeadId, setSelectedLeadId] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchLeads = async () => {
    try { const data = await getLeads(); setLeads(data) }
    catch (e) { console.error("Failed to fetch leads:", e) }
  }

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await fetchLeads()
      try { const a = await getAgents(); setAgents(a); setLocalAgents(a) } catch (e) { console.error(e) }
      setLoading(false)
    }
    init()
  }, [])

  const handleAddLead = async (form) => {
    try { await createLead(form); await fetchLeads() } catch (e) { console.error(e) }
  }

  const handleStageChange = async (leadId, newStage) => {
    try { await updateLeadStage(leadId, newStage); await fetchLeads() } catch (e) { console.error(e) }
  }

  const handleScheduleVisit = async (leadId, visit) => {
    try {
      await createVisit({ lead_id: leadId, property: visit.property, visit_date: visit.date, visit_time: visit.time })
      await fetchLeads()
    } catch (e) { console.error(e) }
  }

  const openLead = (lead) => { setSelectedLeadId(lead.id); setCurrentPage("lead-profile") }
  const selectedLead = leads.find(l => l.id === selectedLeadId)

  const bg = dark ? "bg-[#0a0a0f]" : "bg-gray-50"
  const text = dark ? "text-white" : "text-gray-900"

  if (loading) return (
    <div className={`flex items-center justify-center h-screen ${bg}`} style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />
      <div className="text-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">G</div>
        <p className={`text-sm ${dark ? "text-white/30" : "text-gray-400"}`}>Loading Gharpayy CRM...</p>
      </div>
    </div>
  )

  const pages = {
    dashboard: <Dashboard leads={leads} onOpenLead={openLead} setPage={setCurrentPage} />,
    pipeline: <Pipeline leads={leads} onStageChange={handleStageChange} onOpenLead={openLead} />,
    "lead-capture": <LeadCapture onSubmit={handleAddLead} />,
    "lead-profile": <LeadProfile lead={selectedLead} onBack={() => setCurrentPage("pipeline")} onStageChange={handleStageChange} onScheduleVisit={handleScheduleVisit} agents={agents} onRefresh={fetchLeads} />,
    visits: <Visits leads={leads} onOpenLead={openLead} onRefresh={fetchLeads} />,
    agents: <Agents leads={leads} agents={localAgents} setAgents={setLocalAgents} />,
    analytics: <Analytics leads={leads} />,
    integrations: <Integrations onRefresh={fetchLeads} />,
  }

  return (
    <div className={`flex h-screen ${bg} ${text} overflow-hidden transition-colors duration-300`} style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />
      <Sidebar currentPage={currentPage} setPage={setCurrentPage} leads={leads} />
      <main className="flex-1 overflow-auto">{pages[currentPage] || pages["dashboard"]}</main>
    </div>
  )
}

export default function App() {
  return <ThemeProvider><AppInner /></ThemeProvider>
}
