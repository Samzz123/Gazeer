import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  icon?: ReactNode
  bgColor?: string
  textColor?: string
}

export default function StatCard({ label, value, icon, bgColor = 'bg-blue-light', textColor = 'text-[#3979E8]' }: StatCardProps) {
  return (
    <div className={`${bgColor} rounded-2xl p-5 flex items-center gap-4`}>
      {icon && (
        <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
          {icon}
        </div>
      )}
      <div>
        <p className="text-navy/60 text-sm">{label}</p>
        <p className={`font-bold text-xl ${textColor}`}>{value}</p>
      </div>
    </div>
  )
}
