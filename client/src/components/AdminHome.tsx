import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Users, 
  UtensilsCrossed, 
  FileText, 
  AlertTriangle,
  Search,
  Trash2,
  CheckCircle,
  XCircle 
} from 'lucide-react'
import { 
  getAdminStats, 
  getAdminUsers, 
  getAdminReports,
  getListings,
  deleteUser,
  deleteListing,
  resolveReport,
  type AdminStats,
  type User,
  type Report,
  type Listing
} from '@/lib/api'

export default function AdminHome() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [listings, setListings] = useState<Listing[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Search/filter states
  const [userSearch, setUserSearch] = useState('')
  const [listingSearch, setListingSearch] = useState('')
  const [reportSearch, setReportSearch] = useState('')

  // Load all admin data from database
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        // Fetch all data from backend in parallel
        const [statsData, usersData, listingsData, reportsData] = await Promise.all([
          getAdminStats(),
          getAdminUsers(),
          getListings(),
          getAdminReports()
        ])
        
        setStats(statsData)
        setUsers(usersData)
        setListings(listingsData)
        setReports(reportsData)
        
      } catch (error) {
        console.error('Failed to load admin data:', error)
        setError('Failed to load dashboard data. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }
    
    loadData()
  }, [])

  // Filter functions
  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(userSearch.toLowerCase()) ||
    user.email_address.toLowerCase().includes(userSearch.toLowerCase()) ||
    `${user.first_name} ${user.last_name}`.toLowerCase().includes(userSearch.toLowerCase())
  )

  const filteredListings = listings.filter(listing =>
    listing.title.toLowerCase().includes(listingSearch.toLowerCase()) ||
    listing.business.username.toLowerCase().includes(listingSearch.toLowerCase())
  )

  const filteredReports = reports.filter(report =>
    report.listing_title.toLowerCase().includes(reportSearch.toLowerCase()) ||
    report.reported_by_name.toLowerCase().includes(reportSearch.toLowerCase())
  )

  // Action handlers (backend calls)
  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      // call backend
      await deleteUser(userId)    
      // update UI        
      setUsers(prev => prev.filter(u => u.user_id !== userId)) 
    } catch (err) {
      console.error('Failed to delete user:', err)
      alert('Failed to delete user. Please try again.')
    }
  }


  const handleDeleteListing = async (listingId: number) => {
    if (!confirm('Are you sure you want to delete this listing?')) return
    try {
      // call backend
      await deleteListing(listingId)  
      // update UI    
      setListings(prev => prev.filter(l => l.listing_id !== listingId)) 
    } catch (err) {
      console.error('Failed to delete listing:', err)
      alert('Failed to delete listing. Please try again.')
    }
  }

  const handleResolveReport = async (reportId: number, action: 'remove_listing' | 'dismiss') => {
    console.log('Resolve report:', reportId, action)
    try {
      await resolveReport(reportId, action)
      // Remove report from local state
      setReports(prev => prev.filter(r => r.report_id !== reportId))
      //remove it from listings state
      if (action === 'remove_listing') {
        const target = reports.find(r => r.report_id === reportId)
        if (target && 'listing_id' in target) {
          setListings(prev => prev.filter(l => l.listing_id !== (target as any).listing_id))
        }
      }
    } catch (err) {
      console.error('Failed to resolve report:', err)
      alert('Failed to resolve report. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-green-700 font-semibold text-lg">
            Loading admin dashboard...
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-8">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">Platform management and content moderation</p>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="pt-6">
                <Users className="h-8 w-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold">{stats.total_users}</div>
                <p className="text-sm text-blue-50 mt-1">Total Users</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <CardContent className="pt-6">
                <UtensilsCrossed className="h-8 w-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold">{stats.total_listings}</div>
                <p className="text-sm text-green-50 mt-1">Food Listings</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
              <CardContent className="pt-6">
                <FileText className="h-8 w-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold">{stats.total_claims}</div>
                <p className="text-sm text-amber-50 mt-1">Total Claims</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
              <CardContent className="pt-6">
                <AlertTriangle className="h-8 w-8 mb-2 opacity-80" />
                <div className="text-3xl font-bold">{stats.total_reports}</div>
                <p className="text-sm text-red-50 mt-1">Reports</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabbed Content */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="listings">Listings</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* User Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>User Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Customers</span>
                      <span className="font-semibold">{stats?.total_customers}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Businesses</span>
                      <span className="font-semibold">{stats?.total_businesses}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Listing Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Listing Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Claimed</span>
                      <span className="font-semibold">{stats?.claimed_listings}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Available</span>
                      <span className="font-semibold">
                        {stats ? stats.total_listings - stats.claimed_listings : 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Activity feed coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>All Users ({users.length})</CardTitle>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, username, or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="text-left p-3 font-semibold">User</th>
                        <th className="text-left p-3 font-semibold">Email</th>
                        <th className="text-left p-3 font-semibold">Phone</th>
                        <th className="text-left p-3 font-semibold">Role</th>
                        <th className="text-center p-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.user_id} className="border-b border-border hover:bg-green-50/50">
                          <td className="p-3">
                            <div>
                              <p className="font-medium">{user.first_name} {user.last_name}</p>
                              <p className="text-sm text-muted-foreground">@{user.username}</p>
                            </div>
                          </td>
                          <td className="p-3 text-sm">{user.email_address}</td>
                          <td className="p-3 text-sm">{user.phone_number}</td>
                          <td className="p-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                              user.user_role === 'admin' ? 'bg-red-100 text-red-700 border border-red-200' :
                              user.user_role === 'business' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                              'bg-green-100 text-green-700 border border-green-200'
                            }`}>
                              {user.user_role}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteUser(user.user_id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsers.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No users found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Listings Tab */}
          <TabsContent value="listings">
            <Card>
              <CardHeader>
                <CardTitle>All Food Listings ({listings.length})</CardTitle>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by title or business..."
                      value={listingSearch}
                      onChange={(e) => setListingSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="text-left p-3 font-semibold">Title</th>
                        <th className="text-left p-3 font-semibold">Business</th>
                        <th className="text-left p-3 font-semibold">Category</th>
                        <th className="text-left p-3 font-semibold">Quantity</th>
                        <th className="text-left p-3 font-semibold">Status</th>
                        <th className="text-center p-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredListings.map((listing) => (
                        <tr key={listing.listing_id} className="border-b border-border hover:bg-green-50/50">
                          <td className="p-3 font-medium">{listing.title}</td>
                          <td className="p-3 text-sm">{listing.business.username}</td>
                          <td className="p-3 text-sm">{listing.category || 'N/A'}</td>
                          <td className="p-3 text-sm">{listing.quantity} items</td>
                          <td className="p-3">
                            {listing.is_claimed ? (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                                Claimed
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                Available
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteListing(listing.listing_id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredListings.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No listings found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Content Reports ({reports.length})</CardTitle>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search reports..."
                      value={reportSearch}
                      onChange={(e) => setReportSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="text-left p-3 font-semibold">Listing</th>
                        <th className="text-left p-3 font-semibold">Reported By</th>
                        <th className="text-left p-3 font-semibold">Reason</th>
                        <th className="text-center p-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReports.map((report) => (
                        <tr key={report.report_id} className="border-b border-border hover:bg-green-50/50">
                          <td className="p-3 font-medium">{report.listing_title}</td>
                          <td className="p-3 text-sm">{report.reported_by_name}</td>
                          <td className="p-3 text-sm">{report.reason || 'No reason provided'}</td>
                          <td className="p-3">
                            <div className="flex justify-center gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleResolveReport(report.report_id, 'remove_listing')}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Remove Listing
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleResolveReport(report.report_id, 'dismiss')}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Dismiss
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredReports.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No reports to review
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}