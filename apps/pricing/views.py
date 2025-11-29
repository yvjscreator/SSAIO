from rest_framework import viewsets
from .models import PriceList, Tax
from .serializers import PriceListSerializer, TaxSerializer
from apps.users.permissions import IsTenantOwnerOrEmployee

class PriceListViewSet(viewsets.ModelViewSet):
    serializer_class = PriceListSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return PriceList.objects.filter(tenant=self.request.tenant)
        return PriceList.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.tenant)

class TaxViewSet(viewsets.ModelViewSet):
    serializer_class = TaxSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Tax.objects.filter(tenant=self.request.tenant)
        return Tax.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.tenant)
