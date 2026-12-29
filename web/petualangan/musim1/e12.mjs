// E12 · Bazar di ujung jembatan. Mengukur dengan satuan yang sama, lalu berbelanja dengan koin Rp100.
import {wadah,bervarian} from '../logika.mjs'

const lawan={kiri:'kanan',kanan:'kiri'}

// Banyak balok hanya bisa dibandingkan kalau baloknya sama besar. 3 balok besar bisa lebih panjang daripada 4 balok kecil.
const ukur=({celah,besar})=>{
  const rantai=(nama,ukuran,warna)=>[1,2].map(i=>[nama+i,{rupa:'rantai',nilai:1,ukuran,warna,nama:`rantai balok ${nama}`}])
  const benda=Object.fromEntries([...rantai('kecil',1,'biru'),...rantai('besar',besar,'jingga'),['suar',{rupa:'suar',nilai:1,warna:'hijau',nama:'suar'}]])
  const sisi=['kiri','kanan'],lebar={kiri:celah[0],kanan:celah[1]},pendek=celah[0]<celah[1]?'kiri':'kanan'
  const di=w=>'celah-'+w,tepi=w=>'tepi-'+w
  const lihat=(r,w)=>{const [id]=r.isi(di(w)),ukuran=id?benda[id].ukuran:null;return {petak:lebar[w],benda:id||null,ukuran,banyak:id?lebar[w]/ukuran:0}}
  const suar=r=>sisi.find(w=>r.di('suar')===tepi(w))||null
  const sebanding=r=>{const [a,b]=sisi.map(w=>lihat(r,w).ukuran);return a&&b?a===b:null}
  const beres=r=>!!sebanding(r)&&suar(r)===pendek
  const masukCelah=b=>b.rupa==='rantai'||'Suarnya bisa jatuh ke celah. Pasang di tepinya.',masukTepi=b=>b.rupa==='suar'||'Rantai balok dibentangkan di atas celah.'
  return wadah({
    benda,
    wadah:{
      troli:{nama:'troli ukur',muat:5},
      ...Object.fromEntries(sisi.flatMap(w=>[[di(w),{nama:'celah '+w,muat:1,tukar:true,terima:masukCelah}],[tepi(w),{nama:'tepi '+w,muat:1,terima:masukTepi}]]))
    },
    letak:{troli:Object.keys(benda)},
    baca:r=>({kiri:lihat(r,'kiri'),kanan:lihat(r,'kanan'),sebanding:sebanding(r),suar:suar(r),menyala:beres(r)}),
    beres,
    umpan(r,kejadian){
      const ke=kejadian[0]?.ke,w=sisi.find(w=>ke===di(w)),sama=sebanding(r)
      if(beres(r))return {nada:'pas',kata:'Suarnya menyala! Celah ini memang lebih pendek.'}
      if(ke==='troli')return {nada:'kurang',kata:'Kembali ke troli. Ukurannya ikut tergulung.'}
      if(w){
        if(sama===false)return {nada:'kurang',kata:'Balok di kedua celah tidak sama besar. Jarum Tera bingung.'}
        const l=lihat(r,w)
        return {nada:'maju',kata:`Klik, klik! Celah ${w} sepanjang ${l.banyak} balok ${l.ukuran>1?'besar':'kecil'}.`}
      }
      if(sama===null)return {nada:'kurang',kata:'Suarnya masih redup. Kedua celah belum selesai diukur.'}
      return sama?{nada:'lebih',kata:'Suarnya masih redup. Celah di sini lebih panjang.'}
        :{nada:'kurang',kata:'Suarnya masih redup. Balok di kedua celah tidak sama besar.'}
    },
    langkah(r){
      const ukuran=lihat(r,'kiri').ukuran||lihat(r,'kanan').ukuran||1,kurang=sisi.find(w=>lihat(r,w).ukuran!==ukuran)
      if(kurang)return {jenis:'pindah',benda:Object.keys(benda).find(id=>benda[id].ukuran===ukuran&&r.di(id)!==di(lawan[kurang])),ke:di(kurang)}
      return suar(r)===pendek?null:{jenis:'pindah',benda:'suar',ke:tepi(pendek)}
    },
    petunjuk:r=>[
      ...(sebanding(r)===null?['Celah mana yang belum diukur?','Rantai balok bisa dibentangkan dari tepi ke tepi.']
        :sebanding(r)?['Celah mana yang memakai balok lebih sedikit?','Baloknya sudah sama besar. Bandingkan banyaknya.']
        :['Bolehkah 1 balok besar dihitung sama dengan 1 balok kecil?','Lihat besar balok di kedua celah.']),
      'Lihat, seperti ini.'
    ]
  })
}

// Pita yang belum lunas masih terikat di kios. Tuas mengirim cahaya sejauh sambungannya benar-benar jadi.
const belanja=({celah,pita,koin:k})=>{
  const lebar=Math.min(...celah)
  const barang=Object.fromEntries(pita.map(([n,harga],i)=>['pita'+(i+1),{rupa:'pita',nilai:n,panjang:n,harga,label:`${n} petak`,tanda:`Rp${harga}`,warna:'biru',nama:`pita ${n} petak, harga Rp${harga}`}]))
  const uang=Object.fromEntries(Array.from({length:k},(_,i)=>['koin'+(i+1),{rupa:'koin',nilai:100,label:'Rp100',nama:'koin Rp100'}]))
  const semua=Object.keys(barang),harga=ids=>ids.reduce((n,id)=>n+barang[id].harga,0)
  const pilihan=Array.from({length:1<<semua.length},(_,m)=>semua.filter((_,i)=>m>>i&1))
    .filter(ids=>ids.reduce((n,id)=>n+barang[id].nilai,0)===lebar&&harga(ids)<=k*100)
  const lihat=r=>{
    let isi=0
    const susun=r.isi('celah').map(id=>{const mulai=isi;isi+=barang[id].nilai;return {benda:id,mulai,panjang:barang[id].nilai}})
    const tagihan=harga(r.isi('celah')),bayar=r.jumlah('tabung')
    return {lebar,panjang:isi,kurang:Math.max(0,lebar-isi),lebih:Math.max(0,isi-lebar),susun,tagihan,bayar,lunas:tagihan>0&&bayar===tagihan,sisa:r.jumlah('kantong')}
  }
  const jadi=l=>l.panjang===lebar&&l.lunas
  return wadah({
    benda:{...barang,...uang},
    wadah:{
      kios:{nama:'kios pita',muat:semua.length,terima:b=>b.rupa==='pita'||'Koinnya masuk ke tabung koin, bukan ke rak pita.'},
      celah:{nama:'celah terakhir',muat:semua.length,terima:b=>b.rupa==='pita'||'Koinnya bisa jatuh ke celah.'},
      kantong:{nama:'kantong koin',muat:k,terima:b=>b.rupa==='koin'||'Pita tidak muat di kantong koin.'},
      tabung:{nama:'tabung koin',muat:k,terima:b=>b.rupa==='koin'||'Pita tidak muat di tabung koin.'}
    },
    letak:{kios:semua,kantong:Object.keys(uang)},
    tekan:{sambung:{rupa:'tuas',nama:'tuas cahaya',jalan(r,s){
      const l=lihat(r),menyala=jadi(l)
      if(menyala)s.a.menyala=1
      return [{jenis:'alir',menyala,sampai:l.lunas?Math.min(l.panjang,lebar):0,lebar}]
    }}},
    baca:r=>({...lihat(r),tertutup:jadi(lihat(r)),menyala:!!r.alat('menyala'),satuan:'petak'}),
    beres:r=>!!r.alat('menyala'),
    umpan(r,kejadian){
      const l=lihat(r),[{jenis,ke}={}]=kejadian
      if(r.alat('menyala'))return {nada:'pas',kata:'Cahayanya mengalir sampai ke menara!'}
      if(jenis==='tekan'){
        if(!l.panjang)return {nada:'kurang',kata:'Cahayanya berhenti di tepi. Belum ada pita di sana.'}
        if(l.bayar<l.tagihan)return {nada:'kurang',kata:'Pitanya masih terikat di kios. Koinnya belum cukup.'}
        if(l.bayar>l.tagihan)return {nada:'lebih',kata:'Tabungnya tidak bisa menutup. Koinnya kelebihan.'}
        return l.kurang?{nada:'kurang',kata:'Cahayanya berhenti di ujung pita. Celahnya masih terbuka.'}
          :{nada:'lebih',kata:'Pitanya kepanjangan. Cahayanya tersangkut di lipatannya.'}
      }
      if(ke==='kios')return {nada:'kurang',kata:'Pitanya kembali ke kios. Tagihannya ikut turun.'}
      if(ke==='kantong')return {nada:'kurang',kata:'Koinnya kembali ke kantong.'}
      if(ke==='celah')return l.lebih?{nada:'lebih',kata:`Pitanya lewat ${l.lebih} petak. Ujungnya menjuntai.`}
        :l.kurang?{nada:'maju',kata:`Pitanya terbentang ${l.panjang} petak. Seberangnya belum tersentuh.`}:{nada:'maju',kata:'Ujung pitanya menyentuh seberang.'}
      if(!l.tagihan)return {nada:'maju',kata:'Kring! Koinnya masuk. Belum ada pita yang dipilih.'}
      return l.bayar>l.tagihan?{nada:'lebih',kata:'Kring! Koinnya melewati garis harga.'}:{nada:'maju',kata:`Kring! Di tabung ada Rp${l.bayar}.`}
    },
    // Dekati belanja yang paling mirip dengan pilihan anak, jadi pita yang sudah benar tidak ditukar.
    langkah(r){
      const punya=r.isi('celah'),beda=ids=>ids.filter(id=>!punya.includes(id)).length+punya.filter(id=>!ids.includes(id)).length
      const [rencana]=[...pilihan].sort((a,b)=>beda(a)-beda(b)||a.length-b.length)
      const lepas=punya.findLast(id=>!rencana.includes(id)),tambah=rencana.find(id=>!punya.includes(id)),selisih=harga(rencana)-r.jumlah('tabung')
      if(lepas)return {jenis:'pindah',benda:lepas,ke:'kios'}
      if(tambah)return {jenis:'pindah',benda:tambah,ke:'celah'}
      if(selisih)return selisih>0?{jenis:'pindah',benda:r.isi('kantong')[0],ke:'tabung'}:{jenis:'pindah',benda:r.isi('tabung').at(-1),ke:'kantong'}
      return r.alat('menyala')?null:{jenis:'tekan',alat:'sambung'}
    },
    petunjuk(r){
      const l=lihat(r)
      return [
        ...(l.lebih?['Mengapa ujung pitanya menjuntai?','Bandingkan panjang pita dengan lebar celah, dalam petak.']
          :l.kurang?['Berapa petak lagi yang masih terbuka?','Panjang tiap pita tertulis dalam petak.']
          :!l.lunas?['Berapa harga semua pita di celah?','Satu koin bernilai Rp100. Lihat garis harga di tabung.']
          :['Pitanya sudah lunas dan menyentuh seberang. Lalu apa?','Lihat tuas cahaya di dekat celah.']),
        'Lihat, seperti ini.'
      ]
    }
  })
}

export const angka=[
  {celah:[6,4],besar:2,pita:[[2,200],[3,300],[2,200],[4,400],[2,200]],koin:6},
  {celah:[6,9],besar:3,pita:[[3,300],[2,200],[6,500],[2,200],[3,300],[2,200]],koin:7},
  {celah:[10,8],besar:2,pita:[[4,300],[5,400],[3,200],[2,200],[4,300],[3,200]],koin:8}
]

export default {
  id:'E12',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'celah',kata:[
      {oleh:'kila',rasa:'senang',kata:'Assalamu’alaikum, Bazar! Menaranya sudah kelihatan!'},
      {oleh:'tera',rasa:'cemas',kata:'Tinggal satu sambungan. Tapi celahnya ada dua.'},
      {oleh:'lipat',rasa:'tenang',kata:'Pilih yang lebih pendek supaya pitanya cukup.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah, kita ukur dulu.'}
    ]},
    {jenis:'coba',id:'ukur',tempat:'celah',tugas:'Ukur kedua celah, lalu pasang suar di celah yang lebih pendek.',
      buka:[
        {oleh:'tera',rasa:'malu',kata:'Dari jauh, aku sering salah kira. Kita ukur saja, ya.'},
        {oleh:'guru',kata:'Bentangkan rantai balok di celah. Ada balok kecil dan balok besar.'}
      ],
      soal:bervarian(angka,ukur),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Oh, baloknya harus sama besar! Baru bisa dibandingkan.'}]},
    {jenis:'jelajah',ke:'bazar',kata:'Ayo cari pita di kios bazar.'},
    {jenis:'coba',id:'belanja',tempat:'bazar',tugas:'Beli pita yang pas, bayar, lalu tarik tuas cahaya.',
      buka:[
        {oleh:'lipat',rasa:'tenang',kata:'Kantong koin ini pinjaman. Sisanya nanti kita kembalikan.'},
        {oleh:'guru',kata:'Bentangkan pita di celah. Panjang dan harganya tertulis di pita.'},
        {oleh:'guru',kata:'Bayar di tabung koin. Satu koin bernilai Rp100.'},
        {oleh:'kila',rasa:'semangat',kata:'Lalu cahayaku lewat di pita itu. Silakan, pakai saja!'}
      ],
      soal:bervarian(angka,belanja),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Cahayaku lewat! Naik, naik, sampai ke puncak menara!'},
        {oleh:'lipat',rasa:'senang',kata:'Ini sisa koinnya, kami kembalikan. Terima kasih, Bazar!'}
      ]},
    {jenis:'jelajah',ke:'menara',kata:'Jembatannya tersambung. Naiklah ke menara.'},
    {jenis:'tanda',tempat:'menara'},
    {jenis:'cerita',id:'tutup',tempat:'menara',kata:[
      {oleh:'guru',kata:'Cahaya kedua menyala. Seluruh bazar jadi terang.'},
      {oleh:'kila',rasa:'tenang',kata:'Alhamdulillah. Cahayaku titipan Allah. Titipan dipakai untuk menolong.'},
      {oleh:'tera',rasa:'heran',kata:'Ada roda gigi kecil bercap kereta! Kusimpan baik-baik, ya.'},
      {oleh:'lipat',rasa:'semangat',kata:'Berikutnya kita naik kereta kargo, insya Allah.'}
    ]}
  ]
}
