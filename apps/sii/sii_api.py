import logging
import requests
from lxml import etree
from django.conf import settings
from .signer import DTESigner

logger = logging.getLogger(__name__)

class SIIService:
    """
    Servicio para interactuar con la API del SII (Maullin/Palena para Dev, Producción para Prod).
    """
    
    ENV_URLS = {
        'dev': {
            'auth': 'https://palena.sii.cl/cvc_cgi/dte/of_solicita_token',
            'seed': 'https://palena.sii.cl/cvc_cgi/dte/of_obtener_semilla',
            'upload': 'https://rahue.sii.cl/recursos/v1/boleta.electronica.envio',
        },
        'prod': {
            'auth': 'https://semilla.sii.cl/cvc_cgi/dte/of_solicita_token',
            'seed': 'https://semilla.sii.cl/cvc_cgi/dte/of_obtener_semilla',
            'upload': 'https://rahue.sii.cl/recursos/v1/boleta.electronica.envio',
        }
    }

    def __init__(self, certificate, env='dev'):
        self.certificate = certificate
        self.env = env
        self.urls = self.ENV_URLS[env]
        self.signer = DTESigner(certificate)
        self.token = None

    def get_token(self):
        """
        Obtiene un token de autenticación del SII.
        Flujo:
        1. Solicitar Semilla
        2. Firmar Semilla
        3. Solicitar Token con Semilla firmada
        """
        try:
            # 1. Obtener Semilla
            seed = self._get_seed()
            
            # 2. Firmar Semilla
            signed_seed = self._sign_seed(seed)
            
            # 3. Obtener Token
            token = self._request_token(signed_seed)
            self.token = token
            return token
            
        except Exception as e:
            logger.error(f"Error obteniendo token SII: {e}")
            raise e

    def _get_seed(self):
        """Solicita la semilla al SII"""
        resp = requests.get(self.urls['seed'])
        resp.raise_for_status()
        
        # Parsear XML para obtener la semilla
        # <RESPUESTA><SEMILLA>000000000000</SEMILLA>...</RESPUESTA>
        root = etree.fromstring(resp.content)
        seed = root.find('.//SEMILLA').text
        return seed

    def _sign_seed(self, seed):
        """Firma la semilla digitalmente"""
        # Estructura XML requerida para la semilla
        xml_template = f"""
        <getToken>
            <item>
                <Semilla>{seed}</Semilla>
            </item>
        </getToken>
        """
        return self.signer.sign_xml(xml_template.strip())

    def _request_token(self, signed_seed):
        """Envía la semilla firmada para obtener el token"""
        # El SII espera la semilla firmada como un parámetro 'signed_seed' o en el cuerpo?
        # Para of_solicita_token suele ser GET con query param o POST.
        # Revisando documentación estándar: Se envía el XML firmado.
        
        # Nota: En implementaciones reales esto puede variar sutilmente entre Maullin y Prod.
        # Asumiremos POST con el XML.
        
        resp = requests.post(self.urls['auth'], data={'signed_token': signed_seed}) # Check param name
        resp.raise_for_status()
        
        # Parsear respuesta
        # <RESPUESTA><TOKEN>ABC...</TOKEN></RESPUESTA>
        root = etree.fromstring(resp.content)
        token = root.find('.//TOKEN').text
        return token

    def upload_dte(self, dte_xml, sender_rut, company_rut, track_id=None):
        """
        Sube un DTE al SII.
        Requiere token activo.
        """
        if not self.token:
            self.get_token()
            
        # 1. Crear Envelope (EnvioDTE)
        envio = self._create_envio_dte(dte_xml, sender_rut, company_rut)
        
        # 2. Firmar Envelope
        # El ID del SetDTE es 'SetDoc'
        envio_str = etree.tostring(envio, pretty_print=True, encoding='ISO-8859-1', xml_declaration=True).decode('ISO-8859-1')
        signed_envio = self.signer.sign_xml(envio_str, reference_uri="#SetDoc")
        
        # 3. Enviar al SII
        # El SII espera un POST multipart/form-data o body directo?
        # Para boleta.electronica.envio suele ser POST con el archivo XML en el body o como parametro 'xml_file'
        # Revisar documentación específica de Boleta vs Factura.
        # Para Boleta (REST API): POST JSON o Multipart.
        # Para Factura (SOAP/CGI): Multipart.
        # Asumiremos REST API de Boleta por la URL 'rahue.sii.cl/recursos/v1/...'
        
        headers = {
            'Cookie': f'TOKEN={self.token}',
            'User-Agent': 'Mozilla/4.0 (compatible; PROG 1.0; Windows NT 8.0; YYYY)',
            'Content-Type': 'application/xml' # Ojo, verificar si es multipart
        }
        
        # En la API REST de Boleta, se envía el XML en el body
        resp = requests.post(
            self.urls['upload'],
            data=signed_envio.encode('ISO-8859-1'),
            headers=headers
        )
        
        # Manejar respuesta
        # Si es REST, retorna JSON con trackid
        # Si es CGI, retorna XML
        
        if resp.status_code != 200:
            logger.error(f"Error subiendo DTE: {resp.status_code} - {resp.text}")
            raise Exception(f"Error SII Upload: {resp.status_code}")
            
        try:
            return resp.json() # Asumiendo API REST Boleta
        except:
            return resp.text

    def _create_envio_dte(self, dte_xml, sender_rut, company_rut):
        """Crea la estructura EnvioDTE"""
        from django.utils import timezone
        
        envio = etree.Element('EnvioDTE', version='1.0', xmlns="http://www.sii.cl/SiiDte")
        # Schema location hack for lxml to not complain/add ns0
        
        set_dte = etree.SubElement(envio, 'SetDTE', ID='SetDoc')
        
        caratula = etree.SubElement(set_dte, 'Caratula', version='1.0')
        
        # RutEmisor (Quien envía, puede ser igual al contribuyente)
        etree.SubElement(caratula, 'RutEmisor').text = sender_rut
        
        # RutEnvia (Quien firma el envío, dueño del certificado)
        # Asumimos que es el mismo sender_rut por ahora
        etree.SubElement(caratula, 'RutEnvia').text = sender_rut
        
        # RutReceptor (SII para boletas)
        etree.SubElement(caratula, 'RutReceptor').text = '60803000-K'
        
        etree.SubElement(caratula, 'FchResol').text = '2014-08-22' # Fecha resolución (fija o config)
        etree.SubElement(caratula, 'NroResol').text = '0' # Nro resolución (0 para simulacion/cert)
        
        etree.SubElement(caratula, 'TmstFirmaEnv').text = timezone.now().strftime('%Y-%m-%dT%H:%M:%S')
        
        # Subtotales DTE
        # Por ahora 1 DTE
        subtot = etree.SubElement(caratula, 'SubTotDTE')
        etree.SubElement(subtot, 'TpoDTE').text = '39' # Boleta
        etree.SubElement(subtot, 'NroDTE').text = '1'
        
        # Agregar el DTE ya firmado
        # dte_xml es un string XML firmado. Necesitamos parsearlo para insertarlo como Elemento
        dte_root = etree.fromstring(dte_xml.encode('ISO-8859-1'))
        set_dte.append(dte_root)
        
        return envio
