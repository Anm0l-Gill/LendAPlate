import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { getBusinessListings, getBusinessClaims, createListing, updateClaim, deleteListing, type Listing, type Claim, updateListing, } from '@/lib/api'

/* Food images for business listings */
import breadImg from '@/assets/bread.jpg'
import vegetablesImg from '@/assets/vegetables.jpg'
import sandwichesImg from '@/assets/sandwiches.jpg'
import fruitsImg from '@/assets/fruits.jpg'
import pastriesImg from '@/assets/pastries.jpg'
import preparedImg from '@/assets/prepared.jpg'

/* Map business listing IDs to food images */
const imageMap: Record<number, string> = {
  1: breadImg,
  2: vegetablesImg,
  3: sandwichesImg,
  4: fruitsImg,
  5: pastriesImg,
  6: preparedImg,
}

export default function BusinessHome() {
  /* State for business listings and claims */
  const [listings, setListings] = useState<Listing[]>([])
  const [claims, setClaims] = useState<Claim[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [editingListing, setEditingListing] = useState<Listing | null>(null)

  /* Delete confirmation state */
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  /* Form state for creating new food listing */
  const [newListing, setNewListing] = useState({
    title: '',
    description: '',
    category: '',
    quantity: '',
    pickupStart: '',
    pickupEnd: '',
    expiry: ''
  })

   
  const storedUserId = localStorage.getItem('user_id')
  const businessId = storedUserId ? Number(storedUserId) : null

  if (!businessId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-green-700 font-semibold text-lg">
            Loading business account...
          </div>
        </div>
      </div>
    )
  }

  /* Load business's listings and claims when page loads */
  useEffect(() => {
    if (!businessId) return
    const loadData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        // Fetch both listings and claims from database
        const [listingsData, claimsData] = await Promise.all([
          getBusinessListings(),
          getBusinessClaims()
        ])
        
        setListings(listingsData)
        setClaims(claimsData)
      } catch (error) {
        console.error('Failed to load business data:', error)
        setError('Failed to load data. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [businessId])

  /* Format date/time for display */
  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'Not set'
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  /* Handle creating a new food listing - saves to database */
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const listingData = {
        title: newListing.title,
        description: newListing.description,
        quantity: parseInt(newListing.quantity),
        category: newListing.category,
        pickup_start: newListing.pickupStart
          ? new Date(newListing.pickupStart).toISOString()
          : undefined,
        pickup_end: newListing.pickupEnd
          ? new Date(newListing.pickupEnd).toISOString()
          : undefined,
        expiration_date: newListing.expiry
          ? new Date(newListing.expiry).toISOString()
          : undefined,
        price: 0.0,
      }

      let savedListing: Listing

      if (isEditing && editingListing) {
        // EDIT
        savedListing = await updateListing(editingListing.listing_id, listingData)

        // update the listing in local state
        setListings(prev =>
          prev.map(l =>
            l.listing_id === savedListing.listing_id ? savedListing : l
          )
        )

        alert('Listing updated successfully!')
      } else {
        // CREATE (old behaviour)
        savedListing = await createListing(listingData)
        setListings(prev => [savedListing, ...prev])
        alert('Listing created successfully!')
      }

      setShowCreateModal(false)
      setNewListing({
        title: '',
        description: '',
        category: '',
        quantity: '',
        pickupStart: '',
        pickupEnd: '',
        expiry: '',
      })
      setIsEditing(false)
      setEditingListing(null)
      setShowDeleteConfirm(false)
    } catch (error) {
      console.error('Failed to save listing:', error)
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to save listing'
      alert(errorMessage)
    } finally {
      setIsCreating(false)
    }
  }

  /* Handle deleting a listing */
  const handleDeleteListing = async () => {
    if (!editingListing) return

    setIsDeleting(true)
    try {
      await deleteListing(editingListing.listing_id)
      
      // Remove listing from local state
      setListings(prev => prev.filter(l => l.listing_id !== editingListing.listing_id))
      
      alert('Listing deleted successfully!')
      
      // Close modal and reset state
      setShowCreateModal(false)
      setShowDeleteConfirm(false)
      setIsEditing(false)
      setEditingListing(null)
      setNewListing({
        title: '',
        description: '',
        category: '',
        quantity: '',
        pickupStart: '',
        pickupEnd: '',
        expiry: '',
      })
    } catch (error) {
      console.error('Failed to delete listing:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete listing'
      alert(errorMessage)
    } finally {
      setIsDeleting(false)
    }
  }

  /* Format pickup window from database timestamps */
  const formatPickupWindow = (start: string | null, end: string | null) => {
    if (!start || !end) return 'Contact for details'
    
    const startTime = new Date(start).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    })
    const endTime = new Date(end).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    })
    return `${startTime} - ${endTime}`
  }

  /* Handle accepting or denying a claim */
  const handleClaimAction = async (claimId: number, action: 'accept' | 'deny') => {
    try {
      await updateClaim(claimId, action)
      //remove this claim card from UI
      setClaims(prev => prev.filter(c => c.claim_id !== claimId));
      //Refresh listings
      getBusinessListings().then(setListings).catch(() => {});
    
      alert(action === 'accept' ? 'Claim accepted!' : 'Claim denied and listing made available again')
    } catch (error) {
      console.error(`Failed to ${action} claim:`, error)
      const errorMessage = error instanceof Error ? error.message : `Failed to ${action} claim`
      alert(errorMessage)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-green-700 font-semibold text-lg">Loading business dashboard...</div>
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
    /* Business dashboard with gradient background */
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8">
        {/* Link to switch to customer view */}
        <div className="mb-6">
          <Link to="/">
            <Button variant="outline" className="rounded-xl">← View as Customer</Button>
          </Link>
        </div>

        {/* Business listings section */}
        <div className="mb-8">
          {/* Header with title and create button */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              My Food Listings
            </h1>
            <Button
              onClick={() => {
                // create mode
                setIsEditing(false)
                setEditingListing(null)
                setShowDeleteConfirm(false)
                setNewListing({
                  title: '',
                  description: '',
                  category: '',
                  quantity: '',
                  pickupStart: '',
                  pickupEnd: '',
                  expiry: ''
                })
                setShowCreateModal(true)
              }}
              className="h-11 px-6 rounded-xl bg-gradient-to-r from-green-600 to-green-700"
            >
              + Create New Listing
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <Card key={listing.listing_id} className="overflow-hidden hover:scale-105 transition-transform duration-300">
                <div className="aspect-video bg-muted overflow-hidden">
                  <img 
                    src={imageMap[listing.listing_id] || preparedImg} 
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-foreground">{listing.title}</CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">
                    📍 {listing.business.first_name} {listing.business.last_name}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Quantity:</span>
                      <span className="font-semibold text-foreground">{listing.quantity} items</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Pickup:</span>
                      <span className="font-semibold text-green-700">
                        ⏰ {formatPickupWindow(listing.pickup_start, listing.pickup_end)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-muted-foreground">Category:</span>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                        {listing.category || 'Other'}
                      </span>
                    </div>
                    {listing.expiration_date && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Expires:</span>
                        <span className="font-semibold text-foreground">
                          {formatDateTime(listing.expiration_date)}
                        </span>
                      </div>
                    )}
                    {listing.is_claimed && (
                      <div className="mt-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full text-center">
                        ✓ Claimed
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    variant="outline"
                    className="w-full h-10 rounded-xl"
                    onClick={() => {
                      // edit mode
                      setIsEditing(true)
                      setEditingListing(listing)
                      setShowDeleteConfirm(false)
                      setNewListing({
                        title: listing.title,
                        description: listing.description ?? '',
                        category: listing.category ?? '',
                        quantity: String(listing.quantity),
                        pickupStart: listing.pickup_start
                          ? new Date(listing.pickup_start).toISOString().slice(0, 16)
                          : '',
                        pickupEnd: listing.pickup_end
                          ? new Date(listing.pickup_end).toISOString().slice(0, 16)
                          : '',
                        expiry: listing.expiration_date
                          ? new Date(listing.expiration_date).toISOString().slice(0, 16)
                          : '',
                      })
                      setShowCreateModal(true)
                    }}
                  >
                    Edit Listing
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {listings.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">No listings yet. Create your first listing!</p>
            </div>
          )}
        </div>

        {/* Claims section - shows customers who claimed business's listings */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-4 text-foreground">Claims on My Listings ({claims.length})</h2>
          
          {claims.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {claims.map((claim) => (
                <Card key={claim.claim_id}>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-2">{claim.listing.title}</h3>
                        <div className="space-y-1 text-sm">
                          <p className="text-muted-foreground">
                            <span className="font-semibold">Customer:</span> {claim.customer.first_name} {claim.customer.last_name}
                          </p>
                          <p className="text-muted-foreground">
                            <span className="font-semibold">Email:</span> {claim.customer.email_address}
                          </p>
                          <p className="text-muted-foreground">
                            <span className="font-semibold">Phone:</span> {claim.customer.phone_number}
                          </p>
                          <p className="text-muted-foreground">
                            <span className="font-semibold">Claimed at:</span> {formatDateTime(claim.claim_time)}
                          </p>
                          <p className="text-muted-foreground">
                            <span className="font-semibold">Pickup:</span> {formatPickupWindow(claim.listing.pickup_start, claim.listing.pickup_end)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 items-end">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                          {claim.listing.quantity} items
                        </span>
                        <div className="flex gap-2 mt-2">
                          <Button
                            onClick={() => handleClaimAction(claim.claim_id, 'accept')}
                            className="h-9 px-4 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm"
                          >
                            ✓ Accept
                          </Button>
                          <Button
                            onClick={() => handleClaimAction(claim.claim_id, 'deny')}
                            variant="outline"
                            className="h-9 px-4 rounded-lg border-red-300 text-red-600 hover:bg-red-50 text-sm"
                          >
                            ✗ Deny
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center py-12">
                  No claims yet. When customers claim your listings, they'll appear here.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modal for creating/editing listing */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto relative">
            {/* Delete button in top right - only shown when editing */}
            {isEditing && (
              <Button
                onClick={() => {
                  if (!showDeleteConfirm) {
                    setShowDeleteConfirm(true)
                  } else {
                    handleDeleteListing()
                  }
                }}
                disabled={isDeleting}
                variant="ghost"
                className={cn(
                  "absolute top-4 right-4 h-9 px-3 rounded-lg z-10",
                  showDeleteConfirm 
                    ? "bg-red-600 text-white hover:bg-red-700" 
                    : "text-red-600 hover:bg-red-50 hover:text-red-700"
                )}
              >
                {isDeleting ? 'Deleting...' : showDeleteConfirm ? 'Confirm Delete?' : 'Delete'}
              </Button>
            )}

            <CardHeader>
              <CardTitle>{isEditing ? 'Edit Listing' : 'Create New Listing'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateListing} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Title *</label>
                  <Input
                    value={newListing.title}
                    onChange={(e) => setNewListing(prev => ({ ...prev, title: e.target.value }))}
                    required
                    placeholder="e.g., Fresh Bread Loaves"
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Description *</label>
                  <textarea
                    className="flex min-h-[80px] w-full rounded-xl border-2 border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newListing.description}
                    onChange={(e) => setNewListing(prev => ({ ...prev, description: e.target.value }))}
                    required
                    placeholder="Describe your food item"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Category *</label>
                  <select
                    value={newListing.category}
                    onChange={(e) => setNewListing(prev => ({ ...prev, category: e.target.value }))}
                    required
                    className="h-11 w-full px-3 rounded-xl border-2 border-input bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select category</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Produce">Produce</option>
                    <option value="Prepared">Prepared</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Quantity *</label>
                  <Input
                    type="number"
                    value={newListing.quantity}
                    onChange={(e) => setNewListing(prev => ({ ...prev, quantity: e.target.value }))}
                    required
                    min="1"
                    placeholder="Number of items"
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Pickup Start *</label>
                  <Input
                    type="datetime-local"
                    value={newListing.pickupStart}
                    onChange={(e) => setNewListing(prev => ({ ...prev, pickupStart: e.target.value }))}
                    required
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Pickup End *</label>
                  <Input
                    type="datetime-local"
                    value={newListing.pickupEnd}
                    onChange={(e) => setNewListing(prev => ({ ...prev, pickupEnd: e.target.value }))}
                    required
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Expiry Date *</label>
                  <Input
                    type="datetime-local"
                    value={newListing.expiry}
                    onChange={(e) => setNewListing(prev => ({ ...prev, expiry: e.target.value }))}
                    required
                    className="h-11 rounded-xl border-2"
                  />
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false)
                  setShowDeleteConfirm(false)
                }}
                className="flex-1 rounded-xl"
              >
                Cancel
              </Button>
              
              <Button
                onClick={handleCreateListing}
                disabled={isCreating}
                className="flex-1 rounded-xl bg-gradient-to-r from-green-600 to-green-700"
              >
                {isCreating ? (isEditing ? 'Saving...' : 'Creating...') : isEditing ? 'Save Changes' : 'Create Listing'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  )
}