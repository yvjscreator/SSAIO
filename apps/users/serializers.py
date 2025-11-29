from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import TenantMembership

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'phone', 'is_active']
        read_only_fields = ['email', 'is_active']

class TenantMembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = TenantMembership
        fields = ['id', 'user', 'role', 'is_active', 'joined_at', 'invited_at']
        read_only_fields = ['joined_at', 'invited_at']

class UserInviteSerializer(serializers.Serializer):
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    role = serializers.ChoiceField(choices=[
        ('OWNER', 'Dueño'),
        ('EMPLOYEE', 'Empleado'),
    ])

class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import Tenant
        model = Tenant
        fields = [
            'id', 'name', 'slug', 'subdomain', 'custom_domain',
            'legal_name', 'fantasy_name', 'tax_id', 'logo', 'icon',
            'country', 'currency', 'timezone',
            'plan', 'is_active'
        ]
        read_only_fields = ['slug', 'plan', 'is_active']

class UserBranchAssignmentSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    
    class Meta:
        from .models import UserBranchAssignment
        model = UserBranchAssignment
        fields = ['id', 'branch', 'branch_name', 'is_default']

class MeSerializer(serializers.ModelSerializer):
    branch_assignments = UserBranchAssignmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'branch_assignments', 'is_staff', 'is_superuser']
