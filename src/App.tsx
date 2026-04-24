import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Layout } from "@/components/Layout"
import { Home } from "@/pages/Home"
import { Payments } from "@/pages/Payments"
import { Cards } from "@/pages/Cards"
import { Settings } from "@/pages/Settings"
import { BalanceProvider } from "@/lib/balance-context"

export function App() {
  return (
    <BalanceProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </BalanceProvider>
  )
}

export default App
