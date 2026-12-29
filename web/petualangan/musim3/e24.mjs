// E24 · Lensa yang bisa terbang. Panjang dalam meter dan sentimeter, berat dalam kilogram dan gram.
import {wadah,bervarian} from '../logika.mjs'

const jumlah=d=>d.reduce((a,b)=>a+b,0)
const titik=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const gabung=(besar,kecil,n,isi)=>[Math.floor(n/isi)&&`${Math.floor(n/isi)} ${besar}`,n%isi&&`${n%isi} ${kecil}`].filter(Boolean).join(' ')||`0 ${kecil}`
const meter=n=>gabung('m','cm',n,100),kilo=n=>gabung('kg','g',n,1000)
/** Semua pilihan benda yang jumlah nilainya tepat. */
const cocok=(ids,nilai,sasaran)=>Array.from({length:2**ids.length},(_,m)=>ids.filter((_,i)=>m>>i&1)).filter(d=>jumlah(d.map(nilai))===sasaran)

// Lensa menggelinding di atas pita dari ujung ke ujung. Satu putaran penuh berarti pitanya pas mengelilingi lensa.
const pita=({keliling,panjang})=>{
  const warna=['merah','biru','kuning','hijau','jingga','ungu'],ids=panjang.map((_,i)=>'pita'+(i+1)),nilai=id=>panjang[ids.indexOf(id)]
  const tulis=(r,n)=>r.alat('satuan')?titik(n)+' cm':meter(n)
  const cara=cocok(ids,nilai,keliling)
  const langkah=r=>{
    const meja=r.isi('meja'),[pilih]=cara.map(d=>({buang:meja.filter(id=>!d.includes(id)),pasang:d.filter(id=>!meja.includes(id))}))
      .sort((a,b)=>a.buang.length+a.pasang.length-b.buang.length-b.pasang.length)
    return pilih.buang.length?{jenis:'pindah',benda:pilih.buang[0],ke:'gantungan'}:pilih.pasang.length?{jenis:'pindah',benda:pilih.pasang[0],ke:'meja'}:null
  }
  return wadah({
    benda:Object.fromEntries(ids.map((id,i)=>[id,{rupa:'pita',bahan:'kuningan',nama:'pita bingkai '+meter(panjang[i]),nilai:panjang[i],panjang:panjang[i]/50,warna:warna[i],label:meter(panjang[i])}])),
    wadah:{
      gantungan:{nama:'gantungan pita'},
      meja:{nama:'meja ukur',terima:(b,r)=>r.jumlah('meja')+b.nilai<=keliling+100||'Meja ukurnya tidak cukup panjang untuk pita itu.'}
    },
    letak:{gantungan:ids},
    alat:{satuan:{nama:'tuas satuan',rupa:'tuas',min:0,max:1}},
    baca(r){
      let n=0
      const total=r.jumlah('meja')
      return {total,putaran:{p:total,q:keliling},selisih:total-keliling,satuan:r.alat('satuan')?'cm':'m',
        tulisan:{keliling:tulis(r,keliling),total:tulis(r,total),pita:Object.fromEntries(ids.map(id=>[id,tulis(r,nilai(id))]))},
        sambungan:r.isi('meja').map(id=>{const x={id,mulai:n,panjang:nilai(id)};n+=nilai(id);return x})}
    },
    beres:r=>r.jumlah('meja')===keliling,
    umpan(r,k){
      const n=r.jumlah('meja')
      if(k.some(e=>e.jenis==='putar'))return {nada:'maju',kata:'Tulisannya berubah. Panjang pitanya tetap sama.'}
      if(n===keliling)return {nada:'pas',kata:'Satu putaran penuh! Kedua ujung pitanya bertemu.'}
      if(!n)return {nada:'maju',kata:'Meja ukurnya kosong lagi.'}
      if(n>keliling)return {nada:'lebih',kata:'Lensanya sudah berputar penuh, tetapi pitanya masih bersisa.'}
      return n*4>=keliling*3?{nada:'maju',kata:'Hampir satu putaran! Kedua ujung pitanya belum bertemu.'}
        :{nada:'kurang',kata:'Lensanya menggelinding sampai ujung pita. Putarannya belum penuh.'}
    },
    langkah,
    petunjuk(r){
      const lebih=r.jumlah('meja')>keliling
      return [lebih?'Seberapa panjang pita yang bersisa?':'Berapa sentimeter lagi supaya kelilingnya tertutup?',
        r.alat('satuan')?'Bandingkan angka di pita dengan angka keliling lensa.':'Satu meter sama dengan seratus sentimeter. Tuas satuan boleh digeser.',
        langkah(r)?.ke==='gantungan'?'Lihat, pita ini kembali ke gantungan.':'Lihat, pita ini disambung begini.']
    }
  })
}

// Neraca sungguhan: semua benda boleh ditaruh di piring mana pun. Tinggi lensa menentukan arah sinarnya.
const timbang=({acuan,lensa,beban})=>{
  const piring=['kiri','kanan'],ids=beban.map((_,i)=>'beban'+(i+1)),berat=Object.fromEntries([['acuan',acuan],['lensa',lensa],...beban.map((n,i)=>['beban'+(i+1),n])])
  const cara=cocok(ids,id=>berat[id],acuan-lensa).flatMap(d=>piring.map((w,i)=>({acuan:w,lensa:piring[1-i],...Object.fromEntries(d.map(id=>[id,piring[1-i]]))})))
  const beda=(r,c)=>Object.keys(berat).filter(id=>r.di(id)!==(c[id]||'rak'))
  const langkah=r=>{
    const [c]=cara.map(c=>[c,beda(r,c)]).sort((a,b)=>a[1].length-b[1].length),[id]=beda(r,c[0])
    return id?{jenis:'pindah',benda:id,ke:c[0][id]||'rak'}:null
  }
  const siap=r=>piring.includes(r.di('acuan'))&&piring.includes(r.di('lensa'))&&r.di('acuan')!==r.di('lensa')
  const datar=r=>r.jumlah('kiri')===r.jumlah('kanan')
  const miring=r=>Math.max(-100,Math.min(100,Math.trunc((r.jumlah('kanan')-r.jumlah('kiri'))/3)||Math.sign(r.jumlah('kanan')-r.jumlah('kiri'))))
  // Piring yang turun membawa lensanya turun, jadi sinarnya ikut turun.
  const sinar=r=>piring.includes(r.di('lensa'))?miring(r)*(r.di('lensa')==='kanan'?-1:1)||0:null
  return wadah({
    benda:{
      acuan:{rupa:'beban',nama:'beban acuan',nilai:acuan,label:kilo(acuan),acuan:true},
      lensa:{rupa:'lensa',nama:'lensa berbingkai',nilai:lensa,label:kilo(lensa)},
      ...Object.fromEntries(beban.map((n,i)=>['beban'+(i+1),{rupa:'beban',nama:'pemberat',nilai:n,label:kilo(n)}]))
    },
    wadah:{rak:{nama:'rak pemberat'},kiri:{nama:'piring kiri'},kanan:{nama:'piring kanan'}},
    letak:{rak:['lensa','acuan',...ids]},
    baca:r=>({berat:{kiri:r.jumlah('kiri'),kanan:r.jumlah('kanan')},miring:miring(r),sinar:sinar(r),datar:datar(r),siap:siap(r)}),
    beres:r=>siap(r)&&datar(r)&&r.banyak(r.di('acuan'))===1,
    umpan(r,k){
      const s=sinar(r),p=k.find(e=>e.jenis==='pindah')
      if(!r.banyak('kiri')&&!r.banyak('kanan'))return {nada:'kurang',kata:'Kedua piring kosong. Neracanya diam.'}
      if(!datar(r)&&p&&p.ke!=='rak'&&berat[p.benda]<10)return {nada:'maju',kata:'Beban sekecil itu hampir tidak menggerakkan neraca.'}
      if(!siap(r))return {nada:'maju',kata:datar(r)?'Kedua piring sama tinggi, tetapi lensa dan acuannya belum berhadapan.':`Piring ${miring(r)>0?'kanan':'kiri'} turun karena lebih berat.`}
      if(datar(r))return r.banyak(r.di('acuan'))===1?{nada:'pas',kata:'Neracanya datar. Sinarnya lurus masuk ke penerima!'}
        :{nada:'maju',kata:'Neracanya datar, tetapi piring acuan membawa beban tambahan.'}
      return s>0?{nada:'kurang',kata:'Lensanya terlalu ringan. Sinarnya lewat di atas penerima.'}
        :{nada:'lebih',kata:'Lensanya terlalu berat. Sinarnya jatuh di bawah penerima.'}
    },
    langkah,
    petunjuk(r){
      const akhir='Lihat, benda ini dipindahkan begini.'
      if(!siap(r))return ['Benda apa yang akan dibandingkan dengan lensa?','Taruh lensa di satu piring dan beban acuan di piring lain.',akhir]
      if(r.banyak(r.di('acuan'))>1)return ['Apa saja yang ada di piring acuan?','Piring acuan cukup berisi beban acuannya sendiri.',akhir]
      return ['Berapa gram lagi supaya kedua piring sama berat?','Satu kilogram sama dengan seribu gram.',akhir]
    }
  })
}

// Dua roda menarik satu tali, seperti lengan di rak prisma: seratus sentimeter ikut memutar satu meter.
const kerek=({soket})=>{
  const inti=wadah({
    alat:{
      meter:{nama:'roda meter',rupa:'roda',min:0,max:3,mentok:'Talinya hanya sampai 3 meter.'},
      senti:{nama:'roda sentimeter',rupa:'roda',min:0,max:300,langkah:5,mentok:'Lensanya sudah di ujung tali.'}
    },
    // `uji` menyimpan tinggi lensa terakhir kali lampu dinyalakan.
    tekan:{lampu:{nama:'tuas lampu',rupa:'tuas',jalan(r,s){
      s.a.uji=s.a.senti
      return [{jenis:'sinar',tinggi:s.a.senti,lurus:s.a.senti===soket}]
    }}},
    baca:r=>({tinggi:r.alat('senti'),tulisan:meter(r.alat('senti')),tanda:titik(soket)+' cm',menyala:r.alat('uji')===soket}),
    beres:r=>r.alat('uji')===soket&&r.alat('senti')===soket,
    umpan(r,k){
      const n=r.alat('senti')
      if(!k.some(e=>e.jenis==='sinar'))return {nada:'maju',kata:k.some(e=>e.jenis==='gabung')?`Seratus sentimeter genap satu meter. Lensanya setinggi ${meter(n)}.`:`Lensanya tergantung setinggi ${meter(n)}.`}
      return n===soket?{nada:'pas',kata:'Lensa dan soketnya sejajar. Cahayanya menembus sampai ke awan!'}
        :n<soket?{nada:'kurang',kata:'Cahayanya lewat di atas lensa.'}:{nada:'lebih',kata:'Cahayanya lewat di bawah lensa.'}
    },
    langkah(r){
      const m=Math.floor(soket/100)
      if(r.alat('senti')===soket)return {jenis:'tekan',alat:'lampu'}
      return r.alat('meter')===m?{jenis:'putar',alat:'senti',nilai:soket}:{jenis:'putar',alat:'meter',nilai:m}
    },
    petunjuk:r=>r.alat('senti')===soket
      ?['Apa yang terjadi kalau lampunya dinyalakan?','Lensa sudah sejajar dengan soketnya.','Lihat, tuasnya ditarik.']
      :['Berapa meter dan berapa sentimeter tinggi soketnya?','Di papan soket, setiap 100 cm adalah satu meter.','Lihat, rodanya diputar begini.']
  })
  return {...inti,aksi(s,a){
    const h=inti.aksi(s,a)
    if(!h.state||a.jenis!=='putar')return h
    const t=h.state.a,dari=s.a.senti,ke=a.alat==='meter'?dari+(t.meter-s.a.meter)*100:t.senti
    if(ke<0||ke>300)return {tolak:'Talinya hanya sampai 3 meter.'}
    t.senti=ke
    t.meter=Math.floor(ke/100)
    return {state:h.state,kejadian:[...h.kejadian,{jenis:'geser',dari,ke},...a.alat==='senti'&&t.meter>s.a.meter?[{jenis:'gabung'}]:[]]}
  }}
}

const angka=[
  {keliling:200,panjang:[120,60,108,80,40,100],acuan:1000,lensa:750,beban:[500,250,200,150,100,100,50,1],soket:145},
  {keliling:250,panjang:[105,130,90,60,120,100],acuan:1000,lensa:640,beban:[500,200,200,150,100,50,10,1],soket:205},
  {keliling:175,panjang:[150,95,70,105,80,55],acuan:2000,lensa:1250,beban:[500,500,250,200,200,100,50,2],soket:230}
]

export default {
  id:'E24',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'bingkai',kata:[
      {oleh:'kila',rasa:'semangat',kata:'Menara keempat menunggu lensa ini. Bismillah, kita antar pulang!'},
      {oleh:'lipat',rasa:'semangat',kata:'Aku siap mengangkatnya. Tetapi lensanya belum punya bingkai.'},
      {oleh:'tera',rasa:'tenang',kata:'Kita ukur dulu baik-baik. Kali ini aku tidak mau menebak.'}
    ]},
    {jenis:'coba',id:'pita',tempat:'bingkai',tugas:'Sambung pita bingkai sampai lensanya berputar tepat satu kali.',
      buka:[
        {oleh:'guru',kata:'Pita ini akan mengelilingi lensa. Panjang kelilingnya tertulis di meja ukur.'},
        {oleh:'tera',rasa:'heran',kata:'Ada tulisan meter, ada sentimeter. Tuas satuan bisa menggantinya.'}
      ],
      soal:bervarian(angka,pita),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Tulisannya boleh meter, boleh sentimeter. Panjangnya tetap itu juga.'},
        {oleh:'lipat',rasa:'semangat',kata:'Bingkainya pas! Sekarang, seberapa berat lensanya?'}
      ]},
    {jenis:'jelajah',ke:'neraca',kata:'Bawa lensa ke neraca besar.'},
    {jenis:'coba',id:'timbang',tempat:'neraca',tugas:'Tambahkan pemberat sampai lensa sama berat dengan beban acuan.',
      buka:[
        {oleh:'guru',kata:'Kerek menara dibuat untuk lensa seberat beban acuan. Tidak kurang, tidak lebih.'},
        {oleh:'lipat',rasa:'tenang',kata:'Baca satuannya, ya. Satu kilogram dan satu gram jauh sekali bedanya.'}
      ],
      soal:bervarian(angka,timbang),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Seimbang dan jujur. Tidak ada yang dilebihkan, tidak ada yang dikurangi.'},
        {oleh:'lipat',rasa:'semangat',kata:'Ayo naik! Baca doa naik kendaraan dulu. Kita terbang ke menara, insya Allah.'}
      ]},
    {jenis:'jelajah',ke:'menara',kata:'Terbang bersama Lipat ke puncak menara.'},
    {jenis:'coba',id:'kerek',tempat:'menara',tugas:'Kerek lensa sampai setinggi soketnya, lalu nyalakan lampu.',
      buka:[
        {oleh:'tera',rasa:'tenang',kata:'Papan soketnya memakai sentimeter. Kereknya memakai meter dan sentimeter.'},
        {oleh:'kila',rasa:'cemas',kata:'Cahayaku kecil. Apa bisa sampai ke laut?'},
        {oleh:'lipat',rasa:'tenang',kata:'Tugasmu menyalakan. Biar lensanya yang meneruskan.'}
      ],
      soal:bervarian(angka,kerek),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, menara keempat menyala!'},
        {oleh:'guru',kata:'Cahaya Kila lewat dari prisma ke lensa, lalu sampai ke kapal yang jauh.'}
      ]},
    {jenis:'tanda',tempat:'menara'},
    {jenis:'cerita',id:'tutup',tempat:'menara',kata:[
      {oleh:'kila',rasa:'heran',kata:'Subhanallah, ada gambar cahaya di awan!'},
      {oleh:'tera',rasa:'heran',kata:'Itu denah observatorium di atas awan. Di petanya cuma ada enam menara.'},
      {oleh:'lipat',rasa:'heran',kata:'Titik ketujuh ada di luar bingkai. Siapa yang menunggu di sana?'},
      {oleh:'kila',rasa:'semangat',kata:'Insya Allah kita cari tahu, dengan cahaya titipan ini.'}
    ]}
  ]
}
