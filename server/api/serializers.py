from django.contrib.auth.models import User
from rest_framework import serializers
from .models import AppUser, FoodListing, Claim, Report

class RegisterSerializer(serializers.Serializer):
    username    = serializers.CharField(max_length=150)
    email       = serializers.EmailField()
    password    = serializers.CharField(write_only=True, min_length=6)
    first_name  = serializers.CharField(max_length=30)
    last_name   = serializers.CharField(max_length=30)
    user_role   = serializers.ChoiceField(choices=["customer","business"])
    phone_number = serializers.CharField(max_length=15)
    def validate_phone_number(self, value):
        #validate if exists
        if AppUser.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError("Phone number already in use.")
        return value
    def create(self, validated):
        # 1) Django auth user (for JWT)
        user = User.objects.create_user(
            username=validated["username"],
            email=validated["email"],
            password=validated["password"],
            first_name=validated["first_name"],
            last_name=validated["last_name"],
        )
        
        AppUser.objects.create(
            user_role=validated["user_role"],
            first_name=validated["first_name"],
            last_name=validated["last_name"],
            email_address=validated["email"],
            username=validated["username"],
            phone_number=validated["phone_number"],
            # not used; auth is handled by Django User
            password="***",   
        )
        return user
class AppUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppUser
        fields = ("user_id","user_role","first_name","last_name","email_address","username","phone_number")

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = AppUser
        fields = (
            "username",
            "password",
            "user_role",       
            "first_name",
            "last_name",
            "email_address",
            "phone_number",
        )
    def create(self, validated_data):
        password = validated_data.pop("password")
        user = AppUser(**validated_data)
        user.set_password(password)
        user.save()
        return user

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

    def validate(self, attrs):
        request = self.context.get("request")
        if not request or not request.user or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        try:
            listing = FoodListing.objects.get(listing_id=attrs["listing_id"])
        except FoodListing.DoesNotExist:
            raise serializers.ValidationError("Listing not found.")
        
        try:
            customer = AppUser.objects.get(user_id=request.user.username)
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
        read_only_fields = ("report_id", "reported_by")
