import pytest
from decimal import Decimal
from apps.pricing.services import PriceCalculator
from apps.products.models import Product
from apps.pricing.models import PriceList, Tax

@pytest.mark.django_db
class TestPriceCalculator:
    
    @pytest.fixture
    def tax(self, tenant):
        return Tax.objects.create(
            tenant=tenant,
            name="IVA",
            code="IVA_19",
            percentage=19.0,
            is_default=True
        )

    @pytest.fixture
    def price_list(self, tenant):
        return PriceList.objects.create(
            tenant=tenant,
            name="General",
            code="GEN",
            percentage=30.0,
            rounding_type='NONE',
            is_default=True
        )

    @pytest.fixture
    def product(self, tenant, tax, category):
        return Product.objects.create(
            tenant=tenant,
            name="Test Product",
            sku="TEST-001",
            cost_last_purchase=1000,
            tax=tax,
            category=category,
            slug="test-product-001"
        )

    def test_calculate_price_basic(self, product, price_list):
        # Cost: 1000
        # Tax (19%): 190
        # Net + Tax: 1190
        # Margin (30%): 1190 * 0.30 = 357
        # Total: 1190 + 357 = 1547
        
        price = PriceCalculator.calculate_price(product, price_list)
        assert price == Decimal('1547.00')

    def test_calculate_price_rounding_990(self, product, price_list):
        price_list.rounding_type = 'ENDING_990'
        price_list.save()
        
        price = PriceCalculator.calculate_price(product, price_list)
        # 1547 -> 1990
        assert str(price).endswith('990.00')

    def test_calculate_price_no_tax(self, product, price_list):
        product.tax = None
        product.save()
        
        # Cost: 1000
        # Tax: 0
        # Cost + Tax: 1000
        # Margin (30%): 300
        # Total: 1300
        
        price = PriceCalculator.calculate_price(product, price_list)
        assert price == Decimal('1300.00')
