from rest_framework.permissions import BasePermission

class IsTenantOwner(BasePermission):
    """Solo owner del tenant"""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated or not getattr(request, 'tenant', None):
            return False
        
        return request.user.memberships.filter(
            tenant=request.tenant,
            role='OWNER',
            is_active=True
        ).exists()

class IsTenantOwnerOrEmployee(BasePermission):
    """Owner o employee del tenant"""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated or not getattr(request, 'tenant', None):
            return False
        
        return request.user.memberships.filter(
            tenant=request.tenant,
            role__in=['OWNER', 'EMPLOYEE'],
            is_active=True
        ).exists()

class IsPublicSaleCreate(BasePermission):
    """Permite crear ventas públicas (Guest Checkout) pero restringe lo demás"""
    
    def has_permission(self, request, view):
        # Siempre verificar que haya un tenant
        if not getattr(request, 'tenant', None):
            return False
            
        # Si es POST (Crear), permitir a cualquiera (Guest)
        if request.method == 'POST':
            return True
            
        # Para todo lo demás (GET, PUT, DELETE), requerir autenticación y rol
        if not request.user.is_authenticated:
            return False
            
        return request.user.memberships.filter(
            tenant=request.tenant,
            role__in=['OWNER', 'EMPLOYEE'],
            is_active=True
        ).exists()
