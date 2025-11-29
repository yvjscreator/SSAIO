from decimal import Decimal
import math
from django.utils import timezone
from .models import ProductPrice, PriceList

class PriceCalculator:
    """Servicio para calcular precios según configuración"""
    
    @staticmethod
    def calculate_price(product, price_list):
        """
        Calcula precio final para un producto en una lista
        
        Lógica:
        1. Verificar si precio está bloqueado -> retornar precio actual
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
        # Si el producto tiene impuesto específico, usarlo. Si no, buscar el default del tenant.
        tax = product.tax
        if not tax:
            tax = product.tenant.tax_set.filter(is_default=True).first()
        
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
        price = float(price)
        
        if rounding_type == 'NONE':
            return Decimal(price)
        
        elif rounding_type == 'TENS':
            return Decimal(math.floor(price / 10) * 10)
        
        elif rounding_type == 'HUNDREDS':
            return Decimal(math.floor(price / 100) * 100)
        
        elif rounding_type == 'ENDING_90':
            hundreds = math.floor(price / 100) * 100
            return Decimal(hundreds + 90)
        
        elif rounding_type == 'ENDING_990':
            thousands = math.floor(price / 1000) * 1000
            return Decimal(thousands + 990)
        
        return Decimal(price)
    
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
