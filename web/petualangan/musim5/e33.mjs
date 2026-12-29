// E33 · Bilah yang terpotong. Mencari alur yang cocok untuk dua pecahan, lalu menutup celah dengan pecahan
// yang berbeda-beda. Semua sudut dihitung sebagai bilangan bulat: sekian dari `utuh` bagian satu lingkaran.
import {wadah,bervarian} from '../logika.mjs'

const jumlah=d=>d.reduce((a,b)=>a+b,0)
const tulis=([p,q])=>p+'/'+q
/** Ukuran n dari `utuh`, dan banyak bagiannya pada garis sekarang (null kalau ujungnya di antara dua garis). */
const ukur=(n,utuh,garis)=>({p:n,q:utuh,bagian:n*garis%utuh?null:n*garis/utuh})
const rodaGaris=pilihan=>({rupa:'roda',nama:'roda garis pembagi',min:0,max:pilihan.length-1,pilihan})

// Bilah pertama dibuka ke kanan garis nol, bilah kedua ke kiri. Yang tidak terpotong adalah sisanya.
const potong=({utuh,cetak,pilihan})=>{
  const besar=cetak.map(([p,q])=>utuh*p/q),pisau=['pisau1','pisau2']
  const alur=r=>pilihan[r.alat('garis')]
  const hitung=r=>{
    const garis=alur(r),n=pisau.map(r.alat),bilah=n.map(x=>ukur(x,utuh,garis))
    return {garis,cetakan:besar.map(x=>ukur(x,utuh,garis)),bilah,pakai:ukur(n[0]+n[1],utuh,garis),sisa:ukur(utuh-n[0]-n[1],utuh,garis),
      pas:n.map((x,i)=>x===besar[i]),dialur:bilah.map(b=>b.bagian!==null)}
  }
  const cocok=garis=>besar.every(x=>x*garis%utuh===0)
  const dasar=wadah({
    alat:{
      garis:rodaGaris(pilihan),
      ...Object.fromEntries(pisau.map((id,i)=>[id,{rupa:'geser',nama:`pisau bilah ${tulis(cetak[i])}`,min:0,max:utuh,mentok:'Pisaunya sudah di ujung.'}]))
    },
    baca:hitung,
    beres(r){const {pas,dialur}=hitung(r);return [...pas,...dialur].every(Boolean)},
    umpan(r,[k]){
      const {garis,bilah,pakai,sisa,pas,dialur}=hitung(r),i=pisau.indexOf(k?.alat)
      if([...pas,...dialur].every(Boolean))
        return {nada:'pas',kata:`Semua ujung tepat di alur. Terpakai ${pakai.bagian}/${garis}, sisanya ${sisa.bagian}/${garis}.`}
      if(i<0){
        const lepas=dialur.indexOf(false)
        return lepas<0?{nada:'maju',kata:`Sekarang ada ${garis} bagian yang sama besar. ${pakai.p?'Bilahnya':'Cetakannya'} tetap sebesar tadi.`}
          :{nada:'kurang',kata:`Sekarang ada ${garis} bagian. Ujung bilah ${tulis(cetak[lepas])} jatuh di antara dua alur.`}
      }
      const nama='Bilah '+tulis(cetak[i])
      if(pas[i])return {nada:'maju',kata:nama+' pas dengan cetakannya.'}
      return bilah[i].p<besar[i]?{nada:'kurang',kata:nama+' masih lebih sempit dari cetakannya.'}
        :{nada:'lebih',kata:nama+' menjorok keluar dari cetakannya.'}
    },
    langkah(r){
      const n=pisau.map(r.alat)
      if(!cocok(alur(r)))return {jenis:'putar',alat:'garis',nilai:pilihan.findIndex(cocok)}
      const i=n.findIndex((x,i)=>x>besar[i]),j=i<0?n.findIndex((x,i)=>x<besar[i]):i
      return {jenis:'putar',alat:pisau[j],nilai:besar[j]}
    },
    petunjuk(r){
      return cocok(alur(r))
        ?['Bilah mana yang belum sebesar cetakannya?','Hitung alurnya mulai dari garis nol sampai tepi cetakan.','Lihat pisaunya bergerak.']
        :['Apakah alur ini cocok untuk kedua cetakan?','Lihat tepi tiap cetakan. Ada yang jatuh di antara dua alur.','Lihat, alurnya kita ganti.']
    }
  })
  return {
    ...dasar,
    aksi(s,a){
      const lain=s.a[pisau[1-pisau.indexOf(a?.alat)]]
      if(a?.jenis!=='putar'||lain===undefined||!Number.isFinite(a.nilai))return dasar.aksi(s,a)
      // Pisau hanya berhenti di alur. Dorongan sekecil apa pun membawanya ke alur berikutnya.
      const ruas=utuh/pilihan[s.a.garis],kini=s.a[a.alat],naik=a.nilai>kini
      const jauh=naik?Math.max(Math.floor(a.nilai/ruas),Math.floor(kini/ruas)+1):Math.min(Math.ceil(a.nilai/ruas),Math.ceil(kini/ruas)-1)
      const nilai=ruas*Math.max(0,Math.min(jauh,Math.floor((utuh-lain)/ruas)))
      if(a.nilai===kini||nilai===kini||nilai>kini!==naik)
        return {tolak:a.nilai===kini?'':naik?'Di sana sudah ada bilah yang lain.':'Pisaunya sudah di garis nol.'}
      return dasar.aksi(s,{...a,nilai})
    }
  }
}

const celah=({utuh,celah:[p,q],bilah,pilihan})=>{
  const buka=utuh*p/q,ids=bilah.map((_,i)=>'bilah'+(i+1)),besar=bilah.map(([p,q])=>utuh*p/q)
  // Juring: panjang busurnya `panjang` dari `besar` bagian satu lingkaran.
  const benda=Object.fromEntries(ids.map((id,i)=>[id,{rupa:'juring',nilai:besar[i],panjang:besar[i],besar:utuh,label:tulis(bilah[i]),nama:'bilah '+tulis(bilah[i])}]))
  const hitung=r=>{
    const garis=pilihan[r.alat('garis')],isi=r.jumlah('celah')
    let mulai=0
    return {garis,buka:ukur(buka,utuh,garis),isi:ukur(isi,utuh,garis),
      kurang:ukur(Math.max(0,buka-isi),utuh,garis),lebih:ukur(Math.max(0,isi-buka),utuh,garis),
      ukuran:Object.fromEntries(ids.map((id,i)=>[id,ukur(besar[i],utuh,garis)])),
      susun:r.isi('celah').map(id=>{const b={id,mulai:{p:mulai,q:utuh}};mulai+=benda[id].nilai;return b})}
  }
  const cara=Array.from({length:2**ids.length},(_,m)=>ids.filter((_,i)=>m>>i&1)).filter(c=>jumlah(c.map(id=>benda[id].nilai))===buka)
  return wadah({
    benda,
    wadah:{
      rak:{nama:'rak bilah kecil',muat:ids.length},
      celah:{nama:'celah roda',muat:ids.length,terima:(b,r)=>r.jumlah('celah')<buka||'Celahnya sudah tertutup. Bilah ini tidak punya tempat.'}
    },
    letak:{rak:ids},
    alat:{garis:rodaGaris(pilihan)},
    baca:hitung,
    beres:r=>r.jumlah('celah')===buka,
    umpan(r,[k]){
      const {garis,isi,lebih}=hitung(r)
      if(isi.p===buka)return {nada:'pas',kata:'Celahnya tertutup rapat. Rodanya mulai berputar!'}
      if(k?.alat==='garis')return {nada:'maju',kata:`Garisnya sekarang ${garis} bagian. Besar bilahnya tidak berubah.`}
      if(lebih.p)return {nada:'lebih',kata:'Bilah terakhir menjorok keluar celah dan menahan roda.'}
      return {nada:isi.p?'maju':'kurang',kata:isi.p?'Celahnya menyempit. Air masih lolos di ujungnya.':'Airnya lolos lewat celah.'}
    },
    langkah(r){
      const isi=r.isi('celah'),beda=c=>isi.filter(id=>!c.includes(id)).length+c.filter(id=>!isi.includes(id)).length
      const pilih=cara.reduce((a,c)=>beda(c)<beda(a)?c:a),buang=isi.find(id=>!pilih.includes(id))
      return buang?{jenis:'pindah',benda:buang,ke:'rak'}:{jenis:'pindah',benda:pilih.find(id=>!isi.includes(id)),ke:'celah'}
    },
    petunjuk(r){
      return hitung(r).lebih.p
        ?['Selebar apa bagian yang menjorok?','Bandingkan bagian itu dengan tiap bilah di celah.','Lihat, bilah ini kita angkat.']
        :['Seberapa lebar celah yang masih terbuka?','Putar roda garis, lalu hitung celah dan bilahnya dengan bagian yang sama besar.','Lihat, seperti ini.']
    }
  })
}

export default {
  id:'E33',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'kincir',kata:[
      {oleh:'kila',rasa:'heran',kata:'Airnya kuat, tetapi lewat begitu saja. Tiga bilah rodanya hilang.'},
      {oleh:'tera',kata:'Kita punya satu lingkaran tembaga. Tidak ada cadangannya.'},
      {oleh:'lipat',rasa:'tenang',kata:'Kalau hanya satu, jangan terburu-buru memotong. Ukur dulu.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah. Kita bawa ke meja potong!'}
    ]},
    {jenis:'jelajah',ke:'pemotong',kata:'Gelindingkan lingkaran tembaga ke meja potong.'},
    {jenis:'coba',id:'potong',tempat:'pemotong',tugas:'Potong dua bilah sebesar cetakannya, tepat di alur.',
      buka:[
        {oleh:'tera',kata:'Pisau hanya bisa berjalan di alur. Aku belum tahu alur mana yang cocok untuk keduanya.'},
        {oleh:'guru',kata:'Roda garis mengganti banyaknya alur. Tembaganya tetap sebesar tadi.'}
      ],
      soal:bervarian([
        {utuh:24,cetak:[[1,3],[1,4]],pilihan:[6,8,12,24]},
        {utuh:40,cetak:[[2,5],[1,4]],pilihan:[8,10,20,40]},
        {utuh:48,cetak:[[3,8],[1,6]],pilihan:[8,12,24,48]}
      ],potong),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Sekarang kedua bilah dihitung dengan bagian yang sama besar.'},
        {oleh:'lipat',rasa:'tenang',kata:'Sisanya jangan dibuang. Itu persis untuk bilah ketiga.'}
      ]},
    {jenis:'jelajah',ke:'kincir',kata:'Bawa ketiga bilahnya ke kincir.'},
    {jenis:'coba',id:'celah',tempat:'kincir',tugas:'Tutup celah di sisi belakang roda.',
      buka:[
        {oleh:'kila',rasa:'heran',kata:'Sisi belakangnya juga bolong, selebar sisa tadi. Padahal lingkarannya sudah habis.'},
        {oleh:'lipat',rasa:'semangat',kata:'Aku menyimpan bilah-bilah kecil. Ukurannya macam-macam. Cobalah.'}
      ],
      soal:bervarian([
        {utuh:24,celah:[5,12],bilah:[[1,8],[1,6],[1,3],[1,12],[1,4],[1,6]],pilihan:[6,12,24]},
        {utuh:40,celah:[7,20],bilah:[[1,10],[1,8],[1,4],[3,20],[1,20],[1,5]],pilihan:[10,20,40]},
        {utuh:48,celah:[11,24],bilah:[[1,6],[1,24],[1,3],[1,8],[1,12],[1,4]],pilihan:[12,24,48]}
      ],celah),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Rapat! Bilah yang berbeda ternyata bisa saling melengkapi.'},
        {oleh:'tera',kata:'Asal dihitung dengan bagian yang sama besar.'}
      ]},
    {jenis:'tanda',tempat:'kincir'},
    {jenis:'cerita',id:'tutup',tempat:'kincir',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, kincirnya berputar lagi!'},
      {oleh:'tera',rasa:'cemas',kata:'Ssst, dengar. Ada bunyi berdecit dari ruang mesin.'},
      {oleh:'lipat',kata:'Itu bunyi gesekan. Porosnya minta pelumas.'}
    ]}
  ]
}
