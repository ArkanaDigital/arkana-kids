// E21 · Roda pemantul. Membagi rata sampai habis, lalu mencari banyak lengan untuk isi yang ditentukan.
import {wadah,bervarian} from '../logika.mjs'

const muat=12

/**
 * Prisma merapat ke poros dan yang terluar menggambar lingkaran di dinding, jadi banyak prisma di satu lengan
 * sama dengan jari-jari lingkarannya. Dengan `cincin`, lengannya bisa dilipat untuk mengatur jari-jari itu.
 */
const rotor=({prisma,lengan,cincin})=>{
  const semua=Array.from({length:prisma},(_,i)=>'prisma'+(i+1)),nama=Array.from({length:cincin?9:lengan},(_,i)=>'lengan'+(i+1))
  const buka=r=>cincin?nama.slice(0,r.alat('lengan')):nama
  const isi=r=>buka(r).map(w=>r.banyak(w))
  const rata=r=>new Set(isi(r)).size===1
  const pas=r=>rata(r)&&!r.banyak('baki')&&(!cincin||r.banyak('lengan1')===cincin)
  const taruh=(r,s,id,ke)=>{
    const dari=r.di(id),slot=r.kosong(ke)
    s.b[id]=[ke,slot]
    return {jenis:'pindah',benda:id,dari,ke,slot}
  }
  // Titik berat roda. Lengan 5, 7, 5, 7 seimbang walau tidak rata.
  const oleng=r=>isi(r).reduce(([x,y],n,i,d)=>[x+n*Math.cos(2*Math.PI*i/d.length),y+n*Math.sin(2*Math.PI*i/d.length)],[0,0]).map(n=>Math.round(n*100)/100||0)
  const langkah=r=>{
    const banyak=cincin?prisma/cincin:lengan,jatah=prisma/banyak
    if(cincin&&r.alat('lengan')!==banyak)return {jenis:'putar',alat:'lengan',nilai:banyak}
    const n=isi(r),kurang=n.reduce((t,x)=>t+Math.max(0,jatah-x),0)
    if(!kurang)return {jenis:'tekan',alat:'putar'}
    if(rata(r))return r.alat('genggam')===jatah-n[0]?{jenis:'tekan',alat:'bagi'}:{jenis:'putar',alat:'genggam',nilai:jatah-n[0]}
    if(kurang>4)return {jenis:'tekan',alat:'kumpul'}
    const lebih=n.findIndex(x=>x>jatah)
    return {jenis:'pindah',benda:r.isi(nama[lebih]||'baki').at(-1),ke:nama[n.findIndex(x=>x<jatah)]}
  }
  const inti=wadah({
    benda:Object.fromEntries(semua.map(id=>[id,{rupa:'prisma',bahan:'kaca',nilai:1,nama:'prisma'}])),
    wadah:{
      baki:{nama:'baki prisma'},
      ...Object.fromEntries(nama.map((id,i)=>[id,{nama:'lengan '+(i+1),muat,kunci:r=>buka(r).includes(id)?'':'Lengan ini sedang dilipat.'}]))
    },
    letak:{baki:semua},
    alat:{
      genggam:{nama:'roda genggaman',rupa:'roda',min:1,max:10,mentok:'Sekali genggam paling banyak sepuluh prisma.'},
      ...cincin&&{lengan:{nama:'roda lipat lengan',rupa:'roda',min:2,max:9,awal:lengan,mentok:'Lengannya tidak bisa ditambah atau dilipat lagi.'}}
    },
    tekan:{
      // Tiap lengan mendapat satu genggam bergiliran. Kalau baki habis, lengan berikutnya tidak kebagian.
      bagi:{nama:'tombol bagi',rupa:'tombol',jalan(r,s){
        if(!r.banyak('baki'))return 'Bakinya sudah kosong.'
        const k=buka(r).flatMap(w=>r.isi('baki').slice(0,Math.min(r.alat('genggam'),muat-r.banyak(w))).map(id=>taruh(r,s,id,w)))
        return k.length?k:'Semua lengan sudah penuh.'
      }},
      kumpul:{nama:'tombol kumpulkan',rupa:'tombol',jalan(r,s){
        const k=buka(r).flatMap(w=>r.isi(w).map(id=>taruh(r,s,id,'baki')))
        return k.length?k:'Semua prisma sudah di baki.'
      }},
      // Roda yang belum pas berhenti sendiri, jadi anak bisa langsung mencoba lagi.
      putar:{nama:'tuas putar',rupa:'tuas',jalan(r,s){
        if(pas(r))s.a.putar=1
        return [{jenis:'berputar',terus:pas(r),rata:rata(r),jari:isi(r),oleng:oleng(r)}]
      }}
    },
    baca:r=>({cincin:cincin||null,terbuka:buka(r).length,isi:isi(r),sisa:r.banyak('baki'),genggam:r.alat('genggam'),
      selisih:Math.max(...isi(r))-Math.min(...isi(r)),rata:rata(r),oleng:oleng(r),berputar:!!r.alat('putar')}),
    beres:r=>!!r.alat('putar')&&pas(r),
    umpan(r,k){
      const alat=k.find(e=>e.alat)?.alat,sisa=r.banyak('baki'),n=isi(r)
      if(alat==='putar'){
        if(pas(r))return {nada:'pas',kata:cincin?'Lingkaran cahayanya tepat menyentuh cincin cermin!':'Rodanya mulus! Semua cahaya bertemu jadi satu lingkaran.'}
        if(sisa===prisma)return {nada:'kurang',kata:'Rodanya berputar, tetapi belum ada prisma yang memantulkan cahaya.'}
        if(!rata(r))return {nada:'kurang',kata:oleng(r).some(Boolean)?'Rodanya oleng, lalu berhenti sendiri. Garis cahayanya bergelombang.'
          :'Rodanya seimbang, tetapi cahayanya membuat lebih dari satu lingkaran.'}
        if(sisa)return {nada:'maju',kata:'Putarannya mulus, tetapi di baki masih ada prisma.'}
        return n[0]<cincin?{nada:'kurang',kata:'Putarannya mulus. Lingkaran cahayanya masih di dalam cincin cermin.'}
          :{nada:'lebih',kata:'Putarannya mulus. Lingkaran cahayanya lewat di luar cincin cermin.'}
      }
      if(alat==='genggam')return {nada:'maju',kata:`Satu genggam sekarang berisi ${r.alat('genggam')} prisma.`}
      if(alat==='lengan')return {nada:'maju',kata:k.some(e=>e.jenis==='pindah')?'Lengannya terlipat. Prismanya turun lagi ke baki.':`Sekarang ada ${n.length} lengan yang terbuka.`}
      if(alat==='kumpul')return {nada:'maju',kata:'Semua prisma kembali ke baki.'}
      if(sisa)return {nada:'maju',kata:alat==='bagi'?'Tiap lengan mendapat giliran. Di baki masih ada prisma.':'Satu prisma berpindah tempat.'}
      return rata(r)?{nada:'maju',kata:'Baki kosong dan semua lengan sama panjang. Coba putar!'}
        :{nada:'kurang',kata:'Baki sudah kosong, tetapi ada lengan yang lebih pendek.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r)
      if(a.alat==='putar')return ['Apa yang terjadi kalau rodanya diputar?','Semua prisma sudah terpasang.','Lihat, tuasnya ditarik.']
      if(a.alat==='lengan')return ['Berapa prisma yang pas dari poros sampai ke cincin?','Lengan yang lebih sedikit membuat baris prisma lebih panjang.','Lihat, lengannya diatur begini.']
      if(rata(r))return ['Kalau baki sampai habis, tiap lengan mendapat berapa prisma?','Bandingkan banyak prisma di baki dengan banyak lengan.',
        a.alat==='bagi'?'Lihat, prismanya dibagikan.':'Lihat, genggamannya diatur begini.']
      return ['Lengan mana yang barisnya lebih panjang?','Prisma boleh digeser satu-satu, boleh juga dikumpulkan lagi.','Lihat, seperti ini.']
    }
  })
  return {...inti,
    aksi(s,a){
      const h=inti.aksi(s,a)
      if(!h.state||a.jenis!=='pindah'&&a.alat!=='lengan')return h
      const r=inti.pembaca(h.state),jatuh=nama.filter(w=>!buka(r).includes(w)).flatMap(w=>r.isi(w).map(id=>taruh(r,h.state,id,'baki')))
      for(const w of nama)r.isi(w).forEach((id,i)=>{h.state.b[id]=[w,i]})
      return {state:h.state,kejadian:[...h.kejadian,...jatuh]}
    },
    // Semua prisma kembar, jadi cukup satu wakil dari tiap tempat.
    mungkin(s){
      const r=inti.pembaca(s),ada=['baki',...buka(r)]
      const wakil=ada.flatMap(w=>r.isi(w).slice(-1)),lowong=ada.filter(w=>r.kosong(w)>=0)
      return [
        ...wakil.flatMap(id=>lowong.filter(ke=>ke!==r.di(id)).map(ke=>({jenis:'pindah',benda:id,ke}))),
        ...['genggam',...cincin?['lengan']:[]].flatMap(alat=>[1,-1].map(n=>({jenis:'putar',alat,nilai:r.alat(alat)+n}))),
        ...['bagi','kumpul','putar'].map(alat=>({jenis:'tekan',alat}))
      ].filter(a=>a.jenis==='pindah'||this.aksi(s,a).state)
    }
  }
}

const angka=[
  {prisma:36,lengan:6,cincin:9},
  {prisma:24,lengan:4,cincin:3},
  {prisma:42,lengan:7,cincin:7}
]

export default {
  id:'E21',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'rotor',kata:[
      {oleh:'lipat',rasa:'heran',kata:'Wah, roda pemantul! Lengannya banyak sekali.'},
      {oleh:'kila',rasa:'cemas',kata:'Bengkelnya luas dan gelap. Cahayaku kan kecil.'},
      {oleh:'tera',rasa:'tenang',kata:'Itulah gunanya prisma. Cahaya kecil bisa dipantulkan sampai jauh.'},
      {oleh:'kila',rasa:'semangat',kata:'Kalau begitu, bismillah. Ayo kita pasang!'}
    ]},
    {jenis:'coba',id:'bagi',tempat:'rotor',tugas:'Bagikan semua prisma sampai rodanya berputar mulus.',
      buka:[
        {oleh:'guru',kata:'Atur isi satu genggam, lalu tekan bagi. Semua lengan mendapat giliran.'},
        {oleh:'lipat',rasa:'senang',kata:'Kalau berat sebelah, rodanya oleng. Tidak apa-apa, coba saja!'}
      ],
      soal:bervarian(angka,({prisma,lengan})=>rotor({prisma,lengan})),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Baki habis dan semua lengan dapat sama banyak. Adil!'},
        {oleh:'kila',rasa:'heran',kata:'Masya Allah, satu cahaya kecil bisa mengelilingi ruangan.'}
      ]},
    {jenis:'jelajah',ke:'cermin',kata:'Ikuti cahayanya ke cermin besar.'},
    {jenis:'coba',id:'cincin',tempat:'cermin',tugas:'Buat lingkaran cahaya yang tepat menyentuh cincin cermin.',
      buka:[
        {oleh:'lipat',rasa:'senang',kata:'Lengan roda ini bisa dilipat. Mirip aku!'},
        {oleh:'guru',kata:'Prisma terluar menggambar lingkaran. Barisnya makin panjang, lingkarannya makin besar.'},
        {oleh:'tera',rasa:'tenang',kata:'Semua prisma tetap harus dipakai, ya.'}
      ],
      soal:bervarian(angka,rotor),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Kuhitung balik: banyak lengan kali isi tiap lengan. Cocok, tidak ada yang hilang!'},
        {oleh:'lipat',rasa:'tenang',kata:'Yang dilipat bisa beristirahat. Besok gantian.'}
      ]},
    {jenis:'tanda',tempat:'cermin'},
    {jenis:'cerita',id:'tutup',tempat:'cermin',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, sekarang seluruh bengkel terang.'},
      {oleh:'tera',rasa:'heran',kata:'Papan jadwalnya jadi terbaca. Pemolesan berikutnya pukul 14.20.'},
      {oleh:'lipat',rasa:'semangat',kata:'Bantalan dan kain pemolesnya sudah aus. Ayo beli di kios!'}
    ]}
  ]
}
