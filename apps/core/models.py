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
    
    objects = models.Manager() # Default manager
    # tenant_objects = TenantManager() # Will be added after circular import resolution if needed, or just use default with middleware
    
    class Meta:
        abstract = True
        indexes = [
            models.Index(fields=['tenant']),
        ]

class StoreConfig(TenantModel):
    """Configuración cosmética de la tienda (E-commerce)"""
    # Layout
    layout_home = models.CharField(max_length=50, default='GRID', choices=[
        ('GRID', 'Cuadrícula Clásica'),
        ('SLIDER_HERO', 'Slider + Destacados'),
        ('MINIMAL', 'Minimalista'),
    ])
    layout_menu = models.CharField(max_length=50, default='TOP', choices=[
        ('TOP', 'Menú Superior'),
        ('SIDE', 'Menú Lateral'),
    ])
    layout_product = models.CharField(max_length=50, default='CLASSIC', choices=[
        ('CLASSIC', 'Clásico'),
        ('MODERN', 'Moderno'),
        ('MINIMAL', 'Minimalista'),
        ('GALLERY', 'Galería'),
    ])

    # Información de Contacto (Específica de la tienda)
    description = models.TextField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    address = models.CharField(max_length=200, blank=True)

    # Redes Sociales
    social_facebook = models.URLField(blank=True)
    social_instagram = models.URLField(blank=True)
    social_whatsapp = models.CharField(max_length=50, blank=True)
    social_tiktok = models.URLField(blank=True)
    
    # Branding
    primary_color = models.CharField(max_length=7, default='#000000')
    secondary_color = models.CharField(max_length=7, default='#ffffff')
    
    # Contenido
    banners = models.JSONField(default=list, blank=True)
    sections = models.JSONField(default=list, blank=True)
    menu = models.JSONField(default=list, blank=True)
    
    class Meta:
        db_table = 'store_configs'
        verbose_name = 'Configuración de Tienda'
        verbose_name_plural = 'Configuraciones de Tienda'

    def __str__(self):
        return f"Config Store: {self.tenant}"
