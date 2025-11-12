/**
 * Mock API Layer for LendAPlate
 * 
 * This file contains all mock API functions that simulate backend calls.
 * The Django backend team can replace these functions with real API calls
 * without changing the frontend components.
 * 
 * All functions return Promises to simulate async API calls.
 */

// Helper to simulate network delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Initialize mock storage with persistence using localStorage
const initializeMockStorage = () => {
  const defaultData = {
    users: [
      {
        id: 'u1',
        username: 'customer_demo',
        email: 'customer@demo.com',
        password: 'demo123',
        role: 'customer',
        displayName: 'Demo Customer',
        businessName: null,
        location: 'Calgary, AB',
        isActive: 1,
      },
      {
        id: 'u2',
        username: 'business_demo',
        email: 'business@demo.com',
        password: 'demo123',
        role: 'business',
        displayName: 'Demo Business',
        businessName: 'Green Leaf Café',
        location: 'Calgary, AB',
        isActive: 1,
      },
      {
        id: 'u3',
        username: 'admin_demo',
        email: 'admin@demo.com',
        password: 'demo123',
        role: 'admin',
        displayName: 'Demo Admin',
        businessName: null,
        location: 'Calgary, AB',
        isActive: 1,
      },
      {
        id: '1',
        username: 'customer',
        email: 'customer@test.com',
        password: 'password123',
        role: 'customer',
        displayName: 'Test Customer',
        businessName: null,
        location: 'Calgary, AB',
        isActive: 1,
      },
      {
        id: '2',
        username: 'business',
        email: 'business@test.com',
        password: 'password123',
        role: 'business',
        displayName: 'Test Business',
        businessName: 'Test Restaurant',
        location: 'Calgary, AB',
        isActive: 1,
      },
      {
        id: '3',
        username: 'admin',
        email: 'admin@test.com',
        password: 'password123',
        role: 'admin',
        displayName: 'Test Admin',
        businessName: null,
        location: 'Calgary, AB',
        isActive: 1,
      },
    ],
    listings: [
      {
        id: 'l1',
        businessId: 'u2',
        businessName: 'Green Leaf Café',
        title: 'Fresh Salad Bowls',
        description: 'Organic mixed greens with seasonal vegetables and house dressing',
        quantity: 8,
        pickupTime: 'Today 5:00 PM - 7:00 PM',
        location: 'Downtown Calgary',
        distance: '1.2 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l2',
        businessId: 'u2',
        businessName: 'Green Leaf Café',
        title: 'Artisan Sandwiches',
        description: 'Freshly made sandwiches with premium ingredients',
        quantity: 12,
        pickupTime: 'Today 6:00 PM - 8:00 PM',
        location: 'Downtown Calgary',
        distance: '1.2 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l3',
        businessId: '2',
        businessName: 'Test Restaurant',
        title: 'Pasta Dishes',
        description: 'Homemade pasta with marinara sauce',
        quantity: 6,
        pickupTime: 'Tomorrow 12:00 PM - 2:00 PM',
        location: 'North Calgary',
        distance: '3.5 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l4',
        businessId: '2',
        businessName: 'Test Restaurant',
        title: 'Pizza Slices',
        description: 'Assorted gourmet pizza slices',
        quantity: 15,
        pickupTime: 'Today 8:00 PM - 9:00 PM',
        location: 'North Calgary',
        distance: '3.5 km',
        status: 'claimed',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l5',
        businessId: 'u2',
        businessName: 'Green Leaf Café',
        title: 'Fruit Smoothie Packs',
        description: 'Pre-portioned smoothie ingredients ready to blend',
        quantity: 10,
        pickupTime: 'Tomorrow 9:00 AM - 11:00 AM',
        location: 'Downtown Calgary',
        distance: '1.2 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l6',
        businessId: '2',
        businessName: 'Test Restaurant',
        title: 'Soup Containers',
        description: 'Hearty vegetable soup in takeaway containers',
        quantity: 20,
        pickupTime: 'Today 4:00 PM - 6:00 PM',
        location: 'South Calgary',
        distance: '5.8 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l7',
        businessId: 'u2',
        businessName: 'Green Leaf Café',
        title: 'Bakery Items',
        description: 'Assorted fresh baked goods - muffins, croissants, bagels',
        quantity: 25,
        pickupTime: 'Tomorrow 7:00 AM - 9:00 AM',
        location: 'Downtown Calgary',
        distance: '1.2 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'l8',
        businessId: '2',
        businessName: 'Test Restaurant',
        title: 'Burrito Bowls',
        description: 'Build-your-own burrito bowl kits with rice, beans, and toppings',
        quantity: 5,
        pickupTime: 'Today 7:00 PM - 9:00 PM',
        location: 'North Calgary',
        distance: '3.5 km',
        status: 'available',
        imageUrl: '/api/placeholder/400/300',
        createdAt: new Date().toISOString(),
      },
    ],
    claims: [
      {
        id: 'c1',
        listingId: 'l4',
        customerId: 'u1',
        customerName: 'Demo Customer',
        businessId: '2',
        businessName: 'Test Restaurant',
        listingTitle: 'Pizza Slices',
        quantity: 4,
        pickupTime: 'Today 8:00 PM - 9:00 PM',
        location: 'North Calgary',
        status: 'confirmed',
        claimedAt: new Date().toISOString(),
      },
      {
        id: 'c2',
        listingId: 'l2',
        customerId: '1',
        customerName: 'Test Customer',
        businessId: 'u2',
        businessName: 'Green Leaf Café',
        listingTitle: 'Artisan Sandwiches',
        quantity: 3,
        pickupTime: 'Today 6:00 PM - 8:00 PM',
        location: 'Downtown Calgary',
        status: 'pending',
        claimedAt: new Date().toISOString(),
      },
    ],
  };

  try {
    const stored = localStorage.getItem('lendaplate_mock_data');
    if (stored) {
      const parsedData = JSON.parse(stored);
      // Merge with default users to ensure demo accounts always exist
      const existingUserIds = new Set(parsedData.users.map(u => u.id));
      const missingDefaultUsers = defaultData.users.filter(u => !existingUserIds.has(u.id));
      if (missingDefaultUsers.length > 0) {
        parsedData.users = [...parsedData.users, ...missingDefaultUsers];
      }
      
      // If no listings exist, populate with default listings
      if (!parsedData.listings || parsedData.listings.length === 0) {
        parsedData.listings = defaultData.listings;
      }
      
      // If no claims exist, populate with default claims
      if (!parsedData.claims || parsedData.claims.length === 0) {
        parsedData.claims = defaultData.claims;
      }
      
      return parsedData;
    }
  } catch (e) {
    console.error('Failed to load mock data from localStorage:', e);
  }
  
  return defaultData;
};

// Save mock storage to localStorage
const saveMockStorage = () => {
  try {
    localStorage.setItem('lendaplate_mock_data', JSON.stringify(mockStorage));
  } catch (e) {
    console.error('Failed to save mock data to localStorage:', e);
  }
};

// Mock data storage (simulates database with localStorage persistence)
const mockStorage = initializeMockStorage();

/**
 * Authentication APIs
 */

export async function login(username, password) {
  await delay(500);

  const user = mockStorage.users.find(
    u => u.username === username || u.email === username
  );

  if (!user) {
    throw new Error('Invalid credentials');
  }

  // Verify password
  if (user.password !== password) {
    throw new Error('Invalid credentials');
  }

  const { password: _, ...userWithoutPassword } = user;
  return {
    success: true,
    user: userWithoutPassword,
    token: 'mock_jwt_token_' + user.id,
  };
}

export async function registerUser(userData) {
  await delay(500);

  // Check if username/email already exists
  const existingUser = mockStorage.users.find(
    u => u.username === userData.username || u.email === userData.email
  );

  if (existingUser) {
    throw new Error('Username or email already exists');
  }

  const newUser = {
    id: 'u' + (mockStorage.users.length + 1),
    username: userData.username,
    email: userData.email,
    password: userData.password,
    role: userData.role || 'customer',
    displayName: userData.displayName,
    businessName: userData.businessName || null,
    location: userData.location || 'Calgary, AB',
    isActive: 1,
  };

  mockStorage.users.push(newUser);
  saveMockStorage();

  const { password: _, ...userWithoutPassword } = newUser;
  return {
    success: true,
    user: userWithoutPassword,
  };
}

/**
 * Food Listings APIs
 */

export async function getListings(filters = {}) {
  await delay(300);

  // In a real app, filter based on location, search query, etc.
  return {
    success: true,
    listings: mockStorage.listings.filter(l => l.status === 'available'),
  };
}

export async function getListingById(listingId) {
  await delay(200);

  const listing = mockStorage.listings.find(l => l.id === listingId);
  
  if (!listing) {
    throw new Error('Listing not found');
  }

  return {
    success: true,
    listing,
  };
}

export async function createListing(listingData, userId) {
  await delay(400);

  const newListing = {
    id: 'l' + (mockStorage.listings.length + 1),
    businessId: userId,
    title: listingData.title,
    description: listingData.description || '',
    foodType: listingData.foodType,
    quantity: parseInt(listingData.quantity),
    imageUrl: listingData.imageUrl || '',
    pickupTime: listingData.pickupTime,
    expiryTime: listingData.expiryTime,
    location: listingData.location,
    distance: listingData.distance || null,
    status: 'available',
    createdAt: new Date().toISOString(),
  };

  mockStorage.listings.push(newListing);
  saveMockStorage();

  return {
    success: true,
    listing: newListing,
  };
}

export async function updateListing(listingId, updates) {
  await delay(300);

  const listingIndex = mockStorage.listings.findIndex(l => l.id === listingId);
  
  if (listingIndex === -1) {
    throw new Error('Listing not found');
  }

  mockStorage.listings[listingIndex] = {
    ...mockStorage.listings[listingIndex],
    ...updates,
  };
  saveMockStorage();

  return {
    success: true,
    listing: mockStorage.listings[listingIndex],
  };
}

export async function deleteListing(listingId) {
  await delay(300);

  const listingIndex = mockStorage.listings.findIndex(l => l.id === listingId);
  
  if (listingIndex === -1) {
    throw new Error('Listing not found');
  }

  mockStorage.listings.splice(listingIndex, 1);
  saveMockStorage();

  return {
    success: true,
  };
}

export async function getBusinessListings(businessId) {
  await delay(300);

  const listings = mockStorage.listings.filter(l => l.businessId === businessId);

  return {
    success: true,
    listings,
  };
}

/**
 * Claims APIs
 */

export async function claimListing(listingId, customerId, quantity = 1) {
  await delay(400);

  const listing = mockStorage.listings.find(l => l.id === listingId);
  
  if (!listing) {
    throw new Error('Listing not found');
  }

  if (listing.status !== 'available') {
    throw new Error('Listing is no longer available');
  }

  if (listing.quantity < quantity) {
    throw new Error('Not enough quantity available');
  }

  const newClaim = {
    id: 'c' + (mockStorage.claims.length + 1),
    customerId,
    listingId,
    quantity,
    status: 'pending',
    claimDate: new Date().toISOString(),
    pickupDate: null,
  };

  mockStorage.claims.push(newClaim);

  // Update listing quantity
  listing.quantity -= quantity;
  if (listing.quantity === 0) {
    listing.status = 'claimed';
  }
  saveMockStorage();

  return {
    success: true,
    claim: newClaim,
    listing,
  };
}

export async function getClaims(customerId) {
  await delay(300);

  const userClaims = mockStorage.claims.filter(c => c.customerId === customerId);

  // Enrich claims with listing details
  const claimsWithDetails = userClaims.map(claim => {
    const listing = mockStorage.listings.find(l => l.id === claim.listingId);
    const business = mockStorage.users.find(u => u.id === listing?.businessId);
    
    return {
      ...claim,
      listing: listing || null,
      businessName: business?.businessName || business?.displayName || 'Unknown Business',
    };
  });

  return {
    success: true,
    claims: claimsWithDetails,
  };
}

export async function updateClaimStatus(claimId, status) {
  await delay(300);

  const claimIndex = mockStorage.claims.findIndex(c => c.id === claimId);
  
  if (claimIndex === -1) {
    throw new Error('Claim not found');
  }

  mockStorage.claims[claimIndex].status = status;
  
  if (status === 'picked_up') {
    mockStorage.claims[claimIndex].pickupDate = new Date().toISOString();
  }
  saveMockStorage();

  return {
    success: true,
    claim: mockStorage.claims[claimIndex],
  };
}

/**
 * Admin APIs
 */

export async function getAdminOverview() {
  await delay(400);

  const stats = {
    totalUsers: mockStorage.users.length,
    totalMeals: mockStorage.listings.reduce((sum, l) => sum + l.quantity, 0),
    totalBusinesses: mockStorage.users.filter(u => u.role === 'business').length,
    activeClaims: mockStorage.claims.filter(c => c.status === 'pending').length,
  };

  return {
    success: true,
    stats,
  };
}

export async function getAdminUsers() {
  await delay(300);

  const users = mockStorage.users.map(user => {
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  });

  return {
    success: true,
    users,
  };
}

export async function updateUserStatus(userId, isActive) {
  await delay(300);

  const userIndex = mockStorage.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  mockStorage.users[userIndex].isActive = isActive ? 1 : 0;
  saveMockStorage();

  const { password: _, ...userWithoutPassword } = mockStorage.users[userIndex];

  return {
    success: true,
    user: userWithoutPassword,
  };
}

export async function deleteUser(userId) {
  await delay(300);

  const userIndex = mockStorage.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  mockStorage.users.splice(userIndex, 1);
  saveMockStorage();

  return {
    success: true,
  };
}

/**
 * User Profile APIs
 */

export async function updateUserProfile(userId, updates) {
  await delay(300);

  const userIndex = mockStorage.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  mockStorage.users[userIndex] = {
    ...mockStorage.users[userIndex],
    ...updates,
  };
  saveMockStorage();

  const { password: _, ...userWithoutPassword } = mockStorage.users[userIndex];

  return {
    success: true,
    user: userWithoutPassword,
  };
}

export async function updatePassword(userId, oldPassword, newPassword) {
  await delay(300);

  const user = mockStorage.users.find(u => u.id === userId);
  
  if (!user) {
    throw new Error('User not found');
  }

  // In a real app, verify old password
  user.password = newPassword;
  saveMockStorage();

  return {
    success: true,
  };
}

// Export mock storage for development/debugging
if (import.meta.env.DEV) {
  window.__MOCK_STORAGE__ = mockStorage;
}
