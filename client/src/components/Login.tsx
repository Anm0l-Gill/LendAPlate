/* Login page - user authentication with email and password */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { login, getMe } from '@/lib/api'

export default function Login() {
  /* Form state - stores email and password inputs */
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  //Handle form submission 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setErr(null);
    setIsLoading(true)

    try {
      await login(username, password)
      const me = await getMe()
      localStorage.setItem('user_role', me.user_role)
      localStorage.setItem(
        'user_name',
        `${me.first_name} ${me.last_name}`.trim()
      )
      localStorage.setItem('user_id', String(me.user_id))
      if (me.user_role === 'business') {
        window.location.href = '/business'
      } else if (me.user_role === 'admin') {
        window.location.href = '/admin'
      } else {
        window.location.href = '/'
      }
    }
    catch (e: any) {
      setErr(e?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    /* Full-screen centered login form with soft green-to-cream gradient background */
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-amber-50 to-green-100 px-4 py-12">
      <div className="w-full max-w-md">
        {/* White card with large rounded corners and shadow */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-6 border-2 border-green-100">
          {/* Header section with plate icon, logo, and welcome message */}
          <div className="text-center space-y-3">
            <div className="inline-block p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg">
              <span className="text-4xl">🍽️</span>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              LendAPlate
            </h1>
            <p className="text-muted-foreground text-lg">
              Welcome back! Sign in to your account
            </p>
          </div>

          {/* Login form with email and password fields */}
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

            {/* Error message display */}
            {err && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 font-medium">{err}</p>
            </div>
            )}

            {/* Submit button shows loading state while signing in */}
            <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Link to registration page for new users */}
          <div className="text-center pt-2">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="text-green-600 hover:text-green-700 font-semibold hover:underline transition-colors">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
