from django.urls import path
from .views import (
    health, 
    RegisterView, 
    LoginView, 
    MeView,
    ListingListView, 
    ListingDetailView, 
    ListingCreateView,
    ListingClaimsView,
    BusinessClaimsView,
    ClaimCreateView, 
    UserClaimsView,
    ClaimUpdateView,
    AdminStatsView,
    AdminUsersView,
    AdminReportsView
)

urlpatterns = [
    path("health/", health),
    path("listings/", ListingListView.as_view()),
    path("listings/create/", ListingCreateView.as_view()),
    path("listings/<int:listing_id>/", ListingDetailView.as_view()),
    path("listings/<int:listing_id>/claims/", ListingClaimsView.as_view()),
    path("businesses/<int:business_id>/claims/", BusinessClaimsView.as_view()),
    path("claims/", ClaimCreateView.as_view()),
    path("claims/<int:claim_id>/", ClaimUpdateView.as_view()),
    path("users/<int:user_id>/claims/", UserClaimsView.as_view()),
    path("admin/stats/", AdminStatsView.as_view()), 
    path("admin/users/", AdminUsersView.as_view()),
    path("admin/reports/", AdminReportsView.as_view()),
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", LoginView.as_view()),
    path("auth/me/", MeView.as_view()),
]
