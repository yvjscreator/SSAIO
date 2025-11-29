from django.db import transaction
from django.utils import timezone
from .models import Stock, StockMovement
from apps.pricing.services import PriceCalculator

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
        
        with transaction.atomic():
            for line in reception.lines.all():
                product = line.product
                branch = reception.branch
                
                # Skip stock update for MISSING items
                if line.line_type == 'MISSING':
                    continue

                # 1. Obtener o crear stock
                stock, created = Stock.objects.get_or_create(
                    product=product,
                    branch=branch,
                    defaults={'quantity': 0}
                )
                
                previous_stock = stock.quantity
                stock.quantity += line.quantity
                stock.save()
                
                # 2. Actualizar costo promedio (Only for NORMAL items, GIFTS usually have 0 cost but affect average)
                # If it's a GIFT with 0 cost, it will lower the average cost, which is correct.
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
                    created_by=reception.created_by,
                    notes=f"Tipo: {line.get_line_type_display()}"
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
        # Nota: El stock ya fue actualizado en el paso anterior, así que total_stock incluye new_quantity
        total_stock = product.total_stock
        
        if total_stock > 0:
            # Stock anterior
            previous_stock = total_stock - new_quantity
            
            if previous_stock > 0:
                # Valor del stock anterior
                current_value = previous_stock * product.cost_average
                # Valor nuevo ingresado
                new_value = new_quantity * new_cost
                # Nuevo promedio
                product.cost_average = (current_value + new_value) / total_stock
            else:
                 # Si no había stock anterior (o era negativo), el promedio es el nuevo costo
                 product.cost_average = new_cost
        else:
            # Si el stock total es 0 o negativo, usar nuevo costo
            product.cost_average = new_cost
        
        product.save()
