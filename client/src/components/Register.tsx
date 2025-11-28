/* Registration page - create new account with username, email, password, and account type selection */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/* Account type - user can choose between customer (browse food) or business (post food) */
type AccountType = 'customer' | 'business'

export default function Register() {
  const navigate = useNavigate()
  /* Form state - stores all registration inputs */
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [accountType, setAccountType] = useState<AccountType>('customer')
  const [isLoading, setIsLoading] = useState(false)

  /* Handle registration - currently mocked, will call real API later */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    /* Mock registration - redirect to appropriate page based on account type */
    setTimeout(() => {
      setIsLoading(false)
      navigate(accountType === 'business' ? '/business' : '/')
    }, 500)
  }

  return (
    /* Full-screen registration page with gradient background matching login page */
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-amber-50 to-green-100 px-4 py-12">
      <div className="w-full max-w-md">
        {/* White card with rounded corners */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-6 border-2 border-green-100">
          {/* Header with logo and title */}
          <div className="text-center space-y-3">
            <div className="inline-block p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg">
              <span className="text-4xl">🍽️</span>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              LendAPlate
            </h1>
            <h2 className="text-xl font-semibold text-foreground">Create your account</h2>
          </div>

          {/* Registration form with username, email, password, and account type */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-sm font-semibold mb-2 text-foreground">
                Username
              </label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Enter your username"
                className="h-12 rounded-xl border-2 border-green-100 focus:border-green-500 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold mb-2 text-foreground">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
                className="h-12 rounded-xl border-2 border-green-100 focus:border-green-500 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold mb-2 text-foreground">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="h-12 rounded-xl border-2 border-green-100 focus:border-green-500 transition-colors"
              />
            </div>

            {/* Account type selection - radio buttons in styled cards */}
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Account Type
              </label>
              <div className="space-y-3">
                {/* Customer option - highlighted with green when selected */}
                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:bg-green-50 has-[:checked]:bg-green-50 has-[:checked]:border-green-500">
                  <input
                    type="radio"
                    name="accountType"
                    value="customer"
                    checked={accountType === 'customer'}
                    onChange={(e) => setAccountType(e.target.value as AccountType)}
                    className="w-5 h-5 text-green-600 focus:ring-green-500 focus:ring-2"
                  />
                  <div className="ml-3">
                    <span className="font-semibold text-foreground block">Customer</span>
                    <span className="text-sm text-muted-foreground">Browse and claim surplus food</span>
                  </div>
                </label>
                {/* Business option - same styling as customer */}
                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:bg-green-50 has-[:checked]:bg-green-50 has-[:checked]:border-green-500">
                  <input
                    type="radio"
                    name="accountType"
                    value="business"
                    checked={accountType === 'business'}
                    onChange={(e) => setAccountType(e.target.value as AccountType)}
                    className="w-5 h-5 text-green-600 focus:ring-green-500 focus:ring-2"
                  />
                  <div className="ml-3">
                    <span className="font-semibold text-foreground block">Business</span>
                    <span className="text-sm text-muted-foreground">Post and manage food listings</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit button with loading state */}
            <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
