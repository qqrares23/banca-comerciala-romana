import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Shield,
  HelpCircle,
  FileText,
  LogOut,
  ChevronRight,
  Key,
  Fingerprint,
  Smartphone,
  Mail,
  MessageSquare,
  Activity,
  Trash2,
  Edit2,
  CheckCircle2,
  Copy,
  Check,
  Lock,
  Monitor,
  Globe,
  Moon,
  Star,
  Users,
  Download,
  CreditCard,
  Landmark,
  X,
  Clock,
} from "lucide-react"

// ── Types ─────────────────────────────────────────────────

interface Profile {
  name: string
  email: string
  phone: string
  iban: string
}

interface Session {
  id: number
  device: string
  location: string
  browser: string
  time: string
  current: boolean
}

interface LinkedAccount {
  id: number
  bank: string
  masked: string
  type: string
  active: boolean
}

interface SettingRowProps {
  icon: LucideIcon
  label: string
  description?: string
  onClick?: () => void
  danger?: boolean
  right?: React.ReactNode
}

// ── Sub-component ─────────────────────────────────────────

function SettingRow({ icon: Icon, label, description, onClick, danger = false, right }: SettingRowProps) {
  const content = (
    <>
      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${danger ? "bg-red-100" : "bg-surface-container"}`}>
        <Icon className={`w-4 h-4 ${danger ? "text-red-600" : "text-on-surface-variant"}`} />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className={`text-sm font-medium ${danger ? "text-red-600" : "text-on-surface"}`}>{label}</p>
        {description && <p className="text-xs text-on-surface-variant">{description}</p>}
      </div>
      {right ?? (onClick && <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />)}
    </>
  )
  if (onClick) {
    return <button className="flex items-center gap-3 w-full" onClick={onClick}>{content}</button>
  }
  return <div className="flex items-center gap-3 w-full">{content}</div>
}

// ── Data ──────────────────────────────────────────────────

const INITIAL_SESSIONS: Session[] = [
  { id: 1, device: "MacBook Pro",   browser: "Chrome 124",  location: "Bucharest, RO", time: "Now",        current: true  },
  { id: 2, device: "iPhone 15 Pro", browser: "Safari 17",   location: "Bucharest, RO", time: "2h ago",     current: false },
  { id: 3, device: "Windows PC",    browser: "Edge 123",    location: "Cluj-Napoca, RO", time: "Yesterday", current: false },
]

const INITIAL_LINKED: LinkedAccount[] = [
  { id: 1, bank: "ING Bank",    masked: "•••• 3310", type: "Savings",  active: true  },
  { id: 2, bank: "Revolut",     masked: "•••• 7782", type: "Checking", active: true  },
  { id: 3, bank: "BT Banca",    masked: "•••• 5519", type: "Savings",  active: false },
]

const LANGUAGES = ["English", "Română", "Deutsch", "Français", "Español"]

// ── Component ─────────────────────────────────────────────

export function Settings() {
  const [profile, setProfile] = useState<Profile>({
    name:  "Bogdan Samu",
    email: "bogdan.samu@email.com",
    phone: "+40 721 234 567",
    iban:  "RO49 RNCB 0082 1234 5678 0001",
  })

  // Edit profile
  const [editOpen,  setEditOpen]  = useState(false)
  const [editName,  setEditName]  = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [editPhone, setEditPhone] = useState("")

  // Change PIN
  const [pinOpen,    setPinOpen]    = useState(false)
  const [currentPin, setCurrentPin] = useState("")
  const [newPin,     setNewPin]     = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [pinError,   setPinError]   = useState("")
  const [pinSuccess, setPinSuccess] = useState(false)

  // Notifications
  const [notif, setNotif] = useState({ push: true, email: true, sms: false, transactions: true })

  // Quiet hours
  const [quietOpen,  setQuietOpen]  = useState(false)
  const [quietFrom,  setQuietFrom]  = useState("22:00")
  const [quietTo,    setQuietTo]    = useState("08:00")
  const [quietEnabled, setQuietEnabled] = useState(false)

  // Security
  const [security, setSecurity] = useState({ twoFactor: true, biometric: false })

  // Sessions
  const [sessions, setSessions]   = useState<Session[]>(INITIAL_SESSIONS)
  const [sessionsOpen, setSessionsOpen] = useState(false)

  // Linked accounts
  const [linked, setLinked] = useState<LinkedAccount[]>(INITIAL_LINKED)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkBank, setLinkBank] = useState("")
  const [linkIban, setLinkIban] = useState("")
  const [linkError, setLinkError] = useState("")

  // Language
  const [langOpen,  setLangOpen]  = useState(false)
  const [language,  setLanguage]  = useState("English")

  // Referral
  const [refCopied, setRefCopied] = useState(false)
  const REFERRAL_CODE = "BCR-BOGDAN-4K2X"

  // IBAN copy
  const [ibanCopied, setIbanCopied] = useState(false)

  // Logout / delete
  const [logoutOpen, setLogoutOpen]   = useState(false)
  const [deleteOpen, setDeleteOpen]   = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState("")

  // Data export
  const [exportOpen,   setExportOpen]   = useState(false)
  const [exportDone,   setExportDone]   = useState(false)

  // ── Handlers ──

  const openEdit = () => {
    setEditName(profile.name)
    setEditEmail(profile.email)
    setEditPhone(profile.phone)
    setEditOpen(true)
  }

  const saveProfile = () => {
    if (!editName.trim()) return
    setProfile(p => ({ ...p, name: editName, email: editEmail, phone: editPhone }))
    setEditOpen(false)
  }

  const handleChangePin = () => {
    if (currentPin.length < 4) { setPinError("Enter your current 4-digit PIN."); return }
    if (newPin.length < 4)     { setPinError("New PIN must be 4 digits."); return }
    if (newPin !== confirmPin)  { setPinError("PINs do not match."); return }
    setPinSuccess(true)
    setTimeout(() => { setCurrentPin(""); setNewPin(""); setConfirmPin(""); setPinError(""); setPinSuccess(false); setPinOpen(false) }, 1500)
  }

  const resetPin = () => { setCurrentPin(""); setNewPin(""); setConfirmPin(""); setPinError(""); setPinSuccess(false) }

  const copyIban = () => {
    navigator.clipboard.writeText(profile.iban).catch(() => {})
    setIbanCopied(true)
    setTimeout(() => setIbanCopied(false), 2000)
  }

  const copyReferral = () => {
    navigator.clipboard.writeText(REFERRAL_CODE).catch(() => {})
    setRefCopied(true)
    setTimeout(() => setRefCopied(false), 2000)
  }

  const revokeSession = (id: number) =>
    setSessions(prev => prev.filter(s => s.id !== id))

  const toggleLinked = (id: number) =>
    setLinked(prev => prev.map(l => l.id === id ? { ...l, active: !l.active } : l))

  const removeLinked = (id: number) =>
    setLinked(prev => prev.filter(l => l.id !== id))

  const handleLinkAccount = () => {
    if (!linkBank.trim()) { setLinkError("Enter bank name."); return }
    if (linkIban.length < 8) { setLinkError("Enter a valid IBAN."); return }
    setLinked(prev => [...prev, { id: Date.now(), bank: linkBank, masked: `•••• ${linkIban.slice(-4)}`, type: "Checking", active: true }])
    setLinkBank(""); setLinkIban(""); setLinkError(""); setLinkOpen(false)
  }

  const handleExport = () => {
    setExportDone(true)
    setTimeout(() => { setExportDone(false); setExportOpen(false) }, 2000)
  }

  const toggle    = <K extends keyof typeof notif>(key: K)     => setNotif(n => ({ ...n, [key]: !n[key] }))
  const toggleSec = <K extends keyof typeof security>(key: K)  => setSecurity(s => ({ ...s, [key]: !s[key] }))

  return (
    <div className="space-y-6">

      {/* ── Membership tier card ── */}
      <Card className="rounded-2xl border-0 shadow-none bg-gradient-to-br from-[#003d9b] via-[#0047b3] to-[#5e4db9] text-white overflow-hidden relative">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <CardContent className="p-5 relative z-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
              <p className="font-bold text-sm">BCR Premium</p>
            </div>
            <Badge className="bg-white/20 hover:bg-white/20 text-white border-0 text-[10px]">Active</Badge>
          </div>
          <p className="text-white/70 text-xs mb-1">Member since March 2021 · 3 years</p>
          <div className="space-y-1 mt-3">
            <div className="flex justify-between text-[10px] text-white/70">
              <span>Progress to Black tier</span>
              <span>62,450 / 100,000 pts</span>
            </div>
            <Progress value={62} className="h-1.5 bg-white/20 [&>div]:bg-yellow-300" />
          </div>
          <div className="flex gap-4 mt-4">
            {["Free transfers", "Priority support", "1.5% cashback"].map(b => (
              <div key={b} className="flex items-center gap-1 text-[10px] text-white/80">
                <CheckCircle2 className="w-3 h-3 text-yellow-300" /> {b}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Profile card ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border-2 border-primary-fixed shrink-0">
              <AvatarImage
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAJEbrnLEAUPhAe9ZB8zs_oRj74L22_jkr-unF9SKbsV5_AROT3C31oUSc1vljaoWu96Gywdi3dY4xJ-Ik-3dzAS-bMlUDIZSYv6a-xRpQftkC1Gv1K02UadYmJ1P5KcbaG8KZuzYGYZRJMh9vvy9lKUAm0Dtcs259UjiWgbz4jzr-z0CnW-UHp_mJ23SvlIEuD7QpdHTjfS4caJcRUNxcjkbRWa2DFh5Ew_AK-jJKrs1Pc4xOR5SG0Xmb6BYf469r61UYN6L88NZQ"
                alt={profile.name}
              />
              <AvatarFallback className="bg-primary text-white text-xl font-bold">
                {profile.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-on-surface text-lg truncate" style={{ fontFamily: "Manrope, sans-serif" }}>{profile.name}</p>
              <p className="text-sm text-on-surface-variant truncate">{profile.email}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">{profile.phone}</p>
            </div>
            <Button size="icon" variant="ghost" className="shrink-0 rounded-full" onClick={openEdit}>
              <Edit2 className="w-4 h-4" />
            </Button>
          </div>

          <Separator className="my-4" />

          <div className="space-y-1">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">IBAN</p>
            <div className="flex items-center gap-2">
              <p className="text-sm font-mono text-on-surface flex-1">{profile.iban}</p>
              <button onClick={copyIban} className="text-on-surface-variant hover:text-on-surface transition-colors">
                {ibanCopied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Referral ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <p className="text-sm font-bold text-on-surface">Refer a Friend</p>
          </div>
          <p className="text-xs text-on-surface-variant">Earn 500 reward points for every friend who opens a BCR account using your code.</p>
          <div className="flex items-center gap-2 rounded-xl bg-surface-container-low border border-slate-200 px-3 py-2.5">
            <p className="flex-1 font-mono font-bold text-primary text-sm tracking-widest">{REFERRAL_CODE}</p>
            <button onClick={copyReferral} className="text-on-surface-variant hover:text-on-surface transition-colors">
              {refCopied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-on-surface-variant">You've referred <strong>3 friends</strong> · Earned 1,500 pts</p>
        </CardContent>
      </Card>

      {/* ── Security ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Security</p>

          <SettingRow icon={Key} label="Change PIN" description="Update your 4-digit PIN"
            onClick={() => { resetPin(); setPinOpen(true) }} />
          <Separator />
          <SettingRow icon={Shield} label="Two-Factor Authentication" description={security.twoFactor ? "Enabled via SMS" : "Disabled"}
            right={<Switch checked={security.twoFactor} onCheckedChange={() => toggleSec("twoFactor")} />} />
          <Separator />
          <SettingRow icon={Fingerprint} label="Biometric Login" description="Use fingerprint or Face ID"
            right={<Switch checked={security.biometric} onCheckedChange={() => toggleSec("biometric")} />} />
          <Separator />
          <SettingRow icon={Monitor} label="Active Sessions"
            description={`${sessions.length} device${sessions.length !== 1 ? "s" : ""} logged in`}
            onClick={() => setSessionsOpen(true)} />
        </CardContent>
      </Card>

      {/* ── Notifications ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Notifications</p>

          {([
            { key: "push"         as const, icon: Smartphone,   label: "Push Notifications",  desc: "In-app alerts"           },
            { key: "email"        as const, icon: Mail,          label: "Email Notifications", desc: "Statements & receipts"   },
            { key: "sms"          as const, icon: MessageSquare, label: "SMS Alerts",           desc: "Text message alerts"     },
            { key: "transactions" as const, icon: Activity,      label: "Transaction Alerts",   desc: "Every payment & deposit" },
          ] as const).map(({ key, icon, label, desc }, i) => (
            <div key={key}>
              {i > 0 && <Separator />}
              <SettingRow icon={icon} label={label} description={desc}
                right={<Switch checked={notif[key]} onCheckedChange={() => toggle(key)} />} />
            </div>
          ))}

          <Separator />
          <SettingRow icon={Moon} label="Quiet Hours"
            description={quietEnabled ? `${quietFrom} – ${quietTo}` : "Not configured"}
            right={
              <div className="flex items-center gap-2">
                {quietEnabled && <span className="text-[10px] text-primary font-semibold">{quietFrom}–{quietTo}</span>}
                <button className="text-xs text-primary font-semibold" onClick={() => setQuietOpen(true)}>Set</button>
              </div>
            }
          />
        </CardContent>
      </Card>

      {/* ── Preferences ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Preferences</p>
          <SettingRow icon={Globe} label="Language" description={language}
            onClick={() => setLangOpen(true)} />
          <Separator />
          <SettingRow icon={Clock} label="Time Zone" description="(UTC+02:00) Bucharest"
            onClick={() => {}} />
          <Separator />
          <SettingRow icon={Download} label="Export My Data"
            description="Download all account data as CSV/PDF"
            onClick={() => { setExportDone(false); setExportOpen(true) }} />
        </CardContent>
      </Card>

      {/* ── Linked Accounts ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Linked Accounts</p>
            <button className="text-xs text-primary font-semibold" onClick={() => { setLinkBank(""); setLinkIban(""); setLinkError(""); setLinkOpen(true) }}>+ Link</button>
          </div>
          {linked.length === 0 ? (
            <p className="text-xs text-on-surface-variant text-center py-3">No linked accounts.</p>
          ) : (
            linked.map((l, i) => (
              <div key={l.id}>
                {i > 0 && <Separator />}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                    <Landmark className="w-4 h-4 text-on-surface-variant" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-on-surface">{l.bank}</p>
                    <p className="text-xs text-on-surface-variant">{l.type} · {l.masked}</p>
                  </div>
                  <Switch checked={l.active} onCheckedChange={() => toggleLinked(l.id)} />
                  <button onClick={() => removeLinked(l.id)} className="text-outline hover:text-red-500 transition-colors ml-1">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* ── Support ── */}
      <Card className="rounded-2xl border-slate-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-widest">Support & Legal</p>
          <SettingRow icon={HelpCircle}    label="Help & FAQ"          description="Browse common questions"  onClick={() => {}} />
          <Separator />
          <SettingRow icon={MessageSquare} label="Contact Support"     description="Chat, call or email us"   onClick={() => {}} />
          <Separator />
          <SettingRow icon={FileText}      label="Terms & Conditions"  description="Read our terms"           onClick={() => {}} />
          <Separator />
          <SettingRow icon={Lock}          label="Privacy Policy"      description="How we use your data"     onClick={() => {}} />
        </CardContent>
      </Card>

      {/* ── Danger zone ── */}
      <Card className="rounded-2xl border-red-100 shadow-none">
        <CardContent className="p-5 space-y-4">
          <SettingRow icon={LogOut}  label="Log Out"        danger onClick={() => setLogoutOpen(true)} />
          <Separator />
          <SettingRow icon={Trash2}  label="Delete Account" description="Permanently remove all your data" danger onClick={() => { setDeleteConfirm(""); setDeleteOpen(true) }} />
        </CardContent>
      </Card>

      {/* ══════════════════════ MODALS ══════════════════════ */}

      {/* Edit Profile */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Edit Profile</DialogTitle>
            <DialogDescription>Update your personal information.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input id="edit-name" value={editName} onChange={e => setEditName(e.target.value)} autoFocus />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-phone">Phone</Label>
              <Input id="edit-phone" type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveProfile}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change PIN */}
      <Dialog open={pinOpen} onOpenChange={open => { setPinOpen(open); if (!open) resetPin() }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Change PIN</DialogTitle>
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
                  <Label htmlFor="cur-pin">Current PIN</Label>
                  <Input id="cur-pin" type="password" maxLength={4} placeholder="••••" autoFocus
                    value={currentPin} onChange={e => { setCurrentPin(e.target.value.replace(/\D/g, "")); setPinError("") }} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-pin">New PIN</Label>
                  <Input id="new-pin" type="password" maxLength={4} placeholder="••••"
                    value={newPin} onChange={e => { setNewPin(e.target.value.replace(/\D/g, "")); setPinError("") }} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="conf-pin">Confirm New PIN</Label>
                  <Input id="conf-pin" type="password" maxLength={4} placeholder="••••"
                    value={confirmPin}
                    onChange={e => { setConfirmPin(e.target.value.replace(/\D/g, "")); setPinError("") }}
                    onKeyDown={e => e.key === "Enter" && handleChangePin()} />
                </div>
                {pinError && <p className="text-xs text-destructive">{pinError}</p>}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPinOpen(false)}>Cancel</Button>
                <Button onClick={handleChangePin}>Update PIN</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Active Sessions */}
      <Dialog open={sessionsOpen} onOpenChange={setSessionsOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Active Sessions</DialogTitle>
            <DialogDescription>Devices currently logged into your BCR account.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {sessions.map((s, i) => (
              <div key={s.id}>
                {i > 0 && <Separator />}
                <div className="flex items-start gap-3 pt-1">
                  <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                    <Monitor className="w-4 h-4 text-on-surface-variant" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-on-surface">{s.device}</p>
                      {s.current && <Badge className="text-[9px] h-4 px-1.5 bg-green-100 text-green-700 hover:bg-green-100 border-0">Current</Badge>}
                    </div>
                    <p className="text-xs text-on-surface-variant">{s.browser} · {s.location}</p>
                    <p className="text-[10px] text-outline mt-0.5">{s.time}</p>
                  </div>
                  {!s.current && (
                    <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50 shrink-0"
                      onClick={() => revokeSession(s.id)}>
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {sessions.length === 1 && (
              <p className="text-xs text-on-surface-variant text-center py-2">Only your current session is active.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => setSessions(prev => prev.filter(s => s.current))}>
              Revoke All Other Sessions
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Language */}
      <Dialog open={langOpen} onOpenChange={setLangOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Select Language</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-1">
            {LANGUAGES.map(lang => (
              <button key={lang}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm transition-colors ${language === lang ? "bg-primary/10 text-primary font-semibold" : "hover:bg-surface-container-low text-on-surface"}`}
                onClick={() => { setLanguage(lang); setLangOpen(false) }}>
                {lang}
                {language === lang && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Quiet Hours */}
      <Dialog open={quietOpen} onOpenChange={setQuietOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Quiet Hours</DialogTitle>
            <DialogDescription>Suppress notifications during these hours.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3">
              <Switch id="quiet-enabled" checked={quietEnabled} onCheckedChange={setQuietEnabled} />
              <Label htmlFor="quiet-enabled" className="cursor-pointer">Enable quiet hours</Label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="quiet-from">From</Label>
                <Input id="quiet-from" type="time" value={quietFrom} onChange={e => setQuietFrom(e.target.value)} disabled={!quietEnabled} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="quiet-to">To</Label>
                <Input id="quiet-to" type="time" value={quietTo} onChange={e => setQuietTo(e.target.value)} disabled={!quietEnabled} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuietOpen(false)}>Cancel</Button>
            <Button onClick={() => setQuietOpen(false)}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Link Account */}
      <Dialog open={linkOpen} onOpenChange={open => { setLinkOpen(open); if (!open) { setLinkBank(""); setLinkIban(""); setLinkError("") } }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Link External Account</DialogTitle>
            <DialogDescription>Connect another bank account to manage transfers.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="link-bank">Bank Name</Label>
              <Input id="link-bank" placeholder="e.g. ING Bank" autoFocus value={linkBank} onChange={e => { setLinkBank(e.target.value); setLinkError("") }} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="link-iban">IBAN</Label>
              <Input id="link-iban" placeholder="RO49 …" value={linkIban} onChange={e => { setLinkIban(e.target.value); setLinkError("") }} />
            </div>
            {linkError && <p className="text-xs text-destructive">{linkError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkOpen(false)}>Cancel</Button>
            <Button onClick={handleLinkAccount}>Link Account</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Data */}
      <Dialog open={exportOpen} onOpenChange={open => { setExportOpen(open); if (!open) setExportDone(false) }}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Export My Data</DialogTitle>
            <DialogDescription>Choose what to include in your data export.</DialogDescription>
          </DialogHeader>
          {exportDone ? (
            <div className="py-8 flex flex-col items-center gap-3 text-green-600">
              <CheckCircle2 className="w-12 h-12" />
              <p className="font-semibold text-sm text-on-surface">Export sent to your email!</p>
              <p className="text-xs text-on-surface-variant">You'll receive a download link within minutes.</p>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {[
                { icon: CreditCard, label: "Transaction history", desc: "All payments and deposits" },
                { icon: Landmark,   label: "Account statements",  desc: "Monthly PDF statements"   },
                { icon: Activity,   label: "Login activity",       desc: "Session and security logs" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                  <Icon className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-on-surface">{label}</p>
                    <p className="text-xs text-on-surface-variant">{desc}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto shrink-0" />
                </div>
              ))}
            </div>
          )}
          {!exportDone && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setExportOpen(false)}>Cancel</Button>
              <Button onClick={handleExport}>Export Now</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Log Out */}
      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Manrope, sans-serif" }}>Log Out</DialogTitle>
            <DialogDescription>Are you sure you want to log out of your BCR account?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogoutOpen(false)}>Stay</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={() => setLogoutOpen(false)}>Log Out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account */}
      <Dialog open={deleteOpen} onOpenChange={open => { setDeleteOpen(open); if (!open) setDeleteConfirm("") }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600" style={{ fontFamily: "Manrope, sans-serif" }}>Delete Account</DialogTitle>
            <DialogDescription>
              This will permanently delete all your data, cards, and transaction history. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 leading-relaxed">
              ⚠️ All accounts, cards, and history will be permanently removed within 30 days.
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="delete-confirm">Type <strong>DELETE</strong> to confirm</Label>
              <Input id="delete-confirm" placeholder="DELETE" value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" disabled={deleteConfirm !== "DELETE"}
              onClick={() => setDeleteOpen(false)}>
              Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
