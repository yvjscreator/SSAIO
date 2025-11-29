from rest_framework import serializers
from .models import StoreConfig

class StoreConfigSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreConfig
        fields = [
            'layout_home', 'layout_menu', 'layout_product',
            'primary_color', 'secondary_color',
            'banners', 'sections', 'menu',
            'description', 'email', 'phone', 'address',
            'social_facebook', 'social_instagram', 'social_whatsapp', 'social_tiktok'
        ]

class PublicStoreSerializer(serializers.Serializer):
    """Serializador combinado para la tienda pública"""
    # Identidad (Tenant)
    name = serializers.CharField(source='tenant.name')
    legal_name = serializers.CharField(source='tenant.legal_name')
    logo = serializers.ImageField(source='tenant.logo', allow_null=True)
    icon = serializers.ImageField(source='tenant.icon', allow_null=True)
    country = serializers.CharField(source='tenant.country')
    currency = serializers.CharField(source='tenant.currency')
    
    # Diseño (StoreConfig)
    config = StoreConfigSerializer(source='*') # StoreConfig fields directly or nested?
    # Let's nest it for clarity, or flatten if preferred.
    # The requirement was "serialize combined data".
    # Let's flatten the design config into a 'design' object or similar, 
    # but since StoreConfig IS the object being serialized (it has OneToOne/ForeignKey to Tenant),
    # we can use it as the base.
    
    layout_home = serializers.CharField()
    layout_menu = serializers.CharField()
    layout_product = serializers.CharField()
    primary_color = serializers.CharField()
    secondary_color = serializers.CharField()
    banners = serializers.JSONField()
    sections = serializers.JSONField()
    menu = serializers.JSONField()
    
    description = serializers.CharField(allow_blank=True)
    email = serializers.CharField(allow_blank=True)
    phone = serializers.CharField(allow_blank=True)
    address = serializers.CharField(allow_blank=True)
    social_facebook = serializers.CharField(allow_blank=True)
    social_instagram = serializers.CharField(allow_blank=True)
    social_whatsapp = serializers.CharField(allow_blank=True)
    social_tiktok = serializers.CharField(allow_blank=True)
