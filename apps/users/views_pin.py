from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password

User = get_user_model()

class VerifyPinView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        pin = request.data.get('pin')
        permission = request.data.get('permission')
        
        if not pin:
            return Response({'valid': False, 'error': 'PIN required'})
            
        # Find user with this PIN (in current tenant context ideally, but User is global)
        # For MVP, we check if ANY user has this PIN and has the permission
        # In production, this should be scoped to the tenant's staff
        
        # Since PIN is hashed, we can't filter by it directly if using standard hashing
        # But if we treat it like a password, we need to find the user first.
        # This implies the supervisor must identify themselves OR we iterate (bad).
        
        # Alternative: The user enters their email AND PIN? Or just PIN?
        # If just PIN, it must be unique or we try to match against all staff in tenant.
        
        # For this implementation, let's assume we check against the current user's tenant staff.
        tenant = request.tenant
        if not tenant:
             return Response({'valid': False, 'error': 'No tenant context'})
             
        staff_members = User.objects.filter(
            memberships__tenant=tenant,
            memberships__is_active=True,
            security_pin__isnull=False
        ).distinct()
        
        authorized_user = None
        for user in staff_members:
            if check_password(pin, user.security_pin):
                authorized_user = user
                break
        
        if authorized_user:
            # Check permission if required
            if permission:
                # Check if user has the specific permission
                # This requires Django permissions setup or custom logic
                # For now, we assume if they have a PIN they are supervisors
                # But ideally: authorized_user.has_perm(permission)
                if authorized_user.has_perm(permission):
                    return Response({'valid': True, 'user': authorized_user.email})
                else:
                    return Response({'valid': False, 'error': 'Insufficient permissions'})
            
            return Response({'valid': True, 'user': authorized_user.email})
            
        return Response({'valid': False, 'error': 'Invalid PIN'})
