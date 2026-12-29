// E36 · Catatan tiga saluran. Rata-rata sebagai air yang dibagi sama, lalu garis yang bergerak saat air baru masuk.
import {wadah,bervarian} from '../logika.mjs'

const jumlah=d=>d.reduce((a,b)=>a+b,0)
const ke=['pertama','kedua','ketiga']
const bak=nilai=>({rupa:'bak',nilai,besar:nilai,label:nilai+' L',nama:`bak ${nilai} liter`})

const rata=({saluran})=>{
  const kolom=saluran.map((_,i)=>'saluran'+(i+1)),isi=saluran.flat(),ids=isi.map((_,i)=>'bak'+(i+1))
  const total=jumlah(isi),tiap=total/3,bibir=tiap*2
  let n=0
  const letak=Object.fromEntries(kolom.map((w,i)=>[w,saluran[i].map(()=>ids[n++])]))
  // Semua cara membagi bak supaya ketiga saluran sama tinggi. Dihitung sekali saat pertama diperlukan.
  let cara
  const semuaCara=()=>{
    if(cara)return cara
    cara=[]
    const taruh=(i,pilih,ruang)=>i===ids.length?cara.push(pilih)
      :ruang.forEach((sisa,k)=>sisa>=isi[i]&&taruh(i+1,[...pilih,kolom[k]],ruang.map((x,j)=>j===k?x-isi[i]:x)))
    taruh(0,[],kolom.map(()=>tiap))
    return cara
  }
  const hitung=r=>{
    const tinggi=kolom.map(r.jumlah)
    return {tinggi,total:jumlah(tinggi),rata:{p:jumlah(tinggi),q:3},bibir}
  }
  const hujan='Penampung hujan masih tertutup. Kita pakai air yang sudah ada.'
  return wadah({
    benda:{...Object.fromEntries(ids.map((id,i)=>[id,bak(isi[i])])),luar1:bak(6),luar2:bak(3)},
    wadah:{
      ...Object.fromEntries(kolom.map((w,i)=>[w,{nama:'saluran '+ke[i],muat:ids.length,
        terima:(b,r)=>r.jumlah(w)+b.nilai<=bibir||'Kolom itu sudah setinggi bibirnya. Bak ini tidak muat.'}])),
      hujan:{nama:'penampung hujan',muat:2,kunci:()=>hujan}
    },
    letak:{...letak,hujan:['luar1','luar2']},
    baca:hitung,
    beres:r=>kolom.every(w=>r.jumlah(w)===tiap),
    umpan(r){
      const {tinggi}=hitung(r),atas=Math.max(...tinggi),bawah=Math.min(...tinggi)
      if(atas===bawah)return {nada:'pas',kata:`Ketiganya sama, ${tiap} liter. Tidak ada air yang bertambah.`}
      const beda=tinggi.findIndex(t=>tinggi.indexOf(t)===tinggi.lastIndexOf(t)),kembar=tinggi.find((t,i)=>tinggi.indexOf(t)!==i)
      if(kembar)return {nada:'maju',kata:`Dua saluran sudah sama, ${kembar} liter. Saluran ${ke[beda]} masih ${tinggi[beda]} liter.`}
      return {nada:'maju',kata:`Saluran ${ke[tinggi.indexOf(atas)]} paling tinggi, ${atas} liter. Saluran ${ke[tinggi.indexOf(bawah)]} paling rendah, ${bawah} liter.`}
    },
    langkah(r){
      const pindahan=c=>ids.filter((id,i)=>r.di(id)!==c[i])
      const pilih=semuaCara().reduce((a,c)=>pindahan(c).length<pindahan(a).length?c:a)
      const gerak=pindahan(pilih).map(id=>({jenis:'pindah',benda:id,ke:pilih[ids.indexOf(id)]}))
      return gerak.find(g=>r.jumlah(g.ke)+r.benda(g.benda).nilai<=bibir)
    },
    petunjuk:()=>['Saluran mana yang berlebih, dan mana yang kekurangan?',
      `Semua airnya ${total} liter. Bayangkan dibagi sama untuk tiga saluran.`,'Lihat, satu bak ini pindah.']
  })
}

// Catatan yang sudah lewat tidak bisa diubah. Yang bisa diatur hanya siklus ketiga. Terang lampunya mengikuti
// rata-rata, dan anak sendiri yang menarik tuas menaranya.
const siklus=({catatan,target,persediaan})=>{
  const ids=persediaan.map((_,i)=>'bak'+(i+1)),perlu=target*3-jumlah(catatan)
  const nilai=c=>jumlah(c.map(id=>persediaan[ids.indexOf(id)]))
  const cara=Array.from({length:2**ids.length},(_,m)=>ids.filter((_,i)=>m>>i&1)).filter(c=>nilai(c)===perlu)
  const hitung=r=>{
    const tinggi=[...catatan,r.jumlah('siklus3')],total=jumlah(tinggi)
    return {tinggi,total,rata:{p:total,q:3},selisih:total-target*3,lampu:r.alat('menara')}
  }
  const tetap={muat:1,kunci:()=>'Siklus itu sudah lewat. Catatannya tidak bisa diubah.'}
  return wadah({
    benda:{...Object.fromEntries(ids.map((id,i)=>[id,bak(persediaan[i])])),catatan1:bak(catatan[0]),catatan2:bak(catatan[1])},
    wadah:{
      siklus1:{nama:'catatan siklus pertama',...tetap},
      siklus2:{nama:'catatan siklus kedua',...tetap},
      siklus3:{nama:'saluran siklus ketiga',muat:ids.length},
      penampung:{nama:'penampung hujan',muat:ids.length}
    },
    letak:{siklus1:['catatan1'],siklus2:['catatan2'],penampung:ids},
    alat:{menara:{rupa:'tuas',nama:'tuas lampu menara',min:0,max:1}},
    baca:hitung,
    beres:r=>!!r.alat('menara')&&!hitung(r).selisih,
    umpan(r,[k]){
      const {selisih,lampu}=hitung(r)
      if(!selisih)return lampu?{nada:'pas',kata:`Rata-ratanya tepat ${target} liter. Lampu menaranya menyala!`}
        :{nada:'maju',kata:`Garis rata-ratanya tepat di ${target} liter. Tuas menaranya menunggu.`}
      const letak=selisih<0?'di bawah target.':'di atas target.',nada=selisih<0?'kurang':'lebih'
      if(k?.jenis!=='pindah')return {nada,kata:(lampu?selisih<0?'Lampunya redup.':'Lampunya terlalu terang dan berkedip.':'Lampunya padam lagi.')+' Garis rata-ratanya '+letak}
      return {nada:selisih<0?'maju':nada,kata:`Garis rata-ratanya ${k.ke==='siklus3'?'naik':'turun'}, sekarang ${letak}`}
    },
    langkah(r){
      const ada=r.isi('siklus3'),beda=c=>ada.filter(id=>!c.includes(id)).length+c.filter(id=>!ada.includes(id)).length
      const pilih=cara.reduce((a,c)=>beda(c)<beda(a)?c:a),buang=ada.find(id=>!pilih.includes(id)),kurang=pilih.find(id=>!ada.includes(id))
      return buang?{jenis:'pindah',benda:buang,ke:'penampung'}:kurang?{jenis:'pindah',benda:kurang,ke:'siklus3'}
        :{jenis:'putar',alat:'menara',nilai:1}
    },
    petunjuk:r=>hitung(r).selisih
      ?[`Kalau rata-ratanya ${target} liter, berapa jumlah air dalam tiga siklus?`,'Setiap 3 liter yang masuk menaikkan garis rata-rata 1 liter.','Lihat garisnya bergerak.']
      :['Garisnya sudah bertemu. Apa lagi yang ditunggu menara?','Tuas lampunya belum ditarik.','Lihat, seperti ini.']
  })
}

export default {
  id:'E36',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'saluran',kata:[
      {oleh:'tera',kata:'Kincirnya tersentak-sentak. Satu saluran kebanyakan air, satu lagi kekurangan.'},
      {oleh:'lipat',rasa:'tenang',kata:'Berarti airnya ada. Hanya belum sampai ke yang perlu.'},
      {oleh:'kila',rasa:'semangat',kata:'Bismillah. Kita ratakan tanpa menambah setetes pun.'}
    ]},
    {jenis:'coba',id:'rata',tempat:'saluran',tugas:'Ratakan ketiga saluran dengan air yang ada.',
      buka:[{oleh:'guru',kata:'Pindahkan bak air dari satu saluran ke saluran lain. Tinggi kolomnya mengikuti isinya.'}],
      soal:bervarian([
        {saluran:[[12,6],[10,8,6],[12,12,3,3]]},
        {saluran:[[9,5],[8,7,7],[9,6,6,6]]},
        {saluran:[[12,8],[13,8,8],[14,7,7,7]]}
      ],rata),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Pintu antarsaluran kubuka, dan airnya diam. Berarti sudah rata!'},
        {oleh:'tera',kata:'Jumlahnya tetap, hanya dibagi sama banyak. Itulah rata-rata.'}
      ]},
    {jenis:'jelajah',ke:'menara',kata:'Naik ke panel di kaki menara keenam.'},
    {jenis:'coba',id:'siklus',tempat:'menara',tugas:'Buat garis rata-rata menyentuh target, lalu nyalakan menaranya.',
      buka:[
        {oleh:'tera',kata:'Dua siklus sudah lewat dan catatannya tetap. Yang bisa kita atur tinggal siklus ketiga.'},
        {oleh:'guru',kata:'Penampung hujan sekarang terbuka. Perhatikan garis rata-ratanya setiap air masuk.'}
      ],
      soal:bervarian([
        {catatan:[21,27],target:25,persediaan:[10,6,15,3,12,9]},
        {catatan:[26,31],target:30,persediaan:[9,5,12,15,6,10]},
        {catatan:[25,17],target:22,persediaan:[7,3,15,8,6,9]}
      ],siklus),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Masya Allah, terangnya sampai ke seberang danau!'}
      ]},
    {jenis:'tanda',tempat:'menara'},
    {jenis:'cerita',id:'tutup',tempat:'menara',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, cahaya keenam menyala! Cahaya titipan ini dibagi, tetapi tidak berkurang.'},
      {oleh:'tera',rasa:'heran',kata:'Tidak ada menara lain di cakrawala. Tetapi titik ketujuh di petaku baru saja bergeser.'},
      {oleh:'lipat',rasa:'heran',kata:'Padahal aku cuma berputar sedikit. Kenapa titik itu ikut?'},
      {oleh:'tera',rasa:'tenang',kata:'Kali ini petanya kulipat dulu. Kila, lihat dudukan kosong di haluan Lipat.'}
    ]}
  ]
}
