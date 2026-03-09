import { useState } from "react"
import { ArrowLeft, Phone, Mail, MapPin, Clock, Plus, ChevronDown, Home, Briefcase, Users, Calendar, Star } from "lucide-react"
import { PIPELINE_STAGES, STAGE_COLORS, SOURCE_COLORS } from "../data/mockData"
import { addNote } from "../api/api"
import { useTheme } from "../context/ThemeContext"

const PROPERTIES = [
  "PG Sunrise Koramangala", "PG Comfort BTM Layout", "Green Valley PG HSR",
  "Urban Stay Indiranagar", "Metro PG Marathahalli", "Whitefield Nest PG",
]

export default function LeadProfile({ lead, onBack, onStageChange, onScheduleVisit, agents, onRefresh }) {
  const { dark } = useTheme()
  const [showStageMenu, setShowStageMenu] = useState(false)
  const [showVisitForm, setShowVisitForm] = useState(false)
  const [visit, setVisit] = useState({ property: "", date: "", time: "", outcome: "Pending" })
  const [noteText, setNoteText] = useState("")
  const [savingNote, setSavingNote] = useState(false)

  const card = dark ? "bg-white/[0.03] border-white/[0.06]" : "bg-white border-gray-200"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const headingText = dark ? "text-white" : "text-gray-900"
  const mutedText = dark ? "text-white/60" : "text-gray-600"
  const divider = dark ? "border-white/5" : "border-gray-100"
  const inputClass = dark
    ? "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500/50"
    : "w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:border-violet-400"
  const rowHover = dark ? "hover:bg-white/5" : "hover:bg-gray-50"

  if (!lead) return (
    <div className="p-8">
      <button onClick={onBack} className={`flex items-center gap-2 text-sm mb-6 transition-all ${subtext} hover:text-violet-400`}>
        <ArrowLeft size={14} /> Back to Pipeline
      </button>
      <p className={subtext}>Lead not found.</p>
    </div>
  )

  const timeAgo = (iso) => {
    if (!iso) return "unknown"
    const h = (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60)
    if (h < 1) return `${Math.floor(h * 60)}m ago`
    if (h < 24) return `${Math.floor(h)}h ago`
    return `${Math.floor(h / 24)}d ago`
  }

  const isOverdue = () => {
    const h = (Date.now() - new Date(lead.last_activity || lead.lastActivity).getTime()) / (1000 * 60 * 60)
    return h > 24 && lead.status !== "Booked" && lead.status !== "Lost"
  }

  const handleVisitSubmit = async () => {
    if (!visit.property || !visit.date || !visit.time) return
    await onScheduleVisit(lead.id, visit)
    setShowVisitForm(false)
    setVisit({ property: "", date: "", time: "", outcome: "Pending" })
  }

  const handleAddNote = async () => {
    if (!noteText.trim()) return
    setSavingNote(true)
    try { await addNote(lead.id, noteText); setNoteText(""); if (onRefresh) await onRefresh() }
    catch (e) { console.error(e) }
    setSavingNote(false)
  }

  const visits = lead.visits || []
  const notes = lead.notes || []
  const lastActivity = lead.last_activity || lead.lastActivity
  const agentName = lead.assigned_agent_name || lead.assignedAgent
  const score = lead.lead_score

  const scoreColor = score >= 7 ? "text-emerald-400 bg-emerald-500/10" : score >= 4 ? "text-amber-400 bg-amber-500/10" : score ? "text-red-400 bg-red-500/10" : ""
  const scoreLabel = score >= 7 ? "Hot" : score >= 4 ? "Warm" : score ? "Cold" : null

  const Badge = ({ children, color = "violet" }) => (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium bg-${color}-500/10 text-${color}-400`}>{children}</span>
  )

  const InfoRow = ({ icon: Icon, label, value }) => value ? (
    <div className="flex items-start gap-3">
      <Icon size={14} className={`mt-0.5 flex-shrink-0 ${subtext}`} />
      <div>
        <p className={`text-[10px] uppercase tracking-wider font-medium ${subtext}`}>{label}</p>
        <p className={`text-sm mt-0.5 ${mutedText}`}>{value}</p>
      </div>
    </div>
  ) : null

  return (
    <div className="p-8 max-w-3xl">
      <button onClick={onBack} className={`flex items-center gap-2 text-sm mb-6 transition-all ${subtext} hover:text-violet-400`}>
        <ArrowLeft size={14} /> Back to Pipeline
      </button>

      {/* Header */}
      <div className={`p-5 rounded-xl border mb-5 ${card}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xl font-bold text-white flex-shrink-0" style={{ fontFamily: "'Syne', sans-serif" }}>
              {lead.name[0]}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className={`text-xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>{lead.name}</h1>
                {score && <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${scoreColor}`}>{scoreLabel} · {score}/10</span>}
                {isOverdue() && <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">Follow-up needed</span>}
              </div>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: SOURCE_COLORS[lead.source] || "#6366f1" }} />
                  <p className={`text-xs ${subtext}`}>{lead.source}</p>
                </div>
                <p className={`text-xs ${subtext}`}>·</p>
                <p className={`text-xs ${subtext}`}>{new Date(lead.created_at || lead.timestamp).toLocaleDateString("en-IN")}</p>
              </div>
              {/* Quick badges */}
              <div className="flex gap-2 mt-2 flex-wrap">
                {lead.pg_type && <Badge color="violet">{lead.pg_type}</Badge>}
                {lead.occupation && <Badge color="blue">{lead.occupation}</Badge>}
                {lead.room_sharing && <Badge color="indigo">{lead.room_sharing}</Badge>}
                {lead.in_blr && <Badge color={lead.in_blr.includes("Yes") ? "emerald" : "amber"}>{lead.in_blr}</Badge>}
              </div>
            </div>
          </div>

          {/* Stage selector */}
          <div className="relative flex-shrink-0">
            <button onClick={() => setShowStageMenu(!showStageMenu)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all"
              style={{ backgroundColor: (STAGE_COLORS[lead.status] || "#6366f1") + "15", borderColor: (STAGE_COLORS[lead.status] || "#6366f1") + "40", color: STAGE_COLORS[lead.status] || "#6366f1" }}>
              {lead.status} <ChevronDown size={12} />
            </button>
            {showStageMenu && (
              <div className={`absolute right-0 mt-2 w-52 border rounded-xl overflow-hidden shadow-2xl z-10 ${dark ? "bg-[#1a1a2e] border-white/10" : "bg-white border-gray-200"}`}>
                {PIPELINE_STAGES.map(stage => (
                  <button key={stage} onClick={() => { onStageChange(lead.id, stage); setShowStageMenu(false) }}
                    className={`w-full flex items-center gap-2 px-4 py-2.5 text-xs text-left transition-all ${dark ? "hover:bg-white/5" : "hover:bg-gray-50"} ${stage === lead.status ? (dark ? "text-white" : "text-gray-900") : subtext}`}>
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: STAGE_COLORS[stage] }} />
                    {stage}
                    {stage === lead.status && <span className={`ml-auto text-[10px] ${subtext}`}>current</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* Contact & Requirement */}
        <div className={`p-5 rounded-xl border space-y-4 ${card}`}>
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${subtext}`}>Contact & Details</p>
          <InfoRow icon={Phone} label="Phone" value={lead.phone} />
          <InfoRow icon={Mail} label="Email" value={lead.email || "Not provided"} />
          <InfoRow icon={MapPin} label="Location" value={lead.location} />
          <InfoRow icon={IndianRupee} label="Budget" value={lead.budget} />
          <InfoRow icon={Clock} label="Last Active" value={timeAgo(lastActivity)} />
          <div className={`pt-3 border-t ${divider}`}>
            <p className={`text-[10px] uppercase tracking-wider font-medium mb-2 ${subtext}`}>Assigned Agent</p>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center text-[10px] text-violet-400 font-bold">{agentName?.[0]}</div>
              <p className={`text-sm ${mutedText}`}>{agentName}</p>
            </div>
          </div>
        </div>

        {/* PG Requirement */}
        <div className={`p-5 rounded-xl border space-y-4 ${card}`}>
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${subtext}`}>PG Requirement</p>
          <InfoRow icon={Home} label="PG Type" value={lead.pg_type} />
          <InfoRow icon={Briefcase} label="Occupation" value={lead.occupation} />
          <InfoRow icon={Users} label="Room Preference" value={lead.room_sharing} />
          <InfoRow icon={MapPin} label="Currently in BLR?" value={lead.in_blr} />
          <InfoRow icon={Calendar} label="Moving Date" value={lead.moving_date ? new Date(lead.moving_date).toLocaleDateString("en-IN") : null} />
          <InfoRow icon={Clock} label="Stay Duration" value={lead.stay_duration} />
          {score && (
            <div className="flex items-start gap-3">
              <Star size={14} className={`mt-0.5 flex-shrink-0 ${subtext}`} />
              <div>
                <p className={`text-[10px] uppercase tracking-wider font-medium ${subtext}`}>Lead Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`flex gap-0.5`}>
                    {[1,2,3,4,5,6,7,8,9,10].map(n => (
                      <div key={n} className={`w-3 h-3 rounded-sm ${n <= score ? (score >= 7 ? "bg-emerald-400" : score >= 4 ? "bg-amber-400" : "bg-red-400") : (dark ? "bg-white/10" : "bg-gray-200")}`} />
                    ))}
                  </div>
                  <span className={`text-xs font-bold ${scoreColor.split(" ")[0]}`}>{score}/10</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Visits */}
      <div className={`p-5 rounded-xl border mb-5 ${card}`}>
        <div className="flex items-center justify-between mb-4">
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${subtext}`}>Visits</p>
          <button onClick={() => setShowVisitForm(!showVisitForm)} className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-all">
            <Plus size={12} /> Schedule Visit
          </button>
        </div>
        {showVisitForm && (
          <div className={`space-y-3 mb-4 p-3 rounded-lg border ${dark ? "bg-white/[0.03] border-white/[0.06]" : "bg-gray-50 border-gray-200"}`}>
            <select className={inputClass} value={visit.property} onChange={e => setVisit(p => ({ ...p, property: e.target.value }))}>
              <option value="">Select property</option>
              {PROPERTIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" className={inputClass} value={visit.date} onChange={e => setVisit(p => ({ ...p, date: e.target.value }))} />
              <input type="time" className={inputClass} value={visit.time} onChange={e => setVisit(p => ({ ...p, time: e.target.value }))} />
            </div>
            <button onClick={handleVisitSubmit} className="w-full py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-xs text-white font-medium transition-all">Confirm Visit</button>
          </div>
        )}
        <div className="space-y-2">
          {visits.length === 0 && !showVisitForm && <p className={`text-xs text-center py-4 ${subtext}`}>No visits scheduled</p>}
          {visits.map((v, i) => (
            <div key={i} className={`p-3 rounded-lg border ${dark ? "bg-white/[0.03] border-white/[0.05]" : "bg-gray-50 border-gray-100"}`}>
              <p className={`text-sm font-medium ${headingText}`}>{v.property}</p>
              <p className={`text-xs mt-1 ${subtext}`}>{v.visit_date || v.date} · {v.visit_time || v.time}</p>
              <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full ${v.outcome === "Confirmed" ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"}`}>{v.outcome}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className={`p-5 rounded-xl border ${card}`}>
        <p className={`text-[10px] uppercase tracking-widest font-semibold mb-4 ${subtext}`}>Notes & Activity</p>
        <div className="space-y-3 mb-4">
          {notes.length === 0 && <p className={`text-xs ${subtext}`}>No notes yet</p>}
          {notes.map((n, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-1 bg-violet-500/30 rounded-full flex-shrink-0" />
              <div>
                <p className={`text-sm ${mutedText}`}>{n.text}</p>
                <p className={`text-[10px] mt-0.5 ${subtext}`}>{timeAgo(n.created_at || n.time)}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-violet-500/50 transition-all ${dark ? "bg-white/[0.04] border-white/[0.08] text-white placeholder-white/20" : "bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400"}`}
            placeholder="Add a note..."
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") handleAddNote() }}
          />
          <button onClick={handleAddNote} disabled={savingNote} className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs transition-all disabled:opacity-50">
            {savingNote ? "..." : "Add"}
          </button>
        </div>
      </div>
    </div>
  )
}

// Fix missing import
function IndianRupee({ size, className }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/></svg>
}
