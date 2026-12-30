// Pelaksana episode. Menjalankan `alur` naskah di dunia 3D: cerita, jalan, percobaan, tanda, lalu selesai.
import {pemain} from './logika.mjs'
import {aman} from './hud.mjs'
import {ayatHtml,asmaHtml,amatiHtml,renunganHtml,ucapanTanda} from './kartu.mjs'
import {pajang} from './mesin/pajang.mjs'
import {buatJalan} from './mesin/jalan.mjs'
import {Mesh,PlaneGeometry,Vector3,CylinderGeometry} from './mesin/tiga.mjs'

const {PI,min,max,sin,cos}=Math,rad=PI/180,vek=p=>p?.isVector3?p.clone():new Vector3(...p)
const bahanRupa={balok:'kayu',papan:'kayu',paket:'kayu',modul:'kayu',gulung:'kayu',ikat:'kayu',batang:'kayu',kubus:'kayu',ubin:'batu',prisma:'es',lensa:'kaca',sel:'kaca',kapsul:'kaca',suar:'kaca',
  baterai:'logam',keping:'logam',kait:'logam',beban:'logam',bilah:'logam',koin:'logam',kantong:'logam',uang:'kertas',pita:'kain',pelampung:'kayu'}
class Berhenti extends Error{}

/**
 * ctx = {M,D,hud,episode,info,musim,bab,id,simpanan,tanda,bunyi,sound,tokoh:{kila,tera,lipat},selesai(id)->bool,
 *        keluar(ke),penutup() -> {berikut}}
 * D adalah hasil bangun(M) dari dunia musim.
 */
export function buatCerita(ctx){
  const {M,D,hud,episode,id,simpanan,bunyi,sound,tokoh}=ctx,{kila}=tokoh,{gerak,kam,sentuh:S}=M,alur=episode.alur
  let mati=false,titik,tempat,babak=null,main=null,lanjutkan=null,bab=0,hadir=new Set(['kila'])
  const musimAwal=ctx.musim<2
  const jaga=p=>Promise.resolve(p).then(x=>{if(mati)throw new Berhenti();return x})
  const kunci=(l,i)=>`${id}/${l.id||i}`
  const kunciSelesai=new Set(),sisa=new Map()
  /** Keadaan akhir satu babak bila tidak tersimpan, dicari dengan penyelesai naskah supaya dunia selalu bisa dipulihkan. */
  function rampung(l,varian){
    let s=teruskan(l,varian)
    for(let n=0;n<240&&!l.soal.beres(s);n++){const h=l.soal.aksi(s,l.soal.langkah(s));if(!h.state)break;s=h.state}
    return s
  }
  const susunan=(l,i,varian,keadaan)=>{const x=D.babak?.[kunci(l,i)];return (typeof x==='function'?x({varian,keadaan,def:l.soal.susunan?.(keadaan)}):x)||{di:T(l.tempat||tempat).di,ry:T(l.tempat||tempat).hadap}}
  const singkirkan=n=>{sisa.get(n)?.();sisa.delete(n)}
  const jalan=buatJalan(D.titik,D.jalan||[],p=>kunciSelesai.has(p)||ctx.selesai(p.split('/')[0]))
  const T=n=>{const t=D.titik[n];if(!t)throw new Error(`Dunia belum punya tempat "${n}"`);return t}
  const bunyikan=(n,o)=>{try{bunyi?.main(n,o)}catch(e){console.warn(e)}}
  const adegan=async(nama,...lain)=>{const f=D.adegan?.[nama];if(f)await jaga(f({...ctx,cerita:C,...lain[0]}))}

  // Suara guru -----------------------------------------------------------------------------------------
  let bicara=null,diamkan=0,bacaUmpan=0
  function ucapkan(oleh){
    for(const t of Object.values(tokoh))t?.aturBicara(false)
    bicara=tokoh[oleh]||null
    clearTimeout(diamkan)
    sound.narrate(hud.dengar)
    // Tanpa suara guru, mulut tetap bergerak selama anak membaca.
    if(!sound.teacher&&bicara){bicara.aturBicara(true);diamkan=setTimeout(()=>bicara?.aturBicara(false),min(4200,(hud.dengar.dataset.ucap||'').split(' ').length*300))}
  }
  const pantau=new MutationObserver(perubahan=>{
    const tombol=perubahan.at(-1).target
    const ya=tombol.getAttribute('data-speaking')==='true'
    bunyi?.redam?.(ya)
    if(tombol!==hud.dengar)return
    bicara?.aturBicara(ya)
    hud.aturTombol('lanjut',{ajak:!ya})
  })
  const amati=tombol=>pantau.observe(tombol,{attributes:true,attributeFilter:['data-speaking']})
  amati(hud.dengar)

  // Tokoh dan kamera -----------------------------------------------------------------------------------
  const pusatTokoh=()=>[...hadir].map(n=>tokoh[n]).filter(t=>t?.akar.visible)
  function tempatTeman(t,n){
    const d=T(t),b=vek(d.di),h=(d.hadap??0)*rad
    if(d[n]){const [x,y,z,a]=d[n];return {p:new Vector3(x,y,z),h:(a??d.hadap??0)*rad}}
    if(n==='kila')return {p:b,h}
    if(n==='lipat')return null
    const s=n==='tera'?1.15:-1.15
    return {p:b.clone().add(new Vector3(cos(h)*s,0,-sin(h)*s-.1)),h:h-s*.32}
  }
  function siapkanTokoh(l,i,t=tempat,langsung=false,bagian=''){
    const peran=D.peran?.[kunci(l,i)+(bagian&&':'+bagian)]||(bagian?null:D.peran?.[kunci(l,i)])||{},oleh=new Set([...(l.kata&&Array.isArray(l.kata)?l.kata:[]),...(l.buka||[]),...(l.tutup||[])].map(k=>k.oleh))
    for(const n of ['kila','tera','lipat']){
      const o=tokoh[n]
      if(!o)continue
      const p=peran[n],ya=p===false?false:Array.isArray(p)?true:n==='kila'||oleh.has(n)||hadir.has(n)
      const q=Array.isArray(p)?{p:new Vector3(p[0],p[1],p[2]),h:(p[3]||0)*rad}:tempatTeman(t,n)
      if(!ya||!q){o.akar.visible=false;hadir.delete(n);continue}
      const baru=!o.akar.visible||!hadir.has(n)
      o.akar.visible=true;hadir.add(n)
      if(langsung||baru)o.taruh(q.p,q.h)
      else if(o.akar.position.distanceTo(q.p)>.25&&!o.berjalan)o.jalan([q.p]).then(()=>o.aturHadap(q.h))
      else o.aturHadap(q.h)
    }
  }
  function bingkaiCerita(t=tempat,langsung=false){
    const d=T(t),k=d.kamera||{}
    kam.setel()
    kam.bingkai(()=>{
      const p=[]
      for(const o of pusatTokoh())if(o.nama!=='lipat'||!d.lipatJauh){const q=o.akar.position,l=o.nama==='lipat'?2.1:.62;p.push(new Vector3(q.x-l,q.y-.1,q.z),new Vector3(q.x+l,q.y+o.tinggi+.25,q.z))}
      for(const q of k.titik||[])p.push(vek(q))
      if(p.length<3)p.push(vek(d.di).add(new Vector3(-1.5,0,0)),vek(d.di).add(new Vector3(1.5,1.7,0)))
      return p
    },{putar:k.putar??0,angkat:k.angkat??14,dekat:k.dekat??5.4,longgar:1.22,tegak:k.tegak,rebah:k.rebah},langsung)
  }

  const tunggu=()=>jaga(new Promise(r=>{lanjutkan=r}))
  const maju=()=>{const f=lanjutkan;lanjutkan=null;f?.()}

  /** Satu rangkaian balon ucapan. */
  async function katakan(daftar,l,i,bagian=''){
    const baris=titik.dialog?.bagian===bagian?titik.dialog.n:0
    for(const [n,k] of (daftar||[]).entries()){
      if(n<baris&&baris<daftar.length)continue
      titik.dialog={bagian,n}
      simpanan.catat(id,{...titik,tempat})
      const o=tokoh[k.oleh]
      for(const t of pusatTokoh())if(t!==o)t.lirik(o?.akar.visible?o.kepala:null)
      if(o){o.aturRasa(k.rasa||'tenang');o.lirik(null);if(k.rasa==='semangat'||k.rasa==='senang')o.lengan(1.5,1.5);else if(k.rasa==='heran')o.lengan(.5,.2,.5);else if(k.rasa==='cemas')o.lengan(1.1,1.1,-.35);else o.lengan(.15,.15)}
      // Titik pijak momen khusus dunia, misalnya peti yang bergetar saat ketukan terdengar.
      const kunciBaris=`${kunci(l,i)}${bagian?':'+bagian:''}:${n}`
      hud.tulis({oleh:k.oleh,kata:k.kata,mode:'cerita',tombol:[{aksi:'lanjut',teks:'Lanjut',ikon:'lanjut',utama:true,klik:()=>{bunyikan('ketuk');maju()}}]})
      ucapkan(k.oleh)
      // Gerakan khusus dimulai saat suara benar-benar terdengar. Ketukan
      // Lanjut boleh lebih awal, tombol Hentikan tetap bisa melewati suara.
      const khusus=jaga(sound.whenStarted(hud.dengar)).then(()=>adegan(kunciBaris))
      khusus.catch(()=>{})
      await tunggu()
      await jaga(Promise.all([khusus,sound.whenDone(hud.dengar)]))
      if(o)o.lengan(0,0)
    }
    delete titik.dialog
    for(const t of pusatTokoh()){t.aturBicara(false);t.lirik(null)}
  }

  // Jelajah --------------------------------------------------------------------------------------------
  const cincin=new Mesh(new PlaneGeometry(1.7,1.7).rotateX(-PI/2),M.pendar({warna:'#ffd880',kuat:1.5,pola:'cincin'})),tiang=new Mesh(new CylinderGeometry(.62,.5,3.2,36,1,true).translate(0,1.6,0),M.pendar({warna:'#ffcf72',kuat:.5,pola:'kerucut'}))
  cincin.userData.tanpaPeta=tiang.userData.tanpaPeta=true
  cincin.visible=tiang.visible=false
  cincin.renderOrder=tiang.renderOrder=6
  M.adegan.add(cincin,tiang)
  M.ambien(t=>{if(!cincin.visible)return;const s=1+.08*sin(t*3);cincin.scale.setScalar(s);tiang.material.uniforms.uKuat.value=.7+.22*sin(t*3)})
  let langkahKaki=0
  M.simpanBuang(M.tiapTokoh(dt=>{if(kila.berjalan&&(langkahKaki-=dt)<0){langkahKaki=.29;bunyikan('langkah',{bahan:D.titik[tempat]?.lantai||D.lantai||'kayu',kuat:.5})}}))

  async function jelajah(l,i){
    const ke=T(l.ke),p=vek(ke.di),khusus=D.perjalanan?.[`${id}>${l.ke}`]
    siapkanTokoh(l,i,tempat)
    cincin.position.copy(p).y+=.06;tiang.position.copy(p)
    cincin.visible=tiang.visible=true
    for(const t of pusatTokoh()){t.aturRasa('tenang');t.lirik(p)}
    kam.setel()
    const k=ke.kamera||{},ikut=ke.ikut||k.ikut
    kam.bingkai(()=>[kila.akar.position.clone().add(new Vector3(0,-.1,0)),kila.akar.position.clone().add(new Vector3(0,1.7,0)),p.clone().add(new Vector3(-.7,0,.5)),p.clone().add(new Vector3(.7,1.8,-.5))],{putar:l.putar??T(tempat).kamera?.putar??0,angkat:l.angkat??27,longgar:1.2,dekat:6,tegak:k.jelajah?.tegak,rebah:k.jelajah?.rebah})
    let jalanSampai,sibuk=false
    const sampai=new Promise(r=>{jalanSampai=r})
    const pergi=async tujuan=>{
      if(mati||sibuk==='tuntas')return
      const lintasan=jalan.cari(kila.akar.position,tujuan)
      if(!lintasan){bunyikan('tolak');kila.aturRasa('heran');hud.tulis({oleh:'kila',mode:'jelajah',tugas:l.kata,kata:'Jalan itu belum tersambung.',tombol:tombol()});return}
      bunyikan('ketuk')
      kila.lirik(null)
      kam.ikuti(kila,{putar:kam.tergeser?0:(ikut?.putar??l.putar??T(tempat).kamera?.putar??0),angkat:ikut?.angkat??24,jarak:ikut?.jarak??8.5})
      for(const n of ['tera'])if(hadir.has(n)&&tokoh[n].akar.visible&&!Array.isArray(D.peran?.[kunci(l,i)]?.[n]))gerak.jeda(.35).then(()=>!mati&&tokoh[n].jalan(lintasan.length>2?lintasan.slice(0,-2):lintasan))
      const ya=await kila.jalan(lintasan)
      if(ya&&!mati&&kila.akar.position.distanceTo(p)<.75){sibuk='tuntas';jalanSampai()}
    }
    const tombol=()=>[{aksi:'jalan',teks:'Jalan ke sana',ikon:'jalan',utama:true,klik:()=>khusus?jalanSampai('khusus'):pergi(l.ke)}]
    hud.tulis({oleh:'guru',tugas:l.kata,kata:'',mode:'jelajah',tombol:tombol()})
    ucapkan('guru')
    S.daftar({id:'t:'+l.ke,jenis:'tanah',nama:'Jalan ke '+(ke.nama||l.ke),titik:()=>p.clone().add(new Vector3(0,.4,0)),jari:1,utama:1,ketuk:()=>khusus?jalanSampai('khusus'):pergi(l.ke)})
    S.kosong=q=>{
      if(khusus)return jalanSampai('khusus')
      const n=jalan.ketuk(kam.layar,q.x,q.y)
      if(n>=0)pergi(n)
      else sentuhDunia(q)
    }
    const cara=await jaga(sampai)
    S.hapus('t:'+l.ke);S.kosong=sentuhDunia
    cincin.visible=tiang.visible=false
    if(cara==='khusus')await jaga(khusus({...ctx,cerita:C}))
    await jaga(sound.whenDone(hud.dengar))
    tempat=l.ke
    M.percik?.(p.clone().add(new Vector3(0,.3,0)),{jumlah:10})
    bunyikan('dekat')
  }

  // Benda dunia yang boleh disentuh kapan saja: lonceng angin, lentera, batu. Hanya hadiah kecil.
  function sentuhDunia(q){
    const w=D.tanah&&M.air&&S.bidang(q.x,q.y,M.air.y)
    for(const s of D.sentuhan||[]){
      const p=S.layar(vek(s.di))
      if(p.z<1&&Math.hypot(p.x-q.x,p.y-q.y)<max(30,(s.jari||.6)*p.s)){s.saat?.({...ctx,cerita:C});if(s.bunyi)bunyikan(...[].concat(s.bunyi));return true}
    }
    if(w&&w.distanceTo(M.kamera.position)<34&&D.tanah(w.x,w.z)<M.air.y){M.air.riak(w.x,w.z,.8);bunyikan('cipratan',{kuat:.4});return true}
    return false
  }
  S.kosong=sentuhDunia

  // Percobaan ------------------------------------------------------------------------------------------
  async function coba(l,i){
    const lanjutan=titik.keadaan?.[l.id],mula=lanjutan&&!l.soal.beres(lanjutan)?lanjutan:undefined,varian=titik.varian%l.soal.varian
    siapkanTokoh(l,i)
    main=pemain(l.soal,{varian,keadaan:mula||teruskan(l,varian),riwayat:mula?titik.riwayat:[]})
    let tingkat=0,sibukContoh=false,urutan=0
    const konfig=susunan(l,i,varian,main.keadaan)
    // Benda yang dibawa dari babak sebelumnya sekarang dipegang babak ini.
    for(const n of [l.terus?.dari,...(konfig.ganti||[])])if(n)singkirkan(n)
    const segarkanTombol=()=>{hud.aturTombol('batal',{mati:!main.riwayat.length});hud.aturTombol('ulang',{mati:!main.riwayat.length})}
    const simpan=()=>{titik.keadaan[l.id]=main.keadaan;titik.riwayat=main.riwayat;simpanan.catat(id,{...titik,tempat})}
    let selesaiBabak
    const tuntas=new Promise(r=>{selesaiBabak=r})
    const tombol=()=>[
      {aksi:'petunjuk',teks:'Petunjuk',ikon:'petunjuk',klik:()=>bantu()},
      {aksi:'batal',teks:'Batal',ikon:'batal',label:'Batalkan satu gerakan',mati:!main.riwayat.length,klik:()=>mundur(main.batal())},
      {aksi:'ulang',teks:'Ulang',ikon:'ulang',label:'Ulangi dari awal',mati:!main.riwayat.length,klik:()=>mundur(main.ulang())}]
    const tampilTugas=(kata='',nada='',oleh='guru')=>{hud.tulis({oleh,tugas:l.tugas,kata,mode:'coba',nada,tombol:tombol()})}
    function lakukan(a){
      if(mati||!babak)return null
      const h=main.lakukan(a)
      clearTimeout(bacaUmpan)
      if(h.tolak!==undefined)return h
      // Alat yang masih diputar baru dinilai setelah berhenti, jadi melewati jawaban tidak mengakhiri percobaan
      // dan umpannya tidak dibacakan bertubi-tubi.
      const nomor=++urutan,diputar=h.kejadian.some(e=>e.jenis==='putar'),sesi=sound.generation
      tingkat=0
      babak.tampil(h.state,h.kejadian)
      // Tulisan dan raut Kila tidak mendahului akibat yang sedang terjadi di dunia.
      const terlihat=babak.akibat.then(d=>d?gerak.jeda(d):true),masih=()=>!mati&&babak&&nomor===urutan
      simpan()
      segarkanTombol()
      for(const e of h.kejadian){if(e.jenis==='kemas')bunyikan('kemas',{tunda:.1});else if(e.jenis==='buka')bunyikan('buka');else if(e.jenis==='tekan')bunyikan('mesin');else if(e.jenis==='penuh')bunyikan('penuh',{tunda:.42})}
      if(h.umpan){
        const {nada,kata}=h.umpan
        terlihat.then(()=>{
          if(!masih()||!h.beres&&sesi!==sound.generation)return
          kila.aturRasa(nada==='pas'?'senang':nada==='lebih'?'heran':nada==='maju'?'semangat':'tenang')
          tampilTugas(kata,nada);hud.dengar.dataset.ucap=kata
          if(!diputar&&(h.beres||nada==='lebih'))ucapkan('guru')
          // Anak yang belum membaca tetap mendengar umpannya, tetapi hanya bila ia berhenti sejenak.
          else if(!h.beres)bacaUmpan=setTimeout(()=>{
            if(masih()&&sesi===sound.generation&&hud.dengar.dataset.ucap===kata)ucapkan('guru')
          },musimAwal||nada==='lebih'?450:1300)})
      }
      if(h.beres){
        const nilai=()=>{
          if(!masih())return
          if(S.menarik)return void gerak.jeda(.2).then(nilai)
          if(diputar)ucapkan('guru')
          selesaiBabak()
        }
        terlihat.then(()=>gerak.jeda(diputar?.5:.35)).then(nilai)
      }
      return h
    }
    function mundur(h){
      if(!h)return
      urutan++
      clearTimeout(bacaUmpan)
      sound.stop()
      bunyikan('angkat',{nada:-4})
      babak.tampil(h.state,h.kejadian)
      simpan();segarkanTombol()
      kila.aturRasa('tenang')
      tampilTugas()
    }
    async function bantu(){
      if(sibukContoh||!babak||main.beres)return
      clearTimeout(bacaUmpan)
      const p=l.soal.petunjuk(main.keadaan),n=min(2,tingkat)
      tingkat=(tingkat+1)%3
      babak.lepasPilih()
      kila.aturRasa('heran')
      tampilTugas(p[n],'','kila')
      hud.dengar.dataset.ucap=p[n]
      ucapkan('kila')
      bunyikan('dekat')
      if(n===2){sibukContoh=true;await babak.contoh(l.soal.langkah(main.keadaan));sibukContoh=false}
    }
    babak=pajang(M,{soal:l.soal,keadaan:main.keadaan,konfig,lakukan,tokoh,saat:(jenis,d)=>{
      if(jenis==='ambil')bunyikan('angkat',{bahan:bahanRupa[d.b.rupa]})
      else if(jenis==='mendarat')bunyikan('letak',{bahan:bahanRupa[d.b.rupa]})
      else if(jenis==='putar')bunyikan('putar')
      else if(jenis==='luput')bunyikan('tolak',{kuat:.5})
      else if(jenis==='tolak'){bunyikan('tolak');if(d.alasan){kila.aturRasa('heran');tampilTugas(d.alasan,'','kila');ucapkan('kila')}}
    }})
    if(!l.soal.susunan&&!konfig.pasang)console.warn('Babak tanpa pajangan:',kunci(l,i))
    babak.kunci(true)
    babak.bingkai()
    await katakan(mula?[]:l.buka,l,i,'buka')
    babak.kunci(false)
    babak.bingkai()
    tampilTugas()
    ucapkan('guru')
    for(const t of pusatTokoh())t.lirik(babak.titik()[0])
    simpan()
    await jaga(tuntas)
    babak.kunci(true)
    kila.aturRasa('senang')
    bunyikan('berhasil')
    hud.tulis({oleh:'guru',tugas:'',kata:hud.dengar.dataset.ucap||'Pas!',mode:'cerita',nada:'pas',tombol:[]})
    for(const t of pusatTokoh())if(t.nama!=='lipat'){t.lonjak(2);t.lengan(2.4,2.4)}
    await jaga(babak.rayakan())
    kunciSelesai.add(kunci(l,i))
    delete titik.keadaan[l.id];titik.riwayat=[]
    titik.akhir={...titik.akhir,[l.id]:main.keadaan}
    // Dunia mengambil alih benda yang sudah tersusun sebelum pajangannya dilepas, jadi tidak ada yang berkedip.
    D.tuntas?.(kunci(l,i),{langsung:false,varian,keadaan:main.keadaan})
    await adegan(kunci(l,i)+':beres',{babak})
    // Perayaan berjalan bersama pujian. Dialog penutup menunggu suaranya.
    await jaga(sound.whenDone(hud.dengar))
    for(const t of pusatTokoh())t.lengan(0,0)
    clearTimeout(bacaUmpan)
    if(konfig.tinggal)sisa.set(l.id,babak.tinggalkan())
    else babak.lepas()
    babak=null
    main=null
    if(l.tutup?.length){siapkanTokoh({...l,kata:[],buka:[]},i,tempat,false,'tutup');bingkaiCerita();await katakan(l.tutup,l,i,'tutup')}
  }
  /**
   * `terus:{dari,peta}` pada langkah coba membawa susunan babak sebelumnya. Balok merah yang dipasang anak
   * di jembatan tetap merah di babak berikutnya. Dipakai hanya bila jumlah di tiap wadah tetap sama.
   */
  function teruskan(l,varian){
    const lalu=l.terus&&titik.akhir?.[l.terus.dari],awal=l.soal.awal(varian)
    if(!lalu?.b||lalu.v!==awal.v||!awal.b)return awal
    const b={},isi={},hitung=x=>Object.values(x).reduce((h,[w])=>({...h,[w]:(h[w]||0)+1}),{})
    for(const [id,[w,i]] of Object.entries(lalu.b).filter(([id])=>awal.b[id]).sort((p,q)=>p[1][1]-q[1][1])){const ke=l.terus.peta?.[w]||w;b[id]=[ke,isi[ke]=(isi[ke]??-1)+1]}
    const x=hitung(b),y=hitung(awal.b)
    return Object.keys(b).length===Object.keys(awal.b).length&&Object.keys(y).every(w=>x[w]===y[w])?{...awal,b}:awal
  }

  // Tanda kebesaran Allah --------------------------------------------------------------------------------
  async function tanda(l,i){
    const t=ctx.tanda?.[id]
    if(!t)return
    siapkanTokoh(l,i)
    const d=T(tempat),k=d.tanda||D.tanda?.[id]||{}
    kam.setel()
    if(k.titik)kam.bingkai(k.titik,{angkat:8,longgar:1.1,...k})
    else bingkaiCerita()
    bunyikan('tanda')
    for(const o of pusatTokoh()){o.aturRasa('tenang');o.lirik(k.titik?vek(k.titik[0]):null)}
    const kartu=async(isi,tombol,utama)=>{
      const p=hud.panel(`${isi}<div class="pt-panel-tombol"><button type="button" class="pt-kecil" data-t="dengar" aria-pressed="false">Dengarkan</button><button type="button" class="pt-utama" data-t="lanjut">${tombol}</button></div>`,{label:'Tanda kebesaran Allah',kelas:'pt-panel-tanda'})
      p.querySelector('[data-t=lanjut]').onclick=()=>{if(sound.reciting)sound.stop();bunyikan('ketuk');maju()}
      hud.dengar.dataset.ucap=utama||''
      const b=p.querySelector('[data-t=dengar]')
      if(!utama){
        b.hidden=true
        sound.stop()
        await tunggu()
        return
      }
      b.dataset.ucap=utama
      b.dataset.oleh='guru'
      amati(b)
      sound.narrate(b)
      await tunggu()
      await jaga(sound.whenDone(b))
    }
    hud.sembunyi()
    const [awal,renungan]=ucapanTanda(t)
    await jaga(kartu(`<p class="pt-tanda-label">Tanda kebesaran Allah</p><h2>${aman(t.judul)}</h2>${amatiHtml(id,t)}`,'Lalu?',awal))
    await jaga(kartu(`<p class="pt-tanda-label">${aman(t.judul)}</p>${renunganHtml(t)}`,'Baca ayatnya',renungan))
    await jaga(kartu(`<p class="pt-tanda-label">${aman(t.judul)}</p>${ayatHtml(t.ayat)}${asmaHtml(t.asma,t.ayat)}`,'Simpan di jurnal'))
    simpanan.temukan(id)
    bunyikan('jurnal')
    hud.tutupPanel()
  }

  // Alur utama -------------------------------------------------------------------------------------------
  async function jalankan(mulaiDari){
    titik={langkah:0,varian:0,keadaan:{},riwayat:[],...mulaiDari}
    if(!alur[titik.langkah])throw new Error('Titik simpan di luar alur '+id)
    titik.keadaan={...titik.keadaan}
    // Tanpa catatan tempat, tokoh berada di tempat terakhir sebelum langkah ini.
    tempat=titik.tempat&&D.titik[titik.tempat]?titik.tempat:alur.slice(0,titik.langkah).reduce((t,l)=>l.ke||l.tempat||t,'')||alur.find(l=>l.tempat)?.tempat||Object.keys(D.titik)[0]
    D.tata?.({varian:titik.varian,langkah:titik.langkah})
    // Saat dialog penutup, percobaannya sudah selesai dan perubahannya harus tetap terlihat.
    const kini=alur[titik.langkah],akhir=titik.akhir?.[kini.id]
    const tutup=titik.dialog?.bagian==='tutup'&&kini.jenis==='coba'&&akhir&&kini.soal.beres(akhir)
    alur.slice(0,titik.langkah+(tutup?1:0)).forEach((l,i)=>{
      if(l.jenis!=='coba')return
      const varian=titik.varian%l.soal.varian,simpanan=titik.akhir?.[l.id],keadaan=simpanan?.b||simpanan?.a?simpanan:rampung(l,varian)
      titik.akhir={...titik.akhir,[l.id]:keadaan}
      kunciSelesai.add(kunci(l,i))
      const konfig=susunan(l,i,varian,keadaan)
      for(const n of [l.terus?.dari,...(konfig.ganti||[])])if(n)singkirkan(n)
      if(konfig.tinggal){const b=pajang(M,{soal:l.soal,keadaan,konfig:{...konfig,pasang:null},lakukan:()=>null});sisa.set(l.id,b.tinggalkan())}
      D.tuntas?.(kunci(l,i),{langsung:true,varian,keadaan})
    })
    // Teman yang sudah datang sebelum titik simpan tetap hadir sesudah dilanjutkan.
    for(const l of alur.slice(0,titik.langkah))for(const k of [...(Array.isArray(l.kata)?l.kata:[]),...(l.tutup||[])])if(tokoh[k.oleh])hadir.add(k.oleh)
    siapkanTokoh(alur[min(titik.langkah,alur.length-1)],titik.langkah,tempat,true)
    bingkaiCerita(tempat,true)
    try{
      for(bab=titik.langkah;bab<alur.length;bab++){
        const l=alur[bab]
        titik.langkah=bab
        hud.maju(bab,alur.length)
        simpanan.catat(id,{...titik,tempat})
        if(l.jenis!=='jelajah'&&l.tempat&&l.tempat!==tempat){
          // Pindah tempat tanpa langkah jelajah: tokoh berjalan sendiri, atau layar berganti bila jauh.
          const lintasan=jalan.cari(kila.akar.position,l.tempat)
          tempat=l.tempat
          if(lintasan&&lintasan.length<26){kam.ikuti(kila,{putar:T(tempat).kamera?.putar??0});await jaga(kila.jalan(lintasan,{cepat:2.8}))}
          else siapkanTokoh(l,bab,tempat,true)
        }
        if(l.jenis==='cerita'){siapkanTokoh(l,bab);bingkaiCerita();await adegan(kunci(l,bab));await katakan(l.kata,l,bab)}
        else if(l.jenis==='jelajah')await jelajah(l,bab)
        else if(l===kini&&tutup){
          siapkanTokoh(l,bab,tempat,true,'tutup')
          await katakan(l.tutup,l,bab,'tutup')
        }
        else if(l.jenis==='coba')await coba(l,bab)
        else if(l.jenis==='tanda')await tanda(l,bab)
      }
      await adegan(id+':tamat')
      hud.maju(alur.length,alur.length)
      simpanan.tamat(id)
      D.keadaan?.(ctx.selesai,id)
      ctx.penutup()
    }catch(e){
      if(!(e instanceof Berhenti))throw e
    }
  }

  const C={jalankan,maju,bunyikan,katakan,bingkaiCerita,siapkanTokoh,
    get tempat(){return tempat},get babak(){return babak},get main(){return main},get soal(){return main&&alur[bab].soal},get titik(){return {...titik,tempat}},get langkah(){return bab},get hadir(){return hadir},
    pusatkan(){kam.setel();kam.ulang()},
    henti(){
      if(mati)return
      mati=true
      pantau.disconnect()
      sound.stop()
      bunyi?.redam?.(false)
      clearTimeout(diamkan)
      clearTimeout(bacaUmpan)
      S.kosong=null
      const f=lanjutkan;lanjutkan=null;f?.()
      babak?.lepas();babak=null
      for(const n of [...sisa.keys()])singkirkan(n)
      M.adegan.remove(cincin,tiang)
      hud.tutupPanel()
    }}
  return C
}
