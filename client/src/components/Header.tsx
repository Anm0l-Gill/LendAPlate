import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const [showDevAdmin, setShowDevAdmin] = useState(false)

  // Mock user role - in real app this would come from auth context
  const userRole = 'customer' // This could be 'customer', 'business', or 'admin'

  const getRoleBadge = () => {
    switch (userRole) {
      case 'admin':
        return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Admin</span>
      case 'business':
        return <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">Business</span>
      default:
        return <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Customer</span>
    }
  }

  const handleDevAdminToggle = () => {
    setShowDevAdmin(!showDevAdmin)
    if (!showDevAdmin) {
      navigate('/admin')
    }
  }

  return (
    <header className="bg-background border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-green-600">LendAPlate</h1>
          </Link>

          <div className="flex items-center space-x-4">
            {getRoleBadge()}

            {/* Dev-only admin toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDevAdminToggle}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              {showDevAdmin ? 'Hide' : 'Dev: Show'} Admin
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
