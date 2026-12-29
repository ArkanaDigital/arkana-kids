// E35 · Tangki dengan alas tersembunyi. Ukuran dalam cm, volume dalam cm³ (1.000 cm³ = 1 liter).
import {wadah,bervarian} from '../logika.mjs'

const fpb=(a,b)=>b?fpb(b,a%b):a
const pecahan=(p,q)=>{const f=fpb(p,q);return {p:p/f,q:q/f}}
const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const liter=cm3=>{
  const sisa=String(cm3%1000).padStart(3,'0').replace(/0+$/,'')
  return Math.floor(cm3/1000)+(sisa&&','+sisa)
}
const tebal=5,lapisMaks=5

const rakit=({volume,alas})=>{
  const dinding=Array.from({length:lapisMaks},(_,i)=>'dinding'+(i+1)),dasar=alas.map((_,i)=>'alas'+(i+1))
  const benda={
    ...Object.fromEntries(alas.map(([p,l],i)=>[dasar[i],{rupa:'alas',panjang:p,besar:l,nilai:p*l,label:`${p} × ${l} cm`,nama:`alas ${p} × ${l} cm`}])),
    ...Object.fromEntries(dinding.map(id=>[id,{rupa:'pita',nilai:1,label:tebal+' cm',nama:`dinding lipat setinggi ${tebal} cm`}]))
  }
  const terima=rupa=>b=>b.rupa===rupa||(rupa==='alas'?'Di sini tempatnya alas.':'Di sini tempatnya dinding.')
  const terpasang=r=>r.isi('dudukan')[0]
  /** Banyak lapis yang membuat alas ini tepat penuh, 0 kalau tidak mungkin dengan dinding yang ada. */
  const lapis=id=>{const satu=benda[id].nilai*tebal;return volume%satu||volume>satu*lapisMaks?0:volume/satu}
  const hitung=r=>{
    const b=benda[terpasang(r)],luas=b?.nilai??0,tinggi=r.banyak('dinding')*tebal
    const muat=luas*tinggi,alir=volume*r.alat('keran'),air=Math.min(alir,muat)
    return {ukuran:b?[b.panjang,b.besar]:null,tebal,luas,tinggi,muat,selisih:muat-volume,air,luap:alir-air,ruang:muat-air,
      tinggiAir:pecahan(air,luas||1)}
  }
  return wadah({
    benda,
    wadah:{
      rakAlas:{nama:'rak alas',muat:alas.length,terima:terima('alas')},
      rakDinding:{nama:'dinding lipat dari Lipat',muat:lapisMaks,terima:terima('pita')},
      dudukan:{nama:'dudukan tangki',muat:1,tukar:true,terima:terima('alas')},
      dinding:{nama:'dinding tangki',muat:lapisMaks,terima:terima('pita')}
    },
    letak:{rakAlas:dasar,rakDinding:dinding},
    alat:{keran:{rupa:'tuas',nama:'keran penampung',min:0,max:1}},
    baca:hitung,
    beres:r=>!!r.alat('keran')&&!hitung(r).selisih,
    umpan(r){
      const {ukuran,tinggi,muat,luap,ruang}=hitung(r)
      if(!r.alat('keran'))return {nada:'kurang',kata:!ukuran?'Tangkinya belum punya alas.':!tinggi?'Alasnya terpasang. Dindingnya belum ada.':`Tangkinya sekarang setinggi ${tinggi} cm. Kerannya masih tertutup.`}
      if(!muat)return {nada:'kurang',kata:'Airnya lewat begitu saja dan kembali ke kolam balik.'}
      if(luap)return {nada:'kurang',kata:`Tangkinya penuh, tetapi ${liter(luap)} liter meluap ke kolam balik.`}
      if(ruang)return {nada:'lebih',kata:`Semua air masuk. Di atasnya masih ada ruang ${liter(ruang)} liter.`}
      return {nada:'pas',kata:`Airnya tepat di bibir tangki. ${liter(volume)} liter!`}
    },
    langkah(r){
      const ada=terpasang(r),id=ada&&lapis(ada)?ada:dasar.find(lapis),n=r.banyak('dinding')
      if(id!==ada)return {jenis:'pindah',benda:id,ke:'dudukan'}
      if(n<lapis(id))return {jenis:'pindah',benda:r.isi('rakDinding')[0],ke:'dinding'}
      if(n>lapis(id))return {jenis:'pindah',benda:r.isi('dinding').at(-1),ke:'rakDinding'}
      return {jenis:'putar',alat:'keran',nilai:1}
    },
    petunjuk(r){
      const id=terpasang(r),{luas}=hitung(r)
      if(!id)return ['Alas mana yang mau dicoba lebih dulu?','Luas alas adalah panjang kali lebar. Ukurannya tertulis di tepi.','Lihat, seperti ini.']
      if(!lapis(id))return ['Bisakah alas ini tepat penuh dengan dinding yang ada?',`Alasnya ${ribu(luas)} cm². Hitung isi satu lapis, lalu kalikan.`,'Lihat, alasnya kita ganti.']
      if(r.banyak('dinding')!==lapis(id))
        return ['Berapa liter yang muat dalam satu lapis?',`Airnya ${liter(volume)} liter. Alasnya ${ribu(luas)} cm², satu lapis tingginya ${tebal} cm. Ingat, 1 liter sama dengan 1.000 cm³.`,'Lihat, seperti ini.']
      return ['Bagaimana cara menguji tangkinya?','Kerannya masih tertutup.','Lihat, seperti ini.']
    }
  })
}

// Banyak air tetap, jadi alas yang disempitkan menaikkan airnya. Setiap alas yang membuat pelampung tepat di garis
// emas tercatat di bingkai. Anak mencari dua alas yang berbeda.
const geser=({volume,garis,mula})=>{
  const alat={
    panjang:{rupa:'geser',nama:'dinding panjang',min:30,max:60,langkah:10,awal:mula[0],mentok:'Dindingnya sampai di ujung rel.'},
    lebar:{rupa:'geser',nama:'dinding lebar',min:10,max:30,langkah:5,awal:mula[1],mentok:'Dindingnya sampai di ujung rel.'}
  }
  const tangga=({min,max,langkah})=>Array.from({length:(max-min)/langkah+1},(_,i)=>min+i*langkah)
  const cara=tangga(alat.panjang).flatMap(p=>tangga(alat.lebar).map(l=>[p,l])).filter(([p,l])=>p*l*garis===volume)
  const tercatat=(s,[p,l])=>s.catat.some(c=>c[0]===p&&c[1]===l)
  const hitung=r=>{
    const panjang=r.alat('panjang'),lebar=r.alat('lebar'),luas=panjang*lebar
    return {panjang,lebar,luas,tinggiAir:pecahan(volume,luas),muat:luas*garis,selisih:luas*garis-volume,catat:r.s.catat}
  }
  const dasar=wadah({
    alat,
    baca:hitung,
    beres:r=>r.s.catat.length===2,
    umpan(r,kejadian){
      const {panjang,lebar,selisih,catat}=hitung(r),k=kejadian[0]
      if(!selisih)return catat.length===2&&kejadian.some(k=>k.jenis==='catat')
        ?{nada:'pas',kata:'Dua alas yang berbeda, dan airnya sama-sama tepat di garis emas!'}
        :{nada:'maju',kata:`Tepat di garis emas. Alas ${panjang} × ${lebar} cm tercatat. Bingkai kedua masih kosong.`}
      const gerak=!k?'':k.ke>k.dari?'Alasnya melebar, airnya turun. ':'Alasnya menyempit, airnya naik. '
      return selisih>0?{nada:'kurang',kata:gerak+'Permukaannya di bawah garis emas.'}:{nada:'lebih',kata:gerak+'Permukaannya di atas garis emas.'}
    },
    langkah(r){
      const kini=[r.alat('panjang'),r.alat('lebar')],beda=c=>c.filter((x,i)=>x!==kini[i]).length
      const tuju=cara.filter(c=>!tercatat(r.s,c)).reduce((a,c)=>beda(c)<beda(a)?c:a),i=tuju[0]===kini[0]?1:0
      return {jenis:'putar',alat:i?'lebar':'panjang',nilai:tuju[i]}
    },
    petunjuk(r){
      const {selisih,luas}=hitung(r)
      if(!selisih)return ['Bentuk alas lain mana yang luasnya sama?',`Alas ini ${ribu(luas)} cm². Ubah panjangnya, lalu cari lebarnya.`,'Lihat dindingnya bergeser.']
      return [selisih>0?'Bagaimana supaya airnya naik tanpa ditambah?':'Bagaimana supaya airnya turun tanpa dibuang?',
        `Airnya ${liter(volume)} liter. Alasnya sekarang ${ribu(luas)} cm². Garis emasnya setinggi ${garis} cm.`,'Lihat dindingnya bergeser.']
    }
  })
  return {
    ...dasar,
    awal:()=>({...dasar.awal(),catat:[]}),
    aksi(s,a){
      const h=dasar.aksi(s,a),alas=h.state&&[h.state.a.panjang,h.state.a.lebar]
      if(!alas||alas[0]*alas[1]*garis!==volume||tercatat(s,alas))return h
      return {state:{...h.state,catat:[...s.catat,alas]},kejadian:[...h.kejadian,{jenis:'catat',alas}]}
    }
  }
}

export default {
  id:'E35',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'tangki',kata:[
      {oleh:'tera',kata:'Setiap putaran, kincir mengirim air sebanyak ini. Tangki lamanya terlalu kecil.'},
      {oleh:'lipat',rasa:'semangat',kata:'Pakai dinding lipatku. Dindingnya bisa mengikuti alas apa pun.'},
      {oleh:'kila',rasa:'semangat',kata:'Terima kasih, Lipat! Bismillah, kita rakit.'}
    ]},
    {jenis:'coba',id:'rakit',tempat:'tangki',tugas:'Rakit tangki yang tepat penuh saat semua air masuk.',
      buka:[{oleh:'guru',kata:'Pilih satu alas, tumpuk dindingnya, lalu buka keran. Satu lapis dinding tingginya 5 cm.'}],
      soal:bervarian([
        {volume:12000,alas:[[20,20],[30,20],[40,15],[40,20]]},
        {volume:15000,alas:[[25,20],[40,20],[30,25],[50,20]]},
        {volume:18000,alas:[[40,20],[30,30],[30,20],[40,30]]}
      ],rakit),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Luas alas dikali tinggi, itulah isinya. Alas lain juga bisa, asal tingginya disesuaikan.'}
      ]},
    {jenis:'jelajah',ke:'teras',kata:'Ikuti pipanya ke tangki kaca di teras.'},
    {jenis:'coba',id:'geser',tempat:'teras',tugas:'Temukan dua alas berbeda yang membuat air tepat di garis emas.',
      buka:[
        {oleh:'kila',rasa:'tenang',kata:'Alas tangki ini tersembunyi di bawah air. Biar aku menerangi dari kolongnya.'},
        {oleh:'guru',kata:'Geser dindingnya sampai pelampung tepat di garis emas. Banyak airnya tidak berubah.'},
        {oleh:'tera',kata:'Aku mau membandingkan dua alas. Yang cocok kucatat di bingkai ini.'}
      ],
      soal:bervarian([
        {volume:12000,garis:20,mula:[50,25]},
        {volume:15000,garis:20,mula:[60,30]},
        {volume:18000,garis:20,mula:[50,25]}
      ],geser),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Subhanallah. Airnya sama, hanya berganti bentuk.'},
        {oleh:'tera',kata:'Bentuk alasnya beda, luasnya sama. Karena itu tinggi airnya juga sama.'}
      ]},
    {jenis:'tanda',tempat:'teras'},
    {jenis:'cerita',id:'tutup',tempat:'teras',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, tidak ada lagi yang meluap.'},
      {oleh:'lipat',rasa:'tenang',kata:'Dinding lipatku biar tinggal di sini. Aku jadi punya ruang untuk yang lain.'},
      {oleh:'tera',rasa:'heran',kata:'Tiga saluran di depan mencatat kiriman airnya. Angkanya jauh dari rata.'}
    ]}
  ]
}
