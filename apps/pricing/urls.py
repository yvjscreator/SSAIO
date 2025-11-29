from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PriceListViewSet, TaxViewSet

router = DefaultRouter()
router.register(r'price-lists', PriceListViewSet, basename='pricelist')
router.register(r'taxes', TaxViewSet, basename='tax')

urlpatterns = [
    path('', include(router.urls)),
]
