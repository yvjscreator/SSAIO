import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from apps.users.models import Tenant
from apps.products.models import Product
from apps.inventory.models import Branch, Stock

def fix_data():
    print("Fixing demo data...")
    
    try:
        tenant = Tenant.objects.get(subdomain='demo')
    except Tenant.DoesNotExist:
        print("Demo tenant not found!")
        return

    # 1. Create Branch
    branch, created = Branch.objects.get_or_create(
        tenant=tenant,
        name='Main Branch',
        defaults={
            'code': 'MAIN',
            'address': '123 Demo St',
            'is_active': True
        }
    )
    print(f"Branch: {branch.name} (ID: {branch.id})")

    # 2. Add Stock
    products = Product.objects.filter(tenant=tenant)
    for product in products:
        stock, created = Stock.objects.get_or_create(
            branch=branch,
            product=product,
            defaults={'quantity': 0}
        )
        
        # Force update quantity
        stock.quantity = 100
        stock.save()
        print(f"Updated stock for {product.name}: {stock.quantity}")

    print("Done!")

if __name__ == '__main__':
    fix_data()
