// Only public teaching prompts go to the speech engine. Never pass a child's input.
export const responses = {
  lanjut: 'Tepat sekali! Yuk, kita lanjut.',
  teliti: 'Betul! Kamu sudah teliti.',
  semua: 'Masya Allah, semua jawabanmu benar! Bagus sekali!',
  sebagian: 'Sebagian sudah benar.',
  ulang: 'Tidak apa-apa. Ayo kita coba lagi, pelan-pelan.',
  coba: 'Belum tepat. Coba perhatikan lagi, ya.',
  kosong: 'Yuk, isi jawabanmu dulu.',
  misi: 'Alhamdulillah, misimu berhasil!'
}

function filled(value) {
  if (value && typeof value === 'object') return Object.values(value).some(filled)
  return value !== undefined && value !== null && String(value).trim().length > 0
}

// Give a useful next step without reading a worked example or the answer.
const tips = {
  count: 'Sentuh setiap balok satu kali sambil menghitung.',
  draw: 'Hitung petak yang kamu pilih. Sudah sama dengan angkanya?',
  order: 'Lihat lagi urutannya. Mulai dari yang kecil atau yang besar?',
  blocks: 'Hitung lagi balok yang tidak dicoret.',
  dots: 'Lihat tandanya dulu. Titiknya bertambah atau berkurang?',
  fill: 'Hitung titik yang baru kamu tambahkan saja.',
  match: 'Mulai dari kiri. Cari satu pasangan yang cocok dulu.',
  story: 'Dengarkan lagi ceritanya. Apa yang perlu kita cari?',
  pick: 'Bayangkan dua tumpukan balok. Mana yang lebih tinggi?',
  compare: 'Ujung runcing menghadap angka yang lebih kecil. Kalau sama, pilih sama dengan.',
  gap: 'Masukkan angkamu ke kotak, lalu hitung lagi kedua sisinya.',
  calc: 'Perhatikan tanda hitungnya, lalu hitung ulang pelan-pelan.',
  judge: 'Hitung sendiri dulu, lalu bandingkan hasilnya.',
  pattern: 'Coba lihat apa yang berubah dari satu bilangan ke bilangan berikutnya.',
  table: 'Cari dulu angka yang sudah diketahui.',
  gold: 'Hitung isi kantong dulu, lalu tambahkan keping di luar kantong.',
  fork: 'Hitung satu jalur sampai selesai, baru coba jalur lainnya.',
  sign: 'Lihat angka sebelum dan sesudah panah. Apa yang berubah?',
  chain: 'Gunakan hasil di satu pos untuk menghitung pos berikutnya.',
  bridge: 'Periksa lagi hasil di pos pertama, lalu lanjutkan.',
  trail: 'Ikuti panah satu per satu. Mulai lagi dari pos terakhir yang kamu yakini.',
  choice: 'Baca lagi pertanyaannya, lalu coba setiap pilihan.'
}

// A mid-sheet check evaluates the visible exercise only. The last page and
// matching boards show a total, so their feedback describes the entire sheet.
export function feedbackVoice(sheet, current, answers, {results, correct}) {
  const {questions, kind} = sheet
  const full = kind === 'match' || current === questions.length - 1
  if (correct === questions.length) return {clip: 'semua', cue: 'win'}
  if (!full) {
    const id = questions[current].id
    if (results[id]) return {clip: current % 2 ? 'teliti' : 'lanjut', cue: 'right'}
    return filled(answers[id]) ? {clip: 'coba', cue: 'retry', follow: tips[kind]}
      : {clip: 'kosong', cue: 'retry'}
  }
  if (correct > 0) {
    const first = questions.findIndex(q => !results[q.id]) + 1
    return {clip: 'sebagian', cue: 'partial', follow: kind === 'match'
      ? 'Yuk, lihat lagi pasangan yang belum tepat.'
      : 'Yuk, periksa lagi soal nomor ' + first + '.'}
  }
  const attempted = questions.some(q => filled(answers[q.id]))
  return attempted ? {clip: 'ulang', cue: 'retry', follow: tips[kind]}
    : {clip: 'kosong', cue: 'retry'}
}

// Exact recorded directions for visual activities. Prefer the device reader
// for changing quantities and stories. Offer a short recording if unavailable.
export function questionVoice(sheet) {
  switch (sheet.kind) {
    case 'count': return {clip: 'hitung'}
    case 'fill': return {clip: 'isi'}
    case 'match': return {fallback: 'pasangan'}
    case 'compare': return {fallback: 'banding'}
    case 'trail': case 'chain': case 'bridge': return {fallback: 'panah'}
    default: return {fallback: 'soal'}
  }
}
