import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface FeatureCardProps {
  icon: ReactNode
  title: string
  description: string
  iconBg?: string
  onClick?: () => void
  arrowColor?: string
  className?: string
}

export default function FeatureCard({
  icon,
  title,
  description,
  iconBg = 'bg-blue-light',
  onClick,
  arrowColor = 'text-[#3979E8]',
  className = '',
}: FeatureCardProps) {
  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 8px 32px 0 rgba(20,43,85,0.14)' }}
      className={`bg-white rounded-2xl p-6 shadow-card cursor-pointer flex flex-col gap-4 ${className}`}
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={e => e.key === 'Enter' && onClick?.()}
      role={onClick ? 'button' : undefined}
    >
      <div className={`w-14 h-14 rounded-2xl ${iconBg} flex items-center justify-center`}>
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-bold text-navy text-lg mb-1">{title}</h3>
        <p className="text-navy/60 text-sm leading-relaxed">{description}</p>
      </div>
      {onClick && (
        <span className={`text-xl font-bold ${arrowColor}`}>→</span>
      )}
    </motion.div>
  )
}
