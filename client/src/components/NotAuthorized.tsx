/* Not Authorized page - shown when user tries to access restricted content */

import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ShieldAlert } from 'lucide-react'

export default function NotAuthorized() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-red-100 flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="inline-block p-6 bg-red-100 rounded-full">
          <ShieldAlert className="h-16 w-16 text-red-600" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-4xl font-bold text-red-700">
            Access Denied
          </h1>
          <p className="text-lg text-red-600">
            You are not authorized to view this page
          </p>
          <p className="text-sm text-muted-foreground">
            This area is restricted to administrators only. If you believe you should have access, please contact your system administrator.
          </p>
        </div>

        <div className="pt-4">
          <Link to="/">
            <Button className="bg-green-600 hover:bg-green-700">
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}