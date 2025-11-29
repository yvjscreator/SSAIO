import os
import django
import sys
from pathlib import Path

# Setup Django environment
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from apps.users.models import User

def reset_password():
    email = "admin@ssaio.com"
    password = "password123"
    
    try:
        user = User.objects.get(email=email)
        user.set_password(password)
        user.save()
        print(f"SUCCESS: Password for {email} has been reset to '{password}'")
    except User.DoesNotExist:
        print(f"ERROR: User {email} not found.")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    reset_password()
