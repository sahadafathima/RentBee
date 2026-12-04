import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Users,
  LayoutGrid,
  Package,
  CalendarDays,
  Boxes,
  CreditCard,
  ChevronRight,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react'
import rentBeeLogo from '../assets/rentbee_logo.png'
import { userLogout } from '../services/authentication'
import NotificationBell from './NotificationBell'

const NAV = [
  { path: '/admin/users', label: 'User Management', icon: Users },
  { path: '/admin/categories', label: 'Category Management', icon: LayoutGrid },
  { path: '/admin/items', label: 'Item Management', icon: Package },
  { path: '/admin/bookings', label: 'Booking Management', icon: CalendarDays },
  { path: '/admin/inventory', label: 'Inventory Management', icon: Boxes },
  { path: '/admin/payments', label: 'Payment & Refund', icon: CreditCard },
]

function getAdminNotificationLink(n) {
  if (!n.booking && !n.item) return null
  if (
    n.event === 'admin_refund_initiated' ||
    n.event === 'admin_refund_processed' ||
    n.event === 'admin_refund_failed'
  ) {
    return { to: '/admin/payments/refund', label: 'View Refunds' }
  }
  if (n.event === 'admin_payment_verified') {
    return { to: '/admin/payments/completed', label: 'View Payments' }
  }
  if (n.booking) {
    return { to: '/admin/bookings', label: 'View Bookings' }
  }
  return { to: '/admin/items', label: `View ${n.item_name || 'Items'}` }
}

export default function AdminLayout({ pageTitle = 'Overview', breadcrumbs = [], children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleAdminLogout = async () => {
    await userLogout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[#FAF5F0] text-[#302820] font-sans">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-[#FAF5F0] z-50 flex flex-col py-6 px-4 border-r border-[#eee3da] transition-transform duration-200 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-2 mb-8">
          <Link to="/admin/users" className="flex items-center gap-3" onClick={() => setMobileNavOpen(false)}>
            <img
              src={rentBeeLogo}
              alt="RentBee Logo"
              className="h-10 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="md:hidden rounded-lg p-1.5 text-gray-500 hover:bg-white cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 flex flex-col gap-1.5">
          {NAV.map(({ path, label, icon: Icon }) => {
            const isActive =
              pathname === path ||
              (path === '/admin/payments' && pathname.startsWith('/admin/payments'))
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'bg-[#FFF0E7] text-[#9D4C29] font-semibold border border-orange-200/60 shadow-xs'
                    : 'text-[#51463d] hover:bg-white hover:text-[#302820]'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-[#9D4C29]' : 'text-gray-400'} />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-[#eee3da] flex flex-col gap-2">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#766B63] hover:text-[#302820] transition rounded-lg hover:bg-white"
          >
            <ExternalLink size={15} />
            <span>View Marketplace</span>
          </Link>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-600 hover:text-red-700 transition rounded-lg hover:bg-red-50 text-left w-full cursor-pointer"
          >
            <LogOut size={15} />
            <span>Sign Out Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="md:pl-64">
        <header className="fixed top-0 left-0 md:left-64 right-0 h-16 bg-white/90 backdrop-blur-md shadow-xs z-40 flex items-center justify-between px-4 sm:px-8 border-b border-[#eee3da]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden rounded-lg border border-[#eee3da] bg-white p-1.5 text-[#302820] hover:bg-[#FAF5F0] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <span className="text-lg sm:text-xl font-bold text-[#302820] truncate">{pageTitle}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Notification Bell Icon */}
            <NotificationBell
              historyPath="/admin/notifications"
              getLinkForNotification={getAdminNotificationLink}
              showPushPrompt={false}
              buttonClassName="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-white text-[#D97745] hover:bg-orange-50 transition cursor-pointer"
            />

            {/* Profile Icon Only (no text) */}
            <Link
              to="/admin/profile"
              aria-label="Admin Profile"
              title="Admin Profile"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                pathname === '/admin/profile'
                  ? 'border-[#9D4C29] bg-[#FFF0E7] text-[#9D4C29]'
                  : 'border-orange-200 bg-white text-[#9D4C29] hover:bg-orange-50'
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
              </svg>
            </Link>
          </div>
        </header>

        <main className="pt-20 p-4 sm:p-8 min-h-screen bg-[#FAF5F0]">
          {breadcrumbs.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-5 flex-wrap">
              {breadcrumbs.map((b, i) => (
                <span key={b} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight size={13} className="text-gray-400" />}
                  <span className={i === breadcrumbs.length - 1 ? 'text-[#9D4C29] font-medium' : ''}>{b}</span>
                </span>
              ))}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
