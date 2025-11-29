from django.db import models
from apps.core.models import TenantModel

class Customer(TenantModel):
    """Clientes"""
    name = models.CharField(max_length=200)
    tax_id = models.CharField(max_length=20, blank=True)  # RUT/DNI
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        db_table = 'customers'
        indexes = [
            models.Index(fields=['tenant', 'name']),
            models.Index(fields=['tenant', 'tax_id']),
        ]
    
    def __str__(self):
        return self.name

class PosShift(TenantModel):
    """Turno de Caja (POS Shift)"""
    branch = models.ForeignKey(
        'inventory.Branch',
        on_delete=models.PROTECT,
        related_name='shifts'
    )
    cashier = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='shifts'
    )
    
    opened_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    
    opening_cash = models.DecimalField(max_digits=12, decimal_places=2)
    closing_cash = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    
    # Calculated fields at closure
    system_total = models.DecimalField(max_digits=12, decimal_places=2, default=0, help_text="Total esperado por sistema")
    difference = models.DecimalField(max_digits=12, decimal_places=2, default=0, help_text="Diferencia (Real - Sistema)")
    
    status = models.CharField(
        max_length=20,
        choices=[
            ('OPEN', 'Abierto'),
            ('CLOSED', 'Cerrado'),
        ],
        default='OPEN'
    )
    
    notes = models.TextField(blank=True)
    
    class Meta:
        db_table = 'pos_shifts'
        indexes = [
            models.Index(fields=['tenant', 'branch', 'status']),
            models.Index(fields=['tenant', 'cashier']),
        ]

    def __str__(self):
        return f"Shift #{self.id} - {self.cashier} ({self.status})"

class Sale(TenantModel):
    """Venta / Pedido"""
    sale_number = models.CharField(max_length=50, unique=True)
    date = models.DateTimeField()
    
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

    pos_shift = models.ForeignKey(
        PosShift,
        on_delete=models.PROTECT,
        related_name='sales',
        null=True,
        blank=True
    )
    
    # Estado
    status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pendiente'),
            ('COMPLETED', 'Completada'),
            ('CANCELLED', 'Anulada'),
        ],
        default='COMPLETED'
    )
    
    # Totales
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    
    # Pago
    payment_method = models.CharField(
        max_length=20,
        choices=[
            ('CASH', 'Efectivo'),
            ('CARD', 'Tarjeta'),
            ('TRANSFER', 'Transferencia'),
            ('CREDIT', 'Crédito'),
        ],
        default='CASH'
    )
    
    # Lista de precios usada
    price_list = models.ForeignKey(
        'pricing.PriceList',
        on_delete=models.PROTECT,
        related_name='sales',
        null=True,
        blank=True
    )
    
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
        related_name='sales',
        null=True,
        blank=True
    )
    
    class Meta:
        db_table = 'sales'
        indexes = [
            models.Index(fields=['tenant', 'status']),
        ]
        permissions = [
            ("can_change_pricelist", "Can change price list in POS"),
            ("can_apply_manual_discount", "Can apply manual discount in POS"),
        ]
    
    def __str__(self):
        return f"#{self.sale_number} - {self.customer.name}"

class SaleLine(models.Model):
    """Detalle de venta"""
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
    total = models.DecimalField(max_digits=12, decimal_places=2)
    
    # Snapshot de costo para cálculo de margen histórico
    cost_at_sale = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Costo promedio al momento de la venta'
    )
    
    class Meta:
        db_table = 'sale_lines'

class CashMovement(TenantModel):
    """Movimientos de caja (Ingresos/Egresos)"""
    pos_shift = models.ForeignKey(
        PosShift,
        on_delete=models.PROTECT,
        related_name='movements'
    )
    
    type = models.CharField(
        max_length=10,
        choices=[
            ('IN', 'Ingreso'),
            ('OUT', 'Egreso'),
        ]
    )
    
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    reason = models.CharField(max_length=255)
    
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='cash_movements'
    )
    
    class Meta:
        db_table = 'cash_movements'
        indexes = [
            models.Index(fields=['tenant', 'pos_shift']),
        ]
        
    def __str__(self):
        return f"{self.type} - {self.amount} ({self.reason})"

class PaymentMethod(TenantModel):
    """Métodos de pago configurables por Tenant"""
    name = models.CharField(max_length=50)
    code = models.CharField(max_length=20) # CASH, CARD, etc.
    type = models.CharField(
        max_length=20,
        choices=[
            ('CASH', 'Efectivo'),
            ('CARD', 'Tarjeta'),
            ('TRANSFER', 'Transferencia'),
            ('OTHER', 'Otro'),
        ]
    )
    is_active = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)
    
    
    class Meta:
        db_table = 'payment_methods'
        unique_together = [['tenant', 'code']]
        
    def __str__(self):
        return self.name
