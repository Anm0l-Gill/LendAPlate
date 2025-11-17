/* Business Home page - businesses create and manage their food listings */

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/Card'
import { Input } from '@/components/Input'
import { getBusinessListings, createListing, type Listing } from '@/lib/api'
/* Food images for business listings */
import breadImg from '@/assets/bread.jpg'
import sandwichesImg from '@/assets/sandwiches.jpg'

/* Map business listing IDs to food images */
const imageMap: Record<number, string> = {
  1: breadImg,
  2: sandwichesImg,
}

export default function BusinessHome() {
  /* State for business listings and create modal */
  const [listings, setListings] = useState<Listing[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  /* Form state for creating new food listing */
  const [newListing, setNewListing] = useState({
    title: '',
    description: '',
    category: '',
    quantity: '',
    pickupWindow: '',
    expiry: ''
  })

  /* Load business's own listings when page loads */
  useEffect(() => {
    const loadListings = async () => {
      try {
        const data = await getBusinessListings() /* Mock API - returns listings for this business */
        setListings(data)
      } catch (error) {
        console.error('Failed to load business listings:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadListings()
  }, [])

  /* Handle creating a new food listing - currently mocked */
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      /* Build listing object from form inputs */
      const listing: Omit<Listing, 'id'> = {
        title: newListing.title,
        business: 'My Business',
        quantity: parseInt(newListing.quantity),
        pickupWindow: newListing.pickupWindow,
        category: newListing.category,
        image: '/api/placeholder/300/200',
        expiry: newListing.expiry,
        description: newListing.description
      }

      const createdListing = await createListing(listing) /* Mock API call */
      setListings(prev => [...prev, createdListing]) /* Add to list */
      setShowCreateModal(false) /* Close modal */
      /* Reset form */
      setNewListing({
        title: '',
        description: '',
        category: '',
        quantity: '',
        pickupWindow: '',
        expiry: ''
      })
    } catch (error) {
      console.error('Failed to create listing:', error)
    } finally {
      setIsCreating(false)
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
            <Button onClick={() => setShowCreateModal(true)} className="h-11 px-6 rounded-xl bg-gradient-to-r from-green-600 to-green-700">
              + Create New Listing
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <Card key={listing.id} className="overflow-hidden hover:scale-105 transition-transform duration-300">
                <div className="aspect-video bg-muted overflow-hidden">
                  <img 
                    src={imageMap[listing.id] || breadImg} 
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-foreground">{listing.title}</CardTitle>
                  <p className="text-sm text-muted-foreground font-medium">📍 {listing.business}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Quantity:</span>
                      <span className="font-semibold text-foreground">{listing.quantity} items</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Pickup:</span>
                      <span className="font-semibold text-green-700">⏰ {listing.pickupWindow}</span>
                    </div>
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-muted-foreground">Category:</span>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                        {listing.category}
                      </span>
                    </div>
                    {listing.expiry && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Expiry:</span>
                        <span className="font-semibold text-foreground">{listing.expiry}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full h-10 rounded-xl">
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

        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-4 text-foreground">Claims on My Listings</h2>
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground text-center py-12">
                No claims yet. When customers claim your listings, they'll appear here.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal for creating new listing - shows when "+ Create New Listing" is clicked */}
      {showCreateModal && (
        /* Dark overlay with centered modal card */
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create New Listing</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Form with all required fields for a food listing */}
              <form onSubmit={handleCreateListing} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Title</label>
                  <Input
                    value={newListing.title}
                    onChange={(e) => setNewListing(prev => ({ ...prev, title: e.target.value }))}
                    required
                    placeholder="e.g., Fresh Bread Loaves"
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Description</label>
                  <textarea
                    className="flex min-h-[80px] w-full rounded-xl border-2 border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newListing.description}
                    onChange={(e) => setNewListing(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your food item"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <Input
                    value={newListing.category}
                    onChange={(e) => setNewListing(prev => ({ ...prev, category: e.target.value }))}
                    required
                    placeholder="e.g., Bakery, Produce, Prepared"
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Quantity</label>
                  <Input
                    type="number"
                    value={newListing.quantity}
                    onChange={(e) => setNewListing(prev => ({ ...prev, quantity: e.target.value }))}
                    required
                    placeholder="Number of items"
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Pickup Window</label>
                  <Input
                    value={newListing.pickupWindow}
                    onChange={(e) => setNewListing(prev => ({ ...prev, pickupWindow: e.target.value }))}
                    required
                    placeholder="e.g., Today 2-4 PM"
                    className="h-11 rounded-xl border-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Expiry Date</label>
                  <Input
                    type="date"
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
                onClick={() => setShowCreateModal(false)}
                className="flex-1 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateListing}
                disabled={isCreating}
                className="flex-1 rounded-xl"
              >
                {isCreating ? 'Creating...' : 'Create Listing'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  )
}
