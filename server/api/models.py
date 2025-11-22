from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.
class User(AbstractUser):

    class Role(models.TextChoices):
        ADMIN = "admin", "Admin" #admin account with full perms
        BUSINESS = "business", "Business" #business/restaurant that posts food listings
        CUSTOMER = "customer", "Customer" #has access to claim food listings (holds least perms)

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CUSTOMER,
    )

    phone_number = models.CharField(
        max_length=15,
        blank=True,
        null=True,
    )

    def save(self, *args, **kwargs):
        # Automatically mark admins as staff/superuser for Django admin
        if self.role == self.Role.ADMIN:
            self.is_staff = True
            self.is_superuser = True
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.username} ({self.role})"


class FoodListing(models.Model):
    #business posts food

    business = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="listings",
        limit_choices_to={"role": User.Role.BUSINESS},
    )
    title = models.CharField(max_length=100)
    description = models.TextField()
    # LendAPlate provides free and discounted food
    price = models.DecimalField( #keeps price as a decimal field as it is not always free
        max_digits=10,
        decimal_places=2,
        default=0,
    )
    
    @property
    def is_free(self):
        return self.price == 0  #is free

    @property
    def is_discounted(self):
        return self.price > 0  #is discounted

    quantity = models.PositiveIntegerField()
    category = models.CharField(
        max_length=50,
        blank=True,
    )

    pickup_start = models.DateTimeField()
    pickup_end = models.DateTimeField()
    is_claimed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} from {self.business.username}"


class Claim(models.Model):
    #customer claims or reserves food listing

    listing = models.ForeignKey(
        FoodListing,
        on_delete=models.CASCADE,
        related_name="claims",
    )
    customer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="claims",
        limit_choices_to={"role": User.Role.CUSTOMER},
    )
    claim_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("listing", "customer")

    def __str__(self):
        return f"Claim {self.id} by {self.customer.username} on {self.listing.title}"


class Report(models.Model):
    #user reports issue with food listing (quality, expired, no-showing up, etc)

    listing = models.ForeignKey(
        FoodListing,
        on_delete=models.CASCADE,
        related_name="reports",
    )
    reported_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="reports",
    )
    reason = models.CharField(
        max_length=255,
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report {self.id} on {self.listing.title}"



class CardType(models.TextChoices):
    DEBIT = "Debit", "Debit"
    CREDIT = "Credit", "Credit"


class Card(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="cards",
    )
    card_number = models.CharField(max_length=16)
    expiration_date = models.DateField()
    card_type = models.CharField(
        max_length=10,
        choices=CardType.choices,
    )
    cvv = models.IntegerField()
    card_holder = models.CharField(max_length=50)

    def __str__(self):
        return f"Card ending in {self.card_number[-4:]} for {self.user.username}"


class Payment(models.Model):
    #payment record linked to a listing 

    listing = models.ForeignKey(
        FoodListing,
        on_delete=models.CASCADE,
        related_name="payments",
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="payments",
    )
    card = models.ForeignKey(
        Card,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payments",
    )
    status = models.BooleanField(default=True)  # True = success, False = failed
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment {self.id} by {self.user.username} for {self.listing.title}"