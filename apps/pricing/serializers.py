from rest_framework import serializers
from .models import PriceList, Tax, ProductPrice

class TaxSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tax
        fields = ['id', 'name', 'code', 'percentage', 'is_default', 'is_active']

class PriceListSerializer(serializers.ModelSerializer):
    class Meta:
        model = PriceList
        fields = [
            'id', 'name', 'code', 'description', 'list_type',
            'percentage', 'rounding_type', 'is_default', 'is_active'
        ]

class ProductPriceSerializer(serializers.ModelSerializer):
    price_list_name = serializers.CharField(source='price_list.name', read_only=True)
    
    class Meta:
        model = ProductPrice
        fields = [
            'id', 'price_list', 'price_list_name',
            'calculated_price', 'final_price', 'calculation_details',
            'last_updated'
        ]
