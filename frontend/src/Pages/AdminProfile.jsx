import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import AdminLayout from '../Components/AdminLayout'
import {
  getUserProfile,
  updateUserProfile,
  sendEmailChangeOTP,
  verifyEmailChangeOTP,
  changePassword,
} from '../services/api'
import { resolveImageUrl } from '../utils/imageUrl'
import { formatKolkataDateTime } from '../utils/dateUtils'

export default function AdminProfile() {
  const fileInputRef = useRef(null)

  const [profile, setProfile] = useState(null)
  const [fullName, setFullName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [showPasswordFields, setShowPasswordFields] = useState(false)

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sendingOTP, setSendingOTP] = useState(false)
  const [verifyingOTP, setVerifyingOTP] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    getUserProfile()
      .then((data) => {
        if (!active) return
        setProfile(data)
        setFullName(data.full_name || '')
        setNewEmail(data.email || '')
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load admin profile.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      return
    }

    setUploading(true)
    setError('')
    setSuccess('')
    try {
      const formData = new FormData()
      formData.append('profile_image', file)
      const updated = await updateUserProfile(formData)
      setProfile(updated)
      setSuccess('Profile picture updated successfully.')
    } catch (err) {
      setError(err.message || 'Could not update profile picture.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const handleSaveName = async (e) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setError('Full name is required.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const formData = new FormData()
      formData.append('full_name', fullName.trim())
      const updated = await updateUserProfile(formData)
      setProfile((prev) => ({ ...prev, ...updated }))
      setFullName(updated.full_name || fullName.trim())
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleSendOTP = async () => {
    setError('')
    setSuccess('')

    if (!newEmail.trim()) {
      setError('Please enter your new email address.')
      return
    }
    if (profile?.email && newEmail.trim().toLowerCase() === profile.email.toLowerCase()) {
      setError('This is already your current email.')
      return
    }

    setSendingOTP(true)
    try {
      const res = await sendEmailChangeOTP(newEmail.trim())
      setOtpSent(true)
      setOtp('')
      setSuccess(res.message || 'OTP sent to your new email address.')
    } catch (err) {
      setError(err.message || 'Failed to send OTP.')
    } finally {
      setSendingOTP(false)
    }
  }

  const handleVerifyOTP = async () => {
    setError('')
    setSuccess('')

    if (!otp.trim()) {
      setError('Please enter the 6-digit OTP.')
      return
    }

    setVerifyingOTP(true)
    try {
      await verifyEmailChangeOTP(otp.trim())
      setProfile((prev) => ({
        ...prev,
        email: newEmail.trim().toLowerCase(),
        is_email_verified: true,
      }))
      setOtpSent(false)
      setOtp('')
      setSuccess('Email address updated and verified successfully.')
    } catch (err) {
      setError(err.message || 'Failed to verify OTP.')
    } finally {
      setVerifyingOTP(false)
    }
  }

  const handleChangePassword = async () => {
    setError('')
    setSuccess('')

    const { current_password, new_password, confirm_password } = passwordData
    if (!current_password || !new_password || !confirm_password) {
      setError('Please fill in all password fields.')
      return
    }
    if (new_password !== confirm_password) {
      setError('New passwords do not match.')
      return
    }
    if (current_password === new_password) {
      setError('New password must be different from current password.')
      return
    }

    setChangingPassword(true)
    try {
      const res = await changePassword(passwordData)
      setSuccess(res.message || 'Password changed successfully.')
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' })
      setShowPasswords({ current: false, new: false, confirm: false })
      setShowPasswordFields(false)
    } catch (err) {
      setError(err.message || 'Failed to change password.')
    } finally {
      setChangingPassword(false)
    }
  }

  const avatarUrl = resolveImageUrl(profile?.profile_image)
  const roleLabel = profile?.is_superuser ? 'Super Admin' : 'Staff Admin'

  return (
    <AdminLayout
      pageTitle="Admin Profile"
      breadcrumbs={['Admin Panel', 'Admin Profile']}
    >
      <div className="max-w-4xl space-y-6 text-[#302820]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Profile</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your administrator account information and security settings.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-900" role="alert">
            <AlertTriangle size={16} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900" role="status">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#eee3da] bg-white p-12 text-center text-sm text-gray-500">
            Loading admin profile...
          </div>
        ) : profile ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left Column: Avatar & Account Information */}
            <div className="space-y-6">
              <div className="flex flex-col items-center rounded-2xl border border-[#eee3da] bg-white p-6 text-center shadow-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  title="Change profile picture"
                  className="group relative mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-orange-200 bg-[#FFF1E8] cursor-pointer"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={profile.full_name || 'Admin'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={42} className="text-[#9D4C29]" />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100">
                    <Camera size={22} />
                  </span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />

                <h2 className="text-lg font-bold text-[#302820]">
                  {profile.full_name || 'Administrator'}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500 break-all">
                  {profile.email}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-[#FFF0E7] px-3 py-1 text-xs font-semibold text-[#9D4C29]">
                  <ShieldCheck size={14} />
                  {roleLabel}
                </span>
                {uploading && (
                  <p className="mt-2 text-xs text-[#9D4C29]">Uploading image...</p>
                )}
              </div>

              {/* Account Information */}
              <div className="rounded-2xl border border-[#eee3da] bg-white p-5 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-[#302820] border-b border-[#f0e9e3] pb-2">
                  Account Information
                </h3>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Account ID</span>
                    <span className="font-mono font-semibold text-[#302820]">
                      #{profile.user_id || '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Role</span>
                    <span className="font-semibold text-[#9D4C29]">{roleLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Account Status</span>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      profile.is_active !== false
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {profile.is_active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Email Verification</span>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      profile.is_email_verified
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {profile.is_email_verified ? 'Verified' : 'Not Verified'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Member Since</span>
                    <span className="font-medium text-[#302820] text-right">
                      {profile.created_at ? formatKolkataDateTime(profile.created_at) : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Manage Details & Password */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-[#eee3da] bg-white p-6 shadow-xs space-y-5">
                <h3 className="text-base font-bold text-[#302820] border-b border-[#f0e9e3] pb-3">
                  Personal Details
                </h3>

                <form onSubmit={handleSaveName} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#51463d]">
                      Full Name
                    </label>
                    <div className="flex items-center gap-3 rounded-xl border border-[#e5d9cf] px-3 focus-within:border-[#9D4C29]">
                      <UserRound size={17} className="text-[#D97745]" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        className="w-full py-2.5 text-sm outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#51463d]">
                      Phone Number
                    </label>
                    <div className="flex items-center gap-3 rounded-xl border border-[#e5d9cf] bg-[#FAF5F0]/60 px-3">
                      <Phone size={17} className="text-[#D97745]" />
                      <input
                        type="tel"
                        value={profile.phone_number || ''}
                        readOnly
                        className="w-full bg-transparent py-2.5 text-sm text-gray-600 outline-none"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-gray-400">
                      Phone number change is currently unavailable.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#9D4C29] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#813d21] disabled:opacity-60 transition cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Name'}
                  </button>
                </form>

                {/* Email Address Update with OTP */}
                <div className="border-t border-[#f0e9e3] pt-5">
                  <label className="mb-1.5 block text-xs font-semibold text-[#51463d]">
                    Email Address
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#e5d9cf] px-3 focus-within:border-[#9D4C29]">
                      <Mail size={17} className="text-[#D97745]" />
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => {
                          setNewEmail(e.target.value)
                          setOtpSent(false)
                          setOtp('')
                        }}
                        className="w-full py-2.5 text-sm outline-none"
                      />
                    </div>
                    {!otpSent && (
                      <button
                        type="button"
                        onClick={handleSendOTP}
                        disabled={sendingOTP}
                        className="rounded-xl bg-[#FFF0E7] border border-orange-200 px-4 py-2.5 text-xs font-bold text-[#9D4C29] hover:bg-orange-100 disabled:opacity-60 transition cursor-pointer"
                      >
                        {sendingOTP ? 'Sending OTP...' : 'Update Email'}
                      </button>
                    )}
                  </div>

                  {otpSent && (
                    <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        className="flex-1 rounded-xl border border-[#e5d9cf] px-3 py-2.5 text-sm outline-none focus:border-[#9D4C29]"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOTP}
                        disabled={verifyingOTP}
                        className="rounded-xl bg-[#9D4C29] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#813d21] disabled:opacity-60 transition cursor-pointer"
                      >
                        {verifyingOTP ? 'Verifying...' : 'Verify OTP'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Password Management */}
                <div className="border-t border-[#f0e9e3] pt-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock size={17} className="text-[#D97745]" />
                      <h4 className="text-sm font-bold text-[#302820]">Password & Security</h4>
                    </div>
                    {!showPasswordFields && (
                      <button
                        type="button"
                        onClick={() => setShowPasswordFields(true)}
                        className="rounded-xl bg-[#FFF0E7] border border-orange-200 px-4 py-2 text-xs font-bold text-[#9D4C29] hover:bg-orange-100 transition cursor-pointer"
                      >
                        Change Password
                      </button>
                    )}
                  </div>

                  {showPasswordFields && (
                    <div className="mt-4 space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#51463d]">
                          Current Password
                        </label>
                        <div className="flex items-center rounded-xl border border-[#e5d9cf] px-3 focus-within:border-[#9D4C29]">
                          <input
                            type={showPasswords.current ? 'text' : 'password'}
                            value={passwordData.current_password}
                            onChange={(e) => setPasswordData((p) => ({ ...p, current_password: e.target.value }))}
                            placeholder="Enter current password"
                            className="w-full py-2.5 text-sm outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((p) => ({ ...p, current: !p.current }))}
                            className="text-gray-500 cursor-pointer"
                            aria-label="Toggle current password visibility"
                          >
                            {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#51463d]">
                          New Password
                        </label>
                        <div className="flex items-center rounded-xl border border-[#e5d9cf] px-3 focus-within:border-[#9D4C29]">
                          <input
                            type={showPasswords.new ? 'text' : 'password'}
                            value={passwordData.new_password}
                            onChange={(e) => setPasswordData((p) => ({ ...p, new_password: e.target.value }))}
                            placeholder="Enter new password"
                            className="w-full py-2.5 text-sm outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((p) => ({ ...p, new: !p.new }))}
                            className="text-gray-500 cursor-pointer"
                            aria-label="Toggle new password visibility"
                          >
                            {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#51463d]">
                          Confirm New Password
                        </label>
                        <div className="flex items-center rounded-xl border border-[#e5d9cf] px-3 focus-within:border-[#9D4C29]">
                          <input
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={passwordData.confirm_password}
                            onChange={(e) => setPasswordData((p) => ({ ...p, confirm_password: e.target.value }))}
                            placeholder="Confirm new password"
                            className="w-full py-2.5 text-sm outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))}
                            className="text-gray-500 cursor-pointer"
                            aria-label="Toggle confirm password visibility"
                          >
                            {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={handleChangePassword}
                          disabled={changingPassword}
                          className="rounded-xl bg-[#9D4C29] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#813d21] disabled:opacity-60 transition cursor-pointer"
                        >
                          {changingPassword ? 'Updating...' : 'Update Password'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPasswordFields(false)
                            setPasswordData({ current_password: '', new_password: '', confirm_password: '' })
                          }}
                          className="rounded-xl border border-[#e5d9cf] px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AdminLayout>
  )
}
