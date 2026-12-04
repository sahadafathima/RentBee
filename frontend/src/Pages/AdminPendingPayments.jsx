import { useEffect, useState } from 'react'
import { Eye, CheckCircle2, X } from 'lucide-react'
import AdminLayout from '../Components/AdminLayout'
import AdminPaymentSubNav from '../Components/AdminPaymentSubNav'
import AdminPaymentTable from '../Components/AdminPaymentTable'
import AdminTransactionModal from '../Components/AdminTransactionModal'
import {
  getAdminPayments,
  getAdminPaymentSummary,
  confirmOfflineBookingPayment,
} from '../services/api'
import { formatKolkataDateTime } from '../utils/dateUtils'

export default function AdminPendingPayments() {
  const [rows, setRows] = useState([])
  const [summary, setSummary] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedTx, setSelectedTx] = useState(null)

  const currentRequestKey = `${page}|${appliedSearch}|${methodFilter}|${refreshKey}`
  const [prevRequestKey, setPrevRequestKey] = useState(currentRequestKey)
  if (currentRequestKey !== prevRequestKey) {
    setPrevRequestKey(currentRequestKey)
    setLoading(true)
    setError('')
  }

  useEffect(() => {
    let active = true
    getAdminPaymentSummary()
      .then((data) => {
        if (active) setSummary(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [refreshKey])

  useEffect(() => {
    let active = true
    const params = {
      category: 'pending',
      page,
      page_size: 10,
    }
    if (appliedSearch) params.search = appliedSearch
    if (methodFilter) params.payment_method = methodFilter

    getAdminPayments(params)
      .then((res) => {
        if (!active) return
        setRows(res.results || [])
        setTotalPages(res.total_pages || 1)
        setTotalCount(res.count || 0)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load pending payments.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, appliedSearch, methodFilter, refreshKey])

  const handleConfirmOffline = async (row) => {
    if (!window.confirm(`Confirm offline cash payment of ₹${row.payment_amount} for ${row.booking_reference}?`)) {
      return
    }
    setBusyId(row.id)
    setError('')
    setSuccessMsg('')
    try {
      await confirmOfflineBookingPayment(row.id)
      setSuccessMsg(`Offline payment confirmed for ${row.booking_reference}.`)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.message || 'Failed to confirm offline payment.')
    } finally {
      setBusyId(null)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  const handleReset = () => {
    setSearch('')
    setAppliedSearch('')
    setMethodFilter('')
    setPage(1)
  }

  const columns = [
    {
      key: 'payment_id',
      label: 'Payment ID',
      cellClassName: 'font-mono font-bold text-[#302820] whitespace-nowrap',
      render: (row) => row.payment_id,
    },
    {
      key: 'booking_reference',
      label: 'Booking ID',
      cellClassName: 'whitespace-nowrap',
      render: (row) => (
        <div>
          <span className="font-mono font-bold text-[#9D4C29] block">{row.booking_reference}</span>
          <span className="text-[10px] text-gray-500">{row.booking_status_display}</span>
        </div>
      ),
    },
    {
      key: 'user_name',
      label: 'User Name',
      render: (row) => <span className="font-semibold text-[#302820]">{row.user_name || '—'}</span>,
    },
    {
      key: 'user_email',
      label: 'User Email',
      render: (row) => <span className="text-gray-600">{row.user_email || '—'}</span>,
    },
    {
      key: 'item_name',
      label: 'Item Name',
      render: (row) => <span className="font-medium text-[#302820]">{row.item_name || '—'}</span>,
    },
    {
      key: 'payment_amount',
      label: 'Payment Amount',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-bold text-[#9D4C29] whitespace-nowrap',
      render: (row) => `₹${row.payment_amount}`,
    },
    {
      key: 'payment_method',
      label: 'Payment Method',
      cellClassName: 'whitespace-nowrap',
      render: (row) => row.payment_method_display || row.payment_method || '—',
    },
    {
      key: 'payment_date',
      label: 'Payment Date',
      cellClassName: 'whitespace-nowrap text-gray-600',
      render: (row) => (row.created_at ? formatKolkataDateTime(row.created_at) : '—'),
    },
    {
      key: 'payment_status',
      label: 'Payment Status',
      headerClassName: 'text-center',
      cellClassName: 'text-center whitespace-nowrap',
      render: (row) => (
        <span className="inline-flex rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
          {row.payment_status_display || 'Pending Payment'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          {row.payment_method === 'offline' && row.booking_status === 'waiting_for_pickup' && (
            <button
              type="button"
              disabled={busyId === row.id}
              onClick={() => handleConfirmOffline(row)}
              className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
            >
              {busyId === row.id ? 'Confirming...' : 'Confirm Cash'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSelectedTx(row)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#e5d9cf] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#302820] hover:bg-orange-50 hover:text-[#9D4C29] transition cursor-pointer"
          >
            <Eye size={13} /> View
          </button>
        </div>
      ),
    },
  ]

  return (
    <AdminLayout
      pageTitle="Pending Payments"
      breadcrumbs={['Admin Panel', 'Payment & Refund', 'Pending']}
    >
      <div className="space-y-6 text-[#302820]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pending Payments</h1>
          <p className="mt-1 text-sm text-gray-500">
            All historical bookings where payment is currently pending verification.
          </p>
        </div>

        <AdminPaymentSubNav summary={summary} />

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>{successMsg}</span>
            </div>
            <button type="button" onClick={() => setSuccessMsg('')} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
              <X size={14} />
            </button>
          </div>
        )}

        <AdminPaymentTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          emptyTitle="No pending payments found"
          emptyMessage="There are no bookings with pending payments matching your search."
          search={search}
          onSearchChange={(val) => {
            setSearch(val)
            if (!val.trim() && appliedSearch) {
              setAppliedSearch('')
              setPage(1)
            }
          }}
          onSearchSubmit={handleSearchSubmit}
          onReset={handleReset}
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageChange={setPage}
          filterSlot={
            <div>
              <label className="mr-2 font-semibold text-gray-500">Method:</label>
              <select
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value)
                  setPage(1)
                }}
                className="rounded-lg border border-[#e5d9cf] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#9D4C29]"
              >
                <option value="">All Methods</option>
                <option value="online">Online Payment (Razorpay)</option>
                <option value="offline">Pay at Pickup (Cash)</option>
              </select>
            </div>
          }
        />

        <AdminTransactionModal
          transaction={selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      </div>
    </AdminLayout>
  )
}
