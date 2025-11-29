import os
import django
import random

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from apps.users.models import User, Tenant, TenantMembership
from apps.products.models import Category, Product
from apps.pricing.models import Tax, PriceList, ProductPrice
from apps.inventory.models import Branch, Stock

def create_demo_data():
    print("Creating demo data...")
    
    # 1. Create Tenant
    tenant, created = Tenant.objects.get_or_create(
        subdomain='demo',
        defaults={
            'name': 'Demo Store',
            'owner': User.objects.filter(is_superuser=True).first()
        }
    )
    print(f"Tenant: {tenant.name} ({tenant.subdomain})")
    
    # 2. Create Tax
    tax, _ = Tax.objects.get_or_create(
        tenant=tenant,
        code='IVA_19',
        defaults={'name': 'IVA', 'percentage': 19, 'is_default': True}
    )
    
    # 3. Create Price List
    price_list, _ = PriceList.objects.get_or_create(
        tenant=tenant,
        code='PUBLIC',
        defaults={
            'name': 'Public List',
            'percentage': 30, # 30% margin
            'is_default': True
        }
    )
    
    # 4. Create Categories
    cat_electronics, _ = Category.objects.get_or_create(tenant=tenant, slug='electronics', defaults={'name': 'Electronics'})
    cat_clothing, _ = Category.objects.get_or_create(tenant=tenant, slug='clothing', defaults={'name': 'Clothing'})
    
    # 5. Create Products
    products_data = [
        ('IPHONE15', 'iPhone 15 Pro', cat_electronics, 900000),
        ('MACBOOK', 'MacBook Air M2', cat_electronics, 1200000),
        ('TSHIRT', 'Cotton T-Shirt', cat_clothing, 5000),
        ('JEANS', 'Denim Jeans', cat_clothing, 15000),
    ]
    
    for sku, name, cat, cost in products_data:
        product, created = Product.objects.get_or_create(
            tenant=tenant,
            sku=sku,
            defaults={
                'name': name,
                'slug': sku.lower(),
                'category': cat,
                'description': f'Description for {name}',
                'cost_last_purchase': cost,
                'cost_average': cost,
                'tax': tax,
                'is_published': True
            }
        )
        
        # Calculate Price
        from apps.pricing.services import PriceCalculator
        PriceCalculator.calculate_price(product, price_list)
        print(f"Product: {product.name}")

    print("Done!")

if __name__ == '__main__':
    create_demo_data()
