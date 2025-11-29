import pytest
from unittest.mock import MagicMock, patch
from apps.sii.sii_api import SIIService
from apps.sii.models import DigitalCertificate

@pytest.fixture
def mock_certificate():
    cert = MagicMock(spec=DigitalCertificate)
    cert.p12_file = MagicMock()
    cert.p12_file.read.return_value = b'mock_p12_content'
    cert.password_encrypted = 'mock_password'
    return cert

@pytest.fixture
def mock_crypto_material():
    private_key = MagicMock()
    private_key.private_bytes.return_value = b'mock_private_key_pem'
    x509_cert = MagicMock()
    x509_cert.public_bytes.return_value = b'mock_cert_pem'
    return private_key, x509_cert

@pytest.mark.django_db
def test_get_token_flow(mock_certificate, mock_crypto_material):
    with patch('apps.sii.services.CertificateService.get_key_and_cert', return_value=mock_crypto_material):
        service = SIIService(mock_certificate, env='dev')
        
        # Mock requests
        with patch('requests.get') as mock_get, \
             patch('requests.post') as mock_post, \
             patch('apps.sii.signer.XMLSigner') as MockSigner:
            
            # Mock Seed Response
            mock_get.return_value.status_code = 200
            mock_get.return_value.content = b"""<RESPUESTA><SEMILLA>1234567890</SEMILLA></RESPUESTA>"""
            
            # Mock Token Response
            mock_post.return_value.status_code = 200
            mock_post.return_value.content = b"""<RESPUESTA><TOKEN>ABC123TOKEN</TOKEN></RESPUESTA>"""
            
            # Mock Signer
            mock_signer_instance = MockSigner.return_value
            from lxml import etree
            signed_root = etree.fromstring(b"<getToken><item><Semilla>1234567890</Semilla></item></getToken>")
            mock_signer_instance.sign.return_value = signed_root
            
            token = service.get_token()
            
            assert token == "ABC123TOKEN"
            assert service.token == "ABC123TOKEN"
            mock_get.assert_called_once()
            mock_post.assert_called_once()
