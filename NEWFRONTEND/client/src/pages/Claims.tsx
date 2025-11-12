import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { DesktopNavigation, MobileNavigation } from '@/components/Navigation';
import { useAuth } from '@/context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { getClaims } from '@/lib/api';

export default function Claims() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [lastClaim, setLastClaim] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const claim = localStorage.getItem('lastClaim');
    if (claim) {
      setLastClaim(JSON.parse(claim));
      setShowSuccess(true);
      localStorage.removeItem('lastClaim');
    }
  }, []);

  const { data: claimsData, isLoading } = useQuery({
    queryKey: ['/api/claims', user?.id],
    queryFn: async () => {
      if (!user) return { claims: [] };
      const result = await getClaims(user.id);
      return result;
    },
    enabled: !!user,
  });

  const getStatusBadge = (status: string) => {
    if (status === 'picked_up') {
      return (
        <Badge className="bg-success text-white">
          Picked Up
        </Badge>
      );
    }
    if (status === 'confirmed') {
      return (
        <Badge className="bg-primary text-primary-foreground">
          confirmed
        </Badge>
      );
    }
    return <Badge variant="outline">{status}</Badge>; 
  };

  if (showSuccess && lastClaim) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <DesktopNavigation />
        
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <button
            onClick={() => setLocation('/')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
            data-testid="link-back-to-listings"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Listings
          </button>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 bg-success">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2" data-testid="text-success">Claim Successful!</h1>
            <p className="text-lg text-muted-foreground" data-testid="text-claim-details">
              You claimed 1 meal from {lastClaim.businessName}
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => setShowSuccess(false)}
              data-testid="button-view-pickup-details"
            >
              View Pickup Details
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setLocation('/')}
              data-testid="button-return-to-listings"
            >
              Return to Listings
            </Button>
          </div>

          {!isLoading && claimsData && claimsData.claims.length > 0 && (
            <div className="border-t border-border pt-8">
              <h2 className="text-xl font-semibold mb-4">Your Past Claims</h2>
              <div className="space-y-4">
                {claimsData.claims.map((claim: any) => (
                  <Card key={claim.id} data-testid={`card-claim-${claim.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{claim.listing?.title || 'Food Item'}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{claim.businessName}</p>
                          <p className="text-sm text-muted-foreground">
                            Claimed on {new Date(claim.claimDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric' 
                            })}
                          </p>
                        </div>
                        <div>{getStatusBadge(claim.status)}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </main>

        <MobileNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <DesktopNavigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Your Claims</h1>

        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && (!claimsData || claimsData.claims.length === 0) && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground mb-4">You haven't claimed any meals yet.</p>
              <Button onClick={() => setLocation('/')} data-testid="button-browse-food">
                Browse Available Food
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && claimsData && claimsData.claims.length > 0 && (
          <div className="space-y-4">
            {claimsData.claims.map((claim: any) => (
              <Card key={claim.id} data-testid={`card-claim-${claim.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{claim.listing?.title || 'Food Item'}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{claim.businessName}</p>
                      <p className="text-sm text-muted-foreground">
                        Claimed on {new Date(claim.claimDate).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </p>
                    </div>
                    <div>{getStatusBadge(claim.status)}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <MobileNavigation />
    </div>
  );
}
