from rest_framework import serializers
from .models import Customer, Sale, SaleLine, PosShift
from apps.products.models import Product
from apps.inventory.models import Branch

class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id', 'name', 'tax_id', 'email', 'phone', 'address', 'city', 'is_active', 'notes']

class SaleLineSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source='product'
    )
    
    class Meta:
        model = SaleLine
        fields = ['id', 'product_id', 'product_name', 'quantity', 'unit_price', 'total']

class CustomerDataSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    email = serializers.EmailField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    tax_id = serializers.CharField(required=False, allow_blank=True)

class SaleCreateSerializer(serializers.Serializer):
    customer_id = serializers.PrimaryKeyRelatedField(
        queryset=Customer.objects.all(), source='customer', required=False, allow_null=True
    )
    customer_data = CustomerDataSerializer(required=False)
    branch_id = serializers.PrimaryKeyRelatedField(
        queryset=Branch.objects.all(), source='branch'
    )
    payment_method = serializers.ChoiceField(choices=Sale.payment_method.field.choices)
    notes = serializers.CharField(required=False, allow_blank=True)
    lines = SaleLineSerializer(many=True)

    def validate(self, data):
        # If no customer provided, we will assign a default one in the service
        return data

class SaleSerializer(serializers.ModelSerializer):
    lines = SaleLineSerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.email', read_only=True)
    
    class Meta:
        model = Sale
        fields = [
            'id', 'sale_number', 'date', 'customer', 'customer_name',
            'branch', 'branch_name', 'status', 'subtotal', 'tax_amount',
            'total', 'payment_method', 'notes', 'created_by_name', 'lines'
        ]

class PosShiftSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    cashier_name = serializers.CharField(source='cashier.email', read_only=True)
    
    class Meta:
        model = PosShift
        fields = [
            'id', 'branch', 'branch_name', 'cashier', 'cashier_name',
            'opened_at', 'closed_at', 'opening_cash', 'closing_cash',
            'system_total', 'difference', 'status', 'notes'
        ]
        read_only_fields = ['opened_at', 'closed_at', 'system_total', 'difference', 'cashier']

class PaymentMethodSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import PaymentMethod
        model = PaymentMethod
        fields = ['id', 'name', 'code', 'type', 'is_active', 'is_default']

class CashMovementSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.email', read_only=True)
    
    class Meta:
        from .models import CashMovement
        model = CashMovement
        fields = ['id', 'pos_shift', 'type', 'amount', 'reason', 'created_at', 'created_by_name']
        read_only_fields = ['created_at', 'created_by', 'pos_shift']
