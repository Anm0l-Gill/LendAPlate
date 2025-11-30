/* Registration page - create new account with username, email, password, and account type selection */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { register as apiRegister } from '@/lib/api';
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
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState<string | null>(null);


  /* Handle registration */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErr(null);
     try {
      const payload = await apiRegister({
        username,
        email,
        password,
        role: accountType,
        first_name: firstName,
        last_name: lastName,
        phone_number: phone,
      });
      const user = payload.user
      if (user) {
        // Save role and display name for Header
        localStorage.setItem('user_role', user.user_role)

        const displayName =
          [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username
        localStorage.setItem('user_name', displayName)
      }
      localStorage.setItem('user_id', String(user.user_id))
      if (user?.user_role === 'business') navigate('/business');
      else if (user?.user_role === 'admin') {
        navigate('/admin')
      }
      else navigate('/');
      window.location.reload()
    } catch (e: any) {
      setErr(e?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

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
            {/* First name */}
            <div>
              <label htmlFor="first-name" className="block text-sm font-semibold mb-2 text-foreground">
                First name
              </label>
              <Input
                id="first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                placeholder="Enter your first name"
                className="h-12 rounded-xl border-2 border-green-100 focus:border-green-500 transition-colors"
              />
            </div>

            {/* Last name */}
            <div>
              <label htmlFor="last-name" className="block text-sm font-semibold mb-2 text-foreground">
                Last name
              </label>
              <Input
                id="last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                placeholder="Enter your last name"
                className="h-12 rounded-xl border-2 border-green-100 focus:border-green-500 transition-colors"
              />
            </div>

            {/* Username */}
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

            {/* Email */}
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

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold mb-2 text-foreground">
                Phone number
              </label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="Enter your phone number"
                className="h-12 rounded-xl border-2 border-green-100 focus:border-green-500 transition-colors"
              />
            </div>

            {/* Password */}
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

            {/* Account type */}
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Account Type
              </label>
              <div className="space-y-3">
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

            {/* Error message display */}
            {err && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 font-medium">
                {err.includes('JSON') || err.includes('{') || err.includes('}') 
                    ? 'Registration failed. Please check your information and try again.' 
                    : err}
                </p>
            </div>
            )}

            {/* Submit */}
            <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}