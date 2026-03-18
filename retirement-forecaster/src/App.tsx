import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { YourBasics } from './components/onboarding/YourBasics'
import { YourInvestments } from './components/onboarding/YourInvestments'
import { YourRetirement } from './components/onboarding/YourRetirement'
import { DashboardPage } from './components/dashboard/DashboardPage'
import { SensitivityPage } from './components/sensitivity/SensitivityPage'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/onboarding/1" element={<YourBasics />} />
        <Route path="/onboarding/2" element={<YourInvestments />} />
        <Route path="/onboarding/3" element={<YourRetirement />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/lab" element={<SensitivityPage />} />
      </Routes>
    </HashRouter>
  )
}

export default App
