import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Nav() {
  const location = useLocation()

  // Mock user role - in real app this would come from auth context
  const userRole = 'customer' // This could be 'customer', 'business', or 'admin'

  const getNavItems = () => {
    // For development, show all navigation items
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
      {/* Mobile Navigation (Bottom) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border z-40 shadow-lg">
        <div className="flex overflow-x-auto py-3 px-3 gap-2 scrollbar-hide">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link key={item.path} to={item.path} className="flex-shrink-0">
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "h-10 px-4 text-xs font-medium whitespace-nowrap transition-all duration-200",
                    isActive 
                      ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90" 
                      : "hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Desktop Navigation (Top) */}
      <nav className="hidden md:block bg-background/95 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2 py-3">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={cn(
                      "px-4 py-2 font-medium transition-all duration-200 rounded-md",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90 hover:shadow-lg" 
                        : "hover:bg-accent hover:text-accent-foreground hover:shadow-sm"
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
