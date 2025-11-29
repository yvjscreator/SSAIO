from django.db import models
from apps.core.models import TenantModel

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
    due_date = models.DateField(null=True, blank=True, verbose_name='Fecha de Vencimiento')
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
    total_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    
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
    
    line_type = models.CharField(
        max_length=20,
        choices=[
            ('NORMAL', 'Normal'),
            ('GIFT', 'Bonificación/Regalo'),
            ('MISSING', 'Faltante'),
        ],
        default='NORMAL'
    )
    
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
        related_name='+',
        null=True,
        blank=True
    )
    
    class Meta:
        db_table = 'stock_movements'
        indexes = [
            models.Index(fields=['tenant', 'product']),
            models.Index(fields=['created_at']),
        ]
