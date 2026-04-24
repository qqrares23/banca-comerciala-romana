import { useState, useEffect } from "react"
import { useBalance } from "@/lib/balance-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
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
  Eye,
  EyeOff,
  Snowflake,
  AlertTriangle,
  Settings2,
  ShoppingBag,
  Zap,
  Building2,
  Copy,
  Check,
  CreditCard as CreditCardIcon,
  ArrowDownLeft,
  Lock,
  Globe,
  Wifi,
  Smartphone,
  Star,
  Gift,
  Key,
  CheckCircle2,
  RefreshCw,
  Download,
} from "lucide-react"

const BCR_LOGO = "https://upload.wikimedia.org/wikipedia/commons/e/e1/BCR_logo.svg"

// ── Types ─────────────────────────────────────────────────

interface BankCard {
  id: number
  type: "debit" | "credit"
  label: string
  holder: string
  maskedNumber: string
  fullNumber: string
  expiry: string
  cvv: string
  balance: number
  limit?: number
  gradient: string
  brand: "visa" | "mastercard"
}

interface CardTx {
  id: number
  name: string
  date: string
  amount: number
  icon: typeof ShoppingBag
}

interface CardFeatures {
  onlinePayments: boolean
  contactless: boolean
  international: boolean
  atmWithdrawal: boolean
}

// ── Data ──────────────────────────────────────────────────

const INITIAL_CARDS: BankCard[] = [
  {
    id: 1, type: "debit", label: "Main Debit", holder: "Bogdan Samu",
    maskedNumber: "•••• •••• •••• 4242", fullNumber: "4532 1234 5678 4242",
    expiry: "06/27", cvv: "123", balance: 24_850.42,
    gradient: "from-[#003d9b] via-[#0047b3] to-[#5e4db9]", brand: "visa",
  },
  {
    id: 2, type: "credit", label: "BCR Gold Credit", holder: "Bogdan Samu",
    maskedNumber: "•••• •••• •••• 8891", fullNumber: "5421 9876 5432 8891",
    expiry: "12/28", cvv: "456", balance: 2_450.00, limit: 10_000,
    gradient: "from-[#1a1a2e] via-[#16213e] to-[#0f3460]", brand: "mastercard",
  },
]

const CARD_TRANSACTIONS: CardTx[] = [
  { id: 1, name: "Apple Store",    date: "Apr 24, 2026 · 2:45 PM",  amount: -1299.00, icon: ShoppingBag },
  { id: 2, name: "Salary Deposit", date: "Apr 20, 2026 · 8:00 AM",  amount:  4500.00, icon: Building2   },
  { id: 3, name: "Utility Bill",   date: "Apr 22, 2026 · 10:15 AM", amount:   -84.50, icon: Zap         },
  { id: 4, name: "Top-up",         date: "Apr 18, 2026 · 3:00 PM",  amount:   200.00, icon: ArrowDownLeft },
]

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Math.abs(n))
}

function generateVirtualNumber() {
  const groups = Array.from({ length: 4 }, () => Math.floor(1000 + Math.random() * 9000))
  return groups.join(" ")
}

// ── Component ─────────────────────────────────────────────

export function Cards() {
  const { checkingBalance } = useBalance()
  const [cards, setCards]             = useState<BankCard[]>(INITIAL_CARDS)

  // Keep debit card balance in sync with context
  useEffect(() => {
    setCards(prev => prev.map(c => c.id === 1 ? { ...c, balance: checkingBalance } : c))
  }, [checkingBalance])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [frozenIds, setFrozenIds]     = useState<Set<number>>(new Set())
  const [showNumber, setShowNumber]   = useState(false)
  const [showCvv, setShowCvv]         = useState(false)
  const [copied, setCopied]           = useState(false)

  // Per-card features
  const [featuresMap, setFeaturesMap] = useState<Record<number, CardFeatures>>({
    1: { onlinePayments: true,  contactless: true,  international: false, atmWithdrawal: true  },
    2: { onlinePayments: true,  contactless: true,  international: true,  atmWithdrawal: false },
  })

  // Rewards
  const [points, setPoints]             = useState(12_450)
  const [redeemOpen, setRedeemOpen]     = useState(false)
  const [redeemAmount, setRedeemAmount] = useState("")
  const [redeemError, setRedeemError]   = useState("")
  const [redeemSuccess, setRedeemSuccess] = useState(false)

  // Virtual card
  const [virtualOpen, setVirtualOpen]     = useState(false)
  const [virtualNumber, setVirtualNumber] = useState("")
  const [virtualCopied, setVirtualCopied] = useState(false)

  // PIN change
  const [pinOpen,    setPinOpen]    = useState(false)
  const [curPin,     setCurPin]     = useState("")
  const [newPin,     setNewPin]     = useState("")
  const [confPin,    setConfPin]    = useState("")
  const [pinError,   setPinError]   = useState("")
  const [pinSuccess, setPinSuccess] = useState(false)

  // Modals
  const [limitOpen,  setLimitOpen]  = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [newLimit,   setNewLimit]   = useState("")
  const [limitError, setLimitError] = useState("")

  const card     = cards[selectedIdx]
  const isFrozen = frozenIds.has(card.id)
  const features = featuresMap[card.id] ?? { onlinePayments: true, contactless: true, international: false, atmWithdrawal: true }

  const selectCard = (i: number) => {
    setSelectedIdx(i)
    setShowNumber(false)
    setShowCvv(false)
    setCopied(false)
  }

  const toggleFreeze = () =>
    setFrozenIds(prev => {
      const next = new Set(prev)
      next.has(card.id) ? next.delete(card.id) : next.add(card.id)
      return next
    })

  const toggleFeature = (key: keyof CardFeatures) =>
    setFeaturesMap(prev => ({
      ...prev,
      [card.id]: { ...(prev[card.id] ?? features), [key]: !(prev[card.id]?.[key] ?? features[key]) },
    }))

  const copyNumber = () => {
    navigator.clipboard.writeText(card.fullNumber).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSetLimit = () => {
    const lim = parseFloat(newLimit)
    if (isNaN(lim) || lim <= 0) { setLimitError("Enter a valid limit."); return }
    setCards(prev => prev.map(c => c.id === card.id ? { ...c, limit: lim } : c))
    setNewLimit(""); setLimitError(""); setLimitOpen(false)
  }

  const handleReport = () => {
    setFrozenIds(prev => new Set([...prev, card.id]))
    setReportOpen(false)
  }

  const openVirtual = () => {
    setVirtualNumber(generateVirtualNumber())
    setVirtualCopied(false)
    setVirtualOpen(true)
  }

  const copyVirtual = () => {
    navigator.clipboard.writeText(virtualNumber).catch(() => {})
    setVirtualCopied(true)
    setTimeout(() => setVirtualCopied(false), 2000)
  }

  const handleRedeem = () => {
    const pts = parseInt(redeemAmount, 10)
    if (isNaN(pts) || pts <= 0)  { setRedeemError("Enter a valid amount."); return }
    if (pts > points)            { setRedeemError("Not enough points."); return }
    if (pts < 500)               { setRedeemError("Minimum redemption is 500 points."); return }
    setPoints(p => p - pts)
    setRedeemSuccess(true)
    setTimeout(() => { setRedeemSuccess(false); setRedeemAmount(""); setRedeemError(""); setRedeemOpen(false) }, 1800)
  }

  const handlePinChange = () => {
    if (curPin.length < 4)    { setPinError("Enter your current 4-digit PIN."); return }
    if (newPin.length < 4)    { setPinError("New PIN must be 4 digits."); return }
    if (newPin !== confPin)   { setPinError("PINs do not match."); return }
    setPinSuccess(true)
    setTimeout(() => { setCurPin(""); setNewPin(""); setConfPin(""); setPinError(""); setPinSuccess(false); setPinOpen(false) }, 1600)
  }

  const resetPin = () => { setCurPin(""); setNewPin(""); setConfPin(""); setPinError(""); setPinSuccess(false) }

  const creditPct = card.limit ? (card.balance / card.limit) * 100 : 0
  const cashbackRate = card.type === "credit" ? 1.5 : 0.5

  return (
    <div className="space-y-6">

      {/* Card selector */}
      <div className="flex gap-2 flex-wrap">
        {cards.map((c, i) => (
          <button key={c.id} onClick={() => selectCard(i)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${selectedIdx === i ? "bg-primary text-white shadow-sm" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"}`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Visual card */}
      <div
        className={`relative w-full rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-xl overflow-hidden transition-all duration-300 ${isFrozen ? "grayscale opacity-70" : ""}`}
        style={{ aspectRatio: "85.6/53.98" }}
      >
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -left-6 -bottom-14 w-56 h-56 rounded-full bg-white/5 pointer-events-none" />
        <div className="relative z-10 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <img src={BCR_LOGO} alt="BCR" className="h-6 w-auto brightness-0 invert" />
            <div className="flex items-center gap-2">
              {isFrozen && (
                <span className="flex items-center gap-1 text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
                  <Snowflake className="w-3 h-3" /> Frozen
                </span>
              )}
              <Badge className="text-[10px] h-5 px-2 bg-white/20 hover:bg-white/20 text-white border-0 uppercase">
                {card.type}
              </Badge>
            </div>
          </div>
          <div className="w-9 h-7 bg-yellow-300/80 rounded-md" />
          <p className="font-mono text-sm tracking-[0.2em]">
            {showNumber ? card.fullNumber : card.maskedNumber}
          </p>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[9px] uppercase opacity-60 mb-0.5">Card Holder</p>
              <p className="font-medium text-sm">{card.holder}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase opacity-60 mb-0.5">Expires</p>
              <p className="font-medium text-sm">{card.expiry}</p>
            </div>
            {card.brand === "visa" ? (
              <span className="text-2xl font-black italic tracking-tighter">VISA</span>
            ) : (
              <div className="flex items-center">
                <div className="w-7 h-7 rounded-full bg-red-500/90" />
                <div className="w-7 h-7 rounded-full bg-yellow-400/80 -ml-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card action buttons */}
      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs h-9 border-slate-200"
          onClick={() => { setShowNumber(v => !v); setCopied(false) }}>
          {showNumber ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showNumber ? "Hide" : "Show Number"}
        </Button>
        {showNumber && (
          <Button variant="outline" size="sm" className="h-9 w-9 p-0 border-slate-200" onClick={copyNumber}>
            {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
          </Button>
        )}
        <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs h-9 border-slate-200"
          onClick={() => setShowCvv(v => !v)}>
          <Lock className="w-3.5 h-3.5" />
          CVV: {showCvv ? card.cvv : "•••"}
        </Button>
        <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs h-9 border-slate-200"
          onClick={openVirtual}>
          <RefreshCw className="w-3.5 h-3.5" />
          Virtual
        </Button>
      </div>

      {/* Balance / credit info */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="rounded-2xl border-slate-100 shadow-none">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">
              {card.type === "credit" ? "Credit Used" : "Balance"}
            </p>
            <p className="text-xl font-bold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>{fmt(card.balance)}</p>
            {card.limit ? (
              <>
                <p className="text-xs text-on-surface-variant">of {fmt(card.limit)} limit</p>
                <Progress value={creditPct} className="h-1.5 mt-1 [&>div]:bg-primary" />
              </>
            ) : (
              <p className="text-xs text-on-surface-variant">Debit account</p>
            )}
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-100 shadow-none">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Card Status</p>
            <p className={`text-xl font-bold ${isFrozen ? "text-blue-600" : "text-green-600"}`} style={{ fontFamily: "Manrope, sans-serif" }}>
              {isFrozen ? "Frozen" : "Active"}
            </p>
            <p className="text-xs text-on-surface-variant">
              {card.type === "credit" ? `${(100 - creditPct).toFixed(0)}% available` : "Contactless on"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Rewards */}
      <Card className="rounded-2xl border-amber-100 bg-amber-50/50 shadow-none">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <p className="text-sm font-bold text-on-surface">BCR Rewards</p>
            </div>
            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-0 text-xs">{cashbackRate}% cashback</Badge>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>{points.toLocaleString()}</p>
              <p className="text-xs text-on-surface-variant">points available ≈ ${(points / 100).toFixed(2)} value</p>
            </div>
            <Button size="sm" className="gap-1.5 h-8 text-xs bg-amber-500 hover:bg-amber-600 text-white"
              onClick={() => { setRedeemAmount(""); setRedeemError(""); setRedeemSuccess(false); setRedeemOpen(true) }}>
              <Gift className="w-3.5 h-3.5" /> Redeem
            </Button>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-on-surface-variant">
              <span>Progress to Gold tier</span>
              <span>12,450 / 20,000 pts</span>
            </div>
            <Progress value={62} className="h-1.5 [&>div]:bg-amber-500" />
          </div>
        </CardContent>
      </Card>

      {/* Feature toggles */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest">Card Features</p>
          {[
            { key: "onlinePayments"  as const, icon: Globe,       label: "Online Payments",  desc: "Pay on websites and apps"      },
            { key: "contactless"     as const, icon: Wifi,        label: "Contactless",       desc: "Tap to pay (NFC)"              },
            { key: "international"   as const, icon: CreditCardIcon, label: "International",  desc: "Payments outside Romania"      },
            { key: "atmWithdrawal"   as const, icon: Smartphone,  label: "ATM Withdrawals",   desc: "Cash from ATMs"                },
          ].map(({ key, icon: Icon, label, desc }, i) => (
            <div key={key}>
              {i > 0 && <Separator className="my-4" />}
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${features[key] ? "bg-primary/10" : "bg-surface-container"}`}>
                  <Icon className={`w-4 h-4 ${features[key] ? "text-primary" : "text-on-surface-variant"}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-on-surface">{label}</p>
                  <p className="text-xs text-on-surface-variant">{desc}</p>
                </div>
                <Switch checked={features[key]} onCheckedChange={() => toggleFeature(key)} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Card controls */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest">Card Controls</p>

          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${isFrozen ? "bg-blue-100" : "bg-surface-container"}`}>
              <Snowflake className={`w-4 h-4 ${isFrozen ? "text-blue-600" : "text-on-surface-variant"}`} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-on-surface">Freeze Card</p>
              <p className="text-xs text-on-surface-variant">{isFrozen ? "Card is currently frozen" : "Temporarily block all transactions"}</p>
            </div>
            <Switch checked={isFrozen} onCheckedChange={toggleFreeze} />
          </div>

          <Separator />

          <button className="flex items-center gap-3 w-full text-left" onClick={() => { resetPin(); setPinOpen(true) }}>
            <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0">
              <Key className="w-4 h-4 text-on-surface-variant" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-on-surface">Change Card PIN</p>
              <p className="text-xs text-on-surface-variant">Update your 4-digit card PIN</p>
            </div>
            <span className="text-on-surface-variant text-lg leading-none">›</span>
          </button>

          <Separator />

          <button className="flex items-center gap-3 w-full text-left" onClick={() => { setNewLimit(""); setLimitError(""); setLimitOpen(true) }}>
            <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0">
              <Settings2 className="w-4 h-4 text-on-surface-variant" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-on-surface">Spending Limit</p>
              <p className="text-xs text-on-surface-variant">{card.limit ? `Current limit: ${fmt(card.limit)}` : "No limit set"}</p>
            </div>
            <span className="text-on-surface-variant text-lg leading-none">›</span>
          </button>

          <Separator />

          <button className="flex items-center gap-3 w-full text-left" onClick={() => {}}>
            <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0">
              <Download className="w-4 h-4 text-on-surface-variant" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-on-surface">Download Statement</p>
              <p className="text-xs text-on-surface-variant">PDF for last 3 months</p>
            </div>
            <Badge variant="secondary" className="text-[10px] h-4 px-1.5">PDF</Badge>
          </button>

          <Separator />

          <button className="flex items-center gap-3 w-full text-left" onClick={() => setReportOpen(true)}>
            <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-red-600">Report Lost / Stolen</p>
              <p className="text-xs text-on-surface-variant">Block card and request replacement</p>
            </div>
            <span className="text-on-surface-variant text-lg leading-none">›</span>
          </button>
        </CardContent>
      </Card>

      {/* Recent transactions */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-on-surface" style={{ fontFamily: "Manrope, sans-serif" }}>Recent Transactions</h2>
        <div className="space-y-3">
          {CARD_TRANSACTIONS.map(tx => (
            <Card key={tx.id} className="rounded-xl border-slate-100 shadow-none">
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${tx.amount > 0 ? "bg-surface-container-high" : "bg-surface-container"}`}>
                  <tx.icon className={`w-5 h-5 ${tx.amount > 0 ? "text-green-600" : "text-primary"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-on-surface truncate">{tx.name}</p>
                  <p className="text-xs text-on-surface-variant">{tx.date}</p>
                </div>
                <p className={`font-bold text-sm shrink-0 ${tx.amount > 0 ? "text-green-600" : "text-on-surface"}`}>
                  {tx.amount > 0 ? "+" : "-"}{fmt(tx.amount)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Spending Limit Modal ── */}
      <Dialog open={limitOpen} onOpenChange={open => { setLimitOpen(open); if (!open) { setNewLimit(""); setLimitError("") } }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Set Spending Limit</DialogTitle>
            <DialogDescription>Set a monthly spending cap for this card.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="limit-input">Monthly Limit</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm font-medium">$</span>
                <Input id="limit-input" type="number" min="0" placeholder="0.00" className="pl-7" autoFocus
                  value={newLimit} onChange={e => { setNewLimit(e.target.value); setLimitError("") }} />
              </div>
              {limitError && <p className="text-xs text-destructive">{limitError}</p>}
            </div>
            <div className="flex gap-2">
              {[500, 1000, 2000, 5000].map(v => (
                <button key={v} onClick={() => { setNewLimit(String(v)); setLimitError("") }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${newLimit === String(v) ? "bg-primary text-white border-primary" : "border-slate-200 text-on-surface-variant hover:border-primary/40"}`}>
                  ${v >= 1000 ? `${v / 1000}k` : v}
                </button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLimitOpen(false)}>Cancel</Button>
            <Button onClick={handleSetLimit}>Save Limit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Report Lost/Stolen Modal ── */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle className="text-red-600" style={{ fontFamily: "Manrope, sans-serif" }}>Report Card</DialogTitle>
            <DialogDescription>
              Permanently block the card ending in <strong>{card.maskedNumber.slice(-4)}</strong> and request a replacement.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 leading-relaxed">
              ⚠️ This will immediately block all transactions on this card. A replacement will be mailed within 5–7 business days.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={handleReport}>Block Card</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Virtual Card Modal ── */}
      <Dialog open={virtualOpen} onOpenChange={setVirtualOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Virtual Card</DialogTitle>
            <DialogDescription>Use this one-time virtual number for online purchases. Expires in 30 minutes.</DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#003d9b] to-[#5e4db9] p-4 text-white space-y-3">
              <div className="flex justify-between items-center">
                <img src={BCR_LOGO} alt="BCR" className="h-5 w-auto brightness-0 invert" />
                <Badge className="text-[10px] bg-white/20 hover:bg-white/20 text-white border-0">Virtual</Badge>
              </div>
              <p className="font-mono text-sm tracking-[0.15em]">{virtualNumber}</p>
              <div className="flex gap-4 text-xs">
                <div>
                  <p className="opacity-60 text-[9px] uppercase">Expires</p>
                  <p className="font-semibold">~30 min</p>
                </div>
                <div>
                  <p className="opacity-60 text-[9px] uppercase">CVV</p>
                  <p className="font-semibold">{Math.floor(100 + Math.random() * 900)}</p>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs h-9" onClick={copyVirtual}>
                {virtualCopied ? <><Check className="w-3.5 h-3.5 text-green-600" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy Number</>}
              </Button>
              <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs h-9" onClick={() => setVirtualNumber(generateVirtualNumber())}>
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={() => setVirtualOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Redeem Points Modal ── */}
      <Dialog open={redeemOpen} onOpenChange={open => { setRedeemOpen(open); if (!open) { setRedeemAmount(""); setRedeemError(""); setRedeemSuccess(false) } }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Redeem Points</DialogTitle>
            <DialogDescription>Convert your BCR reward points into account credit (100 pts = $1).</DialogDescription>
          </DialogHeader>
          {redeemSuccess ? (
            <div className="py-8 flex flex-col items-center gap-3 text-amber-500">
              <CheckCircle2 className="w-12 h-12" />
              <p className="font-semibold text-sm text-on-surface">Points redeemed successfully!</p>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-100 p-3">
                <span className="text-xs text-amber-700">Available points</span>
                <span className="font-bold text-amber-700">{points.toLocaleString()} pts</span>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="redeem-pts">Points to Redeem</Label>
                <Input id="redeem-pts" type="number" min="500" placeholder="500" autoFocus
                  value={redeemAmount} onChange={e => { setRedeemAmount(e.target.value); setRedeemError("") }} />
                {redeemAmount && !isNaN(parseInt(redeemAmount)) && (
                  <p className="text-xs text-on-surface-variant">= ${(parseInt(redeemAmount) / 100).toFixed(2)} account credit</p>
                )}
                {redeemError && <p className="text-xs text-destructive">{redeemError}</p>}
              </div>
              <div className="flex gap-2">
                {[500, 1000, 2500, 5000].map(v => (
                  <button key={v} onClick={() => { setRedeemAmount(String(v)); setRedeemError("") }}
                    disabled={v > points}
                    className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg border transition-colors disabled:opacity-40 ${redeemAmount === String(v) ? "bg-amber-500 text-white border-amber-500" : "border-slate-200 text-on-surface-variant hover:border-amber-400"}`}>
                    {v >= 1000 ? `${v / 1000}k` : v}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!redeemSuccess && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setRedeemOpen(false)}>Cancel</Button>
              <Button className="bg-amber-500 hover:bg-amber-600 text-white" onClick={handleRedeem}>Redeem</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Card PIN Modal ── */}
      <Dialog open={pinOpen} onOpenChange={open => { setPinOpen(open); if (!open) resetPin() }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Change Card PIN</DialogTitle>
            <DialogDescription>Enter your current PIN then choose a new 4-digit PIN.</DialogDescription>
          </DialogHeader>
          {pinSuccess ? (
            <div className="py-8 flex flex-col items-center gap-3 text-green-600">
              <CheckCircle2 className="w-12 h-12" />
              <p className="font-semibold text-sm">PIN updated successfully!</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="card-cur-pin">Current PIN</Label>
                  <Input id="card-cur-pin" type="password" maxLength={4} placeholder="••••" autoFocus
                    value={curPin} onChange={e => { setCurPin(e.target.value.replace(/\D/g, "")); setPinError("") }} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="card-new-pin">New PIN</Label>
                  <Input id="card-new-pin" type="password" maxLength={4} placeholder="••••"
                    value={newPin} onChange={e => { setNewPin(e.target.value.replace(/\D/g, "")); setPinError("") }} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="card-conf-pin">Confirm New PIN</Label>
                  <Input id="card-conf-pin" type="password" maxLength={4} placeholder="••••"
                    value={confPin} onChange={e => { setConfPin(e.target.value.replace(/\D/g, "")); setPinError("") }}
                    onKeyDown={e => e.key === "Enter" && handlePinChange()} />
                </div>
                {pinError && <p className="text-xs text-destructive">{pinError}</p>}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPinOpen(false)}>Cancel</Button>
                <Button onClick={handlePinChange}>Update PIN</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
