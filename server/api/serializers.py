from rest_framework import serializers
from .models import AppUser, FoodListing, Claim, Report

class AppUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppUser
        fields = ("user_id","user_role","first_name","last_name","email_address","username","phone_number")

class FoodListingSerializer(serializers.ModelSerializer):
    business = AppUserSerializer(read_only=True)
    class Meta:
        model = FoodListing
        fields = ("listing_id","title","description","price","quantity","category",
                  "expiration_date","pickup_start","pickup_end","is_claimed","created_at","business")

class ClaimSerializer(serializers.ModelSerializer):
    listing = FoodListingSerializer(read_only=True)
    customer = AppUserSerializer(read_only=True)
    class Meta:
        model = Claim
        fields = ("claim_id","listing","customer","claim_time")

class ClaimCreateSerializer(serializers.Serializer):
    listing_id = serializers.IntegerField()
    customer_id = serializers.IntegerField()

    def validate(self, attrs):
        from .models import FoodListing, AppUser
        try:
            listing = FoodListing.objects.get(listing_id=attrs["listing_id"])
        except FoodListing.DoesNotExist:
            raise serializers.ValidationError("Listing not found.")
        try:
            customer = AppUser.objects.get(user_id=attrs["customer_id"])
        except AppUser.DoesNotExist:
            raise serializers.ValidationError("Customer not found.")
        if customer.user_role != "customer":
            raise serializers.ValidationError("Only customers can create claims.")
        if listing.is_claimed:
            raise serializers.ValidationError("Listing is already claimed.")
        attrs["listing"] = listing
        attrs["customer"] = customer
        return attrs

class ReportSerializer(serializers.ModelSerializer):
    listing = FoodListingSerializer(read_only=True)
    reported_by = AppUserSerializer(read_only=True)
    
    class Meta:
        model = Report
        fields = ('report_id', 'listing', 'reported_by', 'reason')
