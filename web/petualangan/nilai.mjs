// Nilai satu bab: rata-rata persen sepuluh lembarnya. Tanpa DOM, supaya bisa diuji di Node.
export const ambang=80

/** Sepuluh lembar satu bab menurut urutan buku, atau null kalau babnya tidak ada. */
export function lembarBab(buku,musim,bab){
  const kelas=buku.levels[musim],bagian=kelas?.chapters[bab-1],ids=bagian?.worksheets
  if(buku.edition!=='JA1'||buku.version!==1||kelas?.grade!==musim||bagian?.number!==bab||
    !Array.isArray(ids)||ids.length!==10)return null
  const awal=`JA1-${musim?'S'+musim:'TK'}-0${bab}-`,lembar=[]
  for(let i=0;i<10;i++){
    const id=ids[i],s=buku.worksheets[id]
    if(id!==awal+String(i+1).padStart(2,'0')||s?.id!==id||s.grade!==musim||s.chapter!==bab||s.sheet!==i+1||
      !s.questions?.length)return null
    lembar.push(s)
  }
  return lembar
}

// Hanya sekali, sebelum menerima jawaban baru. Catatan lama tidak membedakan jawaban kosong
// dari jawaban salah. Pertahankan semua isian dan bintang, akui hanya nilai sempurna yang utuh.
export function migrasiNilai(buku,state){
  if(state.versiNilai!==undefined)return false
  for(const [id,c] of Object.entries(state.sheets)){
    const soal=buku.worksheets[id]?.questions
    if(!soal?.length||c?.done!==true||c.score!==soal.length||c.kosong?.length)continue
    if(!soal.every(q=>c.results?.[q.id]===true&&c.answers?.[q.id]!=null&&String(c.answers[q.id]).trim()))continue
    c.revisi=0
    c.final={benar:c.score,total:soal.length,revisi:0}
  }
  state.versiNilai=1
  return true
}

// Hanya Periksa di akhir lembar atau di papan pasangan yang bisa menghasilkan nilai final.
// Bintang buku (done) dan pemeriksaan per soal tidak menentukan akses.
export function nilaiLembar(lembar,catatan){
  const soal=lembar.questions,hasil=catatan?.results,nilai=catatan?.final
  const benar=soal.filter(q=>hasil?.[q.id]===true).length,total=soal.length
  const final=nilai?.total===total&&nilai.benar===benar&&Number.isSafeInteger(nilai.revisi)&&
    nilai.revisi===catatan.revisi&&(!catatan.kosong||Array.isArray(catatan.kosong)&&!catatan.kosong.length)&&
    soal.every(q=>typeof hasil?.[q.id]==='boolean')
  return {id:lembar.id,benar,total,final}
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
