from django.db import models
# from apps.core.middleware import get_current_tenant # This requires thread locals which we haven't implemented yet.
# For now, we will rely on explicit filtering or request.tenant injection in views.

class TenantManager(models.Manager):
    """Manager que filtra automáticamente por tenant"""
    pass
    # Implementation pending thread-local storage decision
