import pytest
from apps.sii.dte import DTEGenerator
from apps.sales.models import Sale, SaleLine, Customer
from apps.products.models import Product
from apps.users.models import Tenant
from decimal import Decimal

@pytest.mark.django_db
class TestDTEGenerator:
    def test_generate_xml_structure(self, tenant, user):
        # Setup Tenant
        tenant.tax_id = '76123456-7'
        tenant.name = 'Empresa Test SpA'
        tenant.business_activity = 'Venta de Software'
        tenant.economic_activity_code = '620100'
        tenant.address = 'Av. Providencia 1234'
        tenant.commune = 'Providencia'
        tenant.save()
        
        # Create Customer
        customer = Customer.objects.create(
            tenant=tenant,
            name="Cliente Test",
            tax_id="1-9",
            address="Calle Cliente 123",
            city="Santiago"
        )
        
        # Create Branch (needed for Sale)
        from apps.inventory.models import Branch
        branch = Branch.objects.create(
            tenant=tenant,
            name="Sucursal Test",
            code="TEST",
            address="Direccion Test",
            city="Santiago"
        )
        
        # Create Price List (needed for Sale)
        from apps.pricing.models import PriceList
        price_list = PriceList.objects.create(
            tenant=tenant,
            name="Lista Test",
            code="LIST1",
            percentage=30
        )

        # Create Sale
        from django.utils import timezone
        sale = Sale.objects.create(
            tenant=tenant,
            sale_number='1001',
            date=timezone.now(),
            customer=customer,
            branch=branch,
            price_list=price_list,
            payment_method='CASH',
            status='PAID',
            subtotal=1000,
            tax_amount=190,
            total=1190,
            sii_document_type='BOLETA',
            sii_folio=1,
            created_by=user
        )
        
        # Create Category
        from apps.products.models import Category
        category = Category.objects.create(
            tenant=tenant,
            name="Cat Test",
            slug="cat-test"
        )
        
        # Create Product and Line
        product = Product.objects.create(
            tenant=tenant,
            name='Producto Test',
            sku='PROD-001',
            slug='prod-001',
            category=category
        )

        SaleLine.objects.create(
            sale=sale,
            product=product,
            quantity=1,
            unit_price=1190,
            cost_at_sale=500,
            total=1190
        )
        
        # Execute
        generator = DTEGenerator(sale, certificate=None)
        xml_content = generator.generate_xml()
        
        # Verify
        assert b'<?xml' in xml_content
        assert b'<DTE version="1.0">' in xml_content
        assert b'<TipoDTE>39</TipoDTE>' in xml_content
        assert b'<RUTEmisor>76123456-7</RUTEmisor>' in xml_content
        assert b'<RznSoc>Empresa Test SpA</RznSoc>' in xml_content
        assert b'<NmbItem>Producto Test</NmbItem>' in xml_content
        assert b'<MntTotal>1190</MntTotal>' in xml_content
