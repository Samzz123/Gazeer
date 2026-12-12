import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import CalibrationPage from './pages/CalibrationPage'
import CommunicationBoard from './pages/CommunicationBoard'
import WatchMedia from './pages/WatchMedia'
import GamePage from './pages/GamePage'
import HelpAlerts from './pages/HelpAlerts'
import SettingsPage from './pages/SettingsPage'
import CaregiverSetup from './pages/CaregiverSetup'
import { GazeProvider } from './gaze/GazeProvider'

export default function App() {
  return (
    <SettingsProvider>
      <GazeProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/caregiver-setup" element={<CaregiverSetup />} />
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="calibration" element={<CalibrationPage />} />
            <Route path="communicate" element={<CommunicationBoard />} />
            <Route path="media" element={<WatchMedia />} />
            <Route path="game" element={<GamePage />} />
            <Route path="help" element={<HelpAlerts />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
        </BrowserRouter>
      </GazeProvider>
    </SettingsProvider>
  )
}
