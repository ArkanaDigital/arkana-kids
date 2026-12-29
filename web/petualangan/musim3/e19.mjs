// E19 · Rak seribu prisma. Nilai tempat, urutan, dan pola bilangan sampai 1.000.
import {wadah,bervarian,urutkan} from '../logika.mjs'

const tempat=[['ratusan',100],['puluhan',10],['satuan',1]]
const isi=k=>k.reduce((n,x,i)=>n+x*tempat[i][1],0)
const sebut=k=>k.map((x,i)=>x&&`${x} ${tempat[i][0]}`).filter(Boolean).join(' ')
const titik=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')

// Tiga roda menggerakkan satu posisi seperti penghitung jarak. Nilai tiap roda adalah banyak ratusan,
// puluhan dan satuan di dalam posisi itu: di 820 roda puluhan bernilai 82. Karena itu sepuluh puluhan
// selalu ikut memutar satu ratusan, dan `satuan` sekaligus menyimpan posisinya.
const rodaHitung=inti=>({...inti,
  aksi(s,a){
    const h=inti.aksi(s,a)
    if(!h.state||a.jenis!=='putar')return h
    const t=h.state.a,dari=s.a.satuan,ke=dari+(t[a.alat]-s.a[a.alat])*Object.fromEntries(tempat)[a.alat]
    if(ke<0||ke>1000)return {tolak:ke<0?'Relnya mulai dari nol.':'Relnya berakhir di 1.000.'}
    for(const [alat,n] of tempat)t[alat]=Math.floor(ke/n)
    const kejadian=[...h.kejadian,{jenis:'geser',dari,ke}]
    if(a.alat!=='ratusan'&&t.ratusan!==s.a.ratusan)kejadian.push({jenis:'gabung',naik:ke>dari,banyak:Math.abs(t.ratusan-s.a.ratusan)})
    return {state:h.state,kejadian}
  },
  mungkin(s){
    const r=inti.pembaca(s),ada=r.isi('troli')
    return [...inti.mungkin.call(this,s),...ada.flatMap(a=>ada.filter(b=>b!==a).map(b=>({jenis:'pindah',benda:a,ke:'troli',slot:r.slot(b)})))]
  }
})

// Kartu menyebut alamat peti sebagai kemasan, tidak selalu rapi: 7 ratusan 12 puluhan ada di rak 820.
const lengan=({kartu,mula})=>{
  const peti=Object.fromEntries(kartu.map((k,i)=>['peti'+(i+1),{rupa:'petikode',nama:'peti kode',nomor:isi(k),label:sebut(k)}]))
  const nomor=id=>peti[id].nomor,urut=(a,b)=>nomor(a)-nomor(b),semua=Object.keys(peti)
  const jarum=r=>{
    const di=r.alat('satuan'),dekat=r.isi('rak').map(id=>nomor(id)-di).sort((a,b)=>Math.abs(a)-Math.abs(b))[0]
    return dekat===undefined?{arah:0,jarak:0}:{arah:Math.sign(dekat),jarak:Math.abs(dekat)}
  }
  const tangga=r=>{
    const n=r.isi('troli').map(nomor),beda=n.slice(1).map((x,i)=>Math.sign(x-n[i]))
    return n.length===semua.length&&beda.every(x=>x===beda[0])
  }
  const langkah=r=>{
    const [id]=r.isi('rak').sort(urut)
    if(!id)return urutkan(r,'troli',[...semua].sort(urut))
    for(const [alat,n] of tempat)if(r.alat(alat)!==Math.floor(nomor(id)/n))return {jenis:'putar',alat,nilai:Math.floor(nomor(id)/n)}
    return {jenis:'tekan',alat:'jepit'}
  }
  return rodaHitung(wadah({
    benda:peti,
    wadah:{
      rak:{nama:'rak seribu prisma',kunci:()=>'Raknya tinggi sekali. Pakai lengan penjepit.'},
      troli:{nama:'troli kode',muat:semua.length,tukar:true}
    },
    letak:{rak:semua},
    alat:Object.fromEntries(tempat.map(([id,n])=>[id,{nama:'roda '+id,rupa:'roda',min:0,max:1000/n,awal:Math.floor(mula/n),
      mentok:'Lengannya sudah di ujung rel.'}])),
    tekan:{jepit:{nama:'tombol jepit',rupa:'tombol',jalan(r,s){
      const id=r.isi('rak').find(id=>nomor(id)===r.alat('satuan'))
      if(!id)return [{jenis:'jepit',kosong:true,...jarum(r)}]
      const slot=r.kosong('troli')
      s.b[id]=['troli',slot]
      return [{jenis:'jepit',kosong:false},{jenis:'pindah',benda:id,dari:'rak',ke:'troli',slot}]
    }}},
    baca(r){
      const di=r.alat('satuan')
      return {posisi:di,angka:[Math.floor(di/100),Math.floor(di/10)%10,di%10],jarum:jarum(r),tangga:tangga(r),
        peti:semua.map((id,i)=>({id,kemasan:kartu[i],nomor:nomor(id),slot:r.di(id)==='troli'?r.slot(id):null}))}
    },
    beres:tangga,
    umpan(r,k){
      const ada=jenis=>k.find(e=>e.jenis===jenis),jepit=ada('jepit'),gabung=ada('gabung')
      if(tangga(r))return {nada:'pas',kata:'Cahaya di troli membentuk tangga!'}
      if(jepit?.kosong)return {nada:'kurang',kata:!jepit.arah?'Penjepitnya menutup di udara. Semua peti sudah di troli.'
        :`Penjepitnya menutup di udara. Jarum Tera menunjuk ke ${jepit.arah>0?'depan':'belakang'}.`}
      if(!r.banyak('rak'))return {nada:'kurang',kata:'Semua peti sudah di troli, tetapi cahayanya naik turun.'}
      if(jepit)return {nada:'maju',kata:'Klik! Satu peti kode turun ke troli.'}
      if(ada('pindah'))return {nada:'maju',kata:'Peti di troli bertukar tempat.'}
      if(gabung)return {nada:'maju',kata:gabung.naik?'Sepuluh batang cahaya bergabung jadi satu ratusan.':'Satu ratusan terurai jadi sepuluh batang cahaya.'}
      return {nada:'maju',kata:`Lengannya berhenti di rak ${titik(r.alat('satuan'))}.`}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r)
      if(!a)return ['Seperti apa cahaya di troli sekarang?','Tiap anak tangga berbeda sedikit.','Lihat, seperti ini.']
      if(a.jenis==='pindah')return ['Cahaya mana yang tingginya salah urutan?','Tangga selalu naik terus atau turun terus.','Lihat, petinya bertukar tempat.']
      if(a.jenis==='tekan')return ['Ada apa di depan penjepit?','Rak ini cocok dengan salah satu kartu.','Lihat, penjepitnya menutup.']
      return a.alat==='ratusan'
        ?['Berapa ratusan yang tertulis di kartu?','Roda ratusan menggeser lengan paling jauh.','Lihat, rodanya diputar begini.']
        :['Bagian kartu mana yang belum cocok?','Sepuluh puluhan sama panjang dengan satu ratusan.','Lihat, rodanya diputar begini.']
    }
  }))
}

// Pegas selalu melompat sama jauh. Banyak lompatannya tetap, jadi hanya satu jarak yang singgah di semua rak.
const mendarat=({mulai,langkah,lompatan},jarak)=>{
  const h=[]
  for(let i=1;i<=lompatan;i++){
    const n=mulai+Math.sign(langkah)*jarak*i
    if(n<0||n>1000)break
    h.push(n)
  }
  return h
}
const lompat=p=>{
  const jauh=Math.abs(p.langkah),rak=mendarat(p,jauh)
  const jejak=r=>r.alat('jejak')?mendarat(p,r.alat('jejak')):[]
  return wadah({
    alat:{pegas:{nama:'pegas kereta',rupa:'geser',min:5,max:120,langkah:5,awal:30}},
    // `jejak` menyimpan jarak lompat terakhir, supaya bekasnya tetap terlihat selagi pegas diatur lagi.
    tekan:{lepas:{nama:'tuas lepas',rupa:'tuas',jalan(r,s){
      const j=mendarat(p,s.a.jejak=s.a.pegas)
      return [...j.map((ke,i)=>({jenis:'lompat',dari:i?j[i-1]:p.mulai,ke,menyala:rak.includes(ke)})),
        ...(j.length<p.lompatan?[{jenis:'mentok',di:p.langkah>0?1000:0}]:[])]
    }}},
    baca(r){
      const j=jejak(r)
      return {pegas:r.alat('pegas'),jejak:j,mentok:!!r.alat('jejak')&&j.length<p.lompatan,pintu:rak.at(-1),terbuka:rak.every(n=>j.includes(n)),
        rak:[p.mulai,...rak].map((nomor,i)=>({nomor,dikenal:i<3,menyala:i<3||j.includes(nomor)}))}
    },
    beres:r=>rak.every(n=>jejak(r).includes(n)),
    umpan(r,k){
      if(!k.some(e=>e.jenis==='tekan'))return {nada:'maju',kata:`Satu lompatan sekarang sejauh ${r.alat('pegas')} rak.`}
      const j=jejak(r)
      if(rak.every(n=>j.includes(n)))return {nada:'pas',kata:'Semua rak menyala. Pintunya terbuka!'}
      if(k.some(e=>e.jenis==='mentok'))return {nada:'lebih',kata:'Keretanya membentur palang di ujung rel.'}
      return r.alat('jejak')>jauh?{nada:'lebih',kata:'Lompatannya kejauhan. Keretanya melewati rak begitu saja.'}
        :{nada:'kurang',kata:'Keretanya mendarat sebelum rak dan berhenti sebelum pintu.'}
    },
    langkah:r=>r.alat('pegas')===jauh?{jenis:'tekan',alat:'lepas'}:{jenis:'putar',alat:'pegas',nilai:jauh},
    petunjuk:r=>r.alat('pegas')===jauh
      ?['Apa yang terjadi kalau tuasnya dilepas?','Panjang pegas sudah sama dengan jarak dua rak.','Lihat, keretanya melompat.']
      :['Seberapa jauh jarak dari satu rak ke rak berikutnya?','Bandingkan nomor dua rak yang sudah menyala.','Lihat, pegasnya diatur begini.']
  })
}

const angka=[
  {kartu:[[7,6,0],[8,8,0],[7,12,0]],mula:500,mulai:760,langkah:60,lompatan:4},
  {kartu:[[9,5,0],[7,15,0],[8,10,0]],mula:600,mulai:950,langkah:-50,lompatan:3},
  {kartu:[[8,2,0],[8,11,0],[8,5,15]],mula:700,mulai:820,langkah:45,lompatan:4}
]

export default {
  id:'E19',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'peron',kata:[
      {oleh:'guru',kata:'Kila si lentera, Tera si kompas, dan Lipat si kapal sudah menyalakan tiga menara.'},
      {oleh:'guru',kata:'Lensa menara keempat pecah. Padahal kapal-kapal butuh cahayanya untuk pulang.'},
      {oleh:'tera',rasa:'heran',kata:'Kita sampai di Bengkel Prisma! Tetapi kode lensanya tergores. Kutebak saja, ya?'},
      {oleh:'kila',rasa:'semangat',kata:'Jangan ditebak, kita periksa. Bismillah, ayo ke rak prisma!'}
    ]},
    {jenis:'jelajah',ke:'rak',kata:'Ajak Kila ke rak seribu prisma.'},
    {jenis:'coba',id:'lengan',tempat:'rak',tugas:'Jemput tiga peti kode. Susun cahayanya seperti tangga.',
      buka:[
        {oleh:'guru',kata:'Tiap kartu menyebut ratusan, puluhan, dan satuan. Tiga roda menggerakkan lengan penjepit.'},
        {oleh:'lipat',rasa:'senang',kata:'Makin besar nomor petinya, makin tinggi cahayanya.'},
        {oleh:'tera',rasa:'tenang',kata:'Kalau penjepitnya meleset, jarumku menunjuk ke arah petinya.'}
      ],
      soal:bervarian(angka,lengan),
      tutup:[
        {oleh:'lipat',rasa:'heran',kata:'Lihat, tiap anak tangganya sama tinggi!'},
        {oleh:'tera',rasa:'heran',kata:'Berarti jarak raknya tetap. Tetapi rak di ujung masih gelap.'}
      ]},
    {jenis:'jelajah',ke:'rel',kata:'Susuri rel sampai ke kereta pegas.'},
    {jenis:'coba',id:'lompat',tempat:'rel',tugas:'Atur pegas supaya keretanya singgah di semua rak.',
      buka:[
        {oleh:'guru',kata:'Kereta pegas selalu melompat sama jauh. Rak menyala kalau keretanya mendarat di sana.'},
        {oleh:'kila',rasa:'semangat',kata:'Atur pegasnya, lepaskan, lalu lihat jejaknya!'}
      ],
      soal:bervarian(angka,lompat),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, semua rak menyala dan pintunya terbuka!'},
        {oleh:'tera',rasa:'senang',kata:'Kodenya lengkap. Ternyata memeriksa lebih enak daripada menebak.'}
      ]},
    {jenis:'jelajah',ke:'pintu',kata:'Masuk lewat pintu di ujung rel.'},
    {jenis:'tanda',tempat:'pintu'},
    {jenis:'cerita',id:'tutup',tempat:'pintu',kata:[
      {oleh:'lipat',rasa:'heran',kata:'Raknya kosong, cuma ada kuitansi. Prisma kita sedang di gudang kaca.'},
      {oleh:'kila',rasa:'tenang',kata:'Syukurlah pinjamannya dicatat. Lihat, ada bekas roda troli!'},
      {oleh:'tera',rasa:'semangat',kata:'Ayo ikuti jejaknya. Insya Allah ketemu.'}
    ]}
  ]
}
