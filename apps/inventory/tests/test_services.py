import pytest
from decimal import Decimal
from apps.inventory.services import InventoryService
from apps.inventory.models import Reception, ReceptionLine, Stock, StockMovement, Branch, Supplier
from apps.products.models import Product

@pytest.mark.django_db
class TestInventoryService:
    
    @pytest.fixture
    def branch(self, tenant):
        return Branch.objects.create(
            tenant=tenant,
            name="Main Branch",
            code="MAIN",
            address="123 Main St",
            is_main=True
        )

    @pytest.fixture
    def supplier(self, tenant):
        return Supplier.objects.create(
            tenant=tenant,
            tax_id="76.123.456-7",
            name="Test Supplier",
            email="supplier@test.com"
        )

    @pytest.fixture
    def product(self, tenant, category):
        return Product.objects.create(
            tenant=tenant,
            name="Test Product",
            sku="TEST-INV-001",
            cost_last_purchase=0,
            cost_average=0,
            category=category,
            slug="test-inv-001"
        )

    @pytest.fixture
    def reception(self, tenant, branch, supplier, user):
        return Reception.objects.create(
            tenant=tenant,
            branch=branch,
            supplier=supplier,
            date="2023-01-01",
            reception_number="123",
            delivery_guide="GUIDE-123",
            status="DRAFT",
            created_by=user
        )

    def test_confirm_reception(self, reception, product):
        # Add line to reception
        ReceptionLine.objects.create(
            reception=reception,
            product=product,
            quantity=10,
            unit_cost=5000,
            total=50000
        )
        
        # Confirm reception
        InventoryService.confirm_reception(reception)
        
        # Verify Status
        reception.refresh_from_db()
        assert reception.status == 'CONFIRMED'
        assert reception.confirmed_at is not None
        
        # Verify Stock
        stock = Stock.objects.get(product=product, branch=reception.branch)
        assert stock.quantity == 10
        
        # Verify Product Cost
        product.refresh_from_db()
        assert product.cost_last_purchase == 5000
        assert product.cost_average == 5000 # First purchase
        
        # Verify Movement
        movement = StockMovement.objects.filter(
            reference_id=reception.id,
            reference_type='Reception'
        ).first()
        assert movement is not None
        assert movement.quantity == 10
        assert movement.movement_type == 'IN_RECEPTION'

    def test_confirm_reception_average_cost(self, reception, product, branch):
        # Setup initial stock and cost
        Stock.objects.create(product=product, branch=branch, quantity=10)
        product.cost_average = 1000
        product.save()
        
        # Add line: 10 units @ 2000
        ReceptionLine.objects.create(
            reception=reception,
            product=product,
            quantity=10,
            unit_cost=2000,
            total=20000
        )
        
        InventoryService.confirm_reception(reception)
        
        # Verify Cost Average
        # (10 * 1000 + 10 * 2000) / 20 = 30000 / 20 = 1500
        product.refresh_from_db()
        assert product.cost_average == 1500
