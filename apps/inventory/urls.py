from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BranchViewSet, SupplierViewSet, ReceptionViewSet, StockViewSet, StockMovementViewSet, LowStockReportView

router = DefaultRouter()
router.register(r'branches', BranchViewSet, basename='branch')
router.register(r'suppliers', SupplierViewSet, basename='supplier')
router.register(r'receptions', ReceptionViewSet, basename='reception')
router.register(r'stock', StockViewSet, basename='stock')
router.register(r'movements', StockMovementViewSet, basename='movement')

urlpatterns = [
    path('', include(router.urls)),
    path('reports/low-stock/', LowStockReportView.as_view(), name='low-stock-report'),
]
