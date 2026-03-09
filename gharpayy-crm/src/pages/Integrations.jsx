import { useState } from "react"
import { useTheme } from "../context/ThemeContext"
import { CheckCircle, Zap, ExternalLink, Copy, Check, AlertCircle, Loader } from "lucide-react"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

const INTEGRATIONS = [
  {
    id: "tally",
    name: "Tally Form",
    description: "Gharpayy's main lead questionnaire. Captures PG type, budget, location, room preference and more.",
    url: "https://tally.so/r/m66B1A",
    color: "#6366f1",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    textColor: "text-indigo-400",
    icon: "T",
    webhookPath: "/api/webhooks/tally",
    simulatePath: "/api/webhooks/simulate/tally",
    fields: ["Name", "Phone", "PG Type", "Occupation", "Room Preference", "Budget", "Location", "BLR Status", "Stay Duration", "Special Requirements"],
    howItWorks: [
      "Lead fills the Tally form",
      "Tally fires a POST webhook to your endpoint",
      "Backend maps Tally field names to CRM fields",
      "Lead is auto-assigned to the next available agent",
      "Appears instantly in the Pipeline",
    ],
    appsScriptNote: null,
  },
  {
    id: "googleforms",
    name: "Google Form",
    description: "Internal lead intake form used by the Gharpayy team. Includes lead scoring by the agent who sourced the lead.",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdzN0TvF4jQUkr3Nj1_Vo8IvokODIIJxhlYrxNJVqy5AKCGVw/viewform",
    color: "#10b981",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    textColor: "text-emerald-400",
    icon: "G",
    webhookPath: "/api/webhooks/googleforms",
    simulatePath: "/api/webhooks/simulate/googleforms",
    fields: ["Name", "Mobile Number", "Moving Date", "BLR Status", "Gender/PG Type", "Occupation", "Month", "Location", "Lead Score (1–10)", "Lead Owner"],
    howItWorks: [
      "Agent fills the Google Form after speaking to a lead",
      "A Google Apps Script triggers on form submit",
      "Script sends a POST request to your webhook endpoint",
      "Backend parses form fields and creates the lead",
      "Lead score is saved and shown in Analytics",
    ],
    appsScriptNote: `// Paste this in Google Apps Script (Extensions → Apps Script)
function onFormSubmit(e) {
  const response = e.namedValues;
  const payload = {
    "Name": response["Name"]?.[0] || "",
    "Mobile number": response["Mobile number"]?.[0] || "",
    "Email": response["Email"]?.[0] || "",
    "Gender?": response["Gender?"]?.[0] || "",
    "Student/Working?": response["Student/Working?"]?.[0] || "",
    "BLR/Not In BLR?": response["BLR/Not In BLR?"]?.[0] || "",
    "Location?": response["Location?"]?.[0] || "",
    "Budget": response["Budget"]?.[0] || "",
    "Movin Date?": response["Movin Date?"]?.[0] || "",
    "Lead score?": response["Lead score?"]?.[0] || "",
  };
  UrlFetchApp.fetch("YOUR_BACKEND_URL/api/webhooks/googleforms", {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
}`,
  },
  {
    id: "calendly",
    name: "Calendly",
    description: "Visit booking page used by leads to schedule a property tour. Each booking auto-creates a lead with Visit Scheduled status.",
    url: "https://calendly.com/thegharpayy/visit",
    color: "#3b82f6",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    textColor: "text-blue-400",
    icon: "C",
    webhookPath: "/api/webhooks/calendly",
    simulatePath: "/api/webhooks/simulate/calendly",
    fields: ["Name", "Email", "Phone (from Q&A)", "Preferred Location", "PG Type", "Scheduled Visit Date & Time"],
    howItWorks: [
      "Lead books a visit slot on Calendly",
      "Calendly fires an 'invitee.created' webhook",
      "Backend extracts name, email, visit date/time",
      "Lead is created with status 'Visit Scheduled'",
      "Visit record is automatically added to Visits page",
    ],
    appsScriptNote: null,
  },
]

export default function Integrations({ onRefresh }) {
  const { dark } = useTheme()
  const [simulating, setSimulating] = useState(null)
  const [results, setResults] = useState({})
  const [copied, setCopied] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const card = dark ? "bg-white/[0.03] border-white/[0.06]" : "bg-white border-gray-200"
  const subtext = dark ? "text-white/40" : "text-gray-500"
  const headingText = dark ? "text-white" : "text-gray-900"
  const mutedText = dark ? "text-white/60" : "text-gray-600"
  const divider = dark ? "border-white/5" : "border-gray-100"
  const codeBg = dark ? "bg-black/40 border-white/5 text-emerald-300" : "bg-gray-900 border-gray-700 text-emerald-400"
  const stepBg = dark ? "bg-white/[0.02] border-white/[0.04]" : "bg-gray-50 border-gray-100"

  const handleSimulate = async (integration) => {
    setSimulating(integration.id)
    setResults(p => ({ ...p, [integration.id]: null }))
    try {
      const res = await fetch(`${API_URL}/webhooks/simulate/${integration.id}`, { method: "POST" })
      const data = await res.json()
      setResults(p => ({ ...p, [integration.id]: { success: data.success, name: data.name, lead_id: data.lead_id, source: data.source, error: data.error } }))
      if (data.success && onRefresh) await onRefresh()
    } catch (err) {
      setResults(p => ({ ...p, [integration.id]: { success: false, error: "Could not reach backend. Is the server running?" } }))
    }
    setSimulating(null)
  }

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  const webhookBase = API_URL.replace("/api", "")

  return (
    <div className="p-8 max-w-4xl space-y-8">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${headingText}`} style={{ fontFamily: "'Syne', sans-serif" }}>Integrations</h1>
        <p className={`text-sm mt-1 ${subtext}`}>How leads from Gharpayy's external forms enter the CRM automatically</p>
      </div>

      {/* How it works overview */}
      <div className={`p-5 rounded-xl border ${card}`}>
        <p className={`text-xs font-semibold uppercase tracking-widest mb-4 ${subtext}`}>How Automatic Lead Capture Works</p>
        <div className="flex items-center gap-2 flex-wrap">
          {["External Form", "→", "Webhook / Script", "→", "POST /api/webhooks/*", "→", "Auto-assign Agent", "→", "Pipeline"].map((step, i) => (
            <div key={i}>
              {step === "→" ? (
                <span className={`text-lg ${subtext}`}>→</span>
              ) : (
                <span className={`text-xs px-3 py-1.5 rounded-lg border font-medium ${stepBg} ${mutedText}`}>{step}</span>
              )}
            </div>
          ))}
        </div>
        <p className={`text-xs mt-4 ${subtext}`}>
          Each source has a dedicated webhook endpoint. When a lead submits a form or books a visit,
          the external tool fires a POST request to the endpoint. The backend maps the fields,
          assigns an agent via round-robin, and the lead appears in the pipeline instantly.
        </p>
      </div>

      {/* Integration Cards */}
      {INTEGRATIONS.map(integration => {
        const result = results[integration.id]
        const isExpanded = expanded === integration.id
        const webhookURL = `${webhookBase}${integration.webhookPath}`

        return (
          <div key={integration.id} className={`rounded-xl border overflow-hidden ${card}`}>
            {/* Card Header */}
            <div className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold border flex-shrink-0 ${integration.bg} ${integration.border}`}
                    style={{ color: integration.color, fontFamily: "'Syne', sans-serif" }}>
                    {integration.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className={`text-base font-bold ${headingText}`}>{integration.name}</h2>
                      <a href={integration.url} target="_blank" rel="noopener noreferrer"
                        className={`p-1 rounded transition-all ${subtext} hover:${integration.textColor}`}>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                    <p className={`text-xs mt-0.5 max-w-xl ${subtext}`}>{integration.description}</p>
                  </div>
                </div>

                {/* Simulate button */}
                <button
                  onClick={() => handleSimulate(integration)}
                  disabled={simulating === integration.id}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-all flex-shrink-0 ${integration.bg} ${integration.border} ${integration.textColor} hover:opacity-80 disabled:opacity-50`}>
                  {simulating === integration.id
                    ? <><Loader size={12} className="animate-spin" /> Simulating...</>
                    : <><Zap size={12} /> Simulate Lead</>}
                </button>
              </div>

              {/* Simulation result */}
              {result && (
                <div className={`mt-4 p-3 rounded-lg border flex items-center gap-3 ${result.success
                  ? dark ? "bg-emerald-500/5 border-emerald-500/20" : "bg-emerald-50 border-emerald-200"
                  : dark ? "bg-red-500/5 border-red-500/20" : "bg-red-50 border-red-200"}`}>
                  {result.success
                    ? <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />
                    : <AlertCircle size={16} className="text-red-400 flex-shrink-0" />}
                  <div>
                    {result.success ? (
                      <>
                        <p className="text-xs font-semibold text-emerald-400">Lead created successfully!</p>
                        <p className={`text-xs mt-0.5 ${subtext}`}>
                          <span className="font-medium">{result.name}</span> added via {result.source} · ID #{result.lead_id} · Check the Pipeline
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-red-400">Simulation failed</p>
                        <p className={`text-xs mt-0.5 ${subtext}`}>{result.error}</p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className={`border-t ${divider}`} />

            {/* Fields + Webhook URL */}
            <div className="grid grid-cols-2 gap-0">
              {/* Fields captured */}
              <div className={`p-5 border-r ${divider}`}>
                <p className={`text-[10px] uppercase tracking-widest font-semibold mb-3 ${subtext}`}>Fields Captured</p>
                <div className="flex flex-wrap gap-1.5">
                  {integration.fields.map(field => (
                    <span key={field} className={`text-[10px] px-2 py-1 rounded-md border ${stepBg} ${mutedText}`}>{field}</span>
                  ))}
                </div>
              </div>

              {/* Webhook URL */}
              <div className="p-5">
                <p className={`text-[10px] uppercase tracking-widest font-semibold mb-3 ${subtext}`}>Webhook Endpoint</p>
                <div className={`flex items-center gap-2 p-2.5 rounded-lg border font-mono text-xs ${dark ? "bg-black/30 border-white/5 text-white/60" : "bg-gray-50 border-gray-200 text-gray-600"}`}>
                  <span className="text-violet-400 flex-shrink-0">POST</span>
                  <span className="truncate flex-1">{integration.webhookPath}</span>
                  <button onClick={() => copyToClipboard(webhookURL, integration.id)}
                    className={`flex-shrink-0 transition-all ${subtext} hover:text-violet-400`}>
                    {copied === integration.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  </button>
                </div>
                <p className={`text-[10px] mt-2 ${subtext}`}>Configure this URL in {integration.name}'s webhook settings</p>
              </div>
            </div>

            {/* Expandable — How it works + Apps Script */}
            <div className={`border-t ${divider}`}>
              <button onClick={() => setExpanded(isExpanded ? null : integration.id)}
                className={`w-full px-5 py-3 text-left text-xs font-medium transition-all flex items-center justify-between ${subtext} hover:${mutedText}`}>
                <span>How this integration works</span>
                <span>{isExpanded ? "▲" : "▼"}</span>
              </button>

              {isExpanded && (
                <div className={`px-5 pb-5 border-t ${divider}`}>
                  <div className="grid grid-cols-2 gap-6 mt-4">
                    {/* Steps */}
                    <div>
                      <p className={`text-[10px] uppercase tracking-widest font-semibold mb-3 ${subtext}`}>Flow</p>
                      <div className="space-y-2">
                        {integration.howItWorks.map((step, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5 ${integration.bg} ${integration.textColor}`}>{i + 1}</div>
                            <p className={`text-xs ${mutedText}`}>{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Payload sample or Apps Script */}
                    <div>
                      {integration.appsScriptNote ? (
                        <>
                          <div className="flex items-center justify-between mb-3">
                            <p className={`text-[10px] uppercase tracking-widest font-semibold ${subtext}`}>Google Apps Script</p>
                            <button onClick={() => copyToClipboard(integration.appsScriptNote, `script-${integration.id}`)}
                              className={`flex items-center gap-1 text-[10px] transition-all ${subtext} hover:text-violet-400`}>
                              {copied === `script-${integration.id}` ? <><Check size={10} className="text-emerald-400" /> Copied!</> : <><Copy size={10} /> Copy</>}
                            </button>
                          </div>
                          <pre className={`text-[9px] p-3 rounded-lg border overflow-auto max-h-48 leading-relaxed ${codeBg}`}>
                            {integration.appsScriptNote}
                          </pre>
                        </>
                      ) : (
                        <>
                          <p className={`text-[10px] uppercase tracking-widest font-semibold mb-3 ${subtext}`}>Sample Payload Received</p>
                          <pre className={`text-[9px] p-3 rounded-lg border overflow-auto max-h-48 leading-relaxed ${codeBg}`}>
                            {integration.id === "tally"
                              ? `{
  "data": {
    "fields": [
      { "label": "CX NAME", "value": "Riya Kapoor" },
      { "label": "Contact Number", "value": "9876501234" },
      { "label": "You're looking for", "value": "GIRLS SUPER PG" },
      { "label": "Rental Budget", "value": "₹9,000–₹12,000" },
      { "label": "Where you want accommodation?", "value": "Koramangala" },
      { "label": "Stay Duration in Months", "value": "3 Months" }
    ]
  }
}`
                              : `{
  "event": "invitee.created",
  "payload": {
    "name": "Sneha Pillai",
    "email": "sneha@gmail.com",
    "questions_and_answers": [
      { "question": "Your phone number?", "answer": "9765001234" },
      { "question": "Preferred location?", "answer": "HSR Layout" }
    ],
    "scheduled_event": {
      "start_time": "2026-03-12T05:30:00.000Z"
    }
  }
}`}
                          </pre>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}

      {/* Bottom note */}
      <div className={`p-4 rounded-xl border ${dark ? "bg-amber-500/5 border-amber-500/20" : "bg-amber-50 border-amber-200"}`}>
        <div className="flex items-start gap-3">
          <AlertCircle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-amber-400">For production deployment</p>
            <p className={`text-xs mt-1 ${subtext}`}>
              Replace <code className="text-amber-400">YOUR_BACKEND_URL</code> with your Railway deployment URL in each webhook config.
              For Tally and Calendly, paste the endpoint URL in their respective webhook settings pages.
              For Google Forms, deploy the Apps Script and set a form submit trigger.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
