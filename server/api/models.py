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