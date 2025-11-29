from rest_framework import serializers
from .models import Branch, Supplier, Reception, ReceptionLine, Stock, StockMovement

class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    created_by_email = serializers.CharField(source='created_by.email', read_only=True)
    
    class Meta:
        model = StockMovement
        fields = [
            'id', 'created_at', 'product', 'product_name', 'product_sku',
            'branch', 'branch_name', 'movement_type', 'quantity',
            'previous_stock', 'new_stock', 'reference_type', 'reference_id',
            'notes', 'created_by_email'
        ]

class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = ['id', 'name', 'code', 'address', 'city', 'phone', 'is_main', 'is_warehouse', 'is_active']

class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = ['id', 'name', 'tax_id', 'contact_name', 'email', 'phone', 'address', 'city', 'payment_terms_days', 'is_active', 'notes']

class ReceptionLineSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    
    class Meta:
        model = ReceptionLine
        fields = ['id', 'product', 'product_name', 'quantity', 'unit_cost', 'total', 'line_type']

class ReceptionSerializer(serializers.ModelSerializer):
    lines = ReceptionLineSerializer(many=True, read_only=True)
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)
    
    class Meta:
        model = Reception
        fields = [
            'id', 'reception_number', 'date', 'due_date', 'branch', 'branch_name',
            'supplier', 'supplier_name', 'delivery_guide', 'supplier_invoice',
            'status', 'total_cost', 'notes', 'created_by', 'confirmed_at', 'lines'
        ]
        read_only_fields = ['status', 'total_cost', 'created_by', 'confirmed_at']

class StockSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    
    class Meta:
        model = Stock
        fields = ['id', 'product', 'product_name', 'product_sku', 'branch', 'branch_name', 'quantity', 'last_updated']
