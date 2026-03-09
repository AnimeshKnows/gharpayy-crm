import { TrendingUp, Users, Calendar, CheckCircle, AlertCircle, ArrowRight, Trophy } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, FunnelChart, Funnel, LabelList, Cell } from "recharts"
import { STAGE_COLORS, SOURCE_COLORS, PIPELINE_STAGES } from "../data/mockData"
import { useTheme } from "../context/ThemeContext"

const CustomTooltip = ({ active, payload, label, dark }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`px-3 py-2 rounded-lg text-xs shadow-xl border ${dark ? "bg-[#1a1a2e] border-white/10 text-white" : "bg-white border-gray-200 text-gray-800"}`}>
        {label && <p className="font-semibold mb-1">{label}</p>}
        {payload.map((p, i) => <p key={i} style={{ color: p.color || p.fill }}>{p.name || "Count"}: <span className="font-bold">{p.value}</span></p>)}
      </div>
    )
  }
  return null
}

export default function Dashboard({ leads, onOpenLead, setPage }) {
  const { dark } = useTheme()
  const total = leads.length
  const booked = leads.filter(l => l.status === "Booked").length
  const visitsScheduled = leads.filter(l => l.status === "Visit Scheduled" || l.status === "Visit Completed").length
  const newToday = leads.filter(l => (Date.now() - new Date(l.created_at || l.timestamp).getTime()) / (1000 * 60 * 60) < 24).length
  const overdue = leads.filter(l => {
    const h = (Date.now() - new Date(l.last_activity || l.lastActivity).getTime()) / (1000 * 60 * 60)
    return h > 24 && l.status !== "Booked" && l.status !== "Lost"
  })
  const conversionRate = total > 0 ? Math.round((booked / total) * 100) : 0

  // Pipeline funnel data
  const funnelData = PIPELINE_STAGES.filter(s => s !== "Lost").map(stage => ({
    name: stage, value: leads.filter(l => l.status === stage).length, fill: STAGE_COLORS[stage]
  }))

  // Source bar chart data
  const sourceData = Object.entries(
    leads.reduce((acc, l) => { acc[l.source] = (acc[l.source] || 0) + 1; return acc }, {})
  ).map(([name, count]) => ({ name, count, fill: SOURCE_COLORS[name] || "#6366f1" }))

  // Weekly trend data
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const label = d.toLocaleDateString("en-IN", { weekday: "short" })
    const count = leads.filter(l => {
      const ld = new Date(l.created_at || l.timestamp)
      return ld.toDateString() === d.toDateString()
    }).length
    return { day: label, leads: count }
  })

  // Agent leaderboard
  const agentStats = leads.reduce((acc, l) => {
    const name = l.assigned_agent_name || l.assignedAgent || "Unassigned"
    if (!acc[name]) acc[name] = { name, total: 0, booked: 0, visited: 0, active: 0 }
    acc[name].total++
    if (l.status === "Booked") acc[name].booked++
    if (l.status === "Visit Completed" || l.status === "Visit Scheduled") acc[name].visited++
    if (l.status !== "Lost" && l.status !== "Booked") acc[name].active++
    return acc
  }, {})
  const leaderboard = Object.values(agentStats).map(a => ({ ...a, score: a.booked * 3 + a.visited * 2 + a.active })).sort((a, b) => b.score - a.score)
  const medalColors = ["#F59E0B", "#9CA3AF", "#B45309"]

  const recentLeads = [...leads].sort((a, b) => new Date(b.created_at || b.timestamp) - new Date(a.created_at || a.timestamp)).slice(0, 5)

  const card = dark ? "bg-white/[0.03] border-white/[0.06] hover:border-white/10" : "bg-white border-gray-200 hover:border-gray-300"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const muted = dark ? "text-white/20" : "text-gray-300"
  const axisColor = dark ? "#ffffff30" : "#94a3b8"
  const gridColor = dark ? "#ffffff08" : "#f1f5f9"

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className={`text-2xl font-bold ${dark ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Syne', sans-serif" }}>Overview</h1>
        <p className={`text-sm mt-1 ${subtext}`}>Gharpayy Lead Management · {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Leads", value: total, icon: Users, color: "violet", sub: `+${newToday} today` },
          { label: "Visits Scheduled", value: visitsScheduled, icon: Calendar, color: "blue", sub: "active" },
          { label: "Bookings Confirmed", value: booked, icon: CheckCircle, color: "emerald", sub: `${conversionRate}% conversion` },
          { label: "Needs Follow-up", value: overdue.length, icon: AlertCircle, color: "amber", sub: "inactive 24h+" },
        ].map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className={`p-5 rounded-xl border transition-all ${card}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-medium tracking-wide uppercase ${subtext}`}>{label}</p>
                <p className={`text-3xl font-bold mt-2 ${dark ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Syne', sans-serif" }}>{value}</p>
                <p className={`text-xs mt-1 text-${color}-400`}>{sub}</p>
              </div>
              <div className={`p-2 rounded-lg bg-${color}-500/10`}><Icon size={18} className={`text-${color}-400`} /></div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-3 gap-6">
        {/* Conversion Funnel */}
        <div className={`col-span-2 p-5 rounded-xl border ${card}`}>
          <h2 className={`text-sm font-semibold mb-4 ${dark ? "text-white/80" : "text-gray-700"}`}>Conversion Funnel</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={funnelData} layout="vertical" margin={{ left: 10, right: 30 }}>
              <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} width={130} />
              <CartesianGrid horizontal={false} stroke={gridColor} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                {funnelData.map((entry, i) => <Cell key={i} fill={entry.fill} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lead Sources */}
        <div className={`p-5 rounded-xl border ${card}`}>
          <h2 className={`text-sm font-semibold mb-4 ${dark ? "text-white/80" : "text-gray-700"}`}>Lead Sources</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sourceData} margin={{ left: -20, right: 10 }}>
              <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <CartesianGrid vertical={false} stroke={gridColor} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={28}>
                {sourceData.map((entry, i) => <Cell key={i} fill={entry.fill} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-3 gap-6">
        {/* Weekly Trend */}
        <div className={`col-span-2 p-5 rounded-xl border ${card}`}>
          <h2 className={`text-sm font-semibold mb-4 ${dark ? "text-white/80" : "text-gray-700"}`}>Weekly Lead Trend</h2>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={weekData} margin={{ left: -20, right: 10 }}>
              <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <CartesianGrid stroke={gridColor} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Line type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 4 }} activeDot={{ r: 6 }} name="Leads" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Agent Leaderboard */}
        <div className={`p-5 rounded-xl border ${card}`}>
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={14} className="text-amber-400" />
            <h2 className={`text-sm font-semibold ${dark ? "text-white/80" : "text-gray-700"}`}>Agent Leaderboard</h2>
          </div>
          <div className="space-y-3">
            {leaderboard.map((agent, i) => (
              <div key={agent.name} className={`flex items-center gap-3 p-2.5 rounded-lg ${i === 0 ? "bg-amber-500/5 border border-amber-500/10" : ""}`}>
                <div className="w-5 flex items-center justify-center flex-shrink-0">
                  {i < 3 ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={medalColors[i]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
                    </svg>
                  ) : (
                    <span className={`text-xs font-medium ${subtext}`}>{i + 1}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${dark ? "text-white/80" : "text-gray-700"}`}>{agent.name}</p>
                  <p className={`text-[10px] ${subtext}`}>{agent.total} leads · {agent.booked} booked</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-violet-400" style={{ fontFamily: "'Syne', sans-serif" }}>{agent.score}</p>
                  <p className={`text-[10px] ${muted}`}>pts</p>
                </div>
              </div>
            ))}
            {leaderboard.length === 0 && <p className={`text-xs ${muted}`}>No data yet</p>}
          </div>
          <div className={`mt-4 pt-3 border-t ${dark ? "border-white/5" : "border-gray-100"}`}>
            <p className={`text-[10px] ${muted}`}>Booked=3pts · Visited=2pts · Active=1pt</p>
          </div>
        </div>
      </div>

      {/* Recent + Overdue */}
      <div className="grid grid-cols-2 gap-6">
        <div className={`p-5 rounded-xl border ${card}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-sm font-semibold ${dark ? "text-white/80" : "text-gray-700"}`}>Recent Leads</h2>
            <button onClick={() => setPage("pipeline")} className="text-xs text-violet-400 flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight size={12} /></button>
          </div>
          <div className="space-y-2">
            {recentLeads.map(lead => (
              <button key={lead.id} onClick={() => onOpenLead(lead)} className={`w-full flex items-center justify-between p-2 rounded-lg transition-all text-left ${dark ? "hover:bg-white/5" : "hover:bg-gray-50"}`}>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-violet-500/20 flex items-center justify-center text-xs text-violet-400 font-bold">{lead.name[0]}</div>
                  <div>
                    <p className={`text-sm font-medium ${dark ? "text-white/80" : "text-gray-700"}`}>{lead.name}</p>
                    <p className={`text-xs ${subtext}`}>{lead.source}</p>
                  </div>
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: (STAGE_COLORS[lead.status] || "#6366f1") + "20", color: STAGE_COLORS[lead.status] || "#6366f1" }}>
                  {lead.status}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className={`p-5 rounded-xl border ${overdue.length > 0 ? "bg-amber-500/5 border-amber-500/20" : card}`}>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle size={14} className="text-amber-400" />
            <h2 className="text-sm font-semibold text-amber-400">Follow-up Required</h2>
          </div>
          {overdue.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <CheckCircle size={24} className="text-emerald-400 mb-2" />
              <p className={`text-xs ${subtext}`}>All leads are up to date!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {overdue.map(lead => {
                const hours = Math.floor((Date.now() - new Date(lead.last_activity || lead.lastActivity).getTime()) / (1000 * 60 * 60))
                return (
                  <button key={lead.id} onClick={() => onOpenLead(lead)} className={`w-full flex items-center justify-between p-2 rounded-lg transition-all text-left ${dark ? "hover:bg-white/5" : "hover:bg-amber-50"}`}>
                    <div>
                      <p className={`text-sm font-medium ${dark ? "text-white/80" : "text-gray-700"}`}>{lead.name}</p>
                      <p className={`text-xs ${subtext}`}>{lead.assigned_agent_name || lead.assignedAgent}</p>
                    </div>
                    <p className="text-xs text-amber-400">{hours}h ago</p>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
