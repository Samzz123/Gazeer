import { NavLink } from 'react-router-dom'
import { Eye, LayoutDashboard, MessageSquare, Play, Gamepad2, Bell, Settings } from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/app/dashboard' },
  { label: 'Communicate', icon: MessageSquare, path: '/app/communicate' },
  { label: 'Watch & Media', icon: Play, path: '/app/media' },
  { label: 'Game', icon: Gamepad2, path: '/app/game' },
  { label: 'Help & Alerts', icon: Bell, path: '/app/help' },
  { label: 'Settings', icon: Settings, path: '/app/settings' },
]

export default function Sidebar() {
  return (
    <aside className="w-60 min-h-screen bg-navy flex flex-col">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-white/10">
        <Eye className="text-[#3979E8]" size={24} strokeWidth={2} />
        <span className="font-bold text-lg text-white">GazeAssist</span>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#3979E8] text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 pb-6">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/10">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-[#3979E8] flex items-center justify-center text-white text-sm font-bold">
              U
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-navy rounded-full" />
          </div>
          <div>
            <p className="text-white text-sm font-medium">User</p>
            <p className="text-white/50 text-xs">Care Mode</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
