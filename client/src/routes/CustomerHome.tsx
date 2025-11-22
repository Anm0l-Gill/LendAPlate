/* Customer Home page - browse and claim surplus food listings from businesses */

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/Card'
import { Input } from '@/components/Input'
import { getListings, type Listing } from '@/lib/api'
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

  /* Load food listings when page loads */
  useEffect(() => {
    const loadListings = async () => {
      try {
        const data = await getListings() /* Mock API call - will be real backend later */
        setListings(data)
      } catch (error) {
        console.error('Failed to load listings:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadListings()
  }, [])

  /* Filter listings based on search text and category dropdown */
  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.business.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || listing.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  /* Handle claiming a food item - currently mocked with alert */
  const handleClaim = (listingId: number) => {
    console.log(`Claiming listing ${listingId}`)
    alert(`Successfully claimed listing! (Mock action)`)
  }

  /* Extract unique categories from all listings for dropdown filter */
  const categories = Array.from(new Set(listings.map(l => l.category)))

  /* Show loading message while fetching listings from API */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-green-700 font-semibold text-lg">Loading listings...</div>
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
            <Card key={listing.id} className="overflow-hidden hover:scale-105 transition-transform duration-300">
              {/* Food image at top of card */}
              <div className="aspect-video bg-muted overflow-hidden">
                <img 
                  src={imageMap[listing.id] || preparedImg} 
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Card header with title and business name */}
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-foreground">{listing.title}</CardTitle>
                <p className="text-sm text-muted-foreground font-medium">📍 {listing.business}</p>
              </CardHeader>
              {/* Card content with listing details (quantity, pickup time, category) */}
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
                </div>
              </CardContent>
              {/* Card footer with "Claim This Item" button */}
              <CardFooter>
                <Button
                  onClick={() => handleClaim(listing.id)}
                  className="w-full h-11 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                >
                  🍽️ Claim This Item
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
