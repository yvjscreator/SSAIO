import os
import django
import sys

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()


from apps.users.models import User, Tenant
from apps.inventory.models import Branch
from apps.sales.models import PosShift, Sale, Customer
from apps.sales.services import SaleService
from django.utils import timezone
from decimal import Decimal

def run():
    print("Testing PosShift Logic...")
    
    # Clean up previous runs
    Sale.objects.all().delete()
    PosShift.objects.all().delete()
    
    # 1. Setup Data
    # Create User first (Owner)
    user, _ = User.objects.get_or_create(email="cashier@test.com", defaults={'is_active': True})
    
    # Create Tenant with owner
    tenant, _ = Tenant.objects.get_or_create(
        name="Test Tenant", 
        subdomain="test", 
        defaults={'owner': user, 'slug': 'test'}
    )
    
    branch, _ = Branch.objects.get_or_create(name="Main Branch", tenant=tenant, defaults={'address': '123 Main St'})
    customer, _ = Customer.objects.get_or_create(name="Walk-in", tenant=tenant)
    
    # 2. Open Shift
    print("Opening Shift...")
    shift = PosShift.objects.create(
        tenant=tenant,
        branch=branch,
        cashier=user,
        opening_cash=Decimal('10000.00'),
        status='OPEN'
    )
    print(f"Shift opened: {shift}")
    
    # Create Product and Stock for Service
    from apps.products.models import Product, Category
    from apps.inventory.models import Stock
    
    category, _ = Category.objects.get_or_create(name="Test Cat", tenant=tenant)
    product, _ = Product.objects.get_or_create(name="Test Product", tenant=tenant, defaults={'category': category})
    stock, _ = Stock.objects.get_or_create(product=product, branch=branch, defaults={'quantity': 100})
    stock.quantity = 100
    stock.save()

    # 3. Create Sale linked to Shift via Service
    print("Creating Sale via Service...")
    sale_data = {
        'branch': branch,
        'customer': customer,
        'payment_method': 'CASH',
        'lines': [
            {
                'product': product,
                'quantity': 1,
                'unit_price': Decimal('5000.00')
            }
        ]
    }
    
    sale = SaleService.create_sale(tenant, user, sale_data)
    
    print(f"Sale created: {sale.total} linked to shift {sale.pos_shift.id if sale.pos_shift else 'None'}")
    
    if sale.pos_shift != shift:
        print("ERROR: Sale not linked to shift!")
        return
    
    # 4. Close Shift Logic (Simulating ViewSet logic)
    print("Closing Shift...")
    closing_cash = Decimal('15000.00') # 10000 opening + 5000 sale
    
    sales_total = shift.sales.filter(status='COMPLETED').aggregate(
        total=django.db.models.Sum('total')
    )['total'] or 0
    
    print(f"Sales Total: {sales_total}")
    
    shift.closing_cash = closing_cash
    shift.system_total = sales_total
    shift.difference = float(closing_cash) - float(sales_total) - float(shift.opening_cash) # Wait, logic in viewset was closing - sales. It should be closing - (opening + sales) usually? 
    # Let's check the logic I wrote in ViewSet: 
    # shift.difference = float(closing_cash) - float(sales_total)
    # Ah, usually "system total" is just sales, or sales + opening?
    # If system_total = sales_total, then difference = closing - (opening + sales).
    # My viewset logic: difference = closing - sales. This implies closing cash includes ONLY sales? No, usually closing cash is everything in drawer.
    # So difference should be: closing_cash - (opening_cash + sales_total).
    
    # I need to fix the ViewSet logic.
    
    expected_total = float(shift.opening_cash) + float(sales_total)
    shift.difference = float(closing_cash) - expected_total
    
    shift.closed_at = timezone.now()
    shift.status = 'CLOSED'
    shift.save()
    
    print(f"Shift Closed. Difference: {shift.difference}")
    print("Test Complete.")

if __name__ == '__main__':
    run()
