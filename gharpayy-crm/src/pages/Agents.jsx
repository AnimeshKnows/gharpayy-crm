import { useState } from "react"
import { useTheme } from "../context/ThemeContext"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import { STAGE_COLORS } from "../data/mockData"
import { Users, Phone, Mail, TrendingUp, ChevronRight, ArrowLeft, Plus, ToggleLeft, ToggleRight, Trash2 } from "lucide-react"

const AVATAR_COLORS = ["from-violet-500 to-indigo-600", "from-pink-500 to-rose-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600", "from-blue-500 to-cyan-600"]

const CustomTooltip = ({ active, payload, label, dark }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`px-3 py-2 rounded-lg text-xs shadow-xl border ${dark ? "bg-[#1a1a2e] border-white/10 text-white" : "bg-white border-gray-200 text-gray-800"}`}>
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p, i) => <p key={i} style={{ color: p.fill }}>{p.name}: <span className="font-bold">{p.value}</span></p>)}
      </div>
    )
  }
  return null
}

export default function Agents({ leads, agents, setAgents }) {
  const { dark } = useTheme()
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [newAgent, setNewAgent] = useState({ name: "", email: "", phone: "" })
  const [showAddForm, setShowAddForm] = useState(false)

  const card = dark ? "bg-white/[0.03] border-white/[0.06]" : "bg-white border-gray-200"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const headingText = dark ? "text-white" : "text-gray-900"
  const mutedText = dark ? "text-white/60" : "text-gray-600"
  const inputClass = dark
    ? "w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 transition-all"
    : "w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-violet-400 transition-all"
  const rowHover = dark ? "hover:bg-white/[0.03]" : "hover:bg-gray-50"
  const divider = dark ? "border-white/5" : "border-gray-100"
  const axisColor = dark ? "#ffffff30" : "#94a3b8"
  const gridColor = dark ? "#ffffff08" : "#f1f5f9"

  const getAgentLeads = (agentName) => leads.filter(l => (l.assigned_agent_name || l.assignedAgent) === agentName)

  const getStats = (agentName) => {
    const al = getAgentLeads(agentName)
    const total = al.length
    const booked = al.filter(l => l.status === "Booked").length
    const active = al.filter(l => l.status !== "Lost" && l.status !== "Booked").length
    const lost = al.filter(l => l.status === "Lost").length
    const visited = al.filter(l => l.status === "Visit Scheduled" || l.status === "Visit Completed").length
    const conversion = total > 0 ? Math.round((booked / total) * 100) : 0
    const score = booked * 3 + visited * 2 + active
    return { total, booked, active, lost, visited, conversion, score }
  }

  const getStageDist = (agentName) => {
    const al = getAgentLeads(agentName)
    return Object.entries(
      al.reduce((acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc }, {})
    ).map(([stage, count]) => ({ stage: stage.replace(" ", "\n"), count, fill: STAGE_COLORS[stage] || "#6366f1" }))
  }

  const getWeeklyData = (agentName) => {
    const al = getAgentLeads(agentName)
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      const label = d.toLocaleDateString("en-IN", { weekday: "short" })
      const count = al.filter(l => new Date(l.created_at || l.timestamp).toDateString() === d.toDateString()).length
      return { day: label, leads: count }
    })
  }

  const handleAddAgent = () => {
    if (!newAgent.name.trim()) return
    const id = Date.now()
    setAgents(prev => [...prev, { id, ...newAgent, current_lead_count: 0, active: true }])
    setNewAgent({ name: "", email: "", phone: "" })
    setShowAddForm(false)
  }

  const toggleActive = (id) => setAgents(prev => prev.map(a => a.id === id ? { ...a, active: a.active === false ? true : false } : a))
  const deleteAgent = (id) => { if (selectedAgent?.id === id) setSelectedAgent(null); setAgents(prev => prev.filter(a => a.id !== id)) }

  if (selectedAgent) {
    const agent = agents.find(a => a.id === selectedAgent.id) || selectedAgent
    const stats = getStats(agent.name)
    const stageDist = getStageDist(agent.name)
    const weeklyData = getWeeklyData(agent.name)
    const agentLeads = getAgentLeads(agent.name)
    const colorIdx = agents.findIndex(a => a.id === agent.id) % AVATAR_COLORS.length

    return (
      <div className="p-8 max-w-4xl">
        <button onClick={() => setSelectedAgent(null)} className={`flex items-center gap-2 text-sm mb-6 hover:text-violet-400 transition-colors ${subtext}`}>
          <ArrowLeft size={14} /> Back to Agents
        </button>

        {/* Agent Header */}
        <div className={`p-6 rounded-xl border mb-6 ${card}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${AVATAR_COLORS[colorIdx]} flex items-center justify-center text-2xl font-bold text-white`} style={{ fontFamily: "'Syne', sans-serif" }}>
                {agent.name[0]}
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>{agent.name}</h1>
                <div className="flex items-center gap-4 mt-1">
                  {agent.email && <div className="flex items-center gap-1.5"><Mail size={12} className={subtext} /><p className={`text-xs ${subtext}`}>{agent.email}</p></div>}
                  {agent.phone && <div className="flex items-center gap-1.5"><Phone size={12} className={subtext} /><p className={`text-xs ${subtext}`}>{agent.phone}</p></div>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${agent.active === false ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                {agent.active === false ? "Inactive" : "Active"}
              </span>
              <button onClick={() => toggleActive(agent.id)} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${dark ? "bg-white/5 hover:bg-white/10 text-white/60" : "bg-gray-100 hover:bg-gray-200 text-gray-600"}`}>
                {agent.active === false ? <ToggleLeft size={14} /> : <ToggleRight size={14} className="text-emerald-400" />}
                {agent.active === false ? "Activate" : "Deactivate"}
              </button>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          {[
            { label: "Total Leads", value: stats.total, color: "violet" },
            { label: "Active", value: stats.active, color: "blue" },
            { label: "Booked", value: stats.booked, color: "emerald" },
            { label: "Lost", value: stats.lost, color: "red" },
            { label: "Score", value: stats.score + "pts", color: "amber" },
          ].map(({ label, value, color }) => (
            <div key={label} className={`p-4 rounded-xl border text-center ${card}`}>
              <p className={`text-xl font-bold text-${color}-400`} style={{ fontFamily: "'Syne', sans-serif" }}>{value}</p>
              <p className={`text-xs mt-1 ${subtext}`}>{label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className={`p-5 rounded-xl border ${card}`}>
            <h2 className={`text-sm font-semibold mb-4 ${mutedText}`}>Stage Distribution</h2>
            {stageDist.length === 0 ? <p className={`text-xs ${subtext} text-center py-8`}>No leads assigned yet</p> : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={stageDist} margin={{ left: -20, right: 10 }}>
                  <XAxis dataKey="stage" tick={{ fill: axisColor, fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <CartesianGrid vertical={false} stroke={gridColor} />
                  <Tooltip content={<CustomTooltip dark={dark} />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={24} name="Leads">
                    {stageDist.map((entry, i) => <Bar key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className={`p-5 rounded-xl border ${card}`}>
            <h2 className={`text-sm font-semibold mb-4 ${mutedText}`}>Weekly Activity</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyData} margin={{ left: -20, right: 10 }}>
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <CartesianGrid vertical={false} stroke={gridColor} />
                <Tooltip content={<CustomTooltip dark={dark} />} />
                <Bar dataKey="leads" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion bar */}
        <div className={`p-5 rounded-xl border mb-6 ${card}`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-sm font-semibold ${mutedText}`}>Conversion Rate</h2>
            <p className="text-2xl font-bold text-violet-400" style={{ fontFamily: "'Syne', sans-serif" }}>{stats.conversion}%</p>
          </div>
          <div className={`h-3 rounded-full overflow-hidden ${dark ? "bg-white/5" : "bg-gray-100"}`}>
            <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${stats.conversion}%` }} />
          </div>
          <div className="flex justify-between mt-2">
            <p className={`text-xs ${subtext}`}>{stats.booked} booked out of {stats.total} leads</p>
            <p className={`text-xs ${subtext}`}>Target: 20%</p>
          </div>
        </div>

        {/* Lead list */}
        <div className={`rounded-xl border overflow-hidden ${card}`}>
          <div className={`px-5 py-4 border-b ${divider}`}>
            <h2 className={`text-sm font-semibold ${mutedText}`}>Assigned Leads ({agentLeads.length})</h2>
          </div>
          {agentLeads.length === 0 ? (
            <p className={`text-xs text-center py-8 ${subtext}`}>No leads assigned</p>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {agentLeads.map(lead => (
                <div key={lead.id} className={`flex items-center justify-between px-5 py-3 transition-all ${rowHover}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-violet-500/20 flex items-center justify-center text-xs text-violet-400 font-bold">{lead.name[0]}</div>
                    <div>
                      <p className={`text-sm font-medium ${headingText}`}>{lead.name}</p>
                      <p className={`text-xs ${subtext}`}>{lead.phone} · {lead.source}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className={`text-xs ${subtext}`}>{lead.location}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: (STAGE_COLORS[lead.status] || "#6366f1") + "20", color: STAGE_COLORS[lead.status] || "#6366f1" }}>{lead.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Agent List View
  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className={`text-2xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>Agents</h1>
          <p className={`text-sm mt-1 ${subtext}`}>{agents.filter(a => a.active !== false).length} active · {agents.length} total</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all">
          <Plus size={14} /> Add Agent
        </button>
      </div>

      {/* Add Agent Form */}
      {showAddForm && (
        <div className={`p-5 rounded-xl border mb-6 ${card}`}>
          <h2 className={`text-sm font-semibold mb-4 ${mutedText}`}>New Agent</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className={`text-xs uppercase tracking-wider font-medium mb-2 block ${subtext}`}>Name *</label>
              <input className={inputClass} placeholder="Priya Sharma" value={newAgent.name} onChange={e => setNewAgent(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className={`text-xs uppercase tracking-wider font-medium mb-2 block ${subtext}`}>Email</label>
              <input className={inputClass} placeholder="priya@gharpayy.com" value={newAgent.email} onChange={e => setNewAgent(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <label className={`text-xs uppercase tracking-wider font-medium mb-2 block ${subtext}`}>Phone</label>
              <input className={inputClass} placeholder="9876543210" value={newAgent.phone} onChange={e => setNewAgent(p => ({ ...p, phone: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleAddAgent} className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all">Add Agent</button>
            <button onClick={() => setShowAddForm(false)} className={`px-5 py-2 rounded-lg text-sm transition-all ${dark ? "bg-white/5 text-white/40 hover:bg-white/10" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>Cancel</button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Leads Managed", value: leads.length, color: "violet" },
          { label: "Total Bookings", value: leads.filter(l => l.status === "Booked").length, color: "emerald" },
          { label: "Avg Conversion", value: agents.length > 0 ? Math.round(leads.filter(l => l.status === "Booked").length / leads.length * 100) + "%" : "0%", color: "blue" },
        ].map(({ label, value, color }) => (
          <div key={label} className={`p-4 rounded-xl border text-center ${card}`}>
            <p className={`text-2xl font-bold text-${color}-400`} style={{ fontFamily: "'Syne', sans-serif" }}>{value}</p>
            <p className={`text-xs mt-1 ${subtext}`}>{label}</p>
          </div>
        ))}
      </div>

      {/* Agent Cards */}
      <div className="grid grid-cols-1 gap-4">
        {agents.map((agent, idx) => {
          const stats = getStats(agent.name)
          const colorIdx = idx % AVATAR_COLORS.length
          const isInactive = agent.active === false

          return (
            <div key={agent.id} className={`p-5 rounded-xl border transition-all ${card} ${isInactive ? "opacity-50" : ""}`}>
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${AVATAR_COLORS[colorIdx]} flex items-center justify-center text-lg font-bold text-white flex-shrink-0`} style={{ fontFamily: "'Syne', sans-serif" }}>
                  {agent.name[0]}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className={`text-sm font-semibold ${headingText}`}>{agent.name}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${isInactive ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                      {isInactive ? "Inactive" : "Active"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {agent.email && <p className={`text-xs ${subtext} truncate`}>{agent.email}</p>}
                    {agent.phone && <p className={`text-xs ${subtext}`}>{agent.phone}</p>}
                  </div>
                </div>

                {/* Stats */}
                <div className="hidden md:flex items-center gap-6">
                  {[
                    { label: "Leads", value: stats.total },
                    { label: "Active", value: stats.active },
                    { label: "Booked", value: stats.booked },
                    { label: "Conv.", value: stats.conversion + "%" },
                    { label: "Score", value: stats.score },
                  ].map(({ label, value }) => (
                    <div key={label} className="text-center">
                      <p className={`text-sm font-bold ${headingText}`}>{value}</p>
                      <p className={`text-[10px] ${subtext}`}>{label}</p>
                    </div>
                  ))}
                </div>

                {/* Mini bar */}
                <div className="w-24 hidden lg:block">
                  <div className={`h-1.5 rounded-full overflow-hidden ${dark ? "bg-white/5" : "bg-gray-100"}`}>
                    <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" style={{ width: `${stats.conversion}%` }} />
                  </div>
                  <p className={`text-[10px] mt-1 text-center ${subtext}`}>{stats.conversion}% conv.</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => toggleActive(agent.id)} title={isInactive ? "Activate" : "Deactivate"}
                    className={`p-2 rounded-lg transition-all ${isInactive ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" : "bg-red-500/10 text-red-400 hover:bg-red-500/20"}`}>
                    {isInactive ? <ToggleLeft size={16} /> : <ToggleRight size={16} />}
                  </button>
                  <button onClick={() => deleteAgent(agent.id)} className={`p-2 rounded-lg transition-all ${dark ? "bg-white/5 text-white/30 hover:bg-red-500/10 hover:text-red-400" : "bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-400"}`}>
                    <Trash2 size={16} />
                  </button>
                  <button onClick={() => setSelectedAgent(agent)} className={`p-2 rounded-lg transition-all ${dark ? "bg-white/5 text-white/40 hover:bg-violet-500/20 hover:text-violet-400" : "bg-gray-100 text-gray-500 hover:bg-violet-50 hover:text-violet-500"}`}>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
