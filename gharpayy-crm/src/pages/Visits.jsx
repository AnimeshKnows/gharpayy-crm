import { useState } from "react"
import { Calendar } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import { updateVisitOutcome } from "../api/api"

export default function Visits({ leads, onOpenLead, onRefresh }) {
  const { dark } = useTheme()
  const [updating, setUpdating] = useState(null)

  const visitsWithLeads = leads
    .flatMap(l => (l.visits || []).map((v, i) => ({ ...v, lead: l, visitIndex: i })))
    .sort((a, b) => new Date(a.visit_date || a.date) - new Date(b.visit_date || b.date))

  const upcoming = visitsWithLeads.filter(v => v.outcome === "Pending")
  const past = visitsWithLeads.filter(v => v.outcome !== "Pending")

  const handleOutcome = async (visit, outcome) => {
    if (!visit.id) return
    setUpdating(visit.id)
    try {
      await updateVisitOutcome(visit.id, outcome)
      if (onRefresh) await onRefresh()
    } catch (e) { console.error(e) }
    setUpdating(null)
  }

  const card = dark ? "bg-white/[0.03] border-white/[0.06] hover:border-white/10" : "bg-white border-gray-200 hover:border-gray-300"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const headingText = dark ? "text-white/80" : "text-gray-700"
  const selectBg = dark ? "bg-white/5 border-white/10 text-white/70" : "bg-gray-50 border-gray-200 text-gray-600"

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${dark ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Syne', sans-serif" }}>Visits</h1>
        <p className={`text-sm mt-1 ${subtext}`}>{visitsWithLeads.length} total visits</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total", value: visitsWithLeads.length, color: "violet" },
          { label: "Upcoming", value: upcoming.length, color: "blue" },
          { label: "Confirmed", value: past.filter(v => v.outcome === "Confirmed").length, color: "emerald" },
        ].map(({ label, value, color }) => (
          <div key={label} className={`p-4 rounded-xl border text-center ${card}`}>
            <p className={`text-2xl font-bold text-${color}-400`} style={{ fontFamily: "'Syne', sans-serif" }}>{value}</p>
            <p className={`text-xs mt-1 ${subtext}`}>{label}</p>
          </div>
        ))}
      </div>

      {/* Upcoming */}
      <h2 className={`text-xs uppercase tracking-wider font-semibold mb-3 ${subtext}`}>Upcoming Visits</h2>
      {upcoming.length === 0 ? (
        <p className={`text-sm mb-6 ${subtext}`}>No upcoming visits</p>
      ) : (
        <div className="space-y-3 mb-8">
          {upcoming.map((v, i) => (
            <div key={i} className={`p-4 rounded-xl border transition-all ${card}`}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <Calendar size={18} className="text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <button onClick={() => onOpenLead(v.lead)} className={`text-sm font-medium hover:text-violet-400 transition-colors ${dark ? "text-white/90" : "text-gray-800"}`}>{v.lead.name}</button>
                  <p className={`text-xs truncate ${subtext}`}>{v.property}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-xs ${dark ? "text-white/60" : "text-gray-600"}`}>{v.visit_date || v.date}</p>
                  <p className={`text-xs ${subtext}`}>{v.visit_time || v.time}</p>
                </div>
                <select
                  className={`text-xs px-2 py-1.5 rounded-lg border focus:outline-none transition-all ${selectBg}`}
                  value={v.outcome}
                  disabled={updating === v.id}
                  onChange={e => handleOutcome(v, e.target.value)}
                >
                  <option value="Pending" className="bg-[#0d0d14]">Pending</option>
                  <option value="Confirmed" className="bg-[#0d0d14]">Confirmed</option>
                  <option value="Cancelled" className="bg-[#0d0d14]">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Past */}
      <h2 className={`text-xs uppercase tracking-wider font-semibold mb-3 ${subtext}`}>Past Visits</h2>
      {past.length === 0 ? (
        <p className={`text-sm ${subtext}`}>No past visits</p>
      ) : (
        <div className="space-y-3">
          {past.map((v, i) => (
            <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${card}`}>
              <div className="flex-1 min-w-0">
                <button onClick={() => onOpenLead(v.lead)} className={`text-sm font-medium hover:text-violet-400 transition-colors ${dark ? "text-white/90" : "text-gray-800"}`}>{v.lead.name}</button>
                <p className={`text-xs truncate ${subtext}`}>{v.property}</p>
              </div>
              <p className={`text-xs ${subtext} flex-shrink-0`}>{v.visit_date || v.date} · {v.visit_time || v.time}</p>
              <span className={`text-[10px] px-2 py-1 rounded-full flex-shrink-0 ${v.outcome === "Confirmed" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>{v.outcome}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
