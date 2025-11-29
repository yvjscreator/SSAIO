from rest_framework import viewsets, permissions, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils.text import slugify
from .models import Product, Category, ProductImage
from .serializers import ProductSerializer, CategorySerializer, ProductImageSerializer
from apps.users.permissions import IsTenantOwnerOrEmployee

class IsTenantOwnerOrEmployeeOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return IsTenantOwnerOrEmployee().has_permission(request, view)

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsTenantOwnerOrEmployeeOrReadOnly]
    lookup_field = 'id'
    
    def get_queryset(self):
        tenant = getattr(self.request, 'tenant', None)
        print(f"DEBUG: ProductViewSet - Tenant: {tenant}")
        if tenant:
            qs = Product.objects.filter(tenant=tenant)
            print(f"DEBUG: QuerySet count: {qs.count()}")
            return qs
        return Product.objects.none()
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['price_list_id'] = self.request.query_params.get('price_list_id')
        return context
    
    def perform_create(self, serializer):
        # Auto-generate slug from name
        name = serializer.validated_data.get('name')
        slug = slugify(name)
        # Ensure unique slug within tenant
        original_slug = slug
        counter = 1
        while Product.objects.filter(tenant=self.request.tenant, slug=slug).exists():
            slug = f"{original_slug}-{counter}"
            counter += 1
            
        product = serializer.save(tenant=self.request.tenant, slug=slug)
        
        # Trigger initial price calculation
        from apps.pricing.models import PriceList
        from apps.pricing.services import PriceCalculator
        
        # Find default price list for tenant
        default_list = PriceList.objects.filter(
            tenant=self.request.tenant,
            is_default=True
        ).first()
        
        if default_list:
            PriceCalculator.calculate_price(product, default_list)

class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    lookup_field = 'id'
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return Category.objects.filter(tenant=self.request.tenant)
        return Category.objects.none()
    
    def perform_create(self, serializer):
        name = serializer.validated_data.get('name')
        slug = slugify(name)
        original_slug = slug
        counter = 1
        while Category.objects.filter(tenant=self.request.tenant, slug=slug).exists():
            slug = f"{original_slug}-{counter}"
            counter += 1
            
        serializer.save(tenant=self.request.tenant, slug=slug)

class ProductImageViewSet(viewsets.ModelViewSet):
    serializer_class = ProductImageSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        if getattr(self.request, 'tenant', None):
            return ProductImage.objects.filter(product__tenant=self.request.tenant)
        return ProductImage.objects.none()

    def perform_create(self, serializer):
        # Product is passed in data, ensure it belongs to tenant
        product = serializer.validated_data.get('product')
        if product.tenant != self.request.tenant:
            raise serializers.ValidationError("Invalid product")
        serializer.save()

    @action(detail=True, methods=['post'])
    def set_primary(self, request, pk=None):
        image = self.get_object()
        image.is_primary = True
        image.save()
        return Response({'status': 'success'})

    @action(detail=False, methods=['post'])
    def reorder(self, request):
        # Expects list of {id: int, order: int}
        updates = request.data.get('updates', [])
        for update in updates:
            ProductImage.objects.filter(
                id=update['id'], 
                product__tenant=self.request.tenant
            ).update(order=update['order'])
        return Response({'status': 'success'})
