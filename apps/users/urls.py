from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)
from .views import TenantMembershipViewSet, TenantView, MeView
from .views_pin import VerifyPinView

router = DefaultRouter()
router.register(r'members', TenantMembershipViewSet, basename='tenant-members')

urlpatterns = [
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('tenant/', TenantView.as_view(), name='tenant-detail'),
    path('me/', MeView.as_view(), name='user-me'),
    path('verify-pin/', VerifyPinView.as_view(), name='verify-pin'),
] + router.urls
