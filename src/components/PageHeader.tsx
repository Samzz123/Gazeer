import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  back?: boolean
  actions?: ReactNode
}

export default function PageHeader({ title, subtitle, back = true, actions }: PageHeaderProps) {
  const navigate = useNavigate()
  return (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-4">
        {back && (
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-blue-light text-navy/60 hover:text-navy transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold text-navy">{title}</h1>
          {subtitle && <p className="text-navy/60 text-sm mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}
