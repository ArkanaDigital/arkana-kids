// E18 · Keberangkatan ke bintang biru. Tiga urusan sebelum berangkat: panjang kabel, uang kembalian, dan jam.
import {wadah,bervarian} from '../logika.mjs'

const titik=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
export const rupiah=n=>'Rp'+titik(n)
export const ukuran=cm=>[cm>=100&&Math.floor(cm/100)+' m',cm%100&&cm%100+' cm'].filter(Boolean).join(' ')||'0 cm'
export const pukul=m=>[Math.floor(m/60)%24,m%60].map(n=>String(n).padStart(2,'0')).join('.')

/**
 * Gabungan benda yang nilainya tepat `target`. Dipilih yang paling sedikit mengubah isi `sekarang`,
 * supaya bantuan meneruskan cara anak dan tidak mengganti dengan cara lain.
 */
function gabungan(r,daftar,target,sekarang,maks=daftar.length){
  let baik=null,mahal=Infinity
  for(let m=0;m<1<<daftar.length;m++){
    const pilih=daftar.filter((_,i)=>m>>i&1)
    if(pilih.length>maks||pilih.reduce((n,id)=>n+r.benda(id).nilai,0)!==target)continue
    const ongkos=pilih.filter(id=>!sekarang.includes(id)).length+sekarang.filter(id=>!pilih.includes(id)).length
    if(ongkos<mahal){baik=pilih;mahal=ongkos}
  }
  return baik
}
/** Satu gerakan menuju `mau`: keluarkan yang salah dulu, lalu masukkan yang belum ada. */
const tuju=(r,mau,tempat,asal)=>{
  const salah=r.isi(tempat).find(id=>!mau.includes(id)),kurang=mau.find(id=>r.di(id)!==tempat)
  return salah?{jenis:'pindah',benda:salah,ke:asal}:kurang?{jenis:'pindah',benda:kurang,ke:tempat}:null
}

// Potongan kabel disambung dari dudukan kiri. Yang kurang menggantung, yang lebih melorot ke bawah.
const kabel=({celah,potong})=>{
  const ids=potong.map((_,i)=>'kabel'+(i+1)),MUAT=4
  const langkah=r=>tuju(r,gabungan(r,ids,celah,r.isi('dudukan'),MUAT),'dudukan','rak')
  return wadah({
    benda:Object.fromEntries(potong.map((cm,i)=>[ids[i],{rupa:'kabel',nilai:cm,panjang:cm/100,label:ukuran(cm),nama:'kabel '+ukuran(cm)}])),
    wadah:{dudukan:{nama:'dudukan antena',muat:MUAT},rak:{nama:'gulungan kabel',muat:potong.length}},
    letak:{rak:ids},
    baca(r){
      const cm=r.jumlah('dudukan')
      let mulai=0
      return {panjang:cm,celah,beda:cm-celah,tulis:ukuran(cm),ruas:r.isi('dudukan').map(id=>{const n=r.benda(id).nilai;mulai+=n;return {id,mulai:mulai-n,cm:n}})}
    },
    beres:r=>r.jumlah('dudukan')===celah,
    umpan(r,[e={}]){
      const cm=r.jumlah('dudukan')
      if(cm===celah)return {nada:'pas',kata:`${ukuran(cm)}, tepat ${cm} cm. Kabelnya terpasang kencang!`}
      if(cm>celah)return {nada:'lebih',kata:'Kabelnya kepanjangan dan melorot ke bawah.'}
      return e.ke==='dudukan'?{nada:'maju',kata:'Sambungannya mengunci. Ujungnya belum sampai ke dudukan kanan.'}:{nada:'kurang',kata:'Satu potong kabel kembali tergulung.'}
    },
    langkah,
    petunjuk(r){
      const beda=celah-r.jumlah('dudukan')
      return [
        ...(beda<0?['Bagian mana yang membuat kabelnya melorot?','Satu meter sama dengan seratus sentimeter. Lihat ujung penggarisnya.']
          :r.banyak('dudukan')?['Dari ujung kabel sampai dudukan kanan, masih berapa sentimeter?','Lihat penggaris di bawah kabel, lalu cari potongan yang cocok.']
          :['Jarak dua dudukan itu lebih dari satu meter atau kurang?','Satu meter sama dengan seratus sentimeter.']),
        'Lihat, potongan ini dipasang begini.'
      ]
    }
  })
}

// Timbangan loket membandingkan uang yang dibayar dengan harga soket ditambah kembalian.
const loket=({harga,kantong})=>{
  const laci=[2000,1000,1000,500,500,500,200,200,100,100],kertas=n=>n>=2000
  const uang=(n,milik)=>({rupa:kertas(n)?'uang':'koin',nilai:n,label:rupiah(n).slice(2),nama:(kertas(n)?'uang ':'koin ')+rupiah(n),milik,
    ...(kertas(n)?{warna:{2000:'putih',5000:'jingga',10000:'ungu'}[n]}:{besar:{1000:1,500:.95,200:.85,100:.75}[n],logam:n<500?'perak':undefined})})
  const kita=kantong.map((_,i)=>'kita'+(i+1)),toko=laci.map((_,i)=>'loket'+(i+1))
  const milik=(siapa,kata)=>b=>b.milik===siapa||kata
  const bayar=r=>r.jumlah('bayar'),kembali=r=>r.jumlah('kembali'),lebih=r=>bayar(r)-harga-kembali(r)
  const tukar=(r,n)=>gabungan(r,toko,n,r.isi('kembali'))
  function langkah(r){
    // Uang yang sudah ditaruh anak dipertahankan selama kembaliannya masih bisa disusun dari laci.
    const cukup=bayar(r)>=harga&&tukar(r,bayar(r)-harga)
    if(cukup)return tuju(r,cukup,'kembali','laci')
    const satu=kita.filter(id=>r.benda(id).nilai>=harga).sort((a,b)=>r.benda(a).nilai-r.benda(b).nilai)[0]
    return tuju(r,[satu],'bayar','kantong')
  }
  return wadah({
    benda:Object.fromEntries([...kantong.map((n,i)=>[kita[i],uang(n,'kita')]),...laci.map((n,i)=>[toko[i],uang(n,'loket')])]),
    wadah:{
      bayar:{nama:'piring bayar',muat:kantong.length,terima:milik('kita','Uang loket tidak dipakai untuk membayar.')},
      kembali:{nama:'piring kembalian',muat:laci.length,terima:milik('loket','Itu uang kita. Tempatnya di piring bayar.')},
      kantong:{nama:'kantong kita',muat:kantong.length,terima:milik('kita','Uang loket belum menjadi milik kita.')},
      laci:{nama:'laci loket',muat:laci.length,terima:milik('loket','Uang kita tidak disimpan di laci itu.')}
    },
    letak:{kantong:kita,laci:toko},
    baca:r=>({harga,bayar:bayar(r),kembali:kembali(r),kanan:harga+kembali(r),miring:Math.sign(lebih(r)),beda:lebih(r),
      tulis:{harga:rupiah(harga),bayar:rupiah(bayar(r)),kembali:rupiah(kembali(r))}}),
    beres:r=>!lebih(r),
    umpan(r){
      const n=lebih(r)
      if(!n)return {nada:'pas',kata:`Timbangannya rata! Kembaliannya ${rupiah(kembali(r))}.`}
      if(n>0)return {nada:'maju',kata:'Piring bayar lebih berat. Masih ada uang kita di sana.'}
      return bayar(r)<harga?{nada:'kurang',kata:'Piring soketnya masih lebih berat.'}:{nada:'lebih',kata:'Piring kembaliannya lebih berat. Ada uang loket yang ikut terbawa.'}
    },
    langkah,
    petunjuk(r){
      const n=lebih(r)
      return [
        ...(bayar(r)<harga?['Uang kertas mana yang cukup untuk harga soket?','Bandingkan tulisan di uang dengan tulisan di soket.']
          :n<0?['Uang siapa yang membuat piring kanan lebih berat?','Lihat piring kembalian. Ada yang perlu pulang ke laci.']
          :['Uangnya lebih dari harga soket. Berapa lebihnya?','Mulai dari harga soket. Tambah koin sampai sama dengan yang dibayar.']),
        'Lihat, uangnya ditaruh begini.'
      ]
    }
  })
}

// Jam di sini jam simulasi. Kereta berangkat pada jam di papan dan lama jalannya tertulis di tiap ruas rel.
const jam=({berangkat,ruas})=>{
  const lama=ruas.reduce((x,y)=>x+y,0),tiba=berangkat+lama,jalan=r=>!!r.alat('kereta'),beda=r=>r.alat('mercu')-tiba
  return wadah({
    alat:{
      mercu:{rupa:'jam',nama:'jam mercusuar',min:berangkat-20,max:berangkat+80,langkah:5,awal:berangkat,
        kunci:r=>jalan(r)?'Keretanya sedang di jalan. Kembalikan dulu tuasnya.':''},
      kereta:{rupa:'tuas',nama:'tuas kereta',min:0,max:1}
    },
    baca:r=>({berangkat,ruas,lama,tiba,mercu:r.alat('mercu'),beda:beda(r),kereta:jalan(r),sambut:jalan(r)&&!beda(r),
      jarum:{panjang:r.alat('mercu')%60*6,pendek:r.alat('mercu')%720/2},tulis:{berangkat:pukul(berangkat),mercu:pukul(r.alat('mercu')),tiba:pukul(tiba)}}),
    beres:r=>jalan(r)&&!beda(r),
    umpan(r,[e={}]){
      if(!jalan(r))return e.alat==='kereta'?{nada:'maju',kata:'Keretanya mundur ke stasiun. Jamnya bisa diputar lagi.'}
        :{nada:'maju',kata:`Lampu mercusuar akan menyala pukul ${pukul(r.alat('mercu'))}.`}
      const n=beda(r)
      if(!n)return {nada:'pas',kata:`Kereta tiba pukul ${pukul(tiba)}, tepat saat lampunya menyala!`}
      return n<0?{nada:'kurang',kata:'Lampunya sudah padam lagi sebelum kereta datang.'}:{nada:'lebih',kata:'Keretanya sampai duluan dan menunggu dalam gelap.'}
    },
    langkah:r=>!beda(r)?{jenis:'putar',alat:'kereta',nilai:1}:jalan(r)?{jenis:'putar',alat:'kereta',nilai:0}:{jenis:'putar',alat:'mercu',nilai:tiba},
    petunjuk:r=>!beda(r)?['Jamnya sudah cocok. Siapa yang ditunggu lampu itu?','Lihat tuas di samping kereta.','Lihat, tuasnya ditarik begini.']
      :jalan(r)?['Siapa yang datang lebih dulu, cahaya atau kereta?','Lihat jam di papan, lalu menit di tiap ruas rel.','Lihat, tuasnya dikembalikan dulu.']
      :['Berapa menit keretanya di jalan?','Mulai dari jam berangkat. Maju satu ruas, lalu ruas berikutnya.','Lihat, jarumnya diputar begini.']
  })
}

const daftar=[
  {celah:150,potong:[100,50,80,70,25,120],harga:3500,kantong:[2000,5000],berangkat:8*60+35,ruas:[10,10,10,10]},
  {celah:235,potong:[200,35,100,135,90,45],harga:3800,kantong:[2000,5000],berangkat:9*60+50,ruas:[10,10,5]},
  {celah:180,potong:[100,80,120,60,90,90],harga:6500,kantong:[5000,10000],berangkat:13*60+40,ruas:[10,10,10,5]}
]

export default {
  id:'E18',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'stasiun',kata:[
      {oleh:'tera',rasa:'semangat',kata:'Hari ini gerbong antena berangkat ke mercusuar ketiga. Tinggal tiga urusan lagi.'},
      {oleh:'lipat',rasa:'tenang',kata:'Kabelnya belum tersambung, soketnya belum dibeli, jam mercusuarnya belum cocok.'},
      {oleh:'kila',rasa:'semangat',kata:'Satu-satu saja, ya. Bismillah.'}
    ]},
    {jenis:'jelajah',ke:'gerbong',kata:'Mulai dari kabel di gerbong antena.'},
    {jenis:'coba',id:'kabel',tempat:'gerbong',tugas:'Sambung kabel sampai pas di antara dua dudukan.',
      buka:[
        {oleh:'guru',kata:'Satu meter sama dengan seratus sentimeter. Penggarisnya memakai sentimeter.'},
        {oleh:'lipat',rasa:'tenang',kata:'Kabel pendek tidak sampai. Kabel kepanjangan malah melorot.'}
      ],
      soal:bervarian(daftar,kabel),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Antenanya tegak! Lampu gerbang yang pertama menyala.'}
      ]},
    {jenis:'jelajah',ke:'loket',kata:'Sekarang kita beli soket di loket.'},
    {jenis:'coba',id:'loket',tempat:'loket',tugas:'Bayar soketnya dan ambil kembalian yang tepat.',
      buka:[
        {oleh:'guru',kata:'Uang kita di piring kiri. Soket dan kembaliannya di piring kanan.'},
        {oleh:'lipat',rasa:'tenang',kata:'Timbangan ini jujur. Ia baru rata kalau tidak ada yang dirugikan.'}
      ],
      soal:bervarian(daftar,loket),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Loket tidak rugi, kita juga tidak. Lampu gerbang kedua menyala.'}
      ]},
    {jenis:'jelajah',ke:'stasiun',kata:'Tinggal satu lagi. Kembali ke jam stasiun.'},
    {jenis:'coba',id:'jam',tempat:'stasiun',tugas:'Putar jam mercusuar supaya lampunya menyambut kereta.',
      buka:[
        {oleh:'tera',rasa:'tenang',kata:'Jam berangkatnya ada di papan. Lama jalannya tertulis di tiap ruas rel.'},
        {oleh:'lipat',rasa:'cemas',kata:'Lampunya menyala sebentar saja. Jangan sampai kereta tiba dalam gelap.'},
        {oleh:'kila',rasa:'semangat',kata:'Sebelum menarik tuas kereta, jangan lupa doa safar, ya.'}
      ],
      soal:bervarian(daftar,jam),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Cahaya dan kereta bertemu tepat waktu! Gerbang ketiga terbuka.'}
      ]},
    {jenis:'tanda',tempat:'menara'},
    {jenis:'cerita',id:'tutup',tempat:'menara',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, cahaya ketiga menyala! Aku cuma mengantar, cahayanya titipan Allah.'},
      {oleh:'lipat',rasa:'heran',kata:'Di peti menara ini ada lensa pecah dan gambar sebuah bengkel.'},
      {oleh:'tera',rasa:'heran',kata:'Bengkel Prisma! Cap kuningannya sama dengan dudukan kecil di haluan Lipat.'},
      {oleh:'kila',rasa:'semangat',kata:'Insya Allah kita ke sana, bersama-sama.'}
    ]}
  ]
}
