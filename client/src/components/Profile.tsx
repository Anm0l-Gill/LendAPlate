// client/src/components/Profile.tsx

import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { getMe, getUserClaims, submitReport, type Claim as ApiClaim } from '@/lib/api'

type ClaimStatus = 'upcoming' | 'completed' | 'cancelled'
type ClaimCard = {
  id: number
  listingId: number | null 
  title: string
  businessName: string
  claimedAt: string
  status: ClaimStatus 
}

type UserProfile = {
  displayName: string
  email: string
  role: 'customer' | 'business' | 'admin'
  joinDate: string
  totalClaims: number
}

export default function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [claims, setClaims] = useState<ClaimCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [newReport, setNewReport] = useState('')
  const [selectedListingId, setSelectedListingId] = useState<number | ''>('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)

  useEffect(() => {
    let mounted = true

    const loadProfile = async () => {
      try {
        setLoading(true)
        setError(null)
        const me = await getMe() // Business | Customer from api.ts
          
        if (!mounted) return

        const name = `${me.first_name} ${me.last_name}`.trim() || me.username
        const email = me.email_address
        const role = (me.user_role || 'customer') as 'customer' | 'business' | 'admin'
        const claimsFromApi: ApiClaim[] = await getUserClaims(me.user_id)

        const mappedClaims: ClaimCard[] = claimsFromApi.map((c) => {
          const listing = c.listing
          const businessName = listing?.business
            ? `${listing.business.first_name} ${listing.business.last_name}`.trim()
            : 'Unknown business'
          let status: ClaimStatus = 'completed'
          if (listing?.expiration_date) {
            const exp = new Date(listing.expiration_date)
            status = exp.getTime() > Date.now() ? 'upcoming' : 'completed'
          }
          return {
            id: c.claim_id,
            listingId: listing?.listing_id ?? null,
            title: listing?.title ?? 'Listing',
            businessName,
            claimedAt: new Date(c.claim_time).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }),
            status,
          }
        })
        let joinLabel = 'LendAPlate member'
        if (mappedClaims.length > 0) {
          const earliest = mappedClaims
            .map((cl) => new Date(cl.claimedAt).getTime())
            .sort((a, b) => a - b)[0]
          if (!isNaN(earliest)) {
            joinLabel =
              'Active since ' +
              new Date(earliest).toLocaleDateString('en-US', {
                month: 'short',
                year: 'numeric',
              })
          }
        }

        setUser({
          displayName: name,
          email,
          role,
          joinDate: joinLabel,
          totalClaims: mappedClaims.length,
        })

        setClaims(mappedClaims)
      } catch (err: any) {
        console.error('Failed to load profile:', err)
        setError(err?.message || 'Failed to load profile')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadProfile()
    return () => {
      mounted = false
    }
  }, [])

  const handleSubmitReport = async (e: FormEvent) => {
    e.preventDefault()
    if (!newReport.trim()) {
      alert('Please describe your issue or feedback before submitting.')
      return
    }
    if (claims.length === 0) {
      alert('You have no claimed listings to report yet.')
      return
    }
    if (selectedListingId === '') {
      alert('Please select which listing this report is about.')
      return
    }

    const targetListingId = selectedListingId as number
    if (!targetListingId) {
      alert('Could not find a listing to attach this report to.')
      return
    }
    
    try {
      setIsSubmittingReport(true)
      await submitReport({
        reason: newReport.trim(),
        listing_id: targetListingId,
      })
      alert('Report submitted successfully!')
      setNewReport('')
      setSelectedListingId('')
    } catch (err: any) {
      console.error('Failed to submit report', err)
      alert(err?.message || 'Failed to submit report')
    } finally {
      setIsSubmittingReport(false)
    }
  }
    
  const getStatusStyles = (status: ClaimStatus) => {
    if (status === 'upcoming') return 'bg-amber-100 text-amber-700 border-amber-200'
    if (status === 'completed') return 'bg-green-100 text-green-700 border-green-200'
    return 'bg-slate-100 text-slate-700 border-slate-200'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <p className="text-center text-green-700 font-semibold">
            Loading profile...
          </p>
        </div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <p className="text-center text-red-600 font-semibold">
            {error || 'Failed to load profile'}
          </p>
        </div>
      </div>
    )
  }

  // Get the selected claim for display
  const selectedClaim = claims.find(c => c.listingId === selectedListingId)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
          Profile
        </h1>

        <div className="space-y-6">
          {/* Overview / basic info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Profile Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-foreground">Name</p>
                <p className="text-sm text-muted-foreground">{user.displayName}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Email</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">Role</p>
                  <div className="flex items-center mt-1">
                    <span
                      className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold border-2 ${
                        user.role === 'admin'
                          ? 'bg-red-100 text-red-700 border-red-200'
                          : user.role === 'business'
                          ? 'bg-blue-100 text-blue-700 border-blue-200'
                          : 'bg-green-100 text-green-700 border-green-200'
                      }`}
                    >
                      {user.role}
                    </span>
                    <span className="ml-3 text-sm text-muted-foreground">
                      {user.role === 'customer' && 'Browse and claim surplus food'}
                      {user.role === 'business' && 'Post and manage food listings'}
                      {user.role === 'admin' && 'Manage platform and users'}
                    </span>
                  </div>
                </div>
                <div className="px-4 py-2 rounded-xl bg-green-50 border-2 border-green-100 text-center">
                  <p className="text-xs text-muted-foreground">Total Claims</p>
                  <p className="text-lg font-semibold text-green-700">
                    {user.totalClaims}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">{user.joinDate}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Claims / activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">My Claims</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {claims.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  You haven&apos;t claimed any food yet. Once you make a claim, it will show up here.
                </p>
              ) : (
                claims.map((claim) => (
                  <div
                    key={claim.id}
                    className="flex items-start justify-between p-4 bg-green-50/50 rounded-xl border-2 border-green-100"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {claim.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {claim.businessName} · {claim.claimedAt}
                      </p>
                    </div>
                    <span
                      className={
                        'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ' +
                        getStatusStyles(claim.status)
                      }
                    >
                      {claim.status === 'upcoming' && 'Upcoming'}
                      {claim.status === 'completed' && 'Completed'}
                      {claim.status === 'cancelled' && 'Cancelled'}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Reports */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Reports & Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReport} className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Report an issue with a listing, a pickup, or share feedback about LendAPlate.
                </p>

                {/* Custom styled select dropdown */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-foreground">
                    Which listing is this about?
                  </label>
                  
                  {claims.length === 0 ? (
                    <div className="h-12 rounded-xl border-2 border-green-100 bg-gray-50 px-4 flex items-center text-sm text-muted-foreground">
                      No claimed listings available
                    </div>
                  ) : (
                    <div className="relative">
                      <select
                        value={selectedListingId === '' ? '' : String(selectedListingId)}
                        onChange={(e) => {
                          const v = e.target.value
                          setSelectedListingId(v === '' ? '' : Number(v))
                        }}
                        className="w-full h-12 rounded-xl border-2 border-green-100 px-4 pr-10 text-sm bg-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none appearance-none cursor-pointer transition-all hover:border-green-300"
                        disabled={claims.length === 0}
                      >
                        <option value="">Select a listing you claimed</option>
                        {claims
                          .filter((c) => c.listingId !== null)
                          .map((c) => (
                            <option key={c.id} value={c.listingId ?? undefined}>
                              {c.title} — {c.businessName}
                            </option>
                          ))}
                      </select>
                      
                      {/* Custom dropdown arrow */}
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg 
                          className="h-5 w-5 text-green-600" 
                          xmlns="http://www.w3.org/2000/svg" 
                          viewBox="0 0 20 20" 
                          fill="currentColor"
                        >
                          <path 
                            fillRule="evenodd" 
                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" 
                            clipRule="evenodd" 
                          />
                        </svg>
                      </div>
                    </div>
                  )}

                  {/* Show selected listing info */}
                  {selectedClaim && (
                    <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-muted-foreground">Selected:</p>
                      <p className="text-sm font-medium text-foreground">{selectedClaim.title}</p>
                      <p className="text-xs text-muted-foreground">
                        From {selectedClaim.businessName} · Claimed {selectedClaim.claimedAt}
                      </p>
                    </div>
                  )}
                </div>

                {/* Textarea */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-foreground">
                    Describe your issue or feedback
                  </label>
                  <textarea
                    value={newReport}
                    onChange={(e) => setNewReport(e.target.value)}
                    className="w-full min-h-[120px] rounded-xl border-2 border-green-100 p-4 text-sm outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 resize-y bg-white transition-all"
                    placeholder="Describe what happened, where, and when..."
                  />
                </div>

                {/* Submit button */}
                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={isSubmittingReport || claims.length === 0}
                    className="h-11 px-8 rounded-xl bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                  >
                    {isSubmittingReport ? 'Submitting...' : 'Submit Report'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}