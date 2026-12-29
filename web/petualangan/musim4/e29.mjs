// E29 · Teras dua bentuk. Luas tetap dengan keliling berubah, lalu keliling tetap dengan luas berubah.
import {wadah,bervarian} from '../logika.mjs'

/** Ubin mengalir baris demi baris. `tepi` adalah garis luar lantai dalam meter, termasuk lekuk di baris yang belum penuh. */
const hamparan=(ubin,lebar)=>{
  const baris=Math.ceil(ubin/lebar),sisa=ubin%lebar
  return {lebar,baris,sisa,penuh:!sisa,keliling:2*(lebar+baris),
    tepi:sisa?[[0,0],[lebar,0],[lebar,baris-1],[sisa,baris-1],[sisa,baris],[0,baris]]:[[0,0],[lebar,0],[lebar,baris],[0,baris]]}
}

// Pagar hanya mengikuti tepi luar. Kalau gulungannya habis, ujungnya berhenti di ruas yang masih terbuka.
const pagar=({ubin,persediaan,lebar})=>{
  const lantai=r=>hamparan(ubin,r.alat('lebar')),rapat=r=>r.alat('pagar')>=lantai(r).keliling
  const cukup=[3,4,5,6,7,8,9,10,11,12].filter(l=>{const h=hamparan(ubin,l);return h.penuh&&h.keliling<=persediaan})
  const langkah=r=>{
    const l=r.alat('lebar'),berdiri=r.di('teleskop')==='tengah'
    if(!cukup.includes(l))return berdiri?{jenis:'pindah',benda:'teleskop',ke:'troli'}
      :{jenis:'putar',alat:'lebar',nilai:[...cukup].sort((x,y)=>Math.abs(x-l)-Math.abs(y-l))[0]}
    if(!rapat(r))return {jenis:'putar',alat:'pagar',nilai:lantai(r).keliling}
    return berdiri?null:{jenis:'pindah',benda:'teleskop',ke:'tengah'}
  }
  const beres=r=>lantai(r).penuh&&rapat(r)&&r.di('teleskop')==='tengah'
  return wadah({
    benda:{teleskop:{rupa:'teleskop',nama:'teleskop'}},
    wadah:{troli:{nama:'troli',muat:1},tengah:{nama:'tengah lantai',muat:1}},
    letak:{troli:['teleskop']},
    alat:{
      lebar:{rupa:'geser',nama:'tepi lantai',min:3,max:12,awal:lebar,mentok:'Jejak fondasinya hanya sampai di sini.',
        kunci:r=>r.di('teleskop')==='tengah'?'Teleskopnya masih berdiri di atas ubin. Kembalikan dulu ke troli.':''},
      pagar:{rupa:'engkol',nama:'gulungan pagar',min:0,max:persediaan,mentok:'Gulungan pagarnya sudah habis.'}
    },
    baca(r){
      const h=lantai(r),terpasang=Math.min(r.alat('pagar'),h.keliling)
      return {...h,luas:ubin,terpasang,gulungan:persediaan-terpasang,terbuka:h.keliling-terpasang,rapat:rapat(r),teleskop:r.di('teleskop')}
    },
    beres,langkah,
    umpan(r,kejadian){
      const h=lantai(r),terbuka=h.keliling-r.alat('pagar'),habis=r.alat('pagar')===persediaan
      if(beres(r))return {nada:'pas',kata:'Teleskop berdiri tegak. Anginnya tertahan di luar pagar.'}
      if(r.di('teleskop')==='tengah')return {nada:'kurang',kata:rapat(r)?'Teleskopnya miring. Ada sudut lantai yang tidak berubin.':'Teleskopnya bergoyang. Angin masuk lewat celah pagar.'}
      if(rapat(r))return h.penuh?{nada:'maju',kata:'Semua tepi terlindung dan lantainya penuh. Teleskopnya masih di troli.'}
        :{nada:'kurang',kata:'Pagarnya rapat, tetapi satu sudut lantai masih bolong.'}
      if(habis)return {nada:'kurang',kata:`Gulungannya habis. Masih ada ${terbuka} meter tepi yang terbuka.`}
      if(kejadian.some(k=>k.alat==='lebar'))return h.penuh?{nada:'maju',kata:`Ubinnya tetap ${ubin}, tepi luarnya sekarang ${h.keliling} meter.`}
        :{nada:'kurang',kata:'Ubinnya mengalir ke bentuk lain. Baris terakhirnya belum penuh.'}
      return r.alat('pagar')?{nada:'maju',kata:'Pagar mengikuti tepi luar lantai. Masih ada tepi yang terbuka.'}
        :{nada:'kurang',kata:'Pagarnya masih tergulung. Angin masuk dari semua sisi.'}
    },
    petunjuk(r){
      const h=lantai(r),a=langkah(r)
      if(a?.benda)return a.ke==='troli'?['Mengapa teleskopnya belum berdiri tegak?','Lihat sudut lantai dan ujung pagarnya.','Lihat, teleskopnya kembali dulu ke troli.']
        :['Apa lagi yang belum ada di atas lantai?','Pagarnya sudah rapat dan lantainya penuh.','Lihat, teleskopnya pindah ke tengah.']
      if(a?.alat==='pagar')return ['Tepi mana yang belum terlindung?','Ikuti garis luar lantai sampai kembali ke awal.','Lihat, gulungan pagarnya berjalan.']
      return [h.penuh?'Apakah pagarnya cukup untuk bentuk ini?':'Apakah lantainya sudah persegi panjang penuh?','Ubinnya tetap sama banyak. Lihat apa yang terjadi pada tepi luarnya.','Lihat, tepi lantainya ditarik.']
    }
  })
}

// Tali satu lingkar tidak bisa ditambah. Kalau satu sisi ditarik memanjang, sisi yang lain memendek.
const tali=({tali,lebar})=>{
  const separuh=tali/2,ubin=(tali/4)**2,luas=l=>l*(separuh-l),muat=r=>r.di('tumpukan')==='landasan'
  const beres=r=>muat(r)&&luas(r.alat('lebar'))===ubin
  const langkah=r=>luas(r.alat('lebar'))!==ubin?{jenis:'putar',alat:'lebar',nilai:tali/4}:muat(r)?null:{jenis:'pindah',benda:'tumpukan',ke:'landasan'}
  return wadah({
    benda:{tumpukan:{rupa:'tumpukanUbin',nilai:ubin,nama:'tumpukan ubin'}},
    wadah:{troli:{nama:'troli',muat:1},landasan:{nama:'bagian dalam tali',muat:1}},
    letak:{troli:['tumpukan']},
    alat:{lebar:{rupa:'geser',nama:'patok tali',min:1,max:separuh-1,awal:lebar,mentok:'Talinya sudah tertarik lurus.'}},
    baca(r){
      const l=r.alat('lebar'),isi=luas(l),terpasang=muat(r)?isi:0
      return {lebar:l,panjang:separuh-l,keliling:tali,luas:isi,ubin,terpasang,sisa:ubin-terpasang,persegi:l===separuh-l}
    },
    beres,langkah,
    umpan(r,kejadian){
      const isi=luas(r.alat('lebar')),k=kejadian.find(k=>k.alat==='lebar'),sisa=ubin-isi
      if(beres(r))return {nada:'pas',kata:'Semua ubin masuk. Panjang talinya tidak berubah sedikit pun.'}
      if(!sisa)return {nada:'maju',kata:'Landasannya lapang. Tumpukan ubinnya masih di troli.'}
      const susut=k&&isi<luas(k.dari),kabar=muat(r)?` Masih ada ${sisa} ubin di troli.`:''
      if(!k)return {nada:'maju',kata:muat(r)?`Ubinnya mengisi bagian dalam tali.${kabar}`:'Ubinnya kembali ke troli.'}
      return susut?{nada:'lebih',kata:`Satu sisi memanjang, landasannya malah menyempit.${kabar}`}:{nada:'maju',kata:`Landasannya makin lapang, talinya tetap ${tali} meter.${kabar}`}
    },
    petunjuk:r=>luas(r.alat('lebar'))===ubin
      ?['Apa yang belum ada di landasan?','Tumpukan ubinnya masih menunggu di troli.','Lihat, ubinnya mengisi bagian dalam tali.']
      :['Bentuk seperti apa yang paling banyak memuat ubin?','Tarik patoknya sedikit demi sedikit. Bandingkan banyak petak di dalam tali.','Lihat, patok talinya bergeser.']
  })
}

const lantai=[{ubin:24,persediaan:20,lebar:8},{ubin:18,persediaan:18,lebar:9},{ubin:36,persediaan:26,lebar:12}]
const lingkar=[{tali:20,lebar:2},{tali:16,lebar:1},{tali:24,lebar:10}]

export default {
  id:'E29',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'fondasi',kata:[
      {oleh:'tera',kata:'Di jejak inilah teleskop pernah berdiri. Sekarang lantainya kosong dan anginnya kencang.'},
      {oleh:'kila',rasa:'tenang',kata:'Ada setumpuk ubin dan satu gulung pagar. Bismillah, kita bangun lagi dari lantainya.'}
    ]},
    {jenis:'coba',id:'pagar',tempat:'fondasi',tugas:'Pagari seluruh tepi lantai, lalu dirikan teleskop di tengahnya.',
      buka:[
        {oleh:'tera',kata:'Semua ubin harus terpakai dan membentuk persegi panjang penuh. Satu ubin luasnya 1 m².'},
        {oleh:'kila',rasa:'heran',kata:'Pagarnya cuma segulung. Kalau nanti kurang, apa yang masih bisa kita ubah?'}
      ],
      soal:bervarian(lantai,pagar),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Ubinnya tidak bertambah dan tidak berkurang. Cuma bentuknya yang membuat tepinya lebih pendek.'}]},
    {jenis:'jelajah',ke:'landasan',kata:'Lipat menunggu di landasan. Ajak Kila ke sana.'},
    {jenis:'coba',id:'tali',tempat:'landasan',tugas:'Bentuk talinya supaya semua ubin masuk.',
      buka:[
        {oleh:'lipat',kata:'Talinya satu lingkar, tidak bisa ditambah. Buat landasan yang paling lapang, ya.'},
        {oleh:'lipat',rasa:'tenang',kata:'Bukan untukku saja. Nanti ada kapal lain yang juga perlu tempat.'}
      ],
      soal:bervarian(lingkar,tali),
      tutup:[{oleh:'lipat',rasa:'senang',kata:'Terima kasih! Sekarang yang datang belakangan pun kebagian tempat.'}]},
    {jenis:'tanda',tempat:'landasan'},
    {jenis:'jelajah',ke:'teleskop',kata:'Teleskopnya sudah siap. Ajak Kila melihat ke layarnya.'},
    {jenis:'cerita',id:'tutup',tempat:'teleskop',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, teleskopnya menyala. Gambarnya tidak bergoyang lagi.'},
      {oleh:'tera',rasa:'heran',kata:'Ada dua rekaman kilatan dari lembah yang gelap. Ayo kita baca pelan-pelan.'}
    ]}
  ]
}
