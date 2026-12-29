// E16 · Tiga atap gerbong raksasa di tengah hari. Matahari hampir tegak, jadi bayangan rangka jatuh dekat di bawah derek.
import {Euler,Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bola,bubut,cincin,bintang,tali,pahat} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {gumpalAwan} from '../../mesin/cuaca.mjs'
import {rad,cat,magnet,tanpaCermin,ronaKargo,langitKargo,kejauhan,relMagnet,mesa,gelar,ringkas} from '../dunia.mjs'

const {PI,sin,cos,min,max,floor,hypot,sqrt}=Math
const XD=14.5,XG=29,MIR=20,SM=sin(MIR*rad),CM=cos(MIR*rad),U=.5,ATAS=2.1
const DAFTAR=[
  {baris:4,kolom:6,lubang:[[3,8],[5,5],[6,4]],deret:6,isi:4,bagian:8},
  {baris:5,kolom:3,lubang:[[3,5],[4,4],[6,3]],deret:5,isi:3,bagian:5},
  {baris:3,kolom:6,lubang:[[6,3],[4,4],[2,9]],deret:6,isi:3,bagian:6}
]
const KABEL=['#e0653f','#f0b640','#2f9a94']
/** Tempat di papan miring: x, jarak dari bibir depan, tinggi di atas papan. */
const diPapan=(x0,z0)=>(x,d,h=.03)=>[x0+x,.24+d*SM+h*CM,z0-d*CM+h*SM,0,MIR]

export default function bangun(M,{selesai}){
  langitKargo(M,{zenit:'#0e4cb4',tengah:'#4c9fe8',ufuk:'#d6eef4',bawah:'#cfe3dc',lebarUfuk:.13,bintang:.5,nebula:['#ff9d8c','#ffd2c2'],awan:.4,biji:21,
    matahari:{putar:148,angkat:73,warna:'#fff9ec',kuat:4.9},cahayaLangit:1.42,pantulTanah:'#b9d2ac',
    planet:[{putar:-20,angkat:27,jari:12,jenis:'es',warna:['#dfeefc','#9fc0e6','#ffffff'],redup:.55}],
    kabut:{jauh:.0024,rendah:.0002,surut:.1,mulai:46,warna:'#d3e8ec',cahaya:'#ffffff'}})
  M.aturAir({jenis:'lantai',y:.015,pusat:[0,0],petak:20,luas:11,kilap:.3})
  kejauhan(M,{selesai,tanpa:'E16',rel:{x0:-44,x1:74,z:-60,y:-2,R:42},tiang:{dasar:-18,jarak:18},lembah:{y:-21,pusat:[14,-50]},perhentianDi:[.02,.09,.16,0,.24,.9]})
  M.adegan.add(tanpaCermin(gumpalAwan(M,{jumlah:13,biji:6,letak:r=>[r.antara(-34,64),r.antara(-10,-6),r.antara(-40,-17),r.antara(3,6)],warna:'#ffffff',teduh:'#a9c2e8',pekat:.82})))

  // Kereta ---------------------------------------------------------------------------------------------------------
  const R=perakit(M),utuh=[[-6.4,0],[6.4,0],[7.2,-.5],[7.6,-1.5],[7.6,-5],[-7.6,-5],[-7.6,-1.5],[-7.2,-.5]]
  const badan=(x,warna,terbuka)=>{
    R.pasang('cat',pahat(terbuka?[[-7.5,-1.3],[7.5,-1.3],[7.6,-1.5],[7.6,-5],[-7.6,-5],[-7.6,-1.5]]:utuh,11.4,{r:0}).rotateY(PI/2),{x,warna,bahan:{lapuk:[.06,.16,.4,.8]}})
    R.pasang('marmer',kotak(11.4,.3,.12,{r:.02}),{x,y:-2.1,z:7.62,warna:cat.krem});R.pasang('besi',kotak(10.6,.7,9,{r:.05}),{x,y:-5.7,warna:cat.gelap})
    for(let i=-2;i<3;i++){R.pasang('kuningan',cincin(.56,.08,{sisi:26,ruas:6}).rotateX(PI/2),{x:x+i*2.1,y:-3.4,z:7.62});R.pasang('lampu',tabung(.52,.52,.03,{sisi:22}).rotateX(PI/2),{x:x+i*2.1,y:-3.4,z:7.6,warna:'#ffe6b4',bahan:{terang:1.1,tanpaBayang:true}})}
    // Pagar kuningan di sisi belakang atap.
    for(let i=0;i<6;i++)R.pasang('kuningan',tabung(.04,.04,.9,{sisi:6,r:0}),{x:x-5.3+i*2.12,z:-6.15});for(const y of [.45,.88])R.pasang('kuningan',kotak(11,.05,.05,{r:0}),{x,y,z:-6.15})
  }
  const lantai=(x0,x1,z0,z1)=>{
    R.pasang('marmer',kotak(x1-x0,.3,z1-z0,{r:.03}),{x:(x0+x1)/2,y:-.29,z:(z0+z1)/2,warna:'#dde4e1'})
    for(let x=x0+1.1;x<x1;x+=2.2)R.pasang('kuningan',kotak(.08,.02,z1-z0-.1,{r:0}),{x,y:.008,z:(z0+z1)/2})
  }
  badan(-XD,cat.biru);badan(0,cat.teal);badan(XD,cat.karat,true);badan(XG,cat.biru);badan(XG+XD,cat.teal)
  lantai(-5.6,5.6,-6.3,6.3);lantai(XG-5.6,XG+5.6,-6.3,6.3)
  lantai(XD-5.6,XD-3.2,-6.3,6.3);lantai(XD+3.2,XD+5.6,-6.3,6.3);lantai(XD-3.2,XD+3.2,3.3,6.3);R.pasang('besi',kotak(6.4,.1,9.6,{r:0}),{x:XD,y:-1.3,z:-1.4,warna:'#2b3138'})
  for(const x of [XD/2,XD*1.5]){
    R.pasang('karet',kotak(3.4,3.4,10,{r:.1}),{x,y:-4,warna:'#3a3f47'});for(let i=0;i<4;i++)R.pasang('besi',kotak(.14,.18,10.4,{r:0}),{x:x-1.2+i*.8,y:-.7})
    R.pasang('kayu',kotak(3.6,.12,2.6,{r:.03}),{x,y:-.12,z:5,warna:'#b98a56'});for(const s of [-1,1])R.pasang('kuningan',kotak(3.6,.1,.08,{r:.02}),{x,z:5+s*1.3})
  }
  relMagnet(R,[[-70,-6.1,0],[20,-6.1,0],[100,-6.1,0]],{sadel:0,kecil:3.4});for(let x=-52;x<90;x+=18)R.pasang('marmer',bubut([[2,0],[1.4,8],[1.7,13]],{sisi:8}),{x,y:-21,warna:'#cbbfaa'})

  // Papan rel panel. Semua papan sama miringnya supaya barisnya mudah dibandingkan.
  const papan=(r0,x,z,l,d,warna)=>r0.di({x,y:.24,z,rx:MIR*rad},r=>{
    r.pasang('cat',kotak(l,.1,d,{r:.02}),{y:-.1,z:-d/2,warna,bahan:{lapuk:[.06,.2,.4,.7]}})
    for(const s of [-1,1])r.pasang('kuningan',kotak(.1,.2,d+.1,{r:.03,serat:'z'}),{x:s*l/2,y:-.12,z:-d/2});for(const q of [0,-d])r.pasang('kuningan',kotak(l+.1,.2,.1,{r:.03}),{y:-.12,z:q})
  })
  const relPapan=(r0,x,z,j,n,jepit)=>r0.di({x,y:.24,z,rx:MIR*rad},r=>{
    for(const s of [-1,1])r.pasang('besi',kotak(n,.05,.07,{r:0}),{y:-.01,z:-(j+.5)+s*.3})
    for(let i=0;i<jepit;i++)for(const s of [-1,1])r.pasang('tembaga',kotak(.24,.17,.07,{r:.02}),{x:i-(n-1)/2,z:-(j+.5)+s*.475})
  })
  const ZR=-.5,ZT=4.25
  papan(R,0,ZT,8.2,4.1,'#8f6a45')
  const atap=DAFTAR.map(({baris:b,kolom:k})=>{const g=new Group(),r=perakit(M);papan(r,0,ZR,k+2.2,b+.1,'#33525e');for(let j=0;j<b;j++)relPapan(r,0,ZR,j,k+2,k);r.jadi(g,{nama:'rel atap'});M.adegan.add(tanpaCermin(g));return g})
  const garis=Array.from({length:5},(_,j)=>{const [x,y,z]=diPapan(0,ZR)(0,j+.02,.05),l=buatLampu(M,{di:[x,y,z],bentuk:kotak(1,.08,.08,{r:.02}),pendar:0,warna:'#d6fff5',padam:'#59646b',pancar:'#35d6b4',terang:4.4});l.g.rotation.x=MIR*rad;tanpaCermin(l.g);return l})

  // Dek berlubang dan dereknya -----------------------------------------------------------------------------------------
  const dek=DAFTAR.map(({baris:B,kolom:K,lubang})=>{
    const g=new Group(),r=perakit(M),z=[]
    let a=2.9
    const lb=lubang.map(([b,k])=>{
      const c=a-b*U/2,x=k*U/2+.03,h=b*U/2+.03;a-=b*U+.55;z.push(c)
      for(let i=0;i<=k;i++)for(const s of [-1,1])r.pasang('kuningan',kotak(.04,.05,.14,{r:0}),{x:XD+(i-k/2)*U,z:c+s*(h+.1)})
      for(let i=0;i<=b;i++)for(const s of [-1,1])r.pasang('kuningan',kotak(.14,.05,.04,{r:0}),{x:XD+s*(x+.1),z:c+(i-b/2)*U})
      return [[-x,-c-h],[x,-c-h],[x,-c+h],[-x,-c+h]]
    })
    r.pasang('cat',pahat([[-3.2,-3.3],[3.2,-3.3],[3.2,6.3],[-3.2,6.3]],.2,{lubang:lb,r:0}).rotateX(-PI/2),{x:XD,y:-.1,warna:'#c9d3cf',bahan:{lapuk:[.05,.14,.4,.8]}})
    r.jadi(g,{nama:'dek berlubang'});M.adegan.add(g)
    const f=new Group(),q=perakit(M,{ao:false}),l=K*U,d=B*U
    for(let i=0;i<B*K;i++){const x=(i%K-(K-1)/2)*U,zz=(floor(i/K)-(B-1)/2)*U;q.pasang('cat',kotak(.43,.06,.43,{r:.01}),{x,y:.03,z:zz,warna:'#1f4c94',bahan:{lapuk:[.02,.05,.1,.3]}});q.pasang('cat',kotak(.43,.01,.02,{r:0}),{x,y:.09,z:zz,warna:'#9fc4ee',bahan:{lapuk:[.02,.05,.1,.3]}})}
    for(const s of [-1,1]){q.pasang('kuningan',kotak(l,.12,.05,{r:0}),{z:s*(d/2-.015)});q.pasang('kuningan',kotak(.05,.12,d,{r:0}),{x:s*(l/2-.015)});for(const e of [-1,1])q.pasang('tembaga',tabung(.05,.05,.16,{sisi:8}),{x:s*(l/2-.1),y:.08,z:e*(d/2-.1)})}
    q.pasang('mainan',bintang(.17,.04,{r:.005,rebah:true}),{x:-(K-1)/2*U,y:.1,z:-(B-1)/2*U,warna:'#ff7a4d'})
    q.jadi(f,{nama:'rangka panel',diam:false})
    return {g,z,f}
  })
  for(const s of [-1,1]){R.pasang('besi',kotak(.34,.1,10,{r:.02}),{x:XD+s*3.65,z:-1.2,warna:cat.gelap});R.pasang('kuningan',kotak(.1,.06,10,{r:0}),{x:XD+s*3.65,y:.1,z:-1.2})}
  const derek=new Group(),D=perakit(M,{ao:false})
  for(const s of [-1,1]){D.pasang('besi',kotak(.42,.3,1.5,{r:.05}),{x:s*3.65,y:.16,warna:cat.gelap});for(const e of [-1,1])D.pasang('cat',tali([[s*3.65,.4,e*.6],[s*3.65,3.5,e*.12]],{r:.1,sisi:6,ruas:1}),{warna:cat.karat});D.pasang('besi',kotak(.09,.09,.8,{r:0}),{x:s*3.65,y:1.6})}
  for(let i=0;i<8;i++)D.pasang('cat',kotak(.98,.36,.36,{r:.02}),{x:-3.43+i*.98,y:3.44,warna:i%2?cat.krem:cat.karat})
  D.pasang('kuningan',kotak(.9,.4,.6,{r:.05}),{y:3.2});D.pasang('tembaga',tabung(.24,.24,.7,{sisi:16}).rotateX(PI/2),{y:3.36,z:-.35})
  D.jadi(derek,{nama:'derek',diam:false});derek.position.x=XD;M.adegan.add(derek)
  const gantung=new Group();derek.add(gantung);for(const d of dek)gantung.add(d.f)
  const tambang=[-1,1].map(s=>{const m=new Mesh(tabung(.03,.03,1,{sisi:6,r:0}),M.bahan('besi',{warna:'#4b4744'}));m.position.set(s*.3,0,0);derek.add(m);return m})
  let D0={z:0,r:0,y:ATAS,m:0}
  const pasangDerek=q=>{D0=q;derek.position.z=q.z;gantung.position.y=q.y;gantung.rotation.set(0,-q.r*rad,0);gantung.rotation.z=q.m;for(const t of tambang){t.position.y=q.y+.1;t.scale.y=max(.1,3.1-q.y)}}
  const gerakDerek=(q,detik,ease='halus')=>{const a={...D0};return M.gerak.dari(detik,k=>pasangDerek({z:a.z+(q.z-a.z)*k,r:a.r+(q.r-a.r)*k,y:a.y+(q.y-a.y)*k,m:a.m+(q.m-a.m)*k}),{ease,atas:derek})}

  // Gerbong kedua: enam rel, tiga di antaranya berkabel ---------------------------------------------------------------------
  const ZG=2.7
  papan(R,XG,ZG,8.2,5.1,'#33525e');for(let j=0;j<5;j++)relPapan(R,XG,ZG,j,8,8)
  const relEnam=new Group();{const r=perakit(M);r.di({x:XG,y:.24+5.15*SM,z:ZG-5.15*CM,rx:MIR*rad},q=>{q.pasang('cat',kotak(8.2,.1,1,{r:.02}),{y:-.1,z:-.5,warna:'#33525e'});q.pasang('kuningan',kotak(8.3,.2,.1,{r:.03}),{y:-.12,z:-1})});relPapan(r,XG,ZG,5,8,8);r.jadi(relEnam,{nama:'rel keenam'});M.adegan.add(relEnam)}
  const TL=[-2.6,0,2.6].map(x=>[XG+x,3.7,-4.9])
  R.pasang('cat',kotak(7.6,.2,.24,{r:.04}),{x:XG,y:4.3,z:-5,warna:cat.krem});for(const s of [-1,1])R.pasang('cat',kotak(.24,4.4,.24,{r:.04}),{x:XG+s*3.7,z:-5,warna:cat.krem})
  KABEL.forEach((warna,j)=>{
    const a=diPapan(XG,ZG)(-4.05,j+.5,.1),t=TL[j]
    R.pasang('karet',tali([[a[0]+.1,a[1],a[2]],[XG-4.5,a[1]-.15,a[2]-.1],[XG-4.75-.12*j,.12,-1.6],[XG-4.6-.12*j,.14,-5.3],[XG-3.9,4.45+.09*j,-5.12],[t[0],4.45+.09*j,-5.05],[t[0],4.2,-4.95]],{r:.06,sisi:6,ruas:46}),{warna})
    R.pasang('mainan',cincin(.4,.07,{sisi:22,ruas:7}),{x:t[0],y:t[1]+.52,z:t[2],warna})
  })
  const terang=TL.map((di,j)=>buatLampu(M,{di,s:1.5,pendar:.95,warna:'#fff1c4',pancar:'#ffc452',terang:4}))
  const tepi=[0,XD,XG].map(x=>buatLampu(M,{di:[x,-1.12,7.64],bentuk:kotak(10.8,.14,.06,{r:.02}),pendar:0,warna:cat.magnet,pancar:magnet.pancar,terang:4}))

  // Bukit di samping rel tetangga. Rumputnya tumbuh berumpun.
  const bukit=mesa(R,{x:XG+2,y:-.9,z:-16.4,jari:8.4,biji:5,dalam:22,rumput:'#8fbb52',gelombang:.5,tinggi:(x,z)=>2.8*Math.exp(-((x-XG-3)**2+(z+17)**2)/26)})
  relMagnet(R,[[XG-26,-1.4,-9.4],[XG,-1.4,-9.4],[XG+26,-1.4,-9.4]],{sadel:2.4});for(let i=-1;i<3;i++)R.pasang('marmer',bubut([[.9,0],[.6,8],[.8,19]],{sisi:8}),{x:XG-10+i*13,y:-21,z:-9.4,warna:'#cbbfaa'})
  for(const [x,z,s,b] of [[XG-3.6,-18.4,1.5,3],[XG+7.6,-19,1.8,6],[XG+5.6,-20.6,1.3,9]])p.pohon(R,{x,y:bukit(x,z),z,s,biji:b})
  const rumpun=Array.from({length:30},(_,i)=>[XG+2+7.4*cos(i*2.4)*sqrt(i/30),-16+7.2*sin(i*2.4)*sqrt(i/30)])
  M.adegan.add(rumput(M,{jumlah:900,biji:8,luas:[XG-6,-23,XG+10,-8.6],tinggi:bukit,besar:1.7,boleh:(x,z)=>hypot(x-XG-2,z+16.4)<7.7&&rumpun.some(([a,b])=>hypot(x-a,z-b)<.6)}))
  R.jadi(M.adegan,{nama:'atap kereta'})

  // Keadaan ----------------------------------------------------------------------------------------------------------------
  let v=0,t=0,sisa=[]
  const bersih=()=>{for(const q of sisa)q.lepas();sisa=[]},panel={rupa:'panel'}
  const slotAtap=j=>i=>diPapan(0,ZR)(i-(DAFTAR[v].kolom+1)/2,j+.5),slotTumpuk=i=>diPapan(0,ZT)(i%8-3.5,4.05-floor(i/8)-.5),slotGerbong=j=>i=>i<8?diPapan(XG,ZG)(i-3.5,j+.5):diPapan(XG,ZG)(11.5-i,j+.5,.17)
  const acuan=i=>({z:dek[v].z[i],r:0,y:ATAS,m:0})
  return {
    rona:{...ronaKargo,terang:[1.02,1.01,.99],kontras:1.08},pasca:{pajanan:1,mekar:.1},suasana:'awan',lantai:'logam',tanah:()=>0,
    teduh:{pusat:new Vector3(XD,0,0),jari:22},
    titik:{
      atap:{di:[-1.2,0,5.3],hadap:8,nama:'atap kereta',tera:[1,0,5.4,-10],lipat:[2.6,3.9,-7.2,-16],lipatJauh:true,kamera:{putar:-10,angkat:12,dekat:6.5,titik:[[-3,2.2,-3],[3.6,6.4,-7]],rebah:{putar:-4,angkat:11}}},
      derek:{di:[XD-1.3,0,5.75],hadap:8,nama:'derek atap',tera:[XD+1.6,0,5.75,-10],lipat:[XD+1.8,4.4,-8,-16],lipatJauh:true,
        kamera:{putar:-14,angkat:14,dekat:7,titik:[[XD-3.6,3.6,-1],[XD+3.8,6.4,-7]],rebah:{putar:-4,angkat:12},jelajah:{tegak:{putar:-56,angkat:19},rebah:{putar:-34,angkat:17}},ikut:{putar:-26,angkat:20,jarak:9.5}}},
      gerbong:{di:[XG-1.3,0,4.7],hadap:8,nama:'gerbong kedua',tera:[XG+1.2,0,4.8,-10],lipat:[XG+2.2,5.2,-8.6,-16],lipatJauh:true,
        kamera:{putar:-10,angkat:13,dekat:7,titik:[[XG-3.4,4.6,-4.9],[XG+3.8,7,-8]],rebah:{putar:-4,angkat:12},jelajah:{tegak:{putar:-56,angkat:19},rebah:{putar:-34,angkat:17}},ikut:{putar:-26,angkat:20,jarak:9.5}},
        tanda:{titik:[[XG-5,-.6,-10],[XG+8,-.6,-10],[XG+1,5.4,-18]],putar:-6,angkat:15}}
    },
    jalan:[['atap','derek',[[3,0,5.5],[XD/2,0,5]],'E16/susun'],['derek','gerbong',[[XD+3,0,5.7],[XD*1.5,0,5]],'E16/derek']],
    peran:{
      'E16/susun':{kila:[-2.4,0,5.6,10],tera:[2.4,0,5.6,-10],lipat:[2.6,3.9,-7.6,-16]},
      'E16/derek':{kila:[XD-1.3,0,5.9,8],tera:[XD+1.5,0,5.9,-10],lipat:[XD+1.8,4.4,-9,-16]},
      'E16/sambung':{kila:[XG-1.5,0,4.7,10],tera:[XG+1.4,0,4.7,-10],lipat:[XG+2.2,5.6,-9,-16]}
    },
    tata({varian}){
      v=varian%3;bersih()
      atap.forEach((g,i)=>{g.visible=i===v});garis.forEach((l,j)=>{l.g.visible=j<DAFTAR[v].baris;l.g.scale.x=DAFTAR[v].kolom+2;l.atur(0,{detik:0})})
      dek.forEach((d,i)=>{d.g.visible=d.f.visible=i===v});M.gerak.hentikan(derek);pasangDerek(acuan(1))
      relEnam.visible=DAFTAR[v].deret>5;for(const l of [...terang,...tepi])l.atur(0,{detik:0})
    },
    babak:{
      'E16/susun':()=>({
        kamera:{titik:[[-4.05,.2,ZT+.1],[4.05,.2,ZT+.1],[-4.05,1.7,-5],[4.05,1.7,-5]],putar:0,angkat:52,longgar:.95,rebah:{angkat:46,longgar:1}},
        wadah:{...Object.fromEntries(Array.from({length:DAFTAR[v].baris},(_,j)=>['rel'+(j+1),{slot:slotAtap(j),soket:false}])),tumpukan:{slot:slotTumpuk,soket:false}},
        pasang(P){
          const k=DAFTAR[v].kolom,e=new Euler(0,0,0,'YXZ');let lalu=[]
          // Panel tanpa penjepit mengepak ditiup angin.
          P.tiap(dt=>{
            t+=dt
            for(let j=0;j<DAFTAR[v].baris;j++)P.r.isi('rel'+(j+1)).slice(k).forEach((id,n)=>{
              const g=P.benda(id),q=P.slot('rel'+(j+1),k+n)
              if(!g||g.position.distanceTo(q.p)>.4)return
              g.quaternion.setFromEuler(e.set((MIR+15+13*sin(t*9+n*1.7+j))*rad,0,.1*sin(t*6.4+n),'YXZ'));g.position.y=q.p.y+.16+.09*sin(t*9+n*1.7+j);M.bangun(.2)
            })
          })
          return {tampil(r,{awal,baca}){
            ringkas(P)
            baca.garis.forEach((ya,j)=>{if(ya===!!lalu[j])return;garis[j].atur(ya?1:0,{detik:awal?0:.45});if(ya&&!awal){M.bunyi?.('nyala',{nada:j*2});M.percik(new Vector3(...diPapan(0,ZR)(0,j+.5,.2).slice(0,3)),{jumlah:12,sebar:3,naik:1})}})
            lalu=baca.garis
            return awal?0:.4
          },async beres(){garis.forEach((l,j)=>l.nyala>.5&&M.gerak.jeda(j*.12).then(()=>l.denyut(2)));M.bunyi?.('penuh');await M.gerak.jeda(.7)}}
        }
      }),
      'E16/derek':()=>({
        kamera:{titik:[[XD-3.8,0,5.5],[XD+3.8,0,5.5],[XD-3.6,.4,-6],[XD+3.6,.4,-6]],putar:0,angkat:50,longgar:1,rebah:{angkat:44}},
        alat:{posisi:{di:[XD-2.9,0,4.5],ry:90,skala:1.2,panjang:1.4},putaran:{di:[XD+.35,0,4.6],skala:1.35},turun:{di:[XD+3,0,4.5],skala:1.5}},
        pasang(P){
          return {tampil(r,{awal,baca,kejadian:[e]}){
            const q={z:dek[v].z[baca.posisi],r:baca.putaran,y:baca.turun?(baca.cocok?.03:.16):ATAS,m:baca.turun&&!baca.cocok?.045:0}
            if(awal){pasangDerek(q);return}
            M.bunyi?.(e?.alat==='putaran'?'putar':'mesin',{bahan:'logam',kuat:.7})
            if(e?.alat!=='turun'){gerakDerek(q,.65);return .7}
            gerakDerek(q,.6,baca.turun?'masuk':'halus').then(()=>{
              if(!baca.turun)return
              M.bunyi?.('letak',{bahan:'logam',nada:baca.cocok?-6:-1});M.kam.hentak(baca.cocok?.03:.05)
              // Pas: kunci berbunyi di keempat sudut. Tidak pas: rangkanya terguncang di bibir lubang.
              if(baca.cocok)M.percik(new Vector3(XD,.3,q.z),{jumlah:26,sebar:3,naik:1.6})
              else{M.gerak.goyang(gantung,{kuat:.06,detik:.6,kali:3,sumbu:'z'});M.percik(new Vector3(XD,.2,q.z),{jenis:'debu',jumlah:12,sebar:2.6,naik:.6})}
            })
            return 1
          },async beres(){tepi[1].atur(1);M.bunyi?.('nyala');await M.gerak.jeda(.6)}}
        }
      }),
      'E16/sambung':()=>({
        kamera:{titik:[[XG-4.2,.2,ZG+.3],[XG+4.1,.2,ZG+.3],[XG-4,4.6,-5],[XG+4,4.6,-5]],putar:0,angkat:50,longgar:.95,rebah:{angkat:44,longgar:1}},
        wadah:Object.fromEntries(Array.from({length:DAFTAR[v].deret},(_,j)=>['rel'+(j+1),{slot:slotGerbong(j),soket:false}])),
        pasang(P){
          return {tampil(r,{awal,baca}){
            ringkas(P)
            // Lampu makin terang sesuai banyaknya panel di kabelnya.
            baca.terang.forEach((n,j)=>terang[j].atur(n?.18+.82*(n/DAFTAR[v].bagian)**1.6:0,{detik:awal?0:.5}))
            return awal?0:.55
          },async beres(){terang.forEach(l=>l.denyut(2));tepi.forEach((l,i)=>l.atur(1,{tunda:i*.2}));M.bunyi?.('penuh');await M.gerak.jeda(.9)}}
        }
      })
    },
    tuntas(k){
      const q=DAFTAR[v]
      if(k==='E16/susun'){garis.forEach(l=>l.atur(1,{detik:0}));tepi[0].atur(1);sisa.push(gelar(M,[...Array.from({length:q.baris*q.kolom},(_,i)=>[panel,slotAtap(floor(i/q.kolom))(i%q.kolom)]),...Array.from({length:4},(_,i)=>[panel,slotTumpuk(i)])]))}
      if(k==='E16/derek'){const i=q.lubang.findIndex(([b,c])=>b===q.kolom&&c===q.baris);pasangDerek({...acuan(i),r:Math.abs(D0.r)===90?D0.r:90,y:.03});tepi[1].atur(1)}
      if(k==='E16/sambung'){terang.forEach(l=>l.atur(1,{detik:0}));tepi.forEach(l=>l.atur(1));sisa.push(gelar(M,Array.from({length:3*q.bagian},(_,i)=>[panel,slotGerbong(floor(i/q.bagian))(i%q.bagian)])))}
    },
    adegan:{
      async 'E16/susun:beres'(){M.kam.bingkai([[-4,.2,3.6],[4,.2,3.6],[-4,2.4,-5],[4,2.4,-5]],{putar:-30,angkat:26});await M.gerak.jeda(1.4)},
      async 'E16/derek:buka:1'(){await gerakDerek({...D0,r:D0.r+24},.5);await gerakDerek({...D0,r:D0.r-24},.5)},
      async 'E16/derek:beres'(){M.kam.bingkai([[XD-3.8,0,3.4],[XD+3.8,0,3.4],[XD-3.8,3.8,-5],[XD+3.8,3.8,-5]],{putar:-28,angkat:32});await M.gerak.jeda(1.2)},
      async 'E16/sambung:beres'(){M.kam.bingkai([[XG-4,0,3],[XG+4,0,3],[XG-4,5,-5],[XG+4,5,-5]],{putar:-20,angkat:22});await M.gerak.jeda(1.4)},
      async 'E16/tutup:0'(){tepi.forEach((l,i)=>M.gerak.jeda(i*.3).then(()=>l.denyut(2)));M.kam.bingkai([[XG-5,-5,7.6],[XG+5,-5,7.6],[XG-5,5,-5],[XG+5,5,-5]],{putar:-34,angkat:12,longgar:1.02});await M.gerak.jeda(1)},
      async 'E16/tutup:1'({cerita}){cerita.bingkaiCerita('gerbong')}
    },
    sentuhan:[
      ...TL.map((di,j)=>({di:[di[0],di[1]+.4,di[2]],jari:.6,saat(){if(terang[j].nyala>.1)terang[j].denyut(1);M.bunyi?.('ketuk',{bahan:'kaca',nada:j*3})}})),
      {di:[XD,3.4,-1],jari:1,bunyi:['ketuk',{bahan:'logam',nada:-5}],saat(){M.gerak.goyang(gantung,{kuat:.05,detik:.8,kali:3,sumbu:'x'})}}
    ],
    uji:{pasangDerek}
  }
}
