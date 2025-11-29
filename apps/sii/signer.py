import logging
from lxml import etree
from signxml import XMLSigner, methods
from django.core.files.base import ContentFile
from .models import DigitalCertificate
from .services import CertificateService

logger = logging.getLogger(__name__)

class DTESigner:
    """
    Clase responsable de firmar digitalmente los documentos DTE (XML)
    usando el estándar XMLDSig y los requerimientos del SII.
    """
    
    def __init__(self, certificate: DigitalCertificate):
        self.certificate = certificate
        # CertificateService is static, no need to instantiate
        self._load_crypto_material()

    def _load_crypto_material(self):
        """Carga la llave privada y el certificado X509 desde el archivo P12"""
        try:
            if self.certificate.p12_file:
                self.certificate.p12_file.seek(0)
                content = self.certificate.p12_file.read()
                password = CertificateService.decrypt_password(self.certificate.password_encrypted)
                
                self.private_key, self.x509_cert = CertificateService.get_key_and_cert(content, password)
            else:
                raise ValueError("No hay archivo P12 asociado al certificado")
        except Exception as e:
            logger.error(f"Error cargando material criptográfico: {e}")
            raise e

    def sign_dte(self, xml_content: str) -> str:
        """
        Firma el documento DTE.
        
        Args:
            xml_content: String con el XML del DTE (sin firmar)
            
        Returns:
            String con el XML firmado
        """
        try:
            # Parsear XML
            # Asegurar que sea bytes para lxml
            if isinstance(xml_content, str):
                xml_content = xml_content.encode('ISO-8859-1')
                
            root = etree.fromstring(xml_content)
            
            # Obtener el ID del documento para la referencia URI
            doc_id = root.find('.//Documento').get('ID')
            if not doc_id:
                raise ValueError("El XML no tiene un ID de Documento válido")

            # Configurar el firmante
            signer = XMLSigner(
                method=methods.enveloped,
                signature_algorithm='rsa-sha1',
                digest_algorithm='sha1',
                c14n_algorithm='http://www.w3.org/TR/2001/REC-xml-c14n-20010315'
            )

            # Firmar
            # Nota: signxml requiere key y cert en formato PEM string o bytes
            # Convertir objetos cryptography a PEM
            from cryptography.hazmat.primitives import serialization
            
            key_pem = self.private_key.private_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PrivateFormat.TraditionalOpenSSL,
                encryption_algorithm=serialization.NoEncryption()
            )
            
            cert_pem = self.x509_cert.public_bytes(
                encoding=serialization.Encoding.PEM
            )

            signed_root = signer.sign(
                root,
                key=key_pem,
                cert=cert_pem,
                reference_uri=f"#{doc_id}"
            )
            
            return etree.tostring(signed_root, encoding='ISO-8859-1', xml_declaration=True).decode('ISO-8859-1')
            
        except Exception as e:
            logger.error(f"Error firmando DTE: {e}")
            raise e
    def sign_xml(self, xml_content: str, reference_uri: str = "") -> str:
        """
        Firma un XML genérico (ej: Semilla).
        """
        try:
            if isinstance(xml_content, str):
                xml_content = xml_content.encode('ISO-8859-1')
                
            root = etree.fromstring(xml_content)
            
            signer = XMLSigner(
                method=methods.enveloped,
                signature_algorithm='rsa-sha1',
                digest_algorithm='sha1',
                c14n_algorithm='http://www.w3.org/TR/2001/REC-xml-c14n-20010315'
            )

            from cryptography.hazmat.primitives import serialization
            
            key_pem = self.private_key.private_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PrivateFormat.TraditionalOpenSSL,
                encryption_algorithm=serialization.NoEncryption()
            )
            
            cert_pem = self.x509_cert.public_bytes(
                encoding=serialization.Encoding.PEM
            )

            signed_root = signer.sign(
                root,
                key=key_pem,
                cert=cert_pem,
                reference_uri=reference_uri
            )
            
            return etree.tostring(signed_root, encoding='ISO-8859-1', xml_declaration=True).decode('ISO-8859-1')
            
        except Exception as e:
            logger.error(f"Error firmando XML genérico: {e}")
            raise e
