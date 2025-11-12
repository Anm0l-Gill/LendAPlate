import { useState } from 'react';
import { useLocation } from 'wouter';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FoodListingCard } from '@/components/FoodListingCard';
import { DesktopNavigation, MobileNavigation } from '@/components/Navigation';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getListings, claimListing } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import type { FoodListingWithBusiness } from '@shared/schema';

// Import generated food images
import stirFryImg from '@assets/generated_images/Mixed_vegetable_stir_fry_7684c570.png';
import wrapImg from '@assets/generated_images/Grilled_chicken_wrap_4309f66e.png';
import mediterraneanImg from '@assets/generated_images/Mediterranean_bowl_027bc15a.png';
import saladImg from '@assets/generated_images/Caesar_salad_5f28f0bb.png';
import pizzaImg from '@assets/generated_images/Margherita_pizza_6357d83a.png';
import sushiImg from '@assets/generated_images/Sushi_platter_1cf8f3e4.png';

const foodImages = [stirFryImg, wrapImg, mediterraneanImg, saladImg, pizzaImg, sushiImg];

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');

  const { data: listingsData, isLoading, isError } = useQuery({
    queryKey: ['/api/listings'],
    queryFn: async () => {
      const result = await getListings();
      return result.listings.map((listing: any, index: number) => ({
        ...listing,
        imageUrl: listing.imageUrl || foodImages[index % foodImages.length],
        businessName: listing.businessName || `Restaurant ${index + 1}`,
        distance: listing.distance || `${(Math.random() * 3).toFixed(1)} km`,
      }));
    },
  });

  const claimMutation = useMutation({
    mutationFn: (listingId: string) => claimListing(listingId, user!.id, 1),
    onSuccess: (data) => {
      localStorage.setItem('lastClaim', JSON.stringify({
        ...data.listing,
        businessName: listingsData?.find((l: any) => l.id === data.listing.id)?.businessName || 'Unknown',
      }));
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/claims', user!.id] });
      setLocation('/claims');
    },
    onError: (error: Error) => {
      toast({
        title: "Claim failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClaim = (listingId: string) => {
    claimMutation.mutate(listingId);
  };

  const filteredListings = listingsData?.filter((listing: FoodListingWithBusiness) => {
    if (searchQuery && !listing.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !listing.businessName.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  }) || [];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <DesktopNavigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-6">Available Food Near You</h1>
          
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="search"
                placeholder="Search nearby food by name, restaurant or type"
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-full md:w-48 bg-accent text-accent-foreground" data-testid="select-location">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="downtown">Downtown</SelectItem>
                <SelectItem value="north">North Calgary</SelectItem>
                <SelectItem value="south">South Calgary</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="default" data-testid="button-search">
              <Filter className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <Skeleton className="aspect-[4/3]" />
                <CardContent className="p-4 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {isError && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground mb-4">Failed to load food listings. Please try again.</p>
              <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/listings'] })}>
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && !isError && filteredListings.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No food listings available at the moment.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !isError && filteredListings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredListings.map((listing: FoodListingWithBusiness) => (
              <FoodListingCard
                key={listing.id}
                listing={listing}
                onClaim={handleClaim}
              />
            ))}
          </div>
        )}

        <div 
          className="rounded-lg p-8 text-center text-white"
          style={{ 
            background: 'linear-gradient(to right, hsl(var(--primary)), hsl(var(--success)))',
          }}
        >
          <h2 className="text-2xl font-bold mb-2">Join the Fight Against Food Waste</h2>
          <p className="text-lg opacity-90">
            Every meal you claim helps reduce waste and feed communities
          </p>
        </div>
      </main>

      <MobileNavigation />
    </div>
  );
}
