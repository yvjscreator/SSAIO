import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from apps.users.models import Tenant
from apps.products.models import Product

def check_data():
    print("--- Tenants ---")
    for t in Tenant.objects.all():
        print(f"ID: {t.id}, Name: {t.name}, Subdomain: {t.subdomain}, Active: {t.is_active}")

    print("\n--- Products ---")
    for p in Product.objects.all():
        print(f"ID: {p.id}, Name: {p.name}, Tenant: {p.tenant.subdomain}")

    from apps.inventory.models import Branch, Stock
    print("\n--- Branches ---")
    for b in Branch.objects.all():
        print(f"ID: {b.id}, Name: {b.name}, Tenant: {b.tenant.subdomain}")

    print("\n--- Stock ---")
    for s in Stock.objects.all():
        print(f"Product: {s.product.name}, Branch: {s.branch.name}, Qty: {s.quantity}")

if __name__ == '__main__':
    check_data()
