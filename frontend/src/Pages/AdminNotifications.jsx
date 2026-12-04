import AdminLayout from '../Components/AdminLayout'
import BookingNotifications from '../Components/BookingNotifications'

function getAdminNotificationLink(n) {
  if (!n.booking && !n.item) return null
  if (n.event === 'admin_refund_initiated' || n.event === 'admin_refund_processed' || n.event === 'admin_refund_failed') {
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

export default function AdminNotifications() {
  return (
    <AdminLayout
      pageTitle="Notifications"
      breadcrumbs={['Admin Panel', 'Notifications']}
    >
      <BookingNotifications
        history
        showResponseActions={false}
        historyPath="/admin/notifications"
        getLinkForNotification={getAdminNotificationLink}
      />
    </AdminLayout>
  )
}
