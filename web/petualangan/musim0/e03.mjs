// E03 · Lentera di Bukit Tenda. Mengikuti perubahan jumlah dan memilih tambah atau kurang sampai 10.
import {wadah,bervarian} from '../logika.mjs'
import {ucap} from '../../ucapan.mjs'

const Kata=n=>ucap(n)[0].toUpperCase()+ucap(n).slice(1)
const kalimat=(a,b)=>`${Kata(a)} ${b<a?'dikurangi':'ditambah'} ${ucap(Math.abs(b-a))}, jadi ${ucap(b)}.`
const warna=['kuning','jingga','merah','hijau','biru','ungu','putih']
const lentera=Object.fromEntries(Array.from({length:10},(_,i)=>['lentera'+(i+1),
  {rupa:'lentera',nilai:1,warna:warna[i%7],nama:'lentera '+warna[i%7]}]))
const semua=Object.keys(lentera)

// Lentera hangat mengangkat kain tenda. Kurang membuatnya rebah, kelebihan membuatnya melayang.
const tenda=({awal:n,tegak:t})=>{
  const lewat=(r,s,dari,ke,id)=>{
    const slot=r.kosong(ke)
    s.b[id]=[ke,slot]
    return [{jenis:'pindah',benda:id,dari,ke,slot}]
  }
  return wadah({
    benda:lentera,
    wadah:{rak:{nama:'lentera yang menunggu',muat:10},tenda:{nama:'tali atap tenda',muat:10}},
    letak:{tenda:semua.slice(0,n),rak:semua.slice(n)},
    tekan:{
      tambah:{rupa:'tombol',label:'+',nama:'gerbang tambah',
        jalan:(r,s)=>r.banyak('rak')?lewat(r,s,'rak','tenda',r.isi('rak')[0]):'Semua lentera sudah ada di tenda.'},
      kurang:{rupa:'tombol',label:'−',nama:'gerbang kurang',
        jalan:(r,s)=>r.banyak('tenda')?lewat(r,s,'tenda','rak',r.isi('tenda').at(-1)):'Tidak ada lentera lagi di tenda.'},
      pintu:{rupa:'tuas',nama:'tali pintu tenda',jalan(r,s){
        const ada=r.banyak('tenda')
        if(ada!==t)return ada<t?'Pintunya masih tertutup kain tenda.':'Pintunya terlalu tinggi. Kila tidak sampai.'
        s.a.pintu=1
        return [{jenis:'pintu'}]
      }}
    },
    baca:r=>({lentera:r.banyak('tenda'),angkat:r.banyak('tenda')-t,pintu:r.alat('pintu')||0}),
    beres:r=>r.alat('pintu')===1,
    umpan(r,kejadian){
      const ada=r.banyak('tenda'),naik=kejadian.some(k=>k.ke==='tenda')
      if(r.alat('pintu'))return {nada:'pas',kata:'Pintunya terbuka! '+kalimat(n,t)}
      if(ada===t)return {nada:'maju',kata:'Tendanya berdiri tegak. Pintunya kelihatan!'}
      if(ada>t)return {nada:'lebih',kata:naik?`Wah, ${ucap(ada)} lentera! Tendanya melayang.`:`${Kata(ada)} lentera. Tendanya turun, tetapi masih melayang.`}
      if(!ada)return {nada:'kurang',kata:'Semua lentera turun. Tendanya rebah di rumput.'}
      return {nada:naik?'maju':'kurang',kata:`${Kata(ada)} lentera. Tendanya ${naik?'naik sedikit':'makin turun'}.`}
    },
    langkah(r){
      const ada=r.banyak('tenda')
      return {jenis:'tekan',alat:ada===t?'pintu':ada<t?'tambah':'kurang'}
    },
    petunjuk(r){
      const ada=r.banyak('tenda')
      return [
        ...(ada===t?['Tendanya sudah tegak. Apa yang bisa dibuka?','Lihat tali di pintu tenda.']
          :ada<t?['Tendanya belum tegak. Lenteranya terlalu sedikit atau terlalu banyak?','Lihat gerbang mana yang membuat tenda naik.']
          :['Tendanya melayang. Lenteranya terlalu sedikit atau terlalu banyak?','Lihat gerbang mana yang membuat tenda turun.']),
        'Lihat, seperti ini.'
      ]
    }
  })
}

// Rombongan berjalan lewat satu gerbang. Papan tanda dan rodanya menentukan siapa yang ikut atau tinggal.
const pawai=({tegak:n,jembatan:m})=>{
  const tanda=m<n?1:0,ubah=Math.abs(m-n)
  // Lentera ke-1 sampai ke-n di barisan ini adalah rombongannya, baik sebelum maupun sesudah berjalan.
  const barisan=r=>['tenda','jembatan','gerbang'].flatMap(w=>r.isi(w))
  const kunci=()=>'Lentera mau berjalan bersama. Atur gerbangnya dulu, yuk.'
  const tata=(s,letak)=>Object.entries(letak).flatMap(([ke,isi])=>isi.flatMap((benda,slot)=>{
    const [dari]=s.b[benda]
    s.b[benda]=[ke,slot]
    return dari===ke?[]:[{jenis:'pindah',benda,dari,ke,slot}]
  }))
  const soal=wadah({
    benda:lentera,
    wadah:{
      tenda:{nama:'rombongan lentera',muat:10,kunci},
      gerbang:{nama:'lentera di dekat gerbang',muat:10,kunci},
      jembatan:{nama:'gantungan jembatan',muat:10,kunci}
    },
    letak:{tenda:semua.slice(0,n),gerbang:semua.slice(n)},
    alat:{
      tanda:{rupa:'tuas',nama:'papan tanda',label:['+','−'],min:0,max:1,awal:1-tanda},
      banyak:{rupa:'roda',nama:'roda gerbang',min:1,max:3,awal:ubah===1?3:1}
    },
    tekan:{jalan:{rupa:'tombol',nama:'bendera jalan',jalan(r,s){
      if(r.banyak('jembatan'))return 'Rombongannya sudah sampai di jembatan.'
      const urut=barisan(r),ke=r.alat('tanda')?n-r.alat('banyak'):n+r.alat('banyak')
      return [{jenis:'pawai',dari:n,ke},...tata(s,{jembatan:urut.slice(0,ke),gerbang:urut.slice(ke)})]
    }}},
    baca(r){
      const k=r.alat('banyak'),kurang=r.alat('tanda')===1,datang=r.banyak('jembatan'),mulai=kurang?n-k:n
      return {rombongan:n,gantungan:m,tanda:kurang?'−':'+',banyak:k,siap:barisan(r).slice(mulai,mulai+k),
        datang,kosong:Math.max(0,m-datang),lebih:Math.max(0,datang-m)}
    },
    beres:r=>r.banyak('jembatan')===m,
    umpan(r){
      const datang=r.banyak('jembatan'),k=r.alat('banyak')
      if(!datang)return {nada:'maju',kata:r.alat('tanda')?`Tanda kurang. ${Kata(k)} lentera siap tinggal di gerbang.`:`Tanda tambah. ${Kata(k)} lentera di gerbang siap ikut.`}
      if(datang===m)return {nada:'pas',kata:'Jembatannya terang! '+kalimat(n,m)}
      return datang<m?{nada:'kurang',kata:`${Kata(datang)} lentera datang. Ada gantungan yang masih kosong.`}
        :{nada:'lebih',kata:`${Kata(datang)} lentera datang. Ada yang tidak kebagian gantungan.`}
    },
    langkah:r=>r.alat('tanda')!==tanda?{jenis:'putar',alat:'tanda',nilai:tanda}
      :r.alat('banyak')!==ubah?{jenis:'putar',alat:'banyak',nilai:ubah}:{jenis:'tekan',alat:'jalan'},
    petunjuk:r=>[
      ...(r.alat('tanda')===tanda&&r.alat('banyak')===ubah?['Gerbangnya sudah siap. Siapa yang mulai berjalan?','Lihat bendera di depan rombongan.']
        :['Mana yang lebih banyak, lentera atau gantungan?','Tanda tambah mengajak teman. Tanda kurang membuat sebagian tinggal.']),
      'Lihat, seperti ini.'
    ]
  })
  // Rodanya berputar terus: sesudah 3 kembali ke 1. Menyentuh gerbang memanggil rombongan pulang,
  // jadi setiap percobaan mulai dari jumlah yang sama.
  return {...soal,aksi(s,a){
    const h=soal.aksi(s,a.alat==='banyak'?{...a,nilai:(a.nilai+2)%3+1}:a),r=soal.pembaca(s)
    if(h.state&&a.jenis==='putar'&&r.banyak('jembatan')){
      const urut=barisan(r)
      h.kejadian.push({jenis:'pulang'},...tata(h.state,{tenda:urut.slice(0,n),gerbang:urut.slice(n)}))
    }
    return h
  }}
}

const angka=[{awal:3,tegak:6,jembatan:4},{awal:8,tegak:5,jembatan:7},{awal:5,tegak:7,jembatan:4}]

export default {
  id:'E03',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'bukit',kata:[
      {oleh:'guru',kata:'Wuuus! Angin di Bukit Tenda kencang sekali.'},
      {oleh:'kila',rasa:'cemas',kata:'Cahayaku bergoyang. Aku takut padam.'},
      {oleh:'tera',rasa:'tenang',kata:'Cahayamu titipan Allah. Kita jaga bersama, ya.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah. Lihat, lentera kecil di sana juga butuh teman!'}
    ]},
    {jenis:'coba',id:'tenda',tempat:'bukit',tugas:'Buat tenda berdiri tegak, lalu buka pintunya.',
      buka:[
        {oleh:'guru',kata:'Lentera yang hangat bisa mengangkat tenda.'},
        {oleh:'guru',kata:'Ada dua gerbang. Ketuk satu, lalu lihat tendanya.'}
      ],
      soal:bervarian(angka,tenda),
      tutup:[{oleh:'kila',rasa:'heran',kata:'Masya Allah! Lentera kecil bisa mengangkat tenda besar.'}]},
    {jenis:'jelajah',ke:'jalan',kata:'Lewat dalam tenda, yuk. Jembatannya ada di belakang.'},
    {jenis:'coba',id:'pawai',tempat:'jalan',terus:{dari:'tenda',peta:{rak:'gerbang'}},tugas:'Antar lentera ke jembatan. Satu gantungan untuk satu lentera.',
      buka:[
        {oleh:'tera',kata:'Jembatannya gelap. Para lentera mau menolong.'},
        {oleh:'guru',kata:'Atur papan tanda dan roda gerbang. Lalu ketuk benderanya.'}
      ],
      soal:bervarian(angka,pawai),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Alhamdulillah, kita bisa lewat. Yang lain menjaga jalan ini.'}]},
    {jenis:'tanda',tempat:'jalan'},
    {jenis:'cerita',id:'tutup',tempat:'jalan',kata:[
      {oleh:'kila',rasa:'tenang',kata:'Anginnya masih kencang, tetapi aku tidak takut lagi.'},
      {oleh:'guru',kata:'Krek, krek! Ada bunyi dari bawah dermaga.'},
      {oleh:'tera',rasa:'heran',kata:'Bunyinya seperti besi yang dilipat-lipat.'},
      {oleh:'kila',rasa:'semangat',kata:'Ada yang terjepit. Ayo kita tolong!'}
    ]}
  ]
}
