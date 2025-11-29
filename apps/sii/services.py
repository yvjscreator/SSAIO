import base64
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.hazmat.backends import default_backend
from django.utils import timezone
from datetime import datetime

class CertificateService:
    """
    Servicio para gestión de certificados digitales.
    """
    
    @staticmethod
    def extract_certificate_data(p12_content, password):
        """
        Extrae información del archivo .p12
        """
        try:
            p12 = pkcs12.load_key_and_certificates(
                p12_content,
                password.encode(),
                backend=default_backend()
            )
            
            cert = p12[1]
            
            # Extraer sujeto (CN=...)
            subject = cert.subject
            common_name = subject.get_attributes_for_oid(
                pkcs12.x509.NameOID.COMMON_NAME
            )[0].value
            
            # Extraer RUT (serialNumber o en CN)
            # En Chile suele estar en SERIALNUMBER o CN
            try:
                serial_number = subject.get_attributes_for_oid(
                    pkcs12.x509.NameOID.SERIAL_NUMBER
                )[0].value
            except IndexError:
                serial_number = "UNKNOWN"

            # Fechas
            valid_from = cert.not_valid_before_utc
            valid_to = cert.not_valid_after_utc
            
            return {
                'subject_name': common_name,
                'rut': serial_number,
                'valid_from': valid_from,
                'valid_to': valid_to,
                'issuer': cert.issuer.rfc4514_string()
            }
            
        except Exception as e:
            raise ValueError(f"Error al leer certificado: {str(e)}")

    @staticmethod
    def get_key_and_cert(p12_content, password):
        """
        Retorna la llave privada y el certificado del archivo .p12
        """
        try:
            p12 = pkcs12.load_key_and_certificates(
                p12_content,
                password.encode(),
                backend=default_backend()
            )
            return p12[0], p12[1] # private_key, certificate
        except Exception as e:
            raise ValueError(f"Error al obtener llaves del certificado: {str(e)}")

    @staticmethod
    def encrypt_password(password):
        """
        Encripta la contraseña del certificado para almacenamiento seguro.
        TODO: Implementar Fernet
        """
        # MVP: Retornar simple por ahora, implementar Fernet luego
        return password

    @staticmethod
    def decrypt_password(encrypted_password):
        """
        Desencripta la contraseña.
        """
        return encrypted_password
