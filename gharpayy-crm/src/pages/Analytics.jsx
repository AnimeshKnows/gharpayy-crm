import { useTheme } from "../context/ThemeContext"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts"
import { STAGE_COLORS, SOURCE_COLORS } from "../data/mockData"
import { TrendingUp, Users, Star, MapPin, Home, Briefcase } from "lucide-react"

const CustomTooltip = ({ active, payload, label, dark }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`px-3 py-2 rounded-lg text-xs shadow-xl border ${dark ? "bg-[#1a1a2e] border-white/10 text-white" : "bg-white border-gray-200 text-gray-800"}`}>
        {label && <p className="font-semibold mb-1">{label}</p>}
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || p.fill }}>
            {p.name}: <span className="font-bold">{p.value}</span>
          </p>
        ))}
      </div>
    )
  }
  return null
}

const DONUT_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#ec4899"]

export default function Analytics({ leads }) {
  const { dark } = useTheme()

  const card = dark ? "bg-white/[0.03] border-white/[0.06]" : "bg-white border-gray-200"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const headingText = dark ? "text-white" : "text-gray-900"
  const mutedText = dark ? "text-white/60" : "text-gray-600"
  const axisColor = dark ? "#ffffff30" : "#94a3b8"
  const gridColor = dark ? "#ffffff08" : "#f1f5f9"

  // --- Computed data ---

  // Lead score buckets
  const scoredLeads = leads.filter(l => l.lead_score)
  const hotLeads = scoredLeads.filter(l => l.lead_score >= 7).length
  const warmLeads = scoredLeads.filter(l => l.lead_score >= 4 && l.lead_score < 7).length
  const coldLeads = scoredLeads.filter(l => l.lead_score < 4).length
  const avgScore = scoredLeads.length > 0
    ? (scoredLeads.reduce((s, l) => s + l.lead_score, 0) / scoredLeads.length).toFixed(1)
    : "N/A"

  const qualityData = [
    { name: "Hot (7-10)", value: hotLeads, fill: "#10b981" },
    { name: "Warm (4-6)", value: warmLeads, fill: "#f59e0b" },
    { name: "Cold (1-3)", value: coldLeads, fill: "#ef4444" },
  ].filter(d => d.value > 0)

  // PG type breakdown
  const pgData = ["Boys PG", "Girls PG", "Coliving"].map(type => ({
    name: type, value: leads.filter(l => l.pg_type === type).length,
    fill: type === "Boys PG" ? "#6366f1" : type === "Girls PG" ? "#ec4899" : "#10b981"
  })).filter(d => d.value > 0)

  // Occupation breakdown
  const occData = ["Student", "Working", "Intern"].map(occ => ({
    name: occ, value: leads.filter(l => l.occupation === occ).length,
    fill: occ === "Student" ? "#3b82f6" : occ === "Working" ? "#f59e0b" : "#a855f7"
  })).filter(d => d.value > 0)

  // Room sharing
  const roomData = ["Private", "2 Sharing", "3 Sharing"].map(r => ({
    name: r, value: leads.filter(l => l.room_sharing === r).length,
    fill: r === "Private" ? "#6366f1" : r === "2 Sharing" ? "#06b6d4" : "#10b981"
  })).filter(d => d.value > 0)

  // BLR distribution
  const blrData = [
    { name: "In BLR", value: leads.filter(l => l.in_blr?.includes("Yes")).length, fill: "#10b981" },
    { name: "Not in BLR", value: leads.filter(l => l.in_blr?.includes("No")).length, fill: "#f59e0b" },
  ].filter(d => d.value > 0)

  // Budget distribution
  const budgets = ["Below ₹6,000", "₹6,000–₹9,000", "₹9,000–₹12,000", "₹12,000–₹18,000", "Above ₹18,000"]
  const budgetData = budgets.map((b, i) => ({
    name: b.replace("₹", "₹").replace("–", "-"),
    value: leads.filter(l => l.budget === b).length,
    fill: DONUT_COLORS[i]
  })).filter(d => d.value > 0)

  // Stay duration
  const durations = ["1 Month", "3 Months", "5 Months", "7 Months", "9 Months", "11 Months"]
  const stayData = durations.map(d => ({
    name: d.replace(" Months", "M").replace(" Month", "M"),
    value: leads.filter(l => l.stay_duration === d).length
  }))

  // Location heatmap
  const locationMap = leads.reduce((acc, l) => {
    if (!l.location) return acc
    const key = l.location.split(",")[0].trim()
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})
  const locationData = Object.entries(locationMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)

  // Source quality — avg score per source
  const sourceQuality = Object.entries(
    leads.reduce((acc, l) => {
      if (!l.source || !l.lead_score) return acc
      if (!acc[l.source]) acc[l.source] = { total: 0, count: 0 }
      acc[l.source].total += l.lead_score
      acc[l.source].count++
      return acc
    }, {})
  ).map(([source, { total, count }]) => ({
    source, avg: parseFloat((total / count).toFixed(1)),
    fill: SOURCE_COLORS[source] || "#6366f1"
  })).sort((a, b) => b.avg - a.avg)

  // Monthly trend (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    const label = d.toLocaleDateString("en-IN", { month: "short" })
    const count = leads.filter(l => {
      const ld = new Date(l.created_at || l.timestamp)
      return ld.getMonth() === d.getMonth() && ld.getFullYear() === d.getFullYear()
    }).length
    const booked = leads.filter(l => {
      const ld = new Date(l.created_at || l.timestamp)
      return ld.getMonth() === d.getMonth() && l.status === "Booked"
    }).length
    return { month: label, leads: count, booked }
  })

  // Pipeline stage conversion
  const stageData = Object.entries(STAGE_COLORS).map(([stage, color]) => ({
    stage: stage.length > 10 ? stage.split(" ").slice(0, 2).join(" ") : stage,
    fullStage: stage,
    count: leads.filter(l => l.status === stage).length,
    fill: color
  }))

  const StatCard = ({ label, value, sub, color, icon: Icon }) => (
    <div className={`p-4 rounded-xl border ${card}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wide ${subtext}`}>{label}</p>
          <p className={`text-2xl font-bold mt-1 text-${color}-400`} style={{ fontFamily: "'Syne', sans-serif" }}>{value}</p>
          {sub && <p className={`text-xs mt-0.5 ${subtext}`}>{sub}</p>}
        </div>
        {Icon && <div className={`p-2 rounded-lg bg-${color}-500/10`}><Icon size={16} className={`text-${color}-400`} /></div>}
      </div>
    </div>
  )

  const SectionTitle = ({ children }) => (
    <h2 className={`text-sm font-semibold ${mutedText}`}>{children}</h2>
  )

  const EmptyChart = () => (
    <div className={`flex items-center justify-center h-32 text-xs ${subtext}`}>No data yet — add leads to see charts</div>
  )

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>Analytics</h1>
        <p className={`text-sm mt-1 ${subtext}`}>Insights from {leads.length} leads · based on captured data</p>
      </div>

      {/* Top stat row */}
      <div className="grid grid-cols-5 gap-4">
        <StatCard label="Total Leads" value={leads.length} color="violet" icon={Users} />
        <StatCard label="Avg Lead Score" value={avgScore} sub={`from ${scoredLeads.length} scored`} color="amber" icon={Star} />
        <StatCard label="Hot Leads" value={hotLeads} sub="score 7–10" color="emerald" icon={TrendingUp} />
        <StatCard label="Conversion" value={`${leads.length > 0 ? Math.round(leads.filter(l => l.status === "Booked").length / leads.length * 100) : 0}%`} color="blue" icon={TrendingUp} />
        <StatCard label="In BLR" value={leads.filter(l => l.in_blr?.includes("Yes")).length} sub="currently in Bangalore" color="pink" icon={MapPin} />
      </div>

      {/* Row 1 — Funnel + Monthly trend */}
      <div className="grid grid-cols-3 gap-6">
        <div className={`col-span-2 p-5 rounded-xl border ${card}`}>
          <SectionTitle>Pipeline Stage Distribution</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stageData} layout="vertical" margin={{ left: 10, right: 40, top: 10 }}>
              <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="stage" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} width={110} />
              <CartesianGrid horizontal={false} stroke={gridColor} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={14} name="Leads">
                {stageData.map((e, i) => <Cell key={i} fill={e.fill} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className={`p-5 rounded-xl border ${card}`}>
          <SectionTitle>Lead Quality</SectionTitle>
          {qualityData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={qualityData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {qualityData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip dark={dark} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {qualityData.map(d => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.fill }} />
                      <p className={`text-xs ${subtext}`}>{d.name}</p>
                    </div>
                    <p className={`text-xs font-bold ${mutedText}`}>{d.value}</p>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyChart />}
        </div>
      </div>

      {/* Row 2 — Demand breakdown */}
      <div className="grid grid-cols-3 gap-6">
        <div className={`p-5 rounded-xl border ${card}`}>
          <div className="flex items-center gap-2 mb-4"><Home size={14} className={subtext} /><SectionTitle>PG Type Demand</SectionTitle></div>
          {pgData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pgData} cx="50%" cy="50%" outerRadius={60} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                  {pgData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Pie>
                <Tooltip content={<CustomTooltip dark={dark} />} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className={`p-5 rounded-xl border ${card}`}>
          <div className="flex items-center gap-2 mb-4"><Briefcase size={14} className={subtext} /><SectionTitle>Occupation Split</SectionTitle></div>
          {occData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={occData} cx="50%" cy="50%" outerRadius={60} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                  {occData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Pie>
                <Tooltip content={<CustomTooltip dark={dark} />} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className={`p-5 rounded-xl border ${card}`}>
          <div className="flex items-center gap-2 mb-4"><Users size={14} className={subtext} /><SectionTitle>Room Preference</SectionTitle></div>
          {roomData.length > 0 ? (
            <div className="space-y-3 mt-2">
              {roomData.map(r => (
                <div key={r.name}>
                  <div className="flex justify-between mb-1">
                    <p className={`text-xs ${subtext}`}>{r.name}</p>
                    <p className={`text-xs font-bold ${mutedText}`}>{r.value}</p>
                  </div>
                  <div className={`h-2 rounded-full ${dark ? "bg-white/5" : "bg-gray-100"}`}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${(r.value / leads.length) * 100}%`, backgroundColor: r.fill }} />
                  </div>
                </div>
              ))}
              {blrData.length > 0 && (
                <div className={`pt-3 mt-3 border-t ${dark ? "border-white/5" : "border-gray-100"} space-y-2`}>
                  {blrData.map(r => (
                    <div key={r.name}>
                      <div className="flex justify-between mb-1">
                        <p className={`text-xs ${subtext}`}>{r.name}</p>
                        <p className={`text-xs font-bold ${mutedText}`}>{r.value}</p>
                      </div>
                      <div className={`h-2 rounded-full ${dark ? "bg-white/5" : "bg-gray-100"}`}>
                        <div className="h-full rounded-full" style={{ width: `${(r.value / leads.filter(l => l.in_blr).length) * 100}%`, backgroundColor: r.fill }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : <EmptyChart />}
        </div>
      </div>

      {/* Row 3 — Budget + Stay duration */}
      <div className="grid grid-cols-2 gap-6">
        <div className={`p-5 rounded-xl border ${card}`}>
          <SectionTitle>Budget Distribution</SectionTitle>
          {budgetData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={budgetData} margin={{ left: -20, right: 10, top: 10 }}>
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <CartesianGrid vertical={false} stroke={gridColor} />
                <Tooltip content={<CustomTooltip dark={dark} />} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32} name="Leads">
                  {budgetData.map((e, i) => <Cell key={i} fill={e.fill} fillOpacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className={`p-5 rounded-xl border ${card}`}>
          <SectionTitle>Stay Duration Preference</SectionTitle>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stayData} margin={{ left: -20, right: 10, top: 10 }}>
              <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <CartesianGrid vertical={false} stroke={gridColor} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={28} name="Leads" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 4 — Location heatmap + Source quality */}
      <div className="grid grid-cols-2 gap-6">
        <div className={`p-5 rounded-xl border ${card}`}>
          <div className="flex items-center gap-2 mb-4"><MapPin size={14} className={subtext} /><SectionTitle>Location Demand</SectionTitle></div>
          {locationData.length > 0 ? (
            <div className="space-y-2">
              {locationData.map((l, i) => (
                <div key={l.name} className="flex items-center gap-3">
                  <p className={`text-xs w-4 text-right ${subtext}`}>{i + 1}</p>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <p className={`text-xs ${mutedText}`}>{l.name}</p>
                      <p className={`text-xs font-bold ${mutedText}`}>{l.value}</p>
                    </div>
                    <div className={`h-1.5 rounded-full ${dark ? "bg-white/5" : "bg-gray-100"}`}>
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${(l.value / locationData[0].value) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyChart />}
        </div>

        <div className={`p-5 rounded-xl border ${card}`}>
          <SectionTitle>Source Quality (Avg Lead Score)</SectionTitle>
          {sourceQuality.length > 0 ? (
            <div className="space-y-3 mt-4">
              {sourceQuality.map(s => (
                <div key={s.source} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.fill }} />
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <p className={`text-xs ${mutedText}`}>{s.source}</p>
                      <p className={`text-xs font-bold ${s.avg >= 7 ? "text-emerald-400" : s.avg >= 4 ? "text-amber-400" : "text-red-400"}`}>{s.avg}/10</p>
                    </div>
                    <div className={`h-1.5 rounded-full ${dark ? "bg-white/5" : "bg-gray-100"}`}>
                      <div className="h-full rounded-full" style={{ width: `${(s.avg / 10) * 100}%`, backgroundColor: s.fill }} />
                    </div>
                  </div>
                </div>
              ))}
              <p className={`text-[10px] mt-2 ${subtext}`}>Based on manually scored leads only</p>
            </div>
          ) : (
            <div className={`flex items-center justify-center h-32 text-xs ${subtext}`}>Score leads on capture to see source quality</div>
          )}
        </div>
      </div>

      {/* Row 5 — Monthly trend */}
      <div className={`p-5 rounded-xl border ${card}`}>
        <SectionTitle>Monthly Lead & Booking Trend</SectionTitle>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={monthlyData} margin={{ left: -10, right: 20, top: 10 }}>
            <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <CartesianGrid stroke={gridColor} />
            <Tooltip content={<CustomTooltip dark={dark} />} />
            <Line type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 4 }} activeDot={{ r: 6 }} name="Leads" />
            <Line type="monotone" dataKey="booked" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981", r: 4 }} activeDot={{ r: 6 }} name="Booked" />
            <Legend wrapperStyle={{ fontSize: "11px", color: axisColor }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
