import { useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Bell, Home, Receipt, CreditCard, Settings,
  CheckCircle2, AlertCircle, Shield, TrendingUp, X,
} from "lucide-react"

const BCR_LOGO = "https://upload.wikimedia.org/wikipedia/commons/e/e1/BCR_logo.svg"
const AVATAR_SRC = "https://lh3.googleusercontent.com/aida-public/AB6AXuAJEbrnLEAUPhAe9ZB8zs_oRj74L22_jkr-unF9SKbsV5_AROT3C31oUSc1vljaoWu96Gywdi3dY4xJ-Ik-3dzAS-bMlUDIZSYv6a-xRpQftkC1Gv1K02UadYmJ1P5KcbaG8KZuzYGYZRJMh9vvy9lKUAm0Dtcs259UjiWgbz4jzr-z0CnW-UHp_mJ23SvlIEuD7QpdHTjfS4caJcRUNxcjkbRWa2DFh5Ew_AK-jJKrs1Pc4xOR5SG0Xmb6BYf469r61UYN6L88NZQ"

const navItems = [
  { icon: Home,       label: "Home",     to: "/" },
  { icon: Receipt,    label: "Payments", to: "/payments" },
  { icon: CreditCard, label: "Cards",    to: "/cards" },
  { icon: Settings,   label: "Settings", to: "/settings" },
] as const

const pageTitles: Record<string, string> = {
  "/":         "Dashboard",
  "/payments": "Payments",
  "/cards":    "Cards",
  "/settings": "Settings",
}

interface Notification {
  id: number
  title: string
  desc: string
  time: string
  read: boolean
  icon: typeof Bell
  color: string
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 1, title: "Payment received",    desc: "+$4,500.00 Salary Deposit",           time: "2h ago",  read: false, icon: CheckCircle2, color: "text-green-600"  },
  { id: 2, title: "Card used",           desc: "Apple Store · -$1,299.00",            time: "4h ago",  read: false, icon: CreditCard,   color: "text-primary"    },
  { id: 3, title: "Bill due soon",       desc: "Electricity bill due May 10",          time: "1d ago",  read: true,  icon: AlertCircle,  color: "text-amber-500"  },
  { id: 4, title: "New login detected",  desc: "Chrome on Windows · Bucharest, RO",   time: "2d ago",  read: true,  icon: Shield,       color: "text-red-600"    },
  { id: 5, title: "Savings milestone",   desc: "85% of Vacation goal reached!",        time: "3d ago",  read: true,  icon: TrendingUp,   color: "text-tertiary"   },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const pageTitle = pageTitles[location.pathname] ?? "BCR"

  const [notifOpen, setNotifOpen]     = useState(false)
  const [notifs, setNotifs]           = useState<Notification[]>(INITIAL_NOTIFICATIONS)

  const unread = notifs.filter(n => !n.read).length

  const markRead    = (id: number) => setNotifs(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))
  const markAllRead = ()           => setNotifs(ns => ns.map(n => ({ ...n, read: true })))
  const dismiss     = (id: number) => setNotifs(ns => ns.filter(n => n.id !== id))

  return (
    <div className="bg-background text-on-surface antialiased min-h-screen">

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col bg-white border-r border-slate-100 z-50">
        <div className="flex items-center h-16 px-6 border-b border-slate-100">
          <img src={BCR_LOGO} alt="BCR" className="h-8 w-auto" />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ icon: Icon, label, to }) => (
            <NavLink key={label} to={to} end={to === "/"}>
              {({ isActive }) => (
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer ${isActive ? "bg-primary text-white" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`}>
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="font-medium text-sm">{label}</span>
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9 border-2 border-primary-fixed shrink-0">
              <AvatarImage src={AVATAR_SRC} alt="User profile" />
              <AvatarFallback className="bg-primary-fixed text-primary text-xs font-bold">B</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-on-surface truncate">Bogdan Samu</p>
              <p className="text-xs text-on-surface-variant">Premium Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="md:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-100">
          <div className="flex justify-between items-center h-16 px-6">
            <div className="flex md:hidden items-center">
              <img src={BCR_LOGO} alt="BCR" className="h-7 w-auto" />
            </div>
            <p className="hidden md:block text-lg font-bold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>
              {pageTitle}
            </p>

            {/* Bell with badge */}
            <div className="relative">
              <Button variant="ghost" size="icon" className="rounded-full text-primary hover:bg-primary-fixed/30"
                onClick={() => setNotifOpen(true)}>
                <Bell className="w-5 h-5" />
              </Button>
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center pointer-events-none">
                  {unread}
                </span>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full px-6 pt-6 pb-28 md:pb-10 md:px-10 md:pt-8">
          <div className="max-w-sm mx-auto md:max-w-5xl md:mx-0">
            {children}
          </div>
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 bg-white/90 backdrop-blur-md border-t border-slate-100 shadow-[0_-4px_16px_rgba(0,82,204,0.04)] rounded-t-2xl">
        {navItems.map(({ icon: Icon, label, to }) => (
          <NavLink key={label} to={to} end={to === "/"}>
            {({ isActive }) => (
              <div className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all duration-150 active:scale-90 ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-400 hover:text-blue-600"}`}>
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium mt-0.5">{label}</span>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Notification drawer ── */}
      {notifOpen && (
        <div className="fixed inset-0 z-[70]" onClick={() => setNotifOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div
            className="absolute top-0 right-0 h-full w-80 bg-white shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="font-bold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Notifications</h3>
                <p className="text-xs text-on-surface-variant">{unread > 0 ? `${unread} unread` : "All caught up"}</p>
              </div>
              <div className="flex items-center gap-1">
                {unread > 0 && (
                  <button className="text-xs text-primary font-semibold px-2 py-1 rounded-lg hover:bg-primary/10"
                    onClick={markAllRead}>
                    Mark all read
                  </button>
                )}
                <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={() => setNotifOpen(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {notifs.length === 0 ? (
                <div className="p-10 flex flex-col items-center gap-2 text-center">
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                  <p className="font-semibold text-sm text-on-surface">All caught up!</p>
                  <p className="text-xs text-on-surface-variant">No new notifications</p>
                </div>
              ) : notifs.map((n, i) => (
                <div key={n.id}>
                  {i > 0 && <Separator />}
                  <div
                    className={`p-4 flex items-start gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${!n.read ? "bg-surface-container-low" : ""}`}
                    onClick={() => markRead(n.id)}
                  >
                    <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                      <n.icon className={`w-4 h-4 ${n.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-semibold text-sm text-on-surface">{n.title}</p>
                        {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">{n.desc}</p>
                      <p className="text-[10px] text-outline mt-1">{n.time}</p>
                    </div>
                    <button
                      className="text-outline hover:text-on-surface-variant shrink-0 ml-1 mt-0.5"
                      onClick={e => { e.stopPropagation(); dismiss(n.id) }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
