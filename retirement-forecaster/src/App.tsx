import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/onboarding/:step" element={<div>Onboarding</div>} />
        <Route path="/dashboard" element={<div>Dashboard</div>} />
        <Route path="/lab" element={<div>Sensitivity Lab</div>} />
      </Routes>
    </HashRouter>
  )
}

export default App
