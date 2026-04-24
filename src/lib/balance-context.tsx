import { createContext, useContext, useState } from "react"

interface BalanceContextValue {
  checkingBalance: number
  setCheckingBalance: (updater: (prev: number) => number) => void
}

const BalanceContext = createContext<BalanceContextValue | null>(null)

export function BalanceProvider({ children }: { children: React.ReactNode }) {
  const [checkingBalance, setCheckingBalanceRaw] = useState(24_850.42)

  const setCheckingBalance = (updater: (prev: number) => number) =>
    setCheckingBalanceRaw(prev => updater(prev))

  return (
    <BalanceContext.Provider value={{ checkingBalance, setCheckingBalance }}>
      {children}
    </BalanceContext.Provider>
  )
}

export function useBalance() {
  const ctx = useContext(BalanceContext)
  if (!ctx) throw new Error("useBalance must be used inside BalanceProvider")
  return ctx
}
