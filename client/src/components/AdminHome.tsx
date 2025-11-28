/* Admin Home page - platform administration with user management, stats, and content moderation */

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getAdminOverview, getAdminUsers, getFlaggedListings, type AdminStats, type User, type Listing } from '@/lib/api'

export default function AdminHome() {
  /* State for admin dashboard data */
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [flaggedListings, setFlaggedListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)

  /* Load all admin data when page loads - stats, users, and flagged listings */
  useEffect(() => {
    const loadAdminData = async () => {
      try {
        /* Load all admin data in parallel for better performance */
        const [statsData, usersData, flaggedData] = await Promise.all([
          getAdminOverview(),
          getAdminUsers(),
          getFlaggedListings()
        ])
        setStats(statsData)
        setUsers(usersData)
        setFlaggedListings(flaggedData)
      } catch (error) {
        console.error('Failed to load admin data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadAdminData()
  }, [])

  /* Toggle user status/role - currently mocked */
  const handleUserStatusToggle = (userId: number) => {
    console.log(`Toggling status for user ${userId}`)
    setUsers(prev => prev.map(user =>
      user.id === userId
        ? { ...user, role: user.role === 'customer' ? 'business' : 'customer' }
        : user
    ))
  }

  /* Approve or reject flagged listings - currently mocked */
  const handleListingAction = (listingId: number, action: 'approve' | 'reject') => {
    console.log(`${action} listing ${listingId}`)
    /* Remove from flagged list (both approve and reject do same thing for now) */
    if (action === 'approve') {
      setFlaggedListings(prev => prev.filter(listing => listing.id !== listingId))
    } else {
      setFlaggedListings(prev => prev.filter(listing => listing.id !== listingId))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-green-700 font-semibold text-lg">Loading admin dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    /* Admin dashboard with gradient background */
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>

        {/* Platform statistics KPI cards - colorful gradient cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {/* Green card for total users */}
            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">{stats.totalUsers}</div>
                <p className="text-sm text-green-50 mt-1">Total Users</p>
              </CardContent>
            </Card>
            {/* Blue card for business accounts */}
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">{stats.businessAccounts}</div>
                <p className="text-sm text-blue-50 mt-1">Business Accounts</p>
              </CardContent>
            </Card>
            {/* Amber card for total meals */}
            <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">{stats.totalMeals}</div>
                <p className="text-sm text-amber-50 mt-1">Total Meals</p>
              </CardContent>
            </Card>
            {/* Purple card for pending items */}
            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">{stats.pendingItems}</div>
                <p className="text-sm text-purple-50 mt-1">Pending Items</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* User management section with table of all users */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-4 text-foreground">User Accounts</h2>
          <Card>
            <CardContent className="pt-0 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-border">
                    <th className="text-left p-4 font-semibold text-foreground">Name</th>
                    <th className="text-left p-4 font-semibold text-foreground">Email</th>
                    <th className="text-left p-4 font-semibold text-foreground">Role</th>
                    <th className="text-left p-4 font-semibold text-foreground">Status</th>
                    <th className="text-left p-4 font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-border hover:bg-green-50/50 transition-colors">
                      <td className="p-4 font-medium">{user.username}</td>
                      <td className="p-4 text-muted-foreground">{user.email}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${
                          user.role === 'admin' ? 'bg-red-100 text-red-700 border-red-200' :
                          user.role === 'business' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                          'bg-green-100 text-green-700 border-green-200'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                          Active
                        </span>
                      </td>
                      <td className="p-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUserStatusToggle(user.id)}
                          className="rounded-lg"
                        >
                          Toggle Status
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-3xl font-bold mb-4 text-foreground">Flagged Listings</h2>
          <Card>
            <CardContent className="pt-0">
              {flaggedListings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="text-left p-4 font-semibold text-foreground">Title</th>
                        <th className="text-left p-4 font-semibold text-foreground">Business</th>
                        <th className="text-left p-4 font-semibold text-foreground">Category</th>
                        <th className="text-left p-4 font-semibold text-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {flaggedListings.map((listing) => (
                        <tr key={listing.id} className="border-b border-border hover:bg-green-50/50 transition-colors">
                          <td className="p-4 font-medium">{listing.title}</td>
                          <td className="p-4 text-muted-foreground">{listing.business}</td>
                          <td className="p-4 text-muted-foreground">{listing.category}</td>
                          <td className="p-4 space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleListingAction(listing.id, 'approve')}
                              className="rounded-lg bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleListingAction(listing.id, 'reject')}
                              className="rounded-lg"
                            >
                              Reject
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground text-lg">No flagged listings to moderate.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
