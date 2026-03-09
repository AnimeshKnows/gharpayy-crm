import { useState, useCallback } from "react"
import { CheckCircle, User, Phone, Mail, MapPin, IndianRupee, Megaphone, Calendar, Home, Briefcase, Clock } from "lucide-react"
import { useTheme } from "../context/ThemeContext"

export default function LeadCapture({ onSubmit }) {
  const { dark } = useTheme()
  const [form, setForm] = useState({
    name: "", phone: "", email: "", source: "",
    pg_type: "", occupation: "", location: "",
    budget: "", room_sharing: "", moving_date: "",
    stay_duration: "", in_blr: "", lead_score: "",
    notes: ""
  })
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = "Name is required"
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) e.phone = "Valid 10-digit phone required"
    if (!form.source) e.source = "Source is required"
    if (!form.location.trim()) e.location = "Location is required"
    if (!form.pg_type) e.pg_type = "Required"
    return e
  }

  const handleChange = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }, [])

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setLoading(true)
    await onSubmit(form)
    setLoading(false)
    setSubmitted(true)
  }

  const reset = () => {
    setForm({ name: "", phone: "", email: "", source: "", pg_type: "", occupation: "", location: "", budget: "", room_sharing: "", moving_date: "", stay_duration: "", in_blr: "", lead_score: "", notes: "" })
    setErrors({})
    setSubmitted(false)
  }

  const card = dark ? "bg-white/[0.03] border-white/[0.06]" : "bg-white border-gray-200"
  const headingText = dark ? "text-white" : "text-gray-900"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const labelText = dark ? "text-white/50" : "text-gray-500"
  const sectionLabel = dark ? "text-white/30" : "text-gray-400"
  const divider = dark ? "border-white/5" : "border-gray-100"

  const inputClass = (field) => `w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500/50 transition-all ${
    errors[field]
      ? "border-red-500/40 " + (dark ? "bg-white/[0.04] text-white placeholder-white/20" : "bg-white text-gray-800 placeholder-gray-400")
      : dark ? "bg-white/[0.04] border-white/[0.08] text-white placeholder-white/20"
             : "bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400"
  }`

  const optionBg = dark ? "bg-[#0d0d14]" : "bg-white"

  const ToggleGroup = ({ field, options, error }) => (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button key={opt.value} type="button"
            onClick={() => handleChange(field, form[field] === opt.value ? "" : opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              form[field] === opt.value
                ? "bg-violet-600 border-violet-500 text-white"
                : dark ? "bg-white/4 border-white/8 text-white/50 hover:border-violet-500/40" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-violet-400"
            }`}>
            {opt.label}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  )

  const ScorePicker = () => (
    <div className="flex gap-1.5 flex-wrap">
      {[1,2,3,4,5,6,7,8,9,10].map(n => (
        <button key={n} type="button"
          onClick={() => handleChange("lead_score", form.lead_score === String(n) ? "" : String(n))}
          className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all ${
            form.lead_score === String(n)
              ? n >= 7 ? "bg-emerald-500 border-emerald-400 text-white" : n >= 4 ? "bg-amber-500 border-amber-400 text-white" : "bg-red-500 border-red-400 text-white"
              : dark ? "bg-white/4 border-white/8 text-white/40 hover:border-violet-500/40" : "bg-gray-50 border-gray-200 text-gray-500 hover:border-violet-400"
          }`}>
          {n}
        </button>
      ))}
    </div>
  )

  if (submitted) return (
    <div className={`flex items-center justify-center h-full`}>
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
          <CheckCircle size={32} className="text-emerald-400" />
        </div>
        <h2 className={`text-2xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>Lead Captured!</h2>
        <p className={`text-sm ${subtext}`}>Auto-assigned to an agent and added to the pipeline.</p>
        <button onClick={reset} className={`px-5 py-2.5 rounded-lg text-sm transition-all ${dark ? "bg-white/5 text-white/60 hover:bg-white/10" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
          Add Another
        </button>
      </div>
    </div>
  )

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className={`text-2xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>Capture Lead</h1>
        <p className={`text-sm mt-1 ${subtext}`}>Mirrors Gharpayy's actual lead form fields · auto-assigned on submit</p>
      </div>

      <div className={`rounded-xl border overflow-hidden ${card}`}>

        {/* Section 1 — Contact */}
        <div className="p-6 space-y-5">
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${sectionLabel}`}>Contact Details</p>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><User size={12} />Full Name *</label>
              <input className={inputClass("name")} placeholder="Arjun Mehta" value={form.name} onChange={e => handleChange("name", e.target.value)} />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Phone size={12} />Phone Number *</label>
              <input className={inputClass("phone")} placeholder="9876543210" value={form.phone} onChange={e => handleChange("phone", e.target.value)} maxLength={10} />
              {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Mail size={12} />Email</label>
              <input className={inputClass("email")} placeholder="arjun@gmail.com" value={form.email} onChange={e => handleChange("email", e.target.value)} />
            </div>
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Megaphone size={12} />Lead Source *</label>
              <select className={inputClass("source")} value={form.source} onChange={e => handleChange("source", e.target.value)}>
                <option value="" className={optionBg}>Select source</option>
                {["WhatsApp", "Website Form", "Tally Form", "Google Form", "Calendly", "Social Media", "Phone Call", "Instagram", "Facebook"].map(s => (
                  <option key={s} value={s} className={optionBg}>{s}</option>
                ))}
              </select>
              {errors.source && <p className="text-xs text-red-400 mt-1">{errors.source}</p>}
            </div>
          </div>
        </div>

        <div className={`border-t ${divider}`} />

        {/* Section 2 — PG Requirement */}
        <div className="p-6 space-y-5">
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${sectionLabel}`}>PG Requirement</p>

          <div>
            <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Home size={12} />Looking for *</label>
            <ToggleGroup field="pg_type" error={errors.pg_type} options={[
              { value: "Boys PG", label: "Boys PG" },
              { value: "Girls PG", label: "Girls PG" },
              { value: "Coliving", label: "Co-living" },
            ]} />
          </div>

          <div>
            <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Briefcase size={12} />Occupation</label>
            <ToggleGroup field="occupation" options={[
              { value: "Student", label: "Student" },
              { value: "Working", label: "Working" },
              { value: "Intern", label: "Intern" },
            ]} />
          </div>

          <div>
            <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Home size={12} />Room Preference</label>
            <ToggleGroup field="room_sharing" options={[
              { value: "Private", label: "Private" },
              { value: "2 Sharing", label: "2 Sharing" },
              { value: "3 Sharing", label: "3 Sharing" },
            ]} />
          </div>

          <div>
            <label className={`text-xs font-medium mb-2 block ${labelText}`}>Currently in Bangalore?</label>
            <ToggleGroup field="in_blr" options={[
              { value: "Yes - In BLR", label: "Yes, in BLR" },
              { value: "No - Not in BLR", label: "Not in BLR" },
            ]} />
          </div>
        </div>

        <div className={`border-t ${divider}`} />

        {/* Section 3 — Location & Budget */}
        <div className="p-6 space-y-5">
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${sectionLabel}`}>Location & Budget</p>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><MapPin size={12} />Preferred Location *</label>
              <input className={inputClass("location")} placeholder="Koramangala, HSR Layout..." value={form.location} onChange={e => handleChange("location", e.target.value)} />
              {errors.location && <p className="text-xs text-red-400 mt-1">{errors.location}</p>}
            </div>
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><IndianRupee size={12} />Rental Budget</label>
              <select className={inputClass("budget")} value={form.budget} onChange={e => handleChange("budget", e.target.value)}>
                <option value="" className={optionBg}>Select budget</option>
                {["Below ₹6,000", "₹6,000–₹9,000", "₹9,000–₹12,000", "₹12,000–₹18,000", "Above ₹18,000"].map(b => (
                  <option key={b} value={b} className={optionBg}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Calendar size={12} />Moving Date</label>
              <input type="date" className={inputClass("moving_date")} value={form.moving_date} onChange={e => handleChange("moving_date", e.target.value)} />
            </div>
            <div>
              <label className={`text-xs font-medium flex items-center gap-1.5 mb-2 ${labelText}`}><Clock size={12} />Stay Duration</label>
              <ToggleGroup field="stay_duration" options={[
                { value: "1 Month", label: "1M" },
                { value: "3 Months", label: "3M" },
                { value: "5 Months", label: "5M" },
                { value: "7 Months", label: "7M" },
                { value: "9 Months", label: "9M" },
                { value: "11 Months", label: "11M" },
              ]} />
            </div>
          </div>
        </div>

        <div className={`border-t ${divider}`} />

        {/* Section 4 — Lead Score & Notes */}
        <div className="p-6 space-y-5">
          <p className={`text-[10px] uppercase tracking-widest font-semibold ${sectionLabel}`}>Qualification</p>

          <div>
            <label className={`text-xs font-medium mb-2 block ${labelText}`}>Lead Score (out of 10)</label>
            <ScorePicker />
            <p className={`text-[10px] mt-1.5 ${subtext}`}>
              {form.lead_score ? (Number(form.lead_score) >= 7 ? "🟢 Hot lead" : Number(form.lead_score) >= 4 ? "🟡 Warm lead" : "🔴 Cold lead") : "Rate the quality of this lead"}
            </p>
          </div>

          <div>
            <label className={`text-xs font-medium mb-2 block ${labelText}`}>Special Requirements / Notes</label>
            <textarea
              className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500/50 transition-all resize-none h-20 ${dark ? "bg-white/4 border-white/8 text-white placeholder-white/20" : "bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400"}`}
              placeholder="AC required, vegetarian food, near metro, company name..."
              value={form.notes}
              onChange={e => handleChange("notes", e.target.value)}
            />
          </div>
        </div>

        {/* Submit */}
        <div className={`px-6 pb-6 flex gap-3`}>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-all disabled:opacity-50">
            {loading ? "Saving..." : "Capture & Auto-Assign Lead →"}
          </button>
          <button onClick={reset} className={`px-4 py-3 rounded-lg text-sm transition-all ${dark ? "bg-white/5 text-white/40 hover:bg-white/10" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
            Clear
          </button>
        </div>
      </div>
    </div>
  )
}
