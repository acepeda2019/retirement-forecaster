import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { YourBasics } from './components/onboarding/YourBasics'
import { YourInvestments } from './components/onboarding/YourInvestments'
import { YourRetirement } from './components/onboarding/YourRetirement'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/onboarding/1" element={<YourBasics />} />
        <Route path="/onboarding/2" element={<YourInvestments />} />
        <Route path="/onboarding/3" element={<YourRetirement />} />
        <Route path="/dashboard" element={<div className="p-8">Dashboard (coming next)</div>} />
        <Route path="/lab" element={<div className="p-8">Sensitivity Lab (coming soon)</div>} />
      </Routes>
    </HashRouter>
  )
}

export default App
