import pytest
from decimal import Decimal
from apps.sales.services import SaleService
from apps.sales.models import Sale, SaleLine, Customer
from apps.products.models import Product
from apps.inventory.models import Stock, Branch

@pytest.mark.django_db
class TestSaleService:
    
    @pytest.fixture
    def branch(self, tenant):
        return Branch.objects.create(
            tenant=tenant,
            name="Main Branch",
            code="MAIN",
            is_main=True,
            address="123 Main St",
            city="Santiago"
        )

    @pytest.fixture
    def product(self, tenant, branch, category):
        product = Product.objects.create(
            tenant=tenant,
            name="Test Product",
            sku="TEST-SALE-001",
            cost_last_purchase=1000,
            cost_average=1000,
            category=category,
            slug="test-sale-001"
        )
        # Add stock
        Stock.objects.create(
            product=product,
            branch=branch,
            quantity=100
        )
        return product

    @pytest.fixture
    def customer(self, tenant):
        return Customer.objects.create(
            tenant=tenant,
            name="Test Customer",
            email="customer@test.com",
            tax_id="1-9"
        )

    def test_create_sale_basic(self, tenant, user, branch, product, customer):
        data = {
            'branch': branch,
            'customer': customer,
            'payment_method': 'CASH',
            'lines': [
                {
                    'product': product,
                    'quantity': 2,
                    'unit_price': 2000
                }
            ]
        }
        
        sale = SaleService.create_sale(tenant, user, data)
        
        # Verify Sale
        assert sale.total == 4000 # 2 * 2000
        assert sale.status == 'COMPLETED'
        
        # Verify Stock Deduction
        stock = Stock.objects.get(product=product, branch=branch)
        assert stock.quantity == 98 # 100 - 2

    def test_create_sale_insufficient_stock(self, tenant, user, branch, product, customer):
        data = {
            'branch': branch,
            'customer': customer,
            'payment_method': 'CASH',
            'lines': [
                {
                    'product': product,
                    'quantity': 101, # More than 100
                    'unit_price': 2000
                }
            ]
        }
        
        with pytest.raises(Exception) as excinfo:
            SaleService.create_sale(tenant, user, data)
        
        assert "stock insuficiente" in str(excinfo.value).lower()
