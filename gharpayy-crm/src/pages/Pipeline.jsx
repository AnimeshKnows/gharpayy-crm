import { useState } from "react"
import { Clock, AlertCircle, Search } from "lucide-react"
import { PIPELINE_STAGES, STAGE_COLORS, SOURCE_COLORS, LEAD_SCORES } from "../data/mockData"
import { useTheme } from "../context/ThemeContext"

export default function Pipeline({ leads, onStageChange, onOpenLead }) {
  const { dark } = useTheme()
  const [dragging, setDragging] = useState(null)
  const [filter, setFilter] = useState("All")
  const [search, setSearch] = useState("")

  const sources = ["All", "WhatsApp", "Website Form", "Social Media", "Phone Call", "Lead Form"]

  const filteredLeads = leads.filter(l => {
    const matchSource = filter === "All" || l.source === filter
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.phone?.includes(search)
    return matchSource && matchSearch
  })

  const isOverdue = (lead) => {
    const h = (Date.now() - new Date(lead.last_activity || lead.lastActivity).getTime()) / (1000 * 60 * 60)
    return h > 24 && lead.status !== "Booked" && lead.status !== "Lost"
  }

  const timeAgo = (iso) => {
    const h = (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60)
    if (h < 1) return `${Math.floor(h * 60)}m ago`
    if (h < 24) return `${Math.floor(h)}h ago`
    return `${Math.floor(h / 24)}d ago`
  }

  const headerBg = dark ? "border-white/5 bg-[#0a0a0f]" : "border-gray-200 bg-gray-50"
  const colBg = dark ? "bg-white/[0.02] border-white/[0.05]" : "bg-white border-gray-200"
  const colHeader = dark ? "border-white/5" : "border-gray-100"
  const cardBg = dark ? "bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.07] hover:border-white/10" : "bg-gray-50 border-gray-200 hover:bg-white hover:border-gray-300"
  const searchBg = dark ? "bg-white/5 border-white/10 text-white placeholder-white/20" : "bg-white border-gray-200 text-gray-700 placeholder-gray-400"
  const filterActive = dark ? "bg-violet-600 text-white" : "bg-violet-600 text-white"
  const filterInactive = dark ? "bg-white/5 text-white/40 hover:text-white/70" : "bg-white text-gray-500 hover:text-gray-700 border border-gray-200"
  const subtext = dark ? "text-white/30" : "text-gray-400"
  const nameText = dark ? "text-white/90" : "text-gray-800"
  const countText = dark ? "text-white/30 bg-white/5" : "text-gray-400 bg-gray-100"

  const getScoreColor = (score) => {
    if (score >= 85) return "text-emerald-400"
    if (score >= 50) return "text-amber-400"
    return "text-white/30"
  }

  return (
    <div className="flex flex-col h-full">
      <div className={`px-8 py-5 border-b ${headerBg} flex items-center justify-between gap-4`}>
        <div>
          <h1 className={`text-2xl font-bold ${dark ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Syne', sans-serif" }}>Pipeline</h1>
          <p className={`text-sm mt-0.5 ${subtext}`}>{filteredLeads.length} leads · drag to move stages</p>
        </div>
        <div className="flex items-center gap-3 flex-1 max-w-xl justify-end">
          <div className="relative">
            <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${subtext}`} />
            <input
              className={`pl-8 pr-4 py-2 rounded-lg text-xs border focus:outline-none focus:border-violet-500/50 transition-all w-48 ${searchBg}`}
              placeholder="Search by name or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {sources.map(s => (
              <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === s ? filterActive : filterInactive}`}>
                {s === "All" ? "All" : s === "Website Form" ? "Web" : s === "Social Media" ? "Social" : s === "Lead Form" ? "Form" : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4 h-full min-w-max">
          {PIPELINE_STAGES.map(stage => {
            const stageLeads = filteredLeads.filter(l => l.status === stage)
            const color = STAGE_COLORS[stage]
            return (
              <div key={stage} className={`w-64 flex flex-col rounded-xl border ${colBg}`}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); if (dragging !== null) { onStageChange(dragging, stage); setDragging(null) } }}>
                <div className={`px-4 py-3 border-b ${colHeader}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                      <p className={`text-xs font-semibold ${dark ? "text-white/70" : "text-gray-600"}`}>{stage}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${countText}`}>{stageLeads.length}</span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {stageLeads.map(lead => {
                    const score = LEAD_SCORES[lead.status] || 0
                    return (
                      <div key={lead.id} draggable onDragStart={() => setDragging(lead.id)} onClick={() => onOpenLead(lead)}
                        className={`p-3 rounded-lg border cursor-grab active:cursor-grabbing transition-all group ${isOverdue(lead) ? "border-amber-500/30" : cardBg}`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center text-[10px] text-violet-400 font-bold flex-shrink-0">{lead.name[0]}</div>
                            <p className={`text-sm font-medium truncate ${nameText}`}>{lead.name}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {isOverdue(lead) && <AlertCircle size={12} className="text-amber-400 flex-shrink-0" />}
                            <span className={`text-[10px] font-bold ${getScoreColor(score)}`}>{score}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 mb-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: SOURCE_COLORS[lead.source] || "#6366f1" }} />
                          <p className={`text-[10px] ${subtext}`}>{lead.source}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className={`text-[10px] ${subtext}`}>{lead.phone}</p>
                          <div className={`flex items-center gap-1 ${subtext}`}>
                            <Clock size={10} />
                            <p className="text-[10px]">{timeAgo(lead.last_activity || lead.lastActivity)}</p>
                          </div>
                        </div>
                        <p className={`text-[10px] mt-1 ${subtext} truncate`}>{lead.assigned_agent_name || lead.assignedAgent}</p>
                      </div>
                    )
                  })}
                  {stageLeads.length === 0 && (
                    <div className={`flex items-center justify-center h-20 border border-dashed rounded-lg ${dark ? "border-white/[0.06]" : "border-gray-200"}`}>
                      <p className={`text-[10px] ${subtext}`}>Drop here</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
