import os
import django
import sys

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.users.models import User, Tenant
from apps.products.models import Product, Category

def run():
    print("Testing Category Hierarchy...")
    
    # 1. Setup Data
    # Clean up previous runs
    from apps.sales.models import Sale, SaleLine
    SaleLine.objects.all().delete()
    Sale.objects.all().delete()
    Product.objects.all().delete()
    Category.objects.all().delete()
    
    user, _ = User.objects.get_or_create(email="admin@test.com", defaults={'is_active': True})
    tenant, _ = Tenant.objects.get_or_create(
        name="Test Tenant", 
        subdomain="test-cat", 
        defaults={'owner': user, 'slug': 'test-cat'}
    )
    
    # 2. Create Hierarchy
    print("Creating Categories...")
    electronics = Category.objects.create(name="Electronics", slug="electronics", tenant=tenant)
    phones = Category.objects.create(name="Phones", slug="phones", tenant=tenant, parent=electronics)
    
    print(f"Created Parent: {electronics.name}")
    print(f"Created Child: {phones.name} (Parent: {phones.parent.name})")
    
    # 3. Assign Product
    print("Creating Product...")
    iphone = Product.objects.create(
        name="iPhone 15", 
        sku="IPHONE15", 
        slug="iphone-15", 
        tenant=tenant, 
        category=phones
    )
    
    print(f"Product {iphone.name} assigned to {iphone.category.name}")
    
    # 4. Verify
    if iphone.category.parent != electronics:
        print("ERROR: Hierarchy broken")
        return

    print("Hierarchy Verified.")
    
    # 5. Test Filtering (Simulate what frontend does)
    # Frontend might filter by category=phones.id
    products_in_phones = Product.objects.filter(category=phones)
    print(f"Products in Phones: {products_in_phones.count()}")
    
    # If we filter by Electronics, we usually want children too.
    # Backend doesn't do this automatically unless we use a specific query.
    # Let's see if we can easily get products in Electronics AND its children.
    
    subcategories = Category.objects.filter(parent=electronics)
    categories_to_check = [electronics] + list(subcategories)
    
    products_in_electronics_tree = Product.objects.filter(category__in=categories_to_check)
    print(f"Products in Electronics Tree: {products_in_electronics_tree.count()}")
    
    if products_in_electronics_tree.count() != 1:
        print("ERROR: Recursive filtering failed")
    else:
        print("Recursive filtering logic confirmed (manual)")

if __name__ == '__main__':
    run()
