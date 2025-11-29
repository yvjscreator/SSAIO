import pytest
from unittest.mock import MagicMock, patch
from apps.sii.signer import DTESigner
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
    # Mock cryptography objects
    private_key = MagicMock()
    private_key.private_bytes.return_value = b'mock_private_key_pem'
    
    x509_cert = MagicMock()
    x509_cert.public_bytes.return_value = b'mock_cert_pem'
    
    return private_key, x509_cert

@pytest.mark.django_db
def test_signer_initialization(mock_certificate, mock_crypto_material):
    with patch('apps.sii.services.CertificateService.get_key_and_cert', return_value=mock_crypto_material):
        signer = DTESigner(mock_certificate)
        assert signer.private_key is not None
        assert signer.x509_cert is not None

@pytest.mark.django_db
def test_sign_dte(mock_certificate, mock_crypto_material):
    xml_content = """<?xml version="1.0" encoding="ISO-8859-1"?>
    <DTE version="1.0">
        <Documento ID="F123T33">
            <Encabezado>
                <IdDoc><Folio>123</Folio></IdDoc>
            </Encabezado>
        </Documento>
    </DTE>
    """
    
    with patch('apps.sii.services.CertificateService.get_key_and_cert', return_value=mock_crypto_material):
        signer = DTESigner(mock_certificate)
        
        # Mock XMLSigner to avoid actual crypto operations in test
        with patch('apps.sii.signer.XMLSigner') as MockSigner:
            mock_signer_instance = MockSigner.return_value
            
            # Mock the sign method to return a signed XML structure
            from lxml import etree
            signed_root = etree.fromstring(xml_content.encode('ISO-8859-1'))
            signature = etree.SubElement(signed_root, "{http://www.w3.org/2000/09/xmldsig#}Signature")
            mock_signer_instance.sign.return_value = signed_root
            
            signed_xml = signer.sign_dte(xml_content)
            
            assert "Signature" in signed_xml
            MockSigner.assert_called_once()
            mock_signer_instance.sign.assert_called_once()
