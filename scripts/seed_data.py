import os
import django
import sys
import random

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.users.models import User, Tenant
from apps.products.models import Product, Category
from apps.inventory.models import Branch, Stock

def run():
    print("Seeding Data...")
    
    # Get first tenant
    tenant = Tenant.objects.first()
    if not tenant:
        print("No tenant found. Please create a user and tenant first.")
        return
        
    print(f"Seeding for Tenant: {tenant.name}")
    
    # Create Branch
    branch, _ = Branch.objects.get_or_create(
        tenant=tenant,
        name="Sucursal Principal",
        defaults={'address': "Calle Falsa 123"}
    )
    print(f"Branch: {branch.name}")
    
    # Create Categories
    # Use filter().first() to avoid MultipleObjectsReturned if duplicates exist
    cat_electronics = Category.objects.filter(tenant=tenant, slug="electronica").first()
    if not cat_electronics:
        cat_electronics = Category.objects.create(tenant=tenant, name="Electrónica", slug="electronica")
        
    cat_groceries = Category.objects.filter(tenant=tenant, slug="abarrotes").first()
    if not cat_groceries:
        cat_groceries = Category.objects.create(tenant=tenant, name="Abarrotes", slug="abarrotes")
    
    # Create Products
    products_data = [
        {"name": "Coca Cola 3L", "sku": "COCA3L", "price": 2500, "cat": cat_groceries},
        {"name": "Arroz 1kg", "sku": "ARROZ1", "price": 1200, "cat": cat_groceries},
        {"name": "Audífonos Bluetooth", "sku": "AUD-BT", "price": 15990, "cat": cat_electronics},
        {"name": "Cargador USB-C", "sku": "CHG-USBC", "price": 5990, "cat": cat_electronics},
    ]
    
    for p_data in products_data:
        try:
            product = Product.objects.filter(tenant=tenant, sku=p_data["sku"]).first()
            if not product:
                product = Product.objects.create(
                    tenant=tenant,
                    sku=p_data["sku"],
                    name=p_data["name"],
                    slug=p_data["sku"].lower(),
                    category=p_data["cat"],
                    cost_last_purchase=p_data["price"] * 0.7,
                    is_active=True,
                    is_published=True
                )
                print(f"Created Product: {product.name}")
            else:
                print(f"Found Product: {product.name}")
            
            from apps.pricing.models import PriceList, ProductPrice
            
            price_list = PriceList.objects.filter(tenant=tenant, is_default=True).first()
            if not price_list:
                price_list = PriceList.objects.create(
                    tenant=tenant,
                    name="Lista General",
                    code="LISTA_GEN",
                    is_default=True,
                    percentage=30.00,
                    list_type='AUTO'
                )
            
            ProductPrice.objects.update_or_create(
                product=product,
                price_list=price_list,
                defaults={
                    'calculated_price': p_data["price"], 
                    'final_price': p_data["price"],
                    'calculation_details': {'manual_seed': True}
                }
            )
            
            Stock.objects.update_or_create(
                branch=branch,
                product=product,
                defaults={'quantity': random.randint(10, 100)}
            )
            
        except Exception as e:
            print(f"Error creating {p_data['name']}: {e}")
            import traceback
            traceback.print_exc()

    print("Seeding Complete.")

if __name__ == '__main__':
    run()
