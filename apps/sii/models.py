from django.db import models
from apps.core.models import TenantModel
from django.utils.translation import gettext_lazy as _

class DigitalCertificate(TenantModel):
    """
    Certificado Digital (.p12) para firma electrónica SII.
    """
    p12_file = models.FileField(
        upload_to='certificates/%Y/%m/',
        verbose_name=_('Archivo P12')
    )
    password_encrypted = models.CharField(
        max_length=255,
        verbose_name=_('Contraseña encriptada')
    )
    
    # Metadata extraída del certificado
    rut = models.CharField(
        max_length=20,
        verbose_name=_('RUT Titular'),
        help_text=_('RUT de la persona dueña del certificado')
    )
    subject_name = models.CharField(
        max_length=255,
        blank=True,
        verbose_name=_('Nombre Titular')
    )
    issuer_name = models.CharField(
        max_length=255,
        blank=True,
        verbose_name=_('Emisor')
    )
    valid_from = models.DateTimeField(
        null=True, 
        blank=True,
        verbose_name=_('Válido desde')
    )
    valid_to = models.DateTimeField(
        null=True, 
        blank=True,
        verbose_name=_('Válido hasta')
    )
    
    is_active = models.BooleanField(
        default=True,
        verbose_name=_('Activo')
    )
    
    class Meta:
        db_table = 'digital_certificates'
        verbose_name = _('Certificado Digital')
        verbose_name_plural = _('Certificados Digitales')
        ordering = ['-created_at']

    def __str__(self):
        return f"Certificado {self.rut} ({self.valid_to})"

    def save(self, *args, **kwargs):
        # Si hay archivo y password, intentar extraer datos
        if self.p12_file and self.password_encrypted and not self.rut:
            from .services import CertificateService
            try:
                # Nota: Esto asume que el archivo ya está accesible o en memoria
                # En un flujo real, puede requerir manejo cuidadoso de archivos
                if hasattr(self.p12_file, 'read'):
                    self.p12_file.seek(0)
                    content = self.p12_file.read()
                    data = CertificateService.extract_certificate_data(
                        content, 
                        self.password_encrypted # MVP: Password plano por ahora
                    )
                    self.rut = data['rut']
                    self.subject_name = data['subject_name']
                    self.issuer_name = data['issuer']
                    self.valid_from = data['valid_from']
                    self.valid_to = data['valid_to']
            except Exception as e:
                # No bloquear el guardado, pero loguear error?
                # O lanzar validación error
                print(f"Error extracting certificate data: {e}")
                pass
        
        super().save(*args, **kwargs)
