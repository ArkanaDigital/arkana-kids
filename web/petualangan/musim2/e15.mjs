// E15 · Buka peti cadangan. Mengurangkan tiga angka dengan membuka kemasan yang masih tersegel.
import {bervarian} from '../logika.mjs'
import {angka,antrean,daya,dorong,hitung,meja,muatan,penukar,ruang} from './e13.mjs'

/** Ruang yang sudah penuh dilonggarkan dulu lewat pintu penukar, mulai dari yang paling kecil. */
const longgar=r=>({jenis:'kemas',wadah:r.banyak('puluhan')>19?'puluhan':'satuan'})
const lega=(r,w)=>(w==='ratusan'?5:20)-r.banyak(w)
/** Buka kemasan yang paling dekat supaya ruang ke-i kebagian isi. */
const pinjam=(r,i)=>r.banyak(ruang[i-1])?dorong(r,ruang[i-1],1,ruang[i]):pinjam(r,i-1)
const terurai={satuan:'Batangnya terurai jadi sepuluh sel.',puluhan:'Kubusnya terurai jadi sepuluh batang.'}
const terbungkus={puluhan:'Sepuluh sel terbungkus lagi jadi satu batang.',ratusan:'Sepuluh batang terbungkus lagi jadi satu kubus.'}
// Lampu di pintu menyala ketika ruang kecil kosong dan tetangganya masih punya kemasan.
const ajakan=r=>[0,1].map(i=>!r.banyak(ruang[i+1])&&r.banyak(ruang[i])>0)

// Muatan apa saja boleh dikirim asal nilainya tepat, jadi 14 batang dan 6 sel sama sahnya dengan 1 kubus, 4 batang, 6 sel.
const kirim=({stok,pesanan})=>{
  const isi=muatan(angka(stok)),dok=['dokKubus','dokBatang','dokSel'],muat=[4,20,20],nilai=[100,10,1]
  const kurang=r=>pesanan-daya(r,dok)
  function langkah(r){
    const n=kurang(r),punya=i=>r.banyak(dok[i])
    if(n<0){
      // Pulangkan kelebihan dengan benda terbesar yang muat, atau satu benda kecil yang isinya masih berlebih.
      const i=[0,1,2].find(i=>-n>=nilai[i]&&punya(i))??[2,1,0].find(punya),k=Math.min(Math.max(1,Math.floor(-n/nilai[i])),punya(i))
      return lega(r,ruang[i])?dorong(r,dok[i],Math.min(k,lega(r,ruang[i])),ruang[i]):longgar(r)
    }
    for(const i of [0,1,2]){
      const k=Math.floor(n/nilai[i]),ada=r.banyak(ruang[i]),tempat=muat[i]-punya(i),besar=ruang.slice(0,i).some(w=>r.banyak(w))
      if(!k)continue
      if(!tempat)return lega(r,ruang[i])>9?dorong(r,dok[i],10,ruang[i]):longgar(r)
      if(ada>=k)return dorong(r,ruang[i],Math.min(k,tempat),dok[i])
      if(besar&&ada<11)return pinjam(r,i)
      if(ada)return dorong(r,ruang[i],Math.min(ada,tempat),dok[i])
    }
    return null
  }
  return antrean({
    benda:isi.benda,
    wadah:{...meja([5,20,20]),...meja(muat,['dermaga kubus','dermaga batang','dermaga sel'],dok)},
    letak:Object.fromEntries(ruang.map((w,i)=>[w,isi.id[i]])),
    kemas:penukar(ruang),
    baca:r=>({angka:hitung(r),sisa:daya(r),dermaga:hitung(r,dok),terkirim:daya(r,dok),beda:-kurang(r),ajakan:ajakan(r)}),
    beres:r=>!kurang(r),
    umpan(r,[e={}]){
      const n=kurang(r)
      if(!n)return {nada:'pas',kata:'Dermaganya tepat di garis pesanan. Lampu stasiun menyala lagi!'}
      if(e.jenis==='buka')return {nada:'maju',kata:terurai[e.wadah]+' Isinya tetap sama.'}
      if(e.jenis==='kemas')return {nada:'maju',kata:terbungkus[e.wadah]}
      if(n<0)return {nada:'lebih',kata:'Muatannya melewati garis pesanan. Kabelnya mulai panas.'}
      return dok.includes(e.ke)?{nada:'maju',kata:'Muatannya tiba di dermaga. Garis pesanannya masih di atas.'}:{nada:'kurang',kata:'Muatannya pulang ke gerbong.'}
    },
    langkah,
    petunjuk(r){
      const a=langkah(r),n=kurang(r)
      return [
        ...(n<0?['Dermaganya kelebihan. Benda sebesar apa yang perlu pulang?','Bandingkan isi dermaga dengan garis pesanannya.']
          :a?.jenis==='pindah'&&dok.includes(a.ke)?['Pesanannya masih kurang sebanyak apa?','Mulai dari yang paling besar. Lihat ruang yang masih berisi.']
          :['Isinya belum cukup. Siapa tetangganya yang bisa menolong?',ajakan(r).some(Boolean)?'Lihat pintu penukar yang lampunya menyala.'
            :'Satu kubus bisa jadi sepuluh batang, satu batang jadi sepuluh sel.']),
        'Lihat, kudorong seperti ini.'
      ]
    }
  })
}

// Soket panjang memakai batang, soket kecil memakai sel. Soket panjangnya sengaja kurang satu dari angka
// puluhan, jadi satu batang harus dibuka. Kubus yang tidak dipakai tetap tersegel.
const lampu=({cadangan,nyala})=>{
  const isi=muatan(angka(cadangan)),panjang=angka(nyala)[1]-1,kecil=nyala-panjang*10,rel=['','relPanjang','relKecil']
  const terang=r=>daya(r,rel.slice(1))
  const langkah=r=>{
    const lebih=r.banyak('relKecil')-kecil,kurang=panjang-r.banyak('relPanjang'),ada=r.banyak('satuan')
    if(lebih>0)return lega(r,'satuan')?dorong(r,'relKecil',Math.min(lebih,lega(r,'satuan')),'satuan'):longgar(r)
    if(kurang)return r.banyak('puluhan')>=kurang?dorong(r,'puluhan',kurang,'relPanjang')
      :ada>9?{jenis:'kemas',wadah:'satuan'}:pinjam(r,1)
    return ada<-lebih&&ada<11?pinjam(r,2):dorong(r,'satuan',Math.min(ada,-lebih),'relKecil')
  }
  return antrean({
    benda:isi.benda,
    wadah:{...meja([5,20,20]),...meja([0,panjang,20],['','soket panjang','soket kecil'],rel)},
    letak:Object.fromEntries(ruang.map((w,i)=>[w,isi.id[i]])),
    kemas:penukar(ruang),
    baca:r=>({angka:hitung(r),sisa:daya(r),terang:terang(r),beda:terang(r)-nyala,panjang,kecil,luar:Math.max(0,r.banyak('relKecil')-kecil),ajakan:ajakan(r)}),
    beres:r=>terang(r)===nyala,
    umpan(r,[e={}]){
      if(terang(r)===nyala)return {nada:'pas',kata:'Lampunya menyala tepat sampai ujung rel!'}
      if(e.jenis==='buka')return {nada:'maju',kata:terurai[e.wadah]}
      if(e.jenis==='kemas')return {nada:'maju',kata:terbungkus[e.wadah]}
      if(r.banyak('relKecil')>kecil)return {nada:'lebih',kata:'Ada lampu yang menyala di luar rel.'}
      if(!rel.includes(e.ke))return {nada:'kurang',kata:'Sebagian rel gelap lagi.'}
      return {nada:'maju',kata:r.banyak('relPanjang')===panjang?'Soket panjangnya penuh. Masih ada soket kecil yang gelap.':'Sebagian rel sudah terang.'}
    },
    langkah,
    petunjuk(r){
      const lebih=r.banyak('relKecil')-kecil,a=langkah(r)
      return [
        ...(lebih>0?['Lampu mana yang menyala di luar rel?','Hitung soket kecil sampai tiang terakhir.']
          :a?.jenis==='pindah'&&rel.includes(a.ke)?['Soket mana yang masih gelap?','Soket panjang untuk batang, soket kecil untuk sel.']
          :['Selnya belum cukup. Siapa tetangganya yang bisa menolong?','Satu batang bisa dibuka jadi sepuluh sel.']),
        'Lihat, kudorong seperti ini.'
      ]
    }
  })
}

const daftar=[
  {stok:400,pesanan:146,cadangan:254,nyala:54},
  {stok:300,pesanan:128,cadangan:172,nyala:72},
  {stok:403,pesanan:58,cadangan:345,nyala:45}
]

export default {
  id:'E15',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'gudang',kata:[
      {oleh:'tera',rasa:'cemas',kata:'Stasiun di tepi nebula meredup. Mereka memesan sel secepatnya.'},
      {oleh:'lipat',rasa:'tenang',kata:'Persediaan kita ada di gerbong ini. Tapi petinya masih tersegel rapat.'},
      {oleh:'tera',rasa:'malu',kata:'Kalau tersegel begitu, apa bisa dibagi? Jujur, aku ragu.'},
      {oleh:'kila',rasa:'semangat',kata:'Kita coba pelan-pelan. Bismillah.'}
    ]},
    {jenis:'coba',id:'kirim',tempat:'gudang',tugas:'Kirim muatan ke stasiun tepat sebanyak pesanannya.',
      buka:[
        {oleh:'guru',kata:'Pesanannya tertulis di papan dermaga. Kalau kurang, gelap. Kalau lebih, kabelnya panas.'},
        {oleh:'lipat',rasa:'tenang',kata:'Kalau satu ruang kosong, minta tolong ruang di sebelahnya.'}
      ],
      soal:bervarian(daftar,kirim),
      tutup:[
        {oleh:'tera',rasa:'malu',kata:'Pesanannya pas. Aku tadi keliru, peti tersegel ternyata bisa dibuka dan dibagi.'},
        {oleh:'kila',rasa:'senang',kata:'Tidak apa-apa keliru, Tera. Kamu mau memeriksanya lagi.'}
      ]},
    {jenis:'jelajah',ke:'tepi',kata:'Ikuti rel sampai ke tepi nebula.'},
    {jenis:'coba',id:'lampu',tempat:'tepi',tugas:'Nyalakan lampu rel tepat sampai ujungnya.',
      buka:[
        {oleh:'kila',rasa:'cemas',kata:'Gelap sekali. Kalau cahayaku kubagi di sini, apa nanti aku padam?'},
        {oleh:'lipat',rasa:'tenang',kata:'Cahayamu titipan Allah, Kila. Titipan memang untuk menolong.'},
        {oleh:'guru',kata:'Lampu panjang memakai batang. Lampu kecil memakai sel.'}
      ],
      soal:bervarian(daftar,lampu),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Lampunya menyala sampai ujung, dan aku juga masih menyala!'},
        {oleh:'tera',rasa:'senang',kata:'Sisa persediaannya masih rapi di gerbong. Sudah kuhitung ulang.'}
      ]},
    {jenis:'tanda',tempat:'tepi'},
    {jenis:'cerita',id:'tutup',tempat:'tepi',kata:[
      {oleh:'kila',rasa:'tenang',kata:'Alhamdulillah. Memberi sedikit dari sini, terangnya sampai jauh ke sana.'},
      {oleh:'lipat',rasa:'tenang',kata:'Tapi gerbong kita makin ringan. Kereta ini perlu sumber tenaga sendiri.'},
      {oleh:'tera',rasa:'semangat',kata:'Atapnya masih kosong! Insya Allah bisa kita pasangi panel surya.'}
    ]}
  ]
}
