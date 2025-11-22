from django.urls import path
from .views import health, ListingListView, ListingDetailView, ClaimCreateView, UserClaimsView

urlpatterns = [
    path("health/", health),
    path("listings/", ListingListView.as_view()),
    path("listings/<int:listing_id>/", ListingDetailView.as_view()),
    path("claims/", ClaimCreateView.as_view()),                 
    path("users/<int:user_id>/claims/", UserClaimsView.as_view())
]
