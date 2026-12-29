// E05 · Dua berkas di mercusuar. Membandingkan dua cara berhitung, lalu memperbaiki yang keliru.
import {wadah,bervarian} from '../logika.mjs'
import {ucap} from '../../ucapan.mjs'

const jalur=['kuning','biru']
const lensa=nilai=>Object.fromEntries(nilai.map((n,i)=>['lensa'+(i+1),{rupa:'lensa',nilai:n,
  label:(n<0?'−':'+')+Math.abs(n),warna:n<0?'ungu':'jingga',nama:`lensa ${n<0?'kurang':'tambah'} ${ucap(Math.abs(n))}`}]))

// Lensa tambah memanjangkan sinar, lensa kurang memendekkannya. Kedua sinar harus berhenti di tanda yang sama.
const sinar=({sumber,lensa:nilai},sasaran,tanda,letak)=>{
  const semua=Object.keys(lensa(nilai))
  const jejak=(r,j)=>r.isi(j).reduce((d,id)=>[...d,d.at(-1)+r.benda(id).nilai],[sumber])
  const ujung=(r,j)=>jejak(r,j).at(-1)

  // Dari semua pasangan yang benar, ambil yang paling sedikit bedanya dengan susunan anak.
  function terdekat(r){
    let dekat
    for(let m=0;m<3**semua.length;m++){
      const di=Object.fromEntries(semua.map((id,i)=>[id,['rak',...jalur][Math.floor(m/3**i)%3]]))
      if(!jalur.every(j=>{
        const isi=semua.filter(id=>di[id]===j)
        return isi.length<3&&isi.reduce((n,id)=>n+r.benda(id).nilai,sumber)===sasaran
      }))continue
      const beda=semua.filter(id=>di[id]!==r.di(id))
      if(!dekat||beda.length<dekat.beda.length)dekat={di,beda}
    }
    return dekat
  }
  const wadahJalur=nama=>({nama,muat:2,tukar:true})
  return wadah({
    benda:lensa(nilai),
    wadah:{rak:{nama:'rak lensa',muat:5},kuning:wadahJalur('jalur sinar kuning'),biru:wadahJalur('jalur sinar biru')},
    letak,
    baca:r=>({sasaran,ujung:Object.fromEntries(jalur.map(j=>[j,ujung(r,j)])),jejak:Object.fromEntries(jalur.map(j=>[j,jejak(r,j)])),
      selisih:Object.fromEntries(jalur.map(j=>[j,ujung(r,j)-sasaran]))}),
    beres:r=>jalur.every(j=>ujung(r,j)===sasaran),
    umpan(r,[{dari,ke}={}]){
      const ini=jalur.includes(ke)?ke:jalur.includes(dari)?dari:jalur[0],lain=jalur.find(j=>j!==ini)
      const a=ujung(r,ini)-sasaran,b=ujung(r,lain)-sasaran,sampai=`di angka ${ucap(ujung(r,ini))}. ${tanda[0].toUpperCase()+tanda.slice(1)}nya`
      if(!a&&!b)return {nada:'pas',kata:`Kedua sinar bertemu di angka ${ucap(sasaran)}!`}
      if(!a)return {nada:'maju',kata:`Sinar ${ini} sampai di ${tanda}. Sinar ${lain} ${b<0?'belum sampai':'terlalu jauh'}.`}
      return a<0?{nada:'kurang',kata:`Sinar ${ini} berhenti ${sampai} masih di depan.`}:{nada:'lebih',kata:`Sinar ${ini} sampai ${sampai} terlewat.`}
    },
    langkah(r){
      const {di,beda}=terdekat(r),id=beda.find(id=>di[id]!=='rak')||beda[0],ke=di[id]
      const huni=ke!=='rak'&&r.banyak(ke)===2&&r.isi(ke).find(id=>beda.includes(id))
      return {jenis:'pindah',benda:id,ke,...(huni?{slot:r.slot(huni)}:{})}
    },
    petunjuk:r=>[
      jalur.some(j=>ujung(r,j)>sasaran)?'Sinar mana yang terlalu jauh?':'Sinar mana yang belum sampai?',
      'Lensa tambah memanjangkan sinar. Lensa kurang memendekkannya.',
      'Lihat, seperti ini.'
    ]
  })
}

const cermin=p=>sinar(p,p.dekat,'bola kaca',{rak:Object.keys(lensa(p.lensa))})
// Susunan Tera keliru. Sinar kuning terlalu jauh dan sinar birunya belum sampai.
const balkon=p=>sinar(p,p.jauh,'pelampung merah',{kuning:['lensa3','lensa1'],biru:['lensa5'],rak:['lensa2','lensa4']})

// Lima lensa ini memberi tiga cara ke bola kaca dan dua cara ke pelampung merah.
const angka=[
  {sumber:8,lensa:[3,1,6,-2,4],dekat:12,jauh:15},
  {sumber:10,lensa:[2,1,4,-1,3],dekat:13,jauh:15},
  {sumber:6,lensa:[3,2,6,-1,5],dekat:11,jauh:14}
]

export default {
  id:'E05',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'mercusuar',kata:[
      {oleh:'lipat',rasa:'senang',kata:'Alhamdulillah, kita sampai di mercusuar pertama.'},
      {oleh:'tera',kata:'Pintunya terbuka kalau dua sinar bertemu di bola kaca.'},
      {oleh:'kila',rasa:'sedih',kata:'Cahayaku cuma sampai di situ. Bola kacanya jauh.'},
      {oleh:'lipat',rasa:'tenang',kata:'Kecil tidak apa-apa. Bismillah, kita coba bersama.'}
    ]},
    {jenis:'coba',id:'cermin',tempat:'mercusuar',tugas:'Buat kedua sinar berhenti di bola kaca.',
      buka:[
        {oleh:'guru',kata:'Cahaya Kila mengenai cermin. Sekarang ada dua sinar!'},
        {oleh:'guru',kata:'Pasang lensa di jalurnya. Lihat ujung sinarnya.'}
      ],
      soal:bervarian(angka,cermin),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Lensanya berbeda, tetapi sampainya sama!'},
        {oleh:'kila',rasa:'heran',kata:'Masya Allah, cahaya kecilku bisa sejauh itu.'}
      ]},
    {jenis:'jelajah',ke:'balkon',kata:'Pintunya terbuka. Naik tangga ke balkon, yuk.'},
    {jenis:'coba',id:'balkon',tempat:'balkon',tugas:'Buat kedua sinar berhenti di pelampung merah.',
      buka:[
        {oleh:'tera',kata:'Ada bayangan di dekat pelampung merah. Kita terangi, yuk.'},
        {oleh:'tera',rasa:'malu',kata:'Lensanya sudah kupasang. Eh, ternyata aku keliru.'},
        {oleh:'kila',rasa:'tenang',kata:'Tidak apa-apa, Tera. Kita perbaiki bersama.'}
      ],
      soal:bervarian(angka,balkon),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Alhamdulillah, pas! Kalau keliru, kita coba lagi.'}]},
    {jenis:'tanda',tempat:'balkon'},
    {jenis:'cerita',id:'tutup',tempat:'balkon',kata:[
      {oleh:'guru',kata:'Di ujung sinar, kelihatan pulau kecil.'},
      {oleh:'lipat',rasa:'senang',kata:'Itu Pulau Harta! Aku tahu jalannya.'},
      {oleh:'tera',rasa:'heran',kata:'Lampu besar di sini kosong. Inti cahayanya hilang.'},
      {oleh:'kila',rasa:'semangat',kata:'Kita cari di pulau itu, insya Allah.'}
    ]}
  ]
}
