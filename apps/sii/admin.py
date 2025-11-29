from django.contrib import admin
from .models import DigitalCertificate

@admin.register(DigitalCertificate)
class DigitalCertificateAdmin(admin.ModelAdmin):
    list_display = ('rut', 'subject_name', 'valid_from', 'valid_to', 'is_active', 'tenant')
    list_filter = ('is_active', 'tenant')
    search_fields = ('rut', 'subject_name', 'issuer_name')
    readonly_fields = ('rut', 'subject_name', 'issuer_name', 'valid_from', 'valid_to')
    
    fieldsets = (
        (None, {
            'fields': ('tenant', 'p12_file', 'password_encrypted', 'is_active')
        }),
        ('Metadata Extraída', {
            'fields': ('rut', 'subject_name', 'issuer_name', 'valid_from', 'valid_to'),
            'classes': ('collapse',)
        }),
    )
