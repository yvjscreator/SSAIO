import pytest
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User, Tenant, TenantMembership
from apps.pricing.models import Tax

@pytest.mark.django_db
class TestProductLifecycleIntegration:
    
    @pytest.fixture
    def api_client(self):
        return APIClient()

    @pytest.fixture
    def tenant_setup(self, settings):
        settings.ALLOWED_HOSTS = ['*']
        user = User.objects.create_user(
            email="admin@products.com",
            password="password123",
            first_name="Admin",
            last_name="Product"
        )
        tenant = Tenant.objects.create(
            name="Product Tenant",
            slug="product-tenant",
            subdomain="products",
            owner=user
        )
        TenantMembership.objects.create(
            user=user,
            tenant=tenant,
            role='OWNER'
        )
        # Default Tax
        Tax.objects.create(
            tenant=tenant,
            name="IVA",
            code="IVA_19",
            percentage=19.0,
            is_default=True
        )
        return {
            "user": user,
            "tenant": tenant,
            "password": "password123"
        }

    def test_product_lifecycle(self, api_client, tenant_setup):
        """
        Test Product Lifecycle:
        1. Login
        2. Create Category
        3. Create Product
        4. List Products
        """
        
        # 1. Login
        login_resp = api_client.post('/api/users/token/', {
            'email': tenant_setup['user'].email,
            'password': tenant_setup['password']
        })
        assert login_resp.status_code == status.HTTP_200_OK
        token = login_resp.data['access']
        
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        host_header = 'products.localhost'
        
        # 2. Create Category
        category_data = {
            "name": "Electronics",
            "slug": "electronics"
        }
        cat_resp = api_client.post(
            '/api/products/categories/',
            category_data,
            HTTP_HOST=host_header,
            format='json'
        )
        assert cat_resp.status_code == status.HTTP_201_CREATED
        category_id = cat_resp.data['id']
        
        # 3. Create Product
        product_data = {
            "name": "Laptop",
            "sku": "LAP-001",
            "category": category_id,
            "cost_last_purchase": 500000,
            "price": 800000, 
            "tax_id": None 
        }
        
        prod_resp = api_client.post(
            '/api/products/products/',
            product_data,
            HTTP_HOST=host_header,
            format='json'
        )
        
        assert prod_resp.status_code == status.HTTP_201_CREATED
        assert prod_resp.data['name'] == "Laptop"
        assert prod_resp.data['sku'] == "LAP-001"
        
        # 4. List Products
        list_resp = api_client.get(
            '/api/products/products/',
            HTTP_HOST=host_header
        )
        assert list_resp.status_code == status.HTTP_200_OK
        assert isinstance(list_resp.data, list)
        assert len(list_resp.data) >= 1
        assert list_resp.data[0]['sku'] == "LAP-001"
