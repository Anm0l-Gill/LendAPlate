// Mock API functions - all return Promise.resolve with simulated delays
// TODO: Replace with real Django API calls later

export interface User {
  id: number
  username: string
  email: string
  role: 'customer' | 'business' | 'admin'
}

export interface Listing {
  id: number
  title: string
  business: string
  quantity: number
  pickupWindow: string
  category: string
  image: string
  expiry?: string
  description?: string
}

export interface AdminStats {
  totalUsers: number
  businessAccounts: number
  totalMeals: number
  pendingItems: number
}

// Mock login - always succeeds for demo purposes
export const login = async (email: string, password: string): Promise<{ success: boolean; user: User }> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return {
    success: true,
    user: {
      id: 1,
      username: 'demo_user',
      email: email,
      role: 'customer' // Always customer for now
    }
  }
}

// Mock register - always succeeds
export const register = async (
  username: string,
  email: string,
  password: string,
  accountType: 'customer' | 'business'
): Promise<{ success: boolean; user: User }> => {
  await new Promise(resolve => setTimeout(resolve, 400))
  return {
    success: true,
    user: {
      id: Date.now(),
      username,
      email,
      role: accountType
    }
  }
}

// Mock listings data
export const getListings = async (): Promise<Listing[]> => {
  await new Promise(resolve => setTimeout(resolve, 200))
  return [
    {
      id: 1,
      title: "Fresh Bread Loaves",
      business: "Downtown Bakery",
      quantity: 12,
      pickupWindow: "Today 2-4 PM",
      category: "Bakery",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-15"
    },
    {
      id: 2,
      title: "Organic Vegetables",
      business: "Green Market Co-op",
      quantity: 25,
      pickupWindow: "Tomorrow 9-11 AM",
      category: "Produce",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-14"
    },
    {
      id: 3,
      title: "Sandwiches & Wraps",
      business: "City Deli",
      quantity: 8,
      pickupWindow: "Today 6-8 PM",
      category: "Prepared",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-13"
    },
    {
      id: 4,
      title: "Fruit Basket Assortment",
      business: "Fresh Farms Market",
      quantity: 15,
      pickupWindow: "Today 3-5 PM",
      category: "Produce",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-16"
    },
    {
      id: 5,
      title: "Coffee Shop Pastries",
      business: "Morning Brew Café",
      quantity: 20,
      pickupWindow: "Today 7-9 PM",
      category: "Bakery",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-13"
    },
    {
      id: 6,
      title: "Restaurant Leftovers",
      business: "Bella Vista Restaurant",
      quantity: 30,
      pickupWindow: "Today 10-11 PM",
      category: "Prepared",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-13"
    }
  ]
}

// Mock business listings
export const getBusinessListings = async (): Promise<Listing[]> => {
  await new Promise(resolve => setTimeout(resolve, 250))
  return [
    {
      id: 1,
      title: "Fresh Bread Loaves",
      business: "My Bakery",
      quantity: 12,
      pickupWindow: "Today 2-4 PM",
      category: "Bakery",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-15",
      description: "Assorted fresh bread perfect for sandwiches"
    },
    {
      id: 2,
      title: "Sandwiches & Wraps",
      business: "My Deli",
      quantity: 8,
      pickupWindow: "Today 6-8 PM",
      category: "Prepared",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-13",
      description: "Various sandwiches and wraps, still fresh"
    }
  ]
}

// Mock create listing
export const createListing = async (listing: Omit<Listing, 'id'>): Promise<Listing> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return {
    ...listing,
    id: Date.now()
  }
}

// Mock admin overview
export const getAdminOverview = async (): Promise<AdminStats> => {
  await new Promise(resolve => setTimeout(resolve, 200))
  return {
    totalUsers: 1247,
    businessAccounts: 89,
    totalMeals: 5432,
    pendingItems: 23
  }
}

// Mock admin users
export const getAdminUsers = async (): Promise<User[]> => {
  await new Promise(resolve => setTimeout(resolve, 250))
  return [
    { id: 1, username: 'john_customer', email: 'john@example.com', role: 'customer' },
    { id: 2, username: 'sarah_business', email: 'sarah@bakery.com', role: 'business' },
    { id: 3, username: 'mike_customer', email: 'mike@example.com', role: 'customer' },
    { id: 4, username: 'admin_user', email: 'admin@lendaplate.com', role: 'admin' }
  ]
}

// Mock flagged listings
export const getFlaggedListings = async (): Promise<Listing[]> => {
  await new Promise(resolve => setTimeout(resolve, 200))
  return [
    {
      id: 7,
      title: "Expired Dairy Products",
      business: "Corner Store",
      quantity: 5,
      pickupWindow: "Today 5-7 PM",
      category: "Dairy",
      image: "/api/placeholder/300/200",
      expiry: "2024-12-10"
    }
  ]
}
