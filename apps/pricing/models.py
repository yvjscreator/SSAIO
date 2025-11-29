from django.db import models
from apps.core.models import TenantModel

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
            ('TENS', 'Decenas (ej: 1234 -> 1230)'),
            ('HUNDREDS', 'Centenas (ej: 1234 -> 1200)'),
            ('ENDING_90', 'Terminación 90 (ej: 1234 -> 1290)'),
            ('ENDING_990', 'Terminación 990 (ej: 1234 -> 1990)'),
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
