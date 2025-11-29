from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from .models import Sale, SaleLine, Customer, PosShift
from apps.inventory.models import Stock, StockMovement
from apps.products.models import Product

class SaleService:
    """Servicio para gestión de ventas"""
    
    @staticmethod
    def create_sale(tenant, user, data):
        """
        Crea una venta:
        1. Valida stock
        2. Crea Venta y Líneas
        3. Descuenta Stock
        4. Registra Movimientos
        """
        branch = data['branch']
        lines_data = data['lines']
        
        with transaction.atomic():
            # 0. Resolver Cliente
            customer = data.get('customer')
            if not customer and 'customer_data' in data:
                c_data = data['customer_data']
                
                # Buscar por email o telefono si existen
                qs = Customer.objects.filter(tenant=tenant)
                existing = None
                if c_data.get('email'):
                    existing = qs.filter(email=c_data['email']).first()
                if not existing and c_data.get('phone'):
                    existing = qs.filter(phone=c_data['phone']).first()
                
                if existing:
                    customer = existing
                else:
                    customer = Customer.objects.create(
                        tenant=tenant,
                        name=c_data['name'],
                        email=c_data.get('email', ''),
                        phone=c_data.get('phone', ''),
                        tax_id=c_data.get('tax_id', ''),
                        is_active=True
                    )

            if not customer:
                # Default Customer (Publico General)
                customer, _ = Customer.objects.get_or_create(
                    tenant=tenant,
                    name="Publico General",
                    defaults={
                        'tax_id': '66666666-6',
                        'email': 'ventas@ssaio.com',
                        'is_active': True
                    }
                )

            # Resolve Shift
            pos_shift = None
            if user:
                pos_shift = PosShift.objects.filter(
                    tenant=tenant,
                    branch=branch,
                    cashier=user,
                    status='OPEN'
                ).first()

            # 1. Crear cabecera
            sale = Sale.objects.create(
                tenant=tenant,
                sale_number=SaleService.generate_sale_number(tenant),
                date=timezone.now(),
                customer=customer,
                branch=branch,
                payment_method=data.get('payment_method', 'CASH'),
                created_by=user,
                pos_shift=pos_shift,
                notes=data.get('notes', '')
            )
            
            total_amount = 0
            
            for line_data in lines_data:
                product = line_data['product']
                quantity = line_data['quantity']
                
                # 2. Validar Stock
                stock = Stock.objects.filter(
                    product=product,
                    branch=branch
                ).first()
                
                print(f"DEBUG: Validating stock for {product.name} (ID: {product.id}) in Branch {branch.name} (ID: {branch.id})")
                if stock:
                    print(f"DEBUG: Stock found: {stock.quantity}")
                else:
                    print(f"DEBUG: No stock record found for this product/branch combination.")
                    # Check if stock exists in ANY branch
                    all_stocks = Stock.objects.filter(product=product)
                    for s in all_stocks:
                        print(f"DEBUG: Stock exists in Branch {s.branch.name} (ID: {s.branch.id}): {s.quantity}")

                current_stock = stock.quantity if stock else 0
                
                if current_stock < quantity:
                    raise ValidationError(
                        f"Stock insuficiente para {product.name}. Disponible: {current_stock}"
                    )
                
                # 3. Crear Línea
                # Usar precio de lista o el enviado (aquí asumimos que viene resuelto o se valida)
                # Para MVP confiamos en el precio enviado, pero idealmente se valida contra PriceList
                unit_price = line_data['unit_price']
                line_total = unit_price * quantity
                
                SaleLine.objects.create(
                    sale=sale,
                    product=product,
                    quantity=quantity,
                    unit_price=unit_price,
                    total=line_total,
                    cost_at_sale=product.cost_average # Snapshot del costo
                )
                
                total_amount += line_total
                
                # 4. Descontar Stock
                stock.quantity -= quantity
                stock.save()
                
                # 5. Registrar Movimiento
                StockMovement.objects.create(
                    tenant=tenant,
                    product=product,
                    branch=branch,
                    movement_type='OUT_SALE',
                    quantity=-quantity, # Negativo para salida
                    previous_stock=current_stock,
                    new_stock=stock.quantity,
                    reference_type='Sale',
                    reference_id=sale.id,
                    created_by=user
                )
            
            # Actualizar totales venta
            sale.subtotal = total_amount # Asumiendo neto por ahora
            sale.total = total_amount # + impuestos si aplica
            sale.save()
            
            return sale

    @staticmethod
    def generate_sale_number(tenant):
        # Simple generador incremental
        last_sale = Sale.objects.filter(tenant=tenant).order_by('-id').first()
        if last_sale:
            last_number = int(last_sale.sale_number.split('-')[-1])
            return f"SALE-{last_number + 1:06d}"
        return "SALE-000001"
