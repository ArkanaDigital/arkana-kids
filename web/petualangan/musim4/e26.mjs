// E26 · Mesin dua susunan. Letak gerbang pengganda menentukan muatan mana yang disalin, persis seperti tanda kurung.
import {wadah,bervarian} from '../logika.mjs'

const kapsul=n=>({rupa:'kapsul',nilai:n,nama:'muatan '+n,label:String(n)})
const gerbang=n=>({rupa:'gerbang',nilai:n,nama:'gerbang pengganda '+n,label:'× '+n})
const untukGerbang=nama=>({nama,muat:1,tukar:true,terima:b=>b.rupa==='gerbang'||'Dudukan ini hanya untuk gerbang.'})
const kali=(r,w)=>r.banyak(w)?r.jumlah(w):1

/** Dua muatan lewat gerbang di jalurnya, bertemu di penggabung, lalu lewat gerbang akhir. */
const alirkan=(muatan,[ka,kb,kc])=>{
  const cabang=[muatan[0]*ka,muatan[1]*kb],gabung=cabang[0]+cabang[1]
  const suku=muatan.map((n,i)=>n&&[ka,kb][i]>1?`${n} × ${[ka,kb][i]}`:n).filter(Boolean),isi=suku.join(' + ')
  return {muatan,kali:[ka,kb,kc],cabang,gabung,energi:gabung*kc,
    tulisan:!isi?'0':kc<2?isi:suku.length>1?`(${isi}) × ${kc}`:`${isi} × ${kc}`}
}
const salinan=({muatan:[a,b],kali:[ka,kb,kc]})=>{
  const atas=a>0&&ka>1,bawah=b>0&&kb>1
  if(kc>1)return atas||bawah?'Satu jalur disalin dulu, lalu gabungannya disalin lagi.':'Semua muatan yang bergabung ikut disalin.'
  if(atas&&bawah)return 'Tiap jalur disalin sendiri-sendiri.'
  return atas?'Hanya muatan jalur jingga yang disalin.':bawah?'Hanya muatan jalur biru yang disalin.':'Belum ada muatan yang disalin.'
}

/** Semua letak benda yang mungkin. Setiap dudukan hanya muat satu, rak muat semuanya. */
const semuaLetak=pilihan=>Object.entries(pilihan).reduce((d,[id,tempat])=>d.flatMap(l=>
  tempat.filter(w=>w==='rak'||!Object.values(l).includes(w)).map(w=>({...l,[id]:w}))),[{}])
/** Satu gerakan menuju susunan berhasil yang paling dekat dengan susunan anak sekarang. */
const terdekat=(r,daftar)=>{
  const salah=l=>Object.keys(l).filter(k=>(r.alat(k)??r.di(k))!==l[k])
  const l=daftar.reduce((x,y)=>salah(y).length<salah(x).length?y:x),s=salah(l)
  if(!s.length)return null
  const k=s.find(k=>r.alat(k)!==undefined||r.kosong(l[k])>=0)
  if(!k)return {jenis:'pindah',benda:s[0],ke:'rak'}
  return r.alat(k)!==undefined?{jenis:'putar',alat:k,nilai:l[k]}:{jenis:'pindah',benda:k,ke:l[k]}
}

// Satu mesin. `terkunci` berarti muatannya sudah di jalur, jadi hanya gerbang yang bisa dipindah.
const mesin=({muatan:[a,b],ganda,cadangan},{butuh,letak,terkunci,kata})=>{
  const benda={muatan1:kapsul(a),muatan2:kapsul(b),gerbang1:gerbang(ganda),gerbang2:gerbang(cadangan)}
  const jalur=nama=>({nama,muat:1,tukar:true,terima:b=>b.rupa==='kapsul'||'Jalur ini hanya untuk muatan.',
    kunci:()=>terkunci?'Muatannya sudah terkunci di jalur.':''})
  const alir=r=>alirkan(['jalurAtas','jalurBawah'].map(w=>r.jumlah(w)),['atas','bawah','akhir'].map(w=>kali(r,w)))
  const susunan=semuaLetak({
    muatan1:terkunci?['jalurAtas']:['jalurAtas','jalurBawah','rak'],muatan2:terkunci?['jalurBawah']:['jalurBawah','jalurAtas','rak'],
    gerbang1:['atas','bawah','akhir','rak'],gerbang2:['rak','atas','bawah','akhir']
  }).filter(l=>{
    const isi=(w,kosong)=>{const id=Object.keys(l).find(id=>l[id]===w);return id?benda[id].nilai:kosong}
    return alirkan([isi('jalurAtas',0),isi('jalurBawah',0)],[isi('atas',1),isi('bawah',1),isi('akhir',1)]).energi===butuh
  })
  return wadah({
    benda,letak,
    wadah:{jalurAtas:jalur('jalur jingga'),jalurBawah:jalur('jalur biru'),atas:untukGerbang('dudukan jalur jingga'),
      bawah:untukGerbang('dudukan jalur biru'),akhir:untukGerbang('dudukan sesudah penggabung'),rak:{nama:'rak',muat:4}},
    baca:r=>({...alir(r),butuh}),
    beres:r=>alir(r).energi===butuh,
    umpan(r){
      const h=alir(r)
      if(h.energi===butuh)return {nada:'pas',kata:`Energinya ${butuh} unit. ${kata.pas}`}
      if(!h.energi)return {nada:'kurang',kata:'Jalurnya masih kosong. Belum ada cahaya yang mengalir.'}
      return h.energi>butuh?{nada:'lebih',kata:`${salinan(h)} ${kata.lebih}`}:{nada:'maju',kata:`${salinan(h)} ${kata.kurang}`}
    },
    langkah:r=>terdekat(r,susunan),
    petunjuk(r){
      const a=terdekat(r,susunan)
      return a?.benda?.startsWith('muatan')
        ?['Muatan mana yang belum masuk jalur?','Cahaya baru mengalir kalau muatannya sudah di jalur.','Lihat, muatan ini masuk ke jalurnya.']
        :['Muatan mana saja yang disalin gerbang?','Lihat bingkai di sekeliling kotak cahaya, lalu letak gerbangnya.','Lihat, gerbang ini berpindah.']
    }
  })
}

const kubah=p=>mesin(p,{butuh:(p.muatan[0]+p.muatan[1])*p.ganda,letak:{rak:['muatan1','muatan2','gerbang2'],bawah:['gerbang1']},
  kata:{pas:'Kubah terbuka penuh!',kurang:'Kubah baru terbuka sebagian.',lebih:'Kubah terbuka terlalu kencang lalu memantul.'}})
const putar=p=>mesin(p,{butuh:(p.muatan[0]+p.muatan[1]*p.ganda)*p.cadangan,terkunci:true,
  letak:{jalurAtas:['muatan1'],jalurBawah:['muatan2'],akhir:['gerbang1'],rak:['gerbang2']},
  kata:{pas:'Celah kubah tepat di depan tanda.',kurang:'Kubah berhenti sebelum tandanya.',lebih:'Kubah berputar melewati tandanya.'}})

// Dua mesin kembar berdampingan. Wesel 0 mengirim mesin kiri ke kubah, wesel 1 menyilangkan pipanya.
const sisi=['kiri','kanan'],bagian=['Atas','Bawah','Akhir']
const motor=({muatan,ganda})=>{
  const butuh={kubah:(muatan[0]+muatan[1])*ganda,motor:muatan[0]+muatan[1]*ganda}
  const bagi=(isi,wesel)=>{
    const [kiri,kanan]=sisi.map(m=>alirkan(muatan,bagian.map(b=>isi(m+b))))
    return {kiri,kanan,kubah:wesel?kanan:kiri,motor:wesel?kiri:kanan}
  }
  const hasil=r=>bagi(w=>kali(r,w),r.alat('wesel')),cocok=h=>h.kubah.energi===butuh.kubah&&h.motor.energi===butuh.motor
  const tempat=[...sisi.flatMap(m=>bagian.map(b=>m+b)),'rak']
  const susunan=[0,1].flatMap(wesel=>semuaLetak({gerbang1:tempat,gerbang2:tempat}).map(l=>({...l,wesel})))
    .filter(l=>cocok(bagi(w=>l.gerbang1===w||l.gerbang2===w?ganda:1,l.wesel)))
  return wadah({
    benda:{gerbang1:gerbang(ganda),gerbang2:gerbang(ganda)},
    wadah:{...Object.fromEntries(sisi.flatMap(m=>bagian.map(b=>[m+b,untukGerbang(`dudukan ${{Atas:'jingga',Bawah:'biru',Akhir:'akhir'}[b]} mesin ${m}`)]))),rak:{nama:'rak',muat:2}},
    letak:{kiriAtas:['gerbang1'],kananAkhir:['gerbang2']},
    alat:{wesel:{rupa:'tuas',nama:'tuas pipa',min:0,max:1}},
    baca(r){const h=hasil(r);return {kiri:h.kiri,kanan:h.kanan,wesel:r.alat('wesel'),keKubah:h.kubah.energi,keMotor:h.motor.energi,butuhKubah:butuh.kubah,butuhMotor:butuh.motor}},
    beres:r=>cocok(hasil(r)),
    umpan(r){
      const h=hasil(r),k=h.kubah.energi-butuh.kubah,m=h.motor.energi-butuh.motor
      if(!k&&!m)return {nada:'pas',kata:'Kubah terbuka penuh dan motor kecil berputar tenang. Keduanya pas!'}
      const kubah=k?k>0?'Kubah terbuka terlalu kencang':'Kubah baru terbuka sebagian':'Kubah terbuka penuh'
      const putaran=m?m>0?'motor kecil berputar terlalu kencang':'motor kecil berputar terlalu pelan':'motor kecil berputar tenang'
      return {nada:k>0||m>0?'lebih':k&&m?'kurang':'maju',kata:`${kubah}, ${!k||!m?'tetapi':'dan'} ${putaran}.`}
    },
    langkah:r=>terdekat(r,susunan),
    petunjuk(r){
      return terdekat(r,susunan)?.jenis==='putar'
        ?['Pipa mana yang menuju kubah, dan mana yang menuju motor?','Tuas di antara kedua mesin menyilangkan pipanya.','Lihat, tuas pipanya berpindah.']
        :['Mesin mana yang menyalin terlalu banyak?','Bandingkan bingkai kotak cahaya di kedua mesin.','Lihat, gerbang ini berpindah.']
    }
  })
}

const angka=[
  {muatan:[6,4],ganda:3,cadangan:2},
  {muatan:[8,2],ganda:4,cadangan:2},
  {muatan:[5,3],ganda:4,cadangan:2}
]

export default {
  id:'E26',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'teras',kata:[
      {oleh:'tera',kata:'Teleskop tersimpan di balik kubah ini. Mesin di sampingnya mengubah muatan cahaya jadi energi.'},
      {oleh:'kila',rasa:'tenang',kata:'Bismillah. Kita lihat dulu jalan cahayanya, baru memindahkan bagian mesin.'}
    ]},
    {jenis:'jelajah',ke:'mesin',kata:'Ajak Kila ke mesin pembuka kubah.'},
    {jenis:'coba',id:'kubah',tempat:'mesin',tugas:'Buka kubah sampai penuh. Energinya harus pas.',
      buka:[
        {oleh:'tera',kata:'Gerbang pengganda menyalin semua muatan yang lewat di bawahnya.'},
        {oleh:'kila',rasa:'heran',kata:'Kalau gerbangnya pindah tempat, muatan mana yang ikut disalin?'}
      ],
      soal:bervarian(angka,kubah),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Lihat panelnya. Tanda kurung memeluk semua muatan yang disalin bersama.'}]},
    {jenis:'jelajah',ke:'motor',kata:'Di balik kubah ada dua mesin kembar. Ajak Kila ke sana.'},
    {jenis:'coba',id:'motor',tempat:'motor',tugas:'Beri kubah dan motor kecil energi yang pas.',
      buka:[
        {oleh:'tera',kata:'Motor kecil ini penggerak roda di dalam kubah. Energinya tidak perlu sebanyak kubah.'},
        {oleh:'kila',rasa:'heran',kata:'Padahal muatan dan gerbang kedua mesinnya sama persis. Apa lagi yang bisa kita ubah, ya?'}
      ],
      soal:bervarian(angka,motor),
      tutup:[{oleh:'kila',rasa:'senang',kata:'Angkanya sama, hasilnya berbeda. Ternyata urutan kerjanya yang menentukan!'}]},
    {jenis:'tanda',tempat:'motor'},
    {jenis:'jelajah',ke:'mesin',kata:'Kubahnya masih membelakangi lembah. Kembali ke mesin, yuk.'},
    {jenis:'coba',id:'putar',tempat:'mesin',tugas:'Putar kubah sampai celahnya tepat di depan tanda.',
      buka:[
        {oleh:'tera',kata:'Memutar kubah butuh kedua gerbang. Penunjuknya memperlihatkan seberapa jauh kubah berputar.'},
        {oleh:'kila',rasa:'semangat',kata:'Gerbang mana yang menyalin lebih dulu? Coba beberapa letak, yuk.'}
      ],
      soal:bervarian(angka,putar),
      tutup:[{oleh:'tera',rasa:'senang',kata:'Pas di tanda! Yang di dalam kurung selesai dulu, baru disalin lagi.'}]},
    {jenis:'cerita',id:'tutup',tempat:'kubah',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, kubahnya terbuka dan menghadap ke lembah.'},
      {oleh:'tera',rasa:'heran',kata:'Di dalamnya ada dua roda. Keduanya berputar bersama, tetapi tandanya belum pernah bertemu.'}
    ]}
  ]
}
