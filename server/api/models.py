from django.db import models
class AppUser(models.Model):
    user_id       = models.BigAutoField(primary_key=True)
    user_role     = models.CharField(max_length=20)        # ENUM in DB (admin|business|customer)
    first_name    = models.CharField(max_length=30)
    last_name     = models.CharField(max_length=30)
    email_address = models.CharField(max_length=255)
    username      = models.CharField(max_length=30, unique=True)
    phone_number  = models.CharField(max_length=15, unique=True)
    password      = models.CharField(max_length=255)

    class Meta:
        db_table = "app_user"
        managed = False

    def __str__(self):
        return f"{self.username} ({self.user_role})"


class FoodListing(models.Model):
    listing_id     = models.BigAutoField(primary_key=True)
    business       = models.ForeignKey(
        AppUser,
        db_column="business_id", to_field="user_id",
        on_delete=models.DO_NOTHING, related_name="listings",
    )
    title          = models.CharField(max_length=100)
    description    = models.TextField()
    price          = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    quantity       = models.IntegerField()
    category       = models.CharField(max_length=50, null=True, blank=True)
    expiration_date= models.DateTimeField(null=True, blank=True)
    pickup_start   = models.DateTimeField(null=True, blank=True)
    pickup_end     = models.DateTimeField(null=True, blank=True)
    is_claimed     = models.BooleanField(default=False)
    created_at     = models.DateTimeField()  # DB default CURRENT_TIMESTAMP

    class Meta:
        db_table = "food_listing"
        managed = False

    def __str__(self):
        return f"{self.title} (#{self.listing_id})"


class Claim(models.Model):
    claim_id   = models.BigAutoField(primary_key=True)
    listing    = models.ForeignKey(
        FoodListing,
        db_column="listing_id", to_field="listing_id",
        on_delete=models.DO_NOTHING, related_name="claims",
    )
    customer   = models.ForeignKey(
        AppUser,
        db_column="customer_id", to_field="user_id",
        on_delete=models.DO_NOTHING, related_name="claims",
    )
    claim_time = models.DateTimeField()  # DB default CURRENT_TIMESTAMP

    class Meta:
        db_table = "claims"
        managed = False


class Report(models.Model):
    report_id   = models.BigAutoField(primary_key=True)
    listing     = models.ForeignKey(
        FoodListing,
        db_column="listing_id", to_field="listing_id",
        on_delete=models.DO_NOTHING, related_name="reports",
    )
    reported_by = models.ForeignKey(
        AppUser,
        db_column="reported_by", to_field="user_id",
        on_delete=models.DO_NOTHING, related_name="reports",
    )
    reason      = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = "reports"
        managed = False