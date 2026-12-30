"""Buat kode untuk dipindai dari lembar cetak dan dibuka langsung via kamera."""
import base64, json, subprocess
from pathlib import Path
from reportlab.graphics.barcode import qrencoder
root=Path(__file__).resolve().parents[1]
ids=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {ids} from './web/jalur/progres.mjs';console.log(JSON.stringify(ids))"],cwd=root))
data={}
for key in ids:
    qr=qrencoder.QRCode(4,qrencoder.QRErrorCorrectLevel.M)
    qr.addData('https://kids.arkana.app/#/jelajah/'+key)
    qr.make()
    assert qr.moduleCount==33
    bits=''.join('1' if v else '0' for r in qr.modules for v in r)+'0000000'
    data[key]=base64.b64encode(int(bits,2).to_bytes(len(bits)//8,'big')).decode()
(root/'web/jalur/qr.mjs').write_text('// src/qr-jalur.py · QR versi 4-M, 33 × 33\nexport const codes='+json.dumps(data)+'\n')
