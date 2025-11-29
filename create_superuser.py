import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(email='admin@ssaio.com').exists():
    User.objects.create_superuser('admin@ssaio.com', 'admin')
    print("Superuser created: admin@ssaio.com / admin")
else:
    print("Superuser already exists")
