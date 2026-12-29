// E06 · Peti di Pulau Harta. Membuka dan mengemas kantong sepuluh sampai 40.
import {wadah,bervarian} from '../logika.mjs'
import {ucap} from '../../ucapan.mjs'

const Kata=n=>ucap(n)[0].toUpperCase()+ucap(n).slice(1)
const buat=(rupa,nilai,n,sifat)=>Object.fromEntries(Array.from({length:n},(_,i)=>[rupa+(i+1),{rupa,nilai,...sifat}]))
const kantong=n=>buat('kantong',10,n,{label:'10',nama:'kantong sepuluh'})
const keping=n=>buat('keping',1,n,{label:'1',nama:'keping emas'})
// Isi tiap kantong ditulis satu per satu, jadi keping yang keluar punya identitas tetap.
const isiKantong=n=>Object.fromEntries(Object.keys(kantong(n)).map((id,i)=>[id,Object.keys(keping(n*10)).slice(i*10,i*10+10)]))
const kemas=di=>[{dari:'keping',banyak:10,jadi:'kantong',nama:'kantong sepuluh',label:'10',di}]
const pilah=(r,w,rupa)=>r.isi(w).filter(id=>r.benda(id).rupa===rupa)

// Keranjang yang makin berat menarik peti makin tinggi. Untuk sampai tepat di papan, satu kantong harus dibuka.
const derek=({muatan:t})=>{
  const p=Math.floor(t/10)
  return wadah({
    benda:{...kantong(p+1),...keping(p*10+10)},
    wadah:{perahu:{nama:'perahu'},keranjang:{nama:'keranjang derek'}},
    letak:{perahu:Object.keys(kantong(p+1)),...isiKantong(p+1)},
    kemas:kemas(['perahu','keranjang']),
    baca:r=>({isi:r.jumlah('keranjang'),butuh:t,tinggi:r.jumlah('keranjang')/t,
      kantong:pilah(r,'keranjang','kantong').length,keping:pilah(r,'keranjang','keping').length}),
    beres:r=>r.jumlah('keranjang')===t,
    umpan(r,[k={}]){
      const isi=r.jumlah('keranjang'),berat=r.benda(k.benda)?.rupa==='kantong'
      if(isi===t)return {nada:'pas',kata:pilah(r,'keranjang','kantong').length===p
        ?`Petinya rata! ${Kata(p)} kantong dan ${ucap(t%10)} keping, ${ucap(t)}.`:`Petinya rata! Isinya ${ucap(t)} keping.`}
      if(k.jenis==='buka')return {nada:'maju',kata:'Sepuluh keping keluar. Petinya tidak bergerak.'}
      if(k.jenis==='kemas')return {nada:'maju',kata:'Sepuluh keping masuk kantong. Petinya tidak bergerak.'}
      if(isi>t)return {nada:'lebih',kata:k.ke==='perahu'?'Petinya turun, tetapi masih melewati papan.':'Petinya terlalu tinggi, melewati papan.'}
      return k.ke==='keranjang'?{nada:'maju',kata:`Petinya naik ${berat?'tinggi':'sedikit'}. Papannya masih di atas.`}
        :{nada:'kurang',kata:`Petinya turun ${berat?'jauh':'sedikit'}. Papannya di atas.`}
    },
    langkah(r){
      const beda=t-r.jumlah('keranjang'),[dari,ke]=beda<0?['keranjang','perahu']:['perahu','keranjang']
      const satu=pilah(r,dari,'keping').at(-1),sepuluh=pilah(r,dari,'kantong').at(-1)
      if(beda>9||beda<-5)return sepuluh?{jenis:'pindah',benda:sepuluh,ke}:{jenis:'kemas',wadah:dari}
      return satu?{jenis:'pindah',benda:satu,ke}:{jenis:'buka',benda:sepuluh}
    },
    petunjuk(r){
      const beda=t-r.jumlah('keranjang')
      return [
        ...(beda<0?['Mengapa petinya terlalu tinggi?','Lihat keranjangnya. Isinya terlalu berat.']
          :beda>9?['Petinya masih jauh di bawah. Mana yang paling berat?','Satu kantong mengangkat peti tinggi sekali.']
          :pilah(r,'perahu','keping').length?['Petinya hampir sampai. Perlu yang berat atau yang ringan?','Satu keping mengangkat peti sedikit saja.']
          :['Satu kantong lagi terlalu berat. Apa yang lebih ringan?','Ketuk kantongnya dua kali. Isinya keping kecil.']),
        'Lihat, seperti ini.'
      ]
    }
  })
}

// Kantong yang dibuka di pantai kini terhampar sebagai kain bertanda sepuluh lingkaran.
// Cahaya Kila naik cincin demi cincin dan berhenti di tempat pertama yang masih kosong. Begitu isi menara
// diubah, cahayanya turun lagi, jadi setiap panggilan dihitung dari lampu pertama.
const inti=({muatan:t})=>{
  const p=Math.floor(t/10),q=t%10,koin=keping(p*10+10+q+2),lepasan=Object.keys(koin).slice(p*10)
  const lepas=r=>r.luar().find(id=>r.benda(id).rupa==='kantong'&&r.di(id)!=='inti')
  const cahaya=r=>r.alat('cahaya')||0
  const soal=wadah({
    benda:{...kantong(p),...koin},
    wadah:{
      peti:{nama:'peti'},
      kain:{nama:'kain kantong',muat:10,terima:(b,r)=>pilah(r,'kain','kantong').length?'Kantongnya masih ada di atas kain.'
        :b.rupa==='keping'||!r.banyak('kain')||'Masih ada keping di atas kain.'},
      inti:{nama:'lubang besar di inti',muat:p+1,terima:b=>b.rupa==='kantong'||'Kepingnya jatuh lagi. Lubang ini sebesar kantong.'},
      cekungan:{nama:'lubang kecil di inti',muat:q,terima:b=>b.rupa==='keping'||'Kantongnya terlalu besar untuk lubang kecil.'}
    },
    letak:{inti:Object.keys(kantong(p)),...isiKantong(p),cekungan:lepasan.slice(0,q),kain:lepasan.slice(q,10),peti:lepasan.slice(10)},
    kemas:kemas(['kain']),
    tekan:{kila:{rupa:'tombol',nama:'panggil Kila',jalan(r,s){
      const dari=cahaya(r),ke=r.jumlah('inti')+(r.banyak('inti')>p?r.banyak('cekungan'):0)
      if(!ke)return 'Cahayanya belum bisa naik. Cincin pertama masih kosong.'
      if(ke===dari)return 'Cahayanya berhenti di tempat yang sama.'
      s.a.cahaya=ke
      return [{jenis:'cahaya',dari,ke}]
    }}},
    baca:r=>({isi:r.jumlah('inti')+r.banyak('cekungan'),penuh:t+10,cincin:r.banyak('inti'),titik:r.banyak('cekungan'),
      kain:r.jumlah('kain'),cahaya:cahaya(r)}),
    beres:r=>cahaya(r)===t+10,
    umpan(r,kejadian){
      const [k={}]=kejadian,kain=pilah(r,'kain','keping').length
      if(k.jenis==='tekan')return cahaya(r)===t+10?{nada:'pas',kata:`Menyala! ${Kata(p+1)} kantong dan ${ucap(q)} keping, ${ucap(t+10)}.`}
        :{nada:'kurang',kata:r.banyak('inti')>p?'Cahayanya hampir sampai. Ada lubang kecil yang kosong.':'Cahayanya naik, lalu berhenti di cincin yang gelap.'}
      if(k.jenis==='kemas')return {nada:'maju',kata:'Kainnya terikat. Jadi satu kantong penuh!'}
      if(k.jenis==='buka')return {nada:'kurang',kata:'Kantongnya terbuka lagi. Isinya tetap sepuluh.'}
      if(k.ke==='inti')return {nada:'maju',kata:'Satu cincin terisi. Sepuluh lampunya siap menyala.'}
      if(k.dari==='inti')return {nada:'kurang',kata:'Satu cincin di menara jadi kosong.'}
      if(r.benda(k.benda).rupa==='kantong')return {nada:'maju',kata:`Kantongnya pindah ke ${k.ke==='kain'?'atas kain':'dalam peti'}.`}
      if(k.dari==='cekungan')return {nada:'kurang',kata:'Satu lubang kecil jadi kosong.'}
      if(k.ke==='cekungan')return {nada:'maju',kata:'Kepingnya pas di lubang kecil.'}
      return kain===10?{nada:'maju',kata:'Sepuluh keping. Tali kainnya berkedip.'}
        :kain?{nada:k.ke==='kain'?'maju':'kurang',kata:`${Kata(kain)} keping di atas kain. Masih ada lingkaran kosong.`}
        :{nada:'kurang',kata:'Kainnya kosong. Semua lingkarannya menunggu.'}
    },
    langkah(r){
      const satu=pilah(r,'peti','keping')[0]
      if(lepas(r))return {jenis:'pindah',benda:lepas(r),ke:'inti'}
      if(r.banyak('inti')>p)return r.banyak('cekungan')<q?{jenis:'pindah',benda:satu||r.isi('kain')[0],ke:'cekungan'}:{jenis:'tekan',alat:'kila'}
      return r.banyak('kain')===10?{jenis:'kemas',wadah:'kain'}:{jenis:'pindah',benda:satu||r.isi('cekungan')[0],ke:'kain'}
    },
    petunjuk:r=>[
      ...(lepas(r)?['Kantong penuh ini cocok di mana?','Lihat lubang besar yang masih kosong.']
        :r.banyak('inti')<=p?r.banyak('kain')===10?['Kainnya sudah penuh. Bisa jadi apa, ya?','Lihat tali di pinggir kain.']
          :['Apa yang bisa mengisi lubang besar itu?','Lihat lingkaran kosong di kain. Kepingnya ada di peti.']
        :r.banyak('cekungan')<q?['Lubang kecil mana yang masih kosong?','Satu lubang kecil untuk satu keping.']
        :['Semua sudah terisi. Siapa yang bisa menyalakannya?','Lihat Kila di samping inti.']),
      'Lihat, seperti ini.'
    ]
  })
  return {...soal,aksi(s,a){
    const h=soal.aksi(s,a),dari=s.a.cahaya
    if(h.state&&a.jenis!=='tekan'&&dari){
      h.state.a.cahaya=0
      h.kejadian.push({jenis:'cahaya',dari,ke:0})
    }
    return h
  }}
}

const angka=[{muatan:24},{muatan:13},{muatan:22}]

export default {
  id:'E06',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'pantai',kata:[
      {oleh:'lipat',rasa:'senang',kata:'Kita sampai di Pulau Harta. Pasirnya berkilau!'},
      {oleh:'tera',rasa:'semangat',kata:'Jarumku menunjuk ke bawah tebing. Ada peti besi!'},
      {oleh:'kila',rasa:'semangat',kata:'Petinya berat. Bismillah, kita angkat bersama.'}
    ]},
    {jenis:'coba',id:'derek',tempat:'pantai',tugas:'Angkat peti sampai rata dengan papan.',
      buka:[
        {oleh:'guru',kata:'Isi keranjangnya. Makin berat, makin tinggi petinya.'},
        {oleh:'lipat',kata:'Satu kantong berisi sepuluh keping. Kantongnya bisa dibuka.'}
      ],
      soal:bervarian(angka,derek),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Petinya terbuka. Ini dia, inti cahaya yang hilang!'}]},
    {jenis:'jelajah',ke:'puncak',kata:'Naik Lipat lagi. Bawa intinya ke puncak mercusuar.'},
    {jenis:'coba',id:'inti',tempat:'puncak',tugas:'Isi semua tempat di inti, lalu panggil Kila.',
      buka:[
        {oleh:'tera',kata:'Masih ada satu lubang besar yang kosong.'},
        {oleh:'guru',kata:'Kantong yang tadi dibuka ada di sini. Isinya belum sepuluh.'}
      ],
      soal:bervarian(angka,inti),
      tutup:[
        {oleh:'guru',kata:'Alhamdulillah, cahaya pertama menyala!'},
        {oleh:'kila',rasa:'heran',kata:'Cahayaku kubagi, tetapi tidak habis.'}
      ]},
    {jenis:'tanda',tempat:'puncak'},
    {jenis:'cerita',id:'tutup',tempat:'puncak',kata:[
      {oleh:'kila',rasa:'tenang',kata:'Cahaya kecil ini titipan Allah. Ternyata bisa menolong.'},
      {oleh:'lipat',rasa:'heran',kata:'Lihat, ada pita biru naik ke langit!'},
      {oleh:'tera',kata:'Pitanya menuju planet pasar. Tapi putus di tengah.'},
      {oleh:'kila',rasa:'semangat',kata:'Insya Allah kita sambung. Ayo berangkat!'}
    ]}
  ]
}
