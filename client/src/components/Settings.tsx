/* Settings page - user profile and preference management */

import { useState, useEffect } from 'react'              
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getMe, updateMe } from '@/lib/api'              

export default function Settings() {
  /* State for all user settings - now loaded from backend */
  const [settings, setSettings] = useState({
    displayName: '',
    email: '',
    role: 'customer',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const me = await getMe()
        const displayName =
          `${me.first_name ?? ''} ${me.last_name ?? ''}`.trim() || me.username

        setSettings({
          displayName,
          email: me.email_address,
          role: me.user_role,
        })
      } catch (err) {
        console.error('Failed to load settings profile:', err)
        alert('Failed to load your profile information.')
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleSave = async () => {
    if (!settings.displayName.trim() && !settings.email.trim()) {
      alert('Nothing to save.')
      return
    }

    setIsSaving(true)
    try {
      // split "First Last ..." into first_name / last_name
      const parts = settings.displayName.trim().split(' ')
      const first_name = parts[0] || ''
      const last_name = parts.slice(1).join(' ')

      await updateMe({
        first_name,
        last_name,
        email_address: settings.email,
      })

      alert('Account information updated successfully!')
    } catch (err) {
      console.error('Failed to save settings:', err)
      alert('Failed to save your changes.')
    } finally {
      setIsSaving(false)
    }
  }

  /* Update a specific setting field */
  const handleInputChange = (field: 'displayName' | 'email', value: string) => {
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    /* Settings page with gradient background */
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
          Settings
        </h1>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading your settings...</p>
        ) : (
          /* Settings sections in separate cards */
          <div className="space-y-6">
            {/* Profile information card with name, email, and role */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">
                    Display Name
                  </label>
                  <Input
                    value={settings.displayName}
                    onChange={(e) => handleInputChange('displayName', e.target.value)}
                    className="h-11 rounded-xl border-2 border-green-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="h-11 rounded-xl border-2 border-green-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">
                    Role
                  </label>
                  <div className="flex items-center">
                    <span
                      className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold border-2 ${
                        settings.role === 'admin'
                          ? 'bg-red-100 text-red-700 border-red-200'
                          : settings.role === 'business'
                          ? 'bg-blue-100 text-blue-700 border-blue-200'
                          : 'bg-green-100 text-green-700 border-green-200'
                      }`}
                    >
                      {settings.role}
                    </span>
                    <span className="ml-3 text-sm text-muted-foreground">
                      {settings.role === 'customer' && 'Browse and claim surplus food'}
                      {settings.role === 'business' && 'Post and manage food listings'}
                      {settings.role === 'admin' && 'Manage platform and users'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account actions card with password and delete account */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Account Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Account management button - full width */}
                <div className="flex">
                  <Button variant="outline" className="flex-1 h-11 rounded-xl">
                    Change Password
                  </Button>
                </div>
                {/* Destructive action - delete account */}
                <div className="pt-4 border-t-2 border-border">
                  <Button variant="destructive" className="w-full h-11 rounded-xl">
                    Delete Account
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    This action cannot be undone. All your data will be permanently deleted.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Save button at bottom */}
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="h-11 px-8 rounded-xl"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
