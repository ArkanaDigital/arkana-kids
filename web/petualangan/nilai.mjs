// Nilai satu bab: rata-rata persen sepuluh lembarnya. Tanpa DOM, supaya bisa diuji di Node.
export const ambang=80

/** Sepuluh lembar satu bab menurut urutan buku, atau null kalau babnya tidak ada. */
export function lembarBab(buku,musim,bab){
  const lembar=buku.levels[musim]?.chapters[bab-1]?.worksheets.map(id=>buku.worksheets[id])
  return lembar?.length&&lembar.every(Boolean)?lembar:null
}

/**
 * Lembar selesai (`final`) kalau setiap soal sudah diisi dan diperiksa. Jawaban salah tetap selesai
 * dengan nilainya. Ini terpisah dari `done` di catatan, yaitu bintang untuk semua jawaban benar.
 *
 * `kosong` berisi soal yang belum terisi saat diperiksa. Catatan aplikasi lama belum memilikinya, jadi
 * lembar lama yang semua soalnya punya hasil dianggap selesai dan soal kosongnya dihitung salah.
 */
export function nilaiLembar(lembar,catatan){
  const soal=lembar.questions.map(q=>q.id),hasil=catatan?.results??{}
  const kosong=Array.isArray(catatan?.kosong)?catatan.kosong:[]
  return {
    id:lembar.id,
    benar:soal.filter(id=>hasil[id]===true).length,
    total:soal.length,
    final:soal.every(id=>typeof hasil[id]==='boolean'&&!kosong.includes(id))
  }
}

const fpb=(a,b)=>b?fpb(b,a%b):a
const kpk=(a,b)=>a/fpb(a,b)*b

/**
 * `lembar`: sepuluh lembar dari `lembarBab`. `catatan`: `sheets` di `arkana.ja1.progress.v1`.
 * Lembar yang belum selesai menyumbang nol, jadi `persen` adalah nilai yang sudah pasti di tangan.
 */
export function nilaiBab(lembar,catatan){
  const rincian=lembar.map(s=>nilaiLembar(s,catatan?.[s.id]))
  const kurang=rincian.filter(r=>!r.final).map(r=>r.id)
  // Samakan penyebutnya dulu. Dengan bilangan bulat, 79,9167 tidak pernah dianggap 80.
  const penyebut=rincian.reduce((n,r)=>kpk(n,r.total),1)
  const jumlah=rincian.reduce((n,r)=>n+(r.final?r.benar*penyebut/r.total:0),0)
  const penuh=penyebut*rincian.length
  return {
    lengkap:!kurang.length,
    lulus:!kurang.length&&100*jumlah>=ambang*penuh,
    persen:100*jumlah/penuh,
    teks:String(Math.round(10000*jumlah/penuh)/100).replace('.',','),
    rincian,
    kurang
  }
}
