// E34 · Takaran di ruang mesin. Isi wadah selalu mililiter bulat. Roda skala hanya mengganti tulisannya.
import {wadah,bervarian,urutkan} from '../logika.mjs'

const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
/** 800 menjadi "0,8", atau "0,80" kalau diminta dua angka di belakang koma. */
const liter=(ml,angka=0)=>{
  const sisa=String(ml%1000).padStart(3,'0').replace(/0+$/,'').padEnd(angka,'0')
  return Math.floor(ml/1000)+(sisa&&','+sisa)
}
const tulis=(ml,skala)=>skala===2?ribu(ml)+' ml':liter(ml,skala*2)+' L'
const sebut=(ml,skala)=>tulis(ml,skala).replace('L','liter')
const besarkan=k=>k[0].toUpperCase()+k.slice(1)
const takar=50 // satu garis takar, dalam mililiter
const rodaSkala=pilihan=>({rupa:'roda',nama:'roda skala',min:0,max:2,pilihan})

// Tuangan berhenti saat wadah asal kosong atau wadah tujuan penuh, jadi selisih dipakai sebagai alat ukur.
const tuang=({jeriken,gayung,muat,garis})=>{
  const nama={jeriken1:'jeriken pertama',jeriken2:'jeriken kedua',gayung1:'gayung kecil',gayung2:'gayung besar',mesin:'tabung mesin'}
  const ids=Object.keys(nama),daya=Object.fromEntries([...jeriken,...gayung,muat].map((ml,i)=>[ids[i],ml]))
  const benda=Object.fromEntries(ids.map(id=>[id,{rupa:id.replace(/\d/,''),nama:nama[id],besar:daya[id]}]))
  const alir=(isi,dari,ke)=>{
    const ml=Math.min(isi[dari],daya[ke]-isi[ke])
    return ml>0&&{ml,isi:{...isi,[dari]:isi[dari]-ml,[ke]:isi[ke]+ml}}
  }
  // Telusur melebar. Dari keadaan mana pun garis mesin tercapai paling lama dalam empat tuangan.
  const cari=mula=>{
    const antre=[[mula]],tahu=new Set([Object.values(mula).join()])
    for(const [isi,awal] of antre)for(const dari of ids)for(const ke of ids){
      const h=dari!==ke&&alir(isi,dari,ke),gerak=awal||{jenis:'pindah',benda:dari,ke}
      if(!h)continue
      if(h.isi.mesin===garis)return gerak
      const kunci=Object.values(h.isi).join()
      if(!tahu.has(kunci)){tahu.add(kunci);antre.push([h.isi,gerak])}
    }
  }
  const dasar=wadah({
    benda,
    wadah:Object.fromEntries(ids.map(id=>[id,{nama:'dudukan '+nama[id],muat:1}])),
    letak:Object.fromEntries(ids.map(id=>[id,[id]])),
    alat:{skala:rodaSkala(['0,8 L','0,80 L','800 ml'])},
    baca(r){
      const {isi}=r.s,skala=r.alat('skala'),sisa=jeriken[0]+jeriken[1]-isi.mesin
      return {isi,daya,sisa,takar,label:Object.fromEntries(ids.map(id=>[id,tulis(isi[id],skala)])),labelGaris:tulis(garis,skala),labelSisa:tulis(sisa,skala)}
    },
    beres:r=>r.s.isi.mesin===garis,
    umpan(r,[k]){
      const isi=r.s.isi,kata=id=>sebut(isi[id],r.alat('skala'))
      const kabar=id=>`${besarkan(nama[id])} ${isi[id]?(id===k.ke?'berisi ':'tinggal ')+kata(id):'kosong'}.`
      if(isi.mesin===garis)return {nada:'pas',kata:`Tepat di garis ${kata('mesin')}!`}
      if(k?.alat==='skala')return {nada:'maju',kata:'Tulisannya berganti. Tinggi cairannya tetap.'}
      if(k&&k.ke!=='mesin'&&k.benda!=='mesin')
        return {nada:'maju',kata:kabar(k.ke)+' '+kabar(k.benda)}
      if(isi.mesin>garis)return {nada:'lebih',kata:`Mesinnya berisi ${kata('mesin')}. Cairannya melewati garis.`}
      return {nada:'kurang',kata:isi.mesin?`Mesinnya berisi ${kata('mesin')}. Masih di bawah garis.`:'Tabung mesinnya masih kering.'}
    },
    langkah:r=>cari(r.s.isi),
    petunjuk(r){
      const {mesin}=r.s.isi
      return mesin>garis
        ?['Berapa banyak yang melewati garis?','Gayung bisa mengambil kembali sebagian isi mesin.','Lihat, satu tuangan ini.']
        :[mesin?'Berapa lagi sampai ke garis mesin?':'Kalau jeriken pertama dituang habis, berapa lagi kurangnya?',
          'Bandingkan kekurangannya dengan ukuran kedua gayung.','Lihat, satu tuangan ini.']
    }
  })
  return {
    ...dasar,
    awal:()=>({...dasar.awal(),isi:{...Object.fromEntries(ids.map(id=>[id,0])),jeriken1:jeriken[0],jeriken2:jeriken[1]}}),
    pembaca:s=>({...dasar.pembaca(s),benda:id=>({...benda[id],nilai:s.isi[id],label:tulis(s.isi[id],s.a.skala)})}),
    aksi(s,a){
      if(a?.jenis!=='pindah')return dasar.aksi(s,a)
      const {benda:dari,ke}=a
      if(!ids.includes(dari)||!ids.includes(ke)||dari===ke)return {tolak:''}
      const h=alir(s.isi,dari,ke)
      return h?{state:{...s,isi:h.isi},kejadian:[{jenis:'tuang',benda:dari,ke,ml:h.ml}]}
        :{tolak:s.isi[dari]?'Wadah itu sudah penuh.':'Wadah ini sudah kosong.'}
    }
  }
}

// Tabungnya tertutup, jadi anak memilih dari tulisannya. Pelampung di dudukan menaikkan rel setinggi isi tabung,
// dan lori meluncur dari dudukan pertama sejauh relnya masih menurun.
const rel=({tabung})=>{
  const ids=tabung.map((_,i)=>'tabung'+(i+1)),ke=['pertama','kedua','ketiga','keempat','kelima']
  const benda=Object.fromEntries(tabung.map(([nilai,label],i)=>[ids[i],{rupa:'kapsul',nilai,label,nama:'tabung '+label.replace('L','liter')}]))
  const urut=[...ids].sort((x,y)=>benda[y].nilai-benda[x].nilai)
  const hitung=r=>{
    const skala=r.alat('skala'),tinggi=ids.map((_,i)=>benda[r.pada('rel',i)]?.nilai??null)
    let lewat=0
    while(lewat<ids.length&&tinggi[lewat]!==null&&(!lewat||tinggi[lewat]<tinggi[lewat-1]))lewat++
    return {tinggi,lewat,henti:lewat===ids.length?'':tinggi[lewat]===null?'putus':'tanjakan',takar,
      label:Object.fromEntries(ids.map(id=>[id,skala?tulis(benda[id].nilai,skala):benda[id].label]))}
  }
  return wadah({
    benda,
    wadah:{meja:{nama:'meja tabung',muat:ids.length},rel:{nama:'dudukan rel',muat:ids.length,tukar:true}},
    letak:{meja:ids},
    alat:{skala:rodaSkala(['campur','0,80 L','800 ml'])},
    baca:hitung,
    beres:r=>!hitung(r).henti,
    umpan(r,[k]){
      const {lewat,henti}=hitung(r)
      if(!henti)return {nada:'pas',kata:'Relnya menurun sampai ujung. Lorinya meluncur!'}
      if(k?.alat==='skala')return {nada:'maju',kata:'Tulisannya berganti. Isi tabungnya tetap.'}
      if(henti==='tanjakan')return {nada:'kurang',kata:`Lorinya tertahan. Dudukan ${ke[lewat]} lebih tinggi daripada dudukan ${ke[lewat-1]}.`}
      return {nada:'maju',kata:lewat?`Lorinya sampai di dudukan ${ke[lewat-1]}. Sesudah itu relnya masih putus.`:'Dudukan pertama masih kosong. Lorinya belum bisa berangkat.'}
    },
    langkah:r=>urutkan(r,'rel',urut),
    petunjuk(r){
      const {lewat,henti}=hitung(r)
      return [henti==='tanjakan'?`Tabung di dudukan ${ke[lewat-1]} dan ${ke[lewat]}, mana yang isinya lebih banyak?`:'Tabung mana yang isinya paling banyak di antara yang tersisa?',
        r.alat('skala')?'Bandingkan mulai dari nilai tempat yang paling besar.':'Samakan dulu satuannya dengan roda skala.','Lihat, seperti ini.']
    }
  })
}

export default {
  id:'E34',
  alur:[
    {jenis:'cerita',id:'buka',tempat:'mesin',kata:[
      {oleh:'tera',kata:'Porosnya kering. Di rak ada dua jeriken pelumas, tetapi isinya tidak sama.'},
      {oleh:'lipat',rasa:'cemas',kata:'Kalau kurang, porosnya seret. Kalau berlebih, mesinnya tersedak.'},
      {oleh:'kila',rasa:'tenang',kata:'Bismillah. Kita takar pelan-pelan, jangan ada yang tumpah.'}
    ]},
    {jenis:'coba',id:'tuang',tempat:'mesin',tugas:'Isi mesin tepat sampai garis takarnya.',
      buka:[
        {oleh:'guru',kata:'Tuang dari satu wadah ke wadah lain. Tuangan berhenti saat ada yang habis atau penuh.'},
        {oleh:'tera',kata:'Roda skala mengganti tulisannya, liter atau mililiter. Cairannya tidak ikut berubah.'}
      ],
      soal:bervarian([
        {jeriken:[1250,800],gayung:[250,300],muat:2500,garis:1500},
        {jeriken:[1400,950],gayung:[300,350],muat:2500,garis:1700},
        {jeriken:[750,1200],gayung:[350,500],muat:2500,garis:1100}
      ],tuang),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Dengar, porosnya jadi halus!'},
        {oleh:'lipat',rasa:'tenang',kata:'Sisanya kita simpan. Rel di belakang juga perlu bagian.'}
      ]},
    {jenis:'jelajah',ke:'rel',kata:'Bawa sisa pelumasnya ke rel di belakang kincir.'},
    {jenis:'coba',id:'rel',tempat:'rel',tugas:'Susun tabung dari isi terbanyak ke isi paling sedikit.',
      buka:[
        {oleh:'guru',kata:'Setiap tabung mengangkat rel setinggi isinya. Tabungnya tertutup, jadi baca tulisannya.'},
        {oleh:'tera',rasa:'malu',kata:'Aku pernah tertipu. Kukira angka yang panjang pasti lebih banyak.'}
      ],
      soal:bervarian([
        {tabung:[[600,'0,6 L'],[80,'80 ml'],[750,'750 ml'],[550,'0,55 L'],[800,'0,8 L']]},
        {tabung:[[650,'0,65 L'],[900,'900 ml'],[90,'0,09 L'],[700,'0,7 L'],[850,'0,85 L']]},
        {tabung:[[850,'0,85 L'],[1050,'1,05 L'],[500,'0,5 L'],[900,'900 ml'],[1100,'1,1 L']]}
      ],rel),
      tutup:[
        {oleh:'kila',rasa:'senang',kata:'Lorinya meluncur sampai ke bawah!'},
        {oleh:'tera',rasa:'senang',kata:'Ditulis 0,8 liter atau 0,80 liter, garisnya sama. Nol di ujung desimal tidak menambah isi.'}
      ]},
    {jenis:'tanda',tempat:'rel'},
    {jenis:'cerita',id:'tutup',tempat:'rel',kata:[
      {oleh:'kila',rasa:'senang',kata:'Alhamdulillah, tidak ada lagi bunyi berdecit.'},
      {oleh:'lipat',rasa:'heran',kata:'Eh, kenapa lantainya basah?'},
      {oleh:'tera',rasa:'cemas',kata:'Tangki kecil di sebelah kincir meluap. Insya Allah bisa kita ganti dengan yang pas.'}
    ]}
  ]
}
