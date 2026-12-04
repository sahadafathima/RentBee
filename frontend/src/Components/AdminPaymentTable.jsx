import { Search, RotateCcw, Clock, Package, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'

export default function AdminPaymentTable({
  columns,
  rows,
  loading,
  error,
  emptyTitle = 'No transactions found',
  emptyMessage = 'Try adjusting your search or filter criteria.',
  search,
  onSearchChange,
  onSearchSubmit,
  onReset,
  searchPlaceholder = 'Search by Booking ID, Payment ID, Transaction ID, user name, email, or item...',
  filterSlot = null,
  page,
  totalPages,
  totalCount,
  onPageChange,
}) {
  return (
    <div className="space-y-4">
      {/* Search & Filter Card */}
      <div className="rounded-2xl border border-[#eee3da] bg-white p-4 shadow-xs space-y-3">
        <form onSubmit={onSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-[#e5d9cf] bg-white pl-9 pr-4 py-2 text-xs outline-none focus:border-[#9D4C29]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#9D4C29] px-5 py-2 text-xs font-bold text-white hover:bg-[#813d21] transition cursor-pointer"
          >
            <Search size={14} /> Search
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e5d9cf] bg-white px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </form>

        {filterSlot && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#f0e9e3] text-xs">
            {filterSlot}
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-900 flex items-center gap-2" role="alert">
          <AlertTriangle size={16} className="shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto rounded-2xl border border-[#eee3da] bg-white shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-gray-500 space-y-2">
            <Clock size={28} className="mx-auto text-orange-400 animate-spin" />
            <p className="text-xs font-semibold">Loading transactions...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-gray-500 space-y-2">
            <Package size={32} className="mx-auto text-orange-300" />
            <h3 className="text-sm font-bold text-[#302820]">{emptyTitle}</h3>
            <p className="text-xs text-gray-400">{emptyMessage}</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#f7eee7] text-[#51463d] uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className={`p-3.5 whitespace-nowrap ${col.headerClassName || ''}`}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e9e3]">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FFFDFB] transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className={`p-3.5 ${col.cellClassName || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination Footer */}
        {!loading && rows.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-[#f0e9e3] text-xs text-gray-600">
            <div>
              Showing page <span className="font-bold text-[#302820]">{page}</span> of{' '}
              <span className="font-bold text-[#302820]">{totalPages}</span> ({totalCount} total records)
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(Math.max(1, page - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e5d9cf] bg-white px-3 py-1.5 font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e5d9cf] bg-white px-3 py-1.5 font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition cursor-pointer"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
