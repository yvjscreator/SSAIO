from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from apps.core.models import BaseModel

class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('El Email es obligatorio')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)

class User(AbstractUser):
    """Usuario global del sistema"""
    username = None
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    
    # Seguridad POS
    security_pin = models.CharField(max_length=128, blank=True, null=True, help_text="Hashed PIN for POS actions")
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    objects = CustomUserManager()
    
    def __str__(self):
        return self.email

class Tenant(BaseModel):
    """Empresa/Cliente multi-tenant"""
    # Identificación
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    subdomain = models.CharField(max_length=100, unique=True)
    custom_domain = models.CharField(max_length=200, blank=True)
    
    # Identificación Legal y Marca
    legal_name = models.CharField(max_length=200, blank=True, verbose_name="Razón Social")
    fantasy_name = models.CharField(max_length=200, blank=True, verbose_name="Nombre Fantasía")
    tax_id = models.CharField(max_length=20, blank=True, verbose_name="RUT/NIT/RIF")
    
    logo = models.ImageField(upload_to='tenant_logos/', null=True, blank=True)
    icon = models.ImageField(upload_to='tenant_icons/', null=True, blank=True)

    # País y localización (preparado multi-país)
    country = models.CharField(max_length=2, default='CL', choices=[
        ('CL', 'Chile'),
        ('CO', 'Colombia'),
        ('VE', 'Venezuela'),
    ])
    currency = models.CharField(max_length=3, default='CLP', choices=[
        ('CLP', 'Peso Chileno'),
        ('COP', 'Peso Colombiano'),
        ('VES', 'Bolívar Venezolano'),
        ('USD', 'Dólar Estadounidense'),
    ])
    timezone = models.CharField(max_length=50, default='America/Santiago')
    
    # Dueño
    owner = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='owned_tenants'
    )
    
    # Plan y facturación
    plan = models.CharField(max_length=20, choices=[
        ('BASIC', 'Básico'),
        ('PROFESSIONAL', 'Profesional'),
        ('ENTERPRISE', 'Empresarial'),
    ], default='BASIC')
    
    # Estado
    is_active = models.BooleanField(default=True)
    trial_ends_at = models.DateTimeField(null=True, blank=True)
    
    # Configuraciones
    auto_update_prices = models.BooleanField(default=True)
    
    # Datos SII (Fase 1.5)
    tax_id = models.CharField(max_length=20, blank=True, verbose_name="RUT Empresa")
    business_activity = models.CharField(max_length=200, blank=True, verbose_name="Giro")
    economic_activity_code = models.CharField(max_length=10, blank=True, verbose_name="Código Acteco")
    address = models.CharField(max_length=200, blank=True, verbose_name="Dirección Matriz")
    commune = models.CharField(max_length=100, blank=True, verbose_name="Comuna")
    
    class Meta:
        db_table = 'tenants'
        indexes = [
            models.Index(fields=['subdomain']),
            models.Index(fields=['custom_domain']),
        ]
    
    def __str__(self):
        return self.name

class TenantMembership(BaseModel):
    """Relación Usuario-Tenant con roles"""
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='memberships'
    )
    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name='memberships'
    )
    
    role = models.CharField(max_length=20, choices=[
        ('OWNER', 'Dueño'),
        ('EMPLOYEE', 'Empleado'),
        ('CLIENT', 'Cliente'),
    ])
    
    is_active = models.BooleanField(default=True)
    invited_at = models.DateTimeField(auto_now_add=True)
    joined_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'tenant_memberships'
        unique_together = [['user', 'tenant']]

class UserBranchAssignment(BaseModel):
    """Asignación de usuarios a sucursales (para POS/Inventario)"""
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='branch_assignments'
    )
    branch = models.ForeignKey(
        'inventory.Branch',
        on_delete=models.CASCADE,
        related_name='assigned_users'
    )
    is_default = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'user_branch_assignments'
        unique_together = [['user', 'branch']]
        
    def __str__(self):
        return f"{self.user} -> {self.branch}"
