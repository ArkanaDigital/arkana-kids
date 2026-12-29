// E02 · Gerbong yang belum penuh. Mencari pasangan 10 dengan paket baterai 1, 2 dan 3.
import {wadah,bervarian} from '../logika.mjs'
import {ucap} from '../../ucapan.mjs'

const Kata=n=>ucap(n)[0].toUpperCase()+ucap(n).slice(1)
const paket=Object.fromEntries([3,2,2,1,1].map((n,i)=>['paket'+(i+1),
  {rupa:'baterai',nilai:n,panjang:n,warna:['kuning','hijau','biru'][n-1],nama:`paket ${ucap(n)} baterai`}]))
const semua=Object.keys(paket)
const tetap=n=>Object.fromEntries(Array.from({length:n},(_,i)=>['tetap'+(i+1),
  {rupa:'baterai',nilai:1,panjang:1,warna:'putih',nama:'baterai terpasang'}]))

// Paket berjajar sesudah baterai yang terpasang. `lewat` adalah bagian yang keluar dari tempat kesepuluh.
function jajar(r,w,n){
  let isi=n
  const deret=r.isi(w).map(id=>{
    const {panjang}=r.benda(id),mulai=isi
    isi+=panjang
    return {benda:id,mulai,panjang,lewat:Math.max(0,Math.min(panjang,isi-10))}
  })
  return {isi,gelap:Math.max(0,10-isi),lebih:Math.max(0,isi-10),deret}
}

// Susunan pas yang paling dekat dengan susunan anak. Paket yang masuk terakhir lebih dulu dilepas.
function pilihPaket(r,w,butuh){
  const di=r.isi(w)
  let dekat
  for(let m=0;m<1<<semua.length;m++){
    const pakai=semua.filter((_,i)=>m>>i&1)
    if(pakai.reduce((n,id)=>n+paket[id].nilai,0)!==butuh)continue
    const masuk=pakai.filter(id=>!di.includes(id)),keluar=di.filter(id=>!pakai.includes(id))
    const beda=masuk.length+keluar.reduce((n,id)=>n+1-di.indexOf(id)/100,0)
    if(!dekat||beda<dekat.beda)dekat={beda,masuk,keluar}
  }
  if(dekat.keluar.length)return {jenis:'pindah',benda:dekat.keluar.at(-1),ke:'rak'}
  return dekat.masuk.length?{jenis:'pindah',benda:dekat.masuk[0],ke:w}:null
}

// Paket yang baru masuk selalu di ujung, dan sisanya merapat. Paket paling belakang tidak perlu dipindah lagi.
const merapat=(w,def)=>{
  const soal=wadah(def)
  return {...soal,aksi(s,a){
    const h=soal.aksi(s,a)
    if(!h.state||a.jenis!=='pindah')return h
    const r=soal.pembaca(h.state),ada=r.isi(w).filter(id=>id!==a.benda),isi=r.di(a.benda)===w?[...ada,a.benda]:ada
    isi.forEach((id,i)=>{h.state.b[id]=[w,i]})
    if(isi.includes(a.benda)&&isi.every((id,i)=>s.b[id][0]===w&&s.b[id][1]===i))return {tolak:''}
    return {...h,kejadian:h.kejadian.map(k=>k.benda===a.benda&&k.ke===w?{...k,slot:isi.length-1}:k)}
  }}
}

const isian=(n,w,nama)=>({
  benda:{...paket,...tetap(n)},
  wadah:{
    rak:{nama:'troli baterai',muat:5},
    [w]:{nama,muat:5},
    tetap:{nama:'baterai yang sudah terpasang',muat:n,kunci:()=>'Baterai ini sudah terpasang kuat.'}
  },
  letak:{rak:semua,tetap:Object.keys(tetap(n))}
})

// Tiap baterai menyalakan satu jendela dan memutar roda sepersepuluh putaran.
const gerbong=({gerbong:n})=>merapat('gerbong',{
  ...isian(n,'gerbong','gerbong kereta'),
  baca(r){const j=jajar(r,'gerbong',n);return {...j,roda:Math.min(j.isi,10)/10}},
  beres:r=>n+r.jumlah('gerbong')===10,
  umpan(r){
    const {isi}=jajar(r,'gerbong',n)
    if(isi>10)return {nada:'lebih',kata:'Ada baterai yang menggantung di luar. Pintunya tidak bisa menutup.'}
    if(isi===10)return {nada:'pas',kata:`Semua jendela menyala! ${Kata(n)} dan ${ucap(10-n)}, sepuluh.`}
    return {nada:r.banyak('gerbong')?'maju':'kurang',
      kata:`${Kata(isi)} jendela menyala. Rodanya ${isi<8?'baru bergerak sedikit':'hampir berputar penuh'}.`}
  },
  langkah:r=>pilihPaket(r,'gerbong',10-n),
  petunjuk:r=>[
    ...(n+r.jumlah('gerbong')>10?['Mengapa pintunya tidak bisa menutup?','Lihat baterai yang menggantung di luar.']
      :['Berapa jendela yang masih gelap?','Satu baterai menyalakan satu jendela. Lihat panjang paketnya.']),
    'Lihat, seperti ini.'
  ]
})

// Lampu di tepi rel menunjukkan sejauh mana tenaganya sampai. Rel baru berputar saat tuas ditarik.
const rel=({mesin:n})=>merapat('mesin',{
  ...isian(n,'mesin','mesin rel putar'),
  alat:{meja:{rupa:'roda',nama:'rel putar',min:0,max:n+9,awal:n,kunci:()=>'Relnya berat sekali. Tuas merah bisa menggerakkannya.'}},
  tekan:{tuas:{rupa:'tuas',nama:'tuas merah',jalan(r,s){
    const dari=r.alat('meja'),ke=n+r.jumlah('mesin')
    if(dari===ke)return 'Tuasnya kembali. Relnya tidak bergerak.'
    s.a.meja=ke
    return [{jenis:'putar',alat:'meja',dari,ke}]
  }}},
  baca:r=>({...jajar(r,'mesin',n),meja:r.alat('meja'),tujuan:10}),
  beres:r=>r.alat('meja')===10,
  umpan(r,kejadian){
    const isi=n+r.jumlah('mesin'),meja=r.alat('meja')
    if(kejadian.some(k=>k.alat==='tuas'))return meja===10?{nada:'pas',kata:`Klek! Relnya tersambung. ${Kata(n)} dan ${ucap(10-n)}, sepuluh.`}
      :meja<10?{nada:'kurang',kata:'Relnya berhenti sebelum sampai di jalur bukit.'}
      :{nada:'lebih',kata:'Relnya berputar terlalu jauh. Jalur bukit terlewat.'}
    if(isi>10)return {nada:'lebih',kata:'Lampunya menyala sampai melewati jalur bukit.'}
    if(isi===10)return {nada:'maju',kata:'Lampunya menyala sampai ke jalur bukit.'}
    return {nada:kejadian.some(k=>k.ke==='mesin')?'maju':'kurang',kata:`${Kata(isi)} lampu menyala. Jalur bukit masih di depan.`}
  },
  langkah:r=>pilihPaket(r,'mesin',10-n)||{jenis:'tekan',alat:'tuas'},
  petunjuk(r){
    const isi=n+r.jumlah('mesin')
    return [
      ...(isi>10?['Mengapa lampunya melewati jalur bukit?','Lihat baterai yang masuk paling akhir.']
        :isi<10?['Sampai mana lampunya menyala?','Satu baterai memutar rel satu langkah.']
        :['Lampunya sudah sampai. Apa yang menggerakkan rel?','Lihat tuas merah di samping rel.']),
      'Lihat, seperti ini.'
    ]
  }
})

const angka=[{gerbong:6,mesin:7},{gerbong:5,mesin:8},{gerbong:4,mesin:6}]

export default {
  id:'E02',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'peron',kata:[
      {oleh:'guru',kata:'Tut, tut, pesss. Keretanya tidak bisa berangkat.'},
      {oleh:'tera',rasa:'cemas',kata:'Baterainya kurang. Tapi gudangnya gelap sekali.'},
      {oleh:'kila',rasa:'semangat',kata:'Aku terangi, ya. Cahayaku kecil, tapi kita coba. Bismillah!'},
      {oleh:'tera',rasa:'senang',kata:'Nah, kelihatan! Itu paket baterainya.'}
    ]},
    {jenis:'coba',id:'gerbong',tempat:'peron',tugas:'Nyalakan semua jendela gerbong.',
      buka:[
        {oleh:'guru',kata:'Satu baterai menyalakan satu jendela.'},
        {oleh:'guru',kata:'Ada paket pendek, ada paket panjang. Coba bawa ke gerbong.'}
      ],
      soal:bervarian(angka,gerbong),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Kereta besar ini tertolong cahaya kecilmu, Kila.'},
        {oleh:'guru',kata:'Gerbongnya sudah siap, tetapi relnya belum tersambung.'}
      ]},
    {jenis:'jelajah',ke:'depo',kata:'Ikuti rel sampai ke ujung stasiun.'},
    {jenis:'coba',id:'rel',tempat:'depo',tugas:'Putar rel sampai tersambung ke jalur bukit.',
      buka:[
        {oleh:'tera',rasa:'heran',kata:'Rel ini bisa berputar! Tapi berhenti di tengah.'},
        {oleh:'guru',kata:'Isi baterainya, lalu tarik tuas merah.'}
      ],
      soal:bervarian(angka,rel),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Pas di lampu kesepuluh. Seperti gerbong tadi, sepuluh lagi!'},
        {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, keretanya bisa berangkat!'}
      ]},
    {jenis:'tanda',tempat:'depo'},
    {jenis:'cerita',id:'tutup',tempat:'depo',kata:[
      {oleh:'kila',rasa:'tenang',kata:'Sebelum berangkat, kita baca doa naik kendaraan dulu.'},
      {oleh:'guru',kata:'Tuuut! Kereta mendaki ke Bukit Tenda.'},
      {oleh:'tera',rasa:'cemas',kata:'Lihat, tendanya tertiup angin! Ada lentera kecil di sana.'},
      {oleh:'kila',rasa:'semangat',kata:'Insya Allah kita bisa menolong mereka.'}
    ]}
  ]
}
