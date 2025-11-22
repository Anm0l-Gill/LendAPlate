/* Navigation component - responsive nav bar (mobile bottom bar, desktop top bar) */

import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Nav() {
  const location = useLocation()

  /* Mock user role - in real app, would determine which nav items to show */
  const userRole = 'customer'

  /* Returns navigation items - in real app, this would filter based on user role */
  const getNavItems = () => {
    return [
      { path: '/login', label: 'Login' },
      { path: '/register', label: 'Register' },
      { path: '/', label: 'Home' },
      { path: '/business', label: 'Business' },
      { path: '/admin', label: 'Admin' },
      { path: '/settings', label: 'Settings' }
    ]
  }

  const navItems = getNavItems()

  return (
    <>
      {/* Mobile nav - fixed bottom bar with horizontal scrolling */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t-2 border-green-100 z-40 shadow-2xl">
        {/* Horizontal scrolling container with hidden scrollbar */}
        <div className="flex overflow-x-auto py-3 px-3 gap-2 scrollbar-hide">
          {navItems.map((item) => {
            /* Highlight active page with green background */
            const isActive = location.pathname === item.path
            return (
              <Link key={item.path} to={item.path} className="flex-shrink-0">
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "h-11 px-5 text-xs font-semibold whitespace-nowrap transition-all duration-200 rounded-xl",
                    /* Active page has green background, inactive pages have subtle hover effect */
                    isActive 
                      ? "bg-green-600 text-white shadow-lg hover:bg-green-700 hover:shadow-xl" 
                      : "hover:bg-green-50 hover:text-green-700"
                  )}
                >
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Desktop nav - horizontal bar at top (hidden on mobile) */}
      <nav className="hidden md:block bg-white/95 backdrop-blur-md border-b-2 border-green-100 shadow-sm">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2 py-4">
            {navItems.map((item) => {
              /* Same active state logic as mobile nav */
              const isActive = location.pathname === item.path
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={cn(
                      "px-5 py-2 font-semibold transition-all duration-200 rounded-xl",
                      isActive 
                        ? "bg-green-600 text-white shadow-md hover:bg-green-700 hover:shadow-lg" 
                        : "hover:bg-green-50 hover:text-green-700"
                    )}
                  >
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>
      </nav>
    </>
  )
}
