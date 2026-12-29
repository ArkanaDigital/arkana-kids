// Pulau Kubus uses its own examples. The sheet number links back to the matching
// concept in the book, never to the answer key. Cells run left to right by row.
function mission(sheet, cols, rows, target, prompt, hint, explain, {start = 0, max = 1, fullRows = false, parts} = {}) {
  const area = cols * rows
  const initial = Array.from({length: area}, (_, i) =>
    Math.floor(start / area) + Number(i < start % area))
  return {sheet, cols, rows, target, prompt, hint, explain, initial, max, fullRows, parts}
}

export const tracks = [
  {
    title: 'Hitung kubus', chapter: 1,
    missions: [
      mission(1, 3, 1, 1, 'Pasang 1 kubus.',
        'Pilih satu petak kosong. Ketuk sekali.',
        'Satu petak terisi. Ada 1 kubus!'),
      mission(2, 3, 1, 2, 'Pasang 2 kubus.',
        'Sentuh dua petak yang berbeda.',
        'Satu, dua. Ada 2 kubus!'),
      mission(3, 4, 1, 3, 'Isi 3 petak dengan kubus.',
        'Sebutkan angkanya setiap kali kamu memasang kubus.',
        'Satu, dua, tiga. Ada 3 kubus!'),
      mission(5, 5, 1, 4, 'Ada 3 kubus. Tambah 1 lagi.',
        'Mulai dari tiga. Angka berapa sesudah tiga?',
        'Sesudah tiga ada empat. Sekarang ada 4 kubus.', {start: 3}),
      mission(6, 3, 2, 5, 'Ada 3 kubus. Tambah 2 lagi.',
        'Mulai dari tiga. Hitung maju dua langkah.',
        'Tiga, lalu empat, lalu lima. Ada 5 kubus!', {start: 3})
    ]
  },
  {
    title: 'Tambah kubus', chapter: 2,
    missions: [
      mission(1, 3, 2, 5, 'Sudah ada 3 kubus. Tambahkan 2 kubus.',
        'Mulai dari 3. Hitung maju dua langkah.',
        '3 + 2 = 5. Sekarang ada 5 kubus.', {start: 3}),
      mission(2, 4, 2, 7, 'Ada 4 kubus di papan. Gabungkan dengan 3 kubus baru.',
        'Isi tiga petak kosong. Lalu hitung kedua kelompok bersama.',
        '4 + 3 = 7. Satu petak masih kosong.', {start: 4}),
      mission(4, 5, 2, 10, 'Ada 7 kubus. Lengkapi sampai 10.',
        'Tiap baris muat 5 kubus. Berapa petak yang masih kosong?',
        'Ada 3 petak kosong tadi. Jadi 7 + 3 = 10.', {start: 7}),
      mission(7, 5, 3, 14, 'Ada 8 kubus. Tambahkan 6 kubus lagi.',
        'Buat 10 dulu. Berapa kubus dari 6 tadi yang belum dipasang?',
        '8 + 2 = 10. Tambah 4 lagi menjadi 14.', {start: 8}),
      mission(10, 5, 4, 19, 'Mulai dari 12 kubus. Tambah 3, lalu tambah 4 lagi.',
        'Lengkapi baris ketiga dulu. Lanjutkan menghitung di baris terakhir.',
        '12 + 3 = 15, lalu 15 + 4 = 19 kubus.', {start: 12})
    ]
  },
  {
    title: 'Baris perkalian', chapter: 4,
    missions: [
      mission(1, 2, 3, 4, 'Buat 2 baris penuh. Tiap baris berisi 2 kubus.',
        'Isi dua petak dalam satu baris. Ulangi di satu baris lain.',
        '2 + 2 = 4. Jadi 2 × 2 = 4.', {fullRows: true}),
      mission(2, 3, 3, 6, 'Susun 2 baris penuh dengan 3 kubus per baris.',
        'Setiap baris adalah satu kelompok. Hitung tiga kubus di tiap kelompok.',
        'Dua kelompok berisi 3 kubus. Jadi 2 × 3 = 6.', {fullRows: true}),
      mission(6, 3, 4, 9, 'Buat 3 baris penuh berisi 3 kubus per baris.',
        'Hitung tiga demi tiga setiap selesai mengisi satu baris.',
        '3 + 3 + 3 = 9. Jadi 3 × 3 = 9.', {fullRows: true}),
      mission(7, 4, 4, 12, 'Di rak ada 4 baris, masing-masing berisi 3 kubus. Susun ulang di papan dalam baris berisi 4 kubus.',
        'Jumlah kubus tetap saat letak baris dan kolom ditukar.',
        '4 × 3 = 3 × 4. Keduanya berisi 12 kubus.', {fullRows: true}),
      mission(9, 5, 4, 15, 'Susun 15 kubus dalam baris penuh. Tiap baris berisi 5 kubus.',
        'Selesai satu baris, kurangi sisa kubus dengan 5.',
        '15 ÷ 5 = 3. Ada 3 baris penuh berisi 5 kubus.', {fullRows: true})
    ]
  },
  {
    title: 'Bagian dari papan', chapter: 5,
    missions: [
      mission(1, 2, 1, 1, 'Isi setengah papan dengan kubus.',
        'Papan terbagi menjadi dua petak sama besar. Pilih satu bagian.',
        '1 dari 2 petak terisi. Itu setengah atau 1/2 papan.'),
      mission(2, 5, 1, 2, 'Isi dua perlima papan dengan kubus.',
        'Dua perlima ditulis 2/5. Angka di atas menunjukkan banyak petak yang diisi.',
        '2 dari 5 petak terisi. Bagian itu disebut dua perlima.'),
      mission(3, 4, 2, 3, 'Isi 3/8 papan dengan kubus.',
        'Penyebut 8 menghitung seluruh petak. Lihat pembilangnya untuk memilih banyak petak.',
        'Ada 3 petak terisi dari 8 petak. Itu 3/8 papan.'),
      mission(8, 3, 2, 4, 'Isi papan hingga tersisa 2/6 bagian yang kosong.',
        'Sisakan dua petak kosong. Isi petak lainnya.',
        '4/6 terisi dan 2/6 kosong. Jika digabung, 6/6 adalah satu papan utuh.'),
      mission(9, 4, 3, 6, 'Isi 1/3 dari 12 petak, lalu tambah 2 kubus.',
        'Bagi 12 petak menjadi tiga kelompok sama besar. Ambil satu kelompok, lalu tambah dua.',
        '12 ÷ 3 = 4. Setelah ditambah 2, ada 6 kubus.')
    ]
  },
  {
    title: 'Pecahan senilai', chapter: 4,
    missions: [
      mission(1, 3, 2, 2, 'Isi 1/3 papan dengan kubus. Ada 6 petak.',
        'Kalikan penyebut 3 dengan 2 agar menjadi 6. Kalikan pembilang dengan bilangan yang sama.',
        '1/3 = 2/6. Setiap bagian semula terbagi menjadi dua petak.', {parts: 3}),
      mission(2, 4, 2, 6, 'Tunjukkan 3/4 pada papan berisi 8 petak.',
        'Untuk mengubah 4 menjadi 8, kamu mengalikannya dengan berapa? Kalikan 3 dengan bilangan yang sama.',
        '3/4 = 6/8. Pembilang dan penyebut dikalikan 2.', {parts: 4}),
      mission(6, 5, 3, 6, 'Isi 2/5 bagian dari papan berisi 15 petak.',
        'Kelompokkan 15 petak menjadi lima bagian yang sama besar, lalu isi dua bagian.',
        '6 dari 15 petak terisi. Bagi kedua bilangan dengan 3 untuk mendapatkan 2/5.', {parts: 5}),
      mission(8, 4, 3, 8, 'Sudah terisi 4 dari 12 petak. Ubah isinya agar senilai dengan 4/6 papan.',
        'Penyebut berubah dari 6 menjadi 12. Apakah pembilangnya juga perlu diubah?',
        '4/6 = 8/12. Saat penyebut menjadi dua kali semula, pembilang juga harus dikali 2.', {start: 4, parts: 6}),
      mission(10, 4, 4, 10, 'Di papan lain, 15 dari 24 petak terisi. Tunjukkan bagian yang sama pada 16 petak.',
        'Sederhanakan 15/24 dengan membagi kedua bilangan dengan 3. Cari pecahan senilainya dengan penyebut 16.',
        '15/24 = 5/8 = 10/16. Kedua papan menunjukkan pecahan yang senilai.', {parts: 24})
    ]
  },
  {
    title: 'Volume balok', chapter: 5,
    missions: [
      mission(6, 2, 2, 8, 'Buat 2 lapis kubus penuh pada alas 2 × 2.',
        'Isi setiap petak di alas. Tambahkan satu kubus lagi di atas tiap kubus.',
        'Setiap lapis berisi 4 kubus. Volume kubus besar ini 2 × 2 × 2 = 8 satuan kubik.', {max: 2}),
      mission(6, 3, 2, 12, 'Buat balok berukuran 3 × 2 × 2. Sudah ada satu lapis.',
        'Panjang 3 dan lebar 2 menentukan isi tiap lapis. Lengkapi lapis kedua.',
        'Alas berisi 6 kubus. Dengan tinggi 2, volumenya 6 × 2 = 12 satuan kubik.', {start: 6, max: 3}),
      mission(7, 3, 2, 18, 'Buat balok dengan alas 3 × 2 dan volume 18 satuan kubik.',
        'Bagi volume dengan luas alas untuk mencari tinggi. Samakan tinggi semua tumpukan.',
        '18 ÷ (3 × 2) = 3. Semua tumpukan setinggi 3 kubus.', {max: 4}),
      mission(8, 4, 2, 24, 'Perbaiki susunan ini menjadi balok dengan alas 4 × 2 dan volume 24 satuan kubik.',
        'Hitung banyak kubus dalam satu lapis penuh. Periksa berapa lapis yang diperlukan.',
        'Setiap lapis berisi 8 kubus. Karena 24 ÷ 8 = 3, tinggi balok harus 3 kubus.', {start: 12, max: 4}),
      mission(9, 4, 3, 48, 'Ada 2 lapis penuh pada alas 4 × 3. Gandakan volumenya tanpa mengubah alas.',
        'Jika isi setiap lapis tetap, bagaimana caramu membuat volume dua kali semula?',
        'Volume awal 4 × 3 × 2 = 24. Empat lapis penuh memberi volume 48 satuan kubik.', {start: 24, max: 4})
    ]
  },
  {
    title: 'Persen di papan', chapter: 4,
    missions: [
      mission(1, 5, 2, 5, 'Isi 50% dari 10 petak.',
        '50% berarti 50 dari 100. Sederhanakan pecahannya.',
        '50% = 1/2. Setengah dari 10 petak adalah 5 petak.'),
      mission(4, 4, 3, 3, 'Isi 25% dari 12 petak.',
        'Empat bagian yang sama besar masing-masing bernilai 25%.',
        '25% = 1/4. Seperempat dari 12 adalah 3 petak.'),
      mission(4, 5, 4, 7, 'Isi 35% dari 20 petak.',
        'Hitung 10% dahulu. Gabungkan tiga kali 10% dengan setengah dari 10%.',
        '10% dari 20 adalah 2. Jadi 35% dari 20 adalah 2 + 2 + 2 + 1 = 7.'),
      mission(3, 4, 4, 10, 'Tunjukkan 62,5% pada papan berisi 16 petak.',
        'Gabungkan 50% dengan 12,5%. Ingat bahwa 12,5% sama dengan seperdelapan.',
        '50% dari 16 adalah 8 dan 12,5% dari 16 adalah 2. Jadi 62,5% dari 16 adalah 10.'),
      mission(8, 5, 4, 15, 'Dari 20 petak, 5 sudah terisi. Tambahkan kubus hingga tersisa 25% petak kosong.',
        'Kurangi 100% dengan persentase yang kosong untuk mencari persentase yang terisi.',
        '75% dari 20 adalah 15. Karena semula ada 5 kubus, perlu ditambah 10 kubus.', {start: 5})
    ]
  }
]

export function check(mission, heights) {
  const {cols, rows, max, target, fullRows, explain} = mission
  const retry = message => ({ok: false, message})
  if (!Array.isArray(heights) || heights.length !== rows * cols) {
    return retry('Ukuran papan berubah. Mulai lagi dari susunan awal.')
  }
  let total = 0
  for (const h of heights) {
    if (!Number.isInteger(h) || h < 0 || h > max) {
      return retry('Ada tumpukan yang tidak sesuai. Mulai lagi dari susunan awal.')
    }
    total += h
  }
  if (max > 1 && heights.some(h => h !== heights[0])) {
    return retry('Permukaan balok belum rata. Samakan tinggi semua tumpukan.')
  }
  if (fullRows) {
    for (let i = 0; i < heights.length; i += cols) {
      if (heights.slice(i, i + cols).some(h => h !== heights[i])) {
        return retry('Ada baris yang baru terisi sebagian. Isi sampai penuh atau kosongkan seluruh baris itu.')
      }
    }
  }
  if (total === target) return {ok: true, message: explain}
  if (max > 1) return retry(total < target
    ? 'Balok masih terlalu pendek. Apa yang terjadi jika satu lapis ditambahkan?'
    : 'Balok terlalu tinggi. Apa yang berubah jika satu lapis diambil?')
  if (fullRows) return retry(total < target
    ? 'Baris penuh masih kurang. Isi satu baris lagi.'
    : 'Baris penuh terlalu banyak. Kosongkan satu baris dulu.')
  return retry(total < target
    ? 'Kubusnya masih kurang. Tambah satu, lalu hitung lagi.'
    : 'Kubusnya terlalu banyak. Ambil satu, lalu hitung lagi.')
}

// Describe the child's current construction, including partial and oversized ones.
export function observe(m, heights, grade) {
  const total = heights.reduce((n,h) => n + h, 0)
  const area = heights.length
  if (m.max > 1) {
    const full = Math.min(...heights)
    const partial = total - full * area
    return full + ' lapis penuh' + (partial ? ' + ' + partial + ' kubus' : ' × ' + area + ' kubus')
  }
  if (m.fullRows) {
    const full = rowCounts(m, heights).filter(n => n === m.cols).length
    const rest = total - full * m.cols
    return full + ' baris penuh' + (rest ? ' + ' + rest + ' kubus' : ' × ' + m.cols + ' kubus')
  }
  if (grade === 6) {
    const percent = total * 100 / area
    const rounded = Math.round(percent * 10) / 10
    return total + '/' + area + (rounded === percent ? ' = ' : ' ≈ ') + String(rounded).replace('.', ',') + '% terisi'
  }
  if (grade >= 3) return total + '/' + area + ' terisi  ·  ' + (area - total) + '/' + area + ' kosong'
  const start = m.initial.reduce((n,h) => n+h,0)
  if (start) return start + (total >= start ? ' + ' : ' − ') + Math.abs(total - start) + ' = ' + total
  return total + ' terisi  ·  ' + (area - total) + ' kosong'
}

function rowCounts({cols, rows}, heights) {
  return Array.from({length:rows}, (_, i) => heights.slice(i*cols, (i+1)*cols).filter(Boolean).length)
}

// The two scales share a physical width. A reference third takes up the same
// space as two sixths on the child's scale. For rows and layers preserve the
// actual groups, so two constructions with the same total can look different.
export function compare(m, heights, grade) {
  const {max, cols, target} = m
  const area = heights.length
  const total = heights.reduce((a,b) => a + b, 0)
  const size = max > 1 ? area : m.fullRows ? cols : 1
  const groups = max > 1
    ? Array.from({length:max}, (_,i) => heights.filter(h => h>i).length)
    : m.fullRows ? rowCounts(m, heights) : [total]
  const grouped = max > 1 || m.fullRows
  const parts = m.parts || area
  const goal = grouped ? target / size + ' × ' + size :
    grade === 6 ? String(target * 100 / area).replace('.', ',') + '%' :
    grade >= 3 ? target * parts / area + '/' + parts : String(target)
  const shape = total === target && groups.some(n => n % size !== 0)
  const state = shape ? 'shape' : total < target ? 'short' : total > target ? 'over' : 'equal'
  let detail = observe(m, heights, grade)
  if (shape) detail = max > 1 ? 'Cukup! Ratakan tumpukannya.' : 'Cukup! Satukan baris yang terpisah.'
  else if (grouped) detail = (max > 1 ? 'Per lapis' : 'Per baris') + ' · ' + groups.join(' + ') + ' = ' + total
  else if (grade < 2 && !m.initial.some(Boolean)) {
    const delta = Math.abs(total - target)
    detail = state === 'equal' ? 'Sama banyak!' :
      (state === 'short' ? 'Kurang ' : 'Lebih ') + delta + ' kubus'
  }
  return {goal, groups, goalParts:grouped ? groups.length : parts,
    scale:area * max, total, state, detail, actual:grouped || grade < 3 ? String(total) : total + '/' + area}
}

// Offer just one reversible move. Keep the fullest rows, wherever they are,
// so a child can finish their own arrangement instead of copying a fixed key.
export function suggest(m, heights) {
  const total = heights.reduce((n,h) => n+h,0)
  const {target, cols} = m
  let index, remove
  if (m.max > 1) {
    const level = target / heights.length
    const highest = Math.max(...heights)
    remove = highest > level
    index = heights.indexOf(remove ? highest : Math.min(...heights))
    if (!remove && heights[index] === level) return null
  } else if (m.fullRows) {
    const order = rowCounts(m, heights).map((count,row) => ({count,row})).sort((a,b) => b.count - a.count)
    const keep = new Set(order.slice(0,target/cols).map(item => item.row))
    index = heights.findIndex((h,i) => h && !keep.has(Math.floor(i/cols)))
    remove = index >= 0
    if (!remove) index = heights.findIndex((h,i) => !h && keep.has(Math.floor(i/cols)))
    if (index < 0) return null
  } else {
    if (total === target) return null
    remove = total > target
    index = heights.indexOf(Number(remove))
  }
  const changed = heights.some((h,i) => h !== m.initial[i])
  const row = Math.floor(index / cols) + 1
  const col = index % cols + 1
  const where = m.rows === 1 ? 'petak ke-' + col + ' dari kiri' : 'baris ' + row + ', kolom ' + col
  const move = (remove ? 'Ambil' : 'Pasang') + ' satu kubus di ' + where + '.'
  let clue = m.hint
  if (changed) {
    if (m.fullRows) clue = remove
      ? 'Simpan baris yang paling penuh. Baris mana yang bisa kamu kosongkan?'
      : 'Cari baris yang hampir penuh. Berapa petak yang perlu diisi?'
    else if (m.max > 1) clue = remove
      ? 'Coba kurangi tumpukan tertinggi. Berapa kubus yang muat dalam satu lapis?'
      : 'Coba lengkapi lapisan paling bawah yang masih berlubang. Lihat dari atas.'
    else clue = 'Sekarang ada ' + total + ' kubus. ' + (remove
      ? 'Coba ambil satu. Apakah jumlahnya lebih dekat dengan yang diminta?'
      : 'Coba tambah satu. Berapa jumlahnya sekarang?')
  }
  return {index, remove, clue, move}
}
