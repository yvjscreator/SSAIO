from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from .models import TenantMembership
from .serializers import TenantMembershipSerializer, UserInviteSerializer
from .permissions import IsTenantOwnerOrEmployee

User = get_user_model()

class TenantMembershipViewSet(viewsets.ModelViewSet):
    serializer_class = TenantMembershipSerializer
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get_queryset(self):
        # Return memberships for the current tenant
        if getattr(self.request, 'tenant', None):
            return TenantMembership.objects.filter(tenant=self.request.tenant)
        return TenantMembership.objects.none()
    
    @action(detail=False, methods=['post'])
    def invite(self, request):
        serializer = UserInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        first_name = serializer.validated_data['first_name']
        last_name = serializer.validated_data['last_name']
        role = serializer.validated_data['role']
        tenant = request.tenant
        
        # Check if user already exists
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'first_name': first_name,
                'last_name': last_name,
                'username': email, # AbstractUser requires username
                'is_active': True # Auto-activate for now (MVP)
            }
        )
        
        if created:
            user.set_unusable_password() # User needs to set password later
            user.save()
            
        # Check if already a member
        if TenantMembership.objects.filter(tenant=tenant, user=user).exists():
            return Response(
                {'error': 'El usuario ya es miembro de esta organización'},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Create membership
        membership = TenantMembership.objects.create(
            tenant=tenant,
            user=user,
            role=role
        )
        
        # TODO: Send invitation email
        
        return Response(
            TenantMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED
        )

class TenantView(APIView):
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get(self, request):
        from .serializers import TenantSerializer
        serializer = TenantSerializer(request.tenant)
        return Response(serializer.data)
    
    def patch(self, request):
        from .serializers import TenantSerializer
        serializer = TenantSerializer(request.tenant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

class MeView(APIView):
    permission_classes = [IsTenantOwnerOrEmployee]
    
    def get(self, request):
        from .serializers import MeSerializer
        serializer = MeSerializer(request.user)
        return Response(serializer.data)
