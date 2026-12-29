// E13 · Lokomotif tiga ruang. Nilai tempat sampai 999, satu kubus sama dengan sepuluh batang, lalu urutan.
import {wadah,bervarian,urutkan} from '../logika.mjs'

// Muatan dan rel antrean di bawah ini dipakai juga oleh E14 sampai E17.
export const rupa=['kubus','batang','sel'],ruang=['ratusan','puluhan','satuan']
const jenis=[{rupa:'kubus',nilai:100,nama:'kubus isi 100'},{rupa:'batang',nilai:10,nama:'batang isi 10'},{rupa:'sel',nilai:1,nama:'sel'}]
export const angka=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10]
/** Benda untuk sekian kubus, batang, dan sel: {id:[[kubus…],[batang…],[sel…]],benda}. */
export function muatan(banyak,awalan=''){
  const id=rupa.map((x,i)=>Array.from({length:banyak[i]},(_,j)=>awalan+x+(j+1)))
  return {id,benda:Object.fromEntries(id.flatMap((d,i)=>d.map(x=>[x,jenis[i]])))}
}
export const hanya=x=>b=>{
  if(b.rupa===x)return true
  const nama=b.rupa[0].toUpperCase()+b.rupa.slice(1)
  return rupa.indexOf(b.rupa)<rupa.indexOf(x)?nama+' terlalu besar untuk soket ini.':nama+' terlalu kecil. Ia lolos dari soketnya.'
}
/** Tiga tempat menurut nilainya. Id kosong berarti tempat itu tidak ada. */
export const meja=(muat,nama=ruang.map(x=>'ruang '+x),id=ruang)=>Object.fromEntries(id.flatMap((w,i)=>w?[[w,{nama:nama[i],muat:muat[i],terima:hanya(rupa[i])}]]:[]))
export const hitung=(r,w=ruang)=>w.map(x=>r.banyak(x))
export const daya=(r,w=ruang)=>w.reduce((n,x)=>n+r.jumlah(x),0)
/** Pintu penukar. Tiap jalur menyebut tempat [kubus,batang,sel] yang bertetangga. */
export const penukar=(...jalur)=>[1,0].map(i=>{
  const p=jalur.filter(j=>j[i]&&j[i+1])
  return {dari:rupa[i+1],banyak:10,jadi:rupa[i],nama:jenis[i].nama,di:p.map(j=>j[i+1]),ke:p.map(j=>j[i])}
})
export const dorong=(r,dari,n,ke)=>({jenis:'pindah',benda:r.isi(dari)[n-1],ke})
/** Satu dorongan supaya `tempat` berisi tepat n benda. */
export const samakan=(r,rak,tempat,n)=>{
  const k=n-r.banyak(tempat)
  return k?k>0?dorong(r,rak,k,tempat):dorong(r,tempat,-k,rak):null
}

/**
 * Rel antrean. Benda yang disentuh mendorong semua benda serupa di depannya, jadi anak memilih banyaknya
 * dengan menunjuk dan satu gerakan cukup untuk semuanya. Aturan `kemas` di sini adalah pintu penukar:
 * sepuluh benda kecil yang masuk ke `ke[i]` menjadi satu kemasan, satu kemasan yang masuk ke `di[i]`
 * terurai di sana. `sesudah(r,s)` boleh menata keadaan baru dan mengembalikan kejadian tambahan.
 */
export function antrean(def){
  const {wadah:tempat,kemas=[]}=def,ada=w=>Object.hasOwn(tempat,w)
  const baris=(r,id)=>r.isi(r.di(id)).filter(i=>r.benda(i).rupa===r.benda(id).rupa)
  const ikut=(r,id)=>{const b=baris(r,id);return b.slice(0,b.indexOf(id)+1)}
  const dasar=wadah({...def,antrean:true,ikut}),{pembaca}=dasar

  // Tulisan berarti ditolak. Tidak menyalin keadaan supaya semua kemungkinan murah diperiksa.
  function rencana(r,id,ke){
    const dari=r.di(id)
    if(!ada(dari)||!ada(ke))return 'Benda itu belum bisa dipindahkan.'
    if(dari===ke)return ''
    const kunci=tempat[dari].kunci?.(r)||tempat[ke].kunci?.(r)
    if(kunci)return kunci
    const b=r.benda(id),lega=(tempat[ke].muat??Infinity)-r.banyak(ke)
    const urai=kemas.find(k=>k.jadi===b.rupa&&k.di.includes(ke))
    if(urai)return lega<urai.banyak?'Tempatnya belum cukup lega untuk mengurainya.':{jenis:'buka',ikut:[id]}
    const k=kemas.find(k=>k.dari===b.rupa&&k.ke.includes(ke)),semua=ikut(r,id)
    if(k&&semua.length<k.banyak)return `Pintu penukarnya baru berputar kalau ada sepuluh ${k.dari}.`
    const cocok=!!k||(tempat[ke].terima?.(b,r,id)??true)
    if(cocok!==true)return cocok||'Benda ini tidak cocok di sana.'
    if(lega<1)return 'Tempat itu sudah penuh.'
    return k?{jenis:'kemas',k,ikut:semua.slice(0,k.banyak)}:{jenis:'pindah',ikut:semua.slice(0,lega)}
  }

  function geser(s,id,ke){
    const lama=pembaca(s),p=rencana(lama,id,ke),dari=lama.di(id)
    if(typeof p==='string')return {tolak:p}
    let t=structuredClone(s),kejadian
    const r=()=>pembaca(t),ujung=r().banyak(ke)
    if(p.jenis==='buka'){
      t.b[id]=[ke,-1]
      const h=dasar.aksi(t,{jenis:'buka',benda:id})
      t=h.state
      kejadian=h.kejadian.map(e=>({...e,asal:dari}))
    }else if(p.jenis==='kemas'){
      const jadi='x'+ ++t.n
      t.k[jadi]={rupa:p.k.jadi,nilai:p.ikut.reduce((n,i)=>n+lama.benda(i).nilai,0),nama:p.k.nama}
      p.ikut.forEach((i,urut)=>{t.b[i]=[jadi,urut]})
      t.b[jadi]=[ke,ujung]
      kejadian=[{jenis:'kemas',wadah:ke,asal:dari,jadi,dari:p.ikut}]
    }else kejadian=p.ikut.map((i,n)=>{
      t.b[i]=[ke,ujung+n]
      return {jenis:'pindah',benda:i,dari,ke,slot:ujung+n}
    })
    r().isi(dari).forEach((i,n)=>{t.b[i][1]=n})
    if(r().banyak(ke)===tempat[ke].muat)kejadian.push({jenis:'penuh',wadah:ke})
    return {state:t,kejadian:[...kejadian,...def.sesudah?.(r(),t)||[]]}
  }

  function aksi(s,a){
    const r=pembaca(s)
    if(a?.jenis==='pindah')return geser(s,a.benda,a.ke)
    if(a?.jenis==='buka'){
      const k=kemas.find(k=>k.jadi===r.benda(a.benda)?.rupa),i=k?k.ke.indexOf(r.di(a.benda)):-1
      return i<0?{tolak:'Benda ini tidak bisa dibuka di sini.'}:geser(s,a.benda,k.di[i])
    }
    if(a?.jenis==='kemas'){
      const k=kemas.find(k=>k.di.includes(a.wadah)),id=k&&r.isi(a.wadah).filter(i=>r.benda(i).rupa===k.dari)[k.banyak-1]
      return id?geser(s,id,k.ke[k.di.indexOf(a.wadah)]):{tolak:'Belum ada sepuluh yang bisa dibungkus.'}
    }
    return dasar.aksi(s,a)
  }

  return {...dasar,aksi,mungkin(s){
    const r=pembaca(s),hasil=[]
    for(const dari of Object.keys(tempat))for(const id of new Map(r.isi(dari).map(i=>[r.benda(i).rupa,i])).values()){
      const semua=baris(r,id)
      for(const ke of Object.keys(tempat)){
        const p=rencana(r,semua.at(-1),ke)
        if(typeof p==='string')continue
        const mulai=p.k?.banyak||1,sampai=p.jenis==='buka'?1:semua.length
        for(let n=mulai;n<=sampai;n++)hasil.push({jenis:'pindah',benda:semua[n-1],ke})
      }
      for(const a of [{jenis:'kemas',wadah:dari},{jenis:'buka',benda:id}])if(aksi(s,a).state)hasil.push(a)
    }
    const alat=Object.entries(def.alat||{}).flatMap(([id,a])=>[1,-1].map(n=>({jenis:'putar',alat:id,nilai:s.a[id]+n*(a.langkah??1)})))
    return [...hasil,...[...alat,...Object.keys(def.tekan||{}).map(id=>({jenis:'tekan',alat:id}))].filter(a=>dasar.aksi(s,a).state)]
  }}
}

const naik=k=>k.find(e=>e.jenis==='pindah'||e.jenis==='buka'||e.jenis==='kemas')||{}
const lompat={kubus:'Jarumnya melompat jauh.',batang:'Jarumnya naik beberapa ruas.',sel:'Jarumnya naik sedikit.'}

// Isi tiap ruang harus sama dengan angka di pelat. Ruang yang kosong tetap menulis nol.
const panel=({butuh})=>{
  const {id,benda}=muatan([6,6,6]),rel=['relKubus','relBatang','relSel']
  return antrean({
    benda,
    wadah:{...meja([6,9,9]),...meja([6,6,6],['rel kubus','rel batang','rel sel'],rel)},
    letak:Object.fromEntries(rel.map((w,i)=>[w,id[i]])),
    baca:r=>({angka:hitung(r),daya:daya(r),beda:daya(r)-butuh,maks:699}),
    beres:r=>daya(r)===butuh,
    umpan(r,k){
      const e=naik(k),d=daya(r)
      if(d===butuh)return {nada:'pas',kata:'Jarumnya berhenti tepat di tanda. Mesinnya berdengung!'}
      if(d>butuh)return {nada:'lebih',kata:'Jarumnya melewati tanda. Katupnya mendesis.'}
      return ruang.includes(e.ke)?{nada:'maju',kata:lompat[r.benda(e.benda).rupa]}:{nada:'kurang',kata:'Jarumnya turun lagi.'}
    },
    langkah:r=>angka(butuh).map((n,i)=>samakan(r,rel[i],ruang[i],n)).find(Boolean),
    petunjuk(r){
      const i=angka(butuh).findIndex((n,i)=>n!==r.banyak(ruang[i]))
      return ['Angka mana di pelat yang belum cocok dengan ruangnya?',
        `Lihat angka ${['paling kiri. Itu banyaknya kubus','di tengah. Itu banyaknya batang','paling kanan. Itu banyaknya sel'][Math.max(0,i)]}.`,
        'Lihat, kudorong seperti ini.']
    }
  })
}

// Daya yang sama, tetapi ruang ratusannya kehilangan satu soket. Satu kubus harus menjadi sepuluh batang.
const pintu=({butuh})=>{
  const [h,p,s]=angka(butuh),{id,benda}=muatan([h+1,p+3,6]),rel=['relKubus','relBatang','relSel'],mau=[h-1,p+10,s]
  return antrean({
    benda,
    wadah:{...meja([h-1,20,9]),...meja([6,20,6],['rel kubus','rel batang','rel sel'],rel)},
    letak:Object.fromEntries(rel.map((w,i)=>[w,id[i]])),
    kemas:penukar(['ratusan','puluhan'],['relKubus','relBatang']),
    baca:r=>({angka:hitung(r),daya:daya(r),beda:daya(r)-butuh,maks:699,lokomotif:[h,p,s],soket:h-1}),
    beres:r=>daya(r)===butuh,
    umpan(r,k){
      const e=naik(k),d=daya(r),ke=e.ke||e.wadah
      const diam=ruang.includes(ke)===ruang.includes(e.asal),tukar=e.jenis==='buka'?'Kubusnya terurai jadi sepuluh batang.':'Sepuluh batang terkunci jadi satu kubus.'
      if(d===butuh)return {nada:'pas',kata:'Jarumnya sama dengan lokomotif. Lampu gerbongnya menyala!'}
      if(d>butuh)return {nada:'lebih',kata:'Jarumnya melewati tanda. Lampunya berkedip kepanasan.'}
      if(e.jenis!=='pindah')return {nada:'maju',kata:diam?tukar+' Jarumnya diam di tempat.':tukar}
      return ruang.includes(ke)?{nada:'maju',kata:lompat[r.benda(e.benda).rupa]}:{nada:'kurang',kata:'Jarumnya turun lagi.'}
    },
    langkah(r){
      const [H,P]=hitung(r),K=r.banyak('relKubus'),B=r.banyak('relBatang'),satu=samakan(r,'relSel','satuan',s)
      if(satu)return satu
      if(P>mau[1])return P-mau[1]<=20-B?dorong(r,'puluhan',P-mau[1],'relBatang'):{jenis:'kemas',wadah:'relBatang'}
      if(H<mau[0])return K?dorong(r,'relKubus',Math.min(K,mau[0]-H),'ratusan'):dorong(r,B<10?'puluhan':'relBatang',10,'ratusan')
      const n=mau[1]-P
      return n<=B?dorong(r,'relBatang',n,'puluhan'):dorong(r,'relKubus',1,n<10?'relBatang':'puluhan')
    },
    petunjuk(r){
      const [H,P,S]=hitung(r)
      return [
        ...(H<mau[0]?['Benda apa yang membuat jarumnya melompat paling jauh?','Ruang ratusan masih punya soket kosong untuk kubus.']
          :P<mau[1]?['Soket kubusnya habis. Bisa masuk lewat ruang mana, ya?','Ruang batang masih lega. Pintunya bisa mengurai satu kubus.']
          :['Ruang mana yang isinya belum pas?',S===s?'Lihat ruang batang. Hitung sepuluh dulu, lalu sisanya.':'Bandingkan angka paling kanan dengan ruang sel.']),
        'Lihat, kudorong seperti ini.'
      ]
    }
  })
}

// Di rel magnet, gerbong berdaya besar melayang tinggi. Bola daya menggelinding turun dari belakang ke depan.
const gandeng=({gerbong})=>{
  const n=gerbong.length,id=x=>'gerbong'+x,urut=[...gerbong].sort((a,b)=>a-b).map(id)
  const bola=r=>{
    const isi=Array.from({length:n},(_,i)=>r.pada('rel',i)).map(x=>x?r.benda(x).nilai:0)
    let mulai=n-1
    while(mulai>=0&&!isi[mulai])mulai--
    let henti=mulai
    while(henti>0&&isi[henti-1]&&isi[henti-1]<isi[henti])henti--
    return {isi,mulai,henti,sebab:mulai<0?'kosong':!henti?'sampai':isi[henti-1]?'tinggi':'sela'}
  }
  const beres=r=>r.banyak('rel')===n&&bola(r).sebab==='sampai'
  return wadah({
    benda:Object.fromEntries(gerbong.map(x=>[id(x),{rupa:'gerbong',nilai:x,label:String(x),corak:String(x),nama:`gerbong ${x} sel`,isi:angka(x)}])),
    wadah:{rel:{nama:'rel magnet',muat:n,tukar:true},simpang:{nama:'jalur simpang',muat:n,tukar:true}},
    letak:{simpang:gerbong.map(id)},
    baca(r){
      const {isi,...b}=bola(r)
      return {daya:isi,...b,sambung:isi.map((x,i)=>i<b.mulai&&i>=b.henti)}
    },
    beres,
    umpan(r){
      if(beres(r))return {nada:'pas',kata:'Bola dayanya menggelinding sampai lokomotif. Semua tersambung!'}
      return {kosong:{nada:'kurang',kata:'Relnya kosong lagi.'},
        tinggi:{nada:'kurang',kata:'Bolanya tertahan. Gerbong di depannya melayang lebih tinggi.'},
        sela:{nada:'maju',kata:'Bolanya berhenti di depan sela yang kosong.'},
        sampai:{nada:'maju',kata:'Bolanya sampai di lokomotif. Masih ada gerbong yang menunggu.'}}[bola(r).sebab]
    },
    langkah:r=>urutkan(r,'rel',urut),
    petunjuk:()=>['Gerbong mana yang dayanya paling kecil?','Bandingkan angka ratusannya dulu. Kalau sama, lihat angka puluhannya.','Lihat, gerbong ini kugeser begini.']
  })
}

const daftar=[
  {butuh:305,gerbong:[530,305,350]},
  {butuh:240,gerbong:[590,950,509,905]},
  {butuh:502,gerbong:[427,274,472,247]}
]

export default {
  id:'E13',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'stasiun',kata:[
      {oleh:'kila',rasa:'senang',kata:'Assalamu’alaikum! Aku Kila, lentera kecil. Kami sedang memperbaiki mercusuar penunjuk jalan pulang.'},
      {oleh:'tera',rasa:'tenang',kata:'Aku Tera si kompas. Dua cahaya sudah menyala. Roda gigi ini milik kereta antariksa.'},
      {oleh:'lipat',rasa:'heran',kata:'Aku Lipat, kapalnya. Rodanya sudah pas di poros, tapi panel tenaganya masih kosong.'},
      {oleh:'kila',rasa:'semangat',kata:'Tenang, cahayaku pasti cukup untuk satu kereta. Bismillah, ayo kita hidupkan!'}
    ]},
    {jenis:'jelajah',ke:'lokomotif',kata:'Jalan ke lokomotif. Panel tenaganya ada di sisinya.'},
    {jenis:'coba',id:'panel',tempat:'lokomotif',tugas:'Isi tiga ruang sampai jarumnya berhenti di tanda.',
      buka:[
        {oleh:'kila',rasa:'malu',kata:'Eh, cahayaku cuma cukup untuk satu lampu kecil. Kereta ini punya takarannya sendiri.'},
        {oleh:'guru',kata:'Satu batang berisi sepuluh sel. Satu kubus berisi seratus sel.'},
        {oleh:'guru',kata:'Dorong satu benda, maka semua yang di depannya ikut maju.'}
      ],
      soal:bervarian(daftar,panel),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Jarumnya tepat di tanda. Ruang yang kosong pun tetap kutulis nol.'},
        {oleh:'kila',rasa:'senang',kata:'Dengar, mesinnya berdengung! Bukan soal paling terang, tapi soal takaran yang pas.'}
      ]},
    {jenis:'jelajah',ke:'gerbong',kata:'Lanjut ke gerbong lampu di belakang lokomotif.'},
    {jenis:'coba',id:'pintu',tempat:'gerbong',tugas:'Beri gerbong lampu daya yang sama dengan lokomotif.',
      buka:[
        {oleh:'lipat',rasa:'cemas',kata:'Gerbong ini butuh daya yang sama. Sayangnya, satu soket kubusnya sudah copot.'},
        {oleh:'tera',rasa:'heran',kata:'Ruangnya punya pintu penukar. Kubus yang masuk ke ruang batang jadi apa, ya?'}
      ],
      soal:bervarian(daftar,pintu),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Kubusnya terurai jadi sepuluh batang, tapi jarumnya menunjuk angka yang sama!'},
        {oleh:'tera',rasa:'tenang',kata:'Bentuknya berubah, nilainya tetap. Itu kucatat baik-baik.'}
      ]},
    {jenis:'jelajah',ke:'wesel',kata:'Jalan ke rel bercabang. Gerbong lain sudah menunggu.'},
    {jenis:'coba',id:'gandeng',tempat:'wesel',tugas:'Susun gerbong supaya bola daya menggelinding sampai lokomotif.',
      buka:[
        {oleh:'guru',kata:'Di rel magnet, gerbong dengan daya lebih besar melayang lebih tinggi.'},
        {oleh:'lipat',rasa:'semangat',kata:'Bola dayanya mulai dari gerbong paling belakang. Ia hanya mau menggelinding turun.'}
      ],
      soal:bervarian(daftar,gandeng),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Semua tersambung rapi. Bolanya sampai ke lokomotif!'},
        {oleh:'kila',rasa:'semangat',kata:'Kita berangkat! Sebelum kereta jalan, jangan lupa doa safar, ya.'}
      ]},
    {jenis:'tanda',tempat:'wesel'},
    {jenis:'cerita',id:'tutup',tempat:'wesel',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, keretanya bergerak! Setiap gerbong ada di tempatnya.'},
      {oleh:'tera',rasa:'heran',kata:'Tunggu, jarumku menunjuk ke belakang. Ada satu gerbong kosong yang tertinggal.'},
      {oleh:'lipat',rasa:'tenang',kata:'Kita tunggu dia. Insya Allah dua kiriman dari gudang akan mengisinya.'}
    ]}
  ]
}
