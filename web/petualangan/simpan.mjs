// Simpanan petualangan di perangkat ini, terpisah dari jawaban latihan (`arkana.ja1.progress.v1`).
// Tidak ada nama, lokasi atau rekaman anak. Isinya:
//   { versi, episode:{E07:{dibuka,tamat,kali,titik,pada}}, tanda:[id], pilihan:{nama:{nilai,pada}}, terakhir:{id,tempat,pada} }
import {episode as daftar} from './naskah.mjs'

export const namaSimpanan='arkana.ja1.adventure.v1'
const skema=1,jeda=400,panjangRiwayat=20
const kunciPendamping='kunciPendamping'

const objek=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const bulat=x=>Number.isInteger(x)&&x>=0?x:0
const waktu=x=>Number.isFinite(x)?x:0
const kosong=()=>({versi:skema,episode:{},tanda:[],pilihan:{},terakhir:null})

// Tombol Batal bisa punya puluhan keadaan. Cukup simpan yang pertama, untuk Ulang, dan yang terbaru.
// Dengan begitu 42 episode yang sedang berjalan tetap muat bersama jawaban latihan.
const ringkas=r=>r.length>panjangRiwayat?[r[0],...r.slice(1-panjangRiwayat)]:[...r]

function rapikanTitik(t){
  if(!objek(t)||!Number.isInteger(t.langkah)||t.langkah<0)return null
  const rapi={...t,varian:bulat(t.varian),keadaan:objek(t.keadaan)?{...t.keadaan}:{},tempat:typeof t.tempat==='string'?t.tempat:null}
  if(t.dialog&&['','buka','tutup'].includes(t.dialog.bagian))rapi.dialog={bagian:t.dialog.bagian,n:bulat(t.dialog.n)}
  else delete rapi.dialog
  if(Array.isArray(t.riwayat))rapi.riwayat=ringkas(t.riwayat)
  else delete rapi.riwayat
  return rapi
}

// Bagian yang rusak dibuang, sisanya tetap dipakai. Episode yang belum dikenal versi ini ikut dibawa
// supaya tidak hilang, tetapi tidak pernah dikembalikan ke pemanggil.
function rapikan(d){
  const h=kosong()
  if(objek(d.episode))for(const [id,e] of Object.entries(d.episode))if(/^E\d+$/.test(id)&&objek(e))
    h.episode[id]={dibuka:e.dibuka===true,tamat:e.tamat===true,kali:bulat(e.kali),titik:rapikanTitik(e.titik),pada:waktu(e.pada)}
  if(Array.isArray(d.tanda))h.tanda=[...new Set(d.tanda.filter(t=>typeof t==='string'))]
  if(objek(d.pilihan))for(const [nama,p] of Object.entries(d.pilihan))if(objek(p))h.pilihan[nama]={nilai:p.nilai,pada:waktu(p.pada)}
  if(objek(d.terakhir)&&typeof d.terakhir.id==='string')
    h.terakhir={id:d.terakhir.id,tempat:typeof d.terakhir.tempat==='string'?d.terakhir.tempat:null,pada:waktu(d.terakhir.pada)}
  return h
}

// Dua tab: fakta yang hanya bertambah digabung, sisanya mengikuti yang ditulis paling akhir.
const terbaru=(a,b)=>!a||b&&b.pada>a.pada?b:a
function gabung(a,b){
  const h=kosong(),semua=bagian=>new Set([...Object.keys(a[bagian]),...Object.keys(b[bagian])])
  for(const id of semua('episode')){
    const x=a.episode[id],y=b.episode[id]
    h.episode[id]={...terbaru(x,y),dibuka:!!(x?.dibuka||y?.dibuka),tamat:!!(x?.tamat||y?.tamat),kali:Math.max(x?.kali||0,y?.kali||0)}
  }
  h.tanda=[...new Set([...b.tanda,...a.tanda])]
  for(const nama of semua('pilihan'))h.pilihan[nama]=terbaru(a.pilihan[nama],b.pilihan[nama])
  h.terakhir=terbaru(a.terakhir,b.terakhir)
  return h
}

/**
 * Buka simpanan. `storage` boleh null, penuh atau diblokir: permainan tetap berjalan di memori dan
 * `gagal` dipanggil sekali. `jendela` hanya diganti oleh tes.
 */
export function bukaSimpanan(storage,{gagal=()=>{},jendela=globalThis}={}){
  let data=kosong(),terlihat=null,masaDepan=false,sudahGagal=false,tunda=0
  const pemantau=new Set()

  function muat(){
    let teks,d
    try{teks=storage.getItem(namaSimpanan)}catch{return}
    if(teks===terlihat)return
    terlihat=teks
    if(teks===null)return
    try{d=JSON.parse(teks)}catch{/* diperlakukan sebagai rusak di bawah */}
    if(!objek(d)||!Number.isInteger(d.versi)||d.versi<1){
      try{if(storage.getItem(namaSimpanan+'.rusak')===null)storage.setItem(namaSimpanan+'.rusak',teks)}catch{/* tidak ada ruang untuk cadangan */}
      return
    }
    masaDepan=d.versi>skema
    data=gabung(data,rapikan(d))
  }
  function tulis(){
    clearTimeout(tunda)
    tunda=0
    // Tab lain mungkin sudah menulis sejak terakhir kali dibaca.
    muat()
    try{
      if(masaDepan)throw new Error('Ditulis aplikasi yang lebih baru')
      const teks=JSON.stringify(data)
      if(teks===terlihat)return
      storage.setItem(namaSimpanan,teks)
      terlihat=teks
    }catch{
      if(!sudahGagal){sudahGagal=true;gagal()}
    }
  }
  const siram=()=>{if(tunda)tulis()}
  const kabari=()=>{for(const fn of [...pemantau])fn()}

  // Jam perangkat bisa mundur. Catatan yang lebih baru harus tetap menang atas yang digantikannya.
  const kini=lama=>Math.max(Date.now(),(lama?.pada||0)+1)
  const dikenal=id=>Object.hasOwn(daftar,id)
  const catatan=id=>data.episode[id]??={dibuka:false,tamat:false,kali:0,titik:null,pada:0}
  const singgah=(id,tempat)=>{data.terakhir={id,tempat,pada:kini(data.terakhir)}}
  // Nilai yang jenisnya berbeda dari bawaannya dianggap rusak. Bawaan null menerima jenis apa pun.
  const pilihan=(nama,bawaan)=>{
    const nilai=data.pilihan[nama]?.nilai
    return nilai===undefined||bawaan!=null&&typeof nilai!==typeof bawaan?bawaan:nilai
  }
  const aturPilihan=(nama,nilai)=>{
    data.pilihan[nama]={nilai,pada:kini(data.pilihan[nama])}
    tulis()
  }
  const kunci=()=>pilihan(kunciPendamping,false)

  muat()
  jendela.addEventListener?.('storage',e=>{
    if(e.key!==namaSimpanan)return
    muat()
    kabari()
  })
  jendela.addEventListener?.('pagehide',siram)
  jendela.document?.addEventListener('visibilitychange',siram)

  return {
    /** Salinan catatan satu episode, atau null kalau belum pernah dibuka. */
    episode(id){
      const e=dikenal(id)&&data.episode[id]
      return e?{dibuka:e.dibuka,tamat:e.tamat,kali:e.kali,titik:structuredClone(e.titik)}:null
    },
    /**
     * Catat episode yang mulai dimainkan. `dibuka` menetap, jadi hanya diberikan kalau syaratnya
     * terpenuhi (`berhak`). Yang dibuka lewat kunci pendamping terkunci lagi saat kunci dimatikan,
     * kecuali sudah tamat. Titik simpannya tidak dihapus.
     */
    buka(id,berhak=!kunci()){
      if(!dikenal(id))return
      const e=catatan(id)
      if(berhak)e.dibuka=true
      if(data.terakhir?.id!==id)singgah(id,null)
      tulis()
    },
    /** Titik simpan sesudah satu gerakan. Boleh sering dipanggil: tulisannya digabung tiap 0,4 detik. */
    catat(id,titik){
      const rapi=dikenal(id)&&rapikanTitik(titik)
      if(!rapi)return
      const e=catatan(id)
      e.titik=rapi
      e.pada=kini(e)
      singgah(id,rapi.tempat)
      tunda||=setTimeout(tulis,jeda)
    },
    /** Episode selesai. Aman dipanggil dua kali: `kali` hanya bertambah untuk perjalanan yang berjalan. */
    tamat(id){
      if(!dikenal(id))return
      const e=catatan(id)
      if(!e.tamat||e.titik)e.kali++
      e.tamat=true
      e.titik=null
      e.pada=kini(e)
      tulis()
    },
    /** Mulai lagi dari awal. Hanya titik simpan yang dihapus, bukan akses atau riwayat tamat. */
    ulang(id){
      const e=dikenal(id)&&data.episode[id]
      if(!e?.titik)return
      e.titik=null
      e.pada=kini(e)
      tulis()
    },
    tandaDitemukan:id=>data.tanda.includes(id),
    temukan(id){
      if(data.tanda.includes(id))return
      data.tanda.push(id)
      tulis()
    },
    daftarTanda:()=>[...data.tanda],
    get kunci(){return kunci()},
    aturKunci(nyala){
      aturPilihan(kunciPendamping,!!nyala)
      kabari()
    },
    pilihan,
    aturPilihan,
    terakhir:()=>data.terakhir&&dikenal(data.terakhir.id)?{id:data.terakhir.id,tempat:data.terakhir.tempat}:null,
    /** `fn` dipanggil saat tab lain menulis simpanan ini, atau kunci pendamping diubah. */
    pantau(fn){
      pemantau.add(fn)
      return ()=>{pemantau.delete(fn)}
    }
  }
}
