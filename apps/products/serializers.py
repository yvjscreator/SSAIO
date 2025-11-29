from rest_framework import serializers
from .models import Product, Category, ProductImage

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'parent', 'order', 'is_active']
        read_only_fields = ['slug']

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'product', 'image', 'order', 'is_primary', 'alt_text']

class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    price = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'sku', 'name', 'slug', 'description', 'category', 'category_name',
            'cost_last_purchase', 'cost_average', 'cost_method',
            'tax', 'price_locked', 'low_stock_threshold',
            'is_active', 'is_published', 'images', 'price', 'total_stock',
            'units_per_box'
        ]
        read_only_fields = ['slug', 'total_stock']

    def get_price(self, obj):
        # Check context for specific price list
        target_list_id = self.context.get('price_list_id')
        
        if hasattr(obj, 'prices'):
            if target_list_id:
                price = obj.prices.filter(price_list_id=target_list_id).first()
            else:
                # Default to the tenant's default price list
                price = obj.prices.filter(price_list__is_default=True).first()
                
                # If no default list price found, try any price (fallback)
                if not price:
                    price = obj.prices.first()
            
            if price:
                return price.final_price
        return 0
