import os
import sys
import django

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.base")
django.setup()

from django.contrib.auth import get_user_model
from apps.users.models import Tenant, TenantMembership

User = get_user_model()

def check_user_permissions(email='admin@ssaio.com'):
    try:
        user = User.objects.get(email=email)
        print(f"User found: {user.email} (ID: {user.id})")
        print(f"Is superuser: {user.is_superuser}")
        print(f"Is active: {user.is_active}")
        
        memberships = TenantMembership.objects.filter(user=user)
        print(f"\nMemberships for {user.email}:")
        if memberships.exists():
            for m in memberships:
                print(f" - Tenant: {m.tenant.name} ({m.tenant.subdomain}), Role: {m.role}, Active: {m.is_active}")
        else:
            print(" - No memberships found.")
            
        # Check specifically for 'demo' tenant
        try:
            demo_tenant = Tenant.objects.get(subdomain='demo')
            print(f"\nChecking specific access for tenant 'demo' (ID: {demo_tenant.id}):")
            has_access = memberships.filter(tenant=demo_tenant, role__in=['OWNER', 'EMPLOYEE'], is_active=True).exists()
            print(f" - Has access (OWNER/EMPLOYEE): {has_access}")
            
            if not has_access:
                print(" -> ATTEMPTING TO FIX: Creating/Updating OWNER membership for 'demo'...")
                TenantMembership.objects.update_or_create(
                    user=user,
                    tenant=demo_tenant,
                    defaults={'role': 'OWNER', 'is_active': True}
                )
                print(" -> FIXED. Please try again.")
                
        except Tenant.DoesNotExist:
            print("\nTenant 'demo' not found.")
            
    except User.DoesNotExist:
        print(f"User '{email}' not found.")

if __name__ == "__main__":
    check_user_permissions()
