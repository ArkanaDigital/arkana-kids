// E07 · Pelampung yang bertukar tempat. Membilang lewat kelompok lima, mengurutkan dan mencari angka di antara.
import {wadah,bervarian} from '../logika.mjs'

const warna=['merah','kuning','hijau','ungu','jingga']
const tambat=['tambatan1','tambatan2','tambatan3']
const naik=(a,b)=>a-b
const apung=(n,i)=>['apung'+n,{rupa:'pelampung',nilai:n,label:String(n),warna:warna[i],nama:'pelampung '+n}]
const semua=p=>[...p.mula,...p.dek].sort(naik)
const lima=n=>Array.from({length:Math.ceil(n/5)},(_,i)=>Math.min(5,n-5*i))
const satuan=(nama,daftar)=>Object.fromEntries(daftar.map((w,i)=>[w,{nama:`${nama} ${i+1}`,muat:1,tukar:true}]))

// Pelampung membawa tali sebanyak nomornya. Satu tali menyalakan satu lampu di bawah tambatan.
const pelampung=p=>{
  const lihat=r=>p.lampu.map((lampu,i)=>{
    const [id]=r.isi(tambat[i]),nomor=id?r.benda(id).nilai:0
    return {lampu,kelompok:lima(lampu),benda:id||null,nomor,pasang:Math.min(lampu,nomor),sendiri:Math.max(0,lampu-nomor),taliSisa:Math.max(0,nomor-lampu)}
  })
  return wadah({
    benda:Object.fromEntries(semua(p).map(apung)),
    wadah:{...satuan('tambatan',tambat),dek:{nama:'dek Lipat',muat:5}},
    letak:{...Object.fromEntries(tambat.map((w,i)=>[w,['apung'+p.mula[i]]])),dek:p.dek.map(n=>'apung'+n)},
    baca(r){const t=lihat(r);return {tambatan:t,cocok:t.filter(t=>t.nomor===t.lampu).length}},
    beres:r=>lihat(r).every(t=>t.nomor===t.lampu),
    umpan(r,kejadian){
      const semua=lihat(r),t=semua[tambat.indexOf(kejadian[0]?.ke)]
      if(semua.every(t=>t.nomor===t.lampu))return {nada:'pas',kata:'Satu tali, satu lampu. Semua tambatan terang!'}
      if(!t)return {nada:'kurang',kata:'Ada tambatan yang kosong. Semua lampunya berdenyut.'}
      if(t.sendiri)return {nada:'kurang',kata:`${t.sendiri} lampu berdenyut sendirian. Talinya tidak sampai.`}
      if(t.taliSisa)return {nada:'lebih',kata:`${t.taliSisa} tali menggantung. Tidak ada lampu untuknya.`}
      return {nada:'maju',kata:'Semua lampu di tambatan ini kebagian tali.'}
    },
    langkah(r){
      const i=p.lampu.findIndex((n,i)=>r.di('apung'+n)!==tambat[i])
      return i<0?null:{jenis:'pindah',benda:'apung'+p.lampu[i],ke:tambat[i]}
    },
    petunjuk(r){
      const t=lihat(r).find(t=>t.nomor!==t.lampu)
      return [
        ...(t?.taliSisa?['Mengapa ada tali yang menggantung?','Nomor pelampungnya lebih besar daripada banyak lampunya.']
          :['Berapa lampu di tambatan yang berdenyut?','Satu kelompok berisi 5 lampu. Hitung kelompoknya dulu.']),
        'Lihat, seperti ini.'
      ]
    }
  })
}

// Pelampung mengapung setinggi nomornya, jadi pita yang salah urut benar-benar menukik.
const pita=p=>{
  const ujung=['ujung1','ujung2','ujung3'],tujuan=[...p.lampu].sort(naik).map(n=>tambat[p.lampu.indexOf(n)])
  const jalur=r=>{
    let dari=0
    return ujung.filter(id=>r.di(id)!=='gulungan').map(id=>{
      const nomor=p.lampu[tambat.indexOf(r.di(id))],ruas={benda:id,tambatan:r.di(id),nomor,naik:nomor-dari}
      dari=nomor
      return ruas
    })
  }
  const lurus=r=>jalur(r).every(j=>j.naik>0)
  return wadah({
    benda:Object.fromEntries(ujung.map((id,i)=>[id,{rupa:'jepit',nilai:1,warna:'biru',urutan:i+1,nama:'ujung pita'}])),
    wadah:{gulungan:{nama:'gulungan pita',muat:3},...satuan('pelampung',tambat)},
    letak:{gulungan:ujung},
    baca(r){const j=jalur(r),belok=j.findIndex(j=>j.naik<0);return {jalur:j,belok:belok<0?null:belok,lipat:belok<0?j.length:belok}},
    beres:r=>!r.banyak('gulungan')&&lurus(r),
    umpan(r,kejadian){
      if(!lurus(r))return {nada:'kurang',kata:'Pitanya menukik turun. Lipat tergelincir ke belakang!'}
      if(kejadian[0]?.ke==='gulungan')return {nada:'kurang',kata:'Srrrt! Ujung pitanya tergulung lagi.'}
      if(!r.banyak('gulungan'))return {nada:'pas',kata:'Pitanya naik terus. Lipat meluncur sampai ujung!'}
      return {nada:'maju',kata:'Srrrt! Pitanya naik. Lipat ikut meluncur.'}
    },
    langkah(r){
      const i=ujung.findIndex((id,i)=>r.di(id)!==tujuan[i])
      return i<0?null:{jenis:'pindah',benda:ujung[i],ke:tujuan[i]}
    },
    petunjuk:r=>[
      ...(lurus(r)?['Pelampung mana yang nomornya paling kecil?','Nomor kecil mengapung rendah. Nomor besar mengapung tinggi.']
        :['Di mana pitanya menukik?','Bandingkan nomor di kedua ujung bagian itu.']),
      'Lihat, seperti ini.'
    ]
  })
}

// Dua pelampung cadangan mengangkat pita yang melorot. Di sela yang keliru, pitanya menonjol atau tertarik turun.
const sela=p=>{
  const pancang=[...p.lampu].sort(naik),sisa=semua(p).filter(n=>!p.lampu.includes(n)),celah=['sela1','sela2','sela3','sela4']
  const rumah=n=>pancang.filter(x=>x<n).length
  const lihat=r=>celah.map((w,i)=>{
    const [id]=r.isi(w),nomor=id?r.benda(id).nilai:null,kiri=pancang[i-1]??null,kanan=pancang[i]??null
    return {kiri,kanan,benda:id||null,nomor,kendur:!id&&sisa.some(n=>rumah(n)===i),
      lengkung:!id?0:kanan!==null&&nomor>kanan?nomor-kanan:kiri!==null&&nomor<kiri?nomor-kiri:0}
  })
  const beres=r=>sisa.every(n=>r.di('apung'+n)===celah[rumah(n)])
  return wadah({
    benda:Object.fromEntries(semua(p).map(apung).filter(([,b])=>sisa.includes(b.nilai))),
    wadah:{dek:{nama:'dek Lipat',muat:2},...satuan('sela',celah)},
    letak:{dek:sisa.map(n=>'apung'+n)},
    baca:r=>({pancang,sela:lihat(r)}),
    beres,
    umpan(r,kejadian){
      const t=lihat(r)[celah.indexOf(kejadian[0]?.ke)]
      if(beres(r))return {nada:'pas',kata:'Pitanya naik mulus dari awal sampai ujung!'}
      if(!t)return {nada:'kurang',kata:'Pelampungnya kembali ke dek. Pitanya melorot lagi.'}
      if(t.lengkung>0)return {nada:'lebih',kata:'Pitanya menonjol tinggi di sela itu.'}
      if(t.lengkung<0)return {nada:'kurang',kata:'Pitanya tertarik ke bawah di sela itu.'}
      return {nada:'maju',kata:'Bagian ini terangkat rapi.'}
    },
    langkah(r){
      const n=sisa.find(n=>r.di('apung'+n)!==celah[rumah(n)])
      return n===undefined?null:{jenis:'pindah',benda:'apung'+n,ke:celah[rumah(n)]}
    },
    petunjuk:r=>[
      ...(lihat(r).some(t=>t.lengkung)?['Mengapa pitanya tidak naik dengan mulus?','Lihat nomor di kiri dan di kanannya.']
        :['Nomor ini lebih besar dari berapa? Lebih kecil dari berapa?','Lihat nomor di kiri dan di kanan setiap sela.']),
      'Lihat, seperti ini.'
    ]
  })
}

export const angka=[
  {lampu:[16,8,12],mula:[12,16,10],dek:[14,8],bentuk:'baris'},
  {lampu:[11,20,9],mula:[20,15,11],dek:[9,10],bentuk:'dadu'},
  {lampu:[13,7,18],mula:[7,18,16],dek:[5,13],bentuk:'bunga'}
]

export default {
  id:'E07',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'dermaga',kata:[
      {oleh:'kila',rasa:'senang',kata:'Assalamu’alaikum! Aku Kila, ini Tera. Kami membawa surat untuk kapal terakhir.'},
      {oleh:'kila',rasa:'cemas',kata:'Cahaya pertama sudah menyala, tapi pita ke menara kedua putus.'},
      {oleh:'tera',rasa:'heran',kata:'Ujungnya tersangkut di pelampung. Nomornya bertukar tempat semua!'},
      {oleh:'lipat',rasa:'senang',kata:'Aku Lipat. Naiklah, masih ada tempat. Bismillah, kita berangkat!'}
    ]},
    {jenis:'jelajah',ke:'tambatan',kata:'Baca doa naik kendaraan, lalu berlayar bersama Lipat.'},
    {jenis:'coba',id:'pelampung',tempat:'tambatan',tugas:'Cocokkan nomor pelampung dengan banyak lampunya.',
      buka:[
        {oleh:'guru',kata:'Setiap pelampung membawa tali sebanyak nomornya. Satu tali untuk satu lampu.'},
        {oleh:'guru',kata:'Geser pelampung ke tambatan lain. Lihat lampu yang berdenyut.'}
      ],
      soal:bervarian(angka,pelampung),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Masya Allah, terangnya! Tidak ada lampu yang sendirian lagi.'},
        {oleh:'tera',rasa:'malu',kata:'Tadi jarumku menunjuk nomor yang salah. Maaf, ya.'}
      ]},
    {jenis:'jelajah',ke:'lintasan',kata:'Ujung pitanya sudah lepas. Ikuti sampai ke lintasan.'},
    {jenis:'coba',id:'pita',tempat:'lintasan',tugas:'Bentangkan pita dari lampu paling sedikit sampai paling banyak.',
      buka:[
        {oleh:'lipat',rasa:'semangat',kata:'Aku meluncur di atas pita. Buat jalannya naik terus, ya.'},
        {oleh:'guru',kata:'Tarik ujung pita ke satu pelampung, lalu ke pelampung berikutnya.'}
      ],
      soal:bervarian(angka,pita),
      tutup:[{oleh:'lipat',rasa:'senang',kata:'Wuuus! Naik pelan-pelan, tidak tercebur sama sekali.'}]},
    {jenis:'coba',id:'sela',tempat:'lintasan',terus:{dari:'pelampung'},tugas:'Beri tempat untuk dua pelampung yang tertinggal.',
      buka:[
        {oleh:'lipat',rasa:'heran',kata:'Dua pelampung masih di dekku. Mereka belum punya tempat.'},
        {oleh:'guru',kata:'Pitanya melorot di dua sela. Angkat dengan pelampung yang cocok.'}
      ],
      soal:bervarian(angka,sela),
      tutup:[{oleh:'lipat',rasa:'senang',kata:'Nah, semua kebagian tempat. Tidak ada yang ditinggal.'}]},
    {jenis:'tanda',tempat:'lintasan'},
    {jenis:'cerita',id:'tutup',tempat:'lintasan',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, pitanya membentang lagi!'},
      {oleh:'tera',rasa:'cemas',kata:'Tapi penggulungnya diam. Baterainya tertinggal di seberang.'},
      {oleh:'kila',rasa:'cemas',kata:'Penggulungnya besar, cahayaku kecil. Cukup tidak, ya?'},
      {oleh:'lipat',rasa:'tenang',kata:'Tenang, Kila. Insya Allah ada sel energi di bengkel.'}
    ]}
  ]
}
