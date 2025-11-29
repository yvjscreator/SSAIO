from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum, Count
from django.db.models.functions import TruncDate
from django.utils import timezone
from .models import Customer, Sale, PosShift
from .serializers import (
    CustomerSerializer, SaleSerializer, SaleCreateSerializer,
    CustomerDataSerializer, PosShiftSerializer
)
from .services import SaleService
from apps.users.permissions import IsTenantOwnerOrEmployee, IsPublicSaleCreate

class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Customer.objects.filter(tenant=self.request.tenant)
        return Customer.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.tenant)

class PosShiftViewSet(viewsets.ModelViewSet):
    serializer_class = PosShiftSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        queryset = PosShift.objects.none()
        if getattr(self.request, 'tenant', None):
            queryset = PosShift.objects.filter(tenant=self.request.tenant)
            
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
            
        cashier_param = self.request.query_params.get('cashier')
        if cashier_param == 'me':
            queryset = queryset.filter(cashier=self.request.user)
        elif cashier_param:
            queryset = queryset.filter(cashier_id=cashier_param)
            
        return queryset
    
    def perform_create(self, serializer):
        # Auto-assign cashier (current user)
        from apps.inventory.models import Branch
        from apps.users.models import UserBranchAssignment
        
        branch_id = self.request.data.get('branch') # Serializer expects 'branch' as PK, or we use 'branch_id' from request
        # Note: Serializer has 'branch' field. If passed in data, serializer.validated_data has it.
        # But we want to override/logic here.
        
        # Actually, if 'branch' is in validated_data, use it.
        branch = serializer.validated_data.get('branch')
        
        if not branch:
            # Check assignments
            assignments = UserBranchAssignment.objects.filter(user=self.request.user)
            if assignments.exists():
                if assignments.count() == 1:
                    branch = assignments.first().branch
                else:
                    # Multiple assignments, check default
                    default_assignment = assignments.filter(is_default=True).first()
                    if default_assignment:
                        branch = default_assignment.branch
                    else:
                        # If we are here, frontend should have forced selection.
                        # We fallback to first assignment or error? 
                        # Let's fallback to first to avoid 500, but frontend should handle this.
                        branch = assignments.first().branch

        if not branch:
            # Legacy fallback: first branch of tenant
            branch = Branch.objects.filter(tenant=self.request.tenant).first()
            
        if not branch:
            # Create a default branch if none exists
            branch = Branch.objects.create(
                tenant=self.request.tenant,
                name="Sucursal Principal",
                address="Dirección Principal"
            )
            
        serializer.save(
            tenant=self.request.tenant,
            cashier=self.request.user,
            branch=branch
        )

class PaymentMethodViewSet(viewsets.ModelViewSet):
    from .models import PaymentMethod
    from .serializers import PaymentMethodSerializer
    queryset = PaymentMethod.objects.none()
    serializer_class = PaymentMethodSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return self.queryset.model.objects.filter(tenant=self.request.tenant)
        return self.queryset.model.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.tenant)

    @action(detail=True, methods=['post'])
    def close(self, request, pk=None):
        shift = self.get_object()
        
        if shift.status == 'CLOSED':
            return Response(
                {'error': 'El turno ya está cerrado'},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        closing_cash = request.data.get('closing_cash')
        if closing_cash is None:
            return Response(
                {'error': 'Debe indicar el efectivo al cierre'},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Calculate system total from sales
        sales_total = shift.sales.filter(status='COMPLETED').aggregate(
            total=Sum('total')
        )['total'] or 0
        
        # Calculate movements
        movements_in = shift.movements.filter(type='IN').aggregate(t=Sum('amount'))['t'] or 0
        movements_out = shift.movements.filter(type='OUT').aggregate(t=Sum('amount'))['t'] or 0
        
        shift.closing_cash = closing_cash
        
        # System total = Opening + Sales + In - Out
        shift.system_total = float(shift.opening_cash) + float(sales_total) + float(movements_in) - float(movements_out)
        
        # Difference = Real (Closing) - Expected (System)
        shift.difference = float(closing_cash) - shift.system_total
        
        shift.closed_at = timezone.now()
        shift.status = 'CLOSED'
        shift.notes = request.data.get('notes', shift.notes)
        shift.save()
        
        return Response(self.get_serializer(shift).data)

    @action(detail=True, methods=['get'])
    def movements(self, request, pk=None):
        shift = self.get_object()
        movements = shift.movements.all().order_by('-created_at')
        from .serializers import CashMovementSerializer
        serializer = CashMovementSerializer(movements, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def totals(self, request, pk=None):
        shift = self.get_object()
        sales_by_method = shift.sales.filter(status='COMPLETED').values('payment_method').annotate(total=Sum('total'))
        movements_in = shift.movements.filter(type='IN').aggregate(t=Sum('amount'))['t'] or 0
        movements_out = shift.movements.filter(type='OUT').aggregate(t=Sum('amount'))['t'] or 0
        
        return Response({
            'branch_name': shift.branch.name,
            'cashier_name': shift.cashier.email,
            'opened_at': shift.opened_at,
            'sales_by_method': sales_by_method,
            'movements_in': movements_in,
            'movements_out': movements_out,
            'opening_cash': shift.opening_cash,
            'expected_cash': float(shift.opening_cash) + float(movements_in) - float(movements_out) + float(sum(s['total'] for s in sales_by_method if s['payment_method'] == 'CASH'))
        })

    @action(detail=True, methods=['post'])
    def add_movement(self, request, pk=None):
        shift = self.get_object()
        
        if shift.status == 'CLOSED':
            return Response(
                {'error': 'El turno está cerrado'},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        from .serializers import CashMovementSerializer
        serializer = CashMovementSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        serializer.save(
            tenant=request.tenant,
            pos_shift=shift,
            created_by=request.user
        )
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class SaleViewSet(viewsets.ModelViewSet):
    serializer_class = SaleSerializer
    permission_classes = [IsPublicSaleCreate]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Sale.objects.filter(tenant=self.request.tenant)
        return Sale.objects.none()
    
    def create(self, request, *args, **kwargs):
        serializer = SaleCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            sale = SaleService.create_sale(
                tenant=request.tenant,
                user=request.user if request.user.is_authenticated else None,
                data=serializer.validated_data
            )
            return Response(
                SaleSerializer(sale).data,
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['post'])
    def void(self, request, pk=None):
        sale = self.get_object()
        
        if sale.status == 'CANCELLED':
            return Response(
                {'error': 'La venta ya está anulada'},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Restore Stock
        from apps.inventory.models import Stock
        for line in sale.lines.all():
            stock, _ = Stock.objects.get_or_create(
                branch=sale.branch,
                product=line.product
            )
            stock.quantity += line.quantity
            stock.save()
            
        sale.status = 'CANCELLED'
        sale.notes += f"\n[Anulada por {request.user} el {timezone.now()}]"
        sale.save()
        
        return Response(self.get_serializer(sale).data)

class SalesReportView(APIView):
    permission_classes = [IsTenantOwnerOrEmployee]

    def get(self, request):
        tenant = request.tenant
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        queryset = Sale.objects.filter(tenant=tenant, status='COMPLETED')

        if start_date:
            queryset = queryset.filter(date__date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__date__lte=end_date)

        # Key Metrics
        metrics = queryset.aggregate(
            total_revenue=Sum('total'),
            total_orders=Count('id')
        )
        
        total_revenue = metrics['total_revenue'] or 0
        total_orders = metrics['total_orders'] or 0
        average_ticket = total_revenue / total_orders if total_orders > 0 else 0

        # Daily Sales for Chart
        daily_sales = queryset.annotate(
            day=TruncDate('date')
        ).values('day').annotate(
            total=Sum('total'),
            count=Count('id')
        ).order_by('day')

        return Response({
            'metrics': {
                'total_revenue': total_revenue,
                'total_orders': total_orders,
                'average_ticket': average_ticket
            },
            'daily_sales': daily_sales
        })
