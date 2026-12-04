import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, ExternalLink } from 'lucide-react'
import { useNotifications } from '../Context/NotificationContext'

function defaultUserNotificationLink(n) {
  if (!n.item && !n.booking) return null
  const to = n.booking
    ? n.event === 'requested'
      ? `/host-hub?tab=incoming&highlight=${n.booking}`
      : `/bookings/${n.booking}`
    : `/items/${n.item}`
  const label = n.booking
    ? n.event === 'requested'
      ? 'Review request'
      : 'View booking'
    : `View ${n.item_name || 'Item'}`
  return { to, label }
}

export default function NotificationBell({
  historyPath = '/notifications',
  getLinkForNotification = defaultUserNotificationLink,
  showPushPrompt = true,
  buttonClassName = 'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-white text-[#D97745] hover:bg-orange-50 transition cursor-pointer',
}) {
  const location = useLocation()
  const {
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    refresh,
    pushSupported,
    pushPermission,
    enablePushNotifications,
  } = useNotifications()

  const [isNotifOpen, setIsNotifOpen] = useState(false)
  const notifRef = useRef(null)

  const [prevPath, setPrevPath] = useState(location.pathname)
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname)
    setIsNotifOpen(false)
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleMarkAsRead = (id, e) => {
    e?.stopPropagation()
    void markRead(id).catch(() => {})
  }

  const handleMarkAllRead = () => {
    void markAllRead().catch(() => {})
  }

  return (
    <div className="relative" ref={notifRef}>
      <button
        type="button"
        onClick={() => {
          refresh()
          setIsNotifOpen((prev) => !prev)
        }}
        aria-label="Notifications"
        title="Notifications"
        className={buttonClassName}
      >
        <Bell size={15} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97745] px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isNotifOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-orange-100 bg-white shadow-xl z-50 overflow-hidden text-left">
          <div className="flex items-center justify-between border-b border-orange-100 px-4 py-3 bg-[#FFFCF9]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#352720]">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#D97745]">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-[#D97745] hover:text-[#9D4C29] transition cursor-pointer"
              >
                Mark all as read
              </button>
            )}
          </div>

          {showPushPrompt && pushSupported && pushPermission === 'default' && (
            <div className="bg-orange-50 border-b border-orange-100 p-2.5 flex items-center justify-between text-xs">
              <span className="text-gray-700 text-[11px]">Enable browser notifications?</span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await enablePushNotifications()
                  } catch (err) {
                    alert(err.message || 'Could not enable push.')
                  }
                }}
                className="rounded-lg bg-[#D97745] px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#B85D32] transition cursor-pointer"
              >
                Enable
              </button>
            </div>
          )}

          <Link
            to={historyPath}
            onClick={() => setIsNotifOpen(false)}
            className="block border-b border-orange-100 p-3 text-xs font-bold text-[#9D4C29] hover:bg-orange-50/40"
          >
            View notification history
          </Link>

          <div className="max-h-80 overflow-y-auto divide-y divide-orange-50">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-500">
                No notifications yet.
              </div>
            ) : (
              notifications.map((n) => {
                const actionLink = getLinkForNotification(n)
                return (
                  <div
                    key={n.id}
                    className={`p-3.5 transition flex gap-3 ${
                      n.is_read ? 'bg-white opacity-85' : 'bg-orange-50/50'
                    }`}
                  >
                    <div className="mt-1 shrink-0">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          n.is_read ? 'bg-transparent' : 'bg-[#D97745]'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#352720] leading-snug">
                        {n.title}
                      </p>
                      <p className="mt-1 text-[11px] text-gray-600 leading-relaxed">
                        {n.message}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {actionLink && (
                          <Link
                            to={actionLink.to}
                            onClick={() => {
                              if (!n.is_read) handleMarkAsRead(n.id)
                              setIsNotifOpen(false)
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97745] hover:underline"
                          >
                            <span>{actionLink.label}</span>
                            <ExternalLink size={11} />
                          </Link>
                        )}
                        {!n.is_read && (
                          <button
                            type="button"
                            onClick={(e) => handleMarkAsRead(n.id, e)}
                            className="text-[10px] text-gray-400 hover:text-gray-700 ml-auto cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
