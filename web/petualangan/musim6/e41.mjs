// E41 · Pintu pasang. Kapal dan air berjalan di satu garis waktu yang bisa dijeda, dijalankan dan diputar mundur.
import {wadah,bervarian} from '../logika.mjs'

const pukul=m=>`${Math.floor(m/60)}.${String(m%60).padStart(2,'0')}`
const km=m=>String(m/1000).replace('.',',')+' km'
/** Letak kapal dalam meter, dihitung tiap menit. Lajunya km per jam, jadi meter per menitnya selalu bulat. */
const pelayaran=({mulai,jarak,laju})=>{
  const perMenit=laju*1000/60
  return {tiba:mulai+jarak/perMenit,letak:t=>Math.min(jarak,(t-mulai)*perMenit)}
}
const catat=(s,baru,sama)=>{s.a.catatan=[...s.a.catatan.filter(c=>!sama(c)),baru].slice(-3)}

// Bendera adalah ramalan anak. Waktu hanya berjalan sampai bendera itu, lalu kapal terlihat masih di jalan
// atau sudah menunggu. Memindahkan bendera memutar waktu kembali ke awal.
const tiba=p=>{
  const {mulai,jarak,laju}=p,{tiba:sampai,letak}=pelayaran(p),akhir=mulai+60
  const dasar=wadah({
    alat:{bendera:{rupa:'jam',nama:'bendera waktu tiba',min:mulai,max:akhir,langkah:5,mentok:'Bendera hanya bisa dipasang di sepanjang garis waktu.'}},
    tekan:{
      jalan:{rupa:'tombol',nama:'jalankan waktu',jalan(r,s){
        const b=r.alat('bendera')
        if(b===mulai)return 'Benderanya masih di waktu berangkat.'
        if(r.alat('kini')===b)return 'Waktunya sudah sampai di bendera.'
        s.a.kini=b
        catat(s,{menit:b-mulai,meter:letak(b)},c=>c.menit===b-mulai)
        return [{jenis:'jalan',dari:mulai,ke:b}]
      }},
      mundur:{rupa:'tombol',nama:'putar waktu ke awal',jalan(r,s){
        if(r.alat('kini')===mulai)return 'Waktunya memang masih di awal.'
        const dari=r.alat('kini')
        s.a.kini=mulai
        return [{jenis:'mundur',dari,ke:mulai}]
      }}
    },
    baca(r){
      const kini=r.alat('kini'),b=r.alat('bendera')
      return {akhir,kini,bendera:b,pukulKini:pukul(kini),pukulBendera:pukul(b),letak:letak(kini),sisa:jarak-letak(kini),menunggu:Math.max(0,kini-sampai),
        letakPerMenit:Array.from({length:akhir-mulai+1},(_,i)=>letak(mulai+i)),catatan:r.alat('catatan'),papan:[`Berangkat ${pukul(mulai)}`,`Jarak ${km(jarak)}`,`Kecepatan ${laju} km/jam`]}
    },
    beres:r=>r.alat('kini')===sampai&&r.alat('bendera')===sampai,
    umpan(r,kejadian){
      const kini=r.alat('kini'),lama=kini-mulai,sisa=jarak-letak(kini)
      if(kini===mulai)return kejadian[0]?.jenis==='putar'?{nada:'maju',kata:`Benderanya terpasang di pukul ${pukul(r.alat('bendera'))}. Waktunya masih dijeda.`}
        :{nada:'kurang',kata:'Waktunya mundur. Kapalnya kembali ke tempat berangkat.'}
      if(kini===sampai)return {nada:'pas',kata:`Pukul ${pukul(kini)}, kapalnya menyentuh gerbang!`}
      return sisa?{nada:'kurang',kata:`Dalam ${lama} menit kapalnya menempuh ${km(letak(kini))}. Gerbangnya masih ${km(sisa)} di depan.`}
        :{nada:'lebih',kata:`Kapalnya sudah lebih dulu sampai. Ia menunggu ${kini-sampai} menit di depan gerbang.`}
    },
    langkah:r=>r.alat('bendera')===sampai?{jenis:'tekan',alat:'jalan'}:{jenis:'putar',alat:'bendera',nilai:sampai},
    petunjuk(r){
      if(r.alat('bendera')===sampai)return ['Benarkah kapalnya tiba pada waktu itu?','Jalankan waktunya, lalu lihat di mana kapal berhenti.','Kita jalankan. Lihat, seperti ini.']
      return ['Dalam satu jam kapal ini bisa menempuh berapa km? Jaraknya sekarang berapa?','Jalankan sebentar, lalu lihat berapa km yang ditempuh dalam beberapa menit.','Kita geser benderanya. Lihat, seperti ini.']
    }
  })
  return {
    ...dasar,
    awal(){const s=dasar.awal();s.a.kini=mulai;s.a.catatan=[];return s},
    aksi(s,a){
      const h=dasar.aksi(s,a)
      if(h.state&&a.jenis==='putar'&&s.a.kini!==mulai){h.state.a.kini=mulai;h.kejadian.push({jenis:'mundur',dari:s.a.kini,ke:mulai})}
      return h
    }
  }
}

// Satu manik waktu menggerakkan kapal dan air bersama-sama. Mengubah katup mengembalikan waktu ke awal dan
// air ke waduk, jadi setiap percobaan selalu mulai dari bak kosong. Luapan ditampung selokan, bukan hilang.
const bak=p=>{
  const {mulai,jarak,isi:penuh,pipa}=p,{tiba:sampai,letak}=pelayaran(p),lama=sampai-mulai,ids=pipa.map((_,i)=>'katup'+(i+1))
  const debit=r=>ids.reduce((n,id,i)=>n+(r.alat(id)?pipa[i]:0),0),masuk=(r,t)=>debit(r)*(t-mulai)
  const sah=Array.from({length:2**ids.length},(_,m)=>ids.map((_,i)=>m>>i&1)).filter(k=>k.reduce((n,b,i)=>n+b*pipa[i],0)*lama===penuh)
  const tibaDi=(r,s)=>{const katup=ids.map(id=>r.alat(id));catat(s,{katup,debit:debit(r),masuk:masuk(r,sampai)},c=>c.katup.join()===katup.join())}
  const dasar=wadah({
    alat:{
      ...Object.fromEntries(ids.map((id,i)=>[id,{rupa:'katup',nama:`katup pipa ${pipa[i]} liter per menit`,min:0,max:1,debit:pipa[i]}])),
      waktu:{rupa:'jam',nama:'manik garis waktu',min:mulai,max:sampai,langkah:5}
    },
    tekan:{
      jalan:{rupa:'tombol',nama:'jalankan waktu',jalan(r,s){
        const dari=r.alat('waktu')
        if(dari===sampai)return 'Kapalnya sudah di gerbang. Putar dulu waktunya mundur.'
        s.a.waktu=sampai
        tibaDi(r,s)
        return [{jenis:'jalan',dari,ke:sampai}]
      }},
      mundur:{rupa:'tombol',nama:'putar waktu ke awal',jalan(r,s){
        const dari=r.alat('waktu')
        if(dari===mulai)return 'Waktunya memang masih di awal.'
        s.a.waktu=mulai
        return [{jenis:'mundur',dari,ke:mulai}]
      }}
    },
    baca(r){
      const kini=r.alat('waktu'),d=debit(r),titik=t=>({letak:letak(t),air:Math.min(penuh,masuk(r,t)),tumpah:Math.max(0,masuk(r,t)-penuh)}),x=titik(kini),kurang=penuh-x.air
      return {...x,tiba:sampai,lama,kini,pukulKini:pukul(kini),pukulTiba:pukul(sampai),penuh,debit:d,kurang,sisa:jarak-x.letak,sampai:kini===sampai,menunggu:kini===sampai&&kurang?d?Math.ceil(kurang/d):null:0,
        perMenit:Array.from({length:lama+1},(_,i)=>titik(mulai+i)),catatan:r.alat('catatan'),banyakCara:sah.length,papan:[`Bak ${penuh} liter`,`Berangkat ${pukul(mulai)}`,`Tiba ${pukul(sampai)}`]}
    },
    beres:r=>r.alat('waktu')===sampai&&masuk(r,sampai)===penuh,
    umpan(r,kejadian){
      const kini=r.alat('waktu'),d=debit(r),n=masuk(r,kini),[k]=kejadian
      if(k?.jenis==='putar'&&k.alat!=='waktu')return {nada:k.ke?'maju':'kurang',kata:!d?'Semua katup tertutup. Tidak ada air yang mengalir.':`Katupnya ${k.ke?'terbuka':'tertutup'}. Sekarang mengalir ${d} liter per menit.`}
      if(kini===mulai)return {nada:'kurang',kata:'Waktunya mundur. Baknya kosong lagi, kapalnya kembali ke tempat berangkat.'}
      if(n>penuh)return {nada:'lebih',kata:`Baknya penuh sebelum kapal datang. Sudah ${n-penuh} liter meluap ke selokan.`}
      if(kini<sampai)return {nada:'maju',kata:`Pukul ${pukul(kini)}, ${n?`airnya ${n} liter`:'baknya masih kosong'} dan kapalnya masih ${km(jarak-letak(kini))} dari gerbang.`}
      if(n===penuh)return {nada:'pas',kata:'Airnya menyentuh garis penuh tepat ketika kapal sampai!'}
      if(!d)return {nada:'kurang',kata:'Kapalnya sudah datang, tetapi baknya masih kosong.'}
      const w=(penuh-n)/d
      return {nada:'kurang',kata:`Kapalnya sudah datang, airnya baru ${n} liter. Ia harus menunggu ${Number.isInteger(w)?w:'hampir '+Math.ceil(w)} menit lagi.`}
    },
    langkah(r){
      const beda=sah.map(k=>ids.flatMap((id,i)=>r.alat(id)===k[i]?[]:[{jenis:'putar',alat:id,nilai:k[i]}])).sort((x,y)=>x.length-y.length)[0]
      return beda[0]||{jenis:'tekan',alat:'jalan'}
    },
    petunjuk:r=>debit(r)*lama===penuh
      ?['Apakah aliran ini sudah cukup?','Jalankan waktunya. Perhatikan air dan kapal bersama-sama.','Kita jalankan. Lihat, seperti ini.']
      :['Berapa liter yang harus masuk setiap menit supaya baknya penuh tepat waktu?','Lihat garis waktu. Airnya mengalir sejak kapal berangkat sampai kapal tiba.','Kita ubah satu katup. Lihat, seperti ini.']
  })
  return {
    ...dasar,
    awal(){const s=dasar.awal();s.a.catatan=[];return s},
    aksi(s,a){
      const h=dasar.aksi(s,a)
      if(!h.state||a.jenis!=='putar')return h
      if(a.alat==='waktu'){if(h.state.a.waktu===sampai)tibaDi(dasar.pembaca(s),h.state)}
      else if(s.a.waktu!==mulai){h.state.a.waktu=mulai;h.kejadian.push({jenis:'mundur',dari:s.a.waktu,ke:mulai})}
      return h
    }
  }
}

const jam=(j,m)=>j*60+m
const angka=[
  {mulai:jam(17,10),jarak:3000,laju:6,isi:600,pipa:[12,8,10]},
  {mulai:jam(16,45),jarak:4000,laju:12,isi:300,pipa:[9,15,6]},
  {mulai:jam(18,20),jarak:6000,laju:9,isi:720,pipa:[14,10,8]}
]

export default {
  id:'E41',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'menara',kata:[
      {oleh:'tera',kata:'Pintu pasang mengangkat kapal dengan air. Kalau baknya belum penuh, kapalnya tidak bisa masuk.'},
      {oleh:'kila',rasa:'cemas',kata:'Mereka sudah lama di luar sana. Bismillah, jangan sampai menunggu lagi.'},
      {oleh:'tera',rasa:'malu',kata:'Dulu aku suka bilang “sebentar lagi”, padahal belum menghitung. Kali ini kita hitung.'}
    ]},
    {jenis:'coba',id:'tiba',tempat:'menara',tugas:'Pasang bendera di waktu kapal tiba, lalu jalankan waktunya.',
      buka:[
        {oleh:'guru',kata:'Garis waktu ini sedang dijeda. Geser benderanya, lalu tekan tombol jalan.'},
        {oleh:'tera',kata:'Jarak dan kecepatannya tertulis di papan. Kapan kapal itu menyentuh gerbang?'}
      ],
      soal:bervarian(angka,tiba),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Sekarang aku bisa memberi tahu mereka, jam berapa kita menyambut.'},
        {oleh:'tera',rasa:'tenang',kata:'Menunggu terasa lebih ringan kalau tahu sampai kapan.'}
      ]},
    {jenis:'jelajah',ke:'bak',kata:'Baknya harus siap sebelum itu. Ajak Kila turun ke pintu pasang.'},
    {jenis:'coba',id:'bak',tempat:'bak',tugas:'Atur katup supaya bak tepat penuh saat kapal tiba.',
      buka:[
        {oleh:'guru',kata:'Setiap pipa mengalir dengan debit sendiri. Buka katup yang kamu pilih, lalu jalankan waktu.'},
        {oleh:'tera',rasa:'cemas',kata:'Kalau airnya kurang, kapalnya menunggu. Kalau berlebih, airnya meluap.'},
        {oleh:'lipat',rasa:'tenang',kata:'Belum pas juga tidak apa-apa. Waktunya masih bisa diputar mundur.'}
      ],
      soal:bervarian(angka,bak),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Alhamdulillah. Tidak ada yang menunggu, tidak ada air yang terbuang.'},
        {oleh:'lipat',rasa:'heran',kata:'Lihat, kapalnya naik pelan-pelan. Ternyata air sanggup mengangkat yang sebesar itu.'}
      ]},
    {jenis:'tanda',tempat:'bak'},
    {jenis:'cerita',id:'tutup',tempat:'haluan',kata:[
      {oleh:'tera',rasa:'cemas',kata:'Sesudah gerbang, jalurnya membelok ke balik asteroid. Cahaya enam menara tidak sampai ke sana.'},
      {oleh:'tera',rasa:'heran',kata:'Lipat, dudukan kuningan di haluanmu ini sebenarnya untuk apa?'},
      {oleh:'lipat',rasa:'malu',kata:'Aku tidak tahu. Dari dulu kosong, dan aku tidak pernah tega menutupnya.'},
      {oleh:'guru',kata:'Tera membuka penguncinya. Kila memandangi dudukan itu lama sekali.'}
    ]}
  ]
}
