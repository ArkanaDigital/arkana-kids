// E23 · Cahaya yang terbagi. Membandingkan pecahan satuan, lalu melengkapi satu lensa utuh.
import {wadah,bervarian} from '../logika.mjs'

const jumlah=d=>d.reduce((a,b)=>a+b,0)
const fpb=(a,b)=>b?fpb(b,a%b):a
const pecahan=(p,q)=>{const n=fpb(p,q)||1;return {p:p/n,q:q/n}}

// Dua cakram sama besar. Yang satu berpintu sedikit, yang lain berpintu banyak. Satu putaran dibagi `putaran` langkah,
// jadi tepi semua pintu jatuh di bilangan bulat dan lebar cahaya bisa dibandingkan tanpa pembulatan.
const uji=({sedikit,banyak,putaran,mula})=>{
  const tiang=['utama','pembanding'],pintu=(r,w)=>r.benda(r.isi(w)[0]).pintu
  const sinar=r=>tiang.map((w,i)=>({w,cakram:r.isi(w)[0],pintu:pintu(r,w),buka:r.alat('pintu_'+w),
    mulai:i?((r.alat('meja')%putaran)+putaran)%putaran:0,lebar:r.alat('pintu_'+w)*putaran/pintu(r,w)}))
  const kena=(c,u)=>((u-c.mulai)%putaran+putaran)%putaran<c.lebar
  const tumpuk=r=>{const [a,b]=sinar(r);return Array.from({length:putaran},(_,u)=>u).filter(u=>kena(a,u)&&kena(b,u)).length}
  const satu=r=>tiang.every(w=>r.alat('pintu_'+w)===1)
  const masuk=r=>satu(r)&&tumpuk(r)===putaran/banyak
  const benar=r=>pintu(r,'utama')===sedikit
  const langkah=r=>{
    for(const w of tiang)if(r.alat('pintu_'+w)!==1)return {jenis:'putar',alat:'pintu_'+w,nilai:1}
    if(!masuk(r))return {jenis:'putar',alat:'meja',nilai:0}
    return benar(r)?null:{jenis:'pindah',benda:r.isi('pembanding')[0],ke:'utama',slot:0}
  }
  const cakram=n=>({rupa:'cakram',nama:`cakram ${n} pintu`,pintu:n,label:n+' pintu'})
  const geser=nama=>({nama,rupa:'geser',min:0,max:banyak,mentok:'Semua pintunya sudah begitu.'})
  const inti=wadah({
    benda:{cakram1:cakram(banyak),cakram2:cakram(sedikit)},
    wadah:{utama:{nama:'tiang lampu utama',muat:1,tukar:true},pembanding:{nama:'tiang pembanding',muat:1,tukar:true}},
    letak:{utama:['cakram1'],pembanding:['cakram2']},
    alat:{
      pintu_utama:geser('pintu cakram di lampu utama'),pintu_pembanding:geser('pintu cakram di tiang pembanding'),
      meja:{nama:'meja putar',rupa:'roda',min:-putaran,max:putaran,awal:mula,mentok:'Meja putarnya sudah mentok. Coba putar balik.'}
    },
    baca(r){
      const s=sinar(r)
      return {putaran,sinar:s.map(c=>({...c,bagian:{p:c.buka,q:c.pintu},mulai:{p:c.mulai,q:putaran},lebar:{p:c.lebar,q:putaran}})),
        tumpuk:{p:tumpuk(r),q:putaran},masuk:masuk(r)}
    },
    beres:r=>masuk(r)&&benar(r),
    umpan(r){
      const [a,b]=sinar(r),t=tumpuk(r)
      if(masuk(r))return benar(r)?{nada:'pas',kata:'Cahaya yang sempit masuk seluruhnya ke dalam cahaya yang lebar!'}
        :{nada:'maju',kata:'Cahaya dari lampu utama tenggelam seluruhnya di dalam cahaya yang satu lagi.'}
      if(!a.buka&&!b.buka)return {nada:'kurang',kata:'Semua pintu tertutup. Dindingnya gelap.'}
      if(!a.buka||!b.buka)return {nada:'maju',kata:'Baru satu cakram yang cahayanya sampai ke dinding.'}
      if(a.lebar===putaran&&b.lebar===putaran)return {nada:'maju',kata:'Semua pintu terbuka. Kedua lingkarannya sama besar!'}
      if(a.lebar===b.lebar&&t===a.lebar)return {nada:'maju',kata:'Kedua cahaya bertumpuk persis. Lebarnya sama!'}
      if(!satu(r))return {nada:'maju',kata:'Ada cakram yang membuka lebih dari satu pintu.'}
      return {nada:'maju',kata:t?'Kedua cahaya baru bertumpuk sebagian. Tepinya belum bertemu.':'Kedua cahaya jatuh di tempat yang berbeda.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r)
      if(a?.jenis==='pindah')return ['Cahaya mana yang masih kelihatan di sekeliling tumpukan?','Yang menutup seluruh cahaya lain pasti lebih lebar.','Lihat, cakramnya bertukar tempat.']
      if(a?.alat==='meja')return ['Bisakah satu cahaya masuk seluruhnya ke cahaya yang lain?','Coba pertemukan tepi kedua cahaya.','Lihat, mejanya diputar begini.']
      return ['Berapa pintu yang terbuka di tiap cakram?','Supaya adil, buka pintu sama banyak di keduanya.','Lihat, pintunya digeser begini.']
    }
  })
  return {...inti,
    // Cakram yang bertukar tiang membawa pintunya yang sedang terbuka, jadi nilainya tidak berubah.
    aksi(s,a){
      const w=tiang.find(w=>a.alat==='pintu_'+w)
      if(w&&a.nilai>pintu(inti.pembaca(s),w))return {tolak:'Semua pintu cakram ini sudah terbuka.'}
      const h=inti.aksi(s,a)
      if(h.state&&a.jenis==='pindah'){
        h.state.a.pintu_utama=s.a.pintu_pembanding
        h.state.a.pintu_pembanding=s.a.pintu_utama
      }
      return h
    }
  }
}

// Lebar potongan diukur dalam 1/120 lingkaran, jadi seperenam (20), seperdelapan (15) dan sepersepuluh (12) tetap bulat.
const utuh=120
const lengkapi=({potong,kiri,kanan,lain})=>{
  const satu=utuh/potong,lensa=['kiri','kanan']
  const kaca=q=>({rupa:'potongan',corak:'n'+q,bahan:'kaca',nama:'potongan kaca 1/'+q,nilai:utuh/q,label:'1/'+q,bagian:{p:1,q}})
  const biasa=Array.from({length:kiri+kanan},(_,i)=>'kaca'+(i+1)),sisa=lain.map((_,i)=>'sisa'+(i+1))
  const menyala=r=>lensa[r.alat('cermin')],isi=r=>r.jumlah(menyala(r))
  const sebut=n=>n%satu?pecahan(n,utuh):{p:n/satu,q:potong}
  // Jalan terpendek ke salah satu lensa yang utuh, dengan atau tanpa potongan lain.
  const langkah=r=>{
    const cara=lensa.flatMap((w,i)=>[...Array(2**sisa.length).keys()].flatMap(m=>{
      const pakai=sisa.filter((_,j)=>m>>j&1),n=(utuh-jumlah(pakai.map(id=>r.benda(id).nilai)))/satu
      if(n<0||n%1||n>biasa.length)return []
      const ada=r.isi(w),punya=ada.filter(id=>biasa.includes(id)),luar=biasa.filter(id=>!punya.includes(id)).sort((a,b)=>(r.di(b)==='nampan')-(r.di(a)==='nampan'))
      const buang=[...punya.slice(n),...ada.filter(id=>sisa.includes(id)&&!pakai.includes(id))]
      const pasang=[...pakai.filter(id=>!ada.includes(id)),...luar.slice(0,Math.max(0,n-punya.length))]
      return [{i,w,buang,pasang,biaya:buang.length+pasang.length+(r.alat('cermin')!==i)}]
    })).sort((a,b)=>a.biaya-b.biaya)[0]
    if(cara.buang.length)return {jenis:'pindah',benda:cara.buang[0],ke:'nampan'}
    if(cara.pasang.length)return {jenis:'pindah',benda:cara.pasang[0],ke:cara.w}
    return r.alat('cermin')===cara.i?null:{jenis:'putar',alat:'cermin',nilai:cara.i}
  }
  const muat=w=>(b,r)=>r.jumlah(w)+b.nilai<=utuh||'Potongan itu lebih lebar daripada celahnya.'
  return wadah({
    benda:Object.fromEntries([...biasa.map(id=>[id,kaca(potong)]),...sisa.map((id,i)=>[id,kaca(lain[i])])]),
    wadah:{
      kiri:{nama:'lensa kiri',terima:muat('kiri')},kanan:{nama:'lensa kanan',terima:muat('kanan')},
      nampan:{nama:'nampan kaca'}
    },
    letak:{kiri:biasa.slice(0,kiri),kanan:biasa.slice(kiri),nampan:sisa},
    alat:{cermin:{nama:'tuas cermin',rupa:'tuas',min:0,max:1}},
    baca:r=>({menyala:menyala(r),lewat:{p:isi(r),q:utuh},
      lensa:lensa.map(w=>{
        let n=0
        const potongan=r.isi(w).map(id=>{const x={id,mulai:{p:n,q:utuh},lebar:{p:r.benda(id).nilai,q:utuh}};n+=r.benda(id).nilai;return x})
        return {w,potongan,isi:sebut(n),celah:{p:utuh-n,q:utuh},utuh:n===utuh}
      })}),
    beres:r=>isi(r)===utuh,
    umpan(r,k){
      const celah=utuh-isi(r),p=k.find(e=>e.jenis==='pindah'),lain=lensa.find(w=>w!==menyala(r))
      if(!celah)return {nada:'pas',kata:'Lensanya utuh satu lingkaran. Semua cahaya lewat!'}
      if(r.jumlah(lain)===utuh)return {nada:'maju',kata:'Ada lensa yang sudah utuh, tetapi cahayanya menuju lensa sebelah.'}
      if(!p)return {nada:'maju',kata:'Cahayanya pindah ke lensa sebelah. Masih ada yang bocor lewat celah.'}
      if(p.ke==='nampan')return {nada:'maju',kata:'Potongannya kembali ke nampan.'}
      return utuh-r.jumlah(p.ke)<satu?{nada:'kurang',kata:'Celahnya tinggal tipis, tetapi cahayanya masih bocor.'}
        :{nada:'maju',kata:'Potongannya terpasang. Celah di lensa itu mengecil.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r)
      if(a?.jenis==='putar')return ['Lensa mana yang sudah tidak punya celah?','Tuas cermin menentukan lensa mana yang disinari.','Lihat, tuasnya digeser.']
      return ['Berapa potong lagi supaya satu lensa jadi utuh?',
        a?.ke==='nampan'?'Celah yang tersisa tidak cocok dengan potongan lain.':'Bandingkan celah di kedua lensa. Potongannya boleh berpindah.',
        'Lihat, potongannya dipindahkan begini.']
    }
  })
}

const angka=[
  {sedikit:3,banyak:6,putaran:24,mula:10,potong:6,kiri:2,kanan:5,lain:[3,8]},
  {sedikit:4,banyak:8,putaran:24,mula:-9,potong:8,kiri:3,kanan:7,lain:[4,10]},
  {sedikit:2,banyak:5,putaran:20,mula:14,potong:4,kiri:1,kanan:3,lain:[2,6]}
]

export default {
  id:'E23',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'bangku',kata:[
      {oleh:'kila',rasa:'cemas',kata:'Kalau cahayaku dibagi-bagi, nanti habis tidak, ya?'},
      {oleh:'lipat',rasa:'tenang',kata:'Kita lihat dulu, yuk. Jangan takut sebelum mencoba.'},
      {oleh:'kila',rasa:'tenang',kata:'Baiklah. Bismillah, nyalakan lampunya!'}
    ]},
    {jenis:'coba',id:'uji',tempat:'bangku',tugas:'Tumpuk cahaya satu pintu dari tiap cakram. Yang lebih lebar dipasang di lampu utama.',
      buka:[
        {oleh:'tera',rasa:'semangat',kata:'Cakram berpintu paling banyak sudah kupasang. Bilangannya besar, pasti pintunya lebar!'},
        {oleh:'kila',rasa:'heran',kata:'Hmm, coba kita tumpuk dulu cahayanya di dinding.'},
        {oleh:'guru',kata:'Buka pintunya, lalu putar mejanya. Cakram di kedua tiang boleh ditukar.'}
      ],
      soal:bervarian(angka,uji),
      tutup:[
        {oleh:'tera',rasa:'malu',kata:'Aku tadi keliru. Makin banyak pintunya, makin sempit tiap pintu.'},
        {oleh:'guru',kata:'Lingkarannya sama besar. Dibagi lebih banyak, tiap bagiannya jadi lebih kecil.'},
        {oleh:'kila',rasa:'senang',kata:'Terima kasih sudah jujur, Tera.'}
      ]},
    {jenis:'jelajah',ke:'lensa',kata:'Ikuti cahayanya ke meja lensa.'},
    {jenis:'coba',id:'utuh',tempat:'lensa',tugas:'Buat satu lensa utuh, lalu arahkan cahaya ke sana.',
      buka:[
        {oleh:'lipat',rasa:'heran',kata:'Dua lensa ini sama besar, tetapi sama-sama ompong.'},
        {oleh:'guru',kata:'Potongan kaca boleh berpindah. Tuas cermin mengatur ke mana cahaya pergi.'}
      ],
      soal:bervarian(angka,lengkapi),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Cahayaku sudah dibagi, tetapi tidak berkurang!'},
        {oleh:'lipat',rasa:'tenang',kata:'Cahaya itu titipan Allah, Kila. Dibagikan malah menolong banyak teman.'}
      ]},
    {jenis:'tanda',tempat:'lensa'},
    {jenis:'cerita',id:'tutup',tempat:'lensa',kata:[
      {oleh:'tera',rasa:'senang',kata:'Sekarang aku bisa melihat bedanya. Lain kali kuperiksa dulu sebelum bicara.'},
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, lensanya utuh! Lihat, cahayanya menunjuk ke timbangan.'},
      {oleh:'lipat',rasa:'semangat',kata:'Lensa harus diukur dulu sebelum naik menara. Ayo!'}
    ]}
  ]
}
