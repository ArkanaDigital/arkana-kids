// E14 · Dua gudang di atas dua tebing yang berhadapan, menjelang siang. Kirimannya turun ke satu portal di atas rel,
// lalu rel yang sama menuju menara lift yang menembus awan.
import {Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bola,bubut,cincin,bintang,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {gumpalAwan,lautAwan} from '../../mesin/cuaca.mjs'
import {rad,cat,magnet,tanpaCermin,ronaKargo,langitKargo,kejauhan,sapu,persegi,peron,tiangLampu,pot,mesa,gudangKubah,gambarGerbong,
  buatBaki,buatRol,SKALA,berdiri,ringkas,pantau,luncurkan,pelatAngka,tumpukan,isiAkhir} from '../dunia.mjs'
import {angka,muatan} from '../e13.mjs'

const {PI,sin,cos,min,max,floor}=Math
const RUANG=['ratusan','puluhan','satuan'],GUDANG=['timur','barat'],RUPA=['kubus','batang','sel']
// Bibir baki portal, bidang depan lift, dan sumbu tiap baki terhadap sumbu portalnya.
const YB=2.45,ZB=.95,ZL=-36.4,ZK=ZL-.75,YL=3.3,XT=[0,2.55,4.93],XB=[-2.3,.05,2.35],XR=[-1.14,1.24],PUNCAK=4.6
const KIRIMAN=[[168,157],[275,148],[128,75]],JUMLAH=[325,423,203],TUJUAN=[400,500,300]

export default function bangun(M,{selesai}){
  langitKargo(M,{zenit:'#1a51ad',tengah:'#62a2e2',ufuk:'#f6e9d3',bawah:'#dde5ea',lebarUfuk:.15,bintang:1.4,nebula:['#ff8f7d','#c99cf2'],awan:.78,biji:11,
    matahari:{putar:126,angkat:42,warna:'#fff0d2',kuat:4.9},cahayaLangit:1.3,pantulTanah:'#cdd6da',
    planet:[{putar:-14,angkat:25,jari:15,jenis:'gas',warna:['#f0c39a','#d18a72','#f8e2bd'],cincin:{dalam:1.35,luar:2.05,warna:'#ffe3b8',miring:1.2,guling:-.3},redup:.35}],
    kabut:{jauh:.0024,rendah:.0004,surut:.2,mulai:44,warna:'#dfe8ee',cahaya:'#fff0d6'}})
  lautAwan(M,{y:-10.5,tinggi:6.2,terang:'#f3ece6',teduh:'#6f86c9',laju:.25,skala:.026})
  const lantai=M.aturAir({jenis:'lantai',y:0,pusat:[0,-11.6],petak:44,luas:39,kilap:.22})
  lantai.muka.scale.x=7.2/39
  const {J}=kejauhan(M,{selesai,tanpa:'E14',lembah:false,rel:{x0:-34,x1:34,z:-60,y:3,R:36},tiang:{dasar:-20,jarak:17},perhentianDi:[.03,0,.158,.3,.56,.9]})

  // Tebing dan gudang --------------------------------------------------------------------------------------------
  const JAUH=perakit(M,{ao:false}),jauh=new Group()
  for(const [x,z,jari,y,b] of [[-27,-36,6.5,4,2],[-42,-66,10,9,5],[27,-44,5.5,2,3],[40,-70,9,7,6],[13,-88,7,5,7],[-15,-92,9,7,4],[60,-52,9,5,9],[-66,-46,11,11,1],[-20,-60,4,1,8]])mesa(JAUH,{x,z,y,jari,biji:b,dalam:26,rinci:false,gelombang:1.2,tebing:'#b99a86'})
  JAUH.jadi(jauh,{nama:'tebing jauh',bayang:false});M.adegan.add(tanpaCermin(jauh))
  const R=perakit(M),tanahGudang=[mesa(R,{x:8.6,y:4.2,z:-10.4,jari:5.6,biji:8,dalam:24}),mesa(R,{x:-8.6,y:4.2,z:-10.4,jari:5.6,biji:3,dalam:24})]
  GUDANG.forEach((w,i)=>{
    const s=i?-1:1
    gudangKubah(R,{x:s*6.3,y:4.5,z:-8.1,ry:-s*.5,s:.92,warna:i?cat.teal:cat.karat,atap:i?'#4a8d92':'#c06a48'})
    p.pohon(R,{x:s*11.4,y:4.1,z:-7.6,s:1.5,biji:4+i});p.pohon(R,{x:s*3.9,y:4.1,z:-12.2,s:1.25,biji:7+i,jenis:'cemara'})
    // Titian dari pintu gudang ke dudukan gerobak.
    const titian=[[s*5.35,4.42,-7.2],[s*4.3,4.36,-6],[s*3.1,4.24,-4.9],[s*2.6,4.2,-4.3]]
    R.pasang('kayu',sapu(persegi(1.9,.14),titian),{warna:'#a9764a'})
    for(const k of [-1,1])R.pasang('kuningan',sapu(persegi(.08,.16,.1).map(([a,b])=>[a+k*.86,b]),titian))
    R.pasang('marmer',bubut([[.8,0],[.5,6],[.4,22]],{sisi:8}),{x:s*4.5,y:-17.9,z:-6.1,warna:'#cbbfaa'})
    // Dudukan gerobak berkaki empat dan talang tembaga ke baki.
    R.pasang('kayu',kotak(2.9,.16,2.3,{r:.04}),{x:s*2.6,y:4.06,z:-3.9,warna:'#a9764a'});R.pasang('kuningan',kotak(2.98,.07,2.38,{r:.02}),{x:s*2.6,y:4.02,z:-3.9})
    for(const a of [-1,1])for(const z of [-2.95,-4.85]){R.pasang('cat',tabung(.11,.09,4.05,{sisi:8}),{x:s*2.6+a*1.28,z,warna:cat.krem});R.pasang('batu',kotak(.42,.16,.42,{r:.04}),{x:s*2.6+a*1.28,z})}
    for(const z of [-2.95,-4.85])R.pasang('besi',tali([[s*2.6-1.28,3.2,z],[s*2.6,4,z],[s*2.6+1.28,3.2,z]],{r:.045,sisi:5,ruas:12}))
    const talang=[[s*2.55,4.22,-2.72],[s*2.35,4.0,-2.1],[s*1.9,3.84,-1.24]]
    R.pasang('tembaga',sapu(persegi(2.3,.05),talang));for(const k of [-1,1])R.pasang('kuningan',sapu(persegi(.07,.24).map(([a,b])=>[a+k*1.13,b]),talang))
  })

  // Dermaga rel ---------------------------------------------------------------------------------------------------
  const ubinLaut=['#a9c9c2','#97bab5','#b9d3cb']
  peron(R,{x0:-5.4,x1:5.4,z0:-1.8,z1:8.4,petak:1.8,garis:7.7,warna:ubinLaut,dasar:-20,tiang:8,biji:2})
  peron(R,{x0:-3.6,x1:3.6,z0:-30.8,z1:-1.8,petak:1.8,garis:null,warna:ubinLaut,dasar:-20,tiang:0,biji:3})
  peron(R,{x0:-3.6,x1:7.6,z0:-41,z1:-30.8,petak:1.87,garis:-31.3,warna:ubinLaut,dasar:-20,tiang:9,biji:4})
  for(const z of [-7,-14,-21,-28])for(const s of [-1,1])R.pasang('marmer',bubut([[1.05,0],[.7,7],[.5,18.9]],{sisi:8}),{x:s*2.5,y:-20,z,warna:'#cbbfaa'})
  R.pasang('besi',kotak(1.16,.02,43.2,{r:0}),{y:-.006,z:-13.3,warna:'#4a5560'});for(const s of [-1,1]){R.pasang('kuningan',kotak(.06,.03,43.2,{r:0}),{x:s*.6,z:-13.3});R.pasang('lampu',kotak(.1,.035,43.2,{r:0}),{x:s*.27,z:-13.3,warna:cat.magnet,bahan:magnet})}
  for(let z=6.6;z>-34.6;z-=2.4)R.pasang('tembaga',kotak(1.3,.028,.16,{r:0}),{z})
  // Pagar bola di tepi dermaga.
  for(const s of [-1,1]){
    for(let z=-3.4;z>-30;z-=1.5){R.pasang('kuningan',tabung(.035,.035,.72,{sisi:6,r:0}),{x:s*3.45,z});R.pasang('kuningan',bola(.07,{sisi:8}),{x:s*3.45,y:.7,z})}
    for(const y of [.38,.7])R.pasang('tembaga',kotak(.045,.045,26.2,{r:0,serat:'z'}),{x:s*3.45,y,z:-16.5})
  }
  const tiangAtas=[-10,-28].flatMap(z=>[[-3.05,z],[3.05,z]]).flatMap(([x,z])=>tiangLampu(R,{x,z,tinggi:2.9}))
  pot(R,{x:-4.7,z:7.3,biji:3});pot(R,{x:4.75,z:7.2,biji:6});pot(R,{x:7,z:-39.3,biji:2})
  p.krat(R,{x:4.6,z:-.6,ry:.2});p.krat(R,{x:4.7,z:.3,ry:-.2,s:.85});p.krat(R,{x:4.6,y:.7,z:-.5,ry:.5,s:.7});p.tong(R,{x:-4.6,z:-.7});p.tong(R,{x:-4.75,z:.1,s:.9})

  // Portal: kerangka di atas rel yang memangku tiga baki.
  for(const s of [-1,1]){
    for(const [z,t] of [[.72,2.4],[-1.08,3.66]]){R.pasang('cat',kotak(.24,t,.24,{r:.04}),{x:s*3.52,z,warna:cat.krem,bahan:{lapuk:[.06,.14,.3,.8]}});R.pasang('batu',kotak(.52,.22,.52,{r:.05}),{x:s*3.52,z});R.pasang('kuningan',kotak(.3,.08,.3,{r:.02}),{x:s*3.52,y:t-.3,z})}
    R.di({x:s*3.52,y:YB-.08,z:ZB+.06,rx:32*rad},r=>{r.pasang('cat',kotak(.26,.2,2.62,{r:.04,serat:'z'}),{y:-.14,z:-1.25,warna:cat.karat});for(let i=0;i<5;i++)r.pasang('kuningan',bola(.045,{sisi:7}),{x:s*.13,y:-.05,z:-.2-i*.52})})
    R.pasang('besi',tali([[s*3.52,1.1,.66],[s*3.52,1.9,-.3],[s*3.52,2.7,-1]],{r:.04,sisi:5,ruas:10}))
  }
  R.pasang('cat',kotak(7.2,.18,.2,{r:.04}),{y:3.36,z:-1.14,warna:cat.krem});R.pasang('kuningan',kotak(7.1,.07,.1,{r:.02}),{y:2.24,z:.74})

  // Menara ketiga yang sedang dibangun dan tiang liftnya.
  const ZM=ZL-6.4,ZT=[ZK-1.95,ZK-2.75]
  R.pasang('marmer',bubut([[3.2,-18],[2.6,-6],[2.2,0],[1.95,5],[1.78,9.7],[2.2,10],[2.2,10.4],[0,10.4]],{sisi:30}),{z:ZM,warna:'#efe5d2'})
  for(const [y,j] of [[1.6,2.16],[4.7,2.0],[7.8,1.88]]){R.pasang('cat',bubut([[j,0],[j+.02,0],[j-.03,1],[j-.06,1]],{sisi:30}),{y,z:ZM,warna:cat.karat});for(const k of [0,1])R.pasang('kuningan',cincin(j+.02-.05*k,.05,{sisi:30,ruas:5}),{y:y+k,z:ZM})}
  R.pasang('kuningan',cincin(2.2,.08,{sisi:32,ruas:6}),{y:10.4,z:ZM})
  // Tiang kisi berdiri di belakang kandang, jadi muka lift tetap terbuka.
  for(const x of [-1.3,1.3])for(const z of ZT){R.pasang('cat',tabung(.12,.1,16.6,{sisi:8}),{x,z,warna:cat.karat});R.pasang('batu',kotak(.5,.2,.5,{r:.05}),{x,z})}
  for(let i=0;i<8;i++){
    const y=.3+i*2.04,t=y+2.04,k=i%2?1:-1
    for(const s of [-1,1]){R.pasang('besi',tali([[s*1.3,y,ZT[k>0?0:1]],[s*1.3,t,ZT[k>0?1:0]]],{r:.035,sisi:5,ruas:1}));R.pasang('besi',kotak(.06,.06,.8,{r:0}),{x:s*1.3,y:t,z:(ZT[0]+ZT[1])/2})}
    R.pasang('besi',tali([[-k*1.3,y,ZT[0]],[k*1.3,t,ZT[0]]],{r:.035,sisi:5,ruas:1}));R.pasang('besi',kotak(2.6,.06,.06,{r:0}),{y:t,z:ZT[0]})
  }
  R.pasang('marmer',kotak(3.9,.24,4.2,{r:.06}),{y:16.6,z:ZK-1.1,warna:'#e4d8c2'});R.pasang('genteng',bubut([[.5,0],[.3,.4],[0,1]],{sisi:8}),{x:1.4,y:16.84,z:ZK-2.4,warna:'#b1573f'})
  R.pasang('cat',kotak(.3,1.3,.4,{r:.05}),{x:-1.25,y:16.8,z:ZK-.45,warna:cat.karat})
  // Kaki kedua baki lift dan kaki rak cadangan di depannya.
  for(const x of [1.36,3.74,5.96])for(const [z,t] of [[ZL+.6,3.1],[ZL-2.1,6.7]])R.pasang('cat',kotak(.18,t,.18,{r:.04}),{x,z,warna:cat.krem})
  for(const x of [-1,2.3,2.52,5.84])for(const [z,t] of [[ZL+3.1,.6],[ZL+1.6,2.35]])R.pasang('cat',kotak(.16,t,.16,{r:.03}),{x,z,warna:cat.teal})
  R.jadi(M.adegan,{nama:'bongkar muat'})

  // Baki, rol, gerobak ----------------------------------------------------------------------------------------------
  const bak=(i,di,o)=>buatBaki(M,{di,l:[1.9,1.95,1.8][i],...[{kolom:3,baris:3,px:.58,pz:.76,lapis:.52,batas:99},{},{px:.8,lapis:.34}][i],...o})
  const kandang=new Group();M.adegan.add(kandang)
  const baki=XB.map((x,i)=>bak(i,[x,YB,ZB])),rol=XR.map(x=>buatRol(M,{di:[x,YB,ZB-.06]}))
  const besar={miring:50,l:1.9,px:.95,pz:1,lapis:.42},rakan={miring:50,kolom:4,baris:3,l:3.5,px:.86,pz:.95,warna:'#8f6a45',batas:99,nomor:false}
  const bakiLift=XT.map((x,i)=>buatBaki(M,{...besar,di:[x,YL,ZL+.9],...(i?{}:{batas:99,induk:kandang,lapis:.6})})),rolLift=[1.36,3.74].map(x=>buatRol(M,{di:[x,YL,ZL+.84],miring:50,l:4.95}))
  const rak=[.63,4.19].map(x=>buatBaki(M,{...rakan,di:[x,.5,ZL+3.35]})),SL=[.85,.9,1.7]
  // Baris depan rak batang diisi dari tengah, karena pojok kirinya dekat gambar pembicara di panel.
  const urutRak=i=>[0,1,2,3,4,5,6,7,10,9,11,8][i]??i
  const nyalaNol=[1,2].map(i=>buatLampu(M,{di:[0,.16,.02],s:.5,pendar:.55,warna:'#c8fff2',pancar:'#35d6b4',terang:4.4,induk:bakiLift[i].g}))
  const letakGerobak=(kind,n)=>kind===0?[-.96,.1,-.52-.72*n]:kind===1?[-.36+.66*(n%2),.1,-.3-.42*floor(n/2)]:[.8+.29*(n%2),.1,-.3-.42*floor(n/2)]
  const SG=[.6,.6,.98]
  const gerobak=GUDANG.map((w,i)=>{
    const s=i?-1:1,g=new Group(),G=perakit(M),warna=i?cat.teal:cat.karat,badan={bahan:{lapuk:[.05,.16,.4,.8]}}
    G.pasang('kayu',kotak(2.56,.1,1.96,{r:.03}),{z:-.98,warna:'#b98a56'})
    for(const x of [-1,1])G.pasang('cat',kotak(.1,.46,1.96,{r:.03}),{x:x*1.3,y:-.02,z:-.98,warna,...badan})
    G.pasang('cat',kotak(2.7,.62,.1,{r:.03}),{y:-.02,z:-1.96,warna,...badan});for(const x of [-1,1])G.pasang('kuningan',kotak(.13,.1,2.04,{r:.03,serat:'z'}),{x:x*1.3,y:.42,z:-.98})
    G.pasang('kuningan',kotak(2.76,.1,.14,{r:.03}),{y:.58,z:-1.96});G.pasang('besi',kotak(2.1,.12,1.6,{r:.03}),{y:-.12,z:-.98,warna:cat.gelap})
    for(const x of [-1,1])for(const z of [-.45,-1.5])G.pasang('tembaga',tabung(.2,.2,.12,{sisi:14}).rotateZ(PI/2),{x:x*1.02+.06,y:-.14,z})
    for(const x of [-.5,.5])G.pasang('kuningan',tabung(.035,.035,.5,{sisi:6,r:0}),{x,y:.5,z:-1.96})
    G.jadi(g,{nama:'gerobak',diam:false});M.adegan.add(g)
    const pintu=new Mesh(kotak(2.5,.2,.07,{r:.02}),M.bahan('cat',{warna}));pintu.castShadow=true;pintu.position.set(0,.08,-.02);g.add(pintu)
    const pelat=pelatAngka(M,{t:.62,l:1.35});pelat.g.position.set(0,1.28,-1.9);pelat.g.rotation.x=-16*rad;g.add(pelat.g)
    const nama=M.angka.tulisan(w.toUpperCase(),{tinggi:.27,warna:'#fff3d6'});nama.position.set(0,.31,-1.9);g.add(nama)
    const o={g,pintu,pelat,s,isi:null,m:null,
      /** n 0 siap di dudukan, 1 terjungkit menuang; `mundur` 1 masih di pintu gudang. */
      pasang(n,mundur=0){g.position.set(s*(2.6+2.5*mundur),4.42+.32*mundur,-2.86-4.1*mundur);g.rotation.set((22+38*n)*rad,-s*.35*mundur,0,'YXZ');pintu.rotation.x=1.9*n;o.n=n},
      miring(n,detik=.45,tunda=0){const a=o.n;return M.gerak.dari(detik,k=>o.pasang(a+(n-a)*k),{ease:n?'lenting':'halus',atas:g,tunda})}}
    o.pasang(0);g.updateWorldMatrix(true,false);o.m=g.matrixWorld.clone()
    return o
  })
  const slotGerobak=i=>(n,_,id)=>{
    const c=id?/-(kubus|batang|sel)(\d+)$/.exec(id):null,q=new Vector3(...(c?letakGerobak(RUPA.indexOf(c[1]),c[2]-1):letakGerobak(1,n%8))).applyMatrix4(gerobak[i].m)
    return [q.x,q.y,q.z,0,22]
  }
  const muatGerobak=v=>gerobak.forEach((o,i)=>{o.isi?.lepas();o.isi=v===null?null:tumpukan(M,angka(KIRIMAN[v][i]).flatMap((n,k)=>Array.from({length:n},(_,j)=>({rupa:RUPA[k],di:letakGerobak(k,j),skala:SG[k]}))),o.g)})

  // Gerbong yang tadi kosong, dan palang yang menahannya --------------------------------------------------------------
  const gerbong=new Group(),rakitGerbong=b=>{const g=new Group(),S=perakit(M,{ao:false});S.di({ry:PI/2},r=>{gambarGerbong(r,b)});S.jadi(g,{nama:'gerbong',diam:false});gerbong.add(g);return g}
  const wujud=[rakitGerbong({}),...JUMLAH.map(n=>rakitGerbong({nilai:n,isi:angka(n)}))],pelatGerbong=pelatAngka(M,{t:.42,l:.86}),tembus=buatLampu(M,{di:[0,.34,.78],bentuk:kotak(1,.06,.04,{r:.02}),pendar:.7,warna:cat.magnet,pancar:magnet.pancar,terang:3,induk:gerbong})
  pelatGerbong.g.position.set(0,.86,.8);gerbong.add(pelatGerbong.g);gerbong.scale.setScalar(1.18);M.adegan.add(gerbong)
  let bawaan=null
  /** n null berarti kosong. Muatannya duduk di atap gerbong supaya bisa dihitung. */
  function isiGerbong(n){
    wujud.forEach((g,i)=>{g.visible=i===(n===null?0:JUMLAH.indexOf(n)+1)})
    pelatGerbong.g.visible=n!==null;if(n!==null)pelatGerbong.ganti(n)
    tembus.atur(n===null?0:1,{detik:0})
    bawaan?.lepas();bawaan=n===null?null:tumpukan(M,angka(n).flatMap((k,a)=>Array.from({length:k},(_,j)=>({rupa:RUPA[a],skala:[.6,.6,.95][a],di:a===0?[(j%2-.5)*.52,1.19,-.5+.5*floor(j/2)]:a===1?[0,1.19,.24+j*.2]:[(j-(k-1)/2)*.16,1.19,.66]}))),gerbong)
  }
  const gerbongDi=z=>{gerbong.position.set(0,.14,z)}
  const palang=[-1,1].map(s=>{const g=new Group(),S=perakit(M,{ao:false});for(let i=0;i<4;i++)S.pasang('cat',kotak(.25,.13,.08,{r:.02}),{x:-s*(.14+i*.245),y:-.065,warna:i%2?cat.krem:cat.karat});S.pasang('kuningan',tabung(.11,.11,.16,{sisi:14}).rotateX(PI/2),{z:-.08});S.jadi(g,{nama:'palang',diam:false});g.position.set(s*1.08,.78,2.02);M.adegan.add(g);return g})
  const T=perakit(M,{ao:false});for(const s of [-1,1]){T.pasang('marmer',kotak(.34,.12,.34,{r:.04}),{x:s*1.08,z:1.96});T.pasang('cat',kotak(.16,.98,.16,{r:.03}),{x:s*1.08,z:1.92,warna:cat.krem})}
  const tiangPalang=new Group();T.jadi(tiangPalang,{nama:'tiang palang',diam:false});M.adegan.add(tiangPalang)
  const lampuPalang=[-1,1].map(s=>buatLampu(M,{di:[s*1.08,.98,1.92],s:.55,pendar:.6,warna:'#ffd9b0',pancar:'#ff8a3c',nyala:1}))
  let buka=0
  const aturPalang=n=>{buka=n;palang.forEach((g,i)=>{g.rotation.z=(i?-1:1)*78*rad*n})}
  const gerakPalang=(n,detik=.6)=>{const a=buka;return M.gerak.dari(detik,k=>aturPalang(a+(n-a)*k),{ease:'lenting',atas:palang[0]})}

  // Lift ------------------------------------------------------------------------------------------------------------
  const K=perakit(M)
  K.pasang('kayu',kotak(2.3,.16,3.5,{r:.03}),{y:.2,z:ZK,warna:'#a9764a'});K.pasang('kuningan',kotak(2.38,.08,3.58,{r:.02}),{y:.16,z:ZK})
  K.pasang('marmer',kotak(2.8,.18,3.6,{r:.05}),{y:7.27,z:ZK,warna:'#e9dfcd'});K.pasang('kuningan',kotak(2.86,.07,3.66,{r:.02}),{y:7.23,z:ZK})
  for(const x of [-1.08,1.08])for(const z of [ZK+1.66,ZK-1.66])K.pasang('kuningan',kotak(.13,6.9,.13,{r:.03}),{x,y:.34,z})
  K.pasang('besi',kotak(2.02,2.2,.1,{r:.03}),{y:.5,z:ZL+.5,warna:cat.gelap});K.pasang('mainan',bintang(.32,.05,{r:.01}),{x:-.5,y:1.7,z:ZL+.58,warna:cat.krem});K.pasang('tembaga',cincin(.44,.05,{sisi:26,ruas:6}).rotateX(PI/2),{x:-.5,y:1.7,z:ZL+.58})
  for(const x of [-1.2,1.2])for(const y of [.7,6.6])K.pasang('kuningan',kotak(.4,.44,.42,{r:.05}),{x,y,z:ZT[0]})
  K.jadi(kandang,{nama:'kandang lift',diam:false})
  // Cakar tembaga di tiap petak kubus.
  const C=perakit(M,{ao:false});for(let i=0;i<10;i++)for(const s of [-1,1]){const x=(i%2-.5)*.95+s*.45,z=-5.07+floor(i/2)+.5;C.pasang('tembaga',tali([[x,0,z],[x+s*.012,.26,z],[x-s*.05,.48,z]],{r:.03,sisi:5,ruas:6}))}
  C.jadi(bakiLift[0].g,{nama:'cakar',diam:false})
  const gigi=[[.42,1.8,.4,14],[.72,1.28,.24,9]].map(([x,y,r,n])=>{const g=new Group(),S=perakit(M,{ao:false});p.rodaGigi(S,{r,gigi:n,tebal:.12});S.jadi(g,{nama:'gigi',diam:false});g.position.set(x,y,ZL+.64);kandang.add(g);return g})
  const rangka=new Group(),F=perakit(M,{ao:false})
  F.pasang('marmer',tabung(1.42,1.36,.2,{sisi:24}),{warna:'#e9dfcd'})
  for(let i=0;i<8;i++){const a=i*PI/4;F.pasang('tembaga',tali([[1.26*cos(a),.18,1.26*sin(a)],[1.3*cos(a),1.2,1.3*sin(a)],[1.12*cos(a),1.95,1.12*sin(a)],[.56*cos(a),2.5,.56*sin(a)],[.06*cos(a),2.72,.06*sin(a)]],{r:.055,sisi:6,ruas:14}))}
  for(const [y,j] of [[.2,1.28],[1.2,1.3],[1.95,1.12]])F.pasang('kuningan',cincin(j,.06,{sisi:28,ruas:6}),{y});F.pasang('kuningan',bubut([[.2,0],[.12,.14],[.05,.5],[0,.5]],{sisi:10}),{y:2.7});F.pasang('kuningan',bintang(.24,.06,{r:.01}),{y:3.36})
  F.jadi(rangka,{nama:'rangka menara',diam:false})
  const RODA=17.9,roda=new Group(),W=perakit(M,{ao:false});W.pasang('tembaga',cincin(1.2,.1,{sisi:34,ruas:8}).rotateX(PI/2));for(let i=0;i<4;i++){const a=i*PI/4;W.pasang('cat',kotak(.13,2.3,.1,{r:.03}),{x:1.15*sin(a),y:-1.15*cos(a),rz:a,warna:cat.krem})}
  W.pasang('kuningan',tabung(.24,.24,.24,{sisi:16}).rotateX(PI/2),{z:-.12});W.pasang('kuningan',bintang(.42,.06,{r:.01}),{z:.14});W.jadi(roda,{nama:'katrol',diam:false});roda.position.set(-1.25,RODA,ZK);M.adegan.add(roda)
  const beban=new Group(),B=perakit(M,{ao:false});for(let i=0;i<4;i++)B.pasang('batu',kotak(1.1,.42,.8,{r:.06}),{y:i*.44,warna:i%2?'#8f8a84':'#a39c92'});B.pasang('kuningan',tabung(.05,.05,2.0,{sisi:6}));B.jadi(beban,{nama:'pemberat',diam:false});beban.position.set(-2.46,12.6,ZK);M.adegan.add(beban)
  const kabel=[0,1].map(i=>{const m=new Mesh(tabung(.032,.032,1,{sisi:6,r:0}),M.bahan('besi',{warna:'#5b5550'}));m.position.set(i?-2.46:-.04,0,ZK);M.adegan.add(m);return m})
  let tinggi=0,terpasang=false
  function aturLift(y){
    tinggi=y;kandang.position.y=y;bukaAwan(y);beban.position.y=12.6-y*1.6;roda.rotation.z=-y/1.2
    const u=y+(terpasang?7.45:11.05);kabel[0].position.y=u;kabel[0].scale.y=max(.1,RODA-u);kabel[1].position.y=beban.position.y+1.9;kabel[1].scale.y=max(.1,RODA-beban.position.y-1.9)
    gigi[0].rotation.z=y*3;gigi[1].rotation.z=-y*3*14/9+.2
  }
  const gerakLift=(y,detik,ease='halus')=>{const a=tinggi;return M.gerak.dari(detik,k=>aturLift(a+(y-a)*k),{ease,atas:kandang})}
  const rangkaDi=atas=>{terpasang=atas;(atas?M.adegan:kandang).add(rangka);rangka.position.set(0,atas?10.42:7.45,atas?ZM:ZK)}

  // Awan, rumput, dan dua kiriman kecil yang terus turun sesudah liftnya jadi --------------------------------------------
  const gelang=gumpalAwan(M,{jumlah:12,biji:4,letak:(r,i)=>{const a=PI*(.88+1.24*i/11)+r.antara(-.12,.12);return [5.2*cos(a),r.antara(7.6,10.4),3.8*sin(a)+.8,r.antara(1.5,2.6)]},warna:'#fffaf4',teduh:'#93a6dc',pekat:.85})
  gelang.position.set(0,0,ZK-1);tanpaCermin(gelang)
  // Awannya menepi memberi jalan sewaktu rangka menara lewat.
  function bukaAwan(y){const k=min(1,max(0,(y-1.4)/3.2));gelang.scale.set(1+.42*k,1,1+.3*k)}
  M.adegan.add(tanpaCermin(gumpalAwan(M,{jumlah:14,biji:2,letak:r=>[r.antara(-46,46),r.antara(-6,-2.5),r.antara(-46,6),r.antara(3,7)].map((v,i,q)=>i===0&&Math.abs(v)<9?v+Math.sign(v||1)*9:v),warna:'#fffaf4',teduh:'#93a6dc',pekat:.8})))
  for(const [i,s] of [1,-1].entries())M.adegan.add(rumput(M,{jumlah:170,biji:5+i,luas:[s*8.6-5,-14,s*8.6+5,-5.6],tinggi:tanahGudang[i],besar:1.1,boleh:(x,z)=>Math.hypot(x-s*8.6,z+10.4)<4.7&&!(Math.abs(x-s*6.9)<2.9&&z<-6.6&&z>-13.4)}))
  const titipan=[1,-1].map(s=>{const g=M.benda.benda({rupa:'kubus'});g.scale.setScalar(.6);g.visible=false;M.adegan.add(g);return {g,s}})
  let mengalir=false,berkedip=false
  M.ambien(t=>{
    if(berkedip)lampuJauh.pasang(.42+.34*sin(t*2.6))
    if(!mengalir)return
    for(const {g,s} of titipan){
      const f=t*.16%1,q=[[s*5.5,4.55,-7.5],[s*2.8,4.36,-4.4],[s*2.45,4.3,-2.7],[s*1.5,3.95,-1.2],[s*.34,3.1,.1],[s*.3,2.7,.7]],k=f*(q.length-1)*1.12,i=min(q.length-2,floor(k)),u=min(1,k-i)
      g.visible=f<.92;g.position.set(...q[i].map((v,j)=>v+(q[i+1][j]-v)*u));g.rotation.x=i>=2?.5:0
    }
  })
  const lampuDermaga=tiangAtas.map(di=>buatLampu(M,{di,s:.72,pendar:.8}));for(const l of lampuDermaga)tanpaCermin(l.g.children[1])
  const jauhE15=J.di(J.panjang*.158),lampuJauh=buatLampu(M,{di:[jauhE15.x,jauhE15.y+5.4,jauhE15.z+1.4],bentuk:kotak(6.6,.34,.3,{r:.05}),pendar:5,warna:'#ffcf9a',pancar:'#ff8a3c',terang:3})

  // Keadaan --------------------------------------------------------------------------------------------------------------
  // Bagian lift yang kecil baru digambar saat didekati, dan perabot babak tidak ikut di cermin.
  const rinciLift=[...bakiLift.slice(1),...rak,...rolLift].map(b=>b.g);for(const g of [...baki,...rol,...gerobak].map(b=>b.g).concat(rinciLift,kandang,roda,beban,gerbong))tanpaCermin(g)
  const dekatiLift=ya=>{for(const g of rinciLift)g.visible=ya}
  let v=0,tahap='',sisa=null
  const kila=()=>M.tokohKila
  let tokoh=null
  M.simpanBuang(M.tiapTokoh(()=>{
    // Gerbong meluncur dua langkah di depan Kila sepanjang dermaga.
    if(tahap!=='jalan'||!tokoh?.kila.akar.visible)return
    const z=tokoh.kila.akar.position.z,tuju=max(ZL+7.4,min(-23.8,z-1.8)),d=tuju-gerbong.position.z
    if(d<-.004){gerbong.position.z+=max(d,-.16)*.5;M.bangun(.3)}
  }))
  const wadahBaki=(b,k=RUPA.map(n=>SKALA[n]))=>Object.fromEntries(RUANG.map((w,i)=>[w,{slot:b[i].slot,skala:k[i],soket:false}]))
  const putarRol=(P,r,daftar,lama)=>{
    const h=w=>Object.values(lama.b).filter(([x])=>x===w).length,[a,b,c]=RUANG.map(w=>r.banyak(w)-h(w))
    if(c<=-10&&b>0)daftar[1].putar(1);else if(b<=-10&&a>0)daftar[0].putar(1);else if(a<0&&b>=10)daftar[0].putar(-1);else if(b<0&&c>=10)daftar[1].putar(-1)
  }
  return {
    rona:{...ronaKargo,terang:[1.02,1.005,.98]},pasca:{pajanan:1.02,mekar:.1},suasana:'awan',lantai:'batu',tanah:()=>0,
    teduh:{pusat:new Vector3(0,3,-16.5),jari:30},
    titik:{
      gudang:{di:[-1.95,0,5.3],hadap:16,nama:'portal bongkar muat',tera:[1.9,0,5.2,-14],lipat:[1.1,4.5,-.7,-10],lipatJauh:true,
        kamera:{putar:6,angkat:8,dekat:6.5,titik:[[-1.6,7.3,-.7],[3.3,5,-.7]],rebah:{putar:10,angkat:7}}},
      dermaga:{di:[-1.8,0,-22.6],hadap:16,nama:'dermaga rel',lipat:[2.7,2.6,-26.6,-20],lipatJauh:true,kamera:{putar:4,angkat:11}},
      lift:{di:[1.9,0,-31.6],hadap:6,nama:'lift menara',tera:[3.1,0,-31.9,-10],lipat:[4.6,8.1,-40.5,-16],lipatJauh:true,
        kamera:{putar:-6,angkat:12,titik:[[-1.3,7,ZL],[6.4,10.6,-40]],tegak:{putar:-4,angkat:12},rebah:{putar:-2,angkat:10},jelajah:{tegak:{putar:0,angkat:20},rebah:{putar:0,angkat:16}},ikut:{putar:-6,angkat:18,jarak:9}},
        tanda:{titik:[[-6.4,3.4,-6],[6.4,3.4,-6],[0,0,3],[0,19,ZK]],putar:0,angkat:9}}
    },
    jalan:[['gudang','dermaga',[[-2,0,1.6],[-2,0,-5]]],['dermaga','lift',[[-1.8,0,-27.4],[-1.5,0,-30.9],[1.2,0,-31.1]],'E14/gabung']],
    peran:{
      'E14/gabung':{kila:[-1.8,0,3.1,14],tera:[1.75,0,3.2,-14],lipat:[.4,7.3,-7,-6]},
      'E14/gabung:tutup':{kila:[-1.75,0,-22.4,24],tera:[1.6,0,-22.2,-20],lipat:[2.9,2.6,-26.6,-20]},
      'E14/2':{kila:[-1.75,0,-22.4,24],tera:[1.6,0,-22.2,-20],lipat:[2.9,2.6,-26.6,-20]},
      'E14/lift':{kila:[1.7,0,-30.1,2],tera:[3.2,0,-30,-8],lipat:[4.6,8.1,-40.5,-16]},
      'E14/lift:tutup':{kila:[1.7,0,-30.1,2],tera:[3.2,0,-30,-8],lipat:[4.6,8.1,-40.5,-16]}
    },
    siap(o){tokoh=o.tokoh},
    tata({varian,langkah=0}){
      dekatiLift(langkah>1)
      v=varian%3;tahap='';mengalir=berkedip=false
      gerobak.forEach((o,i)=>{o.pelat.ganti(KIRIMAN[v][i]);M.gerak.hentikan(o.g);o.pasang(0,langkah===0?1:0)});muatGerobak(v)
      for(const b of [...baki,...bakiLift])b.atur(0,true);nyalaNol.forEach(l=>l.atur(0,{detik:0}))
      isiGerbong(null);gerbongDi(langkah===0?3.3:.72);aturPalang(langkah===0?1:0)
      sisa?.lepas();sisa=null;kandang.userData.isi?.lepas();kandang.userData.isi=null
      M.gerak.hentikan(kandang);aturLift(0);rangkaDi(false)
      lampuDermaga.forEach(l=>l.atur(0,{detik:0}));lampuJauh.atur(.25,{detik:0})
      for(const {g} of titipan)g.visible=false
    },
    babak:{
      'E14/gabung':()=>({
        kamera:{wadah:RUANG,titik:[[-3.75,0,2.6],[3.75,0,2.6],[-4,6.1,-4.6],[4,6.1,-4.6]],putar:0,angkat:18,tegak:{angkat:20},rebah:{angkat:15}},
        wadah:{...Object.fromEntries(GUDANG.map((w,i)=>[w,{slot:slotGerobak(i),skala:.6,soket:false}])),...wadahBaki(baki)},
        alat:{timur:{di:[2.95,0,2.3],skala:1.5},barat:{di:[-2.95,0,2.3],skala:1.5}},
        pasang(P){
          // Selama masih di gerobak, muatannya digambar sebagai satu tumpukan padat.
          const padat=(i,ya)=>{gerobak[i].isi.g.visible=ya},tampak=(id,ya)=>{const g=P.benda(id);if(g)g.visible=ya};muatGerobak(v)
          RUANG.forEach((w,i)=>P.ikut(w,baki[i].g))
          P.tiap(dt=>{for(const b of baki)b.tik(dt)})
          pantau(P,(r,lama)=>{
            GUDANG.forEach((w,i)=>{
              const pergi=Object.keys(lama.b).filter(id=>lama.b[id][0]===w)
              if(pergi.length&&!r.banyak(w)){
                padat(i,false);for(const id of pergi)tampak(id,true)
                M.bunyi?.('tuang');M.bunyi?.('rantai',{kuat:.6});gerobak[i].miring(1)
                luncurkan(M,P,pergi,(_,a,b)=>[.42,.72].map((f,k)=>new Vector3(a.x+(b.x-a.x)*f,[4.42,4.02][k],[-2.5,-1.35][k])))
              }else if(!pergi.length&&r.banyak(w))gerobak[i].miring(0)
            })
            putarRol(P,r,rol,lama)
          })
          return {tampil(r,{awal,baca,kejadian}){
            ringkas(P);baki.forEach((b,i)=>b.atur(baca.angka[i],awal));GUDANG.forEach((w,i)=>{const ada=r.isi(w);padat(i,ada.length>0);for(const id of ada)tampak(id,false)})
            if(awal){gerobak.forEach((o,i)=>o.pasang(r.banyak(GUDANG[i])?0:1));return}
            if(kejadian.some(e=>e.jenis==='tuang'))M.kam.hentak(.015)
            return kejadian.some(e=>e.jenis==='kemas'||e.jenis==='buka')?.6:.45
          },async beres(){
            M.bunyi?.('rantai');lampuPalang.forEach(l=>l.denyut(1));await gerakPalang(1)
            // Dasar bakinya membuka dan semua muatan turun ke gerbong di bawahnya.
            const semua=RUANG.flatMap(w=>P.r.isi(w)).map(id=>P.benda(id)).filter(Boolean)
            M.bunyi?.('tuang',{kuat:.7});semua.forEach((g,n)=>M.gerak.ke(g,{di:g.position.clone().add(new Vector3(0,-.8,0)),ukuran:.05},.32,{ease:'masuk',tunda:n*.04}).then(()=>{g.visible=false}))
            await M.gerak.jeda(.3+.04*semua.length)
            isiGerbong(JUMLAH[v]);M.bunyi?.('penuh');M.percik(new Vector3(0,1.5,1.6),{jumlah:18,sebar:1.6,naik:1.4});M.gerak.goyang(gerbong,{kuat:.05,detik:.6,kali:3,sumbu:'x'});baki.forEach(b=>b.atur(0))
            // Palangnya sudah terangkat: gerbong penuh meluncur keluar dari bawah portal.
            await M.gerak.jeda(.35);M.bunyi?.('maju',{kuat:.6});await M.gerak.dari(1.1,k=>gerbongDi(.72+2.5*k),{ease:'halus',atas:gerbong})
          }}
        }
      }),
      'E14/lift':()=>({
        kamera:{titik:[[-1.1,0,ZL+3.4],[5.9,0,ZL+3.4],[-1.1,7.2,ZL-2.2],[5.9,7.2,ZL-2.2]],putar:0,angkat:20,longgar:.94,rebah:{putar:-10,angkat:16,longgar:1.02}},
        wadah:{...wadahBaki(bakiLift,SL),rakBatang:{slot:i=>rak[0].slot(urutRak(i)),skala:.8,soket:false},rakSel:{slot:rak[1].slot,skala:1.6,soket:false}},
        pasang(P){
          tahap='lift';gerbongDi(ZL+7.4);isiGerbong(null)
          RUANG.forEach((w,i)=>P.ikut(w,i?bakiLift[i].g:kandang))
          P.tiap(dt=>{for(const b of bakiLift)b.tik(dt)})
          pantau(P,(r,lama)=>putarRol(P,r,rolLift,lama))
          return {tampil(r,{awal,baca,kejadian}){
            ringkas(P);bakiLift.forEach((b,i)=>b.atur(baca.angka[i],awal));nyalaNol.forEach((l,i)=>l.atur(baca.angka[i+1]?0:1,{detik:awal?0:.4}))
            const naik=.16*baca.tinggi
            if(awal){aturLift(naik);return}
            if(Math.abs(naik-tinggi)>.01){
              // Tiap kubus yang terjepit menaikkan lift satu takik.
              M.bunyi?.('mesin',{bahan:'logam',kuat:.6});gerakLift(naik,.6,'lenting');M.percik(new Vector3(0,5,ZL),{jumlah:12,sebar:1.3,naik:1});return .9
            }
            return kejadian.some(e=>e.jenis==='kemas'||e.jenis==='buka')?.6:.4
          },async beres(){M.bunyi?.('mesin',{bahan:'logam'});M.bunyi?.('rantai');M.kam.hentak(.03);gerakLift(PUNCAK,3.6);await M.gerak.jeda(.7)}}
        }
      })
    },
    tuntas(k,{langsung,keadaan}){
      if(k==='E14/gabung'){
        dekatiLift(true)
        muatGerobak(null);gerobak.forEach(o=>o.pasang(1));baki.forEach(b=>b.atur(0,true));aturPalang(1);isiGerbong(JUMLAH[v]);gerbongDi(3.22)
        if(langsung){tahap='jalan';gerbongDi(-23.8)}
        lampuDermaga.forEach((l,i)=>l.atur(1,langsung?{detik:0}:{tunda:.4+i*.1}))
      }
      if(k==='E14/lift'){
        tahap='selesai';gerbongDi(ZL+7.4);isiGerbong(null);bakiLift.forEach((b,i)=>b.atur(i?0:TUJUAN[v]/100,true));nyalaNol.forEach(l=>l.atur(1,{detik:0}))
        kandang.userData.isi?.lepas();const ada=isiAkhir(keadaan,'ratusan'),balik=new Vector3(0,tinggi,0)
        kandang.userData.isi=tumpukan(M,ada.map((rupa,i)=>({rupa,di:bakiLift[0].slot(i),skala:SL[0]})),kandang)
        sisa?.lepas();sisa=tumpukan(M,[['rakBatang',0,.8],['rakSel',1,1.6]].flatMap(([w,k,skala])=>isiAkhir(keadaan,w).map((rupa,i)=>({rupa,di:rak[k].slot(k?i:urutRak(i)),skala}))))
        gerobak.forEach(o=>o.pasang(0));mengalir=true
        if(langsung){aturLift(PUNCAK);rangkaDi(true)}
      }
    },
    adegan:{
      async 'E14/buka:0'(){
        gerbongDi(-9);M.bunyi?.('seret',{bahan:'logam',kuat:.5})
        await M.gerak.dari(1.9,k=>gerbongDi(-9+12.3*k),{ease:'keluar',atas:gerbong});M.gerak.goyang(gerbong,{kuat:.04,detik:.5,kali:2,sumbu:'x'})
      },
      async 'E14/buka:1'({tokoh}){
        tokoh.lipat.jalan([new Vector3(.4,7.3,-7)],{cepat:4.4})
        M.kam.bingkai([[-5.6,1.2,-5],[5.6,1.2,-5],[-5.6,9,-8],[5.6,9,-8],[-2.5,0,5.4],[2.5,0,5.4]],{putar:0,angkat:9,longgar:1.04})
        await M.gerak.jeda(.5);M.bunyi?.('seret',{bahan:'kayu'})
        await Promise.all(gerobak.map((o,i)=>M.gerak.dari(1.4,k=>o.pasang(0,1-k),{ease:'halus',atas:o.g,tunda:i*.22})));M.bunyi?.('dekat')
      },
      async 'E14/buka:2'({cerita}){
        cerita.bingkaiCerita('gudang');M.bunyi?.('rantai',{kuat:.5})
        await M.gerak.dari(1.1,k=>gerbongDi(3.3-2.58*k),{ease:'halus',atas:gerbong});gerakPalang(0,.5)
      },
      async 'E14/gabung:buka:0'({cerita}){cerita.babak?.bingkai();gerobak.forEach((o,i)=>M.gerak.goyang(o.pelat.g,{kuat:.05,detik:.6,kali:2,tunda:i*.3}))},
      async 'E14/gabung:buka:1'(){await M.gerak.jeda(.2);await gerakPalang(.24,.3);M.bunyi?.('tolak',{kuat:.5});await gerakPalang(0,.35)},
      async 'E14/gabung:buka:2'(){for(const r of [rol[1],rol[0]]){r.putar(1);await M.gerak.jeda(.45)}},
      async 'E14/gabung:beres'({tokoh}){
        M.kam.bingkai([[-2.9,0,4.6],[2.9,0,4.6],[-3,5,-3],[3,5,-3]],{putar:-18,angkat:12})
        await M.gerak.jeda(.9)
      },
      async 'E14/gabung:tutup:0'({tokoh}){
        // Dermaga: muatannya meluncur masuk gambar dari bawah portal, lalu berhenti di samping Kila.
        tokoh.kila.taruh([-1.75,0,-22.4],24*rad);tokoh.tera.taruh([1.6,0,-22.2],-20*rad);tokoh.lipat.taruh([2.9,2.6,-26.6],-20*rad)
        M.kam.bingkai([[-2.3,0,-22.4],[2.2,0,-22.4],[-2,3,-24.4],[2,3.4,-24.4]],{putar:2,angkat:15,longgar:1.05},true)
        gerbongDi(-15.6);M.bunyi?.('maju',{kuat:.6})
        await M.gerak.dari(1.7,k=>gerbongDi(-15.6-8.2*k),{ease:'keluar',atas:gerbong});tahap='jalan'
        for(const t of [tokoh.kila,tokoh.tera])t.lihat(new Vector3(0,1.7,-23.8))
      },
      async 'E14/lift:beres'(){
        M.kam.bingkai([[-3.2,0,ZL+3],[4.6,0,ZL+3],[-2.8,19,ZK],[2.6,19,ZK]],{putar:-3,angkat:5,longgar:1.03,rebah:{putar:11}})
        await M.gerak.jeda(2.6)
      },
      async 'E14/lift:tutup:0'({cerita}){cerita.bingkaiCerita('lift');nyalaNol.forEach((l,i)=>M.gerak.jeda(.5+i*.3).then(()=>{l.denyut(2);M.bunyi?.('ketuk',{bahan:'kaca',nada:4+i*3,kuat:.4})}))},
      async 'E14/lift:tutup:1'(){
        // Rangkanya digeser ke puncak menara di atas awan.
        M.kam.bingkai([[-3.4,8.4,ZM],[3.4,8.4,ZM],[-3,15.4,ZM],[3,15.4,ZM]],{putar:-50,angkat:7})
        await M.gerak.jeda(.7);M.adegan.attach(rangka)
        await M.gerak.lompat(rangka,new Vector3(0,10.42,ZM),{tinggi:.7,detik:1.1});M.bunyi?.('letak',{bahan:'logam',nada:-8});M.kam.hentak(.03);M.percik(new Vector3(0,10.8,ZM+1.6),{jumlah:36,sebar:3,naik:2.4})
      },
      async 'E14/tutup:0'({cerita}){
        rangkaDi(true);M.kam.bingkai([[-1.4,0,-30.6],[5,0,-30.6],[-2.6,14.4,ZM],[3,14.4,ZM]],{putar:-5,angkat:5,longgar:1.05,rebah:{putar:11,angkat:5}})
      },
      async 'E14/tutup:1'({cerita}){cerita.bingkaiCerita('lift');M.gerak.jeda(.4).then(()=>M.percik(new Vector3(2.4,1.9,ZL+2.6),{jumlah:14,sebar:2.2,naik:.8}))},
      async 'E14/tutup:2'({tokoh}){
        // Tepi timur anjungan. Stasiun di tepi nebula tampak kecil, lampunya nyaris padam.
        const q=new Vector3(jauhE15.x,jauhE15.y+5,jauhE15.z)
        tokoh.kila.taruh([5.6,0,-31.9],150*rad);tokoh.tera.taruh([6.7,0,-31.5],150*rad)
        berdiri(M,[1.3,3.4,-24],{putar:-31,angkat:5,rebah:{dari:[-1.5,3.6,-20.6],putar:-31}},true)
        tokoh.kila.lihat(q);tokoh.tera.lihat(q);berkedip=true
      }
    },
    sentuhan:[
      ...lampuDermaga.map(l=>({di:l.titik,jari:.5,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:[-1.25,17.9,ZK],jari:1.3,bunyi:['putar',{kuat:.7}],saat(){const a=roda.rotation.z;M.gerak.dari(1.2,k=>{roda.rotation.z=a+.5*sin(k*PI*2)*(1-k)},{ease:'rata',atas:roda})}},
      {di:[4.6,.5,-.4],jari:.8,bunyi:['ketuk',{bahan:'kayu',nada:-4}],saat(){M.percik(new Vector3(4.6,1,-.2),{jenis:'debu',jumlah:6,sebar:.6,naik:.5})}}
    ],
    uji:{aturLift,gerbongDi,isiGerbong,gerobak,baki}
  }
}
