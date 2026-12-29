// E22 · Toko di antara dua matahari. Belanja, kembalian, dan lama waktu.
import {wadah,bervarian} from '../logika.mjs'

const rupiah=n=>'Rp'+String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const pukul=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join('.')
const jumlah=d=>d.reduce((a,b)=>a+b,0)

const warnaUang={1000:'hijau',2000:'biru',5000:'jingga',10000:'ungu'}
const uang=n=>({nilai:n,label:rupiah(n),...n<1000?{rupa:'koin',nama:'koin '+rupiah(n),besar:n<500?.85:1}:{rupa:'uang',nama:'uang '+rupiah(n),warna:warnaUang[n]}})
const perlu={bantalan:2,kain:1,sikat:0},stok={bantalan:3,kain:2,sikat:1}

// Kios kejujuran: anak menaruh uang di kotak dan mengambil kembaliannya sendiri.
// Kios tidak rugi dan pembeli tidak rugi kalau uang yang dibayar = harga belanja + kembalian.
const belanja=({harga,dompet,kotak})=>{
  const jenis=Object.keys(perlu)
  const barang=Object.fromEntries(jenis.flatMap(j=>Array.from({length:stok[j]},(_,i)=>[j+(i+1),{rupa:j,nama:j+' pemoles',nilai:harga[j],label:rupiah(harga[j])}])))
  const milik=(awalan,d)=>Object.fromEntries(d.map((n,i)=>[awalan+(i+1),uang(n)])),punyaku=milik('uangku',dompet),punyaKios=milik('uangkios',kotak)
  const semua={...punyaku,...punyaKios},ids=Object.keys(semua),nilai=id=>semua[id].nilai
  const di=(r,w,punya)=>jumlah(r.isi(w).filter(id=>id in punya).map(nilai))
  const banyak=(r,j)=>r.isi('keranjang').filter(id=>r.benda(id).rupa===j).length
  const lengkap=r=>jenis.every(j=>banyak(r,j)===perlu[j])
  const neraca=r=>{
    const belanja=r.jumlah('keranjang'),bayar=di(r,'kotak',punyaku),kembali=di(r,'dompet',punyaKios)
    return {belanja,bayar,kembali,selisih:bayar-belanja-kembali}
  }
  // Semua isi dompet yang jujur di akhir, dihitung sekali saat bantuan pertama kali diperlukan.
  const sisa=jumlah(dompet)-jumlah(jenis.map(j=>perlu[j]*harga[j]))
  let simpan
  const akhir=()=>simpan??=Array.from({length:2**ids.length},(_,m)=>ids.filter((_,i)=>m>>i&1)).filter(d=>jumlah(d.map(nilai))===sisa)
  // Uang kecil sendiri baru ikut dibayarkan kalau kembaliannya jadi jauh lebih ringkas.
  const berat=id=>id in punyaku&&id!=='uangku1'?2.5:1
  const langkah=r=>{
    const salah=jenis.find(j=>banyak(r,j)!==perlu[j])
    if(salah){
      const [dari,ke]=banyak(r,salah)>perlu[salah]?['keranjang','etalase']:['etalase','keranjang']
      return {jenis:'pindah',benda:r.isi(dari).filter(id=>r.benda(id).rupa===salah).at(-1),ke}
    }
    const pindah=akhir().map(d=>ids.filter(id=>d.includes(id)!==(r.di(id)==='dompet'))).map(d=>[jumlah(d.map(berat)),d]).sort((a,b)=>a[0]-b[0])[0]?.[1]
    if(!pindah?.length)return null
    const benda=pindah.find(id=>r.di(id)==='dompet')||pindah.sort((a,b)=>nilai(b)-nilai(a))[0]
    return {jenis:'pindah',benda,ke:r.di(benda)==='dompet'?'kotak':'dompet'}
  }
  const hanya=(punya,kata)=>(b,r,id)=>id in punya||kata
  return wadah({
    benda:{...barang,...semua},
    wadah:{
      etalase:{nama:'rak kios',terima:hanya(barang,'Rak ini untuk barang, bukan untuk uang.')},
      keranjang:{nama:'keranjang belanja',terima:hanya(barang,'Uang tidak ditaruh di keranjang belanja.')},
      dompet:{nama:'dompet',terima:hanya(semua,'Barang ini tidak muat di dompet.')},
      kotak:{nama:'kotak uang',terima:hanya(semua,'Kotak ini hanya untuk uang.')}
    },
    letak:{etalase:Object.keys(barang),dompet:Object.keys(punyaku),kotak:Object.keys(punyaKios)},
    baca:r=>({...neraca(r),perlu,keranjang:Object.fromEntries(jenis.map(j=>[j,banyak(r,j)])),lengkap:lengkap(r)}),
    beres:r=>lengkap(r)&&!neraca(r).selisih,
    umpan(r,k){
      const {selisih,kembali}=neraca(r),p=k.find(e=>e.jenis==='pindah')
      if(lengkap(r)&&!selisih)return {nada:'pas',kata:'Kedua tabung sama tinggi. Uangnya pas!'}
      if(p&&p.benda in barang){
        if(jenis.some(j=>banyak(r,j)>perlu[j]))return {nada:'lebih',kata:'Isi keranjang lebih banyak daripada gambar di papan alat.'}
        if(lengkap(r))return {nada:'maju',kata:'Isi keranjang sudah sama dengan gambar di papan alat.'}
        return {nada:'maju',kata:p.ke==='keranjang'?'Tabung belanja naik setinggi harga barangnya.':'Barangnya kembali ke rak. Tabung belanja turun.'}
      }
      if(!selisih)return {nada:'kurang',kata:'Kedua tabung sama tinggi, tetapi isi keranjang belum seperti gambar.'}
      if(selisih<0&&kembali)return {nada:'lebih',kata:'Tabung belanja jadi lebih tinggi. Kotak uangnya kekurangan.'}
      if(!lengkap(r)&&p)return {nada:'maju',kata:p.ke==='kotak'?'Uangnya masuk ke kotak. Tabung uang naik.':'Uangnya masuk ke dompet.'}
      return selisih>0?{nada:'maju',kata:'Tabung uang lebih tinggi. Masih ada kembalian di dalam kotak.'}
        :{nada:'kurang',kata:'Tabung uang masih lebih rendah daripada tabung belanja.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r),{selisih}=neraca(r)
      if(!lengkap(r))return ['Apa saja yang tergambar di papan alat?','Cocokkan isi keranjang dengan gambarnya satu per satu.','Lihat, barangnya dipindahkan begini.']
      return [selisih>0?'Berapa lagi supaya kedua tabung sama tinggi?':'Tabung mana yang sekarang lebih tinggi?',
        selisih>0?'Mulai dari harga belanja, lalu naik sampai uang yang dibayar.':'Uang di kotak harus cukup untuk belanjaan dan kembalian.',
        a?.ke==='kotak'?'Lihat, uangnya masuk ke kotak.':'Lihat, kembaliannya diambil begini.']
    }
  })
}

// Alarm disetel dulu, baru mesinnya bekerja. Waktu berjalan sendiri, jarum hanya menunjukkannya.
const poles=({mulai,sesi})=>{
  const lengkap=r=>r.banyak('poros')===2&&r.banyak('gantungan')===1
  const langkah=r=>{
    const id=r.isi('keranjang')[0],selesai=mulai+sesi
    if(id)return {jenis:'pindah',benda:id,ke:r.benda(id).rupa==='kain'?'gantungan':'poros'}
    return r.alat('alarm')===selesai?{jenis:'tekan',alat:'nyala'}:{jenis:'putar',alat:'alarm',nilai:selesai}
  }
  const hanya=(rupa,kata)=>b=>b.rupa===rupa||kata
  return wadah({
    benda:Object.fromEntries(['bantalan1','bantalan2','kain'].map(id=>[id,{rupa:id.replace(/\d/,''),nama:id.replace(/\d/,'')+' pemoles'}])),
    wadah:{
      keranjang:{nama:'keranjang belanja'},
      poros:{nama:'poros mesin',muat:2,terima:hanya('bantalan','Kainnya terlepas dari poros. Poros ini untuk bantalan.')},
      gantungan:{nama:'gantungan kain',muat:1,terima:hanya('kain','Bantalan ini tidak bisa digantung.')}
    },
    letak:{keranjang:['bantalan1','bantalan2','kain']},
    alat:{alarm:{nama:'jarum alarm',rupa:'jam',min:mulai,max:mulai+120,langkah:5,mentok:'Jarum alarmnya tidak bisa diputar lebih jauh.'}},
    // `hasil` menyimpan lama kerja terakhir, supaya keadaan kacanya tetap terlihat selagi alarm disetel lagi.
    tekan:{nyala:{nama:'tombol mesin',rupa:'tombol',jalan(r,s){
      const menit=s.a.alarm-mulai
      s.a.hasil=lengkap(r)?menit:0
      return [{jenis:'memoles',dari:mulai,ke:s.a.alarm,lengkap:lengkap(r)}]
    }}},
    baca(r){
      const hasil=r.alat('hasil')||0,sekarang=mulai+hasil
      return {alarm:r.alat('alarm'),menit:r.alat('alarm')-mulai,lengkap:lengkap(r),hasil,sekarang,bening:{p:Math.min(hasil,sesi),q:sesi},
        panas:Math.max(0,hasil-sesi),matahari:{p:sekarang-360,q:720}}
    },
    beres:r=>r.alat('hasil')===sesi,
    umpan(r,k){
      const jalan=k.find(e=>e.jenis==='memoles'),p=k.find(e=>e.jenis==='pindah'),menit=r.alat('alarm')-mulai
      if(p?.ke==='keranjang')return {nada:'kurang',kata:'Alatnya dilepas dan kembali ke keranjang.'}
      if(p)return {nada:'maju',kata:lengkap(r)?'Klik! Semua alat sudah terpasang di mesin.':p.ke==='poros'?'Klik! Bantalannya terpasang di poros.':'Kainnya tergantung rapi di dekat mesin.'}
      if(!jalan)return {nada:'maju',kata:`Alarm sekarang disetel pukul ${pukul(r.alat('alarm'))}.`}
      if(!jalan.lengkap)return {nada:'kurang',kata:'Mesinnya berputar di udara. Masih ada alat yang belum terpasang.'}
      if(menit===sesi)return {nada:'pas',kata:'Alarm berbunyi. Kacanya bening sampai ke tepi!'}
      if(!menit)return {nada:'kurang',kata:'Alarmnya langsung berbunyi. Mesinnya belum sempat memoles.'}
      return menit<sesi?{nada:'kurang',kata:'Alarm berbunyi, tetapi tepi kacanya masih buram.'}
        :{nada:'lebih',kata:'Kacanya terlalu lama digosok, jadi panas dan berembun.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r)
      if(a.jenis==='pindah')return ['Alat mana yang masih di keranjang?','Bantalan dipasang di poros, kain di gantungan.','Lihat, alatnya dipasang.']
      if(a.jenis==='tekan')return ['Apa lagi yang harus dilakukan supaya mesinnya bekerja?','Alat dan alarmnya sudah siap.','Lihat, tombolnya ditekan.']
      return ['Berapa menit lagi sampai jarum panjang tiba di angka 12?','Maju dulu sampai angka 12, lalu teruskan sisa menitnya.','Lihat, jarum alarmnya diputar begini.']
    }
  })
}

const angka=[
  {harga:{bantalan:2000,kain:1500,sikat:1000},dompet:[10000,500],kotak:[5000,2000,2000,1000,1000,500,500,500],mulai:860,sesi:55},
  {harga:{bantalan:1200,kain:900,sikat:700},dompet:[5000,200,100],kotak:[2000,1000,1000,500,500,200,200,100],mulai:585,sesi:50},
  {harga:{bantalan:2200,kain:1800,sikat:1300},dompet:[10000,200],kotak:[5000,2000,2000,1000,500,500,200,100],mulai:805,sesi:95}
]

export default {
  id:'E22',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'kios',kata:[
      {oleh:'kila',rasa:'heran',kata:'Lho, kenapa mataharinya ada dua?'},
      {oleh:'tera',rasa:'tenang',kata:'Yang di kaca besar itu pantulannya. Mataharinya tetap satu.'},
      {oleh:'lipat',rasa:'semangat',kata:'Bismillah. Ayo belanja sebelum jadwal pemolesan tiba!'}
    ]},
    {jenis:'coba',id:'belanja',tempat:'kios',tugas:'Beli alat yang tergambar di papan. Bayar, lalu ambil kembaliannya.',
      buka:[
        {oleh:'kila',rasa:'heran',kata:'Kios ini tidak ada yang jaga. Tidak ada yang melihat, dong?'},
        {oleh:'lipat',rasa:'tenang',kata:'Allah Maha Melihat. Dijaga atau tidak, kita tetap jujur.'},
        {oleh:'guru',kata:'Harga ada di tiap barang. Uangmu masuk ke kotak, kembaliannya kamu ambil sendiri.'}
      ],
      soal:bervarian(angka,belanja),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Uang di kotak bertambah tepat seharga belanjaan kita.'},
        {oleh:'lipat',rasa:'senang',kata:'Kiosnya tidak rugi, kita juga tidak rugi.'}
      ]},
    {jenis:'jelajah',ke:'pemoles',kata:'Bawa alatnya ke mesin pemoles.'},
    {jenis:'coba',id:'poles',tempat:'pemoles',tugas:'Pasang alatnya, setel alarm, lalu poles kaca lensa sampai bening.',
      buka:[
        {oleh:'guru',kata:'Lama memoles tertulis di mesin. Alarmnya harus berbunyi tepat saat selesai.'},
        {oleh:'tera',rasa:'tenang',kata:'Terlalu sebentar, kacanya buram. Terlalu lama, kacanya panas.'}
      ],
      soal:bervarian(angka,poles),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Bayangan kita ikut bergeser! Jadi, jam yang menggerakkan matahari?'},
        {oleh:'tera',rasa:'senang',kata:'Bukan. Allah yang mengatur matahari. Jam kita hanya mengikutinya.'}
      ]},
    {jenis:'tanda',tempat:'pemoles'},
    {jenis:'cerita',id:'tutup',tempat:'pemoles',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, kacanya bening sekali!'},
      {oleh:'lipat',rasa:'heran',kata:'Lihat kainnya. Bekas lipatannya membagi lingkaran jadi sama besar.'},
      {oleh:'tera',rasa:'semangat',kata:'Seperti potongan lensa kita. Ayo diuji di bangku cahaya!'}
    ]}
  ]
}
