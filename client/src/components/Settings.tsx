/* Settings page - user profile and preference management */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getMe, updateMe, changePassword, deleteAccount } from '@/lib/api'

export default function Settings() {
  const navigate = useNavigate()
  
  /* State for profile fields */
  const [profile, setProfile] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'customer',
  })
  
  /* State for password change */
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  /* Loading and message states */
  const [isSaving, setIsSaving] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [showPasswordSection, setShowPasswordSection] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  /* Success and error messages */
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState<string | null>(null)
  const [passwordErrorMessage, setPasswordErrorMessage] = useState<string | null>(null)

  /* Load user profile from backend */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const me = await getMe()
        setProfile({
          username: me.username,
          firstName: me.first_name,
          lastName: me.last_name,
          email: me.email_address,
          phone: me.phone_number,
          role: me.user_role,
        })
      } catch (err) {
        console.error('Failed to load profile:', err)
        setErrorMessage('Failed to load your profile information.')
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  /* Clear messages after 5 seconds */
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [errorMessage])

  useEffect(() => {
    if (passwordSuccessMessage) {
      const timer = setTimeout(() => setPasswordSuccessMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [passwordSuccessMessage])

  useEffect(() => {
    if (passwordErrorMessage) {
      const timer = setTimeout(() => setPasswordErrorMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [passwordErrorMessage])

  /* Handle profile field changes */
  const handleProfileChange = (field: keyof typeof profile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }))
    // Clear messages when user starts typing
    setSuccessMessage(null)
    setErrorMessage(null)
  }

  /* Handle password field changes */
  const handlePasswordChange = (field: keyof typeof passwords, value: string) => {
    setPasswords(prev => ({ ...prev, [field]: value }))
    // Clear messages when user starts typing
    setPasswordSuccessMessage(null)
    setPasswordErrorMessage(null)
  }

  /* Validate email format */
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  /* Validate phone format (basic validation) */
  const isValidPhone = (phone: string) => {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
  }

  /* Save profile changes */
  const handleSaveChanges = async () => {
    // Clear previous messages
    setSuccessMessage(null)
    setErrorMessage(null)

    // Validation
    if (!profile.firstName.trim() || !profile.lastName.trim() || !profile.email.trim() || !profile.phone.trim()) {
      setErrorMessage('Please fill in all required fields')
      return
    }

    if (!isValidEmail(profile.email)) {
      setErrorMessage('Please enter a valid email address')
      return
    }

    if (!isValidPhone(profile.phone)) {
      setErrorMessage('Please enter a valid phone number (at least 10 digits)')
      return
    }

    setIsSaving(true)
    try {
      await updateMe({
        first_name: profile.firstName,
        last_name: profile.lastName,
        email_address: profile.email,
        phone_number: profile.phone,
      })

      // Update localStorage for Header display
      localStorage.setItem('user_name', `${profile.firstName} ${profile.lastName}`.trim())
      
      setSuccessMessage('Profile updated successfully!')
    } catch (err) {
      console.error('Failed to save changes:', err)
      const errorMsg = err instanceof Error ? err.message : 'Failed to save your changes'
      
      // Handle specific error messages
      if (errorMsg.toLowerCase().includes('email')) {
        setErrorMessage('This email is already in use by another account')
      } else if (errorMsg.toLowerCase().includes('phone')) {
        setErrorMessage('This phone number is already in use by another account')
      } else {
        setErrorMessage(errorMsg)
      }
    } finally {
      setIsSaving(false)
    }
  }

  /* Change password */
  const handleChangePassword = async () => {
    // Clear previous messages
    setPasswordSuccessMessage(null)
    setPasswordErrorMessage(null)

    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      setPasswordErrorMessage('Please fill in all password fields')
      return
    }

    if (passwords.newPassword.length < 6) {
      setPasswordErrorMessage('New password must be at least 6 characters long')
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordErrorMessage('New passwords do not match')
      return
    }

    setIsChangingPassword(true)
    try {
      await changePassword({
        current_password: passwords.currentPassword,
        new_password: passwords.newPassword,
      })
      
      setPasswordSuccessMessage('Password changed successfully!')
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      
      // Auto-close password section after 2 seconds on success
      setTimeout(() => {
        setShowPasswordSection(false)
        setPasswordSuccessMessage(null)
      }, 2000)
    } catch (err) {
      console.error('Failed to change password:', err)
      const errorMsg = err instanceof Error ? err.message : 'Failed to change password'
      setPasswordErrorMessage(errorMsg)
    } finally {
      setIsChangingPassword(false)
    }
  }

  /* Delete account */
  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true)
      return
    }

    setIsDeletingAccount(true)
    try {
      await deleteAccount()
      navigate('/login')
    } catch (err) {
      console.error('Failed to delete account:', err)
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete account'
      setErrorMessage(errorMsg)
      setIsDeletingAccount(false)
      setShowDeleteConfirm(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-green-700 font-semibold text-lg">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
            Settings
          </h1>
          <p className="text-muted-foreground">Manage your account settings and preferences</p>
        </div>

        <div className="space-y-6">
          {/* Edit Profile Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Edit Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Success Message */}
              {successMessage && (
                <div className="p-3 bg-green-50 border-2 border-green-200 rounded-xl">
                  <p className="text-sm text-green-700 font-medium">✓ {successMessage}</p>
                </div>
              )}

              {/* Error Message */}
              {errorMessage && (
                <div className="p-3 bg-red-50 border-2 border-red-200 rounded-xl">
                  <p className="text-sm text-red-700 font-medium">✕ {errorMessage}</p>
                </div>
              )}

              {/* Username - Read Only */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">
                  Username
                </label>
                <Input
                  value={profile.username}
                  disabled
                  className="h-11 rounded-xl border-2 border-green-100 bg-gray-50 cursor-not-allowed"
                />
                <p className="text-xs text-muted-foreground mt-1">Username cannot be changed</p>
              </div>

              {/* First Name & Last Name - Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">
                    First Name
                  </label>
                  <Input
                    value={profile.firstName}
                    onChange={(e) => handleProfileChange('firstName', e.target.value)}
                    className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">
                    Last Name
                  </label>
                  <Input
                    value={profile.lastName}
                    onChange={(e) => handleProfileChange('lastName', e.target.value)}
                    className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">
                  Email
                </label>
                <Input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange('email', e.target.value)}
                  className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">
                  Phone Number
                </label>
                <Input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleProfileChange('phone', e.target.value)}
                  placeholder="+1-234-567-8900"
                  className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                />
              </div>

              {/* Role Display */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">
                  Account Type
                </label>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold border-2 ${
                    profile.role === 'admin'
                      ? 'bg-red-100 text-red-700 border-red-200'
                      : profile.role === 'business'
                      ? 'bg-blue-100 text-blue-700 border-blue-200'
                      : 'bg-green-100 text-green-700 border-green-200'
                  }`}>
                    {profile.role}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {profile.role === 'customer' && 'Browse and claim surplus food'}
                    {profile.role === 'business' && 'Post and manage food listings'}
                    {profile.role === 'admin' && 'Manage platform and users'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  onClick={handleSaveChanges}
                  disabled={isSaving}
                  className="h-11 px-8 rounded-xl bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                
                <Button
                  onClick={() => setShowPasswordSection(!showPasswordSection)}
                  variant="outline"
                  className="h-11 px-8 rounded-xl border-2 border-green-200 hover:bg-green-50"
                >
                  Change Password
                </Button>
              </div>

              {/* Change Password Section - Collapsible */}
              {showPasswordSection && (
                <div className="mt-6 pt-6 border-t-2 border-border space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">Change Password</h3>
                  
                  {/* Password Success Message */}
                  {passwordSuccessMessage && (
                    <div className="p-3 bg-green-50 border-2 border-green-200 rounded-xl">
                      <p className="text-sm text-green-700 font-medium">✓ {passwordSuccessMessage}</p>
                    </div>
                  )}

                  {/* Password Error Message */}
                  {passwordErrorMessage && (
                    <div className="p-3 bg-red-50 border-2 border-red-200 rounded-xl">
                      <p className="text-sm text-red-700 font-medium">✕ {passwordErrorMessage}</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-foreground">
                      Current Password
                    </label>
                    <Input
                      type="password"
                      value={passwords.currentPassword}
                      onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                      placeholder="Enter current password"
                      className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-foreground">
                      New Password
                    </label>
                    <Input
                      type="password"
                      value={passwords.newPassword}
                      onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                      placeholder="Enter new password (min 6 characters)"
                      className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-foreground">
                      Confirm New Password
                    </label>
                    <Input
                      type="password"
                      value={passwords.confirmPassword}
                      onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                      placeholder="Confirm new password"
                      className="h-11 rounded-xl border-2 border-green-100 focus:border-green-500"
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button
                      onClick={handleChangePassword}
                      disabled={isChangingPassword}
                      className="h-11 px-8 rounded-xl bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                    >
                      {isChangingPassword ? 'Updating...' : 'Update Password'}
                    </Button>
                    <Button
                      onClick={() => {
                        setShowPasswordSection(false)
                        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
                        setPasswordSuccessMessage(null)
                        setPasswordErrorMessage(null)
                      }}
                      variant="outline"
                      className="h-11 px-8 rounded-xl"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Delete Account Section */}
              <div className="mt-6 pt-6 border-t-2 border-border">
                <h3 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Once you delete your account, there is no going back. All your data will be permanently deleted.
                </p>
                
                {showDeleteConfirm && (
                  <div className="mb-4 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                    <p className="text-sm font-semibold text-red-700 mb-2">
                      ⚠️ Are you absolutely sure?
                    </p>
                    <p className="text-sm text-red-600">
                      This action cannot be undone. This will permanently delete your account and remove all your data.
                    </p>
                  </div>
                )}

                <div className="flex gap-4">
                  <Button
                    onClick={handleDeleteAccount}
                    disabled={isDeletingAccount}
                    variant="destructive"
                    className="h-11 px-8 rounded-xl bg-red-600 hover:bg-red-700"
                  >
                    {isDeletingAccount ? 'Deleting...' : showDeleteConfirm ? 'Yes, Delete My Account' : 'Delete Account'}
                  </Button>
                  
                  {showDeleteConfirm && (
                    <Button
                      onClick={() => setShowDeleteConfirm(false)}
                      variant="outline"
                      className="h-11 px-8 rounded-xl"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}