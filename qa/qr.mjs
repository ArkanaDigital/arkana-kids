// Check the printed symbols with the exact decoder shipped to the browser.
// Render a small crop at 144 dpi. x changes with the binding margin.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import jsQR from '../web/vendor/jsQR.js'
import { cariLembar } from '../web/kode.mjs'

const book = JSON.parse(readFileSync(new URL('../web/buku.json',import.meta.url)))
const pages = Object.values(book.worksheets)
const pdf = process.argv[2] || fileURLToPath(new URL('../book/release/Jejak-Angka-TK-SD.pdf', import.meta.url))
const data = execFileSync('python3', ['-c', `
import fitz,sys,json
doc = fitz.open(sys.argv[1])
assert len(doc)==488
for page in json.load(sys.stdin):
    x = 65 if page % 2 else 473
    crop = fitz.Rect(x, 761, x+57, 818)
    pix = doc[page-1].get_pixmap(matrix=fitz.Matrix(2,2),clip=crop,colorspace=fitz.csGRAY)
    assert (pix.width,pix.height)==(114,114)
    sys.stdout.buffer.write(pix.samples)
`, pdf], {input:JSON.stringify(pages.map(s=>s.page)),maxBuffer:8*1024*1024})
const size=114*114
assert.equal(data.length,pages.length*size)
const rgba=new Uint8ClampedArray(size*4).fill(255)
for (const [i,s] of pages.entries()) {
  for (let p=0;p<size;p++) rgba[p*4]=rgba[p*4+1]=rgba[p*4+2]=data[i*size+p]
  const code=jsQR(rgba,114,114)?.data
  assert.equal(cariLembar(book,code)?.id,s.id,'Halaman '+s.page+' terbaca sebagai '+code)
}
console.log(pages.length+' QR pada PDF sesuai dengan lembar PWA.')
