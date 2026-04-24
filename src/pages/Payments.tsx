import { useState, useMemo } from "react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Plus,
  Tv,
  Zap,
  Phone,
  Building2,
  Trash2,
  CheckCircle2,
  Calendar,
  RefreshCw,
  Car,
  Wifi,
  Search,
  ArrowUpDown,
  Receipt,
  AlertCircle,
  TrendingDown,
} from "lucide-react"

// ── Types ─────────────────────────────────────────────────

interface ScheduledPayment {
  id: number
  recipient: string
  amount: number
  dueDate: string
  category: string
  icon: LucideIcon
  status: "upcoming" | "overdue"
  recurring: boolean
}

interface PaymentRecord {
  id: number
  recipient: string
  amount: number
  date: string
  icon: LucideIcon
  category: string
}

// ── Data ──────────────────────────────────────────────────

const INITIAL_SCHEDULED: ScheduledPayment[] = [
  { id: 1, recipient: "Rent",       amount: 850.00,  dueDate: "Apr 24, 2026", category: "Housing",      icon: Building2, status: "overdue",  recurring: true  },
  { id: 2, recipient: "Netflix",    amount: 15.99,   dueDate: "May 5, 2026",  category: "Subscription", icon: Tv,        status: "upcoming", recurring: true  },
  { id: 3, recipient: "Electricity",amount: 120.00,  dueDate: "May 10, 2026", category: "Utility",      icon: Zap,       status: "upcoming", recurring: false },
  { id: 4, recipient: "Phone Plan", amount: 45.00,   dueDate: "May 15, 2026", category: "Subscription", icon: Phone,     status: "upcoming", recurring: true  },
]

const INITIAL_HISTORY: PaymentRecord[] = [
  { id: 1, recipient: "Rent",        amount: 850.00, date: "Apr 1, 2026",  icon: Building2, category: "Housing"      },
  { id: 2, recipient: "Netflix",     amount: 15.99,  date: "Apr 5, 2026",  icon: Tv,        category: "Subscription" },
  { id: 3, recipient: "Electricity", amount: 98.50,  date: "Apr 10, 2026", icon: Zap,       category: "Utility"      },
  { id: 4, recipient: "Phone Plan",  amount: 45.00,  date: "Apr 15, 2026", icon: Phone,     category: "Subscription" },
  { id: 5, recipient: "Internet",    amount: 49.99,  date: "Apr 20, 2026", icon: Wifi,      category: "Utility"      },
]

const CATEGORIES = ["Housing", "Utility", "Subscription", "Insurance", "Transport", "Other"]

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Housing:      Building2,
  Utility:      Zap,
  Subscription: Tv,
  Insurance:    RefreshCw,
  Transport:    Car,
  Other:        Calendar,
}

type SortKey = "newest" | "oldest" | "highest" | "lowest"

// ── Helpers ───────────────────────────────────────────────

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)
}

function nowDate() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

// ── Component ─────────────────────────────────────────────

export function Payments() {
  const [scheduled, setScheduled] = useState<ScheduledPayment[]>(INITIAL_SCHEDULED)
  const [history, setHistory]     = useState<PaymentRecord[]>(INITIAL_HISTORY)
  const [payingId, setPayingId]   = useState<number | null>(null)
  const [payingAll, setPayingAll] = useState(false)
  const [newOpen,   setNewOpen]   = useState(false)

  // Receipt modal
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [receipt,     setReceipt]     = useState<PaymentRecord | null>(null)

  // Search & sort
  const [search, setSearch]   = useState("")
  const [sort,   setSort]     = useState<SortKey>("newest")
  const [showSort, setShowSort] = useState(false)

  // New payment form
  const [recipient,  setRecipient]  = useState("")
  const [amount,     setAmount]     = useState("")
  const [dueDate,    setDueDate]    = useState("")
  const [category,   setCategory]   = useState("Utility")
  const [recurring,  setRecurring]  = useState(false)
  const [formError,  setFormError]  = useState("")

  const totalDue    = scheduled.reduce((s, p) => s + p.amount, 0)
  const overdueList = scheduled.filter(p => p.status === "overdue")
  const overdueCount = overdueList.length

  // Filtered + sorted history
  const filteredHistory = useMemo(() => {
    let h = history.filter(p =>
      p.recipient.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    )
    if (sort === "newest")  h = [...h].sort((a, b) => b.id - a.id)
    if (sort === "oldest")  h = [...h].sort((a, b) => a.id - b.id)
    if (sort === "highest") h = [...h].sort((a, b) => b.amount - a.amount)
    if (sort === "lowest")  h = [...h].sort((a, b) => a.amount - b.amount)
    return h
  }, [history, search, sort])

  // Category spending summary
  const categoryTotals = useMemo(() => {
    return history.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] ?? 0) + p.amount
      return acc
    }, {})
  }, [history])

  // ── Handlers ──

  const completePayment = (payment: ScheduledPayment) => {
    const record: PaymentRecord = {
      id: Date.now(),
      recipient: payment.recipient,
      amount: payment.amount,
      date: nowDate(),
      icon: payment.icon,
      category: payment.category,
    }
    setHistory(h => [record, ...h])
    setScheduled(s => s.filter(p => p.id !== payment.id))
    setReceipt(record)
    setReceiptOpen(true)
  }

  const payNow = (id: number) => {
    const payment = scheduled.find(p => p.id === id)
    if (!payment || payingId !== null) return
    setPayingId(id)
    setTimeout(() => {
      completePayment(payment)
      setPayingId(null)
    }, 900)
  }

  const payAllOverdue = () => {
    if (overdueList.length === 0 || payingAll) return
    setPayingAll(true)
    setTimeout(() => {
      const records: PaymentRecord[] = overdueList.map(p => ({
        id: Date.now() + p.id,
        recipient: p.recipient,
        amount: p.amount,
        date: nowDate(),
        icon: p.icon,
        category: p.category,
      }))
      setHistory(h => [...records, ...h])
      setScheduled(s => s.filter(p => p.status !== "overdue"))
      setPayingAll(false)
    }, 1200)
  }

  const cancelPayment = (id: number) =>
    setScheduled(s => s.filter(p => p.id !== id))

  const handleSchedule = () => {
    const amt = parseFloat(amount)
    if (!recipient.trim())      { setFormError("Enter a recipient."); return }
    if (isNaN(amt) || amt <= 0) { setFormError("Enter a valid amount."); return }
    if (!dueDate)               { setFormError("Pick a due date."); return }

    const IconComp = CATEGORY_ICONS[category] ?? Calendar
    const formatted = new Date(dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

    setScheduled(s => [{
      id: Date.now(), recipient, amount: amt, dueDate: formatted,
      category, icon: IconComp, status: "upcoming", recurring,
    }, ...s])

    setRecipient(""); setAmount(""); setDueDate("")
    setCategory("Utility"); setRecurring(false); setFormError("")
    setNewOpen(false)
  }

  const resetNew = () => {
    setRecipient(""); setAmount(""); setDueDate("")
    setCategory("Utility"); setRecurring(false); setFormError("")
  }

  const SORT_LABELS: Record<SortKey, string> = {
    newest: "Newest first", oldest: "Oldest first",
    highest: "Highest amount", lowest: "Lowest amount",
  }

  return (
    <div className="space-y-6">

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="rounded-2xl border-slate-100 shadow-none">
          <CardContent className="p-4 space-y-0.5">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Scheduled</p>
            <p className="text-2xl font-bold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>{scheduled.length}</p>
            <p className="text-[11px] text-on-surface-variant">payments</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-100 shadow-none">
          <CardContent className="p-4 space-y-0.5">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Total Due</p>
            <p className="text-2xl font-bold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>{fmt(totalDue)}</p>
            <p className="text-[11px] text-on-surface-variant">this month</p>
          </CardContent>
        </Card>
        <Card className={`rounded-2xl shadow-none ${overdueCount > 0 ? "border-red-200 bg-red-50/50" : "border-slate-100"}`}>
          <CardContent className="p-4 space-y-0.5">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Overdue</p>
            <p className={`text-2xl font-bold ${overdueCount > 0 ? "text-red-600" : "text-on-surface"}`} style={{ fontFamily: "Manrope, sans-serif" }}>{overdueCount}</p>
            <p className="text-[11px] text-on-surface-variant">late</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue alert + bulk pay */}
      {overdueCount > 0 && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <p className="text-xs text-red-700 flex-1">
            You have {overdueCount} overdue payment{overdueCount > 1 ? "s" : ""} totalling <strong>{fmt(overdueList.reduce((s, p) => s + p.amount, 0))}</strong>.
          </p>
          <Button size="sm" className={`h-7 text-xs shrink-0 ${payingAll ? "bg-green-600 hover:bg-green-600" : "bg-red-600 hover:bg-red-700"}`}
            onClick={payAllOverdue} disabled={payingAll}>
            {payingAll ? <><CheckCircle2 className="w-3 h-3 mr-1" /> Paid!</> : "Pay All"}
          </Button>
        </div>
      )}

      {/* Scheduled payments */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Scheduled</h2>
          <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => { resetNew(); setNewOpen(true) }}>
            <Plus className="w-3.5 h-3.5" /> New Payment
          </Button>
        </div>

        {scheduled.length === 0 ? (
          <Card className="rounded-xl border-slate-100 shadow-none">
            <CardContent className="p-8 flex flex-col items-center gap-2 text-center">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
              <p className="font-semibold text-sm text-on-surface">All caught up!</p>
              <p className="text-xs text-on-surface-variant">No scheduled payments.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {scheduled.map(p => {
              const isPaying = payingId === p.id
              const overdue  = p.status === "overdue"
              return (
                <Card key={p.id} className={`rounded-xl shadow-none transition-all ${overdue ? "border-red-200 bg-red-50/40" : "border-slate-100"}`}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${overdue ? "bg-red-100" : "bg-surface-container"}`}>
                        <p.icon className={`w-5 h-5 ${overdue ? "text-red-600" : "text-primary"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm text-on-surface">{p.recipient}</p>
                          {p.recurring && <Badge variant="secondary" className="text-[10px] h-4 px-1.5 py-0">Recurring</Badge>}
                          {overdue    && <Badge className="text-[10px] h-4 px-1.5 py-0 bg-red-100 text-red-700 hover:bg-red-100">Overdue</Badge>}
                        </div>
                        <p className="text-xs text-on-surface-variant">{p.category} · Due {p.dueDate}</p>
                      </div>
                      <p className="font-bold text-sm text-on-surface shrink-0">{fmt(p.amount)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className={`flex-1 h-8 text-xs gap-1.5 transition-all ${isPaying ? "bg-green-600 hover:bg-green-600" : ""}`}
                        onClick={() => payNow(p.id)} disabled={isPaying}>
                        {isPaying ? <><CheckCircle2 className="w-3.5 h-3.5" /> Paid!</> : "Pay Now"}
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-destructive hover:bg-red-50 hover:text-red-700 border-slate-200"
                        onClick={() => cancelPayment(p.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      <Separator />

      {/* Category spending summary */}
      {Object.keys(categoryTotals).length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Spending by Category</h2>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(categoryTotals).map(([cat, total]) => {
              const CatIcon = CATEGORY_ICONS[cat] ?? Calendar
              return (
                <Card key={cat} className="rounded-xl border-slate-100 shadow-none">
                  <CardContent className="p-3 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                      <CatIcon className="w-4 h-4 text-on-surface-variant" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-on-surface truncate">{cat}</p>
                      <p className="text-[11px] text-primary font-bold">{fmt(total)}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      )}

      {/* Payment history */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Payment History</h2>
          <div className="flex items-center gap-2">
            <TrendingDown className="w-3.5 h-3.5 text-on-surface-variant" />
            <span className="text-[11px] text-on-surface-variant font-semibold">{fmt(history.reduce((s, p) => s + p.amount, 0))} total</span>
          </div>
        </div>

        {/* Search & sort bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-on-surface-variant" />
            <Input placeholder="Search payments…" className="pl-9 h-9 text-xs"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="relative">
            <Button variant="outline" size="sm" className="h-9 text-xs gap-1.5 border-slate-200"
              onClick={() => setShowSort(v => !v)}>
              <ArrowUpDown className="w-3 h-3" />
              <span className="hidden sm:inline">{SORT_LABELS[sort]}</span>
            </Button>
            {showSort && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-slate-100 rounded-xl shadow-lg z-10 py-1 min-w-[160px]">
                {(Object.keys(SORT_LABELS) as SortKey[]).map(key => (
                  <button key={key} className={`w-full text-left px-4 py-2 text-xs hover:bg-surface-container-low transition-colors ${sort === key ? "font-semibold text-primary" : "text-on-surface"}`}
                    onClick={() => { setSort(key); setShowSort(false) }}>
                    {SORT_LABELS[key]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <Card className="rounded-xl border-slate-100 shadow-none">
            <CardContent className="p-8 flex flex-col items-center gap-2 text-center">
              <Search className="w-8 h-8 text-outline-variant" />
              <p className="font-semibold text-sm text-on-surface">No results</p>
              <p className="text-xs text-on-surface-variant">Try a different search term.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map(p => (
              <Card key={p.id} className="rounded-xl border-slate-100 shadow-none cursor-pointer hover:bg-surface-container-low transition-colors"
                onClick={() => { setReceipt(p); setReceiptOpen(true) }}>
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                    <p.icon className="w-5 h-5 text-on-surface-variant" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-on-surface truncate">{p.recipient}</p>
                    <p className="text-xs text-on-surface-variant">{p.category} · {p.date}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    <p className="font-bold text-sm text-on-surface">{fmt(p.amount)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* ── New Payment Modal ── */}
      <Dialog open={newOpen} onOpenChange={open => { setNewOpen(open); if (!open) resetNew() }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Schedule Payment</DialogTitle>
            <DialogDescription>Add a bill or transfer to your upcoming payments.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="pay-recipient">Recipient</Label>
              <Input id="pay-recipient" placeholder="Name or company" autoFocus
                value={recipient} onChange={e => { setRecipient(e.target.value); setFormError("") }} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-amount">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">$</span>
                <Input id="pay-amount" type="number" min="0" step="0.01" placeholder="0.00" className="pl-7"
                  value={amount} onChange={e => { setAmount(e.target.value); setFormError("") }} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-date">Due Date</Label>
              <Input id="pay-date" type="date" value={dueDate} onChange={e => { setDueDate(e.target.value); setFormError("") }} />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setCategory(c)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${category === c ? "bg-primary text-white border-primary" : "border-slate-200 text-on-surface-variant hover:border-primary/40 hover:text-primary"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="recurring" checked={recurring} onCheckedChange={setRecurring} />
              <Label htmlFor="recurring" className="cursor-pointer text-sm">Recurring monthly</Label>
            </div>
            {formError && <p className="text-xs text-destructive">{formError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button onClick={handleSchedule}>Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Receipt Modal ── */}
      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Payment Receipt</DialogTitle>
          </DialogHeader>
          {receipt && (
            <div className="space-y-4 py-2">
              <div className="flex flex-col items-center gap-2 py-4 bg-green-50 rounded-2xl border border-green-100">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
                <p className="font-bold text-lg text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>{fmt(receipt.amount)}</p>
                <p className="text-xs text-on-surface-variant">Payment Successful</p>
              </div>
              <div className="space-y-2">
                {[
                  ["Recipient", receipt.recipient],
                  ["Category", receipt.category],
                  ["Date", receipt.date],
                  ["Status", "Completed"],
                  ["Reference", `BCR${Math.floor(Math.random() * 9000000 + 1000000)}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center text-sm">
                    <span className="text-on-surface-variant">{label}</span>
                    <span className={`font-semibold ${label === "Status" ? "text-green-600" : "text-on-surface"}`}>{value}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-surface-container-low p-3 flex items-start gap-2">
                <Receipt className="w-4 h-4 text-on-surface-variant shrink-0 mt-0.5" />
                <p className="text-xs text-on-surface-variant">A confirmation has been sent to your registered email address.</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button className="w-full" onClick={() => setReceiptOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
