import { useState, useEffect } from "react"
import { useBalance } from "@/lib/balance-context"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Send,
  Receipt,
  QrCode,
  PlusCircle,
  ShoppingBag,
  ShoppingCart,
  Building2,
  TrendingUp,
  CreditCard,
  Eye,
  EyeOff,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Globe2,
  RefreshCw,
  Target,
  Plane,
  Shield,
  Home as HomeIcon,
  Car,
  Coffee,
  Tv,
  Phone,
  ChevronRight,
} from "lucide-react"

// ── Types ────────────────────────────────────────────────

interface Transaction {
  id: number
  icon: LucideIcon
  name: string
  date: string
  amount: string
  positive: boolean
  iconClass: string
  bgClass: string
  category: string
}

interface SavingsGoal {
  id: number
  name: string
  icon: LucideIcon
  target: number
  saved: number
  color: string
}

interface ExchangeRate {
  currency: string
  symbol: string
  rate: number
  change: number
  unit: string
}

// ── Helpers ──────────────────────────────────────────────

function fmt(amount: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(amount)
}

function fmtRate(rate: number, unit: string) {
  return `${rate.toFixed(4)} ${unit}`
}

function now() {
  return new Date().toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  })
}

// ── Initial data ─────────────────────────────────────────

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 1, icon: Car,          name: "Autoklass",          date: "Apr 25, 2026 • 11:20 AM", amount: "-€2.500,00",  positive: false, iconClass: "text-primary",   bgClass: "bg-surface-container",      category: "Shopping"      },
  { id: 2, icon: Coffee,       name: "Starbucks Romania",  date: "Apr 24, 2026 • 9:05 AM",  amount: "-€8,50",      positive: false, iconClass: "text-amber-600", bgClass: "bg-surface-container",      category: "Food"          },
  { id: 4, icon: Tv,           name: "YouTube Premium",    date: "Apr 18, 2026 • 12:00 PM", amount: "-€13,99",     positive: false, iconClass: "text-red-600",   bgClass: "bg-surface-container",      category: "Entertainment" },
  { id: 5, icon: ShoppingCart, name: "Kaufland România",   date: "Apr 16, 2026 • 6:45 PM",  amount: "-€143,70",    positive: false, iconClass: "text-primary",   bgClass: "bg-surface-container",      category: "Shopping"      },
  { id: 6, icon: Building2,    name: "Freelance Pay",      date: "Apr 15, 2026 • 3:00 PM",  amount: "+€850,00",    positive: true,  iconClass: "text-green-600", bgClass: "bg-surface-container-high", category: "Income"        },
  { id: 7, icon: ShoppingBag,  name: "Mega Image",         date: "Apr 13, 2026 • 8:30 PM",  amount: "-€37,20",     positive: false, iconClass: "text-secondary", bgClass: "bg-surface-container",      category: "Shopping"      },
  { id: 8, icon: Phone,        name: "Orange România",     date: "Apr 10, 2026 • 10:00 AM", amount: "-€15,00",     positive: false, iconClass: "text-orange-500",bgClass: "bg-surface-container",      category: "Utilities"     },
]

const INITIAL_GOALS: SavingsGoal[] = [
  { id: 1, name: "Vacation",       icon: Plane,   target: 20000,  saved: 15000,  color: "bg-tertiary"  },
  { id: 2, name: "Emergency Fund", icon: Shield,  target: 50000,  saved: 35000,  color: "bg-primary"   },
  { id: 3, name: "Land Saving",    icon: HomeIcon, target: 550000, saved: 550000, color: "bg-green-600" },
  { id: 4, name: "New Car",        icon: Car,     target: 200000, saved: 80000,  color: "bg-amber-500" },
]

const BILL_TYPES = ["Electricity", "Water", "Gas", "Internet", "Phone"]

const STATIC_ACCOUNTS = [
  { label: "Savings",    amount: 87_420.00,   suffix: "•• 7891", color: "from-[#1a7a4a] to-[#25a165]", icon: TrendingUp },
  { label: "Credit",     amount:  2_450.00,   suffix: "•• 8891", color: "from-[#1a1a2e] to-[#0f3460]", icon: CreditCard },
  { label: "Investment", amount: 835_599.58,  suffix: "•• 3310", color: "from-[#7c3aed] to-[#6d28d9]", icon: Globe2 },
]

const BASE_RATES: ExchangeRate[] = [
  { currency: "RON", symbol: "L",  rate: 4.9723, change: +0.0041, unit: "RON" },
  { currency: "USD", symbol: "$",  rate: 0.9132, change: -0.0018, unit: "€"   },
  { currency: "GBP", symbol: "£",  rate: 1.1692, change: +0.0031, unit: "€"   },
  { currency: "CHF", symbol: "₣",  rate: 1.0271, change: -0.0009, unit: "€"   },
]

// ── Component ─────────────────────────────────────────────

export function Home() {
  const { checkingBalance, setCheckingBalance } = useBalance()
  const balance = checkingBalance + 87_420.00 + 2_450.00 + 835_599.58
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [transactions, setTransactions]     = useState<Transaction[]>(INITIAL_TRANSACTIONS)
  const [showAll, setShowAll]               = useState(false)
  const [goals, setGoals]                   = useState<SavingsGoal[]>(INITIAL_GOALS)
  const [rates, setRates]                   = useState<ExchangeRate[]>(BASE_RATES)

  // Modal open states
  const [topUpOpen,  setTopUpOpen]  = useState(false)
  const [sendOpen,   setSendOpen]   = useState(false)
  const [billsOpen,  setBillsOpen]  = useState(false)
  const [scanOpen,   setScanOpen]   = useState(false)
  const [goalOpen,   setGoalOpen]   = useState(false)
  const [goalTarget, setGoalTarget] = useState<SavingsGoal | null>(null)
  const [newGoalOpen, setNewGoalOpen] = useState(false)

  // Form state
  const [topUpAmount, setTopUpAmount] = useState("")
  const [topUpError,  setTopUpError]  = useState("")
  const [sendRecipient, setSendRecipient] = useState("")
  const [sendAmount,    setSendAmount]    = useState("")
  const [sendError,     setSendError]     = useState("")
  const [billType,   setBillType]   = useState("Electricity")
  const [billAmount, setBillAmount] = useState("")
  const [billError,  setBillError]  = useState("")
  const [goalAmount, setGoalAmount] = useState("")
  const [goalError,  setGoalError]  = useState("")
  const [newGoalName,   setNewGoalName]   = useState("")
  const [newGoalTarget, setNewGoalTarget] = useState("")
  const [newGoalError,  setNewGoalError]  = useState("")

  // Live exchange rates
  useEffect(() => {
    const interval = setInterval(() => {
      setRates(prev => prev.map(r => ({
        ...r,
        rate: parseFloat((r.rate + (Math.random() - 0.5) * 0.002).toFixed(4)),
        change: parseFloat((r.change + (Math.random() - 0.5) * 0.001).toFixed(4)),
      })))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const addTx = (tx: Omit<Transaction, "id">) =>
    setTransactions(prev => [{ ...tx, id: Date.now() }, ...prev])

  const visibleTx = showAll ? transactions : transactions.slice(0, 3)

  // Spending breakdown (expenses only, by category)
  const spending = transactions
    .filter(t => !t.positive)
    .reduce<Record<string, number>>((acc, t) => {
      const val = parseFloat(t.amount.replace(/[^0-9.]/g, ""))
      acc[t.category] = (acc[t.category] ?? 0) + val
      return acc
    }, {})
  const totalSpend = Object.values(spending).reduce((a, b) => a + b, 0)

  const CATEGORY_COLORS: Record<string, string> = {
    Shopping: "bg-primary",
    Utilities: "bg-secondary",
    Entertainment: "bg-amber-500",
    Transport: "bg-green-600",
    Food: "bg-red-500",
    Other: "bg-slate-400",
  }

  // ── Handlers ──

  const handleTopUp = () => {
    const amount = parseFloat(topUpAmount)
    if (isNaN(amount) || amount <= 0) { setTopUpError("Enter a valid amount."); return }
    setCheckingBalance(b => b + amount)
    addTx({ icon: ArrowDownLeft, name: "Top-up", date: now(), amount: `+${fmt(amount)}`, positive: true, iconClass: "text-green-600", bgClass: "bg-surface-container-high", category: "Income" })
    setTopUpAmount(""); setTopUpError(""); setTopUpOpen(false)
  }

  const handleSend = () => {
    const amount = parseFloat(sendAmount)
    if (!sendRecipient.trim())             { setSendError("Enter a recipient name.");  return }
    if (isNaN(amount) || amount <= 0)      { setSendError("Enter a valid amount.");    return }
    if (amount > checkingBalance)          { setSendError("Insufficient balance.");    return }
    setCheckingBalance(b => b - amount)
    addTx({ icon: ArrowUpRight, name: `Transfer to ${sendRecipient}`, date: now(), amount: `-${fmt(amount)}`, positive: false, iconClass: "text-primary", bgClass: "bg-surface-container", category: "Other" })
    setSendRecipient(""); setSendAmount(""); setSendError(""); setSendOpen(false)
  }

  const handleBillPay = () => {
    const amount = parseFloat(billAmount)
    if (isNaN(amount) || amount <= 0)      { setBillError("Enter a valid amount.");   return }
    if (amount > checkingBalance)          { setBillError("Insufficient balance.");   return }
    setCheckingBalance(b => b - amount)
    addTx({ icon: Receipt, name: `${billType} Bill`, date: now(), amount: `-${fmt(amount)}`, positive: false, iconClass: "text-secondary", bgClass: "bg-surface-container", category: "Utilities" })
    setBillAmount(""); setBillError(""); setBillsOpen(false)
  }

  const openGoalFund = (goal: SavingsGoal) => {
    setGoalTarget(goal)
    setGoalAmount("")
    setGoalError("")
    setGoalOpen(true)
  }

  const handleGoalFund = () => {
    const amount = parseFloat(goalAmount)
    if (isNaN(amount) || amount <= 0)      { setGoalError("Enter a valid amount."); return }
    if (amount > checkingBalance)          { setGoalError("Insufficient balance."); return }
    if (!goalTarget) return
    setCheckingBalance(b => b - amount)
    setGoals(prev => prev.map(g => g.id === goalTarget.id ? { ...g, saved: Math.min(g.saved + amount, g.target) } : g))
    addTx({ icon: Target, name: `${goalTarget.name} Savings`, date: now(), amount: `-${fmt(amount)}`, positive: false, iconClass: "text-tertiary", bgClass: "bg-surface-container", category: "Savings" })
    setGoalOpen(false)
  }

  const handleNewGoal = () => {
    if (!newGoalName.trim())                                  { setNewGoalError("Enter a goal name."); return }
    const target = parseFloat(newGoalTarget)
    if (isNaN(target) || target <= 0)                         { setNewGoalError("Enter a valid target amount."); return }
    setGoals(prev => [...prev, { id: Date.now(), name: newGoalName, icon: Target, target, saved: 0, color: "bg-primary" }])
    setNewGoalName(""); setNewGoalTarget(""); setNewGoalError("")
    setNewGoalOpen(false)
  }

  return (
    <div className="space-y-6">

      {/* Welcome */}
      <section className="space-y-1">
        <p className="text-on-surface-variant text-xs font-semibold tracking-widest uppercase">Welcome back,</p>
        <h1 className="text-on-surface text-2xl font-bold" style={{ fontFamily: "Manrope, sans-serif" }}>Bogdan Samu</h1>
      </section>

      {/* ── My Accounts row ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>My Accounts</h2>
          <button className="text-xs text-primary font-semibold">Manage</button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
          {/* Checking — live balance from context */}
          <div className="flex-shrink-0 w-40 rounded-2xl bg-gradient-to-br from-[#003d9b] to-[#0047b3] p-4 text-white shadow-md">
            <div className="flex items-center justify-between mb-3">
              <Wallet className="w-4 h-4 opacity-80" />
              <span className="text-[10px] font-mono opacity-60">•• 4242</span>
            </div>
            <p className="text-[10px] uppercase tracking-widest opacity-70 mb-0.5">Checking</p>
            <p className="font-bold text-sm" style={{ fontFamily: "Manrope, sans-serif" }}>{fmt(checkingBalance)}</p>
          </div>
          {STATIC_ACCOUNTS.map(acc => {
            const Icon = acc.icon
            return (
              <div key={acc.label} className={`flex-shrink-0 w-40 rounded-2xl bg-gradient-to-br ${acc.color} p-4 text-white shadow-md`}>
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-4 h-4 opacity-80" />
                  <span className="text-[10px] font-mono opacity-60">{acc.suffix}</span>
                </div>
                <p className="text-[10px] uppercase tracking-widest opacity-70 mb-0.5">{acc.label}</p>
                <p className="font-bold text-sm" style={{ fontFamily: "Manrope, sans-serif" }}>{fmt(acc.amount)}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Two-column on desktop, single on mobile */}
      <div className="md:grid md:grid-cols-5 md:gap-6 space-y-6 md:space-y-0">

        {/* ── Left column ── */}
        <div className="md:col-span-3 space-y-6">

          {/* Balance card */}
          <Card className="relative overflow-hidden bg-primary-container rounded-3xl border-0 text-white shadow-[0_16px_32px_rgba(0,82,204,0.15)]">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-secondary/20 rounded-full blur-3xl pointer-events-none" />
            <CardContent className="relative z-10 p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-white/70 text-xs font-semibold tracking-widest uppercase">Total Balance</p>
                  <p className="text-3xl font-bold tracking-tight transition-all" style={{ fontFamily: "Manrope, sans-serif" }}>
                    {balanceVisible ? fmt(balance) : "••••••"}
                  </p>
                  <p className="text-white/50 text-xs">+€5.350 this month</p>
                </div>
                <Button variant="ghost" size="icon" className="text-white/60 hover:bg-white/10 hover:text-white"
                  onClick={() => setBalanceVisible(v => !v)}>
                  {balanceVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </Button>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-secondary-container border-2 border-primary-container flex items-center justify-center">
                    <CreditCard className="w-3.5 h-3.5 text-on-secondary-container" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-tertiary-fixed border-2 border-primary-container flex items-center justify-center">
                    <Wallet className="w-3.5 h-3.5 text-on-tertiary-fixed" />
                  </div>
                </div>
                <p className="text-xs font-semibold text-white/80">4 Active Accounts</p>
              </div>
            </CardContent>
          </Card>

          {/* Quick actions */}
          <section>
            <h2 className="text-base font-semibold text-on-surface mb-3" style={{ fontFamily: "Manrope, sans-serif" }}>Quick Actions</h2>
            <div className="grid grid-cols-4 gap-4">
              {[
                { icon: Send,       label: "Send",   onClick: () => { setSendError(""); setSendOpen(true) } },
                { icon: Receipt,    label: "Bills",  onClick: () => { setBillError(""); setBillsOpen(true) } },
                { icon: QrCode,     label: "Scan",   onClick: () => setScanOpen(true) },
                { icon: PlusCircle, label: "Top-up", onClick: () => { setTopUpError(""); setTopUpOpen(true) } },
              ].map(({ icon: Icon, label, onClick }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                  <Button variant="outline" className="w-14 h-14 rounded-2xl shadow-sm border-slate-100 bg-white p-0 text-primary-container hover:bg-surface-container-low active:scale-95 transition-transform"
                    onClick={onClick}>
                    <Icon className="w-5 h-5" />
                  </Button>
                  <span className="text-[11px] font-semibold text-on-surface-variant">{label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Exchange rates */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Exchange Rates</h2>
              <span className="flex items-center gap-1 text-[10px] text-green-600 font-semibold">
                <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: "3s" }} /> Live
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {rates.map(r => (
                <Card key={r.currency} className="rounded-xl border-slate-100 shadow-none">
                  <CardContent className="p-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-on-surface">{r.symbol} {r.currency}</p>
                      <p className="text-[11px] text-on-surface-variant">
                          {r.currency === "RON" ? "1 €" : `1 ${r.symbol}`} = {fmtRate(r.rate, r.unit)}
                        </p>
                    </div>
                    <Badge variant="outline" className={`text-[10px] h-5 px-1.5 ${r.change >= 0 ? "text-green-600 border-green-200 bg-green-50" : "text-red-600 border-red-200 bg-red-50"}`}>
                      {r.change >= 0 ? "+" : ""}{r.change.toFixed(4)}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Spending analytics */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Spending This Month</h2>
            <Card className="rounded-2xl border-slate-100 shadow-none">
              <CardContent className="p-4 space-y-3">
                {Object.entries(spending).map(([cat, amount]) => {
                  const pct = totalSpend > 0 ? (amount / totalSpend) * 100 : 0
                  const barColor = CATEGORY_COLORS[cat] ?? "bg-slate-400"
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium text-on-surface">{cat}</span>
                        <span className="text-xs font-bold text-on-surface">{fmt(amount)} <span className="font-normal text-on-surface-variant">({pct.toFixed(0)}%)</span></span>
                      </div>
                      <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
                <div className="pt-1 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs font-semibold text-on-surface-variant">Total Spent</span>
                  <span className="text-sm font-bold text-on-surface">{fmt(totalSpend)}</span>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        {/* ── Right column ── */}
        <div className="md:col-span-2 space-y-6">

          {/* Recent activity */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Recent Activity</h2>
              <Button variant="link" className="text-primary-container text-xs font-semibold p-0 h-auto"
                onClick={() => setShowAll(v => !v)}>
                {showAll ? "Show Less" : "See All"}
              </Button>
            </div>
            <div className="space-y-3">
              {visibleTx.map(({ id, icon: Icon, name, date, amount, positive, iconClass, bgClass }) => (
                <Card key={id} className="rounded-xl border-slate-100 shadow-none">
                  <CardContent className="p-3 flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full ${bgClass} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-5 h-5 ${iconClass}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-on-surface truncate">{name}</p>
                      <p className="text-xs text-on-surface-variant">{date}</p>
                    </div>
                    <p className={`font-bold text-sm shrink-0 ${positive ? "text-green-600" : "text-on-surface"}`}>{amount}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Savings goals */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Savings Goals</h2>
              <button className="text-xs text-primary font-semibold" onClick={() => { setNewGoalName(""); setNewGoalTarget(""); setNewGoalError(""); setNewGoalOpen(true) }}>+ New Goal</button>
            </div>
            <div className="space-y-3">
              {goals.map(g => {
                const pct = Math.min((g.saved / g.target) * 100, 100)
                const Icon = g.icon
                return (
                  <Card key={g.id} className="rounded-xl border-slate-100 shadow-none">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${g.color} flex items-center justify-center shrink-0`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <p className="font-semibold text-sm text-on-surface">{g.name}</p>
                            <p className="text-xs font-bold text-on-surface">{pct.toFixed(0)}%</p>
                          </div>
                          <p className="text-[11px] text-on-surface-variant">{fmt(g.saved)} of {fmt(g.target)}</p>
                        </div>
                      </div>
                      <Progress value={pct} className={`h-1.5 [&>div]:${g.color}`} />
                      <button
                        className="w-full text-xs text-primary font-semibold py-1.5 rounded-lg border border-slate-200 hover:bg-surface-container-low transition-colors flex items-center justify-center gap-1"
                        onClick={() => openGoalFund(g)}
                      >
                        Add Funds <ChevronRight className="w-3 h-3" />
                      </button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>
        </div>
      </div>

      {/* ══════════════════════════════════════════ MODALS ══════════════════════════════════════════ */}

      {/* Top-up */}
      <Dialog open={topUpOpen} onOpenChange={open => { setTopUpOpen(open); if (!open) { setTopUpAmount(""); setTopUpError("") } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Add Funds</DialogTitle>
            <DialogDescription>Enter the amount you'd like to add to your account.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="topup-amount">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">€</span>
                <Input id="topup-amount" type="number" min="0" step="0.01" placeholder="0.00" className="pl-7"
                  value={topUpAmount} onChange={e => { setTopUpAmount(e.target.value); setTopUpError("") }}
                  onKeyDown={e => e.key === "Enter" && handleTopUp()} autoFocus />
              </div>
              {topUpError && <p className="text-xs text-destructive">{topUpError}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-on-surface-variant">Quick amounts</Label>
              <div className="flex gap-2">
                {[50, 100, 200, 500].map(amt => (
                  <button key={amt} onClick={() => { setTopUpAmount(String(amt)); setTopUpError("") }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${topUpAmount === String(amt) ? "bg-primary text-white border-primary" : "border-slate-200 text-on-surface-variant hover:border-primary/40 hover:text-primary"}`}>
                    €{amt}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTopUpOpen(false)}>Cancel</Button>
            <Button onClick={handleTopUp}>Add Funds</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Money */}
      <Dialog open={sendOpen} onOpenChange={open => { setSendOpen(open); if (!open) { setSendRecipient(""); setSendAmount(""); setSendError("") } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Send Money</DialogTitle>
            <DialogDescription>Transfer funds to another account instantly.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="send-recipient">Recipient</Label>
              <Input id="send-recipient" placeholder="Name or account number"
                value={sendRecipient} onChange={e => { setSendRecipient(e.target.value); setSendError("") }} autoFocus />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="send-amount">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">€</span>
                <Input id="send-amount" type="number" min="0" step="0.01" placeholder="0.00" className="pl-7"
                  value={sendAmount} onChange={e => { setSendAmount(e.target.value); setSendError("") }}
                  onKeyDown={e => e.key === "Enter" && handleSend()} />
              </div>
            </div>
            {sendError && <p className="text-xs text-destructive">{sendError}</p>}
            <p className="text-xs text-on-surface-variant">Available: <span className="font-semibold text-on-surface">{fmt(checkingBalance)}</span></p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendOpen(false)}>Cancel</Button>
            <Button onClick={handleSend}>Send Money</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pay a Bill */}
      <Dialog open={billsOpen} onOpenChange={open => { setBillsOpen(open); if (!open) { setBillAmount(""); setBillError("") } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Pay a Bill</DialogTitle>
            <DialogDescription>Select a bill category and enter the amount.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <div className="flex flex-wrap gap-2">
                {BILL_TYPES.map(type => (
                  <button key={type} onClick={() => setBillType(type)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors ${billType === type ? "bg-primary text-white border-primary" : "border-slate-200 text-on-surface-variant hover:border-primary/40 hover:text-primary"}`}>
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bill-amount">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">€</span>
                <Input id="bill-amount" type="number" min="0" step="0.01" placeholder="0.00" className="pl-7"
                  value={billAmount} onChange={e => { setBillAmount(e.target.value); setBillError("") }}
                  onKeyDown={e => e.key === "Enter" && handleBillPay()} autoFocus />
              </div>
              {billError && <p className="text-xs text-destructive">{billError}</p>}
            </div>
            <p className="text-xs text-on-surface-variant">Available: <span className="font-semibold text-on-surface">{fmt(checkingBalance)}</span></p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBillsOpen(false)}>Cancel</Button>
            <Button onClick={handleBillPay}>Pay Bill</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Scan QR */}
      <Dialog open={scanOpen} onOpenChange={setScanOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Scan QR Code</DialogTitle>
            <DialogDescription>Point your camera at a QR code to make a payment.</DialogDescription>
          </DialogHeader>
          <div className="py-6 flex flex-col items-center gap-3">
            <div className="w-52 h-52 rounded-2xl bg-surface-container-low border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-3">
              <QrCode className="w-20 h-20 text-outline-variant" />
              <p className="text-xs text-on-surface-variant text-center px-4">Camera access not available in demo mode</p>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" variant="outline" onClick={() => setScanOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add to Goal */}
      <Dialog open={goalOpen} onOpenChange={open => { setGoalOpen(open); if (!open) { setGoalAmount(""); setGoalError("") } }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>
              {goalTarget ? `Fund: ${goalTarget.name}` : "Add Funds"}
            </DialogTitle>
            <DialogDescription>
              {goalTarget && `${fmt(goalTarget.saved)} saved of ${fmt(goalTarget.target)} goal.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="goal-amount">Amount to Add</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">€</span>
                <Input id="goal-amount" type="number" min="0" step="0.01" placeholder="0.00" className="pl-7" autoFocus
                  value={goalAmount} onChange={e => { setGoalAmount(e.target.value); setGoalError("") }} />
              </div>
              {goalError && <p className="text-xs text-destructive">{goalError}</p>}
            </div>
            <div className="flex gap-2">
              {[25, 50, 100, 250].map(v => (
                <button key={v} onClick={() => { setGoalAmount(String(v)); setGoalError("") }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${goalAmount === String(v) ? "bg-primary text-white border-primary" : "border-slate-200 text-on-surface-variant hover:border-primary/40"}`}>
                  €{v}
                </button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGoalOpen(false)}>Cancel</Button>
            <Button onClick={handleGoalFund}>Add Funds</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Goal */}
      <Dialog open={newGoalOpen} onOpenChange={open => { setNewGoalOpen(open); if (!open) { setNewGoalName(""); setNewGoalTarget(""); setNewGoalError("") } }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>New Savings Goal</DialogTitle>
            <DialogDescription>Create a new savings target to work towards.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="ng-name">Goal Name</Label>
              <Input id="ng-name" placeholder="e.g. New Phone" autoFocus value={newGoalName} onChange={e => { setNewGoalName(e.target.value); setNewGoalError("") }} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ng-target">Target Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">€</span>
                <Input id="ng-target" type="number" min="0" placeholder="0.00" className="pl-7"
                  value={newGoalTarget} onChange={e => { setNewGoalTarget(e.target.value); setNewGoalError("") }} />
              </div>
            </div>
            {newGoalError && <p className="text-xs text-destructive">{newGoalError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewGoalOpen(false)}>Cancel</Button>
            <Button onClick={handleNewGoal}>Create Goal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
