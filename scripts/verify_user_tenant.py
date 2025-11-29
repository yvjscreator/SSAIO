import os
import django
import sys
from pathlib import Path

# Setup Django environment
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from apps.users.models import User, Tenant, TenantMembership

def verify():
    email = "admin@ssaio.com"
    subdomain = "demo"
    
    try:
        user = User.objects.get(email=email)
        print(f"User {email} exists. Active: {user.is_active}")
        
        tenant = Tenant.objects.get(subdomain=subdomain)
        print(f"Tenant {subdomain} exists. Active: {tenant.is_active}")
        
        membership = TenantMembership.objects.filter(user=user, tenant=tenant).first()
        if membership:
            print(f"Membership exists. Role: {membership.role}")
        else:
            print("Membership DOES NOT exist. Creating...")
            TenantMembership.objects.create(
                user=user,
                tenant=tenant,
                role='OWNER'
            )
            print("Membership created.")
            
    except User.DoesNotExist:
        print(f"User {email} does not exist.")
    except Tenant.DoesNotExist:
        print(f"Tenant {subdomain} does not exist.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify()
