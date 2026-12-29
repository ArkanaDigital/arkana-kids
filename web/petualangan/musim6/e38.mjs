// E38 · Tambalan layar surya. Mengambil bagian dari lembar, lalu membaginya menjadi bilah berukuran pecahan.
import {wadah,bervarian} from '../logika.mjs'

const meter=cm=>String(cm/100).replace('.',',')+' meter'
const fpb=(a,b)=>b?fpb(b,a%b):a
/** 18/8 menjadi "2 1/4". */
const campuran=(n,q)=>{
  const f=fpb(n,q),a=n/f,b=q/f,utuh=Math.floor(a/b),sisa=a%b
  return [utuh||'',sisa?`${sisa}/${b}`:''].filter(Boolean).join(' ')
}

// Lembar dilipat seperti akordeon. Hanya lipatan yang garisnya jatuh tepat di batas gosong bisa memisahkan
// bagian utuh tanpa sisa. Panjang dalam cm, dan tiap jumlah lipatan punya kepingannya sendiri.
const pisah=({panjang,utuh:[a,b],lipatan})=>{
  const cm=panjang*100,batas=cm*a/b
  const keping=lipatan.map(n=>Array.from({length:n},(_,i)=>{
    const p=cm/n,dari=i*p,sampai=dari+p,gosong=Math.max(0,sampai-Math.max(batas,dari))
    return {id:`lipat${n}-${i+1}`,ke:i,dari,sampai,gosong,panjang:p,utuh:p-gosong}
  }))
  const semua=Object.fromEntries(keping.flat().map(k=>[k.id,k])),bersih=k=>!k.gosong||!k.utuh
  const kini=r=>keping[r.alat('lipat')]
  const ukur=(r,w,apa)=>r.isi(w).reduce((n,id)=>n+semua[id][apa],0)
  const dasar=wadah({
    benda:Object.fromEntries(Object.values(semua).map(k=>[k.id,{rupa:'lembar',nilai:k.panjang,panjang:k.panjang,gosong:k.gosong,corak:k.gosong+'/'+k.panjang*parseInt(k.id.slice(5)),
      nama:`lipatan ${k.ke+1}, ${meter(k.panjang)}, ${!k.gosong?'utuh':k.utuh?'sebagian gosong':'gosong'}`}])),
    wadah:{meja:{nama:'meja lipat',muat:Math.max(...lipatan)},daur:{nama:'kotak daur ulang'}},
    letak:{meja:keping[0].map(k=>k.id)},
    alat:{lipat:{rupa:'roda',nama:'roda jumlah lipatan',min:0,max:lipatan.length-1,pilihan:lipatan.map(n=>`${n} bagian`)}},
    baca:r=>({cm,batas,bagian:lipatan[r.alat('lipat')],lipatan:kini(r).map(k=>({...k,di:r.di(k.id)})),utuhDiMeja:ukur(r,'meja','utuh'),gosongDiMeja:ukur(r,'meja','gosong'),
      utuhTerbuang:ukur(r,'daur','utuh'),papan:[`Panjang ${panjang} m`,`Utuh ${a}/${b} bagian`]}),
    beres:r=>!ukur(r,'meja','gosong')&&!ukur(r,'daur','utuh'),
    umpan(r,[k]){
      const gosong=ukur(r,'meja','gosong'),buang=ukur(r,'daur','utuh'),n=kini(r)
      if(!gosong&&!buang)return {nada:'pas',kata:`Di meja tinggal ${meter(batas)} lembar yang bersih.`}
      if(k?.jenis==='putar')return {nada:'maju',kata:`Lembarnya terlipat ${n.length} bagian, masing-masing ${meter(cm/n.length)}.${n.every(bersih)?'':' Ada lipatan yang gosongnya hanya sebagian.'}`}
      if(buang)return {nada:gosong?'kurang':'lebih',kata:gosong?'Di meja masih ada yang gosong, padahal bagian utuh ikut terbuang.':'Yang gosong sudah lepas, tetapi ada bagian utuh ikut terbuang.'}
      return {nada:r.banyak('daur')?'maju':'kurang',kata:'Di meja masih ada bagian yang gosong.'}
    },
    langkah(r){
      const n=kini(r)
      if(!n.every(bersih))return {jenis:'putar',alat:'lipat',nilai:keping.findIndex(d=>d.every(bersih))}
      const k=n.find(k=>(r.di(k.id)==='meja')===!!k.gosong)
      return k?{jenis:'pindah',benda:k.id,ke:k.gosong?'daur':'meja'}:null
    },
    petunjuk:r=>kini(r).every(bersih)
      ?['Lipatan mana yang seluruhnya gosong?','Lipatan yang utuh tetap tinggal di meja.','Lihat, seperti ini.']
      :['Label itu membagi lembarnya menjadi berapa bagian sama panjang?','Perhatikan apakah garis lipatan jatuh tepat di batas gosong.','Kita ubah jumlah lipatannya. Lihat, seperti ini.']
  })
  return {
    ...dasar,
    aksi(s,a){
      // Kepingan selalu kembali ke tempat asalnya supaya lembarnya tetap urut.
      const h=dasar.aksi(s,a?.jenis==='pindah'&&a.ke==='meja'&&semua[a.benda]?{...a,slot:semua[a.benda].ke}:a)
      if(h.state&&a.jenis==='putar')h.state.b=Object.fromEntries(keping[h.state.a.lipat].map(k=>[k.id,['meja',k.ke]]))
      return h
    }
  }
}

// Lembar ditarik per meter, bilahnya sepanjang p/q meter. Tarikan yang tidak habis dibagi panjang bilah
// menyisakan potongan kecil, dan karena bahannya pas, satu sisa saja membuat satu celah tetap kosong.
const potong=({panjang,utuh:[a,b],bilah:[p,q],meja})=>{
  const total=panjang*a/b,perlu=total*q/p,pas=p/fpb(p,q)
  const hasil=r=>r.alat('hasil'),jumlah=(d,apa)=>d.reduce((n,h)=>n+h[apa],0)
  const gulungan=r=>total-jumlah(hasil(r),'ulur'),jadi=r=>jumlah(hasil(r).filter(h=>h.pisau===p),'bilah')
  const coba=(ulur,pisau)=>({bilah:Math.floor(ulur*q/pisau),sisa:ulur*q%pisau})
  const buntu=r=>gulungan(r)*q!==(perlu-jadi(r))*p
  const dasar=wadah({
    alat:{
      pisau:{rupa:'roda',nama:'roda jarak pisau',min:1,max:q,awal:p+1,pilihan:Array.from({length:q},(_,i)=>`${i+1}/${q} m`)},
      ulur:{rupa:'geser',nama:'penarik lembar',min:0,max:meja,mentok:'Mejanya hanya sepanjang itu.'}
    },
    tekan:{
      potong:{rupa:'tombol',nama:'turunkan pisau',jalan(r,s){
        const ulur=r.alat('ulur'),pisau=r.alat('pisau')
        if(!ulur)return gulungan(r)?'Belum ada lembar di bawah pisau.':'Gulungannya sudah habis.'
        const h={ulur,pisau,...coba(ulur,pisau)}
        s.a.hasil.push(h)
        s.a.ulur=0
        return [{jenis:'potong',...h}]
      }},
      satukan:{rupa:'tombol',nama:'hangatkan dan satukan lagi',jalan(r,s){
        if(!hasil(r).length)return 'Lembarnya memang masih utuh.'
        s.a.hasil=[]
        s.a.ulur=0
        return [{jenis:'satukan'}]
      }}
    },
    baca(r){
      const ulur=r.alat('ulur'),pisau=r.alat('pisau'),lihat=coba(ulur,pisau)
      return {satuan:q,total,gulungan:gulungan(r),panjangMeja:meja,ulur,pisau,celah:p,pratinjau:lihat,garis:Array.from({length:lihat.bilah},(_,i)=>(i+1)*pisau),
        hasil:hasil(r),jadi:jadi(r),perlu,salahUkuran:jumlah(hasil(r),'bilah')-jadi(r),potonganKecil:hasil(r).map(h=>h.sisa).filter(Boolean),buntu:buntu(r),
        papan:[`Celah rangka ${p}/${q} m`,`Lembar bersih ${total} m`]}
    },
    beres:r=>jadi(r)===perlu,
    umpan(r,kejadian){
      const h=kejadian.find(k=>k.jenis==='potong'),ulur=r.alat('ulur'),pisau=r.alat('pisau'),lihat=coba(ulur,pisau),n=jadi(r),kosong=perlu-n
      if(!kosong)return {nada:'pas',kata:`Semua ${perlu} celah terisi. Lantainya bersih!`}
      if(kejadian.some(k=>k.jenis==='satukan'))return {nada:'kurang',kata:'Potongannya melunak dan menyatu lagi menjadi satu lembar.'}
      if(h&&h.pisau!==p)return {nada:h.pisau>p?'lebih':'kurang',kata:`Bilahnya terlalu ${h.pisau>p?'panjang':'pendek'} untuk celah rangka.`}
      if(h&&!gulungan(r))return {nada:'kurang',kata:`Lembarnya habis, tetapi masih ada ${kosong} celah kosong. Lihat apa yang jatuh ke lantai.`}
      if(h)return {nada:h.sisa?'lebih':'maju',kata:h.sisa?`${h.bilah} bilah jadi, dan potongan ${h.sisa}/${q} meter jatuh ke lantai.`:`${h.bilah} bilah jadi, tanpa sisa.`}
      if(kejadian[0]?.alat==='pisau'&&!ulur)return {nada:'maju',kata:`Mata pisaunya kini berjarak ${pisau}/${q} meter.`}
      if(!ulur)return {nada:'kurang',kata:'Lembarnya tergulung lagi.'}
      return {nada:'maju',kata:lihat.sisa?`Garis cahaya terakhir menyisakan ${lihat.sisa}/${q} meter di ujung lembar.`:'Garis cahaya terakhir jatuh tepat di ujung lembar.'}
    },
    langkah(r){
      if(buntu(r))return {jenis:'tekan',alat:'satukan'}
      if(r.alat('pisau')!==p)return {jenis:'putar',alat:'pisau',nilai:p}
      const ulur=r.alat('ulur'),tarik=Math.floor(Math.min(meja,gulungan(r))/pas)*pas
      return ulur&&ulur%pas===0?{jenis:'tekan',alat:'potong'}:{jenis:'putar',alat:'ulur',nilai:tarik}
    },
    petunjuk(r){
      if(buntu(r))return ['Dari mana datangnya celah yang kosong itu?','Lihat potongan kecil di lantai. Masing-masing tidak cukup untuk satu bilah.','Kita satukan lagi lembarnya. Lihat, seperti ini.']
      if(r.alat('pisau')!==p)return ['Seberapa panjang celah di rangka itu?','Samakan jarak garis cahaya dengan panjang celahnya.','Kita putar pisaunya. Lihat, seperti ini.']
      return ['Berapa meter yang ditarik supaya garis terakhir jatuh di ujung?','Perhatikan sisa di ujung lembar setiap kali tarikannya berubah.','Lihat, seperti ini.']
    }
  })
  return {
    ...dasar,
    awal(){const s=dasar.awal();s.a.hasil=[];return s},
    aksi(s,a){
      if(a?.jenis!=='putar'||a.alat!=='ulur')return dasar.aksi(s,a)
      const ada=gulungan(dasar.pembaca(s))
      return a.nilai>ada&&s.a.ulur===ada?{tolak:ada?`Gulungannya tinggal ${ada} meter.`:'Gulungannya sudah habis.'}:dasar.aksi(s,{...a,nilai:Math.min(a.nilai,ada)})
    }
  }
}

// Ikatan diberi label panjang, bukan banyak bilah. Banyaknya baru terlihat setelah terbentang di sayap,
// dan Lipat miring ke sisi yang bilahnya lebih banyak.
const pasang=({panjang,utuh:[a,b],bilah:[p,q],ikat})=>{
  const penuh=panjang*a/b*q/p/2,ids=ikat.map((_,i)=>'ikat'+(i+1)),nilai=Object.fromEntries(ids.map((id,i)=>[id,ikat[i]]))
  const susunan=Array.from({length:2**ids.length},(_,m)=>Object.fromEntries(ids.map((id,i)=>[id,m>>i&1?'kiri':'kanan'])))
    .filter(t=>ids.reduce((n,id)=>n+(t[id]==='kiri'?nilai[id]:0),0)===penuh)
  const sisi=r=>[r.jumlah('kiri'),r.jumlah('kanan')]
  return wadah({
    benda:Object.fromEntries(ids.map((id,i)=>{const label=campuran(ikat[i]*p,q)+' m';return [id,{rupa:'ikatbilah',nilai:ikat[i],label,nama:'ikatan bilah '+label}]})),
    wadah:{rak:{nama:'rak bilah',muat:ids.length},kiri:{nama:'sayap kiri',muat:ids.length},kanan:{nama:'sayap kanan',muat:ids.length}},
    letak:{rak:ids},
    baca(r){
      const [kiri,kanan]=sisi(r)
      return {kiri,kanan,penuh,miring:kiri-kanan,lebihKiri:Math.max(0,kiri-penuh),lebihKanan:Math.max(0,kanan-penuh),papan:[`Satu bilah ${p}/${q} m`,`Tiap sayap ${penuh} celah`]}
    },
    beres:r=>sisi(r).every(n=>n===penuh),
    umpan(r){
      const [kiri,kanan]=sisi(r),berat=kiri>kanan?'kiri':'kanan'
      if(kiri===penuh&&kanan===penuh)return {nada:'pas',kata:'Lipat tegak lagi. Kedua sayapnya penuh!'}
      if(kiri>penuh||kanan>penuh)return {nada:'lebih',kata:`Bilah di sayap ${berat} melewati rangkanya. Lipat miring ke ${berat}.`}
      if(kiri===kanan)return {nada:kiri?'maju':'kurang',kata:kiri?'Lipat tegak, tetapi kedua sayapnya masih bercelah.':'Kedua sayapnya masih kosong.'}
      return {nada:'maju',kata:`Sayap kiri ${kiri} bilah, sayap kanan ${kanan} bilah. Lipat miring ke ${berat}.`}
    },
    langkah(r){
      const beda=susunan.map(t=>ids.filter(id=>r.di(id)!==t[id]).map(id=>({jenis:'pindah',benda:id,ke:t[id]}))).sort((x,y)=>x.length-y.length)[0]
      return beda[0]||null
    },
    petunjuk:r=>sisi(r).some(n=>n>penuh)
      ?['Ikatan mana yang membuat sayap itu kelebihan?','Hitung celah yang tersisa di sayap satunya.','Lihat, seperti ini.']
      :['Berapa bilah yang ada di dalam satu ikatan ini?','Bandingkan panjang ikatan dengan panjang satu bilah.','Lihat, seperti ini.']
  })
}

const angka=[
  {panjang:12,utuh:[3,4],lipatan:[2,3,4,6,8],bilah:[3,8],meja:5,ikat:[8,6,4,4,2]},
  {panjang:8,utuh:[3,4],lipatan:[2,4,5,8,10],bilah:[3,8],meja:5,ikat:[6,4,4,2]},
  {panjang:10,utuh:[4,5],lipatan:[2,4,5,8,10],bilah:[2,5],meja:5,ikat:[8,6,4,2]}
]

export default {
  id:'E38',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'sayap',kata:[
      {oleh:'kila',rasa:'heran',kata:'Lubangnya besar sekali, Lipat. Kenapa selama ini kamu diam saja?'},
      {oleh:'lipat',rasa:'malu',kata:'Aku takut kalian khawatir. Ternyata menyimpannya sendirian malah lebih berat.'},
      {oleh:'tera',rasa:'tenang',kata:'Di meja potong ada gulungan layar. Sebagian hangus, sebagian masih bagus.'},
      {oleh:'kila',rasa:'semangat',kata:'Kita pakai yang masih bagus. Bismillah!'}
    ]},
    {jenis:'jelajah',ke:'meja',kata:'Ajak Kila ke meja potong di samping Lipat.'},
    {jenis:'coba',id:'pisah',tempat:'meja',tugas:'Lepaskan semua bagian gosong tanpa membuang yang utuh.',
      buka:[
        {oleh:'guru',kata:'Putar roda untuk melipat lembar menjadi bagian yang sama panjang. Seret lipatan yang gosong ke kotak.'},
        {oleh:'tera',kata:'Label di ujung gulungan menyebut berapa bagian yang masih utuh.'}
      ],
      soal:bervarian(angka,pisah),
      tutup:[
        {oleh:'lipat',rasa:'tenang',kata:'Kukira gulungan itu sudah tidak berguna.'},
        {oleh:'kila',rasa:'senang',kata:'Rusak sebagian tidak berarti rusak semuanya.'}
      ]},
    {jenis:'coba',id:'potong',tempat:'meja',tugas:'Potong lembar menjadi bilah. Isi semua celah di rangka.',
      buka:[
        {oleh:'tera',rasa:'cemas',kata:'Bahannya pas-pasan. Kalau ada yang terbuang, sayapnya tetap bercelah.'},
        {oleh:'guru',kata:'Atur jarak pisau, tarik lembarnya, lalu potong. Garis cahaya memperlihatkan hasilnya lebih dulu.'}
      ],
      soal:bervarian(angka,potong),
      tutup:[
        {oleh:'kila',rasa:'heran',kata:'Lembarnya cuma beberapa meter, tetapi bilahnya sebanyak ini?'},
        {oleh:'tera',rasa:'senang',kata:'Sebab tiap bilah lebih pendek dari satu meter. Makin kecil potongannya, makin banyak jumlahnya.'}
      ]},
    {jenis:'jelajah',ke:'sayap',kata:'Bilahnya sudah diikat. Bawa ke sayap Lipat.'},
    {jenis:'coba',id:'pasang',tempat:'sayap',tugas:'Bagi semua ikatan supaya kedua sayap penuh dan Lipat tegak.',
      buka:[
        {oleh:'tera',rasa:'malu',kata:'Aku menulis panjang tiap ikatan, tetapi lupa menulis banyak bilahnya. Maaf, ya.'},
        {oleh:'lipat',rasa:'cemas',kata:'Pelan-pelan. Kalau berat sebelah, aku miring.'}
      ],
      soal:bervarian(angka,pasang),
      tutup:[
        {oleh:'lipat',rasa:'senang',kata:'Alhamdulillah, ringan sekali. Terima kasih sudah merawatku.'}
      ]},
    {jenis:'tanda',tempat:'sayap'},
    {jenis:'cerita',id:'tutup',tempat:'sayap',kata:[
      {oleh:'guru',kata:'Cahaya enam menara memantul di sayap yang baru. Di atas laut gelap muncul garis lintasan yang hilang.'},
      {oleh:'tera',rasa:'heran',kata:'Masya Allah… Garis itu tidak ada di petaku. Selama ini kukira petaku sudah lengkap.'},
      {oleh:'lipat',rasa:'semangat',kata:'Layarku sudah penuh. Insya Allah kita bisa mengikutinya sampai ketemu.'}
    ]}
  ]
}
