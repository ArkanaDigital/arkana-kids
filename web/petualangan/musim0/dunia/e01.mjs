// Dermaga Kota Balok, jembatan empat ruas, pulau kecil, dan rel menuju peti Tera.
// Balok di dudukan menekan pelat, lalu lengannya mengangkat satu ruas jembatan sampai rata.
import {Group,Mesh,PlaneGeometry,Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,bola,tabung,bubut,lembut,papan,bintang,tali,cincin,pahat,titikBintang} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,kerikil,bunga} from '../../mesin/hias.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import {langitTeluk,kejauhan} from '../dunia.mjs'

const {PI,sin,cos,hypot,atan2,max,min}=Math,rad=PI/180
const Y=1.12,Z=.35,DEPAN=1.44,LEBAR=1.2,LEBAR_REL=1.15
const xJembatan=i=>.62+i*LEBAR,xRel=k=>7.62+k*LEBAR_REL
const warna=['merah','kuning','biru','hijau','ungu']
const PETI=[11.75,1.0,.2],KAIT=[10.55,1.0,1.5],RAK=[-1.75,Y+.06,2.2]

export default function bangun(M,{selesai}){
  langitTeluk(M)
  M.aturAir({y:0,pusat:[3.5,0],petak:46,dangkal:'#5fd6c2',dalam:'#11617c'})
  const sudah=selesai('E01'),R=perakit(M),kota=perakit(M,{ao:false})
  // Tanah --------------------------------------------------------------------------------------------
  const A=pulau(7.6,{biji:3,tinggi:(x,z)=>.95+.3*lembut(-1,-6,z),dalam:4.4,tepi:.14}),B=pulau(1.75,{biji:5,tinggi:()=>.93,dalam:2.4,tepi:.1,cincinan:12,sisi:44,gelombang:.08}),C=pulau(3.5,{biji:8,tinggi:(x,z)=>.95+.2*lembut(-.5,-2.6,z),dalam:3.2,tepi:.16})
  const letak=[[A,-7,-1.2],[B,6,-.15],[C,13.2,-.5]]
  for(const [I,x,z] of letak){R.pasang('rumput',I.atas,{x,z});R.pasang('batuKarang',I.tebing,{x,z})}
  const tanah=(x,z)=>{let y=-9;for(const [I,a,b] of letak)if(hypot(x-a,z-b)<I.batas(atan2(z-b,x-a))*.96)y=max(y,I.tinggi(x-a,z-b));return x>-2.8&&x<0&&z>-.6&&z<1.3?Y:y}

  // Kota ---------------------------------------------------------------------------------------------
  for(let i=0;i<6;i++)R.pasang('ubin',tabung(.62,.62,.09,{sisi:8}),{x:-8.1+i*1.0,z:.55+.3*sin(i*1.1),y:.955,ry:.39+i*.7,bahan:{skala:.7}})
  const rumah=[
    {x:-8.8,z:-3.4,y:1.08,ry:.42,l:3.4,t:2.3,d:2.6,jendela:2},
    {x:-4.7,z:-5.3,y:1.16,ry:-.12,l:2.1,t:1.7,d:1.9,atap:'pelana',dinding:'cat',warna:'#d9774a',warnaAtap:'#3c6f92',jendela:1,cerobong:true},
    {x:-12.4,z:.4,y:.98,ry:1.05,l:2.2,t:1.6,d:1.9,atap:'pelana',dinding:'cat',warna:'#4b93a3',warnaAtap:'#b7603f',jendela:1}
  ]
  for(const r of rumah){p.rumah(R,{...r,nyala:false});p.rumah(p.saring(kota,b=>b==='lampu',{lapis:3,terang:1.9}),r)}
  p.pohon(R,{x:-11.2,z:-2.4,y:1.05,s:1.6,biji:4});p.pohon(R,{x:-6.7,z:-6.1,y:1.1,s:1.7,jenis:'cemara'});p.pohon(R,{x:-2.7,z:-4.6,y:1.02,s:1.15,biji:9});p.pohon(R,{x:-10.3,z:2.6,y:.94,s:1.05,biji:12})
  p.pohon(R,{x:14.9,z:-2,y:1.02,s:1.2,jenis:'kurma',biji:3});p.pohon(R,{x:15.4,z:.9,y:.92,s:.95,biji:15})
  p.gapura(R,{x:13.2,z:-2.7,y:1.02,l:1.4,t:2,ry:-.35})
  p.tong(R,{x:-5.9,z:-1.25,y:.98});p.tong(R,{x:-6.5,z:-1.0,y:.97,s:.85});p.krat(R,{x:-6.6,z:-1.75,y:1,ry:.4});p.tong(R,{x:15.1,z:-.2,y:.95,s:.9})
  // Badai menjatuhkan satu tong dan meninggalkan papan yang hanyut.
  R.di({x:-3.75,z:-1.65,y:1.2,rz:PI/2,ry:.5},r=>p.tong(r,{y:-.38,s:.9}))
  p.batuan(R,{x:-1.3,z:4.1,jumlah:6,besar:.75,biji:2});p.batuan(R,{x:2.4,z:-2.6,jumlah:5,besar:.8,biji:7});p.batuan(R,{x:9.1,z:3,jumlah:6,besar:.7,biji:5});p.batuan(R,{x:16.6,z:1.8,jumlah:5,besar:.8,biji:17})
  p.batuan(R,{x:6.6,z:-1.25,y:.95,jumlah:3,besar:.34,sebar:.4,biji:23})

  // Dermaga dan rak balok ------------------------------------------------------------------------------
  p.dermaga(R,{dari:[-2.8,Z],ke:[0,Z],y:Y,lebar:1.7})
  R.di({x:RAK[0],z:RAK[2],y:0,ry:PI/4},r=>{
    p.dermaga(r,{dari:[-1.75,0],ke:[1.75,0],y:Y,lebar:1.15,biji:5,tiang:3})
  })
  R.pasang('kayuTua',kotak(1.5,.1,.9,{r:.02,serat:'x'}),{x:-2.1,z:1.35,y:Y-.12,ry:PI/4})
  p.pagarTali(R,[[-2.7,Y,-.46],[-1.45,Y,-.46],[-.2,Y,-.46]])
  const lampuKota=[p.tiangLentera(R,{x:-3.15,z:-1.15,y:.98,ry:-.3,nyala:null}),p.tiangLentera(R,{x:-9.6,z:-.7,y:1,ry:-.2,nyala:null}),p.tiangLentera(R,{x:-7.7,z:-1.5,y:1,ry:-.4,nyala:null}),p.tiangLentera(R,{x:14.4,z:-1.35,y:1,ry:PI*.92,nyala:null})]
    .map((di,i)=>buatLampu(M,{di,s:.78,pendar:1,nyala:sudah?1:0,tanah:[di.x,i===3?.96:.98,di.z,1.5]}))

  // Tiang jembatan, dudukan balok, dan lentera di sisi seberangnya ----------------------------------------
  const tiang=(x,z,y=Y+.1)=>R.pasang('kayuTua',tabung(.13,.105,y+1.4,{sisi:9,r:.03}),{x,z,y:-1.4})
  for(let i=0;i<=4;i++)for(const s of [-1,1])tiang(.02+i*LEBAR,Z+s*.78,Y+(i%4?.02:.32))
  for(let k=0;k<=3;k++)for(const s of [-1,1])tiang(xRel(0)-LEBAR_REL/2+k*LEBAR_REL,Z+s*.6,Y-.02)
  R.jadi(M.adegan,{nama:'dermaga'})

  // Ruas yang bisa naik turun -------------------------------------------------------------------------
  const ruasan=[],nyalakanRuas=(o,n,langsung)=>{
    if(o.nyala===n&&!langsung)return
    o.nyala=n
    const a=o.k,b=n?1:0,terap=k=>{o.k=k;const t=1-k;o.g.position.y=Y-o.turun*t;o.g.rotation.z=o.miring*t+o.beban;o.g.rotation.x=o.oleng*t;o.lengan.rotation.x=-.34*k;o.pelat.position.y=o.y0-.055*k}
    if(langsung){M.gerak.hentikan(o);terap(b);o.lampu?.atur(b,{detik:0});return}
    M.gerak.dari(n?.62:.5,terap,{ease:n?'lenting':'halus',atas:o})
    if(n){M.gerak.jeda(.3).then(()=>{M.bunyi?.('jembatan',{kuat:.75});M.kam.hentak(.035);for(const x of [-.5,.5])M.percik(new Vector3(o.x+x,Y,Z+.7),{jenis:'debu',jumlah:4,sebar:.7,naik:.3,umur:.5});M.air.riak(o.x,Z,.9)})
      o.lampu?.atur(1,{tunda:.32});M.gerak.jeda(.34).then(()=>M.bunyi?.('nyala',{kuat:.6}))}
    else o.lampu?.atur(0,{detik:.35})
  }
  function ruas(jenis,i){
    const jembatan=jenis==='jembatan',x=jembatan?xJembatan(i):xRel(i),l=(jembatan?LEBAR:LEBAR_REL)-.05,g=new Group(),r=perakit(M,{ao:false})
    const papanan=jembatan?4:5,lebar=jembatan?1.42:1
    for(let j=0;j<papanan;j++)r.pasang(jembatan?'kayu':'kayuTua',papan(lebar,l/papanan-.03,.09,{biji:i*7+j+(jembatan?0:50)}),{x:(j-(papanan-1)/2)*l/papanan,y:-.09,ry:PI/2})
    for(const s of [-1,1]){
      r.pasang(jembatan?'kayu':'kayuGelap',kotak(l,.12,.1),{z:s*(lebar/2-.07),y:-.2})
      if(jembatan)r.pasang('kuningan',kotak(l*.96,.035,.05,{r:.012}),{z:s*(lebar/2-.02),y:-.015})
      else r.pasang('besi',kotak(l+.01,.075,.06,{r:.014}),{z:s*.3,y:0})
    }
    r.jadi(g,{nama:'ruas',diam:false})
    g.position.set(x,Y,Z)
    // Dudukan: tiang tetap, pelat kuningan yang turun oleh berat balok, dan lengan yang mengangkat ruas.
    const d=new Group(),q=perakit(M,{ao:false}),yd=Y-.1
    q.pasang('kayuTua',tabung(.15,.12,yd+1.36,{sisi:10}),{y:-1.4});q.pasang('kuninganTempa',tabung(.2,.33,.1,{sisi:20}),{y:yd-.06})
    q.pasang('kuningan',cincin(.33,.022,{sisi:26,ruas:6}),{y:yd+.04})
    q.jadi(d,{nama:'dudukan',diam:false})
    d.position.set(x,0,DEPAN)
    const pelat=new Mesh(tabung(.3,.3,.06,{sisi:26,r:.015}),M.bahan('kuningan')),lengan=new Mesh(kotak(.09,.07,.62,{r:.02,serat:'z'}),M.bahan('kuningan'))
    pelat.position.y=yd+.05;lengan.position.set(0,yd-.06,-.38);pelat.receiveShadow=lengan.castShadow=true
    d.add(pelat,lengan)
    // Lentera ruas di sisi belakang.
    const e=new Group(),w=perakit(M,{ao:false}),zb=Z-(jembatan?.98:.86)
    w.pasang('kayuTua',tabung(.075,.06,Y+1.85,{sisi:8}),{y:-1.4})
    const titik=p.lentera(w,{y:Y+.45,s:.82,nyala:null})
    w.jadi(e,{nama:'lentera ruas',diam:false})
    e.position.set(x,0,zb)
    M.adegan.add(g,d,e)
    const lampu=buatLampu(M,{di:[0,titik.y,0],s:.82,pendar:.85,induk:e})
    const jejak=new Mesh(new PlaneGeometry(2.3,2).rotateX(-PI/2),M.pendar({warna:'#ffb65c',kuat:0}));jejak.position.set(x,Y+.03,Z-.2);jejak.userData.tanpaPeta=true;jejak.renderOrder=1;M.adegan.add(jejak)
    const asli=lampu.pasang;lampu.pasang=n=>{asli(n);jejak.material.uniforms.uKuat.value=.34*n;jejak.visible=n>.01};lampu.pasang(0)
    const o={jenis,i,x,g,d,e,pelat,lengan,lampu,jejak,nyala:0,k:0,beban:0,y0:yd+.05,turun:jembatan?.52+.12*(i%2):.4+.08*(i%2),miring:(i%2?-.25:.2),oleng:(i%2?.12:-.17)}
    ruasan.push(o)
    return o
  }
  const jembatan=[0,1,2,3].map(i=>ruas('jembatan',i)),rel=[0,1,2].map(i=>ruas('rel',i))
  const semuaRuas=[...jembatan,...rel]
  // Rel tetap di pulau kecil dan di pulau peti menyambung ruas yang bisa bergerak.
  const T=perakit(M,{ao:false})
  p.rel(T,[[6.1,1.0,Z],[6.98,1.05,Z]],{lebar:.6});p.rel(T,[[10.5,1.05,Z],[11.1,1.0,Z]],{lebar:.6})
  T.jadi(M.adegan,{nama:'rel tetap'})

  // Jumlah dudukan mengikuti susunan angka. Ruas tanpa dudukan adalah bagian lama yang tidak ikut rusak.
  let nJ=3,nR=2
  function susun(v){
    ;[nJ,nR]=[[3,2],[2,3],[4,1]][((v%3)+3)%3]
    jembatan.forEach((o,i)=>{const s=i>=4-nJ;o.pakai=s;o.d.visible=o.e.visible=s;o.lampu.g.visible=s;nyalakanRuas(o,s?0:1,true);if(!s)o.lampu.atur(0,{detik:0})})
    rel.forEach((o,i)=>{const s=i>=3-nR;o.pakai=s;o.d.visible=o.e.visible=s;o.lampu.g.visible=s;nyalakanRuas(o,s?0:1,true);if(!s)o.lampu.atur(0,{detik:0})})
  }
  const soketJ=n=>jembatan.filter(o=>o.i>=4-n),soketR=m=>rel.filter(o=>o.i>=3-m)
  const slotRuas=o=>[o.x,Y+.01,DEPAN,0]

  // Balok yang sudah terpasang tetap di dunia di antara dua percobaan ---------------------------------------
  const pajangan=Object.fromEntries(warna.map((w,i)=>{const g=M.benda.benda({rupa:'balok',nilai:1,warna:w,id:'tetap'+i});g.visible=false;M.adegan.add(g);return ['balok'+(i+1),g]}))
  const tempatBalok={
    jembatan:i=>slotRuas(soketJ(nJ)[i]),rel:i=>slotRuas(soketR(nR)[i]),kait:()=>[...KAIT.slice(0,1),KAIT[1]+.36,KAIT[2],0],
    rak:i=>{const c=cos(PI/4),x=(i-2)*.62;return [RAK[0]+x*c,RAK[1],RAK[2]-x*-c,-45]},
    keranjang:i=>keranjangDi(i)
  }
  const keranjangDi=i=>[5.62+(i%3)*.56,1.08,1.05-(i>2?.56:0),0]
  function tampilBalok(b){
    for(const [id,g] of Object.entries(pajangan)){
      const l=b?.[id]
      g.visible=!!l&&!!tempatBalok[l[0]]
      if(!g.visible)continue
      const q=tempatBalok[l[0]](l[1]);g.position.set(q[0],q[1],q[2]);g.rotation.y=(q[3]||0)*rad
    }
  }
  const bakuB=n=>Object.fromEntries(warna.map((_,i)=>['balok'+(i+1),i<nJ?['jembatan',i]:n==='sambungan'||n==='kait'?['rel',i-nJ]:['rak',i-nJ]]))

  // Peti Tera ------------------------------------------------------------------------------------------
  const peti=new Group(),tutup=new Group(),Q=perakit(M,{ao:false}),V=perakit(M,{ao:false})
  p.krat(Q,{l:1.5,t:1.05,d:1.15,tutup:false})
  Q.pasang('kayuGelap',kotak(1.36,.06,1.0),{y:.02})
  Q.pasang('kain',tali([[-.7,.98,.62],[-.3,.82,.64],[.3,.82,.64],[.7,.98,.62]],{r:.028,sisi:6,ruas:18}),{warna:'#cdb07a'})
  Q.jadi(peti,{nama:'peti',diam:false})
  for(let i=0;i<4;i++)V.pasang('kayu',papan(1.56,.29,.07,{biji:90+i}),{y:-.02,z:.15+i*.3})
  for(const x of [-.55,.55])V.pasang('kuningan',kotak(.1,.05,1.18,{r:.015}),{x,y:.045,z:.59})
  V.pasang('kuninganTempa',bintang(.2,.035,{r:.01,rebah:true}),{y:.055,z:.6})
  V.jadi(tutup,{nama:'tutup peti',diam:false})
  tutup.position.set(0,1.06,-.58)
  peti.add(tutup);peti.position.set(...PETI);peti.rotation.y=-.2
  M.adegan.add(peti)
  // Kait: pelat di depan peti menarik tali yang menahan tutupnya.
  const kait=new Group(),K=perakit(M,{ao:false}),pengait=new Group(),U=perakit(M,{ao:false})
  K.pasang('batu',tabung(.34,.27,.24,{sisi:12}));K.pasang('kuninganTempa',tabung(.16,.31,.14,{sisi:20}),{y:.2});K.pasang('kuningan',cincin(.31,.022,{sisi:26,ruas:6}),{y:.345})
  K.pasang('kain',tali([[.25,.3,-.1],[.7,.5,-.5],[1.0,.95,-.75]],{r:.022,sisi:6,ruas:16,kendur:.12}),{warna:'#cdb07a'})
  K.jadi(kait,{nama:'kait',diam:false});kait.position.set(...KAIT)
  U.pasang('besi',tali([[0,.1,0],[0,-.12,.02],[.02,-.2,.1],[0,-.12,.17]],{r:.035,sisi:8,ruas:18}));U.pasang('kuningan',tabung(.075,.075,.1,{sisi:14}),{x:0,y:.06,z:-.03,rx:PI/2})
  U.jadi(pengait,{nama:'pengait',diam:false});pengait.position.set(0,1.06,.62);peti.add(pengait)
  M.adegan.add(kait)
  const celah=buatPendar(M,{jari:.8,warna:'#7fc6ff',kuat:.0});celah.position.set(0,1.05,.2);peti.add(celah)
  let bukaan=0
  const aturPeti=(n,detik=0)=>{const a=bukaan;bukaan=n;if(!detik){tutup.rotation.x=-1.9*n;pengait.rotation.z=1.5*min(1,n*4);return}
    M.gerak.dari(.3,k=>{pengait.rotation.z=1.5*(a+(1-a)*k)},{ease:'lenting',atas:pengait})
    return M.gerak.dari(detik,k=>{tutup.rotation.x=-1.9*(a+(n-a)*k)},{ease:'pantul',tunda:.25,atas:tutup})}
  const ketukan=async(kuat=1)=>{
    M.bunyi?.('tigaKetuk',{bahan:'kayu',kuat})
    for(let i=0;i<3;i++){M.gerak.goyang(peti,{kuat:.05*kuat,detik:.3,kali:2});M.gerak.dari(.26,(_,k)=>{tutup.rotation.x=-.1*sin(k*PI)*kuat;celah.material.uniforms.uKuat.value=.9*sin(k*PI)},{ease:'rata',atas:tutup});M.percik(new Vector3(PETI[0],PETI[1]+1.05,PETI[2]+.5),{jenis:'debu',jumlah:3,sebar:.5,naik:.6,umur:.5});await M.gerak.jeda(.34)}
    celah.material.uniforms.uKuat.value=0
  }

  // Surat dan peta tujuh cahaya -------------------------------------------------------------------------
  const surat=new Group(),L=perakit(M,{ao:false})
  L.pasang('kertas',papan(1.5,.98,.02,{r:0}),{rx:PI/2,y:0,z:0,warna:'#fff3da',bahan:{pancar:'#ffe0a6',terang:.3}})
  for(const x of [-.77,.77])L.pasang('kayuGelap',tabung(.035,.035,1.12,{sisi:10}),{x,y:-.56})
  const titikPeta=[[-.55,-.22],[-.38,.1],[-.12,.26],[.12,.02],[.3,.27],[.52,.05],[.18,-.3]]
  L.pasang('kain',tali(titikPeta.slice(0,6).map(([x,y])=>[x,y,.03]),{r:.008,sisi:5,ruas:40}),{warna:'#2f6f92'})
  titikPeta.forEach(([x,y],i)=>L.pasang(i<6?'kuningan':'lampu',pahat(titikBintang(i<6?.055:.075,8),.02,{r:.005}),{x,y,z:.035,...(i<6?{}:{bahan:{terang:2.6,pancar:'#9fd8ff',warna:'#dff2ff'}})}))
  L.jadi(surat,{nama:'surat',diam:false});surat.visible=false;M.adegan.add(surat)

  // Cahaya jendela kota -----------------------------------------------------------------------------------
  const jendela=new Group();kota.jadi(jendela,{nama:'jendela kota',bayang:false});M.adegan.add(jendela);jendela.visible=sudah
  kejauhan(M,{selesai})

  // Perahu kecil dan papan hanyut mengikuti ombak -----------------------------------------------------------
  const perahu=new Group(),O=perakit(M,{ao:false})
  O.pasang('cat',pahat([[-.7,.3],[-.5,-.05],[.45,-.05],[.8,.34],[.4,.26],[-.4,.24]],.5,{r:.05}),{warna:'#d9694a'});O.pasang('kayu',tabung(.03,.025,1.1,{sisi:7}),{x:.05,y:.1});O.pasang('kain',pahat([[0,0],[.55,.08],[0,.85]],.012,{r:0}),{x:.08,y:.25,warna:'#f7ead0'})
  O.jadi(perahu,{nama:'perahu',diam:false});perahu.position.set(-1.2,0,-3);perahu.rotation.y=.7;M.adegan.add(perahu)
  const hanyut=[[2.6,2.9,.4],[3.9,3.6,1.3],[8.4,-2.2,2.1]].map(([x,z,a],i)=>{const m=new Mesh(papan(1.1,.26,.08,{biji:60+i}),M.bahan('kayuTua'));m.position.set(x,.02,z);m.rotation.y=a;m.castShadow=m.receiveShadow=true;M.adegan.add(m);return m})
  M.ambien(t=>{
    perahu.position.y=.06+.05*sin(t*1.1);perahu.rotation.z=.05*sin(t*.9);perahu.rotation.x=.06*sin(t*1.3+1)
    hanyut.forEach((m,i)=>{m.position.y=.015+.035*sin(t*1.2+i*2);m.rotation.z=.05*sin(t*.8+i);m.rotation.x=.04*sin(t*1.05+i*1.7)})
  })

  // Hiasan ---------------------------------------------------------------------------------------------
  const boleh=(x,z)=>{
    const y=tanah(x,z)
    if(y<.75||y===Y)return false
    if(z>-.2&&z<1.3&&x>-9&&x<-2.5)return false
    if(hypot(x-6,z)<2)return z<-.7&&x<6.2
    if(x>9.9&&x<12.7&&z>-.8&&z<2.3)return false
    return rumah.every(r=>hypot(x-r.x,z-r.z)>r.l*.66)&&hypot(x-RAK[0],z-RAK[2])>1.5
  }
  M.adegan.add(rumput(M,{jumlah:1700,luas:[-15,-9,17,6],tinggi:tanah,boleh}),kerikil(M,{jumlah:230,luas:[-15,-9,17,6],tinggi:tanah,boleh:(x,z)=>tanah(x,z)>.3&&tanah(x,z)!==Y}),bunga(M,{jumlah:150,luas:[-15,-9,17,6],tinggi:tanah,boleh}))
  susun(0)

  const babakRuas=(P,tampil)=>{tampilBalok(null);return {tampil}}
  const isiSoket=(r,w)=>new Set(r.isi(w).map(id=>r.slot(id)))
  return {
    rona:'senja',pasca:{pajanan:1.12},suasana:'teluk',lantai:'kayu',tanah,
    teduh:{pusat:new Vector3(3,1,-1),jari:17},
    titik:{
      dermaga:{di:[-3.5,1.02,.55],hadap:-18,nama:'dermaga',lantai:'batu',kamera:{putar:-38,angkat:11,dekat:5.6,titik:[[-2.2,1,-.5]],tegak:{putar:-50,angkat:13,dekat:6},rebah:{putar:-30,angkat:10}}},
      panel:{di:[-.62,Y,-.02],hadap:-34,nama:'ujung dermaga',kamera:{putar:-46,angkat:15,tegak:{putar:-58,angkat:17}},tera:[-1.4,Y,.1]},
      seberang:{di:[5.35,.98,-.35],hadap:-24,nama:'pulau kecil',lantai:'batu',kamera:{putar:-34,angkat:15,tegak:{putar:-52,angkat:18}}},
      peti:{di:[10.9,.98,.55],hadap:-20,nama:'peti kayu',lantai:'batu',tera:[12.95,.96,1.7,8],kamera:{putar:27,angkat:12,dekat:6.6,titik:[[11.6,2.3,1.2]],tegak:{putar:32,angkat:13},rebah:{putar:24,angkat:11}},ikut:{putar:-20}}
    },
    jalan:[
      ['dermaga','panel',[[-2.7,Y,Z]]],
      {dari:'panel',ke:'seberang',lewat:[[.1,Y,Z],[4.75,Y,Z]],pintu:'E01/jembatan'},
      {dari:'seberang',ke:'peti',lewat:[[6.2,1.0,Z],[6.95,Y,Z],[10.5,Y,Z]],pintu:'E01/sambungan'}
    ],
    tata({varian}){susun(varian);aturPeti(0);tampilBalok(null)},
    peran:{
      'E01/sambungan':{kila:[6.75,.98,-.95,-30]},
      'E01/kait':{tera:false,kila:[12.15,.97,1.75,58]},
      'E01/kait:tutup':{kila:[11.75,.97,2.05,46],tera:[12.95,.96,1.7,8]},
      'E01/7':{kila:[11.75,.97,2.05,46],tera:[12.95,.96,1.7,8]},
      'E01/tutup':{kila:[11.75,.97,2.05,46],tera:[12.95,.96,1.7,8]}
    },
    babak:{
      'E01/jembatan':({def})=>({
        kamera:{putar:-22,angkat:30,tegak:{putar:-62,angkat:37},rebah:{putar:-26,angkat:27}},
        wadah:{
          rak:{di:RAK,ry:-45,kolom:5,jarak:[.62,.6],alas:'nampan'},
          jembatan:{slot:soketJ(def.wadah.jembatan.muat).map(slotRuas),soket:true},
          ujung:{slot:[[xJembatan(3)+.38,Y+.03,Z-.32,0],[xJembatan(3)+.38,Y+.03,Z+.3,0]]}
        },
        pasang(P){
          const o=jembatan[3],nampan=P.rakit(r=>{r.pasang('kuninganTempa',kotak(.62,.04,1.3,{r:.02}));for(const s of [-1,1])r.pasang('kuningan',kotak(.62,.08,.05,{r:.02}),{z:s*.64})})
          o.g.add(nampan);nampan.position.set(.38,-.005,0)
          P.tiap(()=>{})
          return babakRuas(P,(r,{awal})=>{
            const j=isiSoket(r,'jembatan'),berat=r.banyak('ujung')
            soketJ(nJ).forEach((q,i)=>nyalakanRuas(q,j.has(i)?1:0,awal))
            const a=o.beban,b=-.15*berat,dy=(b*.38)-(o.nyala?0:o.turun-.05)
            if(awal){o.beban=b;o.g.rotation.z+=b-a}
            else if(a!==b)M.gerak.dari(.5,k=>{const n=a+(b-a)*k;o.g.rotation.z+=n-o.beban;o.beban=n},{ease:'pantul',atas:nampan}).then(()=>{if(b<a){M.air.riak(o.x+.6,Z,1.4);M.bunyi?.('cipratan',{kuat:.5})}})
            P.turun('ujung',dy,awal?0:.5)
          })
        }
      }),
      'E01/sambungan':({def})=>({
        kamera:{putar:-24,angkat:29,wadah:['keranjang','rel'],titik:[[11.2,2,.2]],tegak:{putar:-60,angkat:35},rebah:{putar:-26,angkat:26}},
        wadah:{
          jembatan:{slot:soketJ(def.wadah.jembatan.muat).map(slotRuas)},
          rel:{slot:soketR(def.wadah.rel.muat).map(slotRuas)},
          keranjang:{di:[6.18,1.06,1.02],kolom:3,jarak:[.56,.56],warna:'#c99a5c'}
        },
        pasang:P=>babakRuas(P,(r,{awal})=>{
          const j=isiSoket(r,'jembatan'),k=isiSoket(r,'rel')
          soketJ(nJ).forEach((q,i)=>nyalakanRuas(q,j.has(i)?1:0,awal))
          soketR(nR).forEach((q,i)=>nyalakanRuas(q,k.has(i)?1:0,awal))
        })
      }),
      'E01/kait':({def})=>({
        kamera:{putar:26,angkat:26,wadah:['rel','kait'],titik:[[12.3,2.1,.2],[6.2,1.2,.4],[12.5,.95,1.9]],tegak:{putar:64,angkat:33},rebah:{putar:34,angkat:24}},
        wadah:{
          jembatan:{slot:soketJ(def.wadah.jembatan.muat).map(slotRuas)},
          rel:{slot:soketR(def.wadah.rel.muat).map(slotRuas)},
          kait:{slot:[[KAIT[0],KAIT[1]+.36,KAIT[2],0]]}
        },
        pasang:P=>babakRuas(P,(r,{awal,kejadian})=>{
          // Jembatan sudah dikunci: meminjam satu balok hanya memadamkan lampunya.
          const j=isiSoket(r,'jembatan'),k=isiSoket(r,'rel')
          for(const [w,isi] of [[soketJ(nJ),j],[soketR(nR),k]])w.forEach((q,i)=>{const ya=isi.has(i)?1:0;if(awal){nyalakanRuas(q,1,true);q.lampu.atur(ya,{detik:0})}else q.lampu.atur(ya,{detik:.4})})
          if(r.banyak('kait')&&!awal){M.bunyi?.('buka',{bahan:'logam'});aturPeti(.12,.5)}
          else if(!awal&&kejadian.length)aturPeti(0,.4)
        })
      })
    },
    tuntas(k,{langsung,keadaan}){
      const n=k.split('/')[1],b=keadaan?.b||bakuB(n)
      if(n==='jembatan'||n==='sambungan'||n==='kait')soketJ(nJ).forEach(o=>nyalakanRuas(o,1,langsung))
      if(n!=='jembatan')soketR(nR).forEach(o=>nyalakanRuas(o,1,langsung))
      const pakai=n==='kait'&&!keadaan?.b?{...b,balok1:['kait',0]}:b
      tampilBalok(pakai)
      if(n==='kait'){const id=Object.keys(pakai).find(i=>pakai[i][0]==='kait'),asal=['balok1','balok2','balok3','balok4','balok5'].filter(i=>pakai[i]?.[0]==='jembatan').map(i=>pakai[i][1]),asalR=Object.values(pakai).filter(q=>q[0]==='rel').map(q=>q[1])
        soketJ(nJ).forEach((o,i)=>o.lampu.atur(asal.includes(i)?1:0,{detik:0}));soketR(nR).forEach((o,i)=>o.lampu.atur(asalR.includes(i)?1:0,{detik:0}))
        if(langsung&&id)aturPeti(1)}
    },
    adegan:{
      async 'E01/buka:1'({tokoh}){
        // Kamera menengok ke peti di seberang, lalu kembali. Bunyinya tidak pernah mendadak.
        M.kam.bingkai([[10.4,.9,1.4],[12.8,2.4,-.4],[4.5,.6,.3]],{putar:-56,angkat:9,longgar:1.1})
        tokoh.kila.lihat(new Vector3(8,1,.2))
        await M.gerak.jeda(1.0)
        await ketukan(1)
      },
      async 'E01/buka:2'({tokoh,cerita}){
        cerita.bingkaiCerita()
        await M.gerak.jeda(.35)
        M.bunyi?.('tigaKedip')
        await tokoh.kila.kedipkan(3)
      },
      async 'E01/sambungan:tutup:0'(){
        // Kamera mundur supaya lima lampu terlihat berderet, lalu lampunya berdenyut satu per satu.
        const s=semuaRuas.filter(o=>o.pakai)
        M.kam.bingkai([...s.map(o=>new Vector3(o.x,Y+1.4,Z-1)),...s.map(o=>new Vector3(o.x,Y,DEPAN))],{putar:-20,angkat:24,longgar:1.14,tegak:{putar:-62,angkat:33},rebah:{putar:-18,angkat:22}})
        await M.gerak.jeda(.9)
        for(const [i,o] of s.entries()){M.bunyi?.('ketuk',{bahan:'kaca',nada:i*2,kuat:.7});M.percik(o.lampu.titik,{jumlah:7,sebar:.8,naik:1.1});await o.lampu.denyut(1)}
      },
      async 'E01/kait:buka:0'(){await M.gerak.jeda(.2);await ketukan(1.1)},
      async 'E01/kait:beres'({tokoh,cerita}){
        const {tera}=tokoh
        cerita.bingkaiCerita('peti')
        cerita.hadir.add('tera')
        aturPeti(1,.9)
        M.bunyi?.('buka',{bahan:'kayu'})
        tera.taruh([PETI[0]+.05,PETI[1]+.05,PETI[2]],.2);tera.akar.visible=true;tera.aturRasa('senang')
        await M.gerak.jeda(.75)
        M.bunyi?.('loncat')
        M.percik(new Vector3(PETI[0],PETI[1]+1.2,PETI[2]),{jumlah:18,sebar:1.4,naik:2.2})
        await M.gerak.lompat(tera.akar,[12.95,.96,1.7],{tinggi:1.25,detik:.85})
        M.kam.hentak(.03)
        tera.lengan(2.2,.3)
      },
      async 'E01/tutup:0'({tokoh}){
        surat.visible=true
        const q=tokoh.tera.akar.position.clone().lerp(tokoh.kila.akar.position,.45)
        surat.position.set(q.x,q.y+.9,q.z-.35);surat.rotation.y=atan2(M.kamera.position.x-q.x,M.kamera.position.z-q.z)
        surat.scale.setScalar(.01)
        M.bunyi?.('surat')
        await M.gerak.ke(surat,{di:surat.position.clone().add(new Vector3(0,1.02,0)),ukuran:.92},.7,{ease:'lenting'})
      },
      async 'E01/tutup:2'({tokoh}){
        // Cahaya kecil itu cukup untuk membangunkan lampu kota satu per satu.
        const {kila}=tokoh
        M.bunyi?.('tigaKedip')
        kila.aturCahaya(1.5)
        for(const [i,l] of lampuKota.entries())l.atur(1,{tunda:.5+i*.35})
        jendela.visible=true
        await kila.kedipkan(3)
        kila.aturCahaya(1)
      },
      async 'E01/tutup:3'(){await M.gerak.ke(surat,{ukuran:.01},.3,{ease:'masuk'});surat.visible=false}
    },
    sentuhan:[
      ...lampuKota.map((l,i)=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:[-5.9,1.4,-1.25],jari:.45,bunyi:['ketuk',{bahan:'kayu',nada:-5}],saat(){M.percik(new Vector3(-5.9,1.8,-1.25),{jenis:'debu',jumlah:5,sebar:.5,naik:.5})}},
      {di:[-1.2,.4,-3],jari:.8,bunyi:['ketuk',{bahan:'kayu',nada:3}],saat(){M.gerak.goyang(perahu,{kuat:.25,detik:1,kali:3,sumbu:'x'});M.air.riak(-1.2,-3,1.6)}}
    ],
    uji:{jembatan,rel,nyalakanRuas,susun,peti}
  }
}
