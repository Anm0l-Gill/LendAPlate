/* Settings page - user profile and preference management */

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

type Claim = {
  id: number
  title: string
  businessName: string
  claimedAt: string
  status: 'upcoming' | 'completed' | 'cancelled'
}

export default function Settings() {
  /* State for all user settings - currently mocked */
  const [settings, setSettings] = useState({
    displayName: 'Demo User',
    email: 'demo@example.com',
    role: 'customer',
    notifications: true,
    darkMode: false,
    emailUpdates: true
  })
  const [isSaving, setIsSaving] = useState(false)

  /* Save settings - currently mocked with alert */
  const handleSave = async () => {
    setIsSaving(true)

    /* Mock save - in real app, would call backend API */
    setTimeout(() => {
      setIsSaving(false)
      alert('Settings saved successfully! (Mock action)')
    }, 500)
  }

  /* Update a specific setting field */
  const handleInputChange = (field: string, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    /* Settings page with gradient background */
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
          Settings
        </h1>

        {/* Settings sections in separate cards */}
        <div className="space-y-6">
          {/* Profile information card with name, email, and role */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Display Name</label>
                <Input
                  value={settings.displayName}
                  onChange={(e) => handleInputChange('displayName', e.target.value)}
                  className="h-11 rounded-xl border-2 border-green-100"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Email</label>
                <Input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="h-11 rounded-xl border-2 border-green-100"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Role</label>
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold border-2 ${
                    settings.role === 'admin' ? 'bg-red-100 text-red-700 border-red-200' :
                    settings.role === 'business' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                    'bg-green-100 text-green-700 border-green-200'
                  }`}>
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

          {/* User preferences card with toggle switches */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50/50 rounded-xl border-2 border-green-100">
                <div>
                  <label className="text-sm font-semibold text-foreground">Push Notifications</label>
                  <p className="text-sm text-muted-foreground">Receive notifications about new listings</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleInputChange('notifications', e.target.checked)}
                  className="w-5 h-5 rounded text-green-600 focus:ring-green-500"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50/50 rounded-xl border-2 border-green-100">
                <div>
                  <label className="text-sm font-semibold text-foreground">Dark Mode</label>
                  <p className="text-sm text-muted-foreground">Use dark theme (coming soon)</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.darkMode}
                  onChange={(e) => handleInputChange('darkMode', e.target.checked)}
                  className="w-5 h-5 rounded text-green-600 focus:ring-green-500"
                  disabled
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50/50 rounded-xl border-2 border-green-100">
                <div>
                  <label className="text-sm font-semibold text-foreground">Email Updates</label>
                  <p className="text-sm text-muted-foreground">Receive weekly summary emails</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailUpdates}
                  onChange={(e) => handleInputChange('emailUpdates', e.target.checked)}
                  className="w-5 h-5 rounded text-green-600 focus:ring-green-500"
                />
              </div>
            </CardContent>
          </Card>

          {/* Account actions card with password, data download, and delete account */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Account Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Account management buttons */}
              <div className="flex gap-4">
                <Button variant="outline" className="flex-1 h-11 rounded-xl">
                  Change Password
                </Button>
                <Button variant="outline" className="flex-1 h-11 rounded-xl">
                  Download Data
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
            <Button onClick={handleSave} disabled={isSaving} className="h-11 px-8 rounded-xl">
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
