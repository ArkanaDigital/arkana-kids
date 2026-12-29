// Pasar Ceria · Kios Kargo. Kios kayu beratap kain belang di tepi telaga sebuah asteroid, pada malam pasar.
// Tiap pesanan punya peti kaca dengan alas sebanyak pesanannya. Barang melompat dari rak ke alas kosong satu demi satu,
// jadi sisa tempatnya selalu terlihat. Yang berlebih menumpuk di atas dan mengangkat tutup petinya.
import {Euler,Group,InstancedMesh,Matrix4,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {perakit,uvKotak,batu,bintang,bola,bubut,cincin,kotak,kubah,pahat,papan,pulau,tabung,tali,jepit,TAU} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {buatSuluh} from '../mesin/lampu.mjs'
import {serbukBintang} from '../mesin/cuaca.mjs'
import {pegas} from '../mesin/gerak.mjs'
import {pengacak} from '../logika.mjs'
import {model} from '../../vendor/benda.mjs'
export const gaya=true

const {PI,sin,cos,abs,min,max,ceil,floor,exp}=Math
/** Isi terbanyak satu peti, lebar peti menurut banyaknya pesanan, dan letak meja depan. */
const MAKS=112,LEBAR={2:4.1,3:2.76,4:2.04},ZM=2.6,TANAH=-5

/** Barang untuk dihitung: bentuknya sama dengan mainan berwajah, tetapi jauh lebih ringan karena bisa puluhan. */
function satuan(M,nama,batas){
  let asal
  for(const rinci of [1.2,.7,.5,.35]){
    asal=model(nama,rinci)
    if(asal.children.reduce((n,c)=>n+(c.geometry.index?.count??c.geometry.attributes.position.count)/3,0)<=batas)break
  }
  const R=perakit(M,{ao:false})
  for(const c of asal.children)R.pasang('mainan',uvKotak(c.geometry),{warna:'#'+c.material.color.clone().offsetHSL(0,-.06,-.02).getHexString(),bahan:{kasar:.6}})
  const [m]=R.jadi(null),g=m.geometry
  g.computeBoundingBox()
  const {min:a,max:b}=g.boundingBox,s=1/max(b.x-a.x,b.y-a.y)
  const t=(b.y-a.y)*s
  g.translate(-(a.x+b.x)/2,-a.y,-(a.z+b.z)/2).scale(s,s,s)
  return {geo:g,bahan:m.material,t}
}

/** Susunan berbaris untuk n barang di bidang l × t. Baris berisi paling banyak 5, atau 10 bila barangnya banyak. */
function susunan(n,l,t,terbesar){
  let baik=null
  for(const k of n<=10?[1,2,3,4,5]:n<=50?[5,10]:[10]){
    if(k>n)continue
    const r=ceil(n/k),u=min(terbesar,l/k*.95,t/r-.08)
    if(!baik||u>baik.u+.004)baik={kol:k,baris:r,u}
  }
  const {kol,baris,u}=baik,sx=min(l/kol,u*1.22),sy=min(t/baris,u*1.3+.08)
  return {kol,baris,u,sx,sy,x:i=>(i%kol-(kol-1)/2)*sx,y:i=>floor(i/kol)*sy}
}

export default function bangun(M,P){
  M.aturLangit({zenit:'#03111c',tengah:'#0a3f4e',ufuk:'#e9a765',bawah:'#0b3b41',lebarUfuk:.032,nebula:['#1fa594','#2c6fa8'],awan:.4,bintang:7,biji:17,pantulTanah:'#8a6a4c',
    matahari:{putar:-142,angkat:38,warna:'#ffdcb0',kuat:3.9},cahayaLangit:1.2,
    planet:[{putar:7,angkat:16.5,jari:19,jenis:'gas',warna:['#ec8560','#ffe2b6','#b14a45'],udara:'#ffc28a',biji:7,laju:.002},{putar:-27,angkat:7,jari:25,jenis:'es',warna:['#8fc9b4','#e8f6dc','#4f9a8f'],biji:3}],
    kabut:{jauh:.0036,rendah:.004,surut:.5,mulai:26,warna:'#2b7f80',cahaya:'#ffc98c'}})
  M.aturAir({y:TANAH-.7,pusat:[0,-40],petak:80,dangkal:'#1f8a80',dalam:'#05303d',ombak:.3,jernih:.8,kilap:.34})
  buatSuluh(M,{di:[0,4.2,3.6],warna:'#ffc27a',kuat:30,jarak:13})
  kejauhan(M)
  serbukBintang(M,{jumlah:130,luas:[-28,3,-40,28,21,-20],warna:['#ffffff','#fff2cf','#bff0e0'],besar:2.5,kuat:1.2,biji:6})

  const x=new Matrix4(),tak=new Quaternion(),q=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),w=new Vector3()
  const siap=(geo,b,n,{bayang=true,lapis=0}={})=>{const m=new InstancedMesh(geo,b,n);m.count=0;m.frustumCulled=false;m.castShadow=bayang;m.receiveShadow=true;m.userData.tanpaPeta=true;m.layers.set(lapis);M.adegan.add(m);return m}

  // Atap kain belang: bidangnya landai ke belakang, tepinya menjuntai bergelombang ---------------------------------
  const atap=new Group(),A=perakit(M),L1=.62,merah='#d8473a',krem='#fff0d0'
  for(let i=0;i<19;i++){
    const X=(i-9)*L1,c=i%2?krem:merah,busur=Array.from({length:9},(_,k)=>[-cos(PI*k/8)*L1/2,-.2-.2*sin(PI*k/8)])
    A.pasang('kain',kotak(L1,.035,2.7,{r:0}),{x:X,y:.42+1.35*sin(.56),z:-1.35*cos(.56),rx:.56,warna:c})
    A.pasang('kain',pahat([[L1/2,.02],[-L1/2,.02],...busur],.04,{r:.008}),{x:X,y:.42,z:.02,warna:c})
  }
  A.pasang('kuningan',kotak(11.9,.07,.09,{r:.03}),{y:.4,z:.03})
  for(const s of [-1,1]){A.pasang('kayuTua',tabung(.13,.11,9,{sisi:12}),{x:s*5.02,y:-8.6,z:-1.9,warna:'#8d5a3a'});A.pasang('kuningan',bola(.17,{sisi:14}),{x:s*5.02,y:.36,z:-1.9})}
  A.jadi(atap,{nama:'atap',diam:false});M.adegan.add(atap)

  // Rak pesanan dan dinding belakang kios
  const rak=new Group(),B=perakit(M)
  for(let i=0;i<3;i++)B.pasang('kayu',papan(11.4,.56,.15,{biji:20+i,lenting:.002}),{y:-.15,z:-.52+i*.57,warna:['#c08650','#b67b47','#c98f58'][i]})
  B.pasang('cat',kotak(11.5,.62,.16,{r:.03}),{y:-.74,z:.78,warna:'#8f2f2c',bahan:{lapuk:[0,.12,0,.8]}})
  for(const y of [-.2,-.76])B.pasang('kuningan',kotak(11.52,.05,.05,{r:.015}),{y,z:.88})
  for(let i=0;i<20;i++)B.pasang('kayuTua',papan(4.6,.57,.08,{biji:30+i}),{x:-5.4+i*.57,y:-2.6,z:-.86,rx:PI/2,rz:PI/2,urut:'ZXY',warna:['#7d4f38','#87573d','#744832'][i%3]})
  B.jadi(rak,{nama:'rak pesanan',diam:false});M.adegan.add(rak)

  // Meja depan dengan kain hijau dan peti di kedua sisinya
  const meja=new Group(),D=perakit(M)
  for(let i=0;i<4;i++)D.pasang('kayu',papan(11.3,.6,.16,{biji:50+i,lenting:.002}),{y:-.16,z:-1.05+i*.6,warna:['#cf9759','#c48a4e','#d6a163','#c08649'][i]})
  D.pasang('kayuGelap',kotak(11.2,.2,2.3,{r:.02}),{y:-.36,z:-.1,warna:'#6b4029'})
  for(let i=0;i<20;i++)D.pasang('kayu',papan(6,.55,.1,{biji:70+i}),{x:-5.22+i*.55,y:-3.3,z:.96,rx:PI/2,rz:PI/2,urut:'ZXY',warna:i%2?'#a9683c':'#b67444'})
  for(const X of [-3.72,-1.24,1.24,3.72]){
    D.pasang('kain',pahat([[1.05,0],[-1.05,0],[-1.05,-1.25],[-.52,-1.62],[0,-1.95],[.52,-1.62],[1.05,-1.25]],.04,{r:.006}),{x:X,y:-.2,z:1.13,warna:'#1d6b5f'})
    D.pasang('kuningan',bintang(.27,.04,{r:.008}),{x:X,y:-.98,z:1.17})
    D.pasang('kuningan',bola(.07,{sisi:10}),{x:X,y:-2.24,z:1.14})
  }
  D.pasang('kuningan',tali([[-5.5,-.24,1.2],[5.5,-.24,1.2]],{r:.035,sisi:6,ruas:4}))
  for(const s of [-1,1]){p.krat(D,{x:s*7.1,y:-3.4,z:-.2,s:2,ry:s*.25});p.tong(D,{x:s*9.1,y:-3.4,z:-1.4,s:2.3});p.krat(D,{x:s*6.9,y:-1.98,z:-.3,s:1.5,ry:-s*.2})}
  D.jadi(meja,{nama:'meja',diam:false});M.adegan.add(meja)

  const redup=M.bahan('polos',{warna:'#0a3338',unik:true})
  redup.transparent=true;redup.opacity=.8;redup.depthWrite=false
  // Rangka peti memakai satu gambar untuk semua kayu, satu untuk kuningan, satu untuk kaca, dan satu untuk alasnya.
  const satu=kotak(1,1,1,{r:0}),kayuB=siap(satu,M.bahan('kayu',{warna:'#ffffff'}),90),logamB=siap(satu,M.bahan('kuningan',{warna:'#e6b354'}),64),kacaB=siap(satu,M.bahan('kaca',{warna:'#d8f4ee',kaca:[.05,.5]}),16,{bayang:false,lapis:1}),
    // Kaca belakang, dan satu petak gelap untuk tiap barang yang ditunggu: petak kosong berarti masih ada tempat.
    latarB=siap(satu,redup,4,{bayang:false}),petakB=siap(satu,M.bahan('cat',{warna:'#114244',kasar:1.2}),320,{bayang:false}),
    alasB=siap(tabung(1,1,1,{sisi:14,r:0}),M.bahan('kain',{warna:'#ffffff'}),320,{bayang:false}),pijar=siap(bola(.1,{sisi:10}).translate(0,-.1,0),M.bahan('lampu',{pancar:'#6dffb0',terang:2.6,warna:'#dfffe9'}),8,{bayang:false}),
    padam=siap(bola(.085,{sisi:10}).translate(0,-.085,0),M.bahan('polos',{warna:'#7e8f86',kasar:.2}),8,{bayang:false})
  latarB.renderOrder=-1
  const warnai={},balok=(m,X,Y,Z,l,t,d,c,i=m.count++)=>{m.setMatrixAt(i,x.compose(v.set(X,Y,Z),tak,u.set(l,t,d)));if(c)m.setColorAt(i,warnai[c]??=M.warna(c));return i}
  const usai=m=>{m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}

  // Isi peti dan isi rak. Geometrinya diganti menurut barangnya, jadi tidak ada gambar baru saat bermain.
  const barang=new Map(),kosong=new PlaneGeometry(.01,.01),bHantu=M.bahan('mainan',{warna:'#ffffff',vertex:true,unik:true,kasar:.6})
  bHantu.transparent=true;bHantu.opacity=.62;bHantu.depthWrite=false
  const ambil=(nama,batas)=>{const k=nama+batas;if(!barang.has(k))barang.set(k,satuan(M,nama,batas));return barang.get(k)}
  const peti=Array.from({length:4},()=>({n:0,atas:0,jalan:false,isi:siap(kosong,bHantu,MAKS),hantu:siap(kosong,bHantu,40,{bayang:false,lapis:1}),w:new Float32Array(MAKS),d:new Float32Array(MAKS),asal:new Float32Array(MAKS*3),tutup:pegas(0,{kaku:10,redam:.32}),b:null}))
  const bilik=Array.from({length:4},()=>({isi:siap(kosong,bHantu,20),muncul:1,n:0}))

  // Lampion atap dan lampion terbang untuk perayaan
  const bentukLampion=bubut([[.12,0],[.15,.02],[.27,.16],[.3,.3],[.26,.45],[.14,.58],[.11,.6],[0,.6]],{sisi:14}).translate(0,-.6,0),lampionPadam=siap(bentukLampion,M.bahan('kain',{warna:'#efe3cb'}),6),lampionNyala=siap(bentukLampion,M.bahan('lampu',{pancar:'#ff8f3c',terang:1.9,warna:'#ffd59a'}),6,{bayang:false}),
    terbangB=siap(bentukLampion,M.bahan('lampu',{pancar:'#ff8a3a',terang:1.7,warna:'#ffd9a4'}),28,{bayang:false}),sinar=siap(new PlaneGeometry(1,1),M.pendar({warna:'#ffa04e',kuat:.62}),34,{bayang:false,lapis:1})
  sinar.renderOrder=3
  const acak=pengacak(23),udara=Array.from({length:28},(_,i)=>({x:(i%2?1:-1)*acak.antara(1,13),z:acak.antara(-34,-13),y:acak.antara(1.5,11.5),t:acak.antara(0,.35),a:acak()*6}))
  let gantung=[],naik=0,nyala=0

  let tertata=false,akar=null,petakPx={b:59},celah=0,selesai=false,pesta=false,pegang=null,jatuh=null,rA=0
  const kios={rak:0,isi:0,H:2,meja:-2,contoh:1,k:1}
  const tegak=(X,Y,z,ke)=>{P.di(X,Y,0,ke).sub(P.asal);return ke.multiplyScalar((z-P.asal.z)/ke.z).add(P.asal)}

  /** Tinggi rak, peti dan meja mengikuti letak angka HTML, jadi angkanya selalu jatuh di papan namanya sendiri. */
  function aturKios(ukuran=2.35,paket=2.1){
    const angka=1.65+.446*ukuran/P.vy,h=18/petakPx.b
    rA=jepit(.16-celah*.62,-.46,.02)
    kios.contoh=celah>.6?1:.62
    kios.rak=tegak(5,angka+h+.03,0,v).y
    kios.isi=tegak(5,angka-h-.05,0,v).y
    kios.tutup=tegak(5,rA+.06+kios.contoh/P.vy,0,v).y
    kios.H=kios.tutup-kios.isi
    kios.k=P.skala(v)
    rak.position.y=kios.rak
    atap.position.set(0,tegak(5,rA,1.2,v).y,1.2)
    kios.baris=5.1+.27*paket*P.satuan/P.vy+.03
    meja.position.set(0,tegak(5,kios.baris,ZM,v).y,ZM)
    kios.meja=meja.position.y
  }

  /** Bangun peti untuk pesanan misi ini. Hanya saat misi baru atau layar berubah. */
  function pasangPeti(pesanan,paket,isi){
    const n=pesanan.length,banyak=isi.reduce((a,o)=>a+o.goal,0),batas=banyak>90?290:banyak>40?420:700
    aturKios(pesanan[0].size,paket[0].size)
    for(const m of [kayuB,logamB,kacaB,latarB,petakB,alasB,padam])m.count=0
    const W=LEBAR[n]*kios.k,{isi:y0,H,rak:yr}=kios
    peti.forEach((o,j)=>{
      const item=pesanan[j]
      o.ada=!!item
      if(!item){o.n=o.atas=o.isi.count=o.hantu.count=0;o.b=null;o.isi.visible=o.hantu.visible=false;return}
      const G=isi[j].goal,g=ambil(item.model,batas),X=tegak(item.x,1.65,0,v).x,s=susunan(G,W-.16,H-.06,1.05*kios.k)
      Object.assign(o,{X,W,s,t:g.t,goal:G,model:item.model})
      o.isi.geometry=g.geo;o.isi.material=g.bahan;o.isi.castShadow=G<40;o.isi.layers.set(1);o.hantu.geometry=g.geo
      balok(kayuB,X,yr,0,W+.28,y0-yr,1.02,'#a96a3f')
      for(let r=1;r<s.baris;r++)balok(kayuB,X,y0+r*s.sy-.05,-.02,W-.04,.05,.62,'#d9a869')
      o.tutupKayu=balok(kayuB,X,y0+H,0,W+.22,.1,1.02,'#bb7a45')
      o.tutupLogam=balok(logamB,X,y0+H+.02,.52,W+.24,.06,.04)
      balok(logamB,X,y0-.06,.52,W+.3,.06,.04)
      for(const a of [-1,1])for(const b of [-1,1])balok(logamB,X+a*W/2,y0,b*.44,.06,H,.06)
      // Garis penuh tepat di atas alas terakhir.
      balok(logamB,X,min(y0+H-.05,y0+(s.baris-1)*s.sy+s.u*1.06),.47,W,.035,.03)
      balok(latarB,X,y0,-.46,W,H,.02)
      for(const a of [-1,1])balok(kacaB,X+a*W/2,y0,0,.015,H,.84)
      for(let i=0;i<G;i++){balok(alasB,X+s.x(i),y0+s.y(i)-.002,.05,s.u*.46,.016,s.u*.46,'#ffe9bd');balok(petakB,X+s.x(i),y0+s.y(i)+.01,-.4,s.sx*.9,s.sy*.88,.03)}
      for(const a of [-1,1])balok(padam,X+a*(W/2+.03),(yr+y0)/2,.55,1,1,1)
    })
    // Rak contoh: isi satu paket berjajar di atas mainannya.
    const atasRak=tegak(5,3.68,0,v).y,q=paket[0].size
    bilik.forEach((o,i)=>{
      const item=paket[i]
      o.ada=!!item
      if(!item){o.isi.count=0;o.isi.visible=false;return}
      const n=+item.label,g=ambil(item.model,banyak>40?290:420),X=tegak(item.x,4,0,v).x,bawah=tegak(5,max(4.02,kios.baris-.8*q*P.satuan*.74/P.vy),-.1,v).y,s=susunan(n,2.05*kios.k,atasRak-bawah,.62)
      Object.assign(o,{X,n,s,y:bawah,model:item.model,id:item.id})
      o.isi.geometry=g.geo;o.isi.material=g.bahan;o.isi.count=n;o.isi.castShadow=false;o.isi.layers.set(1)
      for(let r=0;r<s.baris;r++)balok(kayuB,X,bawah+r*s.sy-.05,-.42,min(2.3,s.kol*s.sx+.24),.05,.72,'#d9a869')
      gambarBilik(o,1)
    })
    // Lampion menggantung di antara peti, tidak pernah di depannya.
    gantung=[]
    for(let i=0;i<=n;i++){const a=i?pesanan[i-1].x:-.35,b=i<n?pesanan[i].x:10.35;gantung.push(tegak((a+b)/2,rA+.02,-.7,new Vector3()))}
    gambarLampion()
    for(const m of [kayuB,logamB,kacaB,latarB,petakB,alasB,padam])usai(m)
  }
  const tempatBilik=(o,i,ke)=>ke.set(o.X+o.s.x(i),o.y+o.s.y(i),-.32)
  function gambarBilik(o,k){
    for(let i=0;i<o.n;i++){const t=jepit(k*1.6-.6*i/o.n);o.isi.setMatrixAt(i,x.compose(tempatBilik(o,i,v),q.setFromAxisAngle(w.set(0,1,0),-.2),u.setScalar(max(.001,o.s.u*.92*t))))}
    usai(o.isi)
  }
  /** Tempat barang ke-i. Yang melebihi pesanan menumpuk di atas garis penuh. */
  function tempat(o,i,ke){
    const {s,goal,X}=o
    if(i<goal)return ke.set(X+s.x(i),kios.isi+s.y(i)+.012,.05)
    const a=i-goal,r=floor(a/s.kol),lapis=ceil(max(1,o.n-goal)/s.kol)
    return ke.set(X+(a%s.kol-(s.kol-1)/2)*s.sx+(r%2?.12:-.04)*s.u,kios.isi+kios.H+.02+r*min(s.u*.9*o.t,.56/lapis),.08+(r%2)*.1)
  }
  function angkatTutup(o){
    let n=0
    for(let i=o.goal;i<o.n;i++)if(o.w[i]>.8)n++
    if(!n)return 0
    const l=ceil(n/o.s.kol)
    return min(.6,l*o.s.u*.9*o.t)+.07
  }
  const diTutup=(o,ke)=>{const a=max(0,o.tutup.x);return ke.set(o.X,kios.tutup+a+.1,.05+min(1.62,a*2.6))}
  function gambarTutup(o){
    const a=max(0,o.tutup.x),Y=kios.isi+kios.H+a,c=q.setFromEuler(e.set(-.05*min(1,a*3),0,.05*min(1,a*3)))
    kayuB.setMatrixAt(o.tutupKayu,x.compose(v.set(o.X,Y,0),c,u.set(o.W+.22,.1,1.02)));kayuB.instanceMatrix.needsUpdate=true
    logamB.setMatrixAt(o.tutupLogam,x.compose(v.set(o.X,Y+.02,.52),c,u.set(o.W+.24,.06,.04)));logamB.instanceMatrix.needsUpdate=true
    if(o.b&&pegang!==o.b&&!o.pulang){diTutup(o,o.b.g.position);o.b.g.rotation.set(0,-.2,.05*min(1,a*3));o.b.g.scale.setScalar(o.skala)}
  }
  function gambarIsi(o){
    let atas=0
    for(let i=0;i<o.atas;i++){
      const k=o.w[i],masuk=i<o.n
      if(k<=0){o.isi.setMatrixAt(i,x.makeScale(0,0,0));continue}
      atas=i+1
      tempat(o,i,v)
      let s=o.s.u*.94,r=-.2
      if(k<1){
        const h=k*k*(3-2*k),a=o.asal
        v.set(a[i*3]+(v.x-a[i*3])*h,a[i*3+1]+(v.y-a[i*3+1])*h+(masuk?1.1:.7)*sin(PI*k),a[i*3+2]+(v.z-a[i*3+2])*h+1.1*sin(PI*k))
        s*=masuk?.7+.3*k:.35+.65*k;r+=(1-k)*3
      }
      o.isi.setMatrixAt(i,x.compose(v,q.setFromAxisAngle(w.set(0,1,0),r),u.setScalar(s)))
    }
    o.atas=max(atas,o.n)
    o.isi.count=o.atas
    usai(o.isi)
  }
  const pas=o=>o.ada&&o.n===o.goal
  function gambarTanda(){
    pijar.count=0
    for(const o of peti)if(pas(o)&&!o.jalan)for(const a of [-1,1])balok(pijar,o.X+a*(o.W/2+.03),(kios.rak+kios.isi)/2,.57,1,1,1)
    usai(pijar)
  }
  function gambarLampion(){
    lampionPadam.count=lampionNyala.count=sinar.count=terbangB.count=0
    gantung.forEach((g,i)=>{
      const a=i<nyala
      balok(a?lampionNyala:lampionPadam,g.x,g.y,g.z,1,1,1)
      if(a)balok(sinar,g.x,g.y-.3,g.z+.35,2.1,2.1,1)
    })
    if(naik>0)for(const l of udara){
      const t=jepit((naik-l.t)/.65),h=1-(1-t)**2
      if(!t)continue
      const X=l.x+.5*sin(M.waktu*.3+l.a),Y=TANAH+(l.y-TANAH)*h+.2*sin(M.waktu*.5+l.a)*h
      balok(terbangB,X,Y,l.z,1.25,1.25,1.25);balok(sinar,X,Y-.35,l.z+.4,3,3,1)
    }
    for(const m of [lampionPadam,lampionNyala,sinar,terbangB])usai(m)
  }

  M.tiapTokoh(dt=>{
    jatuh=null
    if(M.diam)return
    let sibuk=false
    for(const o of peti){
      if(!o.ada)continue
      if(o.jalan){
        let jalan=false
        for(let i=0;i<o.atas;i++){
          const masuk=i<o.n,k=o.w[i]
          if(masuk?k>=1:k<=0)continue
          jalan=true
          if(o.d[i]>0){o.d[i]-=dt;continue}
          o.w[i]=masuk?min(1,k+dt/.44):max(0,k-dt/.3)
          if(masuk&&o.w[i]>=1){
            const lebih=i>=o.goal
            M.bunyi(lebih?'loncat':'letak',{bahan:'kayu',kuat:lebih?.3:.34,nada:min(10,i%12)})
            if(lebih)o.tutup.v+=1.4
          }
        }
        gambarIsi(o)
        if(!jalan){o.jalan=false;gambarTanda();if(pas(o))M.bunyi('kemas',{bahan:'kayu',kuat:.6})}
        sibuk=true
      }
      o.tutup.tuju=angkatTutup(o)
      if(!o.tutup.diam){o.tutup.maju(dt);gambarTutup(o);sibuk=true}
    }
    for(const o of bilik)if(o.ada&&o.muncul<1){o.muncul=min(1,o.muncul+dt/.7);gambarBilik(o,o.muncul);sibuk=true}
    if(sibuk)M.bangun(.4)
    else if(selesai&&!pesta)rayakan(false)
  })
  M.ambien(()=>{if(naik>=1)gambarLampion()})

  function rayakan(langsung){
    pesta=true
    if(langsung){nyala=gantung.length;naik=1;gambarLampion();return}
    M.bunyi('nyala',{kuat:.8});M.bunyi('penuh',{bahan:'kaca',kuat:.5,tunda:.2})
    M.gerak.dari(5.2,(_,k)=>{nyala=ceil(jepit(k*5)*gantung.length);naik=max(.001,k);gambarLampion()},{ease:'rata',atas:udara})
    for(const o of peti)if(o.ada)M.percik(v.set(o.X,kios.tutup+.6,.3),{jumlah:7,sebar:1.2,naik:2.4,warna:['#fff1c4','#ffb45e','#ff8a6a']})
  }
  function padamkan(){M.gerak.hentikan(udara);pesta=false;naik=nyala=0;gambarLampion()}

  /** Selama dipegang, peti yang cocok memperlihatkan hasilnya: barang bening yang akan masuk atau keluar. */
  function pratinjau(item){
    for(const o of peti){
      if(!o.ada)continue
      let a=0,b=0
      if(item&&o.model===item.model){
        if(item.id.startsWith('pick')){a=o.n;b=min(MAKS,o.n+Number(item.label))}else{a=o.n-(o.tumpuk.at(-1)||0);b=o.n}
      }
      o.isi.count=item&&!item.id.startsWith('pick')&&b?a:max(o.n,o.atas)
      o.isi.visible=o.isi.count>0
      o.hantu.count=0
      const n0=o.n
      o.n=max(o.n,b)
      for(let i=a;i<b&&i-a<40;i++)o.hantu.setMatrixAt(o.hantu.count++,x.compose(tempat(o,i,v),q.setFromAxisAngle(w.set(0,1,0),-.2),u.setScalar(o.s.u*.9)))
      o.n=n0
      usai(o.hantu)
    }
    M.bangun(1)
  }
  const asalPaket=(o,i,banyak)=>{
    if(jatuh)return v.copy(jatuh)
    const r=bilik.find(r=>r.ada&&r.model===o.model&&r.n===banyak)||bilik.find(r=>r.ada&&r.model===o.model)
    return r?tempatBilik(r,i%r.n,v):v.set(o.X,kios.meja+.6,ZM)
  }

  return {
    kamera:{angkat:10,fov:52,angkatRebah:10,fovRebah:36},
    rona:'senja',pasca:{pajanan:1.08},suasana:'malam',
    teduh:{pusat:new Vector3(0,-1,0),jari:9},
    sorot:()=>[0,1,.4,8.6],
    cincin:()=>null,
    tata(){
      akar=M.canvas.parentElement
      const s=akar.querySelector('.stage').getBoundingClientRect(),kartu=akar.querySelector('.arc-help').getBoundingClientRect()
      petakPx={b:s.height/7}
      celah=kartu.right>s.left+s.width*.5?(s.top-kartu.bottom)/petakPx.b:0
      // Geseran kecil saat bermain menunggu tampil() berikutnya, jadi kios dan isinya pindah bersama.
      if(!tertata||!peti[0].ada){tertata=true;aturKios()}
    },
    mulai(){pegang=jatuh=null;selesai=false;padamkan();for(const o of peti){o.n=o.atas=0;o.b=null;o.ada=false;o.tutup.loncat(0)}},
    tampil({items,view,tapped,awal,benda}){
      const langsung=!!awal||M.diam,pesanan=items.filter(i=>i.id.startsWith('order')),paket=items.filter(i=>i.id.startsWith('pick'))
      if(awal)pasangPeti(pesanan,paket,view.baskets)
      pesanan.forEach((item,j)=>{
        const o=peti[j],b=benda(item.id),d=view.baskets[j],n0=o.n,n1=min(MAKS,d.total),[l,t]=b.badan.userData.ukur
        o.b=b;o.tumpuk=d.stack
        o.skala=min(kios.contoh*.92/t,kios.contoh*1.35/l)*kios.k
        o.n=n1
        if(langsung){
          o.w.fill(0).fill(1,0,n1);o.atas=n1;o.jalan=false;o.pulang=false
          gambarIsi(o);o.tutup.loncat(angkatTutup(o))
        }else if(n1!==n0){
          const beda=abs(n1-n0),jeda=min(.085,1.15/beda)
          o.atas=max(o.atas,n0,n1);o.jalan=true
          for(let i=min(n0,n1);i<max(n0,n1);i++){
            asalPaket(o,i-min(n0,n1),beda).toArray(o.asal,i*3)
            o.d[i]=(n1>n0?i-n0:n0-1-i)*jeda*(n1>n0?1:.5)
            if(n1<n0)o.w[i]=1
          }
          if(n1<n0)M.bunyi('buka',{bahan:'kayu',kuat:.5})
        }
        gambarTutup(o)
      })
      for(const item of paket){
        const b=benda(item.id),t=P.letak(item),di=P.lantai(item.x,kios.baris,kios.meja+.02),s=t.s/P.skala(t.di)*P.skala(di)
        b.rumah={di,s,hadap:t.hadap}
        if(langsung||!b.sudah){b.sudah=true;M.gerak.hentikan(b.g);b.g.position.copy(di);b.g.scale.setScalar(s);b.g.rotation.set(0,t.hadap,0)}
        if(!langsung&&tapped===item.id){
          M.bunyi('angkat',{bahan:'kayu',kuat:.5})
          const r=bilik.find(r=>r.id===item.id)
          if(r)r.muncul=0
          M.gerak.dari(.42,(_,k)=>{const r=exp(-k*3.4)*cos(k*PI*3)*(1-k);b.badan.scale.set(1+.12*r,1-.17*r,1+.12*r)},{ease:'rata',atas:b.badan,saat:'pantul'}).then(()=>b.badan.scale.setScalar(1))
        }
      }
      gambarTanda()
      selesai=view.baskets.every(o=>o.total===o.goal)
      if(!selesai){if(pesta||naik)padamkan()}
      else if(langsung&&!pesta)rayakan(true)
      M.bangun(2)
    },
    pindah(b,_,{pulang}){
      if(!pulang)return true
      pegang=null
      pratinjau(null)
      jatuh=b.g.position.clone()
      if(b.rumah){
        if(M.diam){b.g.position.copy(b.rumah.di);b.g.scale.setScalar(b.rumah.s)}
        else M.gerak.lompat(b.g,b.rumah.di,{ukuran:b.rumah.s,tinggi:.25,detik:.36})
      }else{
        const o=peti.find(o=>o.b===b),a=b.g.position.clone(),s=b.g.scale.x
        if(!o||M.diam){if(o)gambarTutup(o)}
        else{o.pulang=true;M.gerak.dari(.34,k=>{b.g.position.lerpVectors(a,diTutup(o,v),k);b.g.scale.setScalar(s+(o.skala-s)*k);if(k>=1){o.pulang=false;gambarTutup(o)}},{atas:b.g})}
      }
      return true
    },
    angkat(b){pegang=b;M.gerak.hentikan(b.g);M.bunyi('angkat',{bahan:'kayu',kuat:.4});pratinjau(b.item)}
  }
}

/** Seberang telaga: deretan tenda pasar berlampu, bukit rendah, dan sabuk asteroid yang beredar teratur di langit. */
function kejauhan(M){
  const S=perakit(M,{ao:false}),darat=pulau(5,{biji:14,tinggi:()=>.5,dalam:3}),bukit=pulau(6,{biji:33,tinggi:(X,Z)=>1.5*exp(-(X*X+Z*Z)/10),dalam:3})
  const tenda=(r,o,a,b)=>r.di(o,t=>{
    t.pasang('kayu',kotak(3,1.5,2,{r:.05}),{warna:'#9a6440'});t.pasang('lampu',kotak(2.3,.8,.1,{r:.02}),{y:.42,z:1,bahan:{pancar:'#ff9f4a',terang:2.1}})
    for(let i=0;i<8;i++)t.pasang('kain',pahat([[0,1.35],[-.3,0],[.3,0]],.03,{r:0}),{x:1.72*sin(TAU*i/8),z:1.3*cos(TAU*i/8),y:1.45,ry:TAU*i/8,rx:-.95,sx:2.3,sy:1.35,warna:i%2?a:b})
    t.pasang('kuningan',bola(.16,{sisi:8}),{y:2.75})
  })
  S.di({x:-4,y:TANAH-1.6,z:-7,s:3.5},r=>{r.pasang('pasir',darat.atas,{warna:'#a5835f',bahan:{skala:2.4}});r.pasang('batuKarang',darat.tebing,{warna:'#6f7f7c'})})
  // Karung gandum di kaki meja, di kedua sudut bawah layar tegak.
  for(const [X,Z,s,w] of [[-3.55,5.5,1.55,'#f3dfb0'],[-2.55,4.7,1.2,'#d9b98a'],[3.6,5.4,1.5,'#e6c48e'],[2.7,4.6,1.15,'#f6ead0'],[-8.6,1.6,1.7,'#f3dfb0'],[-7.2,2.4,1.4,'#e6c48e']])S.di({x:X,y:TANAH+.12,z:Z,s},r=>{
    r.pasang('kain',bubut([[0,0],[.34,0],[.5,.08],[.56,.32],[.5,.64],[.4,.82],[.47,.9],[.44,.97],[.34,.92]],{sisi:18}),{warna:'#c79a63',bahan:{lapuk:[0,.3,0,.6]}})
    r.pasang('pasir',bola(.4,{sisi:16}),{y:.52,warna:w});r.pasang('kain',cincin(.41,.035,{sisi:18,ruas:6}),{y:.76,warna:'#8a4a34'})
  })
  tenda(S,{x:-11.6,y:TANAH+.1,z:-9.5,s:1.5,ry:.5},'#e9a23f','#fff0d0')
  p.tiangLentera(S,{x:-8.2,y:TANAH+.1,z:-5.2,s:1.9});p.pohon(S,{x:-15,y:TANAH,z:-12,s:2.6,warna:'#3f7a62'});p.pohon(S,{x:9.6,y:TANAH,z:-11,s:2.8,biji:4,warna:'#3f7a62'})
  p.krat(S,{x:-7.6,y:TANAH+.1,z:-8.2,s:1.7,ry:.4});p.tong(S,{x:-14.2,y:TANAH+.1,z:-6.6,s:2})
  const daftar=[[-40,-66,3.4],[-22,-74,3.1],[-7,-80,3],[8,-78,3.1],[23,-72,3.2],[42,-66,3.4]]
  daftar.forEach(([X,Z,s],i)=>S.di({x:X,y:TANAH-1.2,z:Z,s},r=>{
    r.pasang('rumput',(i%2?bukit:darat).atas,{warna:'#4f7a68'});r.pasang('batuKarang',(i%2?bukit:darat).tebing,{warna:'#5f7a7a'})
    tenda(r,{y:.45,z:1.6,ry:(i-2.5)*-.12,s:.95},['#d8473a','#e9a23f','#2f8f86'][i%3],'#fff0d0')
    p.pohon(r,{x:-2.6,z:.6,y:.4,s:1.1,biji:i,warna:'#3b6f5e'})
    r.pasang('kayuGelap',tabung(.05,.04,2.6,{sisi:6}),{x:2.6,y:.4,z:1.5});r.pasang('lampu',bola(.16,{sisi:8}),{x:2.6,y:2.9,z:1.5,bahan:{pancar:'#ff9f4a',terang:3}})
  }))
  S.jadi(M.adegan,{nama:'seberang',bayang:false})
  const rng=pengacak(8),x=new Matrix4(),q=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),m=new InstancedMesh(batu(1,{biji:5,rincian:1,pipih:.8}),M.bahan('batu',{warna:'#7fa39b'}),80)
  for(let i=0;i<80;i++){const a=rng.antara(-1,1),r=rng.antara(-1,1);m.setMatrixAt(i,x.compose(v.set(a*92,34+a*13-22*a*a+r*3.2,-130+r*9),q.setFromEuler(e.set(rng()*6,rng()*6,0)),u.setScalar(rng.antara(.35,1.7)*(rng()<.12?1.8:1))))}
  m.castShadow=false;m.frustumCulled=false;m.userData.tanpaPeta=true;m.layers.set(1);M.adegan.add(m)
}
