// E20 · Jejak pecahan kaca. Menambah, mengurangi, lalu memeriksa stok dengan membalik jejaknya.
import {wadah,bervarian} from '../logika.mjs'

const kaca={kubus:{nilai:100,nama:'kubus kaca'},batang:{nilai:10,nama:'batang kaca'},sel:{nilai:1,nama:'keping kaca'}}
const rupa=Object.keys(kaca)
const benda=r=>({rupa:r,bahan:'kaca',...kaca[r]})
const susun=(kode,n)=>rupa.map(r=>Array.from({length:Math.floor(n/kaca[r].nilai)%10},(_,i)=>[`${kode}_${r}${i+1}`,benda(r)])).filter(b=>b.length)
const ids=daftar=>daftar.map(([id])=>id)

/** Isi satu tempat per nilai tempat. Angkanya baru terbaca kalau tidak ada kolom yang lebih dari sembilan. */
const hitung=(r,w)=>{
  const n={kubus:0,batang:0,sel:0,baki:0}
  for(const id of r.isi(w))n[r.benda(id).rupa]++
  return {...n,jumlah:r.jumlah(w),rapi:!n.baki&&n.batang<10&&n.sel<10}
}

/**
 * Satu gerakan untuk memindahkan `butuh` keping. Kemasan terdekat dikirim dulu walau sedikit berlebih,
 * lalu kelebihannya pulang: 196 menjadi dua kubus dan empat keping yang kembali.
 */
const kirim=(r,dari,ke,butuh)=>{
  const ada=x=>r.isi(dari).filter(id=>r.benda(id).rupa===x)
  const mau=butuh>50?'kubus':butuh>5?'batang':'sel',[id]=ada(mau)
  if(id)return {jenis:'pindah',benda:id,ke}
  if(mau!=='sel'&&[mau==='kubus'?'batang':'sel','sel'].some(x=>ada(x).length>=10))return {jenis:'kemas',wadah:dari}
  const besar=mau==='sel'?ada('batang')[0]||ada('kubus')[0]:mau==='batang'&&ada('kubus')[0]
  return besar?{jenis:'buka',benda:besar}:{jenis:'pindah',benda:ada('batang')[0]||ada('sel')[0],ke}
}

const angkut=({awal,masuk,keluar})=>{
  const stok=susun('r',awal).flat(),muatan=susun('g',masuk)
  const baki=muatan.map((b,i)=>{
    const nilai=b.reduce((n,[,x])=>n+x.nilai,0)
    return ['baki'+(i+1),{rupa:'baki',bahan:'kaca',nama:'baki kaca',nilai,corak:b[0][1].rupa+b.length,label:nilai+' keping'}]
  })
  const ruang=['gerbong','rak','meja'],selesai=r=>!r.banyak('gerbong')&&r.jumlah('meja')===keluar
  const langkah=r=>{
    const [turun]=r.isi('gerbong'),lepas=hitung(r,'gerbong'),beda=keluar-r.jumlah('meja')
    if(lepas.sel>9||lepas.batang>9)return {jenis:'kemas',wadah:'gerbong'}
    if(turun)return {jenis:'pindah',benda:turun,ke:'rak'}
    return beda>0?kirim(r,'rak','meja',beda):beda<0?kirim(r,'meja','rak',-beda):null
  }
  const inti=wadah({
    benda:Object.fromEntries([...stok,...muatan.flat(),...baki]),
    wadah:{gerbong:{nama:'gerbong kaca'},rak:{nama:'rak gudang'},meja:{nama:'meja pemoles'}},
    letak:{rak:ids(stok),gerbong:ids(baki),...Object.fromEntries(baki.map(([id],i)=>[id,ids(muatan[i])]))},
    kemas:[
      {dari:'sel',banyak:10,jadi:'batang',nama:kaca.batang.nama},
      {dari:'batang',banyak:10,jadi:'kubus',nama:kaca.kubus.nama},
      {dari:'',banyak:Infinity,jadi:'baki'} // Baki hanya bisa dibongkar.
    ],
    baca(r){
      const meja=hitung(r,'meja'),gerbong=hitung(r,'gerbong')
      return {rak:hitung(r,'rak'),meja,gerbong,jejak:{masuk:masuk-gerbong.jumlah,keluar:meja.jumlah},
        soket:{banyak:keluar,gelap:Math.max(0,keluar-meja.jumlah),tumpah:Math.max(0,meja.jumlah-keluar)}}
    },
    beres:selesai,
    umpan(r,k){
      const meja=r.jumlah('meja'),habis=!r.banyak('gerbong'),p=k.find(e=>e.jenis==='pindah'),kemas=k.find(e=>e.jenis==='kemas')
      if(selesai(r))return {nada:'pas',kata:'Gerbongnya kosong dan semua soket pemoles terisi!'}
      if(kemas)return {nada:'maju',kata:`Sepuluh ${r.benda(kemas.jadi).rupa==='kubus'?'batang':'keping'} terkunci jadi satu. Jumlah kacanya tetap.`}
      if(!p)return {nada:'maju',kata:'Kemasannya terbuka. Jumlah kacanya tetap.'}
      if(p.ke==='gerbong')return {nada:'kurang',kata:'Kacanya naik lagi ke gerbong.'}
      if(p.ke==='rak'&&p.dari==='gerbong'&&meja!==keluar)return {nada:'maju',kata:habis?'Gerbongnya sudah kosong. Soket di meja pemoles belum pas.':'Kiriman dari gerbong masuk ke rak.'}
      if(meja>keluar)return {nada:'lebih',kata:'Ada kaca di meja pemoles yang tidak kebagian soket.'}
      if(meja===keluar)return {nada:'maju',kata:'Semua soket pemoles terisi. Di gerbong masih ada muatan.'}
      return {nada:p.ke==='meja'?'maju':'kurang',kata:p.ke==='meja'?'Soket pemoles menyala satu demi satu. Masih ada yang gelap.':'Kacanya kembali ke rak. Soket yang gelap bertambah.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r),akhir=a?.jenis==='buka'?'Lihat, kemasannya dibuka.':'Lihat, kacanya meluncur begini.'
      if(r.banyak('gerbong'))return ['Muatan mana yang belum turun?','Setiap baki di gerbong boleh meluncur ke rak.',akhir]
      return r.jumlah('meja')>keluar
        ?['Berapa keping yang tidak kebagian soket?','Kubus bisa dibuka jadi batang. Batang bisa dibuka jadi keping.',akhir]
        :['Berapa soket yang masih gelap?','Kubus boleh dikirim dulu. Kelebihannya bisa dikembalikan.',akhir]
    }
  })
  return {...inti,
    // Baki langsung terbongkar begitu sampai di rak atau di meja.
    aksi(s,a){
      const h=inti.aksi(s,a)
      if(!h.state||a.jenis!=='pindah'||inti.pembaca(s).benda(a.benda).rupa!=='baki')return h
      const b=inti.aksi(h.state,{jenis:'buka',benda:a.benda})
      return {state:b.state,kejadian:[...h.kejadian,...b.kejadian]}
    },
    // Kaca kembar di tempat yang sama bergerak sama, jadi cukup satu wakil dari tiap jenis.
    mungkin(s){
      const r=inti.pembaca(s),wakil=new Map(r.luar().map(id=>[[r.di(id),r.benda(id).rupa,r.benda(id).nilai].join(),id]))
      return [
        ...[...wakil.values()].flatMap(id=>[...ruang.filter(ke=>ke!==r.di(id)).map(ke=>({jenis:'pindah',benda:id,ke})),
          ...r.benda(id).rupa==='sel'?[]:[{jenis:'buka',benda:id}]]),
        ...ruang.map(wadah=>({jenis:'kemas',wadah})).filter(a=>inti.aksi(s,a).state)
      ]
    }
  }
}

// Panel memutar balik kedua kiriman. Stoknya tetap meleset selama pinjaman yang lupa dicatat belum pulang.
const periksa=({awal,masuk,keluar,pinjam})=>{
  const kiriman=(nilai,nama)=>({rupa:'kiriman',bahan:'kaca',nilai,nama,label:nilai+' keping'})
  const pulang=[['keluar','rak'],['masuk','gerbong'],['ganjal','rak']]
  const stok=r=>awal-keluar-pinjam+r.jumlah('rak')
  const langkah=r=>{
    const x=pulang.find(([id,ke])=>r.di(id)!==ke)
    return x?{jenis:'pindah',benda:x[0],ke:x[1]}:null
  }
  const hanya=(boleh,kata)=>(b,r,id)=>id===boleh||kata
  return wadah({
    benda:{
      masuk:kiriman(masuk,'kiriman dari gerbong'),keluar:kiriman(keluar,'kiriman ke meja pemoles'),
      ganjal:{...benda(pinjam===100?'kubus':'batang'),nama:'ganjal pintu'}
    },
    wadah:{
      rak:{nama:'rak gudang'},
      gerbong:{nama:'gerbong kaca',terima:hanya('masuk','Jejak ini tidak berasal dari gerbong.')},
      meja:{nama:'meja pemoles',terima:hanya('keluar','Jejak ini tidak menuju meja pemoles.')},
      pintu:{nama:'celah pintu gudang',terima:hanya('ganjal','Kiriman ini tidak muat di celah pintu.')}
    },
    letak:{rak:['masuk'],meja:['keluar'],pintu:['ganjal']},
    baca:r=>({stok:stok(r),garis:awal,selisih:stok(r)-awal,mundur:{masuk:r.di('masuk')==='gerbong',keluar:r.di('keluar')==='rak'},
      ganjal:r.di('ganjal')==='pintu'}),
    beres:r=>stok(r)===awal,
    umpan(r){
      const beda=stok(r)-awal
      if(!beda)return {nada:'pas',kata:'Cahaya stok tepat menyentuh garis awal!'}
      if(langkah(r)?.benda==='ganjal')return {nada:'kurang',kata:'Kedua kiriman sudah pulang, tetapi cahayanya masih di bawah garis awal.'}
      return beda>0?{nada:'lebih',kata:'Cahaya stok sekarang di atas garis awal.'}:{nada:'kurang',kata:'Cahaya stok sekarang di bawah garis awal.'}
    },
    langkah,
    petunjuk:r=>langkah(r)?.benda==='ganjal'
      ?['Adakah kaca gudang yang sedang dipakai di tempat lain?','Perhatikan benda yang menahan pintu.','Lihat, pinjamannya pulang.']
      :['Kiriman mana yang belum kembali ke asalnya?','Ujung panah menunjukkan ke mana kiriman itu dulu pergi.','Lihat, kirimannya mundur begini.']
  })
}

const angka=[
  {awal:375,masuk:248,keluar:196,pinjam:10},
  {awal:286,masuk:157,keluar:189,pinjam:10},
  {awal:468,masuk:275,keluar:297,pinjam:100}
]

export default {
  id:'E20',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'gudang',kata:[
      {oleh:'kila',rasa:'heran',kata:'Assalamu’alaikum! Jejak rodanya berhenti di gudang kaca.'},
      {oleh:'tera',rasa:'tenang',kata:'Prisma kita sedang menunggu dipoles. Semua yang masuk dan keluar dicatat di sini.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah, ayo kita bantu supaya cepat selesai!'}
    ]},
    {jenis:'coba',id:'angkut',tempat:'gudang',tugas:'Kosongkan gerbong dan isi semua soket di meja pemoles.',
      buka:[
        {oleh:'guru',kata:'Gerbong membawa kaca baru. Meja pemoles menunggu kaca sebanyak soketnya.'},
        {oleh:'lipat',rasa:'tenang',kata:'Kubus berisi seratus keping, batang berisi sepuluh. Ketuk kalau mau dibuka.'}
      ],
      soal:bervarian(angka,angkut),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Yang masuk, yang keluar, dan sisanya sudah kucatat.'},
        {oleh:'lipat',rasa:'tenang',kata:'Kalian jalan duluan. Biar pintu gudangnya kutahan.'}
      ]},
    {jenis:'jelajah',ke:'panel',kata:'Lihat catatan stok di panel.'},
    {jenis:'coba',id:'periksa',tempat:'panel',tugas:'Putar balik semua jejak sampai cahaya menyentuh garis awal.',
      buka:[
        {oleh:'tera',rasa:'heran',kata:'Aneh. Isi rak tidak cocok dengan catatanku.'},
        {oleh:'kila',rasa:'tenang',kata:'Jangan menuduh siapa pun dulu. Kita telusuri jejaknya.'},
        {oleh:'guru',kata:'Cahaya panel setinggi isi rak. Kembalikan setiap kiriman ke asalnya.'}
      ],
      soal:bervarian(angka,periksa),
      tutup:[
        {oleh:'lipat',rasa:'malu',kata:'Ganjal pintu itu kupinjam dari rak. Aku lupa bilang. Maaf, ya.'},
        {oleh:'tera',rasa:'senang',kata:'Terima kasih sudah jujur, Lipat. Sekarang catatannya cocok.'}
      ]},
    {jenis:'tanda',tempat:'panel'},
    {jenis:'jelajah',ke:'pemoles',kata:'Jemput prisma yang sudah mengilap.'},
    {jenis:'cerita',id:'tutup',tempat:'pemoles',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, stoknya terbukti benar.'},
      {oleh:'guru',kata:'Troli membawa sebagian prisma yang mengilap ke roda pemantul.'},
      {oleh:'lipat',rasa:'semangat',kata:'Di troli masih ada tempat. Ayo naik, Kila!'}
    ]}
  ]
}
