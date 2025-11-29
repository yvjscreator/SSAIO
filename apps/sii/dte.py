from lxml import etree
from datetime import datetime
from django.utils import timezone

class DTEGenerator:
    """
    Generador de Documentos Tributarios Electrónicos (DTE) para SII Chile.
    Soporta:
    - Boleta Electrónica (39)
    - Factura Electrónica (33)
    """
    
    def __init__(self, sale, certificate):
        self.sale = sale
        self.certificate = certificate
        self.tenant = sale.tenant
        
    def generate_xml(self):
        """
        Genera el XML del DTE completo (Envelop + Documento + Firma)
        """
        # 1. Crear estructura base del documento
        dte = self._create_document_structure()
        
        # 2. Firmar documento
        xml_string = etree.tostring(dte, pretty_print=True, encoding='ISO-8859-1', xml_declaration=True).decode('ISO-8859-1')
        signed_xml = self._sign_document(xml_string)
        
        # 3. Retornar XML string
        return signed_xml.encode('ISO-8859-1')

    def _sign_document(self, xml_content):
        """
        Firma el documento usando DTESigner
        """
        from .signer import DTESigner
        signer = DTESigner(self.certificate)
        return signer.sign_dte(xml_content)

    def _create_document_structure(self):
        """
        Crea la estructura XML del documento (Encabezado, Detalle, Totales)
        """
        # Root DTE
        dte = etree.Element('DTE', version='1.0')
        
        # Documento
        documento = etree.SubElement(dte, 'Documento', ID=f'F{self.sale.sii_folio}T{self.sale.sii_document_type}')
        
        # Encabezado
        encabezado = etree.SubElement(documento, 'Encabezado')
        self._add_id_doc(encabezado)
        self._add_emisor(encabezado)
        self._add_receptor(encabezado)
        self._add_totales(encabezado)
        
        # Detalle
        for line in self.sale.lines.all():
            self._add_detalle(documento, line)
            
        return dte

    def _add_id_doc(self, parent):
        """Identificación del Documento"""
        id_doc = etree.SubElement(parent, 'IdDoc')
        
        # TipoDTE
        tipo = etree.SubElement(id_doc, 'TipoDTE')
        tipo.text = '33' if self.sale.sii_document_type == 'FACTURA' else '39'
        
        # Folio
        folio = etree.SubElement(id_doc, 'Folio')
        folio.text = str(self.sale.sii_folio)
        
        # FechaEmis
        fecha = etree.SubElement(id_doc, 'FechaEmis')
        fecha.text = timezone.now().strftime('%Y-%m-%d')
        
    def _add_emisor(self, parent):
        """Datos del Emisor (Tenant)"""
        emisor = etree.SubElement(parent, 'Emisor')
        
        rut = etree.SubElement(emisor, 'RUTEmisor')
        rut.text = self.tenant.tax_id or '76000000-1'
        
        razon_social = etree.SubElement(emisor, 'RznSoc')
        razon_social.text = self.tenant.name[:100]
        
        giro = etree.SubElement(emisor, 'GiroEmis')
        giro.text = self.tenant.business_activity[:80] or 'Venta de productos'
        
        acteco = etree.SubElement(emisor, 'Acteco')
        acteco.text = self.tenant.economic_activity_code or '123456'
        
        dir_origen = etree.SubElement(emisor, 'DirOrigen')
        dir_origen.text = self.tenant.address[:60] or 'Sin direccion'
        
        cmna_origen = etree.SubElement(emisor, 'CmnaOrigen')
        cmna_origen.text = self.tenant.commune[:20] or 'Santiago'

    def _add_receptor(self, parent):
        """Datos del Receptor (Cliente)"""
        receptor = etree.SubElement(parent, 'Receptor')
        
        rut = etree.SubElement(receptor, 'RUTRecep')
        rut.text = self.sale.customer.tax_id if self.sale.customer else '66666666-6'
        
        rzn_soc = etree.SubElement(receptor, 'RznSocRecep')
        rzn_soc.text = self.sale.customer.name[:100] if self.sale.customer else 'Usuario Anonimo'
        
        if self.sale.sii_document_type == 'FACTURA':
            # Datos obligatorios para factura
            giro = etree.SubElement(receptor, 'GiroRecep')
            giro.text = 'Giro del cliente'
            
            dir_recep = etree.SubElement(receptor, 'DirRecep')
            dir_recep.text = self.sale.customer.address[:70] if self.sale.customer else 'Sin direccion'
            
            cmna_recep = etree.SubElement(receptor, 'CmnaRecep')
            cmna_recep.text = self.sale.customer.city[:20] if self.sale.customer else 'Santiago'

    def _add_totales(self, parent):
        """Montos Totales"""
        totales = etree.SubElement(parent, 'Totales')
        
        # Neto
        mnt_neto = etree.SubElement(totales, 'MntNeto')
        mnt_neto.text = str(int(self.sale.subtotal))
        
        # IVA
        tasa_iva = etree.SubElement(totales, 'TasaIVA')
        tasa_iva.text = '19'
        
        iva = etree.SubElement(totales, 'IVA')
        iva.text = str(int(self.sale.tax_amount))
        
        # Total
        mnt_total = etree.SubElement(totales, 'MntTotal')
        mnt_total.text = str(int(self.sale.total))

    def _add_detalle(self, parent, line):
        """Detalle de línea"""
        detalle = etree.SubElement(parent, 'Detalle')
        
        nro_lin = etree.SubElement(detalle, 'NroLinDet')
        # TODO: Agregar indice a SaleLine o calcularlo
        nro_lin.text = '1' 
        
        nmb_item = etree.SubElement(detalle, 'NmbItem')
        nmb_item.text = line.product.name[:80]
        
        qty = etree.SubElement(detalle, 'QtyItem')
        qty.text = str(line.quantity)
        
        prc_item = etree.SubElement(detalle, 'PrcItem')
        prc_item.text = str(int(line.unit_price))
        
        monto_item = etree.SubElement(detalle, 'MontoItem')
        monto_item.text = str(int(line.total))
