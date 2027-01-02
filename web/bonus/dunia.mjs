// Halaman rumput di tepi laut: satu dunia untuk halaman bermain, game bonus, cerita dan kebun Bahasa.
// Suasananya berganti pagi, sore atau malam. Benda bisa diketuk, digeser di tanah, atau diusap.
import {Box3,Group,Mesh,Plane,Raycaster,Vector2,Vector3} from '../petualangan/mesin/tiga.mjs'
import {buatMesin,pilihMutu} from '../petualangan/mesin/inti.mjs'
import {buatKamera} from '../petualangan/mesin/kamera.mjs'
import {buatAngka} from '../petualangan/mesin/angka.mjs'
import {buatPercik} from '../petualangan/mesin/percik.mjs'
import {batu,gugusKristal,kotak,papan,perakit,pulau,tabung} from '../petualangan/mesin/bentuk.mjs'
import {mercusuar,rumah,tiangLentera} from '../petualangan/mesin/perabot.mjs'
import {bunga,rumput} from '../petualangan/mesin/hias.mjs'
import {buatKila,buatLipat,buatTera} from '../petualangan/mesin/tokoh.mjs'
import {ingatLuring,modeUji} from '../petualangan/lingkungan.mjs'
import {bidang,bidangTegak,buatMainan,perakitBersih} from './mainan.mjs'

const {PI,sin,cos,min,max,hypot,abs}=Math
export const suasana={
  pagi:{langit:{zenit:'#2b7fce',tengah:'#74c2ec',ufuk:'#cdeaf4',bawah:'#3f97a0',awan:.22,bintang:0,cahayaLangit:1.3,nebula:['#ffffff','#bfe6ff'],matahari:{putar:-42,angkat:50,warna:'#fff0d2',kuat:3.4}},
    kabut:{warna:'#bfe3f0',cahaya:'#fff3dc'},air:['#4fc4bb','#1c6f8c'],rona:{angkat:[0,.001,.006],tengah:[1.05,1.03,1],terang:[1.07,1.03,.97],jenuh:1.22,kontras:1.07}},
  sore:{langit:{zenit:'#2b4f94',tengah:'#c98fae',ufuk:'#ffc887',bawah:'#4b7d92',awan:.3,bintang:.25,cahayaLangit:1.15,nebula:['#ff9f8a','#8f7fe0'],matahari:{putar:-56,angkat:30,warna:'#ffd59a',kuat:3.9}},
    kabut:{warna:'#e3c9c4',cahaya:'#ffe2b4'},air:['#5fb9b8','#2a5f86'],rona:{angkat:[-.002,.004,.016],tengah:[1.03,1.02,1],terang:[1.05,1.01,.95],jenuh:1.12,kontras:1.05}},
  malam:{langit:{zenit:'#070f33',tengah:'#1b2f6e',ufuk:'#4d6cab',bawah:'#12244a',awan:.18,bintang:1.35,cahayaLangit:1.05,nebula:['#4a58b8','#2f7fa8'],matahari:{putar:-34,angkat:48,warna:'#b8ccff',kuat:1.55}},
    kabut:{warna:'#34508c',cahaya:'#9db8ea'},air:['#2f7f9c','#0d2c52'],rona:{angkat:[0,.004,.02],tengah:[1.02,1.02,1.05],terang:[1.04,1.02,1],jenuh:1.12,kontras:1.04}}
}
const TX=5.9,TZ=3.5,tengah=1.15
/** Tepi daratan: elips lebar yang belakangnya dekat, supaya laut dan Lipat selalu terlihat. */
export const diHalaman=(x,z,sisa=.8)=>(x/(TX-sisa))**2+((z-tengah)/(TZ-sisa))**2<1

function bangunHalaman(M,S,{hias=true,lapang}={}){
  M.aturLangit({...S.langit,biji:5,pantulTanah:'#b8c98c',kabut:{jauh:.005,rendah:.005,surut:.4,mulai:18,...S.kabut}})
  M.aturAir({y:-.62,pusat:[0,-14],petak:56,dangkal:S.air[0],dalam:S.air[1],ombak:.5,jernih:.9})
  const R=perakit(M),tanah=pulau(TZ,{biji:12,tinggi:()=>0,tepi:.05,dalam:2.2,landai:.45,gelombang:.02,cincinan:22,sisi:80,bentuk:a=>1/hypot(cos(a)*TZ/TX,sin(a))})
  R.pasang('pasir',tanah.tebing,{z:tengah}).pasang('rumput',tanah.atas,{z:tengah,warna:'#8fbf57',bahan:{lapuk:[0,0,0,0]}})
  // Pagar kayu rendah di sisi kiri dan kanan, jalan setapak dari batu pipih.
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const a=.18+i*.21,x=s*(TX-.75)*cos(a),z=tengah-(TZ-.6)*sin(a)
    R.pasang('mainan',kotak(.13,.6,.07,{r:.03}),{x,z,y:-.03,ry:s*a,warna:'#fff6e4',bahan:{lapuk:[0,0,0,0]}})
    if(i<4){const b=a+.21,x1=s*(TX-.75)*cos(b),z1=tengah-(TZ-.6)*sin(b);R.pasang('mainan',kotak(hypot(x1-x,z1-z),.07,.045,{r:.015}),{x:(x+x1)/2,z:(z+z1)/2,y:.33,ry:-Math.atan2(z1-z,x1-x),warna:'#fff6e4',bahan:{lapuk:[0,0,0,0]}})}
  }
  tiangLentera(R,{x:-4.15,y:-.03,z:-.75,tinggi:2.3,lengan:.5});tiangLentera(R,{x:4.15,y:-.03,z:-.75,tinggi:2.3,lengan:-.5})
  for(const [x,z,s,b] of [[-4.9,1.5,.42,3],[4.95,1.7,.36,5],[-3.2,-1.72,.25,6],[3.5,-1.65,.3,8]])R.pasang('batu',batu(s,{biji:b,datar:.5}),{x,y:-.06,z})
  // Dermaga kecil tempat Lipat menepi.
  for(let i=0;i<4;i++)R.pasang('kayu',papan(1.15,.3,.07,{biji:i+3}),{x:2.75,y:-.12,z:-2.2-i*.32})
  for(const x of [2.25,3.25])R.pasang('kayuTua',tabung(.07,.06,1,{sisi:8}),{x,y:-.85,z:-3.15})
  R.jadi(M.adegan,{nama:'halaman'})
  const J=perakit(M),daratan=(r,R0,biji,atas)=>{const p=pulau(R0,{biji,tinggi:()=>.45,dalam:2.4,landai:.7,cincinan:12,sisi:36});r.pasang(atas,p.atas).pasang('batuKarang',p.tebing)}
  J.di({x:-10,y:-.85,z:-26},r=>{
    daratan(r,4.6,3,'pasir');mercusuar(r,{tinggi:5.2,r:.95,x:.6,y:.4});rumah(r,{l:2.2,t:1.6,d:1.8,x:-2.2,y:.45,z:.6,atap:'kubah'})
    for(const [x,z,s,b] of [[-3.4,-.9,1.1,2],[2.6,.8,.9,4],[2.2,-1.4,1.3,6]])gugusKristal(r,{x,y:.45,z,s,biji:b})
  })
  J.di({x:11.5,y:-.85,z:-31},r=>{
    daratan(r,6,8,'rumput');rumah(r,{l:2.6,t:2,d:2,x:-1.4,y:.55,z:.8});rumah(r,{l:2,t:1.5,d:1.8,x:1.8,y:.55,z:1.4,warna:'#efc9a0'})
    for(const [x,z,s,b] of [[-4,.4,1.4,3],[3.8,-.4,1.6,5],[.4,-2.4,1.8,7]])gugusKristal(r,{x,y:.5,z,s,biji:b})
  })
  J.jadi(M.adegan,{nama:'teluk'})
  if(hias){
    const pinggir=(x,z)=>diHalaman(x,z,.5)&&!diHalaman(x,z,1.35)&&!(lapang&&abs(x)<lapang[0]&&z>lapang[1]),luas=[-TX,tengah-TZ,TX,tengah+TZ]
    M.adegan.add(rumput(M,{jumlah:190,luas,tinggi:()=>.02,boleh:pinggir,besar:.62,warna:['#6fae4e','#88c25b','#a6cf66']}),
      bunga(M,{jumlah:70,luas,tinggi:()=>.0,boleh:pinggir,besar:1.25,warna:['#ffd66b','#ff9e7a','#ffffff','#d9a4ff']}))
  }
}

/**
 * dunia(kanvas,{suasana,tokoh,titik,angkat,longgar,aman,polos,hilang,hias}) menyiapkan panggung.
 * lapang: [x,z] mengosongkan hiasan dari |x| lebih kecil dan z lebih besar, untuk papan dan piring yang lebar.
 * suasana: nama di atas atau isinya. latar: false tanpa daratan, atau fungsi (M,S) yang membangun tempat lain.
 * titik: titik yang harus selalu terlihat. aman(l,t): bagian layar yang tertutup tombol.
 */
export function dunia(canvas,{suasana:nama='pagi',tokoh:perluTokoh=true,titik=[[-2.5,0,1.3],[2.5,0,1.3],[-2.6,1.7,-1.4],[2.6,1.7,-1.4]],angkat=24,longgar=1.04,rebah,aman=()=>({}),polos=false,hilang,hias=true,lapang,latar=true,kilat=false}={}){
  const uji=modeUji(),S=suasana[nama]||nama,diam=matchMedia('(prefers-reduced-motion:reduce)').matches
  const M=buatMesin(canvas,{mutu:uji?.mutu||pilihMutu(),uji,diam,hilang})
  M.seratRapat=true
  if(uji)M.laju=uji.laju
  try{
    const kam=buatKamera(M),angka=buatAngka(M)
    M.kam=kam;M.angka=angka;M.percik=buatPercik(M)
    if(typeof latar==='function')latar(M,S);else if(latar)bangunHalaman(M,S,{hias,lapang});else latarPolos(M,S)
    const isi=new Group();M.adegan.add(isi)
    const tokoh={},lepas=[]
    if(perluTokoh){
      Object.assign(tokoh,{kila:buatKila(M),tera:buatTera(M),lipat:buatLipat(M,{panjang:1.9})})
      for(const [t,x,z,h] of [[tokoh.kila,-1.6,-1.05,.3],[tokoh.tera,1.6,-1.05,-.3]]){t.taruh([x,0,z],h);t.akar.scale.setScalar(.82);M.adegan.add(t.akar)}
      tokoh.lipat.taruh([.75,-.66,-3.15],-.5);M.adegan.add(tokoh.lipat.akar)
      for(const t of Object.values(tokoh))t.aturPolos(polos)
      lepas.push(M.ambien(t=>{tokoh.lipat.akar.position.y=-.66+.035*sin(t*.9);tokoh.lipat.akar.rotation.z=.02*sin(t*.7)}))
    }
    M.adegan.updateMatrixWorld()
    if(latar){
      const teduh=[]
      M.adegan.traverse(x=>{if(x.isMesh&&x.geometry.attributes?.ao&&!x.userData.tanpaTeduh)teduh.push(x)})
      if(M.mutu.arahTeduh&&teduh.length)M.teduhkan(teduh,{jari:7})
      M.air?.petakan()
    }
    M.pasca.warna(S.rona,{pajanan:nama==='malam'?1.18:1.1,vinyet:.14})
    // Lampu halaman benar-benar menerangi rumput saat malam.
    if(nama==='malam'&&latar===true)for(const x of [-3.65,3.65])for(const [y,r,k,tegak] of [[.03,1.7,.55,false],[1.52,.62,.9,true]])lepas.push(pendar(x,y,-.7,r,{kuat:k,tegak}))

    const benda=new Map(),v=new Vector3(),kotakBenda=new Box3(),sinar=new Raycaster()
    sinar.layers.enableAll()
    const cincinPilih=M.pendar({warna:'#ffe08a',kuat:1.1,pola:'cincin'})
    let titikKini=titik,angkatKini=angkat,siap=false,opsiKini={longgar,rebah}
    kam.batasi({putar:24,angkat:[-8,14]})

    function pendar(x,y,z,r,{warna='#ffcf7a',kuat=.9,tegak=false,pola='bulat'}={},induk=isi){
      const m=new Mesh(tegak?bidangTegak:bidang,M.pendar({warna,kuat,pola}))
      m.position.set(x,y,z);m.scale.setScalar(r);m.userData.tanpaPeta=true;m.renderOrder=tegak?6:3
      induk.add(m)
      return ()=>m.removeFromParent()
    }
    function ukur(){
      const r=canvas.getBoundingClientRect()
      if(!r.width||!r.height)return
      M.ukur(r.width,r.height)
      kam.aturAman({kiri:8,kanan:8,atas:0,bawah:0,...aman(r.width,r.height)})
      kam.bingkai(()=>typeof titikKini==='function'?titikKini():titikKini,{angkat:angkatKini,...opsiKini},!siap)
      siap=true
    }
    const kotakLayar=()=>canvas.getBoundingClientRect()
    const bidik=(e,r=kotakLayar())=>{sinar.setFromCamera(new Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),M.kamera);return sinar.ray}
    const diLayar=(p,r=kotakLayar())=>{v.copy(p).project(M.kamera);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}
    const pusat=g=>kotakBenda.setFromObject(g).getCenter(new Vector3())
    const tampak=g=>{for(let x=g;x;x=x.parent)if(!x.visible)return false;return true}
    const boleh=o=>typeof o.jika!=='function'||o.jika()

    function cari(e,saring=()=>true){
      const r=kotakLayar()
      bidik(e,r)
      const pilih=[...benda].filter(([g,o])=>tampak(g)&&boleh(o)&&saring(o)),kena=sinar.intersectObjects(pilih.map(([g])=>g),true)
      // Benda yang sedang diminta didahulukan dari hiasan (sambil) yang kebetulan berdiri di depannya.
      let hasil=null,dekat=36
      for(const [g,o] of pilih)if(!o.sambil){const c=pusat(g),[x,y]=diLayar(c,r),d=hypot(x-e.clientX,y-e.clientY);if(d<dekat){dekat=d;hasil={g,o,titik:c}}}
      for(const h of kena){
        if(h.object.userData.tanpaPeta)continue
        for(let x=h.object;x;x=x.parent){const o=benda.get(x);if(o&&saring(o))return o.sambil&&hasil||{g:x,o,titik:h.point.clone()}}
      }
      if(hasil)return hasil
      for(const [g,o] of pilih){const c=pusat(g),[x,y]=diLayar(c,r),d=hypot(x-e.clientX,y-e.clientY);if(d<(o.jangkau||dekat)&&d<dekat*(o.jangkau?3:1)){dekat=min(dekat,d);hasil={g,o,titik:c}}}
      return hasil
    }
    let jari=null,pegang=null,jauh=0,pulang,usap=null
    const mula=new Vector2(),kini=new Vector2(),muka=new Plane()
    // Benda yang dipegang melayang di atas bayangannya, dan tokoh yang menonton menoleh mengikutinya.
    const teduhan=M.pendar({warna:'#141a22',kuat:.6,teduh:true})
    let menoleh=null
    const menonton=p=>{
      menoleh??=Object.entries(tokoh).filter(([n,t])=>n!=='lipat'&&t.akar.visible).map(([,t])=>[t,t.akar.rotation.y])
      for(const [t] of menoleh)t.lihat(p)
    }
    const lepasCincin=()=>{pegang?.cincin?.removeFromParent();pegang?.teduh?.removeFromParent();for(const [t,h] of menoleh||[])t.aturHadap(h);menoleh=null}

    function mulaiTarik(){
      const {g,o,titik}=pegang,t=o.tarik
      if(!g.parent)return void(pegang=null)
      pegang.jalan=true;pegang.awal=g.position.clone()
      if(t.bidang==='layar')muka.setFromNormalAndCoplanarPoint(M.kamera.getWorldDirection(new Vector3()).negate(),titik)
      else muka.set(new Vector3(0,1,0),-titik.y)
      pegang.selisih=g.parent.localToWorld(g.position.clone()).sub(titik)
      if(t.bidang!=='layar'&&!t.polos){const m=pegang.cincin=new Mesh(bidang,cincinPilih);m.renderOrder=3;m.userData.tanpaPeta=true;m.scale.setScalar(.6*(g.scale.x||1));M.adegan.add(m)}
      if(t.bidang!=='layar'){
        const k=kotakBenda.setFromObject(g),m=pegang.teduh=new Mesh(bidang,teduhan)
        m.scale.set((k.max.x-k.min.x)*.7,1,(k.max.z-k.min.z)*.8);m.position.y=pegang.awal.y+.025;m.renderOrder=3;m.userData.tanpaPeta=true;M.adegan.add(m)
      }
      M.gerak.hentikan?.(g)
      t.mulai?.(pegang)
    }
    function bawa(e){
      const {g,o,awal,selisih}=pegang,t=o.tarik,q=bidik(e).intersectPlane(muka,new Vector3())
      // Benda bisa sudah diambil dari panggung sementara jari masih menempel.
      if(!q||!g.parent)return
      q.add(selisih)
      g.parent.worldToLocal(q)
      const p=t.batas?t.batas(q,awal)||q:q
      if(t.bidang!=='layar')p.y=awal.y+(t.angkat??.28)
      if(t.gerak)t.gerak(p,e,pegang);else g.position.copy(p)
      pegang.p=p
      if(pegang.cincin){pegang.cincin.position.set(p.x,awal.y+.03,p.z)}
      if(pegang.teduh){pegang.teduh.position.x=g.position.x;pegang.teduh.position.z=g.position.z}
      menonton(g.parent.localToWorld(v.copy(g.position)))
      M.bangun(1.5)
    }
    function lepasTarik(e){
      const {g,o,awal,p}=pegang,t=o.tarik
      lepasCincin()
      if(!g.parent)return
      const kembali=()=>M.gerak.dari(.35,k=>g.position.lerpVectors(p||awal,awal,k),{ease:'halus',atas:g})
      const turun=()=>{const a=g.position.clone();return M.gerak.dari(.28,k=>{g.position.y=a.y+(awal.y-a.y)*k},{ease:'pantul',atas:g})}
      if(t.lepas)t.lepas(g.position,{kembali,turun,awal,e})
      else turun()
    }
    const turun=e=>{
      if(jari!==null)return
      jari=e.pointerId;jauh=0;mula.set(e.clientX,e.clientY);kini.copy(mula);clearTimeout(pulang)
      try{canvas.setPointerCapture?.(e.pointerId)}catch{}
      usap=null
      if(D.usap?.mulai?.(e,bidik(e))){usap=D.usap;return}
      const q=cari(e)
      if(q)pegang={...q,p:null}
    }
    const gerak=e=>{
      if(jari!==e.pointerId){if(jari===null&&e.pointerType==='mouse')canvas.style.cursor=D.usap?'':cari(e)?.o?'pointer':'';return}
      const dx=e.clientX-kini.x,dy=e.clientY-kini.y
      jauh=max(jauh,hypot(e.clientX-mula.x,e.clientY-mula.y));kini.set(e.clientX,e.clientY)
      if(usap){usap.gerak?.(e,bidik(e),dx,dy);M.bangun(1.5);return}
      if(jauh<=9)return
      if(pegang?.o.tarik){if(!pegang.jalan)mulaiTarik();if(pegang)bawa(e)}
      else if(!D.kunciKamera)kam.putar(dx,dy)
    }
    const naik=e=>{
      if(jari!==e.pointerId)return
      jari=null
      if(usap){const u=usap;usap=null;u.lepas?.(e);return}
      if(pegang?.jalan){lepasTarik(e);pegang=null;return}
      const q=pegang;pegang=null
      if(jauh>9){pulang=setTimeout(()=>kam.setel(),1600);return}
      if(q){q.o.ketuk?.(q);M.bangun(3);return}
      bidik(e)
      const akar=Object.values(tokoh).filter(t=>t.akar.visible),kena=sinar.intersectObjects(akar.map(t=>t.akar),true)[0]
      if(kena){for(let x=kena.object;x;x=x.parent){const n=Object.keys(tokoh).find(n=>tokoh[n].akar===x);if(n){senang(n);D.ketukTokoh?.(n);return}}}
      D.ketukKosong?.(e,sinar.ray)
    }
    canvas.addEventListener('pointerdown',turun);canvas.addEventListener('pointermove',gerak);canvas.addEventListener('pointerup',naik)
    canvas.addEventListener('pointercancel',e=>{if(jari!==e.pointerId)return;jari=null;if(usap){usap.lepas?.(e);usap=null}if(pegang?.jalan){lepasCincin();const {g,o,awal}=pegang;g.position.copy(awal);o.tarik.batal?.()}pegang=null})

    function senang(n,detik=1.6){const t=tokoh[n];if(!t)return;t.lonjak?.();t.aturRasa('senang');setTimeout(()=>{if(!mati)t.aturRasa('tenang')},detik*1000);M.bangun(3)}
    let mati=false
    const D={M,isi,tokoh,canvas,polos,pendar,ukur,diLayar,bidik,pusat,kotak:g=>kotakBenda.setFromObject(g),cari,bidang,bidangTegak,sinar,usap:null,ketukKosong:null,ketukTokoh:null,kunciKamera:false,senang,
      /** Pasang benda di panggung. o: {ketuk(),tarik:{bidang,batas,gerak,lepas},jangkau,jika()} */
      tambah(g,[x,y,z]=[0,0,0],o){g.position.set(x,y,z);isi.add(g);if(o)benda.set(g,o);M.bangun(2);return g},
      atur(g,o){o?benda.set(g,o):benda.delete(g)},
      hapus(g){benda.delete(g);g.userData.selesai?.();g.removeFromParent();g.traverse(x=>{if(x.isMesh&&!x.isInstancedMesh&&x.geometry!==bidang&&x.geometry!==bidangTegak){x.geometry.dispose();if(x.userData.teks!==undefined)x.material.dispose()}})},
      mainan:(id,o)=>buatMainan(M,id,o),
      rakit(fn,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1}={},induk=isi){const g=new Group(),r=perakitBersih(M);fn(r,g);r.jadi(g,{diam:false});g.traverse(m=>{if(m.isMesh&&m.material.transparent&&!m.renderOrder)m.renderOrder=4});g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(s);induk.add(g);return g},
      bingkai(t,o={},langsung=false){titikKini=t;angkatKini=o.angkat??angkatKini;opsiKini={longgar,rebah,...o};kam.bingkai(()=>typeof t==='function'?t():t,{angkat:angkatKini,...opsiKini},langsung)},
      muncul(g,{detik=.5,tunda=0}={}){const s=g.userData.besar||g.scale.x||1;g.scale.setScalar(.001);return M.gerak.dari(detik,k=>g.scale.setScalar(max(.001,s*k)),{ease:'lenting',tunda,atas:g,saat:'ukuran'}).then(()=>g.scale.setScalar(s))},
      pergi(g,{detik=.35}={}){const s=g.scale.x;return M.gerak.dari(detik,k=>g.scale.setScalar(max(.001,s*(1-k))),{ease:'halus',atas:g,saat:'ukuran'}).then(()=>{g.visible=false;g.scale.setScalar(s)})},
      ke:(g,[x,y,z],detik=.7,{tinggi=0,ease='halus'}={})=>{const a=g.position.clone(),b=new Vector3(x,y,z);return M.gerak.dari(detik,(k,t)=>{g.position.lerpVectors(a,b,k);g.position.y+=tinggi*sin(PI*t)},{ease,atas:g})},
      jeda:d=>M.gerak.dari(d,()=>{},{ease:'rata'}),
      bicara(n){for(const [k,t] of Object.entries(tokoh))if(!!t.bicara!==(k===n))t.aturBicara(k===n);M.bangun(4)},
      aturPolos(ya){for(const t of Object.values(tokoh))t.aturPolos(ya)},
      /** Arahkan jalan tokoh dengan lompatan kecil. */
      async jalan(n,x,z,detik){
        const t=tokoh[n]
        if(!t)return
        const a=t.akar.position.clone(),d=hypot(x-a.x,z-a.z)
        if(d<.05)return
        const h0=t.akar.rotation.y,h=Math.atan2(x-a.x,z-a.z),n1=max(1,Math.round(d/.45)),lama=detik||min(2.4,.32*n1+.25),apung=n==='lipat',putar=(k)=>{let s=h-h0;s-=2*PI*Math.round(s/2/PI);t.akar.rotation.y=h0+s*k}
        await M.gerak.dari(lama,(_,k)=>{t.akar.position.set(a.x+(x-a.x)*k,a.y+(apung?0:.13*abs(sin(k*PI*n1))),a.z+(z-a.z)*k);putar(min(1,k*4))},{ease:'rata',atas:t.akar})
        const h1=t.akar.rotation.y,akhir=x>0?-.28:.28
        await M.gerak.dari(.3,k=>{let s=akhir-h1;s-=2*PI*Math.round(s/2/PI);t.akar.rotation.y=h1+s*k},{atas:t.akar})
      },
      rayakan(){for(const x of [-1.3,0,1.3])M.percik(new Vector3(x,1.2,.2),{jumlah:16,sebar:2.2,naik:3});for(const n of ['kila','tera'])senang(n,2)},
      async mulai(){await M.hangatkan(5000);if(mati)return;M.mulai();ingatLuring()},
      buang(){if(mati)return;mati=true;clearTimeout(pulang);for(const f of lepas)f?.();for(const g of [...isi.children])g.userData.selesai?.();M.bongkar()}}
    if(uji)canvas.bonus=D
    return D
  }catch(e){M.bongkar();throw e}
}

/** Latar tanpa daratan, untuk potret kartu dan langit layang-layang. */
function latarPolos(M,S){
  M.aturLangit({...S.langit,biji:5,pantulTanah:'#d9c9a8',kabut:{jauh:.002,rendah:0,surut:.4,mulai:40,...S.kabut}})
}
