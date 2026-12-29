// E39 · Dua warna di peta bintang. Rasio yang harus tepat di tiap koridor, lalu skala peta menjadi jarak di laut.
import {wadah,bervarian} from '../logika.mjs'

const fpb=(a,b)=>b?fpb(b,a%b):a
const koma=n=>String(n).replace('.',',')
const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const km=m=>koma(m/1000)+' km'

// Pelampung biru berjarak q meter dan emas berjarak p meter. Jadi kedua sisi koridor sama panjang hanya
// kalau birunya banding emasnya tepat p banding q, dan koridor yang rasionya meleset terlihat membelok.
const koridor=({rasio:[p,q],biru,emas})=>{
  const f=fpb(p,q),jarak={biru:q/f,emas:p/f},jalur=['utara','selatan']
  const benda=Object.fromEntries([['biru',biru],['emas',emas]].flatMap(([w,d])=>d.map((n,i)=>[w+(i+1),
    {rupa:'pelampung',nilai:n,sisi:w,warna:w==='biru'?'biru':'kuning',bentuk:w==='biru'?'bola':'kerucut',label:String(n),nama:`${n} pelampung ${w}`}])))
  const ids=Object.keys(benda),semua=ids.reduce((n,id)=>n+benda[id].nilai,0)
  const hitung=isi=>{
    const n=w=>isi.filter(id=>benda[id].sisi===w).reduce((n,id)=>n+benda[id].nilai,0),b=n('biru'),e=n('emas')
    return {biru:b,emas:e,panjangBiru:b*jarak.biru,panjangEmas:e*jarak.emas,beda:b*jarak.biru-e*jarak.emas,lurus:b>0&&b*jarak.biru===e*jarak.emas,kelompok:Math.min(Math.floor(b/jarak.emas),Math.floor(e/jarak.biru))}
  }
  const susunan=Array.from({length:2**ids.length},(_,m)=>Object.fromEntries(ids.map((id,i)=>[id,jalur[m>>i&1]])))
    .filter(t=>jalur.every(w=>hitung(ids.filter(id=>t[id]===w)).lurus))
  const baca=r=>Object.fromEntries(jalur.map(w=>[w,hitung(r.isi(w))]))
  const beres=r=>!r.banyak('geladak')&&jalur.every(w=>baca(r)[w].lurus)
  return wadah({
    benda,
    wadah:{geladak:{nama:'geladak Lipat',muat:ids.length},utara:{nama:'koridor utara'},selatan:{nama:'koridor selatan'}},
    letak:{geladak:ids},
    baca:r=>({...baca(r),jarak,sisa:r.jumlah('geladak'),susunanSah:susunan.length,papan:[`Biru banding emas ${p} banding ${q}`,`Pakai semua ${semua} pelampung`]}),
    beres,
    umpan(r,[k]){
      const sisi=baca(r),bengkok=jalur.filter(w=>!sisi[w].lurus)
      if(beres(r))return {nada:'pas',kata:'Kedua koridor lurus, dan semua pelampung terpasang!'}
      if(!r.banyak('geladak'))return {nada:'lebih',kata:`Semua pelampung terpakai, tetapi koridor ${bengkok.join(' dan ')} masih membelok.`}
      if(!bengkok.length)return {nada:'maju',kata:'Kedua koridor lurus, tetapi di geladak masih ada pelampung.'}
      const w=jalur.includes(k?.ke)?k.ke:k?.dari||bengkok[0],{biru:b,emas:e,beda,lurus}=sisi[w]
      if(!b&&!e)return {nada:'kurang',kata:`Koridor ${w} gelap lagi.`}
      return {nada:'maju',kata:lurus?`Kedua sisi koridor ${w} sama panjang. Jalurnya lurus.`:`Sisi ${beda>0?'biru':'emas'} di koridor ${w} lebih panjang. Jalurnya membelok.`}
    },
    langkah(r){
      const beda=susunan.map(t=>ids.filter(id=>r.di(id)!==t[id]).map(id=>({jenis:'pindah',benda:id,ke:t[id]}))).sort((x,y)=>x.length-y.length)[0]
      return beda[0]||null
    },
    petunjuk(r){
      const bengkok=jalur.find(w=>r.banyak(w)&&!baca(r)[w].lurus)
      return bengkok
        ?[`Sisi mana di koridor ${bengkok} yang lebih panjang?`,'Kedua sisi harus bertambah bersama menurut perbandingan di peta.','Lihat, seperti ini.']
        :[`Kalau birunya ${p/f}, berapa emas yang menemaninya?`,'Kelompok kecil itu bisa diulang beberapa kali di satu koridor.','Lihat, seperti ini.']
    }
  })
}

// Tiga lembar peta menggambar laut yang sama dengan skala berbeda. Jarak ruas tidak ikut berubah,
// jadi anak boleh memilih lembar yang paling mudah dibaca. Jarak dalam meter.
const kemudi=({skala,ruas})=>{
  const maks=5000,cm=(i,m)=>m*100/skala[i],nama=['pertama','kedua']
  const setel=r=>[r.alat('ruas1'),r.alat('ruas2')],uji=r=>r.alat('uji')||null
  const tiba=u=>!!u&&u.every((d,i)=>d===ruas[i])
  const ruasan=i=>({rupa:'geser',nama:`jarak ruas ${nama[i]}`,min:0,max:maks,langkah:500})
  return wadah({
    alat:{lembar:{rupa:'roda',nama:'roda lembar peta',min:0,max:skala.length-1,awal:1,pilihan:skala.map(n=>'1 banding '+ribu(n))},ruas1:ruasan(0),ruas2:ruasan(1)},
    tekan:{layar:{rupa:'tombol',nama:'kirim kapal bayangan',jalan(r,s){
      const d=setel(r)
      if(d.every(n=>!n))return 'Jaraknya masih nol. Kapal bayangan belum bisa berangkat.'
      if(uji(r)?.join()===d.join())return 'Kapal bayangan baru saja menempuh jarak itu.'
      s.a.uji=d
      return [{jenis:'layar',jarak:d}]
    }}},
    baca(r){
      const i=r.alat('lembar'),u=uji(r)
      return {skalaKini:skala[i],cm:ruas.map(m=>cm(i,m)),setel:setel(r),setelKm:setel(r).map(km),uji:u,ujiCm:u&&u.map(m=>cm(i,m)),kurang:u&&ruas.map((m,j)=>m-u[j]),tiba:tiba(u),maks,papan:['Skala 1 banding '+ribu(skala[i])]}
    },
    beres:r=>tiba(uji(r)),
    umpan(r,[k]){
      const u=uji(r),i=r.alat('lembar')
      if(k?.alat==='lembar')return {nada:'maju',kata:`Garis di peta menjadi ${ruas.map(m=>koma(cm(i,m))+' cm').join(' dan ')}. Suar di luar jendela tidak bergeser.`}
      if(k?.jenis==='putar')return {nada:'maju',kata:`Ruas ${nama[k.alat==='ruas1'?0:1]} disetel ${km(k.ke)}.`}
      if(tiba(u))return {nada:'pas',kata:'Kapal bayangan berhenti tepat di depan suar!'}
      const [a,b]=ruas.map((m,j)=>u[j]-m)
      if(a)return {nada:a>0?'lebih':'kurang',kata:`Kapal bayangan berbelok ${a>0?'sesudah':'sebelum'} tikungan, lalu masuk ke laut kosong.`}
      return {nada:b>0?'lebih':'kurang',kata:`Beloknya tepat, tetapi kapal bayangan berhenti ${b>0?'jauh melewati':'sebelum'} suar.`}
    },
    langkah(r){
      const i=setel(r).findIndex((d,j)=>d!==ruas[j])
      return i<0?{jenis:'tekan',alat:'layar'}:{jenis:'putar',alat:'ruas'+(i+1),nilai:ruas[i]}
    },
    petunjuk:r=>setel(r).every((d,i)=>d===ruas[i])
      ?['Bagaimana kita tahu jarak ini benar?','Kapal bayangan bisa mencobanya tanpa memakai daya.','Kita kirim kapal bayangan. Lihat, seperti ini.']
      :['Satu cm di lembar ini mewakili berapa meter di laut?','Hitung garis cm di tiap ruas. Ingat, 100 cm sama dengan 1 meter.','Kita atur satu ruas dulu. Lihat, seperti ini.']
  })
}

const angka=[
  {rasio:[2,3],biru:[1,3,2,4],emas:[3,6,6],skala:[100000,50000,25000],ruas:[2000,1000]},
  {rasio:[4,6],biru:[1,1,2,4],emas:[3,3,6],skala:[150000,75000,50000],ruas:[3000,1500]},
  {rasio:[3,4],biru:[1,2,3,6],emas:[4,4,8],skala:[100000,50000,40000],ruas:[3000,2000]}
]

export default {
  id:'E39',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'kemudi',kata:[
      {oleh:'tera',kata:'Garis lintasan ini bercabang menjadi dua koridor. Semua penandanya hanyut terbawa badai.'},
      {oleh:'kila',rasa:'cemas',kata:'Kapal pengangkut bisa lewat yang mana saja. Berarti keduanya harus terang.'},
      {oleh:'lipat',rasa:'tenang',kata:'Sebelum berangkat, kita baca doa naik kendaraan dulu, ya.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah. Insya Allah kita sampai, dan dia juga sampai.'}
    ]},
    {jenis:'jelajah',ke:'koridor',kata:'Ajak Kila ke tepi geladak. Dari sana kedua koridor terlihat.'},
    {jenis:'coba',id:'koridor',tempat:'koridor',tugas:'Pasang semua pelampung supaya kedua koridor lurus.',
      buka:[
        {oleh:'tera',kata:'Biru di kiri, emas di kanan. Perbandingannya tertulis di peta dan berlaku untuk tiap koridor.'},
        {oleh:'guru',kata:'Seret ikatan pelampung ke koridor. Kalau perbandingannya tepat, kedua sisinya sama panjang.'}
      ],
      soal:bervarian(angka,koridor),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Indah sekali. Seperti dua pagar cahaya di atas laut.'},
        {oleh:'tera',rasa:'tenang',kata:'Banyak pelampungnya boleh berbeda. Perbandingannya yang harus dijaga.'}
      ]},
    {jenis:'jelajah',ke:'kemudi',kata:'Koridornya menyala. Ajak Kila kembali ke meja kemudi.'},
    {jenis:'coba',id:'skala',tempat:'kemudi',tugas:'Ubah panjang rute di peta menjadi jarak di laut, lalu kirim kapal bayangan.',
      buka:[
        {oleh:'tera',rasa:'malu',kata:'Dulu aku menatap peta, bukan lautnya. Padahal peta ini jauh lebih kecil.'},
        {oleh:'guru',kata:'Baca panjang tiap ruas di peta. Atur jaraknya di kemudi, lalu kirim kapal bayangan.'},
        {oleh:'tera',kata:'Lembar petanya boleh diganti. Coba lihat apa yang ikut berubah.'}
      ],
      soal:bervarian(angka,kemudi),
      tutup:[
        {oleh:'tera',rasa:'heran',kata:'Petanya kubesarkan, garisnya memanjang. Tetapi lautnya tetap sejauh itu.'},
        {oleh:'lipat',rasa:'semangat',kata:'Sekarang giliran kapal yang sungguhan. Pegangan, ya!'}
      ]},
    {jenis:'tanda',tempat:'kemudi'},
    {jenis:'cerita',id:'tutup',tempat:'stasiun',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, kita sampai. Tetapi lihat, suar daruratnya padam.'},
      {oleh:'tera',rasa:'cemas',kata:'Suar itu juga menyalakan radionya. Selama padam, kapal pengangkut tidak bisa mendengar kita.'},
      {oleh:'lipat',rasa:'malu',kata:'Aku mau berbagi daya dengannya. Tetapi panelku cuma menulis persen. Persen dari berapa?'}
    ]}
  ]
}
