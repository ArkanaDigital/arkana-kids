// E27 · Dua roda bertemu. Jejak dua roda memperlihatkan kelipatan, petak keping memperlihatkan faktor.
import {wadah,bervarian} from '../logika.mjs'

// Setiap putaran penuh, roda melubangi pita satu kali. Pasak berkaki dua boleh dipasang sebagai dugaan sebelum roda sampai.
const jejak=({kecil,besar})=>{
  let temu=kecil
  while(temu%besar)temu+=kecil
  const ujung=temu*2+2
  const lubang=n=>r=>Array.from({length:Math.floor(r.s.jejak/n)},(_,i)=>(i+1)*n)
  const kaki=r=>[kecil,besar].map(n=>r.di('pasak')==='pita'&&lubang(n)(r).includes(r.slot('pasak')))
  const tepat=r=>r.di('pasak')==='pita'&&r.slot('pasak')===temu&&r.s.jejak>=temu
  const langkah=r=>r.s.jejak<temu?{jenis:'putar',alat:'sumbu',nilai:temu}:tepat(r)?null:{jenis:'pindah',benda:'pasak',ke:'pita',slot:temu}
  const soal=wadah({
    benda:{pasak:{rupa:'pasak',nama:'pasak berkaki dua'}},
    wadah:{baki:{nama:'baki pasak',muat:1},pita:{nama:'pita jejak',muat:ujung+1}},
    letak:{baki:['pasak']},
    alat:{sumbu:{rupa:'engkol',nama:'sumbu kedua roda',min:0,max:ujung,mentok:'Pitanya berakhir di sini.'}},
    baca:r=>({klik:r.alat('sumbu'),ujung,jejak:r.s.jejak,putaran:[r.alat('sumbu')/kecil,r.alat('sumbu')/besar],
      lubangKecil:lubang(kecil)(r),lubangBesar:lubang(besar)(r),sejajar:lubang(temu)(r),
      pasak:r.di('pasak')==='pita'?r.slot('pasak'):null,kaki:kaki(r),laci:tepat(r)?'isi':kaki(r).every(Boolean)?'kosong':'tutup'}),
    beres:tepat,langkah,
    umpan(r,kejadian){
      if(tepat(r))return {nada:'pas',kata:'Klik! Kedua kaki pasak masuk ke lubangnya. Lacinya terbuka.'}
      if(r.di('pasak')==='pita'){
        const di=r.slot('pasak'),masuk=kaki(r).filter(Boolean).length
        if(!di)return {nada:'kurang',kata:'Di garis berangkat belum ada lubang. Pasaknya hanya tergeletak.'}
        if(di>r.s.jejak)return {nada:'maju',kata:'Dugaannya sudah ditandai pasak. Rodanya belum sampai di sana.'}
        if(masuk===2)return {nada:'lebih',kata:'Laci di sini terbuka, tetapi kosong. Ada lubang sejajar yang lebih awal.'}
        return {nada:'kurang',kata:masuk?'Pasaknya miring. Baru satu kaki yang masuk ke lubang.':'Pasaknya berdiri di pita yang polos.'}
      }
      const baru=kejadian.filter(k=>k.jenis==='lubang'),akhir=baru.at(-1)
      if(kejadian.some(k=>k.jenis==='temu'))return {nada:'maju',kata:'Tok-tok! Kedua roda melubangi pita bersamaan.'}
      if(akhir)return {nada:'maju',kata:`Roda ${akhir.roda} baru saja melubangi pita.`}
      return {nada:'maju',kata:r.s.jejak?'Kedua roda menggelinding. Jejaknya tetap tinggal di pita.':'Pitanya masih polos.'}
    },
    petunjuk:r=>r.s.jejak<temu
      ?['Kapan setiap roda melubangi pita?','Gelindingkan sumbunya, lalu bandingkan jejak roda kecil dan roda besar.','Lihat, sumbunya berputar.']
      :['Di mana dua lubang sejajar untuk pertama kali?','Telusuri pita dari garis berangkat. Lihat kedua barisan lubangnya.','Lihat, pasaknya berpindah ke sini.']
  })
  return {...soal,
    awal:()=>({...soal.awal(),jejak:0}),
    aksi(s,a){
      const h=soal.aksi(s,a),kini=h.state?.a.sumbu
      if(kini>s.jejak){
        h.state.jejak=kini
        for(let di=s.jejak+1;di<=kini;di++){
          if(di%kecil===0)h.kejadian.push({jenis:'lubang',roda:'kecil',di})
          if(di%besar===0)h.kejadian.push({jenis:'lubang',roda:'besar',di})
          if(di%temu===0)h.kejadian.push({jenis:'temu',di})
        }
      }
      return h
    },
    mungkin(s){
      const slot=Array.from({length:ujung+1},(_,i)=>({jenis:'pindah',benda:'pasak',ke:'pita',slot:i}))
      return [...soal.mungkin(s),...slot.filter(a=>soal.aksi(s,a).state)]
    }
  }
}

// Semua keping mengalir mengikuti lebar baris. Cahaya Kila mencetak bayangannya di bingkai dinding.
const petak=({keping,lebar})=>{
  const sisi=[]
  for(let n=1;n*n<=keping;n++)if(keping%n===0)sisi.push(n)
  const temu=r=>r.s.temu||{},ada=(r,n)=>Object.hasOwn(temu(r),n)
  const beres=r=>sisi.every(n=>ada(r,n))
  const langkah=r=>{
    const kini=r.alat('lebar'),sasaran=sisi.filter(n=>!ada(r,n)).flatMap(n=>[n,keping/n]).sort((x,y)=>Math.abs(x-kini)-Math.abs(y-kini))
    return !sasaran.length?null:sasaran[0]===kini?{jenis:'tekan',alat:'sorot'}:{jenis:'putar',alat:'lebar',nilai:sasaran[0]}
  }
  return wadah({
    alat:{lebar:{rupa:'geser',nama:'lebar baris',min:1,max:keping,awal:lebar,mentok:'Tepinya tidak bisa ditarik lebih jauh.'}},
    tekan:{sorot:{rupa:'tombol',nama:'cahaya Kila',jalan(r,s){
      const l=r.alat('lebar'),n=Math.min(l,keping/l),hasil=keping%l?'celah':ada(r,n)?'sama':'baru'
      s.sorot={lebar:l,hasil}
      if(hasil==='baru')s.temu={...temu(r),[n]:l}
      return [{jenis:'bayangan',hasil,lebar:l,baris:Math.ceil(keping/l),...hasil==='celah'?{}:{sisi:n}}]
    }}},
    baca(r){
      const l=r.alat('lebar'),sisa=keping%l
      return {lebar:l,baris:Math.ceil(keping/l),sisa,penuh:!sisa,bingkai:sisi.length,sorot:r.s.sorot||null,
        bentuk:sisi.filter(n=>ada(r,n)).map(n=>({sisi:n,panjang:keping/n,lebar:temu(r)[n]}))}
    },
    beres,langkah,
    umpan(r,kejadian){
      const l=r.alat('lebar'),sisa=keping%l,k=kejadian.find(k=>k.jenis==='bayangan')
      if(beres(r))return {nada:'pas',kata:'Semua bingkai terisi. Kotaknya terbuka!'}
      if(k?.hasil==='baru')return {nada:'maju',kata:'Bayangan baru menempel di bingkai. Masih ada bingkai yang kosong.'}
      if(k?.hasil==='sama')return {nada:'lebih',kata:temu(r)[k.sisi]===l?'Bayangan ini sudah menempel di bingkainya.'
        :'Diputar seperempat, bayangannya menumpuk pas. Bentuknya sama saja.'}
      if(k)return {nada:'kurang',kata:'Satu sudut bayangannya hilang. Bingkainya tidak mau menutup.'}
      return sisa?{nada:'kurang',kata:`Baris terakhir hanya berisi ${sisa} keping. Ujungnya masih bercelah.`}
        :{nada:'maju',kata:'Semua baris terisi penuh, tidak ada keping yang tersisa.'}
    },
    petunjuk:r=>langkah(r)?.jenis==='tekan'
      ?['Apakah semua baris sudah terisi penuh?','Bandingkan bentuk ini dengan bayangan yang sudah menempel.','Lihat, Kila menyorot petaknya.']
      :['Berapa keping di tiap baris supaya tidak ada sisa?','Tarik tepinya pelan-pelan. Perhatikan baris yang terakhir.','Lihat, kepingnya mengalir ke bentuk lain.']
  })
}

const roda=[{kecil:4,besar:6},{kecil:6,besar:9},{kecil:4,besar:10}]
const isi=[{keping:24,lebar:5},{keping:18,lebar:4},{keping:30,lebar:4}]

export default {
  id:'E27',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'kubah',kata:[
      {oleh:'tera',kata:'Kedua roda ini menjaga laci observatorium. Lacinya terbuka kalau tanda mereka bertemu.'},
      {oleh:'kila',rasa:'heran',kata:'Bismillah. Roda kecil dan roda besar, kapan tandanya jatuh di tempat yang sama?'}
    ]},
    {jenis:'jelajah',ke:'roda',kata:'Ajak Kila ke pita panjang di bawah kedua roda.'},
    {jenis:'coba',id:'jejak',tempat:'roda',tugas:'Pasang pasak di tempat pertama dua lubang sejajar.',
      buka:[
        {oleh:'tera',kata:'Setiap putaran penuh, roda melubangi pita satu kali. Pasaknya punya dua kaki, satu untuk tiap roda.'},
        {oleh:'tera',rasa:'semangat',kata:'Dugaanku, lubangnya baru sejajar kalau kedua angka roda dikalikan. Kita uji, yuk!'}
      ],
      soal:bervarian(roda,jejak),
      tutup:[
        {oleh:'tera',rasa:'malu',kata:'Ternyata lebih cepat dari dugaanku. Aku keliru, jejak di pita yang benar.'},
        {oleh:'kila',rasa:'senang',kata:'Terima kasih sudah mau memeriksa, Tera. Lihat, lacinya terbuka!'}
      ]},
    {jenis:'jelajah',ke:'laci',kata:'Ajak Kila melihat isi laci.'},
    {jenis:'coba',id:'petak',tempat:'laci',tugas:'Temukan semua bentuk persegi panjang dari seluruh keping.',
      buka:[
        {oleh:'tera',kata:'Kotak ini dikunci bayangan. Tiap bingkai minta satu bentuk yang berbeda, dan semua keping harus ikut.'},
        {oleh:'kila',rasa:'tenang',kata:'Pakai cahayaku. Ini titipan Allah, memang untuk dipakai menolong.'}
      ],
      soal:bervarian(isi,petak),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Bentuk yang diputar bayangannya menumpuk, jadi cukup dihitung satu kali.'}]},
    {jenis:'tanda',tempat:'laci'},
    {jenis:'cerita',id:'tutup',tempat:'laci',kata:[
      {oleh:'tera',rasa:'heran',kata:'Isinya cakram filter cahaya. Garis baginya macam-macam, tetapi bingkainya sama besar.'},
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah. Insya Allah cakram ini cocok untuk jendela observatorium.'}
    ]}
  ]
}
