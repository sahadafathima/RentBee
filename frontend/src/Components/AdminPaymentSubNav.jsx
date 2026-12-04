import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, CheckCircle2, Clock, RotateCcw } from 'lucide-react'

export default function AdminPaymentSubNav({ summary = null }) {
  const { pathname } = useLocation()

  const tabs = [
    {
      path: '/admin/payments',
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      path: '/admin/payments/completed',
      label: 'Completed',
      icon: CheckCircle2,
      count: summary?.completed_count,
    },
    {
      path: '/admin/payments/pending',
      label: 'Pending',
      icon: Clock,
      count: summary?.pending_count,
    },
    {
      path: '/admin/payments/refund',
      label: 'Refund',
      icon: RotateCcw,
      count: summary?.refund_count,
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#eee3da] pb-3">
      {tabs.map(({ path, label, icon: Icon, count }) => {
        const isActive = pathname === path
        return (
          <Link
            key={path}
            to={path}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
              isActive
                ? 'bg-[#9D4C29] text-white shadow-xs'
                : 'bg-white text-gray-600 border border-[#eee3da] hover:bg-[#FFF0E7] hover:text-[#9D4C29]'
            }`}
          >
            <Icon size={14} />
            <span>{label}</span>
            {count !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {count}
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )
}
