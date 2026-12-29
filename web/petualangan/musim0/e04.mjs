// E04 · Lipat membuka layar. Mengenal belasan dengan singgah di 10.
import {wadah,bervarian} from '../logika.mjs'
import {ucap} from '../../ucapan.mjs'

const Kata=n=>ucap(n)[0].toUpperCase()+ucap(n).slice(1)
const sel=n=>Object.fromEntries(Array.from({length:n},(_,i)=>['sel'+(i+1),{rupa:'sel',nilai:1,label:'1',nama:'baterai kecil'}]))
const batang=r=>r.luar().find(id=>r.benda(id).rupa==='batang')
const kemas=di=>[{dari:'sel',banyak:10,jadi:'batang',nama:'tabung isi sepuluh',label:'10',di}]

// Dua tabung, dan salah satu harus penuh. Tabung mana pun yang diisi, sisanya sama banyak.
const tabung=['tabung1','tabung2']
const kunci=({tabung:[a,b]})=>{
  const semua=Object.keys(sel(a+b)),kait=r=>batang(r)?10:Math.max(...tabung.map(r.banyak))
  const terima=w=>(b,r)=>r.di(batang(r))===w?'Tabung ini sudah tertutup rapat.':b.rupa==='sel'||!r.banyak(w)||'Masih ada baterai kecil di dalamnya.'
  return wadah({
    benda:sel(a+b),
    wadah:{
      tabung1:{nama:'tabung pertama',muat:10,terima:terima('tabung1')},
      tabung2:{nama:'tabung kedua',muat:10,terima:terima('tabung2')},
      kunci:{nama:'lubang kunci',muat:1,terima:b=>b.rupa==='batang'||'Baterai kecilnya menggelinding keluar. Lubangnya panjang.'}
    },
    letak:{tabung1:semua.slice(0,a),tabung2:semua.slice(a)},
    kemas:kemas(tabung),
    baca:r=>({isi:tabung.map(r.jumlah),kait:kait(r),tertutup:r.di(batang(r))||'',terbuka:r.banyak('kunci')===1,jumlah:a+b}),
    beres:r=>r.banyak('kunci')===1,
    umpan(r,kejadian){
      if(r.banyak('kunci'))return {nada:'pas',kata:`Klek! Kuncinya terbuka. Sepuluh dan ${ucap(a+b-10)}, ${ucap(a+b)}.`}
      if(batang(r))return {nada:'maju',kata:'Tabungnya tertutup rapat. Sekarang ada angka sepuluh.'}
      if(kejadian.some(k=>k.jenis==='buka'))return {nada:'kurang',kata:'Tabungnya terbuka lagi. Isinya tetap sepuluh.'}
      if(kait(r)===10)return {nada:'maju',kata:'Sepuluh kait terangkat. Tutup tabungnya berkedip.'}
      return {nada:kejadian.some(k=>r.banyak(k.ke)===kait(r))?'maju':'kurang',kata:`${Kata(kait(r))} kait terangkat. Layarnya masih terjepit.`}
    },
    langkah(r){
      if(batang(r))return {jenis:'pindah',benda:batang(r),ke:'kunci'}
      const [isi,lain]=r.banyak('tabung1')<r.banyak('tabung2')?['tabung2','tabung1']:tabung
      return r.banyak(isi)===10?{jenis:'kemas',wadah:isi}:{jenis:'pindah',benda:r.isi(lain).at(-1),ke:isi}
    },
    petunjuk:r=>[
      ...(batang(r)?['Tabung penuh ini bisa masuk ke mana?','Lihat lubang kunci di bawah layar.']
        :kait(r)===10?['Tabungnya sudah penuh. Apa yang berkedip?','Lihat tutup di ujung tabung.']
        :['Tabung mana yang hampir penuh?','Baterai kecil boleh pindah ke tabung yang lain.']),
      'Lihat, seperti ini.'
    ]
  })
}

// Lampu layar punya lima tempat. Terlalu banyak baterai lepas di sana membuat tabungnya tidak bisa penuh.
const muatan=({dok:n})=>wadah({
  benda:sel(n),
  wadah:{
    dok:{nama:'dok',muat:n},
    mesin:{nama:'mesin Lipat',muat:1,terima:b=>b.rupa==='batang'||'Baterai kecilnya menggelinding keluar dari mesin.'},
    lampu:{nama:'lampu layar',muat:5,terima:b=>b.rupa==='sel'||'Tabung ini terlalu panjang untuk lampu layar.'}
  },
  letak:{dok:Object.keys(sel(n))},
  kemas:kemas(['dok']),
  baca(r){
    const tenaga=r.jumlah('mesin')+r.jumlah('lampu')
    return {tenaga,jumlah:n,sayap:tenaga/n,mesin:r.banyak('mesin')===1,lampu:r.banyak('lampu'),
      lepas:r.isi('dok').filter(id=>r.benda(id).rupa==='sel').length}
  },
  beres:r=>r.banyak('mesin')===1&&!r.banyak('dok'),
  umpan(r,kejadian){
    const [k={}]=kejadian,dok=r.banyak('dok')
    if(r.banyak('mesin')&&!dok)return {nada:'pas',kata:`Semua sudah naik! Sepuluh dan ${ucap(n-10)}, ${ucap(n)}.`}
    if(k.jenis==='kemas')return {nada:'maju',kata:'Sepuluh baterai kecil masuk ke satu tabung.'}
    if(k.jenis==='buka')return {nada:'kurang',kata:'Tabungnya terbuka lagi. Isinya tetap sepuluh.'}
    if(k.ke==='mesin')return {nada:'maju',kata:'Brrr! Mesin Lipat hidup.'}
    if(k.dari==='mesin')return {nada:'kurang',kata:'Mesinnya berhenti. Tabungnya kembali ke dok.'}
    if(k.ke==='dok')return {nada:'kurang',kata:'Satu lampu layar padam lagi.'}
    if(!batang(r)&&dok<10)return {nada:'lebih',kata:`Di dok tinggal ${ucap(dok)}. Tabungnya tidak bisa penuh.`}
    return {nada:'maju',kata:`${Kata(r.banyak('lampu'))} lampu layar menyala.`}
  },
  langkah(r){
    const b=batang(r)
    if(!b)return r.banyak('dok')<10?{jenis:'pindah',benda:r.isi('lampu').at(-1),ke:'dok'}:{jenis:'kemas',wadah:'dok'}
    return r.di(b)==='dok'?{jenis:'pindah',benda:b,ke:'mesin'}:{jenis:'pindah',benda:r.isi('dok')[0],ke:'lampu'}
  },
  petunjuk(r){
    const b=batang(r)
    return [
      ...(b?r.di(b)==='dok'?['Tabung penuh ini cocok di mana?','Lihat tempat panjang di mesin Lipat.']
          :['Siapa yang masih tertinggal di dok?','Lihat tempat kecil di lampu layar.']
        :r.banyak('dok')<10?['Mengapa tabungnya tidak bisa penuh?','Lihat baterai yang sudah naik ke lampu.']
        :['Mesin Lipat mau tabung yang penuh. Bagaimana mengisinya?','Lihat tabung kosong di samping baterai kecil.']),
      'Lihat, seperti ini.'
    ]
  }
})

const angka=[{tabung:[8,5],dok:14},{tabung:[7,5],dok:12},{tabung:[6,8],dok:13}]

export default {
  id:'E04',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'dermaga',kata:[
      {oleh:'lipat',rasa:'cemas',kata:'Assalamu’alaikum! Ada teman di atas sana?'},
      {oleh:'kila',rasa:'heran',kata:'Wa’alaikumussalam! Suaramu dari bawah dermaga. Kamu siapa?'},
      {oleh:'lipat',rasa:'sedih',kata:'Aku Lipat, kapal lipat. Layarku terjepit.'},
      {oleh:'kila',rasa:'tenang',kata:'Sabar, ya. Bismillah, kami turun menolongmu.'}
    ]},
    {jenis:'jelajah',ke:'kolong',kata:'Turun ke bawah dermaga. Kila menerangi jalannya.'},
    {jenis:'coba',id:'kunci',tempat:'kolong',tugas:'Buat satu tabung penuh untuk membuka layar Lipat.',
      buka:[
        {oleh:'lipat',kata:'Kuncinya hanya mau tabung yang penuh.'},
        {oleh:'guru',kata:'Kalau sudah penuh, ketuk tutupnya. Lalu masukkan ke kunci.'}
      ],
      soal:bervarian(angka,kunci),
      tutup:[
        {oleh:'guru',kata:'Wuuush! Sepuluh kait terbuka bersama-sama.'},
        {oleh:'lipat',rasa:'senang',kata:'Alhamdulillah, layarku bebas! Terima kasih, teman-teman.'}
      ]},
    {jenis:'jelajah',ke:'geladak',kata:'Lipat sudah mengapung. Ayo kita muat baterainya.'},
    {jenis:'coba',id:'muatan',tempat:'geladak',tugas:'Muat semua baterai kecil ke kapal Lipat.',
      buka:[
        {oleh:'lipat',kata:'Mesinku memakai satu tabung penuh.'},
        {oleh:'lipat',kata:'Lampu layarku memakai baterai kecil satu-satu.'},
        {oleh:'guru',kata:'Ketuk tabung kosong di dok. Sepuluh baterai akan masuk.'}
      ],
      soal:bervarian(angka,muatan),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Alhamdulillah, sayapku terbuka! Sekarang aku bisa berlayar.'},
        {oleh:'lipat',rasa:'tenang',kata:'Masih ada tempat kosong. Itu untuk teman yang tertinggal.'}
      ]},
    {jenis:'tanda',tempat:'geladak'},
    {jenis:'cerita',id:'tutup',tempat:'geladak',kata:[
      {oleh:'kila',rasa:'heran',kata:'Lipat, tempat kecil yang kosong ini untuk apa?'},
      {oleh:'lipat',rasa:'tenang',kata:'Dari dulu kosong. Aku juga belum tahu.'},
      {oleh:'tera',kata:'Nanti kita cari yang pas di situ.'},
      {oleh:'kila',rasa:'semangat',kata:'Sekarang kita berlayar ke mercusuar, insya Allah!'}
    ]}
  ]
}
