import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { getAdminOverview, getAdminUsers, getFlaggedListings, type AdminStats, type User, type Listing } from '@/lib/api'

export default function AdminHome() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [flaggedListings, setFlaggedListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadAdminData = async () => {
      try {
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

  const handleUserStatusToggle = (userId: number) => {
    // TODO: connect to Django API later
    console.log(`Toggling status for user ${userId}`)
    setUsers(prev => prev.map(user =>
      user.id === userId
        ? { ...user, role: user.role === 'customer' ? 'business' : 'customer' } // Mock toggle
        : user
    ))
  }

  const handleListingAction = (listingId: number, action: 'approve' | 'reject') => {
    // TODO: connect to Django API later
    console.log(`${action} listing ${listingId}`)
    if (action === 'approve') {
      setFlaggedListings(prev => prev.filter(listing => listing.id !== listingId))
    } else {
      setFlaggedListings(prev => prev.filter(listing => listing.id !== listingId))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading admin dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        {/* KPI Tiles */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{stats.businessAccounts}</div>
                <p className="text-xs text-muted-foreground">Business Accounts</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{stats.totalMeals}</div>
                <p className="text-xs text-muted-foreground">Total Meals</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{stats.pendingItems}</div>
                <p className="text-xs text-muted-foreground">Pending Items</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Accounts Table */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">User Accounts</h2>
          <Card>
            <CardContent className="pt-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4">Name</th>
                      <th className="text-left p-4">Email</th>
                      <th className="text-left p-4">Role</th>
                      <th className="text-left p-4">Status</th>
                      <th className="text-left p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b">
                        <td className="p-4">{user.username}</td>
                        <td className="p-4">{user.email}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                            user.role === 'admin' ? 'bg-red-100 text-red-800' :
                            user.role === 'business' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                            Active
                          </span>
                        </td>
                        <td className="p-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUserStatusToggle(user.id)}
                          >
                            Toggle Status
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Moderation Table */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Flagged Listings</h2>
          <Card>
            <CardContent className="pt-0">
              {flaggedListings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Title</th>
                        <th className="text-left p-4">Business</th>
                        <th className="text-left p-4">Category</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {flaggedListings.map((listing) => (
                        <tr key={listing.id} className="border-b">
                          <td className="p-4">{listing.title}</td>
                          <td className="p-4">{listing.business}</td>
                          <td className="p-4">{listing.category}</td>
                          <td className="p-4 space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleListingAction(listing.id, 'approve')}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleListingAction(listing.id, 'reject')}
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
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No flagged listings to moderate.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
