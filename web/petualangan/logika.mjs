// Logika Petualangan. Tanpa DOM dan tanpa Three, jadi setiap misi bisa diuji di Node.
// Keadaan (state) selalu JSON biasa supaya bisa disimpan, dibatalkan dan dipulihkan:
//   { v:varian, n:pencacah, b:{benda:[wadah,slot]}, a:{alat:nilai}, k:{bendaBaru:{rupa,nilai}} }
// Benda di dalam kemasan memakai id kemasan itu sebagai wadahnya.

const salin=s=>structuredClone(s)
const punya=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
const angka=n=>Number.isFinite(n)?n:Infinity

/** Pembaca keadaan. Semua aturan misi memakai ini, bukan isi state mentah. */
export function pembaca(def,s){
  const r={
    s,v:s.v||0,p:def.param,
    benda:id=>s.k[id]||def.benda[id],
    semua:()=>Object.keys(s.b),
    isi:w=>Object.keys(s.b).filter(id=>s.b[id][0]===w).sort((x,y)=>s.b[x][1]-s.b[y][1]),
    banyak:w=>r.isi(w).length,
    jumlah:w=>r.isi(w).reduce((n,id)=>n+(r.benda(id).nilai??1),0),
    di:id=>s.b[id]?.[0],
    slot:id=>s.b[id]?.[1],
    pada:(w,slot)=>Object.keys(s.b).find(id=>s.b[id][0]===w&&s.b[id][1]===slot),
    luar:()=>Object.keys(s.b).filter(id=>punya(def.wadah,s.b[id][0])),
    kosong(w){
      const pakai=new Set(r.isi(w).map(id=>s.b[id][1])),muat=angka(def.wadah[w].muat)
      let i=0
      while(pakai.has(i))i++
      return i<muat?i:-1
    },
    alat:id=>s.a[id]
  }
  return r
}

/**
 * Misi "benda dan wadah". Hampir semua percobaan di 42 episode bisa ditulis dengan ini.
 *
 * def = {
 *   benda:{id:{rupa,nilai,nama,...}},
 *   wadah:{id:{nama,muat,terima(benda,r,id)->true|'alasan',tukar,kunci(r)->''|'alasan'}},
 *   letak:{wadah:['id',...]}            // susunan awal, null untuk slot kosong
 *   kemas:[{dari:'sel',banyak:10,jadi:'batang',di:['meja']}],
 *   alat:{id:{nama,min,max,langkah,awal,kunci(r)}},          // tuas, roda, jam, katup
 *   tekan:{id:{nama,jalan(r,s)->kejadian[]|'alasan'}},       // tombol sekali tekan
 *   beres(r), umpan(r,kejadian), langkah(r), petunjuk(r)->[3 kalimat], baca(r)->{...}
 * }
 */
export function wadah(def){
  def={benda:{},wadah:{},letak:{},kemas:[],alat:{},tekan:{},...def}
  const baca=s=>pembaca(def,s)
  const tutup=(r,w)=>def.wadah[w]?.kunci?.(r)||''

  function awal(){
    const s={v:0,n:0,b:{},a:{},k:{}}
    for(const [w,isi] of Object.entries(def.letak))isi.forEach((id,i)=>{if(id)s.b[id]=[w,i]})
    for(const [id,alat] of Object.entries(def.alat))s.a[id]=alat.awal??alat.min??0
    return s
  }

  function pindah(s,{benda:id,ke,slot}){
    const r=baca(s),dari=r.di(id)
    if(!dari||!punya(def.wadah,ke)||!punya(def.wadah,dari))return {tolak:'Benda itu belum bisa dipindahkan.'}
    if(dari===ke&&(slot===undefined||slot===r.slot(id)))return {tolak:''}
    const kunci=tutup(r,dari)||tutup(r,ke)
    if(kunci)return {tolak:kunci}
    const cocok=def.wadah[ke].terima?.(r.benda(id),r,id)??true
    if(cocok!==true)return {tolak:cocok||'Benda ini tidak cocok di sana.'}
    const muat=angka(def.wadah[ke].muat)
    // Tempat tunggal yang boleh bertukar tidak perlu menyebut slotnya.
    let tujuan=slot??(muat===1&&def.wadah[ke].tukar?0:undefined)
    if(tujuan!==undefined&&(!Number.isInteger(tujuan)||tujuan<0||tujuan>=muat))return {tolak:'Tempat itu tidak ada.'}
    const huni=tujuan===undefined?undefined:r.pada(ke,tujuan)
    if(huni&&def.wadah[ke].tukar){
      const balik=def.wadah[dari].terima?.(r.benda(huni),r,huni)??true
      if(balik!==true)return {tolak:balik||'Keduanya tidak bisa bertukar tempat.'}
      const t=salin(s),asal=[...s.b[id]]
      t.b[id]=[ke,tujuan]
      t.b[huni]=asal
      return {state:t,kejadian:[{jenis:'pindah',benda:id,dari,ke,slot:tujuan},{jenis:'pindah',benda:huni,dari:ke,ke:dari,slot:asal[1],tukar:true}]}
    }
    if(tujuan===undefined||huni)tujuan=r.kosong(ke)
    if(tujuan<0)return {tolak:'Tempat itu sudah penuh.'}
    const t=salin(s)
    t.b[id]=[ke,tujuan]
    const kejadian=[{jenis:'pindah',benda:id,dari,ke,slot:tujuan}]
    if(Number.isFinite(muat)&&baca(t).banyak(ke)===muat)kejadian.push({jenis:'penuh',wadah:ke})
    return {state:t,kejadian}
  }

  const aturanKemas=(r,w)=>def.kemas.find(k=>(!k.di||k.di.includes(w))&&
    r.isi(w).filter(id=>r.benda(id).rupa===k.dari).length>=k.banyak)

  function kemas(s,{wadah:w}){
    const r=baca(s)
    if(!punya(def.wadah,w))return {tolak:'Tempat itu tidak ada.'}
    const kunci=tutup(r,w)
    if(kunci)return {tolak:kunci}
    const k=aturanKemas(r,w)
    if(!k)return {tolak:`Belum ada ${def.kemas[0]?.banyak??10} yang bisa dikemas.`}
    const isi=r.isi(w).filter(id=>r.benda(id).rupa===k.dari).slice(0,k.banyak)
    const t=salin(s),id='x'+ ++t.n,slot=s.b[isi[0]][1]
    t.k[id]={rupa:k.jadi,nilai:isi.reduce((n,i)=>n+(r.benda(i).nilai??1),0),nama:k.nama||k.jadi,...(k.label===undefined?{}:{label:k.label}),...(k.warna?{warna:k.warna}:{})}
    isi.forEach((i,urut)=>{t.b[i]=[id,urut]})
    t.b[id]=[w,slot]
    return {state:t,kejadian:[{jenis:'kemas',wadah:w,jadi:id,dari:isi}]}
  }

  function buka(s,{benda:id}){
    const r=baca(s),w=r.di(id),b=r.benda(id)
    if(!w||!punya(def.wadah,w))return {tolak:'Kemasan itu belum bisa dibuka.'}
    const kunci=tutup(r,w)
    if(kunci)return {tolak:kunci}
    const k=def.kemas.find(k=>k.jadi===b.rupa&&(!k.di||k.di.includes(w))),lain=!k&&def.kemas.find(k=>k.jadi===b.rupa)
    if(!k)return {tolak:lain?`Bawa dulu ke ${def.wadah[lain.di[0]]?.nama||lain.di[0]}, baru bisa dibuka.`:'Benda ini tidak bisa dibuka.'}
    const t=salin(s)
    let isi=r.isi(id)
    if(!isi.length){
      // Kemasan bawaan belum punya isi sendiri. Buat isinya sekali, lalu identitasnya menetap.
      isi=Array.from({length:k.banyak},()=>{
        const baru='x'+ ++t.n
        t.k[baru]={rupa:k.dari,nilai:(b.nilai??k.banyak)/k.banyak,nama:k.dari}
        return baru
      })
    }
    delete t.b[id]
    delete t.k[id]
    const u=baca(t)
    for(const i of isi)t.b[i]=[id,0]
    for(const i of isi){
      const slot=u.kosong(w)
      if(slot<0)return {tolak:'Tidak cukup tempat untuk membukanya di sini.'}
      t.b[i]=[w,slot]
    }
    return {state:t,kejadian:[{jenis:'buka',benda:id,wadah:w,jadi:isi}]}
  }

  function putar(s,{alat:id,nilai}){
    const alat=def.alat[id]
    if(!alat)return {tolak:'Alat itu tidak ada.'}
    const kunci=alat.kunci?.(baca(s))
    if(kunci)return {tolak:kunci}
    const min=alat.min??0,max=alat.max??1,langkah=alat.langkah??1
    if(!Number.isFinite(nilai))return {tolak:''}
    const baru=Math.min(max,Math.max(min,min+Math.round((nilai-min)/langkah)*langkah))
    if(baru===s.a[id])return {tolak:nilai>max||nilai<min?alat.mentok||'Sudah sampai ujung.':''}
    const t=salin(s)
    t.a[id]=baru
    return {state:t,kejadian:[{jenis:'putar',alat:id,dari:s.a[id],ke:baru}]}
  }

  function tekan(s,{alat:id}){
    const tombol=def.tekan[id]
    if(!tombol)return {tolak:'Tombol itu tidak ada.'}
    const t=salin(s),hasil=tombol.jalan(baca(t),t)
    if(typeof hasil==='string'||!hasil)return {tolak:hasil||''}
    return {state:t,kejadian:[{jenis:'tekan',alat:id},...hasil]}
  }

  const jenis={pindah,kemas,buka,putar,tekan}
  return {
    varian:1,
    susunan:()=>def,
    pembaca:baca,
    awal,
    aksi:(s,a)=>jenis[a?.jenis]?.(s,a)||{tolak:'Gerakan itu tidak dikenal.'},
    beres:s=>!!def.beres(baca(s)),
    umpan:(s,kejadian=[])=>def.umpan?.(baca(s),kejadian)||null,
    langkah:s=>def.langkah(baca(s)),
    petunjuk:s=>def.petunjuk(baca(s)),
    baca:s=>def.baca?.(baca(s))||{},
    /** Semua gerakan yang mungkin dicoba anak. Dipakai uji acak, papan ketik dan pratinjau. */
    mungkin(s){
      const r=baca(s),hasil=[]
      for(const id of r.luar()){
        for(const w of Object.keys(def.wadah)){
          if(w!==r.di(id))hasil.push({jenis:'pindah',benda:id,ke:w})
          // Bertukar tempat dengan penghuni tertentu, juga di dalam wadah yang sama.
          if(def.wadah[w].tukar&&angka(def.wadah[w].muat)>1)for(const x of r.isi(w))if(x!==id)hasil.push({jenis:'pindah',benda:id,ke:w,slot:r.slot(x)})
        }
        if(def.kemas.some(k=>k.jadi===r.benda(id).rupa))hasil.push({jenis:'buka',benda:id})
      }
      for(const w of Object.keys(def.wadah))if(aturanKemas(r,w))hasil.push({jenis:'kemas',wadah:w})
      for(const [id,alat] of Object.entries(def.alat)){
        const l=alat.langkah??1
        hasil.push({jenis:'putar',alat:id,nilai:s.a[id]+l},{jenis:'putar',alat:id,nilai:s.a[id]-l})
      }
      for(const id of Object.keys(def.tekan))hasil.push({jenis:'tekan',alat:id})
      return hasil.filter(a=>this.aksi(s,a).state)
    }
  }
}

/** Beberapa susunan angka untuk satu babak. Varian 0 adalah contoh utama, sisanya untuk main ulang. */
export function bervarian(daftar,buat){
  const semua=daftar.map((p,i)=>buat(p,i))
  const pilih=s=>semua[s.v]
  return {
    varian:daftar.length,
    param:s=>daftar[s.v],
    susunan:s=>pilih(s).susunan(s),
    pembaca:s=>pilih(s).pembaca(s),
    awal(v=0){const i=((v%semua.length)+semua.length)%semua.length;return {...semua[i].awal(),v:i}},
    aksi:(s,a)=>pilih(s).aksi(s,a),
    beres:s=>pilih(s).beres(s),
    umpan:(s,k)=>pilih(s).umpan(s,k),
    langkah:s=>pilih(s).langkah(s),
    petunjuk:s=>pilih(s).petunjuk(s),
    baca:s=>({...daftar[s.v],...pilih(s).baca(s)}),
    mungkin:s=>pilih(s).mungkin(s)
  }
}

/**
 * Langkah berikutnya supaya tiap wadah berisi tepat sejumlah benda.
 * Kelebihan dipindah ke wadah yang masih kurang, atau ke `cadangan`.
 */
export function cukupkan(r,sasaran,cadangan,boleh=()=>true){
  const lebih=Object.keys(sasaran).find(w=>r.banyak(w)>sasaran[w])
  const kurang=Object.keys(sasaran).find(w=>r.banyak(w)<sasaran[w])
  if(lebih){
    const id=r.isi(lebih).filter(boleh).at(-1)
    return id?{jenis:'pindah',benda:id,ke:kurang||cadangan}:null
  }
  if(!kurang)return null
  const id=r.luar().find(id=>!punya(sasaran,r.di(id))&&boleh(id))
  return id?{jenis:'pindah',benda:id,ke:kurang}:null
}

/** Langkah berikutnya supaya urutan benda di satu wadah (ber-`tukar`) sesuai daftar id. */
export function urutkan(r,w,ids){
  for(const [slot,id] of ids.entries())if(r.di(id)!==w||r.slot(id)!==slot)return {jenis:'pindah',benda:id,ke:w,slot}
  return null
}

/** Satu percobaan yang sedang dimainkan, lengkap dengan riwayat untuk tombol Batal. */
export function pemain(soal,{varian=0,keadaan,riwayat=[]}={}){
  let s=keadaan||soal.awal(varian)
  riwayat=[...riwayat]
  const selesai=()=>soal.beres(s)
  return {
    get keadaan(){return s},
    get riwayat(){return riwayat},
    get beres(){return selesai()},
    lakukan(a){
      const hasil=soal.aksi(s,a)
      if(!hasil.state)return {tolak:hasil.tolak||''}
      riwayat.push(s)
      if(riwayat.length>80)riwayat.shift()
      const sebelum=s
      s=hasil.state
      return {sebelum,state:s,kejadian:hasil.kejadian||[],beres:selesai(),umpan:soal.umpan(s,hasil.kejadian||[])}
    },
    batal(){
      if(!riwayat.length)return null
      const sebelum=s
      s=riwayat.pop()
      return {sebelum,state:s,kejadian:[{jenis:'batal'}],beres:selesai(),umpan:null}
    },
    ulang(){
      if(!riwayat.length)return null
      const sebelum=s
      s=riwayat[0]
      riwayat=[]
      return {sebelum,state:s,kejadian:[{jenis:'batal'}],beres:selesai(),umpan:null}
    }
  }
}

/** Pencacah acak berbiji supaya hasil uji dan susunan dunia selalu sama. */
export function pengacak(biji=1){
  let a=biji>>>0||1
  const acak=()=>{
    a=(a+0x6D2B79F5)>>>0
    let t=Math.imul(a^a>>>15,1|a)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
  acak.antara=(x,y)=>x+(y-x)*acak()
  acak.bulat=(x,y)=>x+Math.floor(acak()*(y-x+1))
  acak.pilih=d=>d[Math.floor(acak()*d.length)]
  acak.kocok=d=>{
    const h=[...d]
    for(let i=h.length-1;i>0;i--){const j=Math.floor(acak()*(i+1));[h[i],h[j]]=[h[j],h[i]]}
    return h
  }
  return acak
}

const beku=o=>{
  if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(beku)}
  return o
}

/**
 * Pemeriksaan yang berlaku untuk semua babak: bisa selesai dari keadaan mana pun yang mungkin
 * dibuat anak, tidak mengubah keadaan lama, bisa disimpan, dan bantuannya lengkap.
 * Melempar Error dengan penjelasan. Mengembalikan jumlah langkah tiap varian.
 */
export function periksaSoal(soal,{nama='babak',acak=30,maks=40,jauh=14,kekal=true,biji=7}={}){
  const tuntut=(benar,pesan)=>{if(!benar)throw new Error(nama+': '+pesan)}
  const total=s=>{
    if(!soal.pembaca)return null
    const r=soal.pembaca(s)
    return r.luar().reduce((n,id)=>n+(r.benda(id).nilai??1),0)
  }
  const rng=pengacak(biji),panjang=[]
  const tempuh=(s,batas,sebab)=>{
    let langkah=0
    while(!soal.beres(s)){
      const a=soal.langkah(s)
      tuntut(a,`langkah() berhenti sebelum selesai (${sebab}) pada ${JSON.stringify(s)}`)
      const h=soal.aksi(s,a)
      tuntut(h.state,`langkah() memberi gerakan yang ditolak "${h.tolak}" (${sebab}): ${JSON.stringify(a)}`)
      s=h.state
      tuntut(++langkah<=batas,`lebih dari ${batas} langkah (${sebab}), terakhir ${JSON.stringify(a)}`)
    }
    return langkah
  }
  for(let v=0;v<soal.varian;v++){
    const mula=beku(soal.awal(v))
    tuntut(JSON.stringify(JSON.parse(JSON.stringify(mula)))===JSON.stringify(mula),'keadaan awal bukan JSON biasa')
    tuntut(!soal.beres(mula),`varian ${v} sudah selesai sebelum dimainkan`)
    const modal=total(mula)
    panjang.push(tempuh(mula,maks,`varian ${v} dari awal`))
    for(let i=0;i<acak;i++){
      let s=mula
      for(let j=rng.bulat(1,jauh);j>0;j--){
        const pilihan=soal.mungkin(s)
        if(!pilihan.length)break
        const h=soal.aksi(s,rng.pilih(pilihan))
        s=beku(h.state)
        tuntut(h.kejadian?.length,'gerakan sah tidak menghasilkan kejadian')
        if(kekal&&modal!==null)tuntut(Math.abs(total(s)-modal)<1e-9,`jumlah berubah dari ${modal} menjadi ${total(s)}`)
        soal.umpan(s,h.kejadian)
        const bantuan=soal.petunjuk(s)
        tuntut(bantuan?.length===3&&bantuan.every(k=>typeof k==='string'&&k.trim()),'petunjuk harus tiga kalimat')
        if(soal.beres(s))break
      }
      tempuh(s,maks+jauh*2,`varian ${v} sesudah gerakan acak`)
    }
  }
  return panjang
}
