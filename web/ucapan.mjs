// Plain text for Indonesian speech engines. Keep the written questions unchanged.
const small = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']
const scales = [[1e9, 'miliar'], [1e6, 'juta'], [1000, 'ribu'], [100, 'ratus'], [10, 'puluh']]

function number(n) {
  if (n < 12) return small[n]
  if (n < 20) return small[n - 10] + ' belas'
  const [value, name] = scales.find(([value]) => n >= value)
  const count = Math.floor(n / value)
  const first = count === 1 && value <= 1000 ? 'se' + name : number(count) + ' ' + name
  return first + (n % value ? ' ' + number(n % value) : '')
}

const units = {
  km: 'kilometer', m: 'meter', cm: 'sentimeter', mm: 'milimeter',
  ml: 'mililiter', kg: 'kilogram', g: 'gram',
  KPK: 'ka pe ka', FPB: 'ef pe be', TK: 'te ka', SD: 'es de', QR: 'kiu ar'
}
const signs = {
  '+': 'tambah', '−': 'kurang', '×': 'kali', '÷': 'dibagi', '/': 'per',
  '=': 'sama dengan', '<': 'lebih kecil dari', '>': 'lebih besar dari',
  '(': 'buka kurung', ')': 'tutup kurung', '²': 'persegi', '³': 'kubik', '%': 'persen'
}

export function ucap(text) {
  return String(text ?? '')
    .replace(/\b([23])D\b/g, '$1 dimensi')
    .replace(/\bke-(\d+)\b/g, (_, n) => +n === 1 ? 'pertama' : 'ke' + number(+n))
    .replace(/(\d)\s+[-]\s+(?=\d)/g, '$1 kurang ')
    .replace(/(\d)(?:-|\s*–\s*)(?=\d)/g, '$1 sampai ')
    .replace(/\b(?:pukul\s+)?([01]?\d|2[0-3])[.:]([0-5]\d)\b/gi, (_, h, m) =>
      'pukul ' + number(+h) + (+m ? ' lewat ' + number(+m) + ' menit' : ' tepat'))
    .replace(/\bRp\s*(\d+(?:\.\d{3})*(?:,\d+)?)\b/g, '$1 rupiah')
    .replace(/(\d)\.(?=\d{3}\b)/g, '$1')
    .replace(/\b1\/(\d+)\b/g, (_, n) => +n === 2 ? 'setengah' : 'seper' + number(+n))
    .replace(/\d+(?:,\d+)?/g, token => {
      const [whole, decimal] = token.split(',')
      return number(+whole) + (decimal ? ' koma ' + [...decimal].map(d => small[d]).join(' ') : '')
    })
    .replace(/\((FPB|KPK|km|km\/jam|menit|liter per menit|[+−])\)/g, '$1')
    .replace(/\b(km|m|cm|mm|ml|kg|g|KPK|FPB|TK|SD|QR)\b/g, word => units[word])
    .replace(/\?(?=\s*[=+×−÷])/g, 'berapa')
    .replace(/[+−×÷/=<>²³%()]/g, sign => ' ' + signs[sign] + ' ')
    .replace(/[“”]/g, '')
    .replace(/\s+([,.?!])/g, '$1')
    .replace(/\s+/g, ' ').trim()
}
