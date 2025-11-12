import { useState } from 'react';
import { Plus, List, TrendingUp, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { DesktopNavigation } from '@/components/Navigation';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getBusinessListings, createListing, updateListing } from '@/lib/api';

const listingSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  foodType: z.string().min(1, 'Food type is required'),
  quantity: z.string().min(1, 'Quantity is required'),
  expiryTime: z.string().min(1, 'Expiry time is required'),
  pickupTime: z.string().min(1, 'Pickup time is required'),
  location: z.string().min(1, 'Location is required'),
  description: z.string().optional(),
});

type ListingFormData = z.infer<typeof listingSchema>;

export default function Business() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editingListing, setEditingListing] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const form = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: '',
      foodType: '',
      quantity: '',
      expiryTime: '',
      pickupTime: '',
      location: '',
      description: '',
    },
  });

  const editForm = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: '',
      foodType: '',
      quantity: '',
      expiryTime: '',
      pickupTime: '',
      location: '',
      description: '',
    },
  });

  const { data: listingsData } = useQuery({
    queryKey: ['/api/business/listings', user?.id],
    queryFn: async () => {
      if (!user) return { listings: [] };
      return getBusinessListings(user.id);
    },
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (data: ListingFormData) => createListing(data, user!.id),
    onSuccess: () => {
      toast({
        title: "Listing created",
        description: "Your food listing has been posted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/listings', user!.id] });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create listing",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ listingId, data }: { listingId: string; data: ListingFormData }) =>
      updateListing(listingId, data),
    onSuccess: () => {
      toast({
        title: 'Listing updated',
        description: 'Your food listing has been updated successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/listings', user!.id] });
      setEditDialogOpen(false);
      setEditingListing(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to update listing',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ListingFormData) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: ListingFormData) => {
    if (editingListing) {
      updateMutation.mutate({ listingId: editingListing.id, data });
    }
  };

  const handleEditClick = (listing: any) => {
    setEditingListing(listing);
    editForm.reset({
      title: listing.title,
      foodType: listing.foodType || '',
      quantity: listing.quantity.toString(),
      expiryTime: listing.expiryTime || '',
      pickupTime: listing.pickupTime || '',
      location: listing.location || '',
      description: listing.description || '',
    });
    setEditDialogOpen(true);
  };

  const mockListings = listingsData?.listings || [];

  return (
    <div className="min-h-screen bg-background">
      <DesktopNavigation />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-lg p-6 mb-6 bg-primary text-primary-foreground">
          <h1 className="text-2xl font-bold text-white mb-1">Business Dashboard</h1>
          <p className="text-white/80">Manage your food listings</p>
        </div>

        <Tabs defaultValue="new" className="space-y-6">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-3 gap-4">
            <TabsTrigger value="new" className="flex items-center gap-2" data-testid="tab-new-listing">
              <Plus className="w-4 h-4" />
              New Listing
            </TabsTrigger>
            <TabsTrigger value="listings" className="flex items-center gap-2" data-testid="tab-my-listings">
              <List className="w-4 h-4" />
              My Listings
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2" data-testid="tab-analytics">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new">
            <Card>
              <CardHeader>
                <CardTitle>Create New Food Listing</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Food Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Mixed Vegetable Stir Fry" {...field} data-testid="input-food-title" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="foodType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Type</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Main Course" {...field} data-testid="input-food-type" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity (meals)</FormLabel>
                            <FormControl>
                              <Input type="number" min="1" placeholder="5" {...field} data-testid="input-quantity" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="expiryTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry Time</FormLabel>
                            <FormControl>
                              <Input placeholder="7 PM" {...field} data-testid="input-expiry-time" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="pickupTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Pickup Time</FormLabel>
                            <FormControl>
                              <Input placeholder="5-7 PM" {...field} data-testid="input-pickup-time" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="Restaurant address" {...field} data-testid="input-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (optional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Additional details about the food..." rows={3} {...field} data-testid="input-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="space-y-2">
                      <FormLabel>Upload Photo</FormLabel>
                      <div className="border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:bg-muted/50 transition-colors" data-testid="upload-photo-area">
                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Click to upload image</p>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                        disabled={createMutation.isPending}
                        data-testid="button-submit-listing"
                      >
                        {createMutation.isPending ? 'Creating...' : 'Submit Listing'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="listings">
            <Card>
              <CardHeader>
                <CardTitle>Your Food Listings</CardTitle>
              </CardHeader>
              <CardContent>
                {mockListings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No listings yet. Create your first listing!
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockListings.map((listing: any) => (
                        <TableRow key={listing.id} data-testid={`row-listing-${listing.id}`}>
                          <TableCell className="font-medium">{listing.title}</TableCell>
                          <TableCell>{listing.foodType}</TableCell>
                          <TableCell>{listing.quantity}</TableCell>
                          <TableCell>
                            {listing.status === 'available' ? (
                              <Badge className="bg-primary text-primary-foreground">Available</Badge>
                            ) : (
                              <Badge className="bg-success text-white">Claimed</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(listing.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleEditClick(listing)}
                              data-testid={`button-edit-${listing.id}`}
                            >
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Listings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{mockListings.length}</div>
                  <p className="text-sm text-muted-foreground mt-1">All time</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Meals Shared</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {mockListings.reduce((sum: number, l: any) => sum + (l.quantity || 0), 0)}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Total available</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Impact Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">94%</div>
                  <p className="text-sm text-muted-foreground mt-1">Waste reduced</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit Listing Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-edit-listing">
          <DialogHeader>
            <DialogTitle>Edit Food Listing</DialogTitle>
            <DialogDescription>
              Update your food listing information
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Food Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Mixed Vegetable Stir Fry" {...field} data-testid="input-edit-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="foodType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Food Type</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Vegetables, Dairy" {...field} data-testid="input-edit-foodtype" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity (meals)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="10" {...field} data-testid="input-edit-quantity" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pickup Location</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St" {...field} data-testid="input-edit-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="pickupTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pickup Time</FormLabel>
                      <FormControl>
                        <Input placeholder="Today 5:00 PM - 7:00 PM" {...field} data-testid="input-edit-pickuptime" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="expiryTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry Time</FormLabel>
                      <FormControl>
                        <Input placeholder="Tomorrow 9:00 AM" {...field} data-testid="input-edit-expirytime" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional details about the food..."
                        className="resize-none"
                        rows={3}
                        {...field}
                        data-testid="input-edit-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  className="flex-1"
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={updateMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {updateMutation.isPending ? 'Updating...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
