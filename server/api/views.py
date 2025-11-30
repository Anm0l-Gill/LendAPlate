from django.http import JsonResponse
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import FoodListing, Claim, AppUser, Report
from .serializers import FoodListingSerializer, ClaimSerializer, ClaimCreateSerializer, AppUserSerializer, ReportSerializer
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, AppUserSerializer, FoodListingSerializer, ClaimSerializer, ClaimCreateSerializer
from django.contrib.auth import authenticate, get_user_model
from rest_framework.exceptions import PermissionDenied

User = get_user_model()

def health(request):
    return JsonResponse({"status": "ok"})

def get_profile_for_request_user(request):
    try:
        return AppUser.objects.get(username=request.user.username)
    except AppUser.DoesNotExist:
        raise PermissionDenied("Profile not found for this user")

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        s = RegisterSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        # creates User 
        user = s.save()  
        refresh = RefreshToken.for_user(user)
        # return a profile the frontend can store
        try:
            profile = AppUser.objects.get(username=user.username)
            profile_data = AppUserSerializer(profile).data
        except AppUser.DoesNotExist:
            profile_data = None

        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": profile_data,
            },
            status=status.HTTP_201_CREATED,
        )

class MyBusinessListingsView(generics.ListAPIView):
    serializer_class = FoodListingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Get the profile tied to the logged-in Django user
        business = get_profile_for_request_user(self.request)

        if business.user_role != "business":
            raise PermissionDenied("Only business accounts can view their own listings.")

        # Only listings that belong to THIS business
        return FoodListing.objects.filter(
            business=business
        ).order_by("-created_at")

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        if not username or not password:
            return Response({"error": "Invalid credentials"}, status=401)
        profile = None
        user = authenticate(request, username=username, password=password)
        
        if user is not None:
            try:
                profile = AppUser.objects.get(username=user.username)
            except AppUser.DoesNotExist:
                 profile = None
            refresh = RefreshToken.for_user(user)
            profile_data = AppUserSerializer(profile).data if profile else None
            return Response(
                {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                    "user": profile_data,
                }
            )
        try:
            profile = AppUser.objects.get(username=username)
        except AppUser.DoesNotExist:
            return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)
        if profile.password != password:
            return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)
        user, created = User.objects.get_or_create(
            username=profile.username,
            defaults={
                "email": profile.email_address,
                "first_name": profile.first_name,
                "last_name": profile.last_name,
            },
        )
        user.set_password(password)
        user.save()

        refresh = RefreshToken.for_user(user)
        profile_data = AppUserSerializer(profile).data
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": profile_data,
            }
        )
        
class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = get_profile_for_request_user(request)
        return Response(AppUserSerializer(profile).data)
        
class ListingListView(generics.ListAPIView):
    queryset = FoodListing.objects.order_by("-created_at")
    serializer_class = FoodListingSerializer
    lookup_field = "listing_id"
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class ListingDetailView(generics.RetrieveAPIView):
    queryset = FoodListing.objects.all()
    serializer_class = FoodListingSerializer
    lookup_field = "listing_id"
    permission_classes = [permissions.AllowAny]
    
    def delete(self, request, listing_id):
        # Admin-only delete endpoint for a listing
        require_admin(request)

        try:
            listing = FoodListing.objects.get(listing_id=listing_id)
        except FoodListing.DoesNotExist:
            return Response(
                {"error": "Listing not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # 1. Delete all reports for this listing
        Report.objects.filter(listing=listing).delete()
        
        # 2. Delete all claims for this listing
        Claim.objects.filter(listing=listing).delete()
        
        # 3. Now we can safely delete the listing
        listing.delete()
        
        return Response(
            {"message": "Listing deleted successfully"},
            status=status.HTTP_204_NO_CONTENT
        )

# Create a new food listing (for businesses)
class ListingCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):

        try:
            business = get_profile_for_request_user(request)
        except PermissionDenied:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        if business.user_role != "business":
            return Response({"error": "Only business accounts can create listings"}, status=403)
        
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
        
        return Response(FoodListingSerializer(listing).data, status=201)

# Get claims for a specific listing (with business ownership verification)
class ListingClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        business = get_profile_for_request_user(self.request)
        if business.user_role != "business":
            raise PermissionDenied("Only business accounts can view claims.")

        listing_id = self.kwargs['listing_id']
        # Verify the listing exists
        try:
            listing = FoodListing.objects.select_related('business').get(listing_id=listing_id)
        except FoodListing.DoesNotExist:
            return Claim.objects.none()
        
        # if listing.business.user_id != request.user.id:
        if listing.business.user_id != business.user_id:
            raise PermissionDenied("You are not allowed to view claims for this listing.")
        
        return Claim.objects.filter(listing_id=listing_id).order_by('-claim_time')

# Get all claims for a business's listings
class BusinessClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        business = get_profile_for_request_user(self.request)
        if business.user_role != "business":
            raise PermissionDenied("Only business accounts can view their claims.")
        # Get all listing IDs for this business
        business_listing_ids = FoodListing.objects.filter(
            business=business
        ).values_list('listing_id', flat=True)
        
        # Get all claims for those listings
        return Claim.objects.filter(
            listing_id__in=business_listing_ids
        ).order_by('-claim_time')

class ClaimCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        listing_id = request.data.get("listing_id")
        if not listing_id:
            return Response(
                {"detail": "listing_id is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # find listing
        try:
            listing = FoodListing.objects.get(listing_id=listing_id)
        except FoodListing.DoesNotExist:
            return Response(
                {"detail": "Listing not found"},
                status=status.HTTP_404_NOT_FOUND,
            )
         # current logged-in user is the customer
        try:
            customer = get_profile_for_request_user(request)
        except PermissionDenied:
            return Response(
                {"detail": "Customer profile not found"},
                status=status.HTTP_404_NOT_FOUND,
            )
        if customer.user_role != "customer":
            return Response(
                {"detail": "Only customers can claim listings."},
                status=status.HTTP_403_FORBIDDEN,
            )
        # create claim 
        claim = Claim.objects.create(
            listing=listing, 
            customer=customer,
            claim_time=timezone.now()  
        )

        # mark listing claimed
        FoodListing.objects.filter(pk=listing.pk).update(is_claimed=True)

        return Response(ClaimSerializer(claim).data, status=201)

class UserClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        customer = get_profile_for_request_user(self.request)
        return Claim.objects.filter(customer=customer).order_by("-claim_time")

# Accept or deny a claim
class ClaimUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def patch(self, request, claim_id):
        action = request.data.get('action')  
        
        if action not in ['accept', 'deny']:
            return Response({'error': 'Action must be "accept" or "deny"'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            claim = Claim.objects.get(claim_id=claim_id)
        except Claim.DoesNotExist:
            return Response({'error': 'Claim not found'}, status=status.HTTP_404_NOT_FOUND)
        actor = get_profile_for_request_user(request)
        listing = claim.listing
        if actor.user_role != "business" or claim.listing.business_id != actor.user_id:
            raise PermissionDenied("Only the business that owns this listing can update its claims.")

        listing = claim.listing
        if action == 'accept':
            # Mark listing as claimed (keep it claimed)
            FoodListing.objects.filter(pk=listing.pk).update(is_claimed=True)
            return Response(ClaimSerializer(claim).data)
        elif action == 'deny':
            # Remove the claim and mark listing as available again
            FoodListing.objects.filter(pk=listing.pk).update(is_claimed=False)
            claim.delete()  # Delete the claim record
            return Response({'message': 'Claim denied and removed'}, status=status.HTTP_200_OK)
        
        return Response(ClaimSerializer(claim).data, status=status.HTTP_200_OK)


class ReportCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        listing_id = request.data.get("listing_id")
        reason = (request.data.get("reason") or "").strip()

        if not listing_id:
            return Response(
                {"error": "listing_id is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # find listing
        try:
            listing = FoodListing.objects.get(listing_id=listing_id)
        except FoodListing.DoesNotExist:
            return Response(
                {"error": "Listing not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        # current logged-in user (AppUser)
        try:
            reporter = get_profile_for_request_user(request)
        except PermissionDenied:
            return Response(
                {"error": "Reporter profile not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        # create the report row in DB
        report = Report.objects.create(
            listing=listing,
            reported_by=reporter,
            reason=reason or None,
        )

        return Response(ReportSerializer(report).data, status=status.HTTP_201_CREATED)


# Get admin dashboard statistics
class AdminStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request):
        require_admin(request)
        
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

def require_admin(request):
    profile = get_profile_for_request_user(request)
    if profile.user_role != "admin":
        raise PermissionDenied("Not authorized")

    return profile

# Get all users for admin
class AdminUsersView(generics.ListAPIView):
    
    # admin authentication check
    
    serializer_class = AppUserSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        require_admin(self.request)
        return AppUser.objects.all().order_by('-user_id')

class AdminUserDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, user_id):
        #Admin-only: delete an AppUser (and their profile).
        require_admin(request)

        try:
            user = AppUser.objects.get(user_id=user_id)
        except AppUser.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# Get all reports
class AdminReportsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    # admin authentication check
    
    def get(self, request):
        require_admin(request)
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

class AdminReportResolveView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, report_id):
        # Admin-only: resolve a report.
        require_admin(request)

        action = request.data.get("action")
        if action not in ["remove_listing", "dismiss"]:
            return Response(
                {"error": 'Action must be "remove_listing" or "dismiss"'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            report = Report.objects.select_related("listing").get(report_id=report_id)
        except Report.DoesNotExist:
            return Response({"error": "Report not found"}, status=status.HTTP_404_NOT_FOUND)

        listing = report.listing

        if action == "remove_listing":
            # 1. Delete all reports for this listing (including the current one)
            Report.objects.filter(listing=listing).delete()
            
            # 2. Delete all claims for this listing
            Claim.objects.filter(listing=listing).delete()
            
            # 3. Now we can delete the listing
            listing.delete()
            
            return Response(
                {"message": "Listing removed and report resolved"},
                status=status.HTTP_200_OK
            )

        # action == "dismiss"
        report.delete()
        return Response(
            {"message": "Report dismissed"},
            status=status.HTTP_200_OK
        )
