import pytest
from rest_framework.test import APIClient
from apps.users.models import User, Tenant, TenantMembership
from apps.products.models import Category

@pytest.fixture
def category(db, tenant):
    return Category.objects.create(
        tenant=tenant,
        name="Test Category",
        slug="test-category"
    )

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def tenant_owner(db):
    return User.objects.create_user(
        email="owner@test.com",
        password="password123",
        first_name="Owner",
        last_name="User"
    )

@pytest.fixture
def tenant(db, tenant_owner):
    return Tenant.objects.create(
        name="Test Tenant",
        slug="test-tenant",
        subdomain="test",
        owner=tenant_owner
    )

@pytest.fixture
def user(db, tenant):
    user = User.objects.create_user(
        email="user@test.com",
        password="password123",
        first_name="Test",
        last_name="User"
    )
    TenantMembership.objects.create(
        user=user,
        tenant=tenant,
        role='EMPLOYEE'
    )
    return user

@pytest.fixture
def owner(db, tenant, tenant_owner):
    # Create membership for the owner
    TenantMembership.objects.create(
        user=tenant_owner,
        tenant=tenant,
        role='OWNER'
    )
    return tenant_owner
