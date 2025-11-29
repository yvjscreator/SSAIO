import pytest
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User, Tenant, TenantMembership

from django.test import override_settings

@pytest.mark.django_db
class TestAuthIntegration:
    
    @pytest.fixture
    def api_client(self):
        return APIClient()

    @pytest.fixture
    def tenant_data(self):
        return {
            "name": "Integration Tenant",
            "slug": "integration-tenant",
            "subdomain": "integration",
            "owner_email": "admin@integration.com"
        }

    @pytest.fixture
    def user_password(self):
        return "securepassword123"

    def test_full_auth_flow(self, api_client, tenant_data, user_password, settings):
        """
        Test the complete authentication flow:
        1. Create User and Tenant (Setup)
        2. Login to get Token
        3. Verify Token access to protected endpoint
        """
        settings.ALLOWED_HOSTS = ['*']
        
        # 1. Setup: Create User and Tenant manually (simulating registration or seed)
        user = User.objects.create_user(
            email=tenant_data["owner_email"],
            password=user_password,
            first_name="Admin",
            last_name="User"
        )
        
        tenant = Tenant.objects.create(
            name=tenant_data["name"],
            slug=tenant_data["slug"],
            subdomain=tenant_data["subdomain"],
            owner=user
        )
        
        TenantMembership.objects.create(
            user=user,
            tenant=tenant,
            role='OWNER'
        )
        
        # 2. Login
        login_url = '/api/users/token/'
        login_data = {
            'email': tenant_data["owner_email"],
            'password': user_password
        }
        
        # Set the host header to match the tenant subdomain
        # Assuming the middleware uses the Host header to identify the tenant
        # In local dev it might be 'integration.localhost:8000' or just check subdomain logic
        # Let's look at how middleware identifies tenant. Usually it's subdomain.
        
        # For the login endpoint, it might be global or tenant-specific.
        # Let's assume global login for now, or tenant-specific.
        # If global, we get a token.
        
        response = api_client.post(login_url, login_data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
        assert 'refresh' in response.data
        
        access_token = response.data['access']
        
        # 3. Verify Access to Protected Endpoint
        # We need an endpoint that requires authentication.
        # Let's use a simple one, e.g., getting the user profile or list of products.
        # We'll try listing products (even if empty)
        
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        
        # We must set the Tenant header or Host for the middleware to pick up the tenant
        # If using django-tenant-schemas or similar, it's Host.
        # Let's try setting HTTP_HOST.
        
        products_url = '/api/products/products/' 
        # Note: The URL structure might be /api/products/ or just /products/ depending on urls.py
        # Let's assume /products/ based on previous context.
        
        # We need to simulate the request coming to 'integration.localhost'
        # The test client allows setting headers.
        
        response_protected = api_client.get(
            products_url, 
            HTTP_HOST='integration.localhost' 
        )
        
        # Should be 200 OK (empty list) or 403 if permissions fail
        # If auth works, it should be 200.
        
        assert response_protected.status_code == status.HTTP_200_OK
