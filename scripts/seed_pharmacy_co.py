import os
import django
import random
from decimal import Decimal

# Setup Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.base")
django.setup()

from apps.users.models import User, Tenant, TenantMembership
from apps.products.models import Category, Product
from apps.inventory.models import Supplier, Branch, Stock
from apps.pricing.models import PriceList, Tax

def run():
    print("🌱 Seeding Pharmacy Data (Colombia)...")
    
    # 1. Get or Create Tenant
    email = "admin@farmacia.co"
    user, _ = User.objects.get_or_create(email=email, defaults={
        "first_name": "Admin",
        "last_name": "Farmacia",
        "is_active": True
    })
    if _:
        user.set_password("admin123")
        user.save()
        
    tenant, _ = Tenant.objects.get_or_create(slug="farmacia-co", defaults={
        "name": "Farmacia Colombia SAS",
        "subdomain": "farmacia",
        "owner": user
    })
    
    TenantMembership.objects.get_or_create(user=user, tenant=tenant, role='OWNER')
    
    print(f"✅ Tenant: {tenant.name}")

    # 2. Categories
    categories_data = [
        ("Analgésicos", "analgesicos"),
        ("Antibióticos", "antibioticos"),
        ("Cuidado Personal", "cuidado-personal"),
        ("Infantil", "infantil"),
        ("Vitaminas", "vitaminas"),
    ]
    
    categories = {}
    for name, slug in categories_data:
        cat, _ = Category.objects.get_or_create(
            tenant=tenant, 
            slug=slug, 
            defaults={"name": name}
        )
        categories[name] = cat
        
    print(f"✅ Categories: {len(categories)}")

    # 3. Suppliers
    suppliers_data = [
        ("Droguería Alemana", "900.111.222", "Juan Perez"),
        ("Laboratorios Bagó", "900.333.444", "Maria Gomez"),
        ("Tecnoquímicas", "900.555.666", "Carlos Ruiz"),
        ("Genfar", "900.777.888", "Ana Lopez"),
    ]
    
    for name, tax_id, contact in suppliers_data:
        Supplier.objects.get_or_create(
            tenant=tenant,
            tax_id=tax_id,
            defaults={
                "name": name,
                "contact_name": contact,
                "email": f"contacto@{tax_id}.com",
                "phone": "+57 300 123 4567"
            }
        )
        
    print(f"✅ Suppliers: {len(suppliers_data)}")

    # 4. Products
    products_data = [
        # Name, SKU, Category, Cost, Price
        ("Dolex Forte 500mg x 10", "DOL-001", "Analgésicos", 8500, 12000),
        ("Advil Max 400mg x 10", "ADV-001", "Analgésicos", 12000, 18500),
        ("Noraver Gripa Noche", "NOR-001", "Analgésicos", 9000, 14000),
        ("Amoxicilina 500mg Genfar", "AMX-001", "Antibióticos", 5000, 8500),
        ("Azitromicina 500mg MK", "AZI-001", "Antibióticos", 15000, 25000),
        ("Pedialyte 60 Manzana", "PED-001", "Infantil", 8000, 11500),
        ("Pañales Huggies Etapa 3", "HUG-003", "Infantil", 45000, 58000),
        ("Crema Dental Colgate Total", "COL-001", "Cuidado Personal", 12000, 16000),
        ("Shampoo Head & Shoulders", "HNS-001", "Cuidado Personal", 22000, 32000),
        ("Centrum Silver x 30", "CEN-001", "Vitaminas", 35000, 48000),
    ]
    
    for name, sku, cat_name, cost, price in products_data:
        prod, created = Product.objects.get_or_create(
            tenant=tenant,
            sku=sku,
            defaults={
                "name": name,
                "category": categories[cat_name],
                "slug": sku.lower(),
                "cost_last_purchase": cost,
                "cost_average": cost,
            }
        )
        
        # Create Price (Simulated via PriceList logic or just knowing it exists)
        # Note: In our system prices are calculated via PriceList + Tax.
        # Let's ensure a default PriceList exists
        
    print(f"✅ Products: {len(products_data)}")
    
    # 5. Branch
    branch, _ = Branch.objects.get_or_create(
        tenant=tenant,
        code="MAIN",
        defaults={
            "name": "Sede Principal - Bogotá",
            "address": "Calle 123 # 45-67",
            "city": "Bogotá",
            "is_main": True
        }
    )
    
    # 6. Initial Stock (Optional)
    for prod in Product.objects.filter(tenant=tenant):
        Stock.objects.get_or_create(
            product=prod,
            branch=branch,
            defaults={"quantity": random.randint(10, 100)}
        )

    print("🚀 Seeding Complete!")

if __name__ == "__main__":
    run()
