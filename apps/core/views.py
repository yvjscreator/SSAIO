from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.shortcuts import get_object_or_404
from apps.users.models import Tenant
from .models import StoreConfig
from .serializers import PublicStoreSerializer, StoreConfigSerializer

class PublicStoreView(APIView):
    """
    Endpoint público para obtener la configuración de la tienda.
    Devuelve datos combinados de Identidad (Tenant) y Diseño (StoreConfig).
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        tenant = request.tenant
        if not tenant:
            return Response({'error': 'Tenant not found'}, status=404)
            
        # Ensure StoreConfig exists
        config, created = StoreConfig.objects.get_or_create(tenant=tenant)
        
        # Serialize combined data
        serializer = PublicStoreSerializer(config)
        
        return Response(serializer.data)

    def patch(self, request):
        tenant = request.tenant
        if not tenant:
            return Response({'error': 'Tenant not found'}, status=404)
            
        config, created = StoreConfig.objects.get_or_create(tenant=tenant)
        
        # Update Tenant fields if present
        if 'name' in request.data:
            tenant.name = request.data['name']
            tenant.save()
            
        # Update StoreConfig fields
        serializer = StoreConfigSerializer(config, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
