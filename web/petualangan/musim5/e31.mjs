// E31 · Pintu air di antara awan. Letak pintu menentukan urutan operasi: pintu yang sama mengambil air
// satu kali di pipa tunggal, dan berkali-kali di pipa yang kembar.
import {wadah,bervarian} from '../logika.mjs'

const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const bilang=n=>['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan'][n]
const jumlah=d=>d.reduce((a,b)=>a+b,0)
const pintu=(nilai,warna)=>({rupa:'modul',nilai,warna,label:ribu(nilai)+' L',nama:`pintu air ${ribu(nilai)} liter`})

/**
 * Kerangka kedua babak. hitung(ambil,alat) menelusuri air dari hulu ke ujung. ambil(w) adalah banyak liter
 * yang diambil pintu di bingkai w dari setiap pipanya. Pintu besar sengaja mulai di tempat yang keliru
 * supaya setiap anak melihat akibatnya dulu.
 */
const jaringan=({besar,kecil},{bingkai,mula,alat,hitung,tepat,umpan,petunjuk})=>{
  const nilai={besar,kecil},tempat=['rak',...Object.keys(bingkai)]
  const isi=r=>hitung(r.jumlah,r.alat)
  const cara=tempat.flatMap(x=>tempat.map(y=>({besar:x,kecil:y})))
    .filter(c=>(c.besar!==c.kecil||c.besar==='rak')&&
      tepat(hitung(w=>jumlah(Object.keys(c).filter(id=>c[id]===w).map(id=>nilai[id])),id=>alat[id].max)))
  return wadah({
    benda:{besar:pintu(besar,'jingga'),kecil:pintu(kecil,'kuning')},
    wadah:{rak:{nama:'rak pintu air',muat:2},
      ...Object.fromEntries(Object.entries(bingkai).map(([id,nama])=>[id,{nama,muat:1,tukar:true}]))},
    letak:{[mula]:['besar'],rak:['kecil']},
    alat,
    baca:isi,
    beres:r=>tepat(isi(r)),
    umpan:r=>umpan(r,isi(r)),
    petunjuk:r=>petunjuk(r,isi(r)),
    langkah(r){
      for(const [id,{max}] of Object.entries(alat))if(r.alat(id)<max)return {jenis:'putar',alat:id,nilai:max}
      const beda=c=>Object.keys(c).filter(id=>r.di(id)!==c[id])
      const tuju=cara.reduce((a,c)=>beda(c).length<beda(a).length?c:a),id=beda(tuju)[0]
      return {jenis:'pindah',benda:id,ke:tuju[id]}
    }
  })
}

// Air tidak pernah hilang: panel + kolam lumut + yang masih disimpan selalu sama banyak.
const hulu=({tangki:n,isi,penampung,target,...ukuran})=>jaringan(ukuran,{
  bingkai:{hulu:'bingkai di pipa-pipa hulu',hilir:'bingkai di pipa hilir'},
  mula:'hulu',
  alat:{
    tangki:{rupa:'roda',nama:'roda tangki hujan',min:0,max:n,mentok:'Tidak ada tangki lain di sini.'},
    penampung:{rupa:'tuas',nama:'tuas penampung',min:0,max:1}
  },
  hitung(ambil,alat){
    const pipa=Array.from({length:n},(_,i)=>i<alat('tangki')?isi:0)
    const ambilHulu=pipa.map(x=>Math.min(x,ambil('hulu'))),lanjut=pipa.map((x,i)=>x-ambilHulu[i])
    const kumpul=jumlah(lanjut),gabung=kumpul+penampung*alat('penampung')
    const ambilHilir=Math.min(gabung,ambil('hilir')),panel=gabung-ambilHilir
    return {total:isi*n+penampung,pipa,ambilHulu,lanjut,kumpul,gabung,ambilHilir,panel,luap:Math.max(0,panel-target),
      lumut:jumlah(ambilHulu)+ambilHilir,simpan:isi*(n-alat('tangki'))+penampung*(1-alat('penampung'))}
  },
  tepat:({panel})=>panel===target,
  umpan(r,{panel}){
    const buka=r.alat('tangki'),kabar=`Panel menerima ${ribu(panel)} liter.`
    if(panel===target)return {nada:'pas',kata:`${ribu(panel)} liter, tepat di garis panel!`}
    if(!buka&&!r.alat('penampung'))return {nada:'kurang',kata:'Pipanya masih kering. Semua air masih tersimpan.'}
    if(panel>target)return {nada:'lebih',kata:kabar+' Airnya melewati garis.'}
    if(buka&&r.banyak('hulu'))return {nada:'kurang',kata:`Di hulu ada ${bilang(buka)} aliran jatuh ke kolam lumut. ${kabar}`}
    return {nada:'maju',kata:kabar+' Masih di bawah garis.'}
  },
  petunjuk(r,{panel}){
    if(r.alat('tangki')<n||!r.alat('penampung'))
      return ['Apakah semua air sudah ikut mengalir?','Masih ada tangki yang tertutup.','Lihat, seperti ini.']
    return panel>target
      ?['Berapa liter air yang melewati garis?','Bandingkan kelebihannya dengan angka di tiap pintu.','Lihat, seperti ini.']
      :['Berapa kali pintu di hulu mengambil air?',`Pipa hulunya ${bilang(n)}. Hitung aliran yang jatuh ke kolam.`,'Perhatikan airnya kalau pintunya pindah.']
  }
})

// Satu pipa induk bercabang dua, lalu setiap cabang terbagi lagi ke bak-bak.
const bengkel=({masuk,bak:n,garis,...ukuran})=>jaringan(ukuran,{
  bingkai:{induk:'bingkai di pipa induk',cabang:'bingkai di kedua cabang',ujung:'bingkai di pipa-pipa bak'},
  mula:'ujung',
  alat:{keran:{rupa:'tuas',nama:'keran pipa induk',min:0,max:1}},
  hitung(ambil,alat){
    const alir=masuk*alat('keran'),ruas={}
    let air=alir,pipa=1,lumut=0
    for(const [w,banyak] of [['induk',1],['cabang',2],['ujung',n]]){
      const datang=air*pipa/banyak,keluar=Math.min(datang,ambil(w))
      ruas[w]={pipa:banyak,datang,keluar,lanjut:datang-keluar}
      air=datang-keluar;pipa=banyak;lumut+=keluar*banyak
    }
    return {penuh:masuk/n,alir,ruas,isiBak:air,luap:Math.max(0,air-garis),lumut}
  },
  tepat:({isiBak})=>isiBak===garis,
  umpan(r,{alir,ruas,isiBak}){
    const aliran=jumlah(Object.values(ruas).map(x=>x.keluar?x.pipa:0)),kabar=`Tiap bak menerima ${ribu(isiBak)} liter.`
    if(isiBak===garis)return {nada:'pas',kata:`Setiap bak ${ribu(isiBak)} liter. Rata, tepat di garis!`}
    if(!alir)return {nada:'kurang',kata:'Baknya masih kosong. Keran induknya tertutup.'}
    if(isiBak>garis)return {nada:'lebih',kata:kabar+' Airnya melewati garis.'}
    return {nada:'kurang',kata:`Ada ${bilang(aliran)} aliran jatuh ke kolam lumut. ${kabar}`}
  },
  petunjuk(r,{alir,isiBak}){
    if(!alir)return ['Dari mana air masuk ke bengkel?','Keran di pipa induk masih tertutup.','Lihat, seperti ini.']
    return [isiBak>garis?'Berapa liter kelebihan di setiap bak?':'Berapa liter yang kurang di setiap bak?',
      `Hitung pipa di bawah tiap bingkai: satu, dua, lalu ${bilang(n)}.`,'Perhatikan airnya kalau pintunya pindah.']
  }
})

export default {
  id:'E31',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'dermaga',kata:[
      {oleh:'guru',kata:'Lima mercusuar sudah menyala. Menara keenam menunggu tenaga dari sebuah kincir air, tetapi kincirnya diam.'},
      {oleh:'guru',kata:'Kila si lentera, Tera si kompas, dan Lipat si kapal lipat baru tiba di Planet Hujan.'},
      {oleh:'tera',rasa:'tenang',kata:'Menurut denahku, pipa ini sudah kering sejak badai.'},
      {oleh:'kila',rasa:'heran',kata:'Tetapi lihat, ada setetes air hangat! Bismillah, kita cari dari mana datangnya.'}
    ]},
    {jenis:'jelajah',ke:'hulu',kata:'Ikuti pipa tembaga ke tangki hujan di atas.'},
    {jenis:'coba',id:'hulu',tempat:'hulu',tugas:'Alirkan air tepat sampai garis panel.',
      buka:[
        {oleh:'tera',kata:'Kincir perlu air tepat di garis panel. Selebihnya jatah kolam lumut.'},
        {oleh:'guru',kata:'Buka tangkinya, lalu pindahkan pintu airnya. Setiap pipa menunjukkan berapa liter yang lewat.'}
      ],
      soal:bervarian([
        {tangki:4,isi:1250,penampung:2400,besar:900,kecil:225,target:6500},
        {tangki:5,isi:1200,penampung:1800,besar:750,kecil:150,target:7050},
        {tangki:3,isi:1600,penampung:2800,besar:600,kecil:200,target:7000}
      ],hulu),
      tutup:[
        {oleh:'tera',rasa:'heran',kata:'Pintu yang sama, akibatnya beda. Di hulu ia bekerja di setiap pipa, di hilir cukup sekali.'},
        {oleh:'lipat',rasa:'tenang',kata:'Air yang diambil juga tidak hilang. Kolam lumut mendapat bagiannya.'}
      ]},
    {jenis:'jelajah',ke:'bengkel',kata:'Ikuti airnya turun ke bengkel.'},
    {jenis:'coba',id:'bengkel',tempat:'bengkel',tugas:'Isi semua bak sama rata, tepat di garisnya.',
      buka:[
        {oleh:'kila',rasa:'heran',kata:'Di sini kebalikannya. Satu pipa bercabang dua, lalu bercabang lagi.'},
        {oleh:'guru',kata:'Ada tiga bingkai untuk pintu air. Di mana sebaiknya pintunya dipasang?'}
      ],
      soal:bervarian([
        {masuk:6500,bak:4,besar:400,kecil:200,garis:1425},
        {masuk:7050,bak:6,besar:450,kecil:150,garis:1025},
        {masuk:7000,bak:4,besar:600,kecil:300,garis:1450}
      ],bengkel),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Rata! Tidak ada bak yang iri.'},
        {oleh:'tera',kata:'Jadi bukan soal hulu atau hilir. Yang penting, pintunya bekerja di berapa pipa.'}
      ]},
    {jenis:'tanda',tempat:'bengkel'},
    {jenis:'cerita',id:'tutup',tempat:'bengkel',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, airnya sampai ke bengkel.'},
      {oleh:'tera',rasa:'malu',kata:'Denahku keliru. Pipanya tidak kering, hanya salah pasang.'},
      {oleh:'lipat',rasa:'tenang',kata:'Allah menurunkan hujan untuk semua. Kita tinggal merapikan jalannya.'},
      {oleh:'tera',rasa:'heran',kata:'Dengar. Dua pompa di galeri menyala bergantian, jarang sekali berbarengan.'}
    ]}
  ]
}
