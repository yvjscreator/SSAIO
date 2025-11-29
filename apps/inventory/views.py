from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Sum, F
from django.db.models.functions import Coalesce
from .models import Branch, Supplier, Reception, Stock, StockMovement
from .serializers import BranchSerializer, SupplierSerializer, ReceptionSerializer, StockSerializer, StockMovementSerializer
from .services import InventoryService
from apps.users.permissions import IsTenantOwnerOrEmployee
from apps.products.models import Product

class LowStockReportView(APIView):
    permission_classes = [IsTenantOwnerOrEmployee]

    def get(self, request):
        tenant = request.tenant
        branch_id = request.query_params.get('branch_id')
        
        products = Product.objects.filter(tenant=tenant, is_active=True)
        
        if branch_id:
            # If branch specific, we look at stock in that branch
            products = products.annotate(
                current_stock=Coalesce(
                    Sum('stock__quantity', filter=models.Q(stock__branch_id=branch_id)), 
                    0
                )
            )
        else:
            # Global stock
            products = products.annotate(
                current_stock=Coalesce(Sum('stock__quantity'), 0)
            )
            
        low_stock_products = products.filter(
            current_stock__lte=F('low_stock_threshold')
        ).values(
            'id', 'name', 'sku', 'current_stock', 'low_stock_threshold'
        )
        
        return Response(low_stock_products)

class StockMovementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = StockMovementSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return StockMovement.objects.filter(tenant=self.request.tenant).order_by('-created_at')
        return StockMovement.objects.none()

class BranchViewSet(viewsets.ModelViewSet):
    serializer_class = BranchSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Branch.objects.filter(tenant=self.request.tenant)
        return Branch.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.tenant)

class SupplierViewSet(viewsets.ModelViewSet):
    serializer_class = SupplierSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Supplier.objects.filter(tenant=self.request.tenant)
        return Supplier.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.tenant)

class ReceptionViewSet(viewsets.ModelViewSet):
    serializer_class = ReceptionSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Reception.objects.filter(tenant=self.request.tenant)
        return Reception.objects.none()
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Extract lines data
        lines_data = request.data.get('lines', [])
        
        # Create reception
        reception = serializer.save(
            tenant=self.request.tenant,
            created_by=self.request.user
        )
        
        # Create lines
        for line_data in lines_data:
            product_id = line_data.get('product')
            quantity = line_data.get('quantity')
            unit_cost = line_data.get('unit_cost')
            line_type = line_data.get('line_type', 'NORMAL')
            
            # Calculate total for line
            total = float(quantity) * float(unit_cost)
            
            reception.lines.create(
                product_id=product_id,
                quantity=quantity,
                unit_cost=unit_cost,
                total=total,
                line_type=line_type
            )
            
        # Update total cost of reception
        reception.total_cost = sum(line.total for line in reception.lines.all())
        reception.save()
        
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        reception = self.get_object()
        if reception.status == 'CONFIRMED':
            return Response(
                {'error': 'Recepción ya confirmada'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            InventoryService.confirm_reception(reception)
            return Response({'status': 'Recepción confirmada'})
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

class StockViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = StockSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Stock.objects.filter(branch__tenant=self.request.tenant)
        return Stock.objects.none()
