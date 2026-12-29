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
assert len(doc)==532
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

// Decode the 42 extension links from the actual print, with the same scanner as the PWA.
const cards=JSON.parse(readFileSync(new URL('../web/percobaan.json',import.meta.url)))
const symbols=execFileSync('python3',['-c',`
import fitz,sys
doc=fitz.open(sys.argv[1])
for num in range(487,529):
    x=25 if num%2 else -4
    pix=doc[num-1].get_pixmap(matrix=fitz.Matrix(2,2),clip=fitz.Rect(x+445,668,x+535,758),colorspace=fitz.csGRAY)
    sys.stdout.buffer.write(pix.samples)
`,pdf],{maxBuffer:2*1024*1024})
const width=180,area=width*width,pixels=new Uint8ClampedArray(area*4).fill(255)
assert.equal(cards.length,42)
assert.equal(symbols.length,area*cards.length)
for(const [i,{game,n}] of cards.entries()){
  for(let j=0;j<area;j++)pixels[4*j]=pixels[4*j+1]=pixels[4*j+2]=symbols[area*i+j]
  const path=(game==='pulau'?'pulau':'main/'+game)+'/'+Math.floor(i/6)+'/'+n
  assert.equal(jsQR(pixels,width,width)?.data,'https://arkana-kids.maple-eagle-2476.chatgpt.site/#/'+path,'QR percobaan '+(487+i))
}
console.log('42 QR percobaan sesuai dengan misi Arena.')
