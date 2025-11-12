import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, Package } from 'lucide-react';
import type { FoodListingWithBusiness } from '@shared/schema';

interface FoodListingCardProps {
  listing: FoodListingWithBusiness;
  onClaim?: (listingId: string) => void;
  showClaimButton?: boolean;
}

export function FoodListingCard({ listing, onClaim, showClaimButton = true }: FoodListingCardProps) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all shadow-md animate-slide-up" data-testid={`card-listing-${listing.id}`}>
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={listing.imageUrl || '/placeholder-food.jpg'}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-300"
        />
      </div>
      <CardContent className="p-5">
        <h3 className="font-bold text-lg mb-1.5 text-foreground" data-testid={`text-title-${listing.id}`}>
          {listing.title}
        </h3>
        <p className="text-sm font-medium text-muted-foreground mb-4" data-testid={`text-business-${listing.id}`}>
          {listing.businessName}
        </p>
        {listing.description && (
          <p className="text-sm text-foreground/80 mb-4 line-clamp-2">{listing.description}</p>
        )}
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5" data-testid={`text-quantity-${listing.id}`}>
            <Package className="w-4 h-4 text-primary" />
            <span className="font-medium">{listing.quantity} meals</span>
          </div>
          <div className="flex items-center gap-1.5" data-testid={`text-time-${listing.id}`}>
            <Clock className="w-4 h-4 text-primary" />
            <span className="font-medium">{listing.pickupTime}</span>
          </div>
          {listing.distance && (
            <div className="flex items-center gap-1.5" data-testid={`text-distance-${listing.id}`}>
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-medium">{listing.distance}</span>
            </div>
          )}
        </div>
      </CardContent>
      {showClaimButton && (
        <CardFooter className="p-5 pt-0">
          <Button
            size="default"
            className="w-full font-semibold shadow-sm bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={() => onClaim?.(listing.id)}
            data-testid={`button-claim-${listing.id}`}
          >
            Claim
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
