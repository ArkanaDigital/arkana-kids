// E30 · Sinyal dari lembah. Tabel dan batang adalah satu benda, dan data yang salah catat bisa membalik kesimpulan.
import {wadah,bervarian} from '../logika.mjs'

const arah=['utara','selatan'],waktu=['pagi','sore'],besar=t=>t[0].toUpperCase()+t.slice(1)
const antena=awal=>({rupa:'tuas',nama:'arah antena',min:0,max:1,awal})
const jumlah=d=>d.reduce((a,b)=>a+b,0)

// Setiap tabung mengisi satu petak tabel sekaligus satu ruas batang. Papan selatan punya engsel skala sendiri.
const grafik=({skala,...data})=>{
  const baku=2,petak=arah.flatMap(a=>waktu.map((w,i)=>({id:a+besar(w),tabung:'tabung'+besar(a)+besar(w),arah:a,waktu:w,isi:data[a][i]})))
  const terbanyak=jumlah(data.utara)>jumlah(data.selatan)?0:1
  const salah=r=>petak.filter(p=>r.pada(p.id,0)!==p.tabung)
  const rapi=r=>!salah(r).length,sejajar=r=>r.alat('skala')===baku,tepat=r=>r.alat('antena')===terbanyak
  const langkah=r=>{
    const p=salah(r)[0]
    if(p)return {jenis:'pindah',benda:p.tabung,ke:p.id,slot:0}
    return !sejajar(r)?{jenis:'putar',alat:'skala',nilai:baku}:tepat(r)?null:{jenis:'putar',alat:'antena',nilai:terbanyak}
  }
  return wadah({
    benda:Object.fromEntries(petak.map(p=>[p.tabung,{rupa:'tabungRekam',corak:p.id,nilai:p.isi,arah:p.arah,waktu:p.waktu,nama:`tabung ${p.arah} ${p.waktu}`,label:String(p.isi)}])),
    wadah:{...Object.fromEntries(petak.map(p=>[p.id,{nama:`petak ${p.arah} ${p.waktu}`,muat:1,tukar:true}])),rak:{nama:'rak rekaman',muat:4}},
    letak:{rak:['tabungSelatanSore','tabungUtaraPagi','tabungSelatanPagi','tabungUtaraSore']},
    alat:{skala:{rupa:'geser',nama:'jarak garis papan selatan',min:1,max:4,awal:skala,mentok:'Garisnya tidak bisa digeser lebih jauh.'},antena:antena(0)},
    baca(r){
      const papan=a=>{
        const isi=petak.filter(p=>p.arah===a).map(p=>r.banyak(p.id)?r.jumlah(p.id):null),satuan=a==='utara'?baku:r.alat('skala')
        return {isi,jumlah:jumlah(isi),satuan,tinggi:isi.map(n=>n*satuan)}
      }
      return {utara:papan('utara'),selatan:papan('selatan'),antena:arah[r.alat('antena')],sejajar:sejajar(r),rapi:rapi(r),
        cocok:Object.fromEntries(petak.map(p=>[p.id,r.banyak(p.id)?r.pada(p.id,0)===p.tabung:null]))}
    },
    beres:r=>rapi(r)&&sejajar(r)&&tepat(r),langkah,
    umpan(r,kejadian){
      if(rapi(r)&&sejajar(r)&&tepat(r))return {nada:'pas',kata:'Antena menangkap semua kilatan dari sana. Menaranya mulai berkedip.'}
      const k=kejadian.find(k=>k.jenis==='pindah'||k.jenis==='putar')
      if(k?.alat==='skala')return sejajar(r)?{nada:'maju',kata:'Garis kedua papan sekarang bersambung lurus.'}:{nada:'kurang',kata:'Garis kedua papan belum bersambung. Satu kilatan di selatan digambar dengan tinggi yang berbeda.'}
      if(k?.alat==='antena')return !rapi(r)?{nada:'kurang',kata:'Antena berputar, tetapi masih ada petak tabel yang belum tepat.'}
        :sejajar(r)?{nada:'kurang',kata:'Antena menangkap kilatan dari batang yang lebih pendek. Menaranya gelap.'}:{nada:'kurang',kata:'Antena berputar, tetapi garis kedua papan belum bersambung.'}
      if(k?.ke==='rak')return {nada:'maju',kata:'Tabungnya kembali ke rak. Batangnya kosong lagi.'}
      const p=petak.find(p=>p.id===k?.ke)
      if(p&&r.pada(p.id,0)!==p.tabung)return {nada:'kurang',kata:'Label tabungnya berbeda dengan label petaknya.'}
      return rapi(r)?{nada:'maju',kata:'Tabelnya lengkap dan semua batang terisi. Menaranya masih gelap.'}:{nada:'maju',kata:'Angkanya muncul di tabel, batangnya ikut tumbuh.'}
    },
    petunjuk(r){
      const a=langkah(r)
      if(a?.benda)return ['Dari arah mana dan kapan tiap tabung merekam?','Cocokkan dua tanda di tabung dengan dua tanda di petaknya.','Lihat, tabung ini masuk ke petaknya.']
      if(a?.alat==='skala')return ['Apakah satu kilatan sama tinggi di kedua papan?','Ikuti satu garis dari papan utara ke papan selatan.','Lihat, garis papan selatan bergeser.']
      return ['Batang mana yang lebih tinggi kalau pagi dan sore digabung?','Jumlahkan dua petak di setiap papan, jangan paginya saja.','Lihat, antenanya berputar.']
    }
  })
}

// Kilatan yang masih melayang di mulut tabung sore. Ekornya menunjuk arah asalnya, papannya hanya tempat ia tercatat.
const kilatan=({utara,selatan,salah,asli=2})=>{
  const suar=(n,a,mulai)=>Array.from({length:n},(_,i)=>['suar'+(mulai+i),{rupa:'suarEkor',corak:a,nilai:1,ekor:a,nama:'kilatan berekor ke '+a}])
  const titipan=suar(salah,'utara',1),asal=suar(asli,'selatan',salah+1),murni=suar(asli,'utara',salah+asli+1),id=d=>d.map(x=>x[0])
  const tetap={utara:[utara[0],utara[1]-asli],selatan:[selatan[0],selatan[1]-salah-asli]}
  const total=r=>arah.map(a=>jumlah(tetap[a])+r.banyak(a))
  const tersesat=r=>r.luar().find(b=>r.benda(b).ekor!==r.di(b))
  const tujuan=jumlah(utara)+salah>jumlah(selatan)-salah?0:1
  const langkah=r=>{
    const b=tersesat(r)
    return b?{jenis:'pindah',benda:b,ke:r.benda(b).ekor}:r.alat('antena')===tujuan?null:{jenis:'putar',alat:'antena',nilai:tujuan}
  }
  const beres=r=>!langkah(r)
  return wadah({
    benda:Object.fromEntries([...titipan,...asal,...murni]),
    wadah:Object.fromEntries(arah.map(a=>[a,{nama:'papan '+a,muat:salah+asli*2}])),
    // Berselang-seling supaya anak perlu melihat ekornya satu per satu.
    letak:{selatan:[titipan[0],asal[0],titipan[1],asal[1],...titipan.slice(2)].map(x=>x[0]),utara:id(murni)},
    alat:{antena:antena(1)},
    baca(r){
      const papan=(a,i)=>({isi:[tetap[a][0],tetap[a][1]+r.banyak(a)],tetap:tetap[a],jumlah:total(r)[i],satuan:2,tinggi:[tetap[a][0]*2,(tetap[a][1]+r.banyak(a))*2]})
      return {utara:papan('utara',0),selatan:papan('selatan',1),semua:jumlah(total(r)),antena:arah[r.alat('antena')],
        tersesat:r.luar().filter(b=>r.benda(b).ekor!==r.di(b)),menara:beres(r)?'nyala':'kedip'}
    },
    beres,langkah,
    umpan(r,kejadian){
      if(beres(r))return {nada:'pas',kata:'Semua kilatan ada di papan asalnya. Antenanya tepat, menaranya menyala!'}
      const k=kejadian.find(k=>k.jenis==='pindah')
      if(!tersesat(r))return {nada:'maju',kata:'Semua ekor cocok dengan papannya. Menaranya masih berkedip.'}
      if(!k)return {nada:'kurang',kata:'Antenanya berputar. Menaranya tetap berkedip, belum menyala.'}
      return r.benda(k.benda).ekor===k.ke?{nada:'maju',kata:`Batang ${k.dari} turun satu, batang ${k.ke} naik satu.`}
        :{nada:'kurang',kata:'Ekor kilatan ini sekarang menunjuk ke papan seberang.'}
    },
    petunjuk:r=>tersesat(r)
      ?['Kilatan mana yang ekornya tidak cocok dengan papannya?','Ekornya menunjuk arah asal. Periksa satu per satu di kedua papan.','Lihat, kilatan ini pulang ke papannya.']
      :['Setelah dibetulkan, batang mana yang paling tinggi?','Jumlahkan lagi pagi dan sore di kedua papan.','Lihat, antenanya berputar.']
  })
}

const data=[
  {utara:[18,7],selatan:[12,16],salah:3,skala:1},
  {utara:[15,9],selatan:[11,17],salah:3,skala:4},
  {utara:[21,8],selatan:[14,19],salah:4,skala:1}
]

export default {
  id:'E30',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'teleskop',kata:[
      {oleh:'tera',rasa:'semangat',kata:'Arah utara lebih terang tadi pagi. Pasti dari sanalah sinyalnya!'},
      {oleh:'kila',rasa:'tenang',kata:'Bismillah. Itu baru pagi, Tera. Rekaman sorenya belum kita baca.'}
    ]},
    {jenis:'coba',id:'grafik',tempat:'teleskop',tugas:'Susun tabung di papan, lalu putar antena ke arah yang paling banyak mengirim kilatan.',
      buka:[
        {oleh:'tera',kata:'Setiap petak punya tabungnya sendiri. Baca arah dan waktunya supaya tidak tertukar.'},
        {oleh:'kila',rasa:'heran',kata:'Garis di kedua papan tidak bersambung. Batang mana yang bisa kita percaya?'}
      ],
      soal:bervarian(data,({salah,...p})=>grafik(p)),
      tutup:[{oleh:'tera',rasa:'malu',kata:'Sepanjang hari, ternyata selatan yang lebih banyak. Aku tadi terlalu cepat menyimpulkan.'}]},
    {jenis:'jelajah',ke:'antena',kata:'Menaranya hanya berkedip. Ajak Kila memeriksa antena.'},
    {jenis:'coba',id:'kilatan',tempat:'antena',tugas:'Kembalikan setiap kilatan ke papan asalnya, lalu periksa lagi arah antena.',
      buka:[
        {oleh:'kila',rasa:'heran',kata:'Kita sudah menghitung dengan teliti, tetapi menaranya belum menyala. Apa yang terlewat?'},
        {oleh:'tera',kata:'Ekor kilatan menunjuk arah asalnya. Lihat, ada yang tercatat di papan yang salah.'}
      ],
      soal:bervarian(data,({skala,...p})=>kilatan(p)),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Jumlah semuanya tetap, tetapi yang terbanyak berganti. Syukurlah kita mau memeriksa lagi.'}]},
    {jenis:'jelajah',ke:'menara',kata:'Menaranya menyala! Ajak Kila naik ke sana.'},
    {jenis:'tanda',tempat:'menara'},
    {jenis:'cerita',id:'tutup',tempat:'menara',kata:[
      {oleh:'guru',kata:'Cahaya kelima menyala. Dari atas tampak saluran kering yang memanjang ke utara.'},
      {oleh:'tera',rasa:'tenang',kata:'Menara ketujuh belum kutemukan. Tidak apa-apa, hanya Allah yang tahu semuanya.'},
      {oleh:'lipat',rasa:'senang',kata:'Teleskop mencetak gambar kincir air. Naiklah, di geladakku masih ada tempat.'},
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah. Sekarang kita tahu jalur mana yang harus diikuti.'}
    ]}
  ]
}
