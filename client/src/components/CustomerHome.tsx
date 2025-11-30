import { useState, useEffect } from 'react'
import {useNavigate} from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

import { getListings, claimListing, isLoggedIn, type Listing } from '@/lib/api'

/* Import all food images from assets folder */
import breadImg from '@/assets/bread.jpg'
import vegetablesImg from '@/assets/vegetables.jpg'
import sandwichesImg from '@/assets/sandwiches.jpg'
import fruitsImg from '@/assets/fruits.jpg'
import pastriesImg from '@/assets/pastries.jpg'
import preparedImg from '@/assets/prepared.jpg'


/* Map listing IDs to their corresponding food images */
const imageMap: Record<number, string> = {
  1: breadImg,
  2: vegetablesImg,
  3: sandwichesImg,
  4: fruitsImg,
  5: pastriesImg,
  6: preparedImg,
}

export default function CustomerHome() {
  /* State for all listings and filtering */
  const [listings, setListings] = useState<Listing[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /* Router navigation for redirects */
  const navigate = useNavigate()

  /* Load food listings from database when page loads */
  useEffect(() => {
    const loadListings = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const data = await getListings()
        setListings(data)
      } catch (error) {
        console.error('Failed to load listings:', error)
        setError('Failed to load listings. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }
    loadListings()
  }, [])

  /* Filter listings based on search text and category dropdown */
  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.business.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.business.first_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || listing.category === selectedCategory
    return matchesSearch && matchesCategory
  })

   /* Handle claiming a food item - creates claim record in database */
  const handleClaim = async (listingId: number) => {

    // Check if user is logged in before attempting to claim
    if (!isLoggedIn()) {
      alert('Please log in to claim food listings')
      navigate('/login')
      return
    }

    try {
      
      await claimListing(listingId)
      alert('Successfully claimed listing!')
      
      // Refresh listings from database to show updated claimed status
      const updatedListings = await getListings()
      setListings(updatedListings)
    } catch (error) {
      console.error('Failed to claim listing:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to claim listing'
      
      // If session expired (401 error), redirect to login
      if (errorMessage.includes('Session expired') || errorMessage.includes('log in')) {
        navigate('/login')
      } else {
        alert(errorMessage)
      }
    }
  }

  /* Extract unique categories from all listings for dropdown filter */
  const categories = Array.from(new Set(listings.map(l => l.category).filter((c): c is string => !!c)))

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

  /* Show loading message while fetching listings from database */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-green-700 font-semibold text-lg">Loading listings...</div>
        </div>
      </div>
    )
  }

  /* Show error message if database query failed */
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
    /* Main page with gradient background, extra padding at bottom for mobile nav */
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8">
        {/* Page header with title, subtitle, and search/filter controls */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-3 text-center bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
            Available Food Listings
          </h1>
          <p className="text-center text-muted-foreground mb-8">Rescue delicious surplus food and reduce waste</p>

          {/* Search bar and category dropdown filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6 max-w-3xl mx-auto">
            <div className="flex-1">
              <Input
                placeholder="Search listings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-12 rounded-xl border-2 border-green-200 focus:border-green-500 shadow-sm"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-12 px-4 py-2 border-2 border-green-200 rounded-xl bg-white shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 font-medium"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid of food listing cards - responsive columns (1 on mobile, 2 on tablet, 3 on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => (
            /* Each food listing card with image, details, and claim button */
            <Card key={listing.listing_id} className="overflow-hidden hover:scale-105 transition-transform duration-300">
              {/* Food image at top of card */}
              <div className="aspect-video bg-muted overflow-hidden">
                <img 
                  src={imageMap[listing.listing_id] || preparedImg} 
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Card header with title and business name from database */}
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-foreground">{listing.title}</CardTitle>
                <p className="text-sm text-muted-foreground font-medium">
                  📍 {listing.business.first_name} {listing.business.last_name}
                </p>
              </CardHeader>
              {/* Card content with listing details from database (quantity, pickup time, category) */}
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
                  {/* Show claimed status from database */}
                  {listing.is_claimed && (
                    <div className="mt-2 px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full text-center">
                      Already Claimed
                    </div>
                  )}
                </div>
              </CardContent>
              {/* Card footer with "Claim This Item" button - creates database record on click */}
              <CardFooter>
                <Button
                  onClick={() => handleClaim(listing.listing_id)}
                  disabled={listing.is_claimed}
                  className="w-full h-11 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {listing.is_claimed ? '✓ Claimed' : '🍽️ Claim This Item'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Show message if no listings match the search/filter criteria */}
        {filteredListings.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No listings found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}
