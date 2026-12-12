import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Settings, Menu, X, Camera, CameraOff } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { CameraPreview, useGazeTracking } from '../gaze/GazeProvider'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const {
    status,
    error,
    mouseMode,
    cameraStream,
    cameraPreviewVisible,
    setCameraPreviewVisible,
    startTracking,
    stopTracking,
  } = useGazeTracking()

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10">
            <Sidebar />
          </div>
          <button
            className="absolute top-4 right-4 z-20 text-white bg-navy/60 rounded-full p-2"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-white border-b border-blue-light px-6 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <button
            className="lg:hidden p-2 rounded-lg text-navy"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <Eye className="text-[#3979E8]" size={22} />
            <span className="font-bold text-navy">GazeAssist</span>
          </div>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            {!mouseMode && (
              <CameraPreview
                stream={cameraStream}
                visible={cameraPreviewVisible}
                status={status}
                onEnable={() => { void startTracking() }}
                onVisibilityChange={setCameraPreviewVisible}
              />
            )}
            {status === 'active' ? (
              <button
                type="button"
                onClick={stopTracking}
                className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-2 text-sm font-semibold text-green-700"
                aria-label="Stop eye tracking"
              >
                <CameraOff size={17} /> {mouseMode ? 'Mouse tracking on' : 'Camera on'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startTracking()}
                disabled={status === 'starting'}
                className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2 text-sm font-semibold text-blue-800 disabled:opacity-60"
                aria-label={mouseMode ? 'Start mouse tracking' : 'Enable camera eye tracking'}
              >
                <Camera size={17} /> {status === 'starting' ? 'Starting…' : mouseMode ? 'Start mouse tracking' : 'Enable camera'}
              </button>
            )}
            <button
              onClick={() => navigate('/app/settings')}
              className="p-2.5 rounded-xl hover:bg-blue-light text-navy/60 hover:text-navy transition-colors"
              aria-label="Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="mx-6 mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {error} You can also use <a className="font-semibold underline" href="?input=mouse">mouse mode</a>.
          </div>
        )}

        <motion.main
          className="flex-1 p-6 lg:p-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          key={typeof window !== 'undefined' ? window.location.pathname : ''}
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  )
}
