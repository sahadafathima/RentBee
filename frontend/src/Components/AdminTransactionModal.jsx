import { X } from 'lucide-react'
import { formatKolkataDateTime } from '../utils/dateUtils'

export default function AdminTransactionModal({ transaction, onClose }) {
  if (!transaction) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-[#eee3da] bg-white shadow-xl overflow-hidden text-xs text-[#302820]">
        <div className="flex items-center justify-between border-b border-[#eee3da] bg-[#FAF5F0] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#302820]">
              Transaction Details — {transaction.payment_id}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Booking Reference: <span className="font-mono font-bold text-[#9D4C29]">{transaction.booking_reference}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-white cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#f0e9e3] bg-[#FFFDFB] p-3.5">
            <div>
              <span className="text-[11px] text-gray-500 block">Customer</span>
              <span className="font-semibold block">{transaction.user_name || '—'}</span>
              <span className="text-gray-500 block">{transaction.user_email || '—'}</span>
            </div>
            <div>
              <span className="text-[11px] text-gray-500 block">Item & Host</span>
              <span className="font-semibold block">{transaction.item_name || '—'}</span>
              <span className="text-gray-500 block">Host: {transaction.owner_name || '—'}</span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[#f0e9e3] p-3.5">
            <h3 className="font-bold text-[#302820] border-b border-[#f0e9e3] pb-1.5">
              Payment Summary
            </h3>
            <div className="flex justify-between">
              <span className="text-gray-500">Booking Status</span>
              <span className="font-semibold">{transaction.booking_status_display || transaction.booking_status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment Status</span>
              <span className="font-semibold text-[#9D4C29]">{transaction.payment_status_display}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-medium">{transaction.payment_method_display}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Amount</span>
              <span className="font-bold text-sm text-[#9D4C29]">₹{transaction.payment_amount}</span>
            </div>
            <div className="flex justify-between text-[11px] text-gray-500">
              <span>Rental / Deposit Breakdown</span>
              <span>₹{transaction.rental_amount} + ₹{transaction.deposit_amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Razorpay Order ID</span>
              <span className="font-mono">{transaction.razorpay_order_id || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Razorpay Transaction ID</span>
              <span className="font-mono">{transaction.razorpay_transaction_id || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment Date</span>
              <span>{transaction.payment_date ? formatKolkataDateTime(transaction.payment_date) : '—'}</span>
            </div>
          </div>

          {(transaction.refund_status || transaction.refund_reference_id || transaction.refund_amount) && (
            <div className="space-y-2 rounded-xl border border-orange-100 bg-[#FAF5F0]/60 p-3.5">
              <h3 className="font-bold text-[#302820] border-b border-[#eee3da] pb-1.5">
                Refund Summary
              </h3>
              <div className="flex justify-between">
                <span className="text-gray-500">Refund ID</span>
                <span className="font-mono font-semibold">{transaction.refund_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Refund Status</span>
                <span className="font-semibold">{transaction.refund_status_display || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Refund Amount</span>
                <span className="font-bold">
                  {transaction.refund_amount !== null && transaction.refund_amount !== undefined
                    ? `₹${transaction.refund_amount}`
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Refund Reference ID</span>
                <span className="font-mono">{transaction.refund_reference_id || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Refund Date</span>
                <span>{transaction.refund_date ? formatKolkataDateTime(transaction.refund_date) : '—'}</span>
              </div>
              {transaction.refund_error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-2 text-rose-800">
                  <span className="font-semibold">Gateway Error: </span>
                  {transaction.refund_error}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-[#eee3da] px-5 py-3 flex justify-end bg-[#FAF5F0]/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#9D4C29] px-5 py-2 text-xs font-bold text-white hover:bg-[#813d21] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
