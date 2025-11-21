/* Header component - shows logo, user role badge, and dev admin toggle */

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const [showDevAdmin, setShowDevAdmin] = useState(false)

  /* Mock user role - in real app, this would come from auth context */
  const userRole = 'customer'

  /* Returns a colored badge based on user's role (Admin=red, Business=blue, Customer=green) */
  const getRoleBadge = () => {
    switch (userRole) {
      case 'admin':
        return <span className="px-3 py-1.5 text-xs font-semibold bg-red-100/80 text-red-700 rounded-full border border-red-200">Admin</span>
      case 'business':
        return <span className="px-3 py-1.5 text-xs font-semibold bg-blue-100/80 text-blue-700 rounded-full border border-blue-200">Business</span>
      default:
        return <span className="px-3 py-1.5 text-xs font-semibold bg-green-100/80 text-green-700 rounded-full border border-green-200">Customer</span>
    }
  }

  /* Dev feature - toggles admin view (navigates to /admin when clicked) */
  const handleDevAdminToggle = () => {
    setShowDevAdmin(!showDevAdmin)
    if (!showDevAdmin) {
      navigate('/admin')
    }
  }

  return (
    /* Soft green-to-cream gradient header with logo, role badge, and dev toggle */
    <header className="bg-gradient-to-r from-green-50 via-amber-50 to-green-50 border-b-2 border-green-100 shadow-sm">
      <div className="container mx-auto px-4 py-5">
        <div className="flex items-center justify-between">
          {/* Logo with plate emoji and LendAPlate text - links to home */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white font-bold text-xl">🍽️</span>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">LendAPlate</h1>
          </Link>

          {/* Right side: role badge and dev admin button */}
          <div className="flex items-center space-x-4">
            {getRoleBadge()}

            <Button
              variant="ghost"
              size="sm"
              onClick={handleDevAdminToggle}
              className="text-xs text-muted-foreground hover:text-foreground rounded-lg"
            >
              {showDevAdmin ? 'Hide' : 'Dev: Show'} Admin
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
