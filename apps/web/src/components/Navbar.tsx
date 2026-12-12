import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Eye, Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const links = [
    { label: 'Home', href: '/' },
    { label: 'Features', href: '/#features' },
    { label: 'About', href: '/#about' },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-blue-light">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Eye className="text-[#3979E8]" size={26} strokeWidth={2} />
          <span className="font-bold text-lg text-navy">GazeAssist</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <a
              key={l.label}
              href={l.href}
              className={`text-sm font-medium transition-colors ${
                location.pathname === l.href ? 'text-[#3979E8]' : 'text-navy/70 hover:text-navy'
              }`}
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2 rounded-full text-sm font-semibold border-2 border-navy/20 text-navy hover:border-navy/40 transition-colors"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="px-5 py-2 rounded-full text-sm font-semibold bg-[#FF7A2F] text-white hover:bg-orange-500 transition-colors shadow-sm"
          >
            Get Started
          </Link>
        </div>

        <button
          className="md:hidden p-2 rounded-lg text-navy"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="md:hidden bg-white border-b border-blue-light px-6 py-4 flex flex-col gap-4"
          >
            {links.map(l => (
              <a key={l.label} href={l.href} className="text-navy font-medium" onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
            <Link to="/login" className="text-navy font-medium" onClick={() => setOpen(false)}>Login</Link>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[#FF7A2F] text-white text-center"
              onClick={() => setOpen(false)}
            >
              Get Started
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
