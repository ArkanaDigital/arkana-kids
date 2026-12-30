// Panggung Main bebas: papan 10 × 7 yang sama, dimainkan di tempat 3D sungguhan.
// Letak tiap benda ditentukan oleh tombol HTML-nya. Pusat tombol ditembakkan dari kamera ke dunia, jadi gambar,
// sentuhan, papan ketik, petunjuk dan tampilan 2D selalu menunjuk benda yang sama.
import {Box3,Color,Euler,Group,InstancedMesh,Matrix4,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {buatMesin,pilihMutu} from '../mesin/inti.mjs'
import {buatAngka} from '../mesin/angka.mjs'
import {buatPercik} from '../mesin/percik.mjs'
import {pegas} from '../mesin/gerak.mjs'
import {buatBunyi} from '../bunyi.mjs'
import {ingatLuring,modeUji,muatGaya} from '../lingkungan.mjs'
import {rakitMainan} from './mainan.mjs'
import {buatWajah} from './wajah.mjs'

const {PI,sin,cos,tan,max,min,abs,exp}=Math,rad=PI/180
const tanpaRupa=new Set(['kosong','tanya','minus'])
const nada={selected:'#ffc64a',success:'#5ff0b4',danger:'#ff7a5c'}

// Dunia terakhir disimpan sebentar supaya pindah ke misi berikutnya tidak memuat ulang apa pun.
let simpan=null

/** Dunia satu permainan: mesin, tempatnya, dan rupa benda yang dipakai bersama semua misi. */
async function siapkan(game,opsi){
  if(simpan?.game===game&&!simpan.putus){clearTimeout(simpan.tunda);return simpan}
  simpan?.buang()
  const {default:bangun,gaya}=await import(`./${game}.mjs`),kanvas=document.createElement('canvas')
  // Tempat yang menggambar sendiri takaran, rel atau neracanya menyembunyikan versi HTML-nya lewat berkas gaya kecil.
  if(gaya)await muatGaya(new URL(`./${game}.css`,import.meta.url).href)
  kanvas.className='arc-dunia'
  kanvas.setAttribute('aria-hidden','true')
  const S={game,kanvas,putus:false,saatPutus:null,tunda:0,contoh:new Map()}
  const M=S.M=buatMesin(kanvas,{...opsi,hilang(){S.putus=true;S.saatPutus?.()}})
  S.buang=()=>{clearTimeout(S.tunda);if(simpan===S)simpan=null;M.bongkar();kanvas.remove()}
  try{
    M.angka=buatAngka(M)
    M.percik=buatPercik(M)
    M.bunyi=()=>{}
    S.kamera=buatKamera(M)
    S.P=S.kamera.P
    S.L=bangun(M,S.P)
    M.adegan.add(S.P.papan)
    S.wajah=buatWajah(M)
    simpan=S
  }catch(e){S.buang();throw e}
  return S
}

/**
 * Kamera menghadap titik tengah papan. Di bidang yang melewati titik itu, satu petak papan selalu satu satuan dunia,
 * di ponsel tegak maupun layar lebar. Geseran jari hanya memutarnya sedikit lalu kembali.
 */
function buatKamera(M){
  const k=M.kamera,sudut=pegas(0,{kaku:7}),v=new Vector3(),w=new Vector3(),nol=new Vector3()
  let c={angkat:24,putar:0,fov:52,fovRebah:36},angkat=24,getar=0,u=39,kiri=0,atas=0,datang=0
  const P={M,k,papan:new Group(),vy:1,jarak:22,tegak:true,lebar:10,tinggi:20,satuan:.955,
    /** Titik di bidang papan. x 0–10, y 0–7 dari atas, z menjauhi papan ke arah kamera. */
    di:(x,y,z=0,ke=new Vector3())=>ke.set(x-5,-(y-3.5)*P.vy,z).applyQuaternion(P.papan.quaternion),
    /** Titik papan yang sama, tetapi jatuh di bidang mendatar setinggi `y`. `geser` menurunkannya di layar. */
    lantai(x,y,tinggi=0,geser=0,ke=new Vector3()){
      P.di(x,y,0,ke).addScaledVector(w.set(0,-1,0).applyQuaternion(P.papan.quaternion),geser)
      const a=v.copy(ke).sub(P.asal)
      return ke.copy(P.asal).addScaledVector(a,(tinggi-P.asal.y)/min(-.02,a.y))
    },
    /** Berapa kali lebih besar sebuah benda di titik ini supaya ukurannya di layar tetap sama. */
    skala:q=>v.copy(q).sub(P.asal).dot(P.pandang)/P.jarak,
    asal:new Vector3(),pandang:new Vector3(),kanan:new Vector3(1,0,0)}
  function letakkan(){
    const a=(angkat+7*datang)*rad,b=c.putar*rad+sudut.x-.16*datang
    k.position.set(sin(b)*cos(a),sin(a),cos(b)*cos(a)).multiplyScalar(P.jarak*(1+.34*datang))
    if(M.air)k.position.y=max(k.position.y,M.air.y+.4)
    if(getar>.0005)k.position.y+=getar*sin(M.waktu*52)
    k.lookAt(nol)
    k.updateMatrixWorld()
  }
  M.simpanBuang(M.tiapTokoh(dt=>{
    if(M.diam)sudut.loncat(sudut.tuju)
    sudut.maju(dt)
    getar*=exp(-9*dt)
    letakkan()
    if(!sudut.diam)M.bangun(.3)
    const f=M.pasca.u.uFokus.value
    f.set(P.jarak,max(3.2,P.jarak*.5),.85,.5)
  }))
  M.kam={hentak(n=.05){if(!M.diam)getar=max(getar,n);M.bangun(1)}}
  return {P,
    putar(n){sudut.tuju=max(-.26,min(.26,n));M.bangun(2)},
    /** Sampai di tempat ini dari orbit: kamera melayang turun sebentar, lalu papannya pas dengan tombolnya. */
    datang(){if(!M.diam)M.gerak.dari(1.1,k=>{datang=1-k},{ease:'keluar',atas:k,saat:'datang'}).then(()=>{datang=0})},
    /** Baca ukuran layar dan letak papan di dalamnya. */
    ukur(kanvas,papan,teater,L){
      c={...c,...L.kamera}
      const r=kanvas.getBoundingClientRect(),s=papan.getBoundingClientRect(),t=teater.getBoundingClientRect()
      if(!r.width||!s.width)return false
      kiri=s.left-r.left;atas=s.top-r.top;u=s.width/10
      P.tegak=r.width/r.height<.8
      P.vy=s.height/7/u
      P.satuan=min(.0955*t.width,.1355*t.height)/u
      P.lebar=r.width/u;P.tinggi=r.height/u
      const fov=P.tegak?c.fov:c.fovRebah
      angkat=P.tegak?c.angkat:c.angkatRebah??c.angkat
      P.jarak=P.tinggi/(2*tan(fov*rad/2))
      k.fov=fov
      M.ukur(r.width,r.height)
      k.setViewOffset(r.width,r.height,r.width/2-kiri-s.width/2,r.height/2-atas-s.height/2,r.width,r.height)
      const x=sudut.x,d=datang
      sudut.x=datang=0;letakkan()
      P.asal.copy(k.position);P.papan.quaternion.copy(k.quaternion)
      P.pandang.set(0,0,-1).applyQuaternion(k.quaternion);P.kanan.set(1,0,0).applyQuaternion(k.quaternion)
      P.papan.updateMatrixWorld()
      sudut.x=x;datang=d;letakkan()
      return true
    }}
}

/** Cincin cahaya di bawah benda yang dipilih, pas, atau berlebih. Satu gambar untuk tiap warna. */
function buatCincin(M){
  const m=new Matrix4(),g=new PlaneGeometry(2,2).rotateX(-PI/2),isi={}
  for(const [n,w] of Object.entries(nada)){
    const x=isi[n]=new InstancedMesh(g,M.pendar({warna:w,kuat:.95,pola:'cincin'}),16)
    x.frustumCulled=false;x.count=0;x.renderOrder=3;x.userData.tanpaPeta=true;x.layers.set(1)
    M.adegan.add(x)
  }
  return {mulai(){for(const x of Object.values(isi))x.count=0},
    taruh(n,di,q,s){const x=isi[n];if(!x)return;m.compose(di,q,new Vector3(s,1,s));x.setMatrixAt(x.count++,m)},
    usai(){for(const x of Object.values(isi)){x.visible=x.count>0;x.instanceMatrix.needsUpdate=true}}}
}

/**
 * panggung(root,{game,sound,simpanan,putus}) -> {show,refresh,carry,pause,rotate,destroy}
 * `root` adalah #arcade. `putus` dipanggil bila gambar 3D hilang supaya permainan kembali ke tampilan 2D.
 */
export async function panggung(root,{game,sound,simpanan,putus}){
  const field=root.querySelector('.stage'),teater=root.querySelector('.theatre'),uji=modeUji()
  const diam=matchMedia('(prefers-reduced-motion:reduce)').matches
  const [S]=await Promise.all([siapkan(game,{mutu:uji?.mutu||pilihMutu(),uji,diam}),muatGaya(new URL('./bebas.css',import.meta.url).href)])
  const {M,L,P,kanvas,contoh,kamera}=S,{gerak}=M,isi=S.isi??=new Group(),cincin=S.cincin??=buatCincin(M)
  const q0=new Quaternion(),e=new Euler(),v=new Vector3(),w=new Vector3(),kotakBatas=new Box3()
  let pajangan=new Map(),pegang=null,hidup=true,wajah=root.dataset.faces!=='off',terakhir=null
  M.diam=diam
  S.saatPutus=putus
  // Bunyi tempatnya mengikuti sakelar suara yang sama, dan mengecil sendiri saat pemandu bicara.
  let bunyi=null
  try{bunyi=buatBunyi(globalThis,sound);bunyi.aturSuasana(simpanan?.pilihan('suasana',true)??true);bunyi.suasana(L.suasana||'teluk')}catch(e){console.warn('Bunyi dunia tidak tersedia',e)}
  M.bunyi=(n,o)=>{try{bunyi?.main(n,o)}catch(e){console.warn(e)}}
  const bangunkan=()=>bunyi?.siap()
  for(const n of ['pointerdown','pointerup','keydown'])root.addEventListener(n,bangunkan,true)
  root.prepend(kanvas)
  M.adegan.add(isi)
  isi.clear()
  L.mulai?.(P)

  function rupa(nama){
    if(contoh.has(nama))return contoh.get(nama)
    const g=L.rupa?.[nama]?.(M,P)||rakitMainan(M,nama)
    if(!g.userData.ukur){
      g.updateMatrixWorld(true)
      kotakBatas.setFromObject(g,true)
      const s=kotakBatas.getSize(new Vector3())
      g.userData.ukur=[s.x,s.y,s.z]
    }
    g.userData.nama=nama
    contoh.set(nama,g)
    return g
  }

  /** Letak dan ukuran satu benda di dunia, dihitung dari tombolnya. */
  function letak(item){
    const [l,t]=rupa(item.model).userData.ukur,lebar=item.size*P.satuan,bidang=typeof L.bidang==='function'?L.bidang(item):L.bidang||'papan'
    const besar=(L.besar?.[item.model]??1)*(item.label!=null&&item.label!==''?.74:.82)
    const turun=lebar*(item.label!=null&&item.label!==''?.27:.36)
    let di,k=1
    if(bidang==='papan'||bidang.papan!==undefined)di=P.di(item.x,item.y+turun/P.vy,bidang.papan||0)
    else di=P.lantai(item.x,item.y,bidang.lantai||0,turun)
    // Sedikit mengecil di kejauhan, supaya papan tetap terbaca tetapi lautnya terasa dalam.
    k=P.skala(di)**(1-(L.susut||0))
    return {di,s:lebar*besar*k/max(l,t),jari:lebar*.5*k,hadap:(L.hadap?.[item.model]??-.24)+(L.kamera?.putar||0)*rad,item}
  }

  function buat(item){
    const p=rupa(item.model),g=new Group(),badan=p.clone(),b={item,g,badan,nama:item.model,muka:null}
    g.add(badan)
    if(p.userData.wajah!==false){b.muka=S.wajah(p);badan.add(b.muka.g);b.muka.g.visible=wajah}
    isi.add(g)
    return b
  }
  P.letak=letak
  /** Benda tambahan milik tempatnya sendiri, misalnya mercusuar di belakang kapal yang merapat. */
  P.pajang=item=>{const b=buat(item);tempelkan(b,b.tuju=letak(item));return b}
  function buang(b,cepat){
    if(cepat||diam){b.g.removeFromParent();return}
    const s=b.g.scale.x
    gerak.dari(.22,k=>b.g.scale.setScalar(s*(1-k)),{atas:b.g}).then(()=>b.g.removeFromParent())
  }
  function tempelkan(b,t){
    b.g.position.copy(t.di);b.g.scale.setScalar(t.s);b.g.rotation.set(0,t.hadap,0)
    b.g.userData.ukuran=null
  }

  function show(items,tapped,view){
    if(!hidup)return
    const lama=pajangan,awal=!terakhir,asalKetuk=tapped&&lama.get(tapped)
    pajangan=new Map()
    terakhir={items,tapped,view}
    if(root.dataset.dunia!=='siap'){
      root.dataset.dunia='siap'
      pantau.observe(root);pantau.observe(field)
      bunyi?.suasana(L.suasana||'teluk')
    }
    if(!uji?.henti)M.mulai()
    const sisa=new Set(lama.values())
    for(const item of items){
      if(tanpaRupa.has(item.model))continue
      const dulu=item.actor?[...lama.values()].find(b=>b.item.actor):lama.get(item.id),sama=dulu?.nama===item.model
      const kiriman=!sama&&asalKetuk?.nama===item.model&&L.kirim?.(item,tapped)
      const b=sama?dulu:buat(item),t=letak(item),pertama=awal||!sama
      sisa.delete(sama?dulu:null)
      b.item=item;b.tuju=t
      pajangan.set(item.id,b)
      b.muka?.rasa(item.mood)
      const jauh=pertama?0:b.g.position.distanceTo(t.di)
      if(pertama){
        tempelkan(b,t)
        if(!awal&&!diam){
          if(kiriman){b.g.position.copy(asalKetuk.g.position);gerak.lompat(b.g,t.di,{ukuran:t.s,mendarat:()=>L.mendarat?.(b,P)})}
          else gerak.dari(.34,k=>b.g.scale.setScalar(t.s*max(.01,k)),{ease:'lenting',atas:b.g})
        }
      }else if(L.pindah?.(b,t,{jauh,item,tapped,P})){/* tempat ini punya cara berpindah sendiri */}
      else if(jauh>t.jari*.25&&!diam)gerak.lompat(b.g,t.di,{ukuran:t.s,tinggi:min(1.6,.5+jauh*.16),mendarat:()=>L.mendarat?.(b,P)})
      else{
        gerak.hentikan(b.g);tempelkan(b,t)
        if(!diam&&item.mood==='heavy')gerak.goyang(b.badan,{kuat:.16,detik:.46})
        else if(!diam&&item.mood==='land')pantul(b.badan)
      }
      if(!diam&&item.mood==='win'){
        const n=pajangan.size
        gerak.dari(1.1,k=>{b.badan.position.y=.32*abs(sin(k*PI*3))*(1-k*.75)*rupa(b.nama).userData.ukur[1]},{ease:'rata',atas:b.badan,saat:'girang',tunda:.12+n*.05}).then(()=>{b.badan.position.y=0})
      }
    }
    // Tempat ini boleh menahan bendanya sendiri, misalnya mercusuar yang tetap berdiri saat kapal merapat.
    for(const b of sisa)if(awal||!L.hilang?.(b,P))buang(b,awal)
    L.tampil?.({items,view,tapped,awal,benda:id=>pajangan.get(id),P})
    if(!awal&&tapped&&items.some(i=>i.mood==='win'))L.menang?.({items,view,benda:id=>pajangan.get(id),P})
    M.bangun(3)
  }
  const pantul=o=>gerak.dari(.42,(_,k)=>{const r=exp(-k*3.4)*cos(k*PI*3)*(1-k);o.scale.set(1+.1*r,1-.15*r,1+.1*r)},{ease:'rata',atas:o,saat:'pantul'}).then(()=>o.scale.setScalar(1))

  // Benda yang dipegang mengikuti jari di depan semua benda lain, atau tetap di permukaannya bila tempat ini memintanya.
  const ikut=()=>{
    const {b,x,y,lean}=pegang
    if(L.bawa?.(b,pegang,P))return
    const z=P.jarak*.2,t=b.tuju
    b.g.position.lerp(P.di(5+(x-5)*.8,3.5+(y-3.5)*.8-.25,z,v),diam?1:.42)
    const s=t.s/P.skala(t.di)*.86*max(1,1.7*P.satuan/(b.item.size*P.satuan))
    b.g.scale.setScalar(b.g.scale.x+(s-b.g.scale.x)*.3)
    b.badan.rotation.z+=(lean*1.4-b.badan.rotation.z)*.3
  }
  const henti=[M.tiapTokoh(()=>{
    if(tunda&&(!gerak.sibuk||M.waktu>tunda))tataUlang()
    if(pegang)ikut()
    cincin.mulai()
    for(const b of pajangan.values()){
      const n=L.cincin?L.cincin(b.item):b.item.state
      if(!nada[n]||pegang?.b===b)continue
      v.copy(b.tuju.di).y+=.03
      cincin.taruh(n,v,q0,b.tuju.jari*1.12)
    }
    cincin.usai()
  }),M.ambien((t,dt)=>{for(const b of pajangan.values()){b.muka?.kedip(t);L.ayun?.(b,t,pegang?.b===b,dt)}})]

  let tertata=false,tunda=0
  function ukur(){
    const {tegak}=P
    if(!hidup||!kamera.ukur(kanvas,field,teater,L))return
    L.tata?.(P)
    if(!S.siap){
      S.siap=true
      M.adegan.updateMatrixWorld()
      const mesh=[]
      M.adegan.traverse(x=>{if(x.isMesh&&x.geometry.attributes?.ao&&!x.userData.tanpaTeduh)mesh.push(x)})
      if(mesh.length)M.teduhkan(mesh,L.teduh)
      M.air?.petakan()
      M.pasca.warna(L.rona||'senja',L.pasca)
    }
    const [x,y,z,jari]=L.sorot?.(P)||[0,0,0,9]
    M.langit?.sorot(w.set(x,y,z),jari)
    // Kartu petunjuk yang berganti tinggi menggeser papan beberapa piksel. Lompatan dan perayaan diselesaikan dulu.
    if(tertata&&P.tegak===tegak&&gerak.sibuk){tunda||=M.waktu+1.6;M.bangun(1.8);return}
    tataUlang()
  }
  function tataUlang(){
    tertata=true;tunda=0
    for(const b of pajangan.values()){if(pegang?.b===b)continue;b.tuju=letak(b.item);gerak.hentikan(b.g);tempelkan(b,b.tuju)}
    if(terakhir)L.tampil?.({...terakhir,awal:true,tapped:null,benda:id=>pajangan.get(id),P})
    M.bangun(2)
  }
  const pantau=new ResizeObserver(()=>{if(hidup)ukur()})
  pantau.observe(root);pantau.observe(field)
  ukur()
  // Papan 2D tetap terlihat dan bisa dimainkan selagi shader dunianya disusun.
  if(!S.pernah&&!uji)await M.hangatkan()
  root.dataset.dunia='siap'
  ingatLuring()
  if(!S.pernah){S.pernah=true;kamera.datang()}
  if(uji)globalThis.panggung={M,L,P,S,pajangan:()=>pajangan,maju:M.maju,statistik:M.statistik}

  return {
    show,
    refresh(){
      wajah=root.dataset.faces!=='off'
      for(const b of pajangan.values())if(b.muka)b.muka.g.visible=wajah
      M.bangun(1)
    },
    carry(item,titik){
      if(item){
        const b=pajangan.get(item.id)||[...pajangan.values()].find(x=>x.item.actor&&item.actor)
        if(!b)return
        if(pegang?.b!==b){gerak.hentikan(b.g);b.muka?.rasa('drag');L.angkat?.(b,P)}
        pegang={b,...titik}
        M.bangun(3)
      }else if(pegang){
        const {b}=pegang
        pegang=null
        b.muka?.rasa(b.item.mood==='heavy'?'heavy':'idle')
        const r=b.badan.rotation.z
        gerak.dari(.25,k=>{b.badan.rotation.z=r*(1-k)},{atas:b.badan,saat:'tegak'})
        if(L.pindah?.(b,b.tuju,{jauh:b.g.position.distanceTo(b.tuju.di),item:b.item,pulang:true,P}))return
        if(diam)tempelkan(b,b.tuju)
        else gerak.lompat(b.g,b.tuju.di,{ukuran:b.tuju.s,tinggi:.25,detik:.36})
      }
    },
    // Perubahan ukuran di papan 2D tidak boleh menggambar ulang peta kedalaman laut.
    pause(){pegang=null;pantau.disconnect();M.berhenti();bunyi?.suasana(null);delete root.dataset.dunia},
    rotate(n){kamera.putar(n===null||diam?0:n*.11)},
    destroy(){
      if(!hidup)return
      hidup=false
      pantau.disconnect()
      for(const f of henti)f()
      for(const n of ['pointerdown','pointerup','keydown'])root.removeEventListener(n,bangunkan,true)
      bunyi?.tutup()
      M.bunyi=()=>{}
      S.saatPutus=null
      delete root.dataset.dunia
      M.berhenti()
      isi.clear()
      kanvas.remove()
      if(globalThis.panggung?.S===S)delete globalThis.panggung
      if(S.putus)S.buang()
      else S.tunda=setTimeout(S.buang,12000)
    }
  }
}
export {Color}
