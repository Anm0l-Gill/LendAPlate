/* Protected Route - guards routes based on authentication and role */

import { Navigate } from 'react-router-dom'
import { isLoggedIn } from '@/lib/api'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredRole?: 'customer' | 'business' | 'admin'
  redirectTo?: string
}

export default function ProtectedRoute({ 
  children, 
  requireAuth = true,
  requiredRole,
  redirectTo = '/login'
}: ProtectedRouteProps) {
  const loggedIn = isLoggedIn()
  const userRole = localStorage.getItem('user_role') || 'guest'

  // Check if user needs to be logged in
  if (requireAuth && !loggedIn) {
    return <Navigate to={redirectTo} replace />
  }

  // Check if user has required role
  if (requiredRole && userRole !== requiredRole) {
    // For admin routes, show not authorized
    if (requiredRole === 'admin') {
      return <Navigate to="/not-authorized" replace />
    }
    // For business routes, redirect to home
    if (requiredRole === 'business' && userRole !== 'admin') {
      return <Navigate to="/" replace />
    }
  }

  // Business routes accessible by both business and admin
  if (requiredRole === 'business' && userRole !== 'business' && userRole !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}