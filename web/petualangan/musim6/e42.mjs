// E42 · Untuk yang paling akhir pulang. Menguji dua rencana dengan kapal bayangan, lalu Kila menjadi cahaya yang ikut berjalan.
import {wadah,bervarian} from '../logika.mjs'

/** Isi surat. Dibaca Kila dan tertulis di lembar suratnya, jadi sumbernya hanya satu. */
export const surat=['Kalau kaulah yang terakhir, siapa yang menunggumu?','Kami.','Ikuti enam cahaya. Bawalah yang ketujuh agar kami bisa melihatmu pulang.']

const hargaSuar=10,cadangan=15,nomor=['pertama','kedua','ketiga']
const jumlah=d=>d.reduce((n,x)=>n+x,0)

// Meja proyeksi dan laut memakai aturan yang sama. Suar dan kapal bayangan di meja bebas dipindah, sebab daya
// baru terpakai ketika Lipat berangkat. Lipat hanya masuk ke jalur yang sudah dibuktikan bayangannya, jadi
// pelayaran sungguhan tidak pernah buntu.
const rute=({daya,jalur})=>{
  const nama=['A','B'],soket=nama.flatMap(L=>jalur[L].terang.map((_,i)=>`soket${L}${i+1}`))
  const gelap=L=>jalur[L].terang.flatMap((t,i)=>t?[]:[`soket${L}${i+1}`])
  const terpasang=r=>soket.filter(w=>r.banyak(w)).length,bayangan=r=>nama.find(L=>r.di('bayangan')==='jalur'+L)||null
  /** Jalur dan ruas yang sudah ditempuh Lipat, dari nama wadah seperti lautB2. */
  const letak=r=>{const di=r.di('lipat');return di==='pangkal'?{L:null,n:0}:{L:di[4],n:+di[5]}}
  const sisaDi=(r,L,n)=>daya-terpasang(r)*hargaSuar-jumlah(jalur[L].ruas.slice(0,n))*jalur[L].perKm
  /** Bayangan berjalan ruas demi ruas dan berhenti di tikungan gelap atau ketika dayanya habis. */
  const coba=(r,L)=>{
    const {ruas,terang,perKm}=jalur[L],titik=[{km:0,sisa:sisaDi(r,L,0)}],hasil=(henti,sebab)=>({titik,henti,sebab,sisa:titik.at(-1).sisa})
    for(let n=1;n<=ruas.length;n++){
      if(sisaDi(r,L,n)<0)return hasil(n,'habis')
      titik.push({km:jumlah(ruas.slice(0,n)),sisa:sisaDi(r,L,n),pakai:ruas[n-1]*perKm})
      if(n<ruas.length&&!terang[n-1]&&!r.banyak(`soket${L}${n}`))return hasil(n,'gelap')
    }
    return hasil(null,'')
  }
  const tahan=(r,L)=>{
    if(bayangan(r)!==L)return `Lipat ingin melihat bayangannya menempuh jalur ${L} lebih dulu.`
    const {sebab,sisa}=coba(r,L)
    return sebab==='gelap'?'Bayangannya berhenti di tikungan gelap. Kapal pengangkut tidak akan bisa mengikuti.'
      :sebab?'Bayangannya kehabisan daya di tengah jalan. Lipat belum mau berangkat.'
      :sisa<cadangan?`Bayangannya sampai dengan sisa ${sisa} unit. Cadangannya kurang, jadi Lipat belum mau berangkat.`:''
  }
  const sah=nama.filter(L=>daya-gelap(L).length*hargaSuar-jumlah(jalur[L].ruas)*jalur[L].perKm>=cadangan)
  const kunci=r=>letak(r).n?'Suarnya sudah menyala di laut. Rencananya sedang dijalankan.':''
  const hanya=(rupa,alasan)=>b=>b.rupa===rupa||alasan
  const dasar=wadah({
    benda:{
      ...Object.fromEntries([1,2,3].map(i=>['suar'+i,{rupa:'suar',nilai:hargaSuar,label:hargaSuar+' unit',nama:'suar tambahan'}])),
      bayangan:{rupa:'bayangan',nama:'kapal bayangan'},lipat:{rupa:'lipat',nama:'Lipat'}
    },
    wadah:{
      rak:{nama:'rak suar',muat:3,kunci,terima:hanya('suar','Rak ini untuk suar.')},
      ...Object.fromEntries(soket.map(w=>[w,{nama:`tikungan ${nomor[w[6]-1]} jalur ${w[5]} di meja`,muat:1,kunci,terima:hanya('suar','Dudukan itu untuk suar.')}])),
      meja:{nama:'tepi meja proyeksi',muat:1,kunci,terima:hanya('bayangan','Tempat itu untuk kapal bayangan.')},
      ...Object.fromEntries(nama.map(L=>['jalur'+L,{nama:`jalur ${L} di meja proyeksi`,muat:1,kunci,terima:hanya('bayangan','Jalur di meja ini untuk kapal bayangan.')}])),
      pangkal:{nama:'pangkal jalur',muat:1,terima:b=>b.rupa==='lipat'?'Kapal pengangkut ada di belakang. Lipat tidak bisa berputar di sini.':'Itu tempat untuk Lipat.'},
      ...Object.fromEntries(nama.flatMap(L=>jalur[L].ruas.map((_,i,d)=>[`laut${L}${i+1}`,{nama:i<d.length-1?`tikungan ${nomor[i]} jalur ${L}`:`ujung jalur ${L}`,muat:1,terima(b,r){
        if(b.rupa!=='lipat')return 'Itu tempat untuk Lipat.'
        const k=letak(r)
        if(k.L&&k.L!==L)return 'Jalur itu ada di sisi lain asteroid.'
        if(i<k.n)return 'Kapal pengangkut ada di belakang. Lipat tidak bisa berputar di sini.'
        if(i>k.n)return 'Tikungannya dilewati satu per satu, supaya kapal di belakang bisa mengikuti.'
        return k.n?true:tahan(r,L)||true
      }}])))
    },
    letak:{rak:['suar1','suar2','suar3'],meja:['bayangan'],pangkal:['lipat']},
    baca(r){
      const {L,n}=letak(r),B=bayangan(r)
      return {cadangan,hargaSuar,terpasang:terpasang(r),menyala:Object.fromEntries(nama.map(J=>[J,jalur[J].terang.map((t,i)=>t?'menara':r.banyak(`soket${J}${i+1}`)?'suar':'')])),
        jalurBayangan:B,proyeksi:B&&coba(r,B),catatan:r.alat('catatan'),jalurLipat:L,tahap:n,dayaKini:L?sisaDi(r,L,n):daya,tahapPengikut:Math.max(0,n-1),
        papan:[`Daya Lipat ${daya} unit`,...nama.map(J=>`Jalur ${J} ${jumlah(jalur[J].ruas)} km, ${jalur[J].perKm} unit tiap km`),`Satu suar ${hargaSuar} unit`,`Cadangan sedikitnya ${cadangan} unit`]}
    },
    beres:r=>{const {L,n}=letak(r);return !!L&&n===jalur[L].ruas.length&&sisaDi(r,L,n)>=cadangan},
    umpan(r,[k]){
      const {L,n}=letak(r),B=bayangan(r),t=terpasang(r)
      if(L){
        const sisa=sisaDi(r,L,n)
        return n===jalur[L].ruas.length?{nada:'pas',kata:`Lipat sampai dengan sisa ${sisa} unit, dan kapal pengangkut tepat di belakangnya!`}
          :{nada:'maju',kata:`Dayanya tinggal ${sisa} unit. Kapal pengangkut mengikuti dari belakang.`}
      }
      if(!B)return k?.benda==='bayangan'?{nada:'kurang',kata:'Kapal bayangan kembali ke tepi meja.'}
        :t?{nada:'maju',kata:`${t} suar terpasang di meja. Kalau dinyalakan, dayanya terpakai ${t*hargaSuar} unit.`}:{nada:'kurang',kata:'Semua suar kembali ke rak.'}
      const {sebab,sisa}=coba(r,B)
      return sebab==='gelap'?{nada:'kurang',kata:`Di jalur ${B}, bayangannya berhenti di tikungan yang gelap.`}
        :sebab?{nada:'lebih',kata:`Di jalur ${B}, bayangannya kehabisan daya sebelum sampai.`}
        :sisa<cadangan?{nada:'lebih',kata:`Bayangannya sampai di ujung jalur ${B} dengan sisa ${sisa} unit. Lampu cadangannya merah.`}
        :{nada:'maju',kata:`Bayangannya sampai di ujung jalur ${B} dengan sisa ${sisa} unit. Lampu cadangannya hijau.`}
    },
    langkah(r){
      const {L,n}=letak(r),B=bayangan(r)
      if(L)return {jenis:'pindah',benda:'lipat',ke:`laut${L}${n+1}`}
      const J=sah.includes(B)?B:[...sah].sort((x,y)=>gelap(x).filter(w=>!r.banyak(w)).length-gelap(y).filter(w=>!r.banyak(w)).length)[0]
      const kosong=gelap(J).find(w=>!r.banyak(w)),nganggur=soket.find(w=>!gelap(J).includes(w)&&r.banyak(w))
      if(kosong||nganggur)return {jenis:'pindah',benda:r.isi(nganggur||'rak')[0],ke:kosong||'rak'}
      return B===J?{jenis:'pindah',benda:'lipat',ke:`laut${J}1`}:{jenis:'pindah',benda:'bayangan',ke:'jalur'+J}
    },
    petunjuk(r){
      const {L}=letak(r),B=bayangan(r),lihat='Lihat, seperti ini.'
      if(L)return ['Apa yang berubah setiap kali Lipat melewati tikungan?','Lihat dayanya, lalu lihat kapal di belakangnya.','Kita lanjutkan. '+lihat]
      const alasan=B&&tahan(r,B)
      if(B&&!alasan)return ['Apakah sisa dayanya masih di atas garis cadangan?','Bayangannya sudah membuktikan jalur ini. Sekarang giliran Lipat.',lihat]
      if(B&&coba(r,B).sebab==='gelap')return ['Apa yang dibutuhkan kapal untuk melewati tikungan itu?','Cari tikungan yang masih gelap. Tidak semua tikungan perlu suar.',lihat]
      if(B)return ['Apa saja yang memakai daya di jalur ini?','Hitung ruas jalan dan suarnya, lalu bandingkan dengan jalur satunya.',lihat]
      return ['Berapa daya yang habis kalau kita lewat jalur ini, termasuk suarnya?','Lihat panjang jalur dan tikungan yang gelap. Kapal bayangan tidak memakai daya.',lihat]
    }
  })
  return {
    ...dasar,
    awal(){const s=dasar.awal();s.a.catatan={};return s},
    aksi(s,a){
      const h=dasar.aksi(s,a)
      if(!h.state)return h
      // Hanya perjalanan yang sampai yang dicatat, supaya hasil jalur A tetap ada saat suarnya dipindah ke B.
      const r=dasar.pembaca(h.state),B=bayangan(r)
      if(B&&!letak(r).n){const {sebab,sisa}=coba(r,B);if(!sebab)h.state.a.catatan[B]={sisa,suar:terpasang(r),aman:sisa>=cadangan}}
      return h
    }
  }
}

// Celah batu hanya terlihat selama Kila duduk di haluan dan Lipat menjaga celah itu. Kalau pembawa cahaya
// pulang lebih dulu, yang di belakangnya kehilangan jalan. Itulah sebabnya cahaya ini pulang paling akhir.
const pulang=({celah,kapal:banyak})=>{
  const kapal=Array.from({length:banyak},(_,i)=>'kapal'+(i+1)),jaga=Array.from({length:celah},(_,i)=>'celah'+(i+1))
  const tahap=['luar',...Array.from({length:celah-1},(_,i)=>'kolam'+(i+1)),'dermaga']
  const di=(r,id)=>tahap.indexOf(r.di(id)),luar=r=>kapal.filter(id=>r.di(id)!=='dermaga')
  const terpasang=r=>r.di('kila')==='dudukan',terang=r=>terpasang(r)?jaga.indexOf(r.di('lipat'))+1:0
  const untukKila={terima:b=>b.rupa==='kila'||'Itu tempat untuk Kila.'}
  const untukLipat={muat:1,terima:(b,r)=>b.rupa!=='lipat'?'Itu tempat untuk Lipat.':terpasang(r)||'Gelap. Lipat juga belum bisa melihat celahnya.'}
  const untukKapal=n=>({terima(b,r,id){
    if(b.rupa!=='kapal')return 'Itu tempat untuk kapal pengangkut.'
    const beda=n-di(r,id)
    return beda<0?'Celahnya sempit. Kapal pengangkut tidak bisa berputar di sini.':beda>1?'Celahnya dilewati satu per satu.':terang(r)===n||'Gelap. Kapal pengangkut tidak melihat celahnya.'
  }})
  return wadah({
    benda:{kila:{rupa:'kila',nama:'Kila'},lipat:{rupa:'lipat',nama:'Lipat'},...Object.fromEntries(kapal.map((id,i)=>[id,{rupa:'kapal',nama:'kapal pengangkut'+(banyak>1?' '+nomor[i]:'')}]))},
    wadah:{
      mesin:{nama:'ruang mesin',muat:1,...untukKila},geladak:{nama:'geladak',muat:1,...untukKila},dudukan:{nama:'dudukan kuningan di haluan',muat:1,...untukKila},
      ...Object.fromEntries(jaga.map((w,i)=>[w,{nama:'celah '+nomor[i],...untukLipat}])),sandar:{nama:'tempat Lipat bersandar',...untukLipat},
      ...Object.fromEntries(tahap.map((w,n)=>[w,{nama:n===celah?'dermaga':n?'air tenang sesudah celah '+nomor[n-1]:'mulut teluk',muat:banyak,...untukKapal(n)}]))
    },
    letak:{mesin:['kila'],celah1:['lipat'],luar:kapal},
    tekan:{segel:{rupa:'tombol',nama:'segel surat',jalan(r,s){
      if(r.alat('surat'))return 'Suratnya sudah terbuka.'
      if(luar(r).length)return 'Surat ini untuk yang paling akhir pulang. Masih ada yang di luar.'
      if(r.di('lipat')!=='sandar')return 'Kita sendiri belum sampai. Rapatkan Lipat dulu.'
      if(!terpasang(r))return 'Terlalu gelap untuk membaca. Kila belum duduk di haluan.'
      s.a.surat=1
      return [{jenis:'surat'}]
    }}},
    baca:r=>({terpasang:terpasang(r),terang:terang(r),letakKila:r.di('kila'),letakLipat:r.di('lipat'),tahapKapal:kapal.map(id=>di(r,id)),celah,diLuar:luar(r).length,
      cadangan:cadangan-3*jumlah(kapal.map(id=>di(r,id))),semuaPulang:!luar(r).length&&r.di('lipat')==='sandar',surat:!!r.alat('surat')}),
    beres:r=>r.alat('surat')===1,
    umpan(r,[k]){
      const sisa=luar(r).length,n=terang(r)
      if(r.alat('surat'))return {nada:'pas',kata:'Segelnya terbuka. Suratnya sampai kepada yang paling akhir pulang!'}
      if(k?.benda==='kila')return terpasang(r)?{nada:'maju',kata:n?'Klik. Dudukannya pas untuk Kila, dan celah di depan Lipat menjadi terang.':'Klik. Haluan Lipat terang lagi.'}
        :{nada:'kurang',kata:r.di('kila')==='geladak'?'Kila sampai di geladak. Dudukan di haluan masih kosong.':'Kila kembali ke ruang mesin. Haluannya gelap.'}
      if(k?.benda==='lipat'){
        if(n)return kapal.some(id=>di(r,id)===n-1)?{nada:'maju',kata:`Cahaya Kila berpindah ke celah ${nomor[n-1]}. Batu-batunya terlihat jelas.`}:{nada:'lebih',kata:`Cahaya Kila sudah di celah ${nomor[n-1]}. Kapal pengangkut tertinggal dalam gelap.`}
        return sisa?{nada:'lebih',kata:'Lipat merapat, dan celahnya gelap lagi. Masih ada yang di luar.'}:{nada:'maju',kata:'Semua sudah merapat, dan Lipat yang paling akhir. Berarti surat itu untuk kalian.'}
      }
      if(r.di(k?.benda)==='dermaga')return {nada:'maju',kata:sisa?'Satu kapal pengangkut merapat. Yang lain masih menunggu cahaya.':'Kapal pengangkut merapat di dermaga. Tinggal Lipat yang masih di luar.'}
      return {nada:'maju',kata:'Kapal pengangkut melewati celah, mengikuti cahaya Kila.'}
    },
    langkah(r){
      if(!terpasang(r))return {jenis:'pindah',benda:'kila',ke:'dudukan'}
      const n=terang(r),bisa=luar(r).find(id=>di(r,id)===n-1)
      if(bisa)return {jenis:'pindah',benda:bisa,ke:tahap[n]}
      if(luar(r).length)return {jenis:'pindah',benda:'lipat',ke:jaga[Math.min(...luar(r).map(id=>di(r,id)))]}
      return r.di('lipat')==='sandar'?{jenis:'tekan',alat:'segel'}:{jenis:'pindah',benda:'lipat',ke:'sandar'}
    },
    petunjuk(r){
      const lihat='Lihat, seperti ini.'
      if(!terpasang(r))return ['Di mana cahaya Kila paling berguna sekarang?','Lihat dudukan kecil di haluan Lipat. Ukurannya seperti alas Kila.','Kita antar Kila. '+lihat]
      if(luar(r).length)return ['Siapa yang masih membutuhkan cahaya?','Kapal pengangkut hanya bisa melewati celah yang sedang dijaga Lipat.',lihat]
      return r.di('lipat')==='sandar'?['Untuk siapa surat ini ditulis?','Baca tulisan di amplopnya. Sekarang semua sudah di dermaga.','Kita buka segelnya. '+lihat]
        :['Siapa yang belum pulang?','Lihat dermaganya. Masih ada satu tempat yang kosong.','Kita rapatkan Lipat. '+lihat]
    }
  })
}

const A={ruas:[1,2,1],terang:[0,0],perKm:15},B={ruas:[2,2,1],terang:[0,1],perKm:12}
const angka=[
  {daya:90,jalur:{A,B},celah:2,kapal:1},
  {daya:100,jalur:{A,B},celah:3,kapal:1},
  {daya:110,jalur:{A:{...A,perKm:16},B:{ruas:[3,2,1],terang:[0,1],perKm:15}},celah:2,kapal:2}
]
const kutip=t=>`“${t}”`

export default {
  id:'E42',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'tikungan',kata:[
      {oleh:'tera',kata:'Dari sini ada dua jalur memutari asteroid. Di kedua jalur ada tikungan yang gelap.'},
      {oleh:'lipat',rasa:'tenang',kata:'Dayaku tidak banyak. Sisakan cadangan, ya. Siapa tahu ada yang harus kita tunggu.'},
      {oleh:'kila',rasa:'semangat',kata:'Kapal pengangkut tepat di belakang kita. Bismillah, jangan sampai dia kehilangan jalan.'}
    ]},
    {jenis:'coba',id:'rute',tempat:'tikungan',tugas:'Bandingkan kedua jalur di meja proyeksi, lalu kemudikan Lipat lewat jalur yang aman.',
      buka:[
        {oleh:'guru',kata:'Kapal bayangan mencoba jalur tanpa memakai daya. Suar menerangi tikungan gelap, tetapi suar butuh daya.'},
        {oleh:'tera',rasa:'tenang',kata:'Dulu aku langsung menunjuk yang paling pendek. Sekarang aku mau melihat buktinya dulu.'},
        {oleh:'lipat',rasa:'cemas',kata:'Kalau sisanya kurang dari 15 unit, aku tidak berani berangkat.'}
      ],
      soal:bervarian(angka,rute),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Kita sampai di mulut teluk, dan cadangannya masih utuh.'},
        {oleh:'tera',rasa:'cemas',kata:'Batu-batu di sini terus bergeser. Suar yang diam tidak bisa menunjukkan celahnya.'},
        {oleh:'kila',rasa:'heran',kata:'Kalau cahayanya harus ikut bergerak, siapa yang akan membawanya?'}
      ]},
    {jenis:'jelajah',ke:'mesin',kata:'Kila pergi ke ruang mesin tanpa bicara. Temani dia, ya.'},
    {jenis:'cerita',id:'mengerti',tempat:'mesin',kata:[
      {oleh:'tera',rasa:'heran',kata:'Titik ketujuh di petaku selalu ikut Lipat. Siapa yang selalu ikut Lipat, tetapi bukan menara?'},
      {oleh:'kila',rasa:'heran',kata:'Titik itu… aku?'},
      {oleh:'kila',rasa:'tenang',kata:'Dulu aku takut cahayaku habis kalau dipakai. Padahal ini titipan, supaya yang lain bisa pulang.'},
      {oleh:'kila',rasa:'semangat',kata:'Aku siap. Maukah kamu mengantarku ke haluan?'}
    ]},
    {jenis:'coba',id:'pulang',tempat:'haluan',tugas:'Antar Kila ke haluan, tuntun semua kapal sampai dermaga, lalu buka suratnya.',
      buka:[
        {oleh:'lipat',rasa:'tenang',kata:'Dudukan itu kosong sejak dulu. Kukira ada yang kurang dariku. Ternyata itu tempat untukmu.'},
        {oleh:'guru',kata:'Kapal pengangkut hanya bisa melewati celah yang terang. Gerakkan Lipat untuk membawa cahaya Kila.'}
      ],
      soal:bervarian(angka,pulang),
      tutup:[
        {oleh:'tera',rasa:'tenang',kata:'Sekarang aku mengerti. Yang membawa cahaya pulang paling akhir, supaya tidak ada yang tertinggal.'}
      ]},
    {jenis:'cerita',id:'surat',tempat:'dermaga',kata:[
      {oleh:'kila',rasa:'heran',kata:kutip(surat[0])},
      {oleh:'kila',rasa:'tenang',kata:kutip(surat[1])},
      {oleh:'kila',rasa:'senang',kata:kutip(surat[2])},
      {oleh:'guru',kata:'Di bawahnya ada tanda tangan. Dari semua temanmu di Kota Balok.'}
    ]},
    {jenis:'cerita',id:'ditunggu',tempat:'dermaga',kata:[
      {oleh:'lipat',rasa:'heran',kata:'“Untuk yang paling akhir pulang.” Itu kita, ya?'},
      {oleh:'tera',rasa:'tenang',kata:'Kukira kita yang menunggu mereka. Ternyata selama ini kita yang ditunggu.'}
    ]},
    // Sesudah semua selamat, supaya kalimat tentang kembali kepada Allah tidak terbaca sebagai pertanda Kila akan padam.
    {jenis:'tanda',tempat:'dermaga'},
    {jenis:'jelajah',ke:'bengkel',kata:'Lampu bengkel menyala. Ajak Kila ke pintunya.'},
    {jenis:'cerita',id:'ketukan',tempat:'bengkel',kata:[
      {oleh:'guru',kata:'Tok. Tok. Tok. Tiga ketukan dari balik pintu bengkel.'},
      {oleh:'tera',rasa:'senang',kata:'Dulu aku yang mengetuk tiga kali dari dalam peti. Kila datang, dan perjalanan ini dimulai.'},
      {oleh:'guru',kata:'Kila menjawab dengan tiga kedip.'},
      {oleh:'kila',rasa:'senang',kata:'Assalamu’alaikum. Kami pulang!'}
    ]},
    {jenis:'cerita',id:'lengkap',tempat:'bengkel',kata:[
      {oleh:'tera',rasa:'senang',kata:'Petaku akhirnya lengkap. Enam cahaya yang diam, dan satu yang berjalan menjemput.'},
      {oleh:'lipat',rasa:'tenang',kata:'Dudukanku tidak kosong lagi. Kapan pun kamu mau berlayar, itu tetap tempatmu, Kila.'},
      {oleh:'kila',rasa:'tenang',kata:'Dulu aku berharap cahaya kecilku cukup untuk menolong. Alhamdulillah, ternyata cukup.'},
      {oleh:'kila',rasa:'tenang',kata:'Cahaya ini titipan Allah. Insya Allah terus kujaga, untuk siapa pun yang belum pulang.'}
    ]},
    {jenis:'cerita',id:'tamat',tempat:'dermaga',kata:[
      {oleh:'guru',kata:'Enam garis cahaya dan satu jejak yang bergerak kini menjadi jalan pulang.'},
      {oleh:'guru',kata:'Kalau suatu hari kamu yang pulang paling akhir, ingat surat ini. Ada yang menunggumu.'},
      {oleh:'kila',rasa:'senang',kata:'Terima kasih sudah menemani kami. Alhamdulillah, semua sudah pulang.'},
      {oleh:'guru',kata:'Tamat.'}
    ]}
  ]
}
