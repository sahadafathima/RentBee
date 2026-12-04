import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, RotateCcw, ArrowRight, AlertTriangle } from 'lucide-react'
import AdminLayout from '../Components/AdminLayout'
import AdminPaymentSubNav from '../Components/AdminPaymentSubNav'
import { getAdminPaymentSummary } from '../services/api'

export default function AdminPaymentsOverview() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminPaymentSummary()
      .then((data) => {
        if (active) {
          setSummary(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load payment summary.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const cards = [
    {
      title: 'Completed',
      description: 'View all backend-verified completed payments and Razorpay transaction records.',
      to: '/admin/payments/completed',
      icon: CheckCircle2,
      count: summary?.completed_count ?? 0,
      amount: summary?.completed_amount ? `₹${summary.completed_amount}` : '₹0.00',
      subLabel: `${summary?.paid_count ?? 0} verified paid`,
      accent: 'border-emerald-200 bg-emerald-50/40 text-emerald-800',
      iconColor: 'text-emerald-600 bg-emerald-100',
    },
    {
      title: 'Pending',
      description: 'Monitor bookings with pending payments across online Razorpay and offline cash methods.',
      to: '/admin/payments/pending',
      icon: Clock,
      count: summary?.pending_count ?? 0,
      amount: summary?.pending_amount ? `₹${summary.pending_amount}` : '₹0.00',
      subLabel: `${summary?.failed_count ?? 0} failed attempts`,
      accent: 'border-amber-200 bg-amber-50/40 text-amber-800',
      iconColor: 'text-amber-700 bg-amber-100',
    },
    {
      title: 'Refund',
      description: 'Track initiated, processing, failed, and gateway-confirmed completed refunds.',
      to: '/admin/payments/refund',
      icon: RotateCcw,
      count: summary?.refund_count ?? 0,
      amount: summary?.refunded_amount ? `₹${summary.refunded_amount}` : '₹0.00',
      subLabel: `${summary?.refund_processed_count ?? 0} completed • ${summary?.refund_pending_count ?? 0} processing`,
      accent: 'border-orange-200 bg-[#FFF0E7]/60 text-[#9D4C29]',
      iconColor: 'text-[#9D4C29] bg-[#FFF0E7]',
    },
  ]

  return (
    <AdminLayout
      pageTitle="Payment & Refund"
      breadcrumbs={['Admin Panel', 'Payment & Refund']}
    >
      <div className="space-y-6 text-[#302820]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment & Refund Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage all historical completed payments, pending payments, and refund transactions.
          </p>
        </div>

        <AdminPaymentSubNav summary={summary} />

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-900 flex items-center gap-2" role="alert">
            <AlertTriangle size={16} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-48 rounded-2xl border border-[#eee3da] bg-white p-6 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {cards.map((card) => {
              const Icon = card.icon
              return (
                <Link
                  key={card.title}
                  to={card.to}
                  className="group flex flex-col justify-between rounded-2xl border border-[#eee3da] bg-white p-6 shadow-xs transition hover:border-[#9D4C29]/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconColor}`}>
                        <Icon size={22} />
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold ${card.accent}`}>
                        {card.count} records
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-[#302820] group-hover:text-[#9D4C29] transition">
                      {card.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-gray-500 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#f0e9e3] flex items-center justify-between">
                    <div>
                      <span className="block text-base font-bold text-[#302820]">{card.amount}</span>
                      <span className="text-[11px] text-gray-500">{card.subLabel}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9D4C29] group-hover:translate-x-0.5 transition">
                      Open <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
