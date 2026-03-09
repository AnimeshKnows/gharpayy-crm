import { LayoutDashboard, GitBranch, PlusCircle, Calendar, Bell, Sun, Moon, UserCog, BarChart2, Plug } from "lucide-react"
import { useTheme } from "../context/ThemeContext"

const navItems = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "pipeline", icon: GitBranch, label: "Pipeline" },
  { id: "lead-capture", icon: PlusCircle, label: "Add Lead" },
  { id: "visits", icon: Calendar, label: "Visits" },
  { id: "agents", icon: UserCog, label: "Agents" },
  { id: "analytics", icon: BarChart2, label: "Analytics" },
  { id: "integrations", icon: Plug, label: "Integrations" },
]

export default function Sidebar({ currentPage, setPage, leads }) {
  const { dark, toggle } = useTheme()

  const overdueLeads = leads.filter(l => {
    const h = (Date.now() - new Date(l.last_activity || l.lastActivity).getTime()) / (1000 * 60 * 60)
    return h > 24 && l.status !== "Booked" && l.status !== "Lost"
  }).length

  const sidebarBg = dark ? "bg-[#0d0d14] border-white/5" : "bg-white border-gray-200"
  const logoText = dark ? "text-white" : "text-gray-900"
  const subText = dark ? "text-white/30" : "text-gray-400"
  const activeNav = dark ? "bg-violet-600/20 text-violet-400 border border-violet-500/20" : "bg-violet-50 text-violet-600 border border-violet-200"
  const inactiveNav = dark ? "text-white/40 hover:text-white/80 hover:bg-white/5" : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
  const agentText = dark ? "text-white/80" : "text-gray-700"
  const toggleBg = dark ? "bg-white/5 hover:bg-white/10 text-white/50" : "bg-gray-100 hover:bg-gray-200 text-gray-500"

  return (
    <aside className={`w-64 flex flex-col border-r ${sidebarBg} transition-colors duration-300`}>
      <div className={`px-6 py-6 border-b ${dark ? "border-white/5" : "border-gray-200"}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm" style={{ fontFamily: "'Syne', sans-serif" }}>G</div>
          <div>
            <p className={`font-bold text-sm tracking-wide ${logoText}`} style={{ fontFamily: "'Syne', sans-serif" }}>GHARPAYY</p>
            <p className={`text-[10px] tracking-widest uppercase ${subText}`}>CRM System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => setPage(id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === id ? activeNav : inactiveNav}`}>
            <Icon size={16} />{label}
          </button>
        ))}
      </nav>

      {overdueLeads > 0 && (
        <div className="mx-3 mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <div className="flex items-center gap-2">
            <Bell size={14} className="text-amber-400" />
            <p className="text-xs text-amber-400 font-medium">{overdueLeads} overdue follow-up{overdueLeads > 1 ? "s" : ""}</p>
          </div>
          <p className={`text-[10px] mt-1 ml-5 ${subText}`}>Inactive for 24h+</p>
        </div>
      )}

      <div className={`px-4 py-4 border-t ${dark ? "border-white/5" : "border-gray-200"} space-y-3`}>
        <button onClick={toggle} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${toggleBg}`}>
          {dark ? <><Sun size={14} /> Switch to Light Mode</> : <><Moon size={14} /> Switch to Dark Mode</>}
        </button>
        <div className="flex items-center gap-3 px-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-pink-500 flex items-center justify-center text-xs font-bold text-white">A</div>
          <div>
            <p className={`text-xs font-medium ${agentText}`}>Admin</p>
            <p className={`text-[10px] ${subText}`}>Gharpayy CRM</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
