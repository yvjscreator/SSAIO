from django.db import models
from apps.core.models import TenantModel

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
    
    def __str__(self):
        return self.name

class Product(TenantModel):
    """Producto con configuración avanzada"""
    # Identificación
    sku = models.CharField(max_length=100)
    barcode = models.CharField(max_length=100, blank=True)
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

    # Unidades por caja (para recepciones)
    units_per_box = models.IntegerField(
        default=1,
        help_text='Cantidad de unidades que vienen en una caja/bulto'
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
