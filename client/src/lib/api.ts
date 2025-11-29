const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
// Token
const tokenStore = {
  get access() { return localStorage.getItem('access'); },
  set access(v: string | null) { v ? localStorage.setItem('access', v) : localStorage.removeItem('access'); },
  get refresh() { return localStorage.getItem('refresh'); },
  set refresh(v: string | null) { v ? localStorage.setItem('refresh', v) : localStorage.removeItem('refresh'); },
};
function notifyAuthChanged() {
  window.dispatchEvent(new Event('authChanged'))
}
export function isLoggedIn() { return !!tokenStore.access; }
export function logout() { 
  tokenStore.access = null; 
  tokenStore.refresh = null;
  localStorage.removeItem('user_role');
  localStorage.removeItem('user_name');
  notifyAuthChanged();

}

function withAuth(headers: Record<string, string> = {}) {
  const t = tokenStore.access;
  return t ? { ...headers, Authorization: `Bearer ${t}` } : headers;
}


async function authFetch(input: string, init: RequestInit = {}) {
  // merge headers 
  const mergedHeaders: Record<string, string> = {
    ...(init.headers as Record<string, string> | undefined),
  };
  init.headers = withAuth(mergedHeaders);
  const res = await fetch(input, init);
  if (res.status === 401) {
    // error
    throw new Error('Unauthorized. Please log in again.');
  }
  return res;
}
// Type definitions matching Django serializers
export interface Business {
  user_id: number;
  user_role: string;
  first_name: string;
  last_name: string;
  email_address: string;
  username: string;
  phone_number: string;
}

export interface Listing {
  listing_id: number;
  title: string;
  description: string;
  price: string | null;
  quantity: number;
  category: string | null;
  expiration_date: string | null;
  pickup_start: string | null;
  pickup_end: string | null;
  is_claimed: boolean;
  created_at: string;
  business: Business;
}

export interface Customer {
  user_id: number;
  user_role: string;
  first_name: string;
  last_name: string;
  email_address: string;
  username: string;
  phone_number: string;
}

export interface Claim {
  claim_id: number;
  listing: Listing;
  customer: Customer;
  claim_time: string;
}

export interface AdminStats {
  total_users: number;
  total_customers: number;
  total_businesses: number;
  total_listings: number;
  total_claims: number;
  total_reports: number;
  claimed_listings: number;
}

export interface User {
  user_id: number;
  user_role: string;
  first_name: string;
  last_name: string;
  email_address: string;
  username: string;
  phone_number: string;
}

export interface Report {
  report_id: number;
  listing_id: number;
  listing_title: string;
  reported_by_id: number;
  reported_by_name: string;
  reason: string | null;
}


// API Functions
export async function register(data: {
  username: string;
  email: string;
  password: string;
  role: 'customer' | 'business';
  first_name?: string;
  last_name?: string;
  phone_number?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: data.username,
      email: data.email,          
      password: data.password,
      user_role: data.role,               
      first_name: data.first_name,
      last_name: data.last_name,
      phone_number: data.phone_number,}
    ),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {console.error('Register error response:', body);
    const message =(body && (body.detail || JSON.stringify(body))) ||'Register failed';
    throw new Error(message);
  }

  const payload = body || {};
  tokenStore.access = payload.access ?? null;
  tokenStore.refresh = payload.refresh ?? null;
  return payload;
}
export async function login(username: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (payload && (payload.error || payload.detail)) || 'Login failed';
    throw new Error(message);
  }
  tokenStore.access = payload.access ?? null;
  tokenStore.refresh = payload.refresh ?? null;
  if (payload.user) {
    localStorage.setItem('user_role', payload.user.user_role);
    localStorage.setItem(
      'user_name',
      `${payload.user.first_name} ${payload.user.last_name}`.trim()
    );
  }
  notifyAuthChanged();
  return payload;
}
export async function getMe(): Promise<Business | Customer> {
  const res = await authFetch(`${API_BASE_URL}/auth/me/`);
  if (!res.ok) throw new Error('Failed to load profile');
  return res.json();
}

/**
 * Get all food listings
 */
export async function getListings(): Promise<Listing[]> {
  const response = await fetch(`${API_BASE_URL}/listings/`);
  if (!response.ok) {
    throw new Error('Failed to fetch listings');
  }
  return response.json();
}

/**
 * Get single listing by ID
 */
export async function getListing(listingId: number): Promise<Listing> {
  const response = await fetch(`${API_BASE_URL}/listings/${listingId}/`);
  if (!response.ok) {
    throw new Error('Failed to fetch listing');
  }
  return response.json();
}

/**
 * Claim a listing
 */
export async function claimListing(listingId: number): Promise<Claim> {
  const response = await authFetch(`${API_BASE_URL}/claims/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      listing_id: listingId,
    }),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || 'Failed to claim listing');
  }
  
  return response.json();
}

/**
 * Get all claims for a specific user
 */
export async function getUserClaims(userId: number): Promise<Claim[]> {
  const response = await authFetch(`${API_BASE_URL}/users/${userId}/claims/`);
  if (!response.ok) {
    throw new Error('Failed to fetch claims');
  }
  return response.json();
}

/**
 * Get all listings for a specific business
 */
export async function getBusinessListings(businessId: number): Promise<Listing[]> {
  const response = await fetch(`${API_BASE_URL}/listings/`);
  if (!response.ok) {
    throw new Error('Failed to fetch business listings');
  }
  const allListings = await response.json();
  // Filter to only show this business's listings
  return allListings.filter((listing: Listing) => listing.business.user_id === businessId);
}

/**
 * Create a new food listing (for businesses)
 */
export async function createListing(listingData: {
  business_id: number;
  title: string;
  description: string;
  quantity: number;
  category?: string;
  pickup_start?: string;
  pickup_end?: string;
  expiration_date?: string;
  price?: number;
}): Promise<Listing> {
  const response = await authFetch(`${API_BASE_URL}/listings/create/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(listingData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create listing');
  }
  
  return response.json();
}

/**
 * Get all claims for a specific listing
 */
export async function getListingClaims(listingId: number): Promise<Claim[]> {
  const response = await authFetch(`${API_BASE_URL}/listings/${listingId}/claims/`);
  if (!response.ok) {
    throw new Error('Failed to fetch listing claims');
  }
  return response.json();
}

/**
 * Get all claims for a business's listings
 */
export async function getBusinessClaims(businessId: number): Promise<Claim[]> {
  const response = await authFetch(`${API_BASE_URL}/businesses/${businessId}/claims/`);
  if (!response.ok) {
    throw new Error('Failed to fetch business claims');
  }
  return response.json();
}

/**
 * Accept or deny a claim
 */
export async function updateClaim(claimId: number, action: 'accept' | 'deny'): Promise<{ message?: string } | Claim> {
  const response = await authFetch(`${API_BASE_URL}/claims/${claimId}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update claim');
  }
  
  return response.json();
}

/**
 * Get admin dashboard statistics
 */
export async function getAdminStats(): Promise<AdminStats> {
  const response = await authFetch(`${API_BASE_URL}/admin/stats/`);
  if (!response.ok) {
    throw new Error('Failed to fetch admin stats');
  }
  return response.json();
}

/**
 * Get all users (admin only)
 */
export async function getAdminUsers(): Promise<User[]> {
  const response = await authFetch(`${API_BASE_URL}/admin/users/`);
  if (!response.ok) {
    throw new Error('Failed to fetch users');
  }
  return response.json();
}

/**
 * Get all reports (admin only)
 */
export async function getAdminReports(): Promise<Report[]> {
  const response = await authFetch(`${API_BASE_URL}/admin/reports/`);
  if (!response.ok) {
    throw new Error('Failed to fetch reports');
  }
  return response.json();
}
/**
 * Delete a user (admin only)
 */
export async function deleteUser(userId: number): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/admin/users/${userId}/`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete user');
  }
}
/**
 * Delete a listing (admin only)
 * (you can also make a dedicated admin endpoint later if you want)
 */
export async function deleteListing(listingId: number): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/listings/${listingId}/`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete listing');
  }
}

/**
 * Resolve a report (admin only)
 * action = 'remove_listing' | 'dismiss'
 */
export async function resolveReport(
  reportId: number,
  action: 'remove_listing' | 'dismiss'
): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/admin/reports/${reportId}/resolve/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action }),
  });
  if (!response.ok) {
    throw new Error('Failed to resolve report');
  }
}
/**
 * Health check endpoint
 */
export async function healthCheck(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE_URL}/health/`);
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  return response.json();
}