// E40 · Cadangan yang tak terlihat. Mencari utuhnya dari sebagian, lalu bertanya: persen dari apa?
import {wadah,bervarian} from '../logika.mjs'

const sasaranIsi=80,bagianSuar=25

/** Pindahan paling sedikit supaya `ke` berisi tepat `sasaran`. Yang berlebih dikembalikan lebih dulu. */
const tepatkan=(r,dari,ke,sasaran)=>{
  const ada=r.isi(ke),ids=[...ada,...r.isi(dari)]
  let baik=null
  for(let m=0;m<2**ids.length;m++){
    const pilih=ids.filter((_,i)=>m>>i&1)
    if(pilih.reduce((n,id)=>n+r.benda(id).nilai,0)!==sasaran)continue
    const beda=[...ada.filter(id=>!pilih.includes(id)).map(id=>({jenis:'pindah',benda:id,ke:dari})),...pilih.filter(id=>!ada.includes(id)).map(id=>({jenis:'pindah',benda:id,ke}))]
    if(!baik||beda.length<baik.length)baik=beda
  }
  return baik?.[0]||null
}
const barang=(awalan,daftar,sifat)=>Object.fromEntries(daftar.map((n,i)=>[awalan+(i+1),{...sifat,nilai:n,label:n+' unit',nama:`${sifat.nama} ${n} unit`}]))

// Panel persen Lipat dan alat ukur stasiun membaca cahaya yang sama. Pita persennya lentur: kalau ujungnya
// ditarik, sepuluh ruasnya merenggang bersama sampai garis di panel bertemu tanda unit di tangki.
const tangki=({penuh,persen,ada,pita:[min,max,langkah],kapsul})=>{
  const benda=barang('kapsul',kapsul,{rupa:'kapsul',nama:'kapsul daya',warna:'kuning'}),sasaran=penuh*sasaranIsi/100
  for(const b of Object.values(benda))b.label=String(b.nilai)
  const isi=r=>ada+r.jumlah('tangki'),garis=(r,p)=>r.alat('puncak')*p/100
  return wadah({
    benda,
    wadah:{
      rak:{nama:'rak stasiun',muat:kapsul.length},
      tangki:{nama:'tangki Lipat',terima:(b,r)=>isi(r)+b.nilai<=penuh||'Tangkinya tidak muat lagi. Kapsulnya tertahan di mulut tangki.'}
    },
    letak:{rak:Object.keys(benda)},
    alat:{puncak:{rupa:'geser',nama:'ujung atas pita persen',min,max,langkah}},
    baca:r=>({isi:isi(r),tanda:ada,puncak:r.alat('puncak'),garis:Array.from({length:11},(_,i)=>garis(r,i*10)),garisPanel:garis(r,persen),garisSasaran:garis(r,sasaranIsi),
      cocok:garis(r,persen)===ada,papan:[`Panel Lipat ${persen}%`,`Alat ukur stasiun ${ada} unit`]}),
    beres:r=>r.alat('puncak')===penuh&&isi(r)===sasaran,
    umpan(r,[k]){
      const n=isi(r),s=garis(r,sasaranIsi),p=garis(r,persen),pas=p===ada
      if(pas&&n===s)return {nada:'pas',kata:`Tangki penuhnya ${penuh} unit, dan cahayanya tepat di garis ${sasaranIsi}%!`}
      if(k?.jenis==='putar')return pas?{nada:'maju',kata:`Garis ${persen}% bertemu dengan tanda ${ada} unit.`}
        :{nada:p>ada?'lebih':'maju',kata:`Semua ruasnya bergeser. Garis ${persen}% ada di ${p>ada?'atas':'bawah'} tanda ${ada} unit.`}
      const letak=n===s?`tepat di garis ${sasaranIsi}%`:n>s?`melewati garis ${sasaranIsi}%`:`di bawah garis ${sasaranIsi}%`
      if(!pas)return {nada:'kurang',kata:`Cahayanya ${letak}, tetapi pitanya belum cocok dengan tanda ${ada} unit.`}
      return {nada:n>s?'lebih':k?.ke==='rak'?'kurang':'maju',kata:`Cahayanya sampai ${n} unit, ${letak}.`}
    },
    langkah:r=>r.alat('puncak')===penuh?tepatkan(r,'rak','tangki',sasaran-ada):{jenis:'putar',alat:'puncak',nilai:penuh},
    petunjuk(r){
      if(garis(r,persen)!==ada)return [`Kalau ${persen/10} ruas pita berisi ${ada} unit, berapa isi satu ruas?`,`Tarik ujung pita. Perhatikan jarak garis ${persen}% dari tanda ${ada} unit.`,'Lihat, seperti ini.']
      return isi(r)>sasaran?[`Berapa unit yang melewati garis ${sasaranIsi}%?`,'Kapsul yang berlebih boleh kembali ke rak.','Lihat, seperti ini.']
        :[`Berapa unit lagi dari permukaan cahaya sampai garis ${sasaranIsi}%?`,'Semua ruas pita berisi sama banyak. Hitung ruas yang belum terisi.','Kita masukkan satu kapsul. Lihat, seperti ini.']
    }
  })
}

// Pita yang sama, sekarang ujungnya bisa dikaitkan ke puncak tangki atau ke permukaan daya. Garis 25% ikut
// pindah bersama dasarnya. Suar menyala kalau menerima seperempat dari daya terisi, dengan sel mana pun.
const suar=({penuh,sel})=>{
  const benda=barang('sel',sel,{rupa:'sel',nama:'sel daya',warna:'kuning'}),terisi=penuh*sasaranIsi/100,jatah=terisi*bagianSuar/100
  for(const b of Object.values(benda))b.label=String(b.nilai)
  const dasar=r=>r.alat('kait')?terisi:penuh
  return wadah({
    benda,
    wadah:{tangki:{nama:'tangki Lipat',muat:sel.length},suar:{nama:'tabung suar darurat',muat:sel.length}},
    letak:{tangki:Object.keys(benda)},
    alat:{kait:{rupa:'tuas',nama:'kait ujung pita persen',min:0,max:1,pilihan:['kapasitas penuh','daya terisi']}},
    baca:r=>({terisi,tersisa:r.jumlah('tangki'),keSuar:r.jumlah('suar'),dasar:dasar(r),namaDasar:r.alat('kait')?'Daya terisi':'Kapasitas penuh',garisSuar:dasar(r)*bagianSuar/100,
      nyala:Math.min(100,Math.floor(r.jumlah('suar')*100/jatah)),silau:r.jumlah('suar')>jatah,papan:[`Kapasitas penuh ${penuh} unit`,`Daya terisi ${terisi} unit`]}),
    beres:r=>r.jumlah('suar')===jatah,
    umpan(r,[k]){
      const n=r.jumlah('suar'),sisa=r.jumlah('tangki')
      if(n===jatah)return {nada:'pas',kata:`Suarnya menyala penuh, dan Lipat masih menyimpan ${sisa} unit!`}
      if(k?.jenis==='putar')return {nada:'maju',kata:r.alat('kait')?`Ujung pita turun ke permukaan daya. Garis ${bagianSuar}% ikut turun.`:`Ujung pita naik ke puncak tangki. Garis ${bagianSuar}% ikut naik.`}
      if(!sisa)return {nada:'lebih',kata:'Semua daya pindah ke suar. Mesin Lipat berhenti berdengung.'}
      if(n*100===penuh*bagianSuar)return {nada:'lebih',kata:`Suarnya menerima ${bagianSuar}% dari tangki penuh. Padahal tangkinya sekarang tidak penuh.`}
      if(n>jatah)return {nada:'lebih',kata:`Suarnya menyilaukan, dan daya Lipat tinggal ${sisa} unit.`}
      return n?{nada:'maju',kata:`Suarnya berkedip redup. Isinya baru ${n} unit.`}:{nada:'kurang',kata:'Tabung suarnya kosong lagi.'}
    },
    langkah:r=>r.alat('kait')?tepatkan(r,'tangki','suar',jatah):{jenis:'putar',alat:'kait',nilai:1},
    petunjuk(r){
      if(!r.alat('kait'))return ['Seratus persen di pita ini menunjuk apa?','Lihat kedua tanda di tangki. Mana yang menunjukkan daya milik Lipat sekarang?','Kita pindahkan ujung pitanya. Lihat, seperti ini.']
      return r.jumlah('suar')>jatah?[`Berapa unit yang melewati garis ${bagianSuar}% di tabung suar?`,'Sel yang berlebih boleh kembali ke tangki.','Lihat, seperti ini.']
        :[`${bagianSuar}% sama dengan pecahan berapa?`,'Bayangkan daya terisi dibagi menjadi empat bagian yang sama besar.','Kita pindahkan satu sel. Lihat, seperti ini.']
    }
  })
}

const angka=[
  {penuh:150,persen:60,ada:90,pita:[100,200,10],kapsul:[40,20,10,5,5],sel:[40,30,20,10,10,10]},
  {penuh:200,persen:40,ada:80,pita:[100,300,20],kapsul:[60,50,40,20,10,10],sel:[50,40,30,20,10,10]},
  {penuh:250,persen:60,ada:150,pita:[150,350,20],kapsul:[40,30,20,20,10],sel:[60,50,30,30,20,10]}
]

export default {
  id:'E40',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'stasiun',kata:[
      {oleh:'tera',kata:'Stasiun ini berbagi daya untuk semua kapal. Setiap kapal mengisi sampai 80%, supaya yang lain kebagian.'},
      {oleh:'lipat',rasa:'malu',kata:'Panelku macet sejak badai. Yang tertulis hanya persen, bukan ukuran tangki penuhnya.'},
      {oleh:'kila',rasa:'tenang',kata:'Kalau begitu, kita cari ukuran penuhnya. Bismillah.'}
    ]},
    {jenis:'coba',id:'tangki',tempat:'stasiun',tugas:'Cocokkan pita persen dengan tangki, lalu isi cahayanya sampai garis 80%.',
      buka:[
        {oleh:'guru',kata:'Panel Lipat membaca persen, alat ukur stasiun membaca unit. Keduanya mengukur cahaya yang sama.'},
        {oleh:'tera',kata:'Pita persen ini lentur. Tarik ujung atasnya, semua garisnya ikut merenggang.'}
      ],
      soal:bervarian(angka,tangki),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Kita cuma tahu sebagian, tetapi bisa menemukan utuhnya!'},
        {oleh:'lipat',rasa:'tenang',kata:'Cukup sampai di garis ini. Sisanya untuk kapal lain yang lewat.'}
      ]},
    {jenis:'jelajah',ke:'mesin',kata:'Kabel suar darurat berujung di ruang mesin. Ajak Kila masuk.'},
    {jenis:'coba',id:'suar',tempat:'mesin',tugas:'Sisihkan 25% dari daya yang sudah terisi untuk suar darurat.',
      buka:[
        {oleh:'lipat',rasa:'tenang',kata:'Aku mau memberikan 25% dari daya yang kupunya sekarang.'},
        {oleh:'tera',rasa:'heran',kata:'Di tangki ada dua tanda. Seratus persennya yang mana?'},
        {oleh:'guru',kata:'Kaitkan ujung pita ke salah satu tanda, lalu seret sel daya ke tabung suar.'}
      ],
      soal:bervarian(angka,suar),
      tutup:[
        {oleh:'tera',rasa:'senang',kata:'Persennya sama, hasilnya bisa berbeda. Jadi selalu tanyakan: persen dari apa?'},
        {oleh:'lipat',rasa:'senang',kata:'Dayaku berkurang, tetapi aku tidak merasa kekurangan. Aneh, ya?'}
      ]},
    {jenis:'tanda',tempat:'mesin'},
    {jenis:'jelajah',ke:'stasiun',kata:'Suar darurat sudah menyala. Ajak Kila mendekati radionya.'},
    {jenis:'cerita',id:'tutup',tempat:'stasiun',kata:[
      {oleh:'guru',kata:'Radio berdesis. “Assalamu’alaikum. Kami masih di luar pelabuhan. Bisakah kalian menunjukkan jalan?”'},
      {oleh:'kila',rasa:'semangat',kata:'Wa’alaikumussalam! Alhamdulillah, suara kalian sampai. Tunggu kami, ya.'},
      {oleh:'lipat',rasa:'tenang',kata:'Mereka mempercayakan jalan pulangnya kepada kita. Itu amanah.'},
      {oleh:'tera',rasa:'semangat',kata:'Mereka harus lewat pintu pasang. Aku periksa dulu jadwal airnya.'}
    ]}
  ]
}
