from django.http import JsonResponse
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import FoodListing, Claim
from .serializers import FoodListingSerializer, ClaimSerializer, ClaimCreateSerializer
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
