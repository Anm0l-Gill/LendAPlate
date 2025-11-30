/* Modern Header component - logo, navigation, and auth buttons */

import { useState, useEffect  } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { isLoggedIn, logout as apiLogout } from '@/lib/api'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { User, LogOut, Settings, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Header() { 
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [loggedIn, setLoggedIn] = useState<boolean>(isLoggedIn())
  const [userRole, setUserRole] = useState<string>(
    localStorage.getItem('user_role') || 'guest'
  )
  const [userName, setUserName] = useState<string>(
    localStorage.getItem('user_name') || 'Guest'
  )
  useEffect(() => {
    const syncAuthState = () => {
      const logged = isLoggedIn()
      setLoggedIn(logged)
      setUserRole(
        logged ? localStorage.getItem('user_role') || 'guest' : 'guest'
      )
      setUserName(
        logged ? localStorage.getItem('user_name') || 'Guest' : 'Guest'
      )
    }
    syncAuthState()
    window.addEventListener('authChanged', syncAuthState)
    return () => {
    window.removeEventListener('authChanged', syncAuthState)
  }
}, [])
  /* Returns a colored badge based on user's role (Admin=red, Business=blue, Customer=green) */
  const getRoleBadge = () => {
    if (!loggedIn || userRole === 'guest') return null
    switch (userRole) {
      case 'admin':
        return <span className="px-3 py-1.5 text-xs font-semibold bg-red-100/80 text-red-700 rounded-full border border-red-200">Admin</span>
      case 'business':
        return <span className="px-3 py-1.5 text-xs font-semibold bg-blue-100/80 text-blue-700 rounded-full border border-blue-200">Business</span>
      default:
        return <span className="px-3 py-1.5 text-xs font-semibold bg-green-100/80 text-green-700 rounded-full border border-green-200">Customer</span>
    }
  }
  
  
  
  /* Get user initials for avatar */
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .filter(Boolean)
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  /* Handle logout */
  const handleLogout = () => {
    // Logout logic
    apiLogout()
    navigate('/login')
  }

  /* Navigation items based on user role */
  const getNavItems = () => {
    const items = [
      { path: '/', label: 'Home', showFor: ['customer', 'business', 'admin', 'guest'] }
    ]

    // Only show Business tab for business accounts
    if (userRole === 'business') {
      items.push({ path: '/business', label: 'Business', showFor: ['business'] })
    }
    if (userRole === 'admin') {
      items.push({ path: '/admin', label: 'Admin', showFor: ['admin'] })
    }

    if (loggedIn && userRole !== 'guest') {
    items.push({
      path: '/profile',
      label: 'Profile',
      showFor: ['customer', 'business', 'admin']
    })
  }

    return items
  }

  const navItems = getNavItems()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-sm">
              <span className="text-white text-xl">🍽️</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              LendAPlate
            </span>
          </Link>

          {/* Right side: role badge and dev admin button */}
          <div className="flex items-center space-x-4">
            {/* "Hello user" only when logged in */}
            {loggedIn && userName !== 'Guest' && (
              <p className="text-sm md:text-base text-gray-700 font-medium">
                Hello <span className="font-semibold">{userName}</span>
              </p>
            )}
            {loggedIn && getRoleBadge()}
            </div>
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "font-medium transition-all",
                      isActive 
                        ? "bg-green-600 text-white hover:bg-green-700" 
                        : "hover:bg-green-50 hover:text-green-700"
                    )}
                  >
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </nav>

          {/* Right side - Auth buttons or User menu */}
          <div className="flex items-center space-x-3">
            {!loggedIn ? (
              // Not logged in - show Sign Up & Login buttons
              <div className="hidden md:flex items-center space-x-2">
                <Link to="/register">
                  <Button variant="ghost" className="font-medium hover:bg-green-50 hover:text-green-700">
                    Sign Up
                  </Button>
                </Link>
                <Link to="/login">
                  <Button className="bg-green-600 hover:bg-green-700 font-medium">
                    Login
                  </Button>
                </Link>
              </div>
            ) : (
              // Logged in - show user menu dropdown
              <div className="hidden md:block">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10 border-2 border-green-200">
                        <AvatarFallback className="bg-green-100 text-green-700 font-semibold">
                          {getInitials(userName)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{userName}</p>
                        <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/settings')} className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4 space-y-2">
            {/* Navigation items */}
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start font-medium",
                      isActive 
                        ? "bg-green-600 text-white" 
                        : "hover:bg-green-50 hover:text-green-700"
                    )}
                  >
                    {item.label}
                  </Button>
                </Link>
              )
            })}

            {/* Auth buttons or user menu for mobile */}
            {!loggedIn ? (
              <>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start hover:bg-green-50 hover:text-green-700">
                    Sign Up
                  </Button>
                </Link>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    Login
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <div className="px-3 py-2 border-t mt-2 pt-4">
                  <p className="text-sm font-medium">{userName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
                </div>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    navigate('/profile')
                    setMobileMenuOpen(false)
                  }}
                >
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    navigate('/settings')
                    setMobileMenuOpen(false)
                  }}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => {
                    handleLogout()
                    setMobileMenuOpen(false)
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    
    </header>
  )
}