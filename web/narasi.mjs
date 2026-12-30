// Keep the givens in their printed form. ucap() handles Indonesian numbers and symbols.
function narasiTabel(sheet, q, instruction) {
  if (sheet.layout === 'count_shaded') {
    return 'Yuk, hitung petak yang berwarna, lalu hitung semua petak. Berapa pecahan bagian yang berwarna?'
  }
  const [a, b, c] = q.cells
  if (sheet.headers.at(-1) === 'Ubin biru') {
    return `Perbandingan ubin biru dan putih adalah ${a} banding ${b}. Ada ${c} ubin. Berapa banyak ubin biru?`
  }
  const data = q.cells.map((value, i) => {
    const label = sheet.headers[i]
    const unit = label.match(/^(.+) \((.+)\)$/)
    if (unit) return `${unit[1]} ${value} ${unit[2] === 'Rp' ? 'rupiah' : unit[2]}`
    if (['km/jam', 'kg per loyang', 'm per cm', 'Meter'].includes(label)) {
      return `${value} ${label.toLowerCase()}`
    }
    if (label === 'Sisa cm') return `Sisa ${value} cm`
    return `${label}${/\d$/.test(label) ? ',' : ''} ${value}`
  })
  return `${data.join('. ')}. ${instruction}`
}

// The same context accompanies the current row in the UI and the spoken prompt.
export function comparisonContext(sheet) {
  const split = sheet.instruction.indexOf('Bandingkan dengan')
  return split > 0 ? sheet.instruction.slice(0, split).trimEnd() + ' ' : ''
}
// Keep the printed wording in buku.json, adapt paper actions for touch and keyboard.
export function screenInstruction(s){
  if(s.kind==='story'&&s.grade===0)return 'Ketuk Dengar soal. Dengarkan ceritanya, lalu ketik jawabanmu di kotak.'
  if(s.kind==='draw')return 'Ketuk petak sebanyak angka yang diminta. Mulailah dari baris atas.'
  if(s.kind==='count')return 'Hitung balok di tiap soal. Pilih angka yang cocok.'
  if(s.kind==='dots')return 'Ketuk petak kosong untuk menambah titik. Ketuk titik untuk mencoretnya saat mengurangi.'
  if(s.kind==='fork')return 'Hitung kedua jalur. Pilih jalur yang hasil akhirnya sama dengan tujuan.'
  if(s.kind==='compare')return comparisonContext(s)+'Bandingkan kedua sisi. Pilih tanda <, >, atau =.'
  if(s.page===289)return 'Kalikan pembilang dan penyebut dengan 2. Pilih pasangannya.'
  if(s.kind==='gold')return 'Hitung 10 untuk tiap kantong dan 1 untuk tiap keping lepas. Isi lingkaran Awal, lalu ikuti panah.'
  return s.instruction
    .replaceAll('Lingkari','Pilih')
    .replace('Tulis satu bilangan per kotak.', 'Ketuk satu per satu.')
    .replace(/Tarik garis dari (.+?) ke /, 'Pasangkan $1 dengan ')
    .replace('Tarik garis untuk menghubungkan ', 'Hubungkan ')
    .replace('Tarik garis untuk memasangkan ', 'Pasangkan ')
    .replace('Tarik garis antara ', 'Pasangkan ')
    .replace('Tarik garis agar ', 'Buat pasangan agar ')
    .replace('Tarik garis ke ', 'Pilih pasangan berupa ')
    .replace('Pilih satu pilihan di atas setiap panah', 'Pilih tanda untuk setiap panah')
}
export function screenHint(s){
  return s.hint.replace('gambar dua lingkaran. Hitung ulang gambarmu.', 'ketuk dua petak. Hitung ulang titiknya.')
    .replace('dengan ujung pensil','dengan jarimu').replace('lingkari Salah','pilih Salah').replace('menarik garis','memilih pasangan')
}
export function stepContext(sheet, index) {
  if (sheet.page === 292) {
    const start = index - index % 2
    return `${index % 2 ? 'Penyebut' : 'Pembilang'} dari ${sheet.questions[start].start}/${sheet.questions[start+1].start}`
  }
  return ''
}
export function narasiSoal(sheet, index, instruction = sheet.instruction) {
  const q = sheet.questions[index]
  switch (sheet.kind) {
    // Let children discover quantities represented only by a picture.
    case 'count':
      return 'Yuk, hitung baloknya satu per satu. Lalu, pilih angka yang cocok.'
    case 'draw':
      return 'Lihat angkanya, ya. Ketuk petak sebanyak angka itu, mulai dari baris atas.'
    case 'fill':
      return 'Ketuk petak yang kosong sampai penuh. Berapa titik yang kamu tambahkan?'
    case 'blocks':
      return q.change < 0
        ? `Ketuk ${-q.change} balok untuk mencoretnya. Berapa balok yang tersisa?`
        : 'Yuk, hitung kedua kelompok balok. Ketuk balok yang sudah kamu hitung. Berapa semuanya?'
    case 'dots':
      return q.change < 0
        ? `Ketuk ${-q.change} titik untuk mencoretnya. Berapa titik yang tersisa?`
        : `Ketuk petak kosong untuk menambah ${q.change} titik. Berapa titik sekarang?`
    case 'gold': {
      const items = q.loose ? `${q.bags} kantong dan ${q.loose} keping lepas` : `${q.bags} kantong tanpa keping lepas`
      const count = q.loose ? 'Lalu hitung satu untuk tiap keping lepas.' : 'Hitung semua isi kantong.'
      return `Ada ${items}. Tiap kantong berisi ${q.units_per_bag} keping. ${count} Tulis jumlahnya di lingkaran awal. Setelah itu, ${q.operations.join(', lalu ')}.`
    }
    case 'pick':
      return `Mana yang lebih besar, ${q.left} atau ${q.right}?`
    case 'compare':
      return `${comparisonContext(sheet)}Bandingkan ${q.left} dengan ${q.right}. Pilih tanda yang tepat, ya.`
    case 'story':
      return sheet.grade === 0 ? `Yuk, dengarkan ceritanya. ${q.text}` : q.text
    case 'choice': {
      const text = q.text.replace(/harus \.\.\.$/, 'harus bagaimana?').replace(/(?: ialah)? \.\.\.$/, ' berapa?')
      const prompt = /[.?!]$/.test(text) ? text : text + '.'
      return `${instruction} ${prompt}`
    }
    case 'calc':
      return `${instruction} Berapa hasil dari ${q.expression}?`
    case 'judge':
      return `${q.expression} sama dengan ${q.proposal}. ${instruction}`
    case 'gap':
      return `${instruction} ${[q.prefix, 'kotak', q.suffix].filter(Boolean).join(' ')}.`
    case 'pattern':
      return `Coba perhatikan polanya. ${q.values.join(', ')}. Apa dua bilangan berikutnya?`
    case 'order':
      return `${instruction} ${q.values.join(', ')}.`
    case 'chain':
    case 'bridge': {
      const context = stepContext(sheet, index)
      return (context ? context + '. ' : '') + `Mulai dari ${q.start}, lalu ${q.operations.join(', lalu ')}. Tulis hasilnya di setiap pos.`
    }
    case 'trail':
      return `Mulai dari ${q.start}. Langkah pertama, ${q.operations[0]}. Ikuti panah berikutnya dan isi setiap pos.`
    case 'fork':
      return `Mulai dari ${q.start}. Hitung kedua jalur. Jalur mana yang berakhir di ${q.target}?`
    case 'sign':
      return `Dari ${q.nodes.join(' ke ')}. Pilih tanda yang tepat untuk setiap panah.`
    case 'match':
      // The whole board is a single activity. The sides are independently ordered.
      return `${instruction} Ketuk satu soal di kiri, lalu ketuk pasangannya di kanan.`
    case 'table':
      return narasiTabel(sheet, q, instruction)
    default:
      return instruction
  }
}
