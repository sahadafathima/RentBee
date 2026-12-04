import { useEffect, useState } from 'react'
import { Eye, RefreshCw, CheckCircle2, X } from 'lucide-react'
import AdminLayout from '../Components/AdminLayout'
import AdminPaymentSubNav from '../Components/AdminPaymentSubNav'
import AdminPaymentTable from '../Components/AdminPaymentTable'
import AdminTransactionModal from '../Components/AdminTransactionModal'
import {
  getAdminPayments,
  getAdminPaymentSummary,
  retryBookingRefund,
  confirmOfflineRefund,
} from '../services/api'
import { formatKolkataDateTime } from '../utils/dateUtils'

function getRefundStatusBadge(status, label) {
  if (status === 'processed') {
    return { label: label || 'Refund Completed', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
  }
  if (status === 'pending') {
    return { label: label || 'Refund Processing', cls: 'bg-amber-100 text-amber-800 border-amber-200' }
  }
  if (status === 'failed') {
    return { label: label || 'Refund Failed', cls: 'bg-rose-100 text-rose-800 border-rose-200' }
  }
  return { label: label || 'Not Initiated', cls: 'bg-gray-100 text-gray-700 border-gray-200' }
}

export default function AdminRefundManagement() {
  const [rows, setRows] = useState([])
  const [summary, setSummary] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [methodFilter, setMethodFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedTx, setSelectedTx] = useState(null)

  const currentRequestKey = `${page}|${appliedSearch}|${statusFilter}|${methodFilter}|${refreshKey}`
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
      category: 'refund',
      page,
      page_size: 10,
    }
    if (appliedSearch) params.search = appliedSearch
    if (statusFilter) params.status = statusFilter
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
        setError(err.message || 'Failed to load refund records.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, appliedSearch, statusFilter, methodFilter, refreshKey])

  const handleRetryOnlineRefund = async (row) => {
    setBusyId(row.id)
    setError('')
    setSuccessMsg('')
    try {
      const res = await retryBookingRefund(row.id)
      setSuccessMsg(
        res.refund_status === 'processed'
          ? `Refund completed for ${row.booking_reference}.`
          : `Refund status checked/updated (${res.refund_status || 'pending'}) for ${row.booking_reference}.`
      )
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.message || 'Failed to process/reconcile refund.')
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmOfflineRefund = async (row) => {
    if (!window.confirm(`Confirm offline cash refund of ₹${row.refund_amount || row.payment_amount} for ${row.booking_reference}?`)) {
      return
    }
    setBusyId(row.id)
    setError('')
    setSuccessMsg('')
    try {
      await confirmOfflineRefund(row.id)
      setSuccessMsg(`Offline cash refund confirmed for ${row.booking_reference}.`)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.message || 'Failed to confirm offline refund.')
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
    setStatusFilter('')
    setMethodFilter('')
    setPage(1)
  }

  const columns = [
    {
      key: 'refund_id',
      label: 'Refund ID',
      cellClassName: 'font-mono font-bold text-[#302820] whitespace-nowrap',
      render: (row) => row.refund_id,
    },
    {
      key: 'payment_id',
      label: 'Payment ID',
      cellClassName: 'whitespace-nowrap',
      render: (row) => (
        <div>
          <span className="font-mono font-semibold text-[#302820] block">{row.payment_id}</span>
          {row.razorpay_transaction_id && (
            <span className="font-mono text-[10px] text-gray-400 block">{row.razorpay_transaction_id}</span>
          )}
        </div>
      ),
    },
    {
      key: 'booking_reference',
      label: 'Booking ID',
      cellClassName: 'whitespace-nowrap',
      render: (row) => (
        <div>
          <span className="font-mono font-bold text-[#9D4C29] block">{row.booking_reference}</span>
          <span className="text-[10px] text-gray-400">{row.payment_method_display}</span>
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
      label: 'Original Payment',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-semibold text-[#302820] whitespace-nowrap',
      render: (row) => `₹${row.payment_amount}`,
    },
    {
      key: 'refund_amount',
      label: 'Refund Amount',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-bold text-[#9D4C29] whitespace-nowrap',
      render: (row) =>
        row.refund_amount !== null && row.refund_amount !== undefined ? `₹${row.refund_amount}` : '—',
    },
    {
      key: 'refund_date',
      label: 'Refund Date',
      cellClassName: 'whitespace-nowrap text-gray-600',
      render: (row) => (row.refund_date ? formatKolkataDateTime(row.refund_date) : '—'),
    },
    {
      key: 'refund_status',
      label: 'Refund Status',
      headerClassName: 'text-center',
      cellClassName: 'text-center whitespace-nowrap',
      render: (row) => {
        const badge = getRefundStatusBadge(row.refund_status, row.refund_status_display)
        return (
          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}>
            {badge.label}
          </span>
        )
      },
    },
    {
      key: 'refund_reference_id',
      label: 'Refund Reference ID',
      cellClassName: 'font-mono text-[11px] whitespace-nowrap text-gray-700',
      render: (row) => row.refund_reference_id || '—',
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          {row.payment_method === 'online' &&
            row.booking_status === 'cancelled' &&
            (row.refund_status === 'pending' || row.refund_status === 'failed') && (
              <button
                type="button"
                disabled={busyId === row.id}
                onClick={() => handleRetryOnlineRefund(row)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#9D4C29] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#813d21] disabled:opacity-50 transition cursor-pointer"
              >
                <RefreshCw size={11} />
                {busyId === row.id ? 'Syncing...' : 'Sync / Retry'}
              </button>
            )}
          {row.payment_method === 'offline' &&
            row.booking_status === 'cancelled' &&
            row.payment_status === 'paid' &&
            !row.cash_returned_at && (
              <button
                type="button"
                disabled={busyId === row.id}
                onClick={() => handleConfirmOfflineRefund(row)}
                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
              >
                {busyId === row.id ? 'Confirming...' : 'Confirm Cash Refund'}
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
      pageTitle="Refund Management"
      breadcrumbs={['Admin Panel', 'Payment & Refund', 'Refund']}
    >
      <div className="space-y-6 text-[#302820]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Refund Transactions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and reconcile all historical Razorpay and offline cash refunds. Status reflects confirmed backend/gateway state.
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
          emptyTitle="No refund transactions found"
          emptyMessage="Refund records for cancelled paid bookings will appear here."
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
            <>
              <div>
                <label className="mr-2 font-semibold text-gray-500">Refund Status:</label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value)
                    setPage(1)
                  }}
                  className="rounded-lg border border-[#e5d9cf] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#9D4C29]"
                >
                  <option value="">All Refund Statuses</option>
                  <option value="processed">Refund Completed</option>
                  <option value="pending">Refund Processing</option>
                  <option value="failed">Refund Failed</option>
                </select>
              </div>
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
            </>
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
