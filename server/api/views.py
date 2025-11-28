from django.http import JsonResponse
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import FoodListing, Claim, AppUser, Report
from .serializers import FoodListingSerializer, ClaimSerializer, ClaimCreateSerializer, AppUserSerializer, ReportSerializer
from django.utils import timezone

def health(request):
    return JsonResponse({"status": "ok"})

class ListingListView(generics.ListAPIView):
    queryset = FoodListing.objects.order_by("-created_at")
    serializer_class = FoodListingSerializer

class ListingDetailView(generics.RetrieveAPIView):
    queryset = FoodListing.objects.all()
    serializer_class = FoodListingSerializer
    lookup_field = "listing_id"

# Create a new food listing (for businesses)
class ListingCreateView(APIView):
    def post(self, request):
        business_id = request.data.get('business_id')
        
        if not business_id:
            return Response({'error': 'business_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            business = AppUser.objects.get(user_id=business_id, user_role='business')
        except AppUser.DoesNotExist:
            return Response({'error': 'Business not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Create listing
        listing = FoodListing.objects.create(
            business=business,
            title=request.data.get('title'),
            description=request.data.get('description', ''),
            quantity=request.data.get('quantity'),
            category=request.data.get('category'),
            pickup_start=request.data.get('pickup_start'),
            pickup_end=request.data.get('pickup_end'),
            expiration_date=request.data.get('expiration_date'),
            price=request.data.get('price', 0.00),
            created_at=timezone.now()
        )
        
        return Response(FoodListingSerializer(listing).data, status=status.HTTP_201_CREATED)

# Get claims for a specific listing (with business ownership verification)
class ListingClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    
    def get_queryset(self):
        listing_id = self.kwargs['listing_id']
        
        # Verify the listing exists
        try:
            listing = FoodListing.objects.get(listing_id=listing_id)
        except FoodListing.DoesNotExist:
            return Claim.objects.none()  # Return empty queryset
        
        # TODO: verify: if listing.business.user_id != request.user.id:
        
        return Claim.objects.filter(listing_id=listing_id).order_by('-claim_time')

# Get all claims for a business's listings
class BusinessClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    
    def get_queryset(self):
        business_id = self.kwargs['business_id']
        
        # Get all listing IDs for this business
        business_listing_ids = FoodListing.objects.filter(
            business_id=business_id
        ).values_list('listing_id', flat=True)
        
        # Get all claims for those listings
        return Claim.objects.filter(
            listing_id__in=business_listing_ids
        ).order_by('-claim_time')

class ClaimCreateView(APIView):
    def post(self, request):
        s = ClaimCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        listing = s.validated_data["listing"]
        customer = s.validated_data["customer"]

        # create claim 
        claim = Claim.objects.create(
            listing=listing, 
            customer=customer,
            claim_time=timezone.now()  
        )

        # mark listing claimed (simple demo)
        FoodListing.objects.filter(pk=listing.pk).update(is_claimed=True)

        return Response(ClaimSerializer(claim).data, status=status.HTTP_201_CREATED)

class UserClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    def get_queryset(self):
        return Claim.objects.filter(customer_id=self.kwargs["user_id"]).order_by("-claim_time")

# Accept or deny a claim
class ClaimUpdateView(APIView):

    def patch(self, request, claim_id):
        action = request.data.get('action')  
        
        if action not in ['accept', 'deny']:
            return Response({'error': 'Action must be "accept" or "deny"'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            claim = Claim.objects.get(claim_id=claim_id)
        except Claim.DoesNotExist:
            return Response({'error': 'Claim not found'}, status=status.HTTP_404_NOT_FOUND)
        
        listing = claim.listing
        
        if action == 'accept':
            # Mark listing as claimed (keep it claimed)
            FoodListing.objects.filter(pk=listing.pk).update(is_claimed=True)
        elif action == 'deny':
            # Remove the claim and mark listing as available again
            FoodListing.objects.filter(pk=listing.pk).update(is_claimed=False)
            claim.delete()  # Delete the claim record
            return Response({'message': 'Claim denied and removed'}, status=status.HTTP_200_OK)
        
        return Response(ClaimSerializer(claim).data, status=status.HTTP_200_OK)

# Get admin dashboard statistics
class AdminStatsView(APIView):
    def get(self, request):
        
        # TODO: Add admin authentication check
        
        total_users = AppUser.objects.count()
        total_customers = AppUser.objects.filter(user_role='customer').count()
        total_businesses = AppUser.objects.filter(user_role='business').count()
        total_listings = FoodListing.objects.count()
        total_claims = Claim.objects.count()
        total_reports = Report.objects.count()
        claimed_listings = FoodListing.objects.filter(is_claimed=True).count()
        
        return Response({
            'total_users': total_users,
            'total_customers': total_customers,
            'total_businesses': total_businesses,
            'total_listings': total_listings,
            'total_claims': total_claims,
            'total_reports': total_reports,
            'claimed_listings': claimed_listings,
        })

# Get all users for admin
class AdminUsersView(generics.ListAPIView):
    
    # TODO: Add admin authentication check
    
    serializer_class = AppUserSerializer
    queryset = AppUser.objects.all().order_by('-user_id')

# Get all reports
class AdminReportsView(APIView):

    # TODO: Add admin authentication check
    
    def get(self, request):
        reports = Report.objects.select_related('listing', 'reported_by').all().order_by('-report_id')
        
        data = []
        for report in reports:
            data.append({
                'report_id': report.report_id,
                'listing_id': report.listing.listing_id,
                'listing_title': report.listing.title,
                'reported_by_id': report.reported_by.user_id,
                'reported_by_name': f"{report.reported_by.first_name} {report.reported_by.last_name}",
                'reason': report.reason,
            })
        
        return Response(data)