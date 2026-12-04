import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import AdminLayout from '../Components/AdminLayout'
import AdminPaymentSubNav from '../Components/AdminPaymentSubNav'
import AdminPaymentTable from '../Components/AdminPaymentTable'
import AdminTransactionModal from '../Components/AdminTransactionModal'
import { getAdminPayments, getAdminPaymentSummary } from '../services/api'
import { formatKolkataDateTime } from '../utils/dateUtils'

function getPaymentStatusBadge(status, label) {
  if (status === 'paid') {
    return { label: label || 'Payment Verified', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
  }
  if (status === 'refunded') {
    return { label: label || 'Refunded', cls: 'bg-purple-100 text-purple-800 border-purple-200' }
  }
  return { label: label || status, cls: 'bg-gray-100 text-gray-700 border-gray-200' }
}

export default function AdminCompletedPayments() {
  const [rows, setRows] = useState([])
  const [summary, setSummary] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedTx, setSelectedTx] = useState(null)

  const currentRequestKey = `${page}|${appliedSearch}|${methodFilter}|${statusFilter}`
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
  }, [])

  useEffect(() => {
    let active = true
    const params = {
      category: 'completed',
      page,
      page_size: 10,
    }
    if (appliedSearch) params.search = appliedSearch
    if (methodFilter) params.payment_method = methodFilter
    if (statusFilter) params.status = statusFilter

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
        setError(err.message || 'Failed to load completed payments.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, appliedSearch, methodFilter, statusFilter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  const handleReset = () => {
    setSearch('')
    setAppliedSearch('')
    setMethodFilter('')
    setStatusFilter('')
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
          <span className="text-[10px] text-gray-400">{row.booking_status_display}</span>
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
      render: (row) =>
        row.payment_verified_at
          ? formatKolkataDateTime(row.payment_verified_at)
          : row.payment_date
            ? formatKolkataDateTime(row.payment_date)
            : '—',
    },
    {
      key: 'payment_status',
      label: 'Payment Status',
      headerClassName: 'text-center',
      cellClassName: 'text-center whitespace-nowrap',
      render: (row) => {
        const badge = getPaymentStatusBadge(row.payment_status, row.payment_status_display)
        return (
          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}>
            {badge.label}
          </span>
        )
      },
    },
    {
      key: 'razorpay_transaction_id',
      label: 'Razorpay Transaction ID',
      cellClassName: 'font-mono text-[11px] whitespace-nowrap text-gray-700',
      render: (row) => row.razorpay_transaction_id || '—',
    },
    {
      key: 'actions',
      label: 'Details',
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedTx(row)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#e5d9cf] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#302820] hover:bg-orange-50 hover:text-[#9D4C29] transition cursor-pointer"
        >
          <Eye size={13} /> View
        </button>
      ),
    },
  ]

  return (
    <AdminLayout
      pageTitle="Completed Payments"
      breadcrumbs={['Admin Panel', 'Payment & Refund', 'Completed']}
    >
      <div className="space-y-6 text-[#302820]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Completed Payments</h1>
          <p className="mt-1 text-sm text-gray-500">
            All historical payments confirmed and verified by the backend or Razorpay payment gateway.
          </p>
        </div>

        <AdminPaymentSubNav summary={summary} />

        <AdminPaymentTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          emptyTitle="No completed payments found"
          emptyMessage="Verified online and offline payments will appear here."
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
              <div>
                <label className="mr-2 font-semibold text-gray-500">Status:</label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value)
                    setPage(1)
                  }}
                  className="rounded-lg border border-[#e5d9cf] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#9D4C29]"
                >
                  <option value="">All Verified</option>
                  <option value="paid">Payment Verified</option>
                  <option value="refunded">Refunded</option>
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
