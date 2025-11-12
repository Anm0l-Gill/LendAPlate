import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/Card'
import { Input } from '@/components/Input'
import { getBusinessListings, createListing, type Listing } from '@/lib/api'

export default function BusinessHome() {
  const [listings, setListings] = useState<Listing[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  // Form state for new listing
  const [newListing, setNewListing] = useState({
    title: '',
    description: '',
    category: '',
    quantity: '',
    pickupWindow: '',
    expiry: ''
  })

  useEffect(() => {
    const loadListings = async () => {
      try {
        const data = await getBusinessListings()
        setListings(data)
      } catch (error) {
        console.error('Failed to load business listings:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadListings()
  }, [])

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      // TODO: connect to Django API later
      const listing: Omit<Listing, 'id'> = {
        title: newListing.title,
        business: 'My Business', // Mock business name
        quantity: parseInt(newListing.quantity),
        pickupWindow: newListing.pickupWindow,
        category: newListing.category,
        image: '/api/placeholder/300/200',
        expiry: newListing.expiry,
        description: newListing.description
      }

      const createdListing = await createListing(listing)
      setListings(prev => [...prev, createdListing])
      setShowCreateModal(false)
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
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading business dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Navigation to Customer View */}
        <div className="mb-6">
          <Link to="/">
            <Button variant="outline">← View as Customer</Button>
          </Link>
        </div>

        {/* My Food Listings Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">My Food Listings</h1>
            <Button onClick={() => setShowCreateModal(true)}>
              Create New Listing
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <Card key={listing.id}>
                <div className="aspect-video bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Image Placeholder</span>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{listing.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{listing.business}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Quantity:</span>
                      <span className="font-medium">{listing.quantity} items</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Pickup:</span>
                      <span className="font-medium">{listing.pickupWindow}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Category:</span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-secondary text-secondary-foreground">
                        {listing.category}
                      </span>
                    </div>
                    {listing.expiry && (
                      <div className="flex justify-between text-sm">
                        <span>Expiry:</span>
                        <span className="font-medium">{listing.expiry}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    Edit Listing
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {listings.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No listings yet. Create your first listing!</p>
            </div>
          )}
        </div>

        {/* Claims Section (Mock) */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Claims on My Listings</h2>
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground text-center py-8">
                No claims yet. When customers claim your listings, they'll appear here.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Listing Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create New Listing</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateListing} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <Input
                    value={newListing.title}
                    onChange={(e) => setNewListing(prev => ({ ...prev, title: e.target.value }))}
                    required
                    placeholder="e.g., Fresh Bread Loaves"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newListing.description}
                    onChange={(e) => setNewListing(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your food item"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <Input
                    value={newListing.category}
                    onChange={(e) => setNewListing(prev => ({ ...prev, category: e.target.value }))}
                    required
                    placeholder="e.g., Bakery, Produce, Prepared"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Quantity</label>
                  <Input
                    type="number"
                    value={newListing.quantity}
                    onChange={(e) => setNewListing(prev => ({ ...prev, quantity: e.target.value }))}
                    required
                    placeholder="Number of items"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Pickup Window</label>
                  <Input
                    value={newListing.pickupWindow}
                    onChange={(e) => setNewListing(prev => ({ ...prev, pickupWindow: e.target.value }))}
                    required
                    placeholder="e.g., Today 2-4 PM"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Expiry Date</label>
                  <Input
                    type="date"
                    value={newListing.expiry}
                    onChange={(e) => setNewListing(prev => ({ ...prev, expiry: e.target.value }))}
                    required
                  />
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateListing}
                disabled={isCreating}
                className="flex-1"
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
