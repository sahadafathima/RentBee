
import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart } from 'lucide-react'
import rentBeeLogo from '../assets/rentbee_logo.png'
import { hasActiveSession } from '../services/authentication'
import { useWishlist } from '../Context/WishlistContext'
import NotificationBell from './NotificationBell'

function Navbar() {
  const location = useLocation()
  const [isLoggedIn, setIsLoggedIn] = useState(() => hasActiveSession())
  const { wishlistCount } = useWishlist()

  useEffect(() => {
    const updateAuth = () => {
      setIsLoggedIn(hasActiveSession())
    }

    window.addEventListener('rentbee:auth-changed', updateAuth)
    window.addEventListener('rentbee:auth-expired', updateAuth)
    window.addEventListener('storage', updateAuth)
    return () => {
      window.removeEventListener('rentbee:auth-changed', updateAuth)
      window.removeEventListener('rentbee:auth-expired', updateAuth)
      window.removeEventListener('storage', updateAuth)
    }
  }, [])

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-orange-100 bg-[#FFFCF9] px-3 py-2 sm:px-5">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">

        {/* RentBee Logo */}
        <Link to="/" className="flex shrink-0 items-center">
          <img
            src={rentBeeLogo}
            alt="RentBee Logo"
            className="h-10 w-auto object-contain"
          />
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-1.5 text-[10px] font-medium sm:gap-2 sm:text-xs">

          {/* Home - Hide on Home page */}
          {location.pathname !== '/' && (
            <Link
              to="/"
              className="whitespace-nowrap rounded-full border border-orange-200 bg-white px-2.5 py-1.5 text-[#49362D] hover:bg-orange-50 sm:px-3"
            >
              Home
            </Link>
          )}

          {/* Browse Items */}
          <Link
            to="/browse"
            className="whitespace-nowrap rounded-full border border-orange-200 bg-white px-2.5 py-1.5 text-[#49362D] hover:bg-orange-50 sm:px-3"
          >
            Browse Items
          </Link>

          {/* List an Item */}
          <Link
            to="/list-item"
            className="whitespace-nowrap rounded-full bg-[#D97745] px-2.5 py-1.5 text-white hover:bg-[#B85D32] sm:px-3"
          >
            + List an Item
          </Link>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            title="My Wishlist"
            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-white text-[#D97745] hover:bg-orange-50 transition"
          >
            <Heart
              size={15}
              className={wishlistCount > 0 ? 'fill-[#D97745] text-[#D97745]' : 'text-[#D97745]'}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97745] px-1 text-[10px] font-bold text-white shadow-xs">
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </Link>

          {/* In-App Notifications Bell for Logged-In Users */}
          {isLoggedIn && <NotificationBell />}

          {/* My Bookings */}
          <Link
            to="/bookings"
            className="hidden whitespace-nowrap rounded-full border border-orange-200 bg-white px-3 py-1.5 text-[#49362D] hover:bg-orange-50 sm:block"
          >
            My Bookings
          </Link>

          {/* Profile Icon or Login / Signup */}
          {isLoggedIn ? (
            <Link
              to="/profile"
              aria-label="My Profile"
              title="My Profile"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-white text-[#9D4C29] hover:bg-orange-50"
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
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap rounded-full bg-[#9D4C29] px-2.5 py-1.5 text-white hover:bg-[#813B20] transition sm:px-3"
            >
              Login / Signup
            </Link>
          )}

        </div>
      </div>
    </nav>
  )
}

export default Navbar
