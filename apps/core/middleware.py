from django.http import Http404
from django.utils.deprecation import MiddlewareMixin

class TenantMiddleware(MiddlewareMixin):
    """Identifica tenant por subdomain y lo inyecta en request"""
    
    def process_request(self, request):
        from apps.users.models import Tenant
        
        # 1. Check header first (useful for dev/testing/proxy)
        host = request.headers.get('X-Tenant-Domain')
        print(f"DEBUG: TenantMiddleware processing request. Host header: {host}, Origin: {request.headers.get('Origin')}")
        
        if not host:
            # 2. Fallback to request host
            host = request.get_host().split(':')[0]
            
        # Remove port if present (just in case header has it)
        if ':' in host:
            host = host.split(':')[0]
            
        tenant = None
        
        # Extraer subdomain
        if host.endswith('.ssaio.com') or host.endswith('.localhost'): # Support localhost for dev
            subdomain = host.split('.')[0]
            if subdomain == 'www' or subdomain == 'api':
                 request.tenant = None
                 return

            try:
                tenant = Tenant.objects.get(
                    subdomain=subdomain,
                    is_active=True
                )
                request.tenant = tenant
            except Tenant.DoesNotExist:
                # Si es un subdominio desconocido, 404 o tratar como público?
                # Por ahora 404 para subdominios no válidos
                raise Http404("Tienda no encontrada")
        else:
            # Dominio personalizado o localhost (sin subdominio)
            try:
                tenant = Tenant.objects.get(
                    custom_domain=host,
                    is_active=True
                )
                request.tenant = tenant
            except Tenant.DoesNotExist:
                request.tenant = None  # Admin principal o sitio público
