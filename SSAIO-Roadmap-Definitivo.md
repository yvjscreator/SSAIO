# SSAIO - Roadmap Definitivo de Arquitectura

**Versión:** 1.0  
**Fecha:** 21 de Noviembre 2025  
**Sistema:** ERP Multi-Tenant + Ecommerce

---

## Tabla de Contenidos

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Decisiones Arquitectónicas](#decisiones-arquitectónicas)
3. [Stack Tecnológico Completo](#stack-tecnológico-completo)
4. [Arquitectura Multi-Tenant](#arquitectura-multi-tenant)
5. [Módulos del Sistema](#módulos-del-sistema)
6. [Ecommerce](#ecommerce)
7. [Plan Temporal](#plan-temporal)
8. [Infraestructura y Despliegue](#infraestructura-y-despliegue)
9. [Estructura de Proyecto](#estructura-de-proyecto)
10. [Características por Fase](#características-por-fase)

---

## Resumen Ejecutivo

SSAIO es una plataforma SaaS multi-tenant que combina un ERP completo con ecommerce integrado. El sistema permite a empresas gestionar productos, inventario, ventas, proveedores y listas de precios, con una tienda online automatizada.

### Características Principales MVP

- ✅ Multi-tenant con aislamiento completo de datos
- ✅ Sistema de precios con hasta 10 listas automáticas
- ✅ Gestión de inventario multi-sucursal
- ✅ Ventas con cálculo automático de márgenes
- ✅ Ecommerce completo con pasarela de pago
- ✅ Facturación electrónica SII Chile (Fase 1.5)
- ✅ Reportes y dashboard en tiempo real

---

## Decisiones Arquitectónicas

### Decisiones Aplicadas

| # | Decisión | Estado |
|---|----------|--------|
| 1 | **País único en MVP** | Solo Chile, arquitectura multi-país preparada |
| 2 | **Impuestos** | Un impuesto por producto en MVP, múltiples en Fase 2 |
| 3 | **Listas de precios** | Hasta 10 listas automáticas desde MVP |
| 4 | **Bloqueo de precios** | Global en MVP, granular por lista en Fase 2 |
| 5 | **Método de costo** | 2 métodos (última/promedio), preparado para 3ro |
| 6 | **Ecommerce** | Completo desde MVP con Transbank |
| 7 | **Roles** | 4 roles: Owner, Employee, Client, Supplier (entidad) |
| 8 | **Reportes** | 3 básicos en MVP, avanzados en Fase 2 |
| 9 | **Facturación electrónica** | Fase 1.5 (semanas 13-15) |
| 10 | **Proveedores** | Catálogo simple para vincular compras |

---

## Stack Tecnológico Completo

### Backend

```yaml
Framework: Django 5.0+
API: Django REST Framework 3.14+
Base de datos: PostgreSQL 16
Cache: Redis 7+
Tareas asíncronas: Celery 5+
Message broker: Redis (Celery backend)
Admin UI: Django Admin + django-unfold (Tailwind)
Facturación Chile: python-sii
Autenticación: Django Auth + JWT (djangorestframework-simplejwt)
CORS: django-cors-headers
Storage: django-storages (S3 compatible)
Environment: python-decouple
```

**Librerías adicionales:**
- `Pillow` - Procesamiento imágenes productos
- `django-filter` - Filtrado avanzado API
- `drf-spectacular` - Documentación OpenAPI
- `whitenoise` - Servir archivos estáticos
- `gunicorn` - WSGI server producción

### Frontend Ecommerce

```yaml
Framework: Next.js 14+ (App Router)
UI Library: React 18+
Styling: Tailwind CSS 3+
Component Library: Shadcn/UI
State Management: React Query (TanStack Query)
Forms: React Hook Form + Zod
HTTP Client: Axios
Pagos: Transbank WebPay Plus SDK
Imágenes: next/image (optimización automática)
```

**Dependencias adicionales:**
- `@tanstack/react-query` - Server state
- `zustand` - Client state (carrito)
- `react-hook-form` - Forms
- `zod` - Validación schemas
- `clsx` / `tailwind-merge` - Class utilities

### DevOps y Herramientas

```yaml
Control versiones: Git + GitHub
CI/CD: GitHub Actions
Testing Backend: pytest + pytest-django
Testing Frontend: Jest + React Testing Library
Linting Python: flake8 + black + isort
Linting JS/TS: ESLint + Prettier
Type checking: TypeScript
Monitoring: Sentry
Logs: Render integrated logs
```

---

## Infraestructura y Despliegue

### Render.com - Configuración

#### 1. Backend Django (Web Service)

```yaml
Name: ssaio-backend
Type: Web Service
Environment: Python 3.11
Region: Oregon (us-west)

Build Command: |
  pip install -r requirements/production.txt
  python manage.py collectstatic --noinput
  python manage.py migrate

Start Command: |
  gunicorn config.wsgi:application --bind 0.0.0.0:$PORT

Environment Variables:
  DJANGO_SETTINGS_MODULE: config.settings.production
  SECRET_KEY: [generated-secret]
  DATABASE_URL: [postgres-connection-string]
  REDIS_URL: [redis-connection-string]
  ALLOWED_HOSTS: ssaio-backend.onrender.com,api.ssaio.com
  AWS_ACCESS_KEY_ID: [s3-key]
  AWS_SECRET_ACCESS_KEY: [s3-secret]
  AWS_STORAGE_BUCKET_NAME: ssaio-media
  AWS_S3_REGION_NAME: us-west-2
  SENTRY_DSN: [sentry-url]
  
Auto-Deploy: Yes (main branch)
Health Check Path: /api/health/
```

#### 2. PostgreSQL (Database)

```yaml
Name: ssaio-db
Type: PostgreSQL
Plan: Standard (or higher for production)
Version: 16
Region: Oregon (us-west)

Database: ssaio
User: ssaio_user

Connection pooling: Enabled
Max connections: 100
```

#### 3. Redis (Cache + Celery)

```yaml
Name: ssaio-redis
Type: Redis
Plan: Standard
Version: 7
Region: Oregon (us-west)
Max Memory Policy: allkeys-lru
```

#### 4. Celery Worker (Background Job)

```yaml
Name: ssaio-celery-worker
Type: Background Worker
Environment: Python 3.11

Build Command: |
  pip install -r requirements/production.txt

Start Command: |
  celery -A config worker --loglevel=info

Environment Variables:
  [Same as backend Django service]
  
Auto-Deploy: Yes (main branch)
```

#### 5. Celery Beat (Scheduled Tasks)

```yaml
Name: ssaio-celery-beat
Type: Background Worker
Environment: Python 3.11

Start Command: |
  celery -A config beat --loglevel=info

Environment Variables:
  [Same as backend]
```

#### 6. Frontend Next.js (Static Site)

```yaml
Name: ssaio-storefront
Type: Static Site
Environment: Node 20

Build Command: |
  npm install
  npm run build

Publish Directory: out

Environment Variables:
  NEXT_PUBLIC_API_URL: https://api.ssaio.com
  NEXT_PUBLIC_TRANSBANK_ENV: production
  NEXT_PUBLIC_TRANSBANK_CODE: [transbank-commerce-code]
  
Auto-Deploy: Yes (main branch)
Branch: main
```

### Archivos Estáticos y Media

**Opción 1: AWS S3 (Recomendado)**
```python
# settings/production.py
AWS_ACCESS_KEY_ID = os.getenv('AWS_ACCESS_KEY_ID')
AWS_SECRET_ACCESS_KEY = os.getenv('AWS_SECRET_ACCESS_KEY')
AWS_STORAGE_BUCKET_NAME = 'ssaio-media'
AWS_S3_REGION_NAME = 'us-west-2'
AWS_S3_CUSTOM_DOMAIN = f'{AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com'

DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'
STATICFILES_STORAGE = 'storages.backends.s3boto3.S3StaticStorage'

MEDIA_URL = f'https://{AWS_S3_CUSTOM_DOMAIN}/media/'
STATIC_URL = f'https://{AWS_S3_CUSTOM_DOMAIN}/static/'
```

**Opción 2: DigitalOcean Spaces (Alternativa)**
```python
AWS_ACCESS_KEY_ID = os.getenv('SPACES_KEY')
AWS_SECRET_ACCESS_KEY = os.getenv('SPACES_SECRET')
AWS_STORAGE_BUCKET_NAME = 'ssaio'
AWS_S3_ENDPOINT_URL = 'https://sfo3.digitaloceanspaces.com'
AWS_S3_REGION_NAME = 'sfo3'
```

### DNS y Dominios

```yaml
Backend API: api.ssaio.com
  → CNAME: ssaio-backend.onrender.com

Storefront Master: tienda.ssaio.com
  → CNAME: ssaio-storefront.onrender.com

Tenant Subdomains: {tenant}.ssaio.com
  → Wildcard CNAME: *.ssaio.com → ssaio-storefront.onrender.com
```

### Monitoreo y Logs

```yaml
Error Tracking: Sentry
  - Backend: @sentry/python
  - Frontend: @sentry/nextjs

Logs: Render Dashboard
  - Real-time logs
  - Log retention: 7 days (free) / 30 days (paid)

Uptime Monitoring: UptimeRobot (external)
  - Check: https://api.ssaio.com/health/
  - Interval: 5 minutes
```

---

## Arquitectura Multi-Tenant

### Estrategia de Aislamiento

**Shared Database con tenant_id (Elegido para MVP)**

```python
# apps/core/models.py
from django.db import models

class BaseModel(models.Model):
    """Modelo base con timestamps"""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        abstract = True

class TenantModel(BaseModel):
    """Modelo base para todos los modelos multi-tenant"""
    tenant = models.ForeignKey('users.Tenant', on_delete=models.CASCADE)
    
    class Meta:
        abstract = True
        indexes = [
            models.Index(fields=['tenant']),
        ]
```

### Middleware de Tenant

```python
# apps/core/middleware.py
from django.http import Http404
from apps.users.models import Tenant

class TenantMiddleware:
    """Identifica tenant por subdomain y lo inyecta en request"""
    
    def __init__(self, get_response):
        self.get_response = get_response
    
    def __call__(self, request):
        hostname = request.get_host().split(':')[0]
        
        # Extraer subdomain
        if hostname.endswith('.ssaio.com'):
            subdomain = hostname.replace('.ssaio.com', '')
            try:
                tenant = Tenant.objects.get(
                    subdomain=subdomain,
                    is_active=True
                )
                request.tenant = tenant
            except Tenant.DoesNotExist:
                raise Http404("Tienda no encontrada")
        else:
            # Dominio personalizado
            try:
                tenant = Tenant.objects.get(
                    custom_domain=hostname,
                    is_active=True
                )
                request.tenant = tenant
            except Tenant.DoesNotExist:
                request.tenant = None  # Admin principal
        
        return self.get_response(request)
```

### Manager Personalizado

```python
# apps/core/managers.py
from django.db import models

class TenantManager(models.Manager):
    """Manager que filtra automáticamente por tenant"""
    
    def get_queryset(self):
        from apps.core.middleware import get_current_tenant
        tenant = get_current_tenant()
        if tenant:
            return super().get_queryset().filter(tenant=tenant)
        return super().get_queryset()
```

---

## Módulos del Sistema

### 1. Usuarios y Autenticación

#### Modelos

```python
# apps/users/models.py

class User(AbstractUser):
    """Usuario global del sistema"""
    username = None
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    def __str__(self):
        return self.email

class Tenant(BaseModel):
    """Empresa/Cliente multi-tenant"""
    # Identificación
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    subdomain = models.CharField(max_length=100, unique=True)
    custom_domain = models.CharField(max_length=200, blank=True)
    
    # País y localización (preparado multi-país)
    country = models.CharField(max_length=2, default='CL', choices=[
        ('CL', 'Chile'),
        ('CO', 'Colombia'),
        ('PE', 'Perú'),
    ])
    currency = models.CharField(max_length=3, default='CLP')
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
    
    class Meta:
        db_table = 'tenants'
        indexes = [
            models.Index(fields=['subdomain']),
            models.Index(fields=['custom_domain']),
        ]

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
```

#### Permisos

```python
# apps/core/permissions.py

from rest_framework.permissions import BasePermission

class IsTenantOwner(BasePermission):
    """Solo owner del tenant"""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return request.user.memberships.filter(
            tenant=request.tenant,
            role='OWNER',
            is_active=True
        ).exists()

class IsTenantOwnerOrEmployee(BasePermission):
    """Owner o employee del tenant"""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        return request.user.memberships.filter(
            tenant=request.tenant,
            role__in=['OWNER', 'EMPLOYEE'],
            is_active=True
        ).exists()
```

---

### 2. Productos

#### Modelos

```python
# apps/products/models.py

class Category(TenantModel):
    """Categorías de productos"""
    name = models.CharField(max_length=100)
    slug = models.SlugField()
    parent = models.ForeignKey(
        'self',
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='children'
    )
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'categories'
        unique_together = [['tenant', 'slug']]
        ordering = ['order', 'name']

class Product(TenantModel):
    """Producto con configuración avanzada"""
    # Identificación
    sku = models.CharField(max_length=100)
    name = models.CharField(max_length=255)
    slug = models.SlugField()
    description = models.TextField(blank=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products'
    )
    
    # Costos
    cost_last_purchase = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )
    cost_average = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )
    
    # Método de cálculo (configuración producto prevalece)
    cost_method = models.CharField(
        max_length=20,
        choices=[
            ('LAST', 'Última Compra'),
            ('AVERAGE', 'Promedio Ponderado'),
            # ('HIGHEST', 'Más Alto'),  # Fase 2
        ],
        default='LAST',
        help_text='Método para calcular precios en listas automáticas'
    )
    
    # Impuesto (MVP: uno solo, Fase 2: ManyToMany)
    tax = models.ForeignKey(
        'pricing.Tax',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        help_text='Si no se define, usa impuesto global del tenant'
    )
    
    # Bloqueo de precio (MVP: global)
    price_locked = models.BooleanField(
        default=False,
        help_text='Si está bloqueado, precios no se actualizan automáticamente'
    )
    locked_reason = models.TextField(blank=True)
    locked_at = models.DateTimeField(null=True, blank=True)
    locked_by = models.ForeignKey(
        'users.User',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='+'
    )
    
    # Stock mínimo
    low_stock_threshold = models.IntegerField(
        default=10,
        help_text='Alerta cuando stock total sea menor a este valor'
    )
    
    # Ecommerce
    is_active = models.BooleanField(default=True)
    is_published = models.BooleanField(
        default=False,
        help_text='Visible en tienda online'
    )
    
    class Meta:
        db_table = 'products'
        unique_together = [['tenant', 'sku']]
        indexes = [
            models.Index(fields=['tenant', 'is_active']),
            models.Index(fields=['tenant', 'is_published']),
            models.Index(fields=['slug']),
        ]
    
    def __str__(self):
        return f"{self.sku} - {self.name}"
    
    @property
    def total_stock(self):
        """Stock total en todas las sucursales"""
        return self.stock_by_branch.aggregate(
            total=models.Sum('quantity')
        )['total'] or 0
    
    @property
    def is_low_stock(self):
        """Verifica si está bajo stock mínimo"""
        return self.total_stock <= self.low_stock_threshold
    
    @property
    def primary_image(self):
        """Imagen principal del producto"""
        return self.images.filter(is_primary=True).first()

class ProductImage(models.Model):
    """Imágenes de producto"""
    product = models.ForeignKey(
        Product,
        related_name='images',
        on_delete=models.CASCADE
    )
    image = models.ImageField(upload_to='products/%Y/%m/')
    order = models.IntegerField(default=0)
    is_primary = models.BooleanField(default=False)
    alt_text = models.CharField(max_length=200, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'product_images'
        ordering = ['order', 'id']
    
    def save(self, *args, **kwargs):
        # Si es la primera imagen, hacerla principal
        if not self.product.images.exists():
            self.is_primary = True
        
        # Solo una imagen puede ser principal
        if self.is_primary:
            ProductImage.objects.filter(
                product=self.product,
                is_primary=True
            ).update(is_primary=False)
        
        super().save(*args, **kwargs)
```

---

### 3. Sistema de Precios

#### Modelos

```python
# apps/pricing/models.py

class Tax(TenantModel):
    """Impuestos configurables"""
    name = models.CharField(max_length=100)  # "IVA", "INC"
    code = models.CharField(max_length=20)   # "IVA_19"
    percentage = models.DecimalField(max_digits=5, decimal_places=2)
    
    is_default = models.BooleanField(
        default=False,
        help_text='Impuesto predeterminado del tenant'
    )
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'taxes'
        unique_together = [['tenant', 'code']]
    
    def __str__(self):
        return f"{self.name} ({self.percentage}%)"

class PriceList(TenantModel):
    """Lista de precios con configuración"""
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20)
    description = models.TextField(blank=True)
    
    # Tipo (MVP: solo automático)
    list_type = models.CharField(
        max_length=20,
        choices=[
            ('AUTO', 'Automática (Porcentaje)'),
            # ('MANUAL', 'Manual'),  # Fase 2
        ],
        default='AUTO'
    )
    
    # Configuración automática
    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text='Porcentaje de ganancia sobre costo+impuesto'
    )
    
    # Redondeo
    rounding_type = models.CharField(
        max_length=20,
        choices=[
            ('NONE', 'Sin redondeo'),
            ('TENS', 'Decenas (ej: 1234 → 1230)'),
            ('HUNDREDS', 'Centenas (ej: 1234 → 1200)'),
            ('ENDING_90', 'Terminación 90 (ej: 1234 → 1290)'),
            ('ENDING_990', 'Terminación 990 (ej: 1234 → 1990)'),
        ],
        default='ENDING_990'
    )
    
    # Estado
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'price_lists'
        unique_together = [['tenant', 'code']]
    
    def __str__(self):
        return self.name

class ProductPrice(models.Model):
    """Precio calculado por producto y lista"""
    product = models.ForeignKey(
        'products.Product',
        on_delete=models.CASCADE,
        related_name='prices'
    )
    price_list = models.ForeignKey(
        PriceList,
        on_delete=models.CASCADE,
        related_name='product_prices'
    )
    
    # Precios
    calculated_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Precio antes de redondeo'
    )
    final_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Precio final después de redondeo'
    )
    
    # Metadata para debug
    calculation_details = models.JSONField(
        default=dict,
        help_text='Desglose del cálculo para auditoría'
    )
    
    # Timestamps
    last_updated = models.DateTimeField(auto_now=True)
    last_cost_update = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'product_prices'
        unique_together = [['product', 'price_list']]
        indexes = [
            models.Index(fields=['product', 'price_list']),
        ]
    
    def __str__(self):
        return f"{self.product.name} - {self.price_list.name}: ${self.final_price}"
```

#### Servicio de Cálculo de Precios

```python
# apps/pricing/services.py

from decimal import Decimal
import math

class PriceCalculator:
    """Servicio para calcular precios según configuración"""
    
    @staticmethod
    def calculate_price(product, price_list):
        """
        Calcula precio final para un producto en una lista
        
        Lógica:
        1. Verificar si precio está bloqueado → retornar precio actual
        2. Obtener costo según método configurado en producto
        3. Aplicar impuesto
        4. Aplicar margen de la lista
        5. Aplicar redondeo de la lista
        6. Guardar con desglose
        """
        
        # 1. Si está bloqueado, mantener precio actual
        if product.price_locked:
            current_price = ProductPrice.objects.filter(
                product=product,
                price_list=price_list
            ).first()
            if current_price:
                return current_price.final_price
        
        # 2. Obtener costo según método del producto
        if product.cost_method == 'AVERAGE':
            cost = product.cost_average
        else:  # LAST (default)
            cost = product.cost_last_purchase
        
        # 3. Aplicar impuesto
        tax = product.tax or product.tenant.taxes.filter(
            is_default=True
        ).first()
        
        if tax:
            cost_with_tax = cost * (1 + tax.percentage / 100)
        else:
            cost_with_tax = cost
        
        # 4. Aplicar margen
        price_before_rounding = cost_with_tax * (
            1 + price_list.percentage / 100
        )
        
        # 5. Aplicar redondeo
        final_price = PriceCalculator.apply_rounding(
            price_before_rounding,
            price_list.rounding_type
        )
        
        # 6. Guardar con desglose
        calculation_details = {
            'cost_method': product.cost_method,
            'base_cost': float(cost),
            'tax_name': tax.name if tax else None,
            'tax_percentage': float(tax.percentage) if tax else 0,
            'cost_with_tax': float(cost_with_tax),
            'margin_percentage': float(price_list.percentage),
            'price_before_rounding': float(price_before_rounding),
            'rounding_type': price_list.rounding_type,
            'final_price': float(final_price),
        }
        
        ProductPrice.objects.update_or_create(
            product=product,
            price_list=price_list,
            defaults={
                'calculated_price': price_before_rounding,
                'final_price': final_price,
                'calculation_details': calculation_details,
                'last_cost_update': timezone.now(),
            }
        )
        
        return final_price
    
    @staticmethod
    def apply_rounding(price, rounding_type):
        """Aplica tipo de redondeo configurado"""
        if rounding_type == 'NONE':
            return price
        
        elif rounding_type == 'TENS':
            return math.floor(price / 10) * 10
        
        elif rounding_type == 'HUNDREDS':
            return math.floor(price / 100) * 100
        
        elif rounding_type == 'ENDING_90':
            hundreds = math.floor(price / 100) * 100
            return hundreds + 90
        
        elif rounding_type == 'ENDING_990':
            thousands = math.floor(price / 1000) * 1000
            return thousands + 990
        
        return price
    
    @staticmethod
    def recalculate_all_prices_for_product(product):
        """
        Recalcula precios en todas las listas para un producto
        (Llamado al confirmar recepción y actualizar costo)
        """
        if product.price_locked:
            return  # No recalcular si está bloqueado
        
        price_lists = PriceList.objects.filter(
            tenant=product.tenant,
            is_active=True
        )
        
        for price_list in price_lists:
            PriceCalculator.calculate_price(product, price_list)
```

---

### 4. Inventario

#### Modelos

```python
# apps/inventory/models.py

class Branch(TenantModel):
    """Sucursales/Bodegas"""
    name = models.CharField(max_length=200)
    code = models.CharField(max_length=20)
    address = models.TextField()
    city = models.CharField(max_length=100)
    phone = models.CharField(max_length=20, blank=True)
    
    is_main = models.BooleanField(
        default=False,
        help_text='Sucursal principal'
    )
    is_warehouse = models.BooleanField(
        default=False,
        help_text='Es bodega (no vende al público)'
    )
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'branches'
        unique_together = [['tenant', 'code']]

class Stock(models.Model):
    """Stock por producto y sucursal"""
    product = models.ForeignKey(
        'products.Product',
        on_delete=models.CASCADE,
        related_name='stock_by_branch'
    )
    branch = models.ForeignKey(
        Branch,
        on_delete=models.CASCADE,
        related_name='stock_items'
    )
    quantity = models.IntegerField(default=0)
    
    last_updated = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'stock'
        unique_together = [['product', 'branch']]
        indexes = [
            models.Index(fields=['product', 'branch']),
        ]

class Supplier(TenantModel):
    """Proveedores (no son usuarios del sistema)"""
    name = models.CharField(max_length=200)
    tax_id = models.CharField(max_length=20)  # RUT en Chile
    contact_name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    
    payment_terms_days = models.IntegerField(
        default=30,
        help_text='Días de crédito'
    )
    
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        db_table = 'suppliers'
        indexes = [
            models.Index(fields=['tenant', 'is_active']),
        ]

class Reception(TenantModel):
    """Recepción de mercadería"""
    reception_number = models.CharField(max_length=50)
    date = models.DateField()
    branch = models.ForeignKey(
        Branch,
        on_delete=models.PROTECT,
        related_name='receptions'
    )
    
    # Proveedor (opcional)
    supplier = models.ForeignKey(
        Supplier,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='receptions'
    )
    
    # Documentos (opcionales)
    delivery_guide = models.CharField(
        max_length=100,
        blank=True,
        verbose_name='Guía de despacho'
    )
    supplier_invoice = models.CharField(
        max_length=100,
        blank=True,
        verbose_name='Factura proveedor'
    )
    
    # Estado
    status = models.CharField(
        max_length=20,
        choices=[
            ('DRAFT', 'Borrador'),
            ('CONFIRMED', 'Confirmada'),
        ],
        default='DRAFT'
    )
    
    # Totales
    total_cost = models.DecimalField(max_digits=12, decimal_places=2)
    
    # Metadata
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='+'
    )
    confirmed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'receptions'
        unique_together = [['tenant', 'reception_number']]
        indexes = [
            models.Index(fields=['tenant', 'status']),
            models.Index(fields=['date']),
        ]

class ReceptionLine(models.Model):
    """Línea de recepción"""
    reception = models.ForeignKey(
        Reception,
        on_delete=models.CASCADE,
        related_name='lines'
    )
    product = models.ForeignKey(
        'products.Product',
        on_delete=models.PROTECT
    )
    
    quantity = models.IntegerField()
    unit_cost = models.DecimalField(max_digits=12, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    
    class Meta:
        db_table = 'reception_lines'

class StockMovement(TenantModel):
    """Trazabilidad de movimientos de inventario"""
    product = models.ForeignKey(
        'products.Product',
        on_delete=models.CASCADE,
        related_name='movements'
    )
    branch = models.ForeignKey(
        Branch,
        on_delete=models.CASCADE,
        related_name='movements'
    )
    
    movement_type = models.CharField(
        max_length=20,
        choices=[
            ('IN_RECEPTION', 'Entrada por Recepción'),
            ('OUT_SALE', 'Salida por Venta'),
            ('IN_TRANSFER', 'Entrada por Transferencia'),
            ('OUT_TRANSFER', 'Salida por Transferencia'),
            ('OUT_LOSS', 'Salida por Merma'),
            ('ADJUSTMENT', 'Ajuste Manual'),
        ]
    )
    
    quantity = models.IntegerField(help_text='Positivo o negativo')
    previous_stock = models.IntegerField()
    new_stock = models.IntegerField()
    
    # Referencia al documento origen
    reference_type = models.CharField(max_length=50)
    reference_id = models.IntegerField()
    
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='+'
    )
    
    class Meta:
        db_table = 'stock_movements'
        indexes = [
            models.Index(fields=['tenant', 'product']),
            models.Index(fields=['created_at']),
        ]
```

#### Servicio de Inventario

```python
# apps/inventory/services.py

class InventoryService:
    """Servicio para gestión de inventario"""
    
    @staticmethod
    def confirm_reception(reception):
        """
        Confirma recepción:
        1. Actualiza stock en sucursal
        2. Recalcula costo promedio
        3. Actualiza precios automáticos
        4. Registra movimientos
        """
        from apps.pricing.services import PriceCalculator
        
        with transaction.atomic():
            for line in reception.lines.all():
                product = line.product
                branch = reception.branch
                
                # 1. Obtener o crear stock
                stock, created = Stock.objects.get_or_create(
                    product=product,
                    branch=branch,
                    defaults={'quantity': 0}
                )
                
                previous_stock = stock.quantity
                stock.quantity += line.quantity
                stock.save()
                
                # 2. Actualizar costo promedio
                InventoryService.update_product_costs(
                    product,
                    line.quantity,
                    line.unit_cost
                )
                
                # 3. Recalcular precios (si no está bloqueado)
                if not product.price_locked:
                    PriceCalculator.recalculate_all_prices_for_product(
                        product
                    )
                
                # 4. Registrar movimiento
                StockMovement.objects.create(
                    tenant=reception.tenant,
                    product=product,
                    branch=branch,
                    movement_type='IN_RECEPTION',
                    quantity=line.quantity,
                    previous_stock=previous_stock,
                    new_stock=stock.quantity,
                    reference_type='Reception',
                    reference_id=reception.id,
                    created_by=reception.created_by
                )
            
            # Actualizar estado recepción
            reception.status = 'CONFIRMED'
            reception.confirmed_at = timezone.now()
            reception.save()
    
    @staticmethod
    def update_product_costs(product, new_quantity, new_cost):
        """
        Actualiza costos del producto:
        - Última compra: directo
        - Promedio ponderado: calcula con stock existente
        """
        # Actualizar última compra
        product.cost_last_purchase = new_cost
        
        # Calcular promedio ponderado
        total_stock = product.total_stock
        if total_stock > 0:
            # Valor actual en inventario
            current_value = total_stock * product.cost_average
            # Valor nuevo ingresado
            new_value = new_quantity * new_cost
            # Nuevo promedio
            product.cost_average = (
                (current_value + new_value) / (total_stock + new_quantity)
            )
        else:
            # Si no hay stock, usar nuevo costo
            product.cost_average = new_cost
        
        product.save()
```

---

### 5. Ventas

#### Modelos

```python
# apps/sales/models.py

class Customer(TenantModel):
    """Clientes"""
    name = models.CharField(max_length=200)
    tax_id = models.CharField(max_length=20, blank=True)  # RUT
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    
    # Relación con usuario para portal cliente
    user = models.OneToOneField(
        'users.User',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='customer_profile'
    )
    
    # Lista de precios preferida
    default_price_list = models.ForeignKey(
        'pricing.PriceList',
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )
    
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        db_table = 'customers'
        indexes = [
            models.Index(fields=['tenant', 'is_active']),
        ]

class Sale(TenantModel):
    """Venta"""
    sale_number = models.CharField(max_length=50)
    date = models.DateTimeField(auto_now_add=True)
    
    # Relaciones
    customer = models.ForeignKey(
        Customer,
        on_delete=models.PROTECT,
        related_name='sales'
    )
    branch = models.ForeignKey(
        'inventory.Branch',
        on_delete=models.PROTECT,
        related_name='sales'
    )
    price_list = models.ForeignKey(
        'pricing.PriceList',
        on_delete=models.PROTECT,
        related_name='sales',
        help_text='Lista de precios usada en esta venta'
    )
    
    # Pago
    payment_method = models.CharField(
        max_length=20,
        choices=[
            ('CASH', 'Efectivo'),
            ('CARD', 'Tarjeta'),
            ('TRANSFER', 'Transferencia'),
            ('CREDIT', 'Crédito'),
        ]
    )
    
    # Estado
    status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pendiente'),
            ('PAID', 'Pagada'),
            ('CANCELLED', 'Cancelada'),
        ],
        default='PAID'
    )
    
    # Montos
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2)
    discount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )
    total = models.DecimalField(max_digits=12, decimal_places=2)
    
    # Facturación electrónica SII (Fase 1.5)
    sii_document_type = models.CharField(
        max_length=20,
        blank=True,
        choices=[
            ('BOLETA', 'Boleta Electrónica'),
            ('FACTURA', 'Factura Electrónica'),
        ]
    )
    sii_folio = models.IntegerField(null=True, blank=True)
    sii_dte_xml = models.TextField(blank=True)
    sii_track_id = models.CharField(max_length=50, blank=True)
    sii_status = models.CharField(max_length=20, blank=True)
    
    # Metadata
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='+'
    )
    
    class Meta:
        db_table = 'sales'
        unique_together = [['tenant', 'sale_number']]
        indexes = [
            models.Index(fields=['tenant', 'status']),
            models.Index(fields=['date']),
        ]

class SaleLine(models.Model):
    """Línea de venta"""
    sale = models.ForeignKey(
        Sale,
        on_delete=models.CASCADE,
        related_name='lines'
    )
    product = models.ForeignKey(
        'products.Product',
        on_delete=models.PROTECT
    )
    
    quantity = models.IntegerField()
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    unit_cost = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Para cálculo de margen'
    )
    discount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )
    total = models.DecimalField(max_digits=12, decimal_places=2)
    
    class Meta:
        db_table = 'sale_lines'
    
    @property
    def margin(self):
        """Margen unitario"""
        return self.unit_price - self.unit_cost
    
    @property
    def margin_percentage(self):
        """Porcentaje de margen"""
        if self.unit_cost > 0:
            return ((self.unit_price - self.unit_cost) / self.unit_cost) * 100
        return 0
    
    @property
    def total_margin(self):
        """Margen total de la línea"""
        return self.margin * self.quantity
```

---

## Ecommerce

### API Endpoints Públicos

```python
# apps/ecommerce/urls.py

urlpatterns = [
    path('products/', ProductListView.as_view()),
    path('products/<slug:slug>/', ProductDetailView.as_view()),
    path('categories/', CategoryListView.as_view()),
    path('cart/', CartView.as_view()),
    path('checkout/', CheckoutView.as_view()),
    path('payment/init/', PaymentInitView.as_view()),
    path('payment/confirm/', PaymentConfirmView.as_view()),
]
```

### Frontend Next.js - Estructura

```
frontend/
├── app/
│   ├── (store)/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Home
│   │   ├── productos/
│   │   │   ├── page.tsx                # Lista productos
│   │   │   └── [slug]/
│   │   │       └── page.tsx            # Detalle producto
│   │   ├── carrito/
│   │   │   └── page.tsx                # Carrito
│   │   ├── checkout/
│   │   │   └── page.tsx                # Checkout
│   │   └── pedido/
│   │       └── [id]/
│   │           └── page.tsx            # Confirmación
│   └── api/
│       └── webhook/
│           └── transbank/
│               └── route.ts            # Webhook Transbank
│
├── components/
│   ├── ui/                              # Shadcn components
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGallery.tsx
│   │   └── ProductFilters.tsx
│   ├── cart/
│   │   ├── CartItem.tsx
│   │   └── CartSummary.tsx
│   └── checkout/
│       ├── CheckoutForm.tsx
│       └── PaymentButton.tsx
│
├── lib/
│   ├── api.ts                           # API client
│   ├── transbank.ts                     # Transbank integration
│   ├── cart-store.ts                    # Zustand store
│   └── utils.ts
│
└── public/
    └── images/
```

### Integración Transbank

```typescript
// lib/transbank.ts

import { WebpayPlus } from 'transbank-sdk'

export class TransbankService {
  private webpay: typeof WebpayPlus
  
  constructor() {
    this.webpay = new WebpayPlus.Transaction(
      process.env.NEXT_PUBLIC_TRANSBANK_CODE!,
      process.env.NEXT_PUBLIC_TRANSBANK_KEY!,
      process.env.NEXT_PUBLIC_TRANSBANK_ENV as 'production' | 'integration'
    )
  }
  
  async createTransaction(
    buyOrder: string,
    sessionId: string,
    amount: number,
    returnUrl: string
  ) {
    const response = await this.webpay.create(
      buyOrder,
      sessionId,
      amount,
      returnUrl
    )
    
    return {
      token: response.token,
      url: response.url
    }
  }
  
  async commitTransaction(token: string) {
    return await this.webpay.commit(token)
  }
}
```

---

## Plan Temporal

### Fase 1: MVP Funcional (10-12 semanas)

#### Semana 1-2: Setup + Multi-tenant + Usuarios
- ✅ Configuración proyecto Django + DRF
- ✅ PostgreSQL + Redis en Render
- ✅ Modelos User, Tenant, TenantMembership
- ✅ Middleware tenant por subdomain
- ✅ Sistema de permisos básico
- ✅ API autenticación JWT
- ✅ Django Admin personalizado

#### Semana 3-4: Productos + Listas + Impuestos
- ✅ Modelos Product, Category, ProductImage
- ✅ Modelos Tax, PriceList, ProductPrice
- ✅ Servicio cálculo precios
- ✅ API CRUD productos
- ✅ API CRUD listas de precios
- ✅ Sistema de bloqueo global
- ✅ Upload de imágenes a S3

#### Semana 5-6: Inventario + Proveedores
- ✅ Modelos Branch, Stock, Supplier
- ✅ Modelos Reception, ReceptionLine
- ✅ Modelo StockMovement
- ✅ Servicio confirmación recepciones
- ✅ Actualización automática costos
- ✅ Recálculo automático precios
- ✅ API CRUD inventario

#### Semana 7-8: Ventas (sin factura electrónica)
- ✅ Modelos Customer, Sale, SaleLine
- ✅ Servicio creación ventas
- ✅ Descuento automático stock
- ✅ Cálculo márgenes
- ✅ PDF simple comprobante
- ✅ API ventas

#### Semana 9-10: Ecommerce + Transbank
- ✅ Setup Next.js + Tailwind + Shadcn
- ✅ API pública productos
- ✅ Frontend catálogo
- ✅ Carrito con Zustand
- ✅ Checkout form
- ✅ Integración Transbank
- ✅ Confirmación pedidos

#### Semana 11-12: Reportes + Testing
- ✅ Dashboard general
- ✅ Reporte ventas por período
- ✅ Reporte productos bajo stock
- ✅ Testing unitario (pytest)
- ✅ Testing integración
- ✅ Deploy Render staging

---

### Fase 1.5: Facturación Electrónica (2-3 semanas)

#### Semana 13-14: Integración SII Chile
- ✅ Setup certificado digital
- ✅ Librería python-sii
- ✅ Servicio generación DTE
- ✅ Boletas electrónicas
- ✅ Facturas electrónicas
- ✅ Timbrado y envío SII
- ✅ Tracking estado documentos

#### Semana 15: Testing + Deploy Producción
- ✅ Testing ambiente certificación SII
- ✅ Testing integral con flujo completo
- ✅ Deploy producción Render
- ✅ Configuración DNS
- ✅ SSL certificados
- ✅ Lanzamiento oficial

---

### Fase 2: Escalado (4-6 semanas)

- Método costo "Más Alto"
- Múltiples impuestos por producto
- Bloqueo granular por lista
- Listas manuales
- Rol Manager + permisos avanzados
- Reportes avanzados
- Dominio personalizado + SSL
- Personalización visual ecommerce

---

### Fase 3: Expansión (según demanda)

- Segundo país (Colombia)
- Módulo completo proveedores (OC, cuentas por pagar)
- CRM integrado
- App móvil
- Integraciones terceros
- Analytics avanzado

---

## Estructura de Proyecto

```
ssaio/
├── backend/
│   ├── config/
│   │   ├── settings/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── celery.py
│   │
│   ├── apps/
│   │   ├── core/
│   │   │   ├── models.py
│   │   │   ├── middleware.py
│   │   │   ├── permissions.py
│   │   │   └── managers.py
│   │   │
│   │   ├── users/
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── permissions.py
│   │   │   └── urls.py
│   │   │
│   │   ├── products/
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── admin.py
│   │   │   └── urls.py
│   │   │
│   │   ├── pricing/
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── services.py
│   │   │   └── urls.py
│   │   │
│   │   ├── inventory/
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── services.py
│   │   │   └── urls.py
│   │   │
│   │   ├── suppliers/
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   └── urls.py
│   │   │
│   │   ├── sales/
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── services.py
│   │   │   └── urls.py
│   │   │
│   │   ├── billing/
│   │   │   ├── models.py
│   │   │   ├── sii_service.py
│   │   │   ├── views.py
│   │   │   └── urls.py
│   │   │
│   │   ├── ecommerce/
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── payment_service.py
│   │   │   └── urls.py
│   │   │
│   │   └── reports/
│   │       ├── views.py
│   │       ├── generators.py
│   │       └── urls.py
│   │
│   ├── requirements/
│   │   ├── base.txt
│   │   ├── development.txt
│   │   └── production.txt
│   │
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_products.py
│   │   ├── test_pricing.py
│   │   └── test_sales.py
│   │
│   ├── static/
│   ├── media/
│   ├── locale/
│   ├── manage.py
│   └── README.md
│
├── frontend/
│   ├── app/
│   │   ├── (store)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── productos/
│   │   │   ├── carrito/
│   │   │   ├── checkout/
│   │   │   └── pedido/
│   │   └── api/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── product/
│   │   ├── cart/
│   │   └── checkout/
│   │
│   ├── lib/
│   │   ├── api.ts
│   │   ├── transbank.ts
│   │   ├── cart-store.ts
│   │   └── utils.ts
│   │
│   ├── public/
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── README.md
│
├── docs/
│   ├── api/
│   ├── architecture/
│   ├── deployment/
│   └── development.md
│
├── .github/
│   └── workflows/
│       ├── backend-ci.yml
│       └── frontend-ci.yml
│
└── README.md
```

---

## Características por Fase

### MVP (Fase 1) - Lanzamiento Semana 12

| Módulo | Características |
|--------|-----------------|
| **Multi-tenant** | Solo Chile, subdominios SSAIO |
| **Usuarios** | 4 roles (Owner, Employee, Client, Supplier) |
| **Productos** | Método costo (última/promedio), bloqueo global |
| **Precios** | Hasta 10 listas automáticas, un impuesto |
| **Inventario** | Multi-sucursal, recepciones con proveedor |
| **Ventas** | Sin factura electrónica, PDF simple |
| **Ecommerce** | Completo con Transbank |
| **Reportes** | Dashboard, ventas, stock bajo |

### Fase 1.5 - Semana 15

| Módulo | Características |
|--------|-----------------|
| **Facturación** | Boletas y facturas electrónicas SII Chile |

### Fase 2 - Meses 4-6

| Módulo | Características |
|--------|-----------------|
| **Precios** | Método "Más Alto", múltiples impuestos, bloqueo granular, listas manuales |
| **Usuarios** | Rol Manager, permisos personalizables |
| **Reportes** | Avanzados con exportación |
| **Ecommerce** | Dominio personalizado, personalización visual |

### Fase 3 - Según Demanda

| Módulo | Características |
|--------|-----------------|
| **Multi-país** | Colombia con impuestos y facturación DIAN |
| **Proveedores** | Módulo completo (OC, cuentas por pagar) |
| **CRM** | Gestión completa clientes |
| **Integraciones** | Mercadolibre, marketplaces |
| **Mobile** | App iOS/Android |

---

## Anexos

### A. Requirements Backend

```txt
# requirements/base.txt
Django==5.0.1
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.1
django-cors-headers==4.3.1
django-filter==23.5
drf-spectacular==0.27.0
psycopg2-binary==2.9.9
redis==5.0.1
celery==5.3.6
django-celery-beat==2.5.0
python-decouple==3.8
Pillow==10.2.0
boto3==1.34.34
django-storages==1.14.2
gunicorn==21.2.0
whitenoise==6.6.0
sentry-sdk==1.40.0
requests==2.31.0

# requirements/development.txt
-r base.txt
pytest==7.4.4
pytest-django==4.7.0
pytest-cov==4.1.0
factory-boy==3.3.0
faker==22.2.0
black==23.12.1
flake8==7.0.0
isort==5.13.2
ipython==8.20.0
django-extensions==3.2.3
django-debug-toolbar==4.2.0

# requirements/production.txt
-r base.txt
python-sii==0.1.0
```

### B. package.json Frontend

```json
{
  "name": "ssaio-storefront",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.0.4",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "@tanstack/react-query": "^5.17.9",
    "axios": "^1.6.5",
    "zustand": "^4.4.7",
    "react-hook-form": "^7.49.3",
    "zod": "^3.22.4",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0",
    "transbank-sdk": "^4.0.0"
  },
  "devDependencies": {
    "@types/node": "20.10.6",
    "@types/react": "18.2.46",
    "@types/react-dom": "18.2.18",
    "typescript": "5.3.3",
    "tailwindcss": "3.4.0",
    "postcss": "8.4.32",
    "autoprefixer": "10.4.16",
    "eslint": "8.56.0",
    "eslint-config-next": "14.0.4",
    "prettier": "3.1.1"
  }
}
```

---

**Fin del Roadmap Definitivo SSAIO v1.0**

*Documento generado: 21 de Noviembre 2025*
