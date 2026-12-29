// Timbang Tepat · Galangan Bulan Madu. Neraca kuningan tua di dek observatorium, menghadap bulan berwarna madu.
// Benda yang mendarat menarik piringannya, lengannya berayun lalu reda, dan jarumnya baru menyala bila kedua sisinya
// sama berat. Yang bergerak dihitung dari beban yang benar-benar sedang duduk di piringan, bukan dari urutan animasi.
import {Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {perakit,bintang,bola,bubut,cincin,kotak,kubah,pahat,papan,pulau,tabung,tali,jepit,TAU} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {buatLampu,buatSuluh} from '../mesin/lampu.mjs'
import {lautAwan,serbukBintang} from '../mesin/cuaca.mjs'
import {pegas} from '../mesin/gerak.mjs'
export const gaya=true

const {PI,sin,cos,abs,min,max,atan,asin,round,exp}=Math
/** Ukuran yang sama dengan `weigh` di timbangan.mjs: panjang lengan dalam petak, bibir piringan dalam baris. */
const LENGAN=2.66,BIBIR=2.54
/** Tempat kosong di meja tetap di petaknya walau bendanya sedang ditimbang. */
const PETAK={3:[1.65,5,8.35],4:[1.25,3.75,6.25,8.75]}
/** Muka panggung, tiang di belakang piringan, dan meja kerja di depannya. */
const LANTAI=-1.75,ZT=-3.1,ZM=3.2,JARI=2.04
const madu='#ffcf73',biruTua='#1d4256'

export default function bangun(M,P){
  M.aturLangit({zenit:'#0a0d31',tengah:'#2c3190',ufuk:'#eda184',bawah:'#25265f',lebarUfuk:.075,nebula:['#8a62d8','#3f9fd0'],awan:.8,bintang:4.6,biji:11,pantulTanah:'#7a78b8',
    matahari:{putar:-126,angkat:33,warna:'#ffe6c8',kuat:3.8},cahayaLangit:1.25,
    planet:[{putar:0,angkat:5.2,jari:51,jenis:'batu',warna:['#e8a63f','#ffdf92','#fff0c4'],udara:'#ffd07a',biji:4,laju:.0008}],
    kabut:{jauh:.0016,rendah:.0012,surut:.4,mulai:30,warna:'#9c7dbb',cahaya:'#ffce9c'}})
  M.aturAir({jenis:'lantai',y:LANTAI+.015,pusat:[0,-2.7],petak:12,bundar:4.5,kilap:.04,ombak:.02})
  // Awan dan galangan jauh tidak pernah terlihat di pantulan panggung, jadi tidak perlu digambar dua kali.
  lautAwan(M,{y:-13,tinggi:7.5,skala:.026,terang:'#f0cfe2',teduh:'#383b94',laju:.3}).mesh.layers.set(1)
  buatSuluh(M,{di:[0,3.4,-6.4],warna:'#ffd08a',kuat:26,jarak:15})

  // Dek, panggung bundar dan pagarnya ------------------------------------------------------------------------
  const R=perakit(M),ZP=-2.7,DEK=LANTAI-.14
  for(let i=0;i<46;i++)R.pasang('kayuTua',papan(10.4,.62,.12,{biji:i+3}),{x:-15+i*.66,y:DEK-.12,z:-3.6,ry:PI/2,warna:['#7a5a58','#6b4d50','#85645c'][i%3],bahan:{lapuk:[0,.16,0,.6]}})
  R.pasang('marmer',tabung(4.6,4.6,.14,{sisi:72,r:.04}),{z:ZP,y:DEK,warna:biruTua,bahan:{kasar:.5,lapuk:[0,.08,0,.4]}})
  R.pasang('kuningan',cincin(4.12,.03,{sisi:72,ruas:5}),{z:ZP,y:LANTAI-.05})
  R.pasang('kuningan',cincin(4.6,.05,{sisi:72,ruas:6}),{z:ZP,y:LANTAI-.1})
  R.pasang('marmer',bintang(3.7,.03,{r:.004,rebah:true}),{z:ZP,y:LANTAI-.026,warna:'#e9d7b0'})
  R.pasang('marmer',bintang(3.42,.03,{r:.004,rebah:true}),{z:ZP,y:LANTAI-.022,warna:'#2c5b6b'})
  // Sisi panggung yang terlihat di celah meja kerja.
  R.pasang('batu',tabung(4.72,4.62,3.4,{sisi:56,r:.05}),{z:ZP,y:DEK-3.4,warna:'#8f7f8a',bahan:{lapuk:[.25,.2,0,.4]}})
  R.pasang('ubin',tabung(4.76,4.76,.46,{sisi:56,r:0}),{z:ZP,y:DEK-.72,bahan:{skala:.7}})
  for(const y of [-.24,-.82])R.pasang('marmer',cincin(4.74,.06,{sisi:56,ruas:6}),{z:ZP,y:DEK+y,warna:'#efe0c0'})
  // Alas tiang.
  R.pasang('marmer',tabung(1.16,1.1,.2,{sisi:8,r:.04}),{z:ZT,y:LANTAI,ry:PI/8,warna:'#efe2c6'})
  R.pasang('marmer',tabung(.9,.84,.2,{sisi:8,r:.04}),{z:ZT,y:LANTAI+.2,ry:PI/8,warna:'#e4d2ae'})
  R.pasang('kuninganTempa',bubut([[.62,0],[.64,.08],[.5,.16],[.34,.34],[.3,.5],[.36,.58],[.36,.66],[.27,.72],[0,.72]],{sisi:28}),{z:ZT,y:LANTAI+.4})
  // Dinding dermaga di bawah dek: batu, pita ubin, dan jendela bundar kapal yang menyala.
  R.pasang('batu',kotak(34,7,.6,{r:.05}),{y:DEK-7.1,z:1.32,warna:'#8b7c90',bahan:{lapuk:[.2,.2,0,.4]}})
  R.pasang('marmer',kotak(34,.17,.86,{r:.05}),{y:DEK-.15,z:1.28,warna:'#e2d1bd'})
  R.pasang('ubin',kotak(34,.46,.62,{r:0}),{y:DEK-.72,z:1.34,bahan:{skala:.7}})
  R.pasang('marmer',kotak(34,.1,.7,{r:.03}),{y:DEK-.84,z:1.33,warna:'#d5c1b2'})
  for(const x of [-15.2,-12.2,-9.2,-6.2,6.2,9.2,12.2,15.2]){
    R.pasang('batu',kotak(.62,6.4,.9,{r:.06}),{x,y:DEK-7.1,z:1.34,warna:'#9c8b9c',bahan:{lapuk:[.2,.2,0,.4]}})
    R.pasang('kuningan',cincin(.2,.035,{sisi:20,ruas:6}),{x,y:DEK-1.5,z:1.84,rx:PI/2})
    if(x>-15&&x<15&&x!==6.2){
      const X=x-1.5,Y=DEK-1.86
      R.pasang('kuningan',cincin(.44,.075,{sisi:30,ruas:8}),{x:X,y:Y,z:1.66,rx:PI/2})
      R.pasang('lampu',tabung(.42,.42,.03,{sisi:26,r:0}),{x:X,y:Y,z:1.62,rx:PI/2,bahan:{pancar:'#ffab55',terang:1.5}})
      R.pasang('kuningan',kotak(.05,.84,.05,{r:.01}),{x:X,y:Y-.42,z:1.66});R.pasang('kuningan',kotak(.84,.05,.05,{r:.01}),{x:X,y:Y-.025,z:1.66})
    }
  }
  R.pasang('karet',tali([-15.2,-12.2,-9.2,-6.2].flatMap((x,i,a)=>i<3?[[x,DEK-1.7,1.86],[(x+a[i+1])/2,DEK-2.5,1.9]]:[[x,DEK-1.7,1.86]]),{r:.045,sisi:6,ruas:40}),{warna:'#cdb48c'})
  R.pasang('karet',tali([6.2,9.2,12.2,15.2].flatMap((x,i,a)=>i<3?[[x,DEK-1.7,1.86],[(x+a[i+1])/2,DEK-2.5,1.9]]:[[x,DEK-1.7,1.86]]),{r:.045,sisi:6,ruas:40}),{warna:'#cdb48c'})
  // Barang galangan di sisi dek: peti, gulungan tali, dan anak timbangan cadangan yang berjajar menurut ukurannya.
  p.krat(R,{x:-10.9,z:-1.2,y:DEK,s:1.5,ry:.2});p.krat(R,{x:-12.4,z:-1.9,y:DEK,s:1.35,ry:-.3});p.tong(R,{x:11.2,z:-1.4,y:DEK,s:1.8});p.krat(R,{x:12.7,z:-2,y:DEK,s:1.5,ry:.35})
  for(let i=0;i<4;i++){const s=.62-.12*i;R.pasang('kuningan',bubut([[0,0],[.5,0],[.52,.06],[.5,.72],[.42,.82],[.16,.86],[.12,.98],[.22,1.08],[.22,1.18],[.12,1.26],[0,1.27]],{sisi:22}),{x:-8.7+i*.98-i*i*.09,z:-6.7,y:DEK,s:s*1.5})}
  for(let i=0;i<4;i++)R.pasang('kain',cincin(.5-.012*i,.075,{sisi:22,ruas:6}),{x:9.3,z:-6.5,y:DEK+i*.13,warna:i%2?'#d8bf95':'#cbb086'})
  R.pasang('marmer',tabung(.62,.52,.26,{sisi:8,r:.04}),{x:-11.4,z:-5.4,y:DEK,warna:'#dccab4'});R.pasang('kuningan',bubut([[.34,0],[.3,.1],[.12,.2],[.1,.5],[.17,.58],[.1,.66],[.06,.72],[0,.72]],{sisi:18}),{x:-11.4,z:-5.4,y:DEK+.26})
  // Pagar batu dengan tiang tinggi untuk untaian lampu.
  const ZB=-8.3,tiangX=[-13.2,-8.8,-4.4,0,4.4,8.8,13.2]
  R.pasang('marmer',kotak(30,.16,.44,{r:.05}),{y:DEK,z:ZB,warna:'#d8c6b4'})
  R.pasang('marmer',kotak(30,.15,.5,{r:.06}),{y:DEK+.92,z:ZB,warna:'#eadac2'})
  for(const x of tiangX){
    R.pasang('marmer',kotak(.5,1.12,.56,{r:.05}),{x,y:DEK,z:ZB,warna:'#e2d1b8'})
    R.pasang('kuningan',bintang(.17,.04,{r:.01}),{x,y:DEK+.56,z:ZB+.29})
    R.pasang('kayuGelap',tabung(.07,.05,2.5,{sisi:9}),{x,y:DEK+1.1,z:ZB})
    R.pasang('kuningan',bola(.1,{sisi:12}),{x,y:DEK+3.56,z:ZB})
  }
  R.jadi(M.adegan,{nama:'dek'})

  const x=new Matrix4(),tak=new Quaternion(),v=new Vector3(),u=new Vector3(),w=new Vector3()
  const siap=(geo,b,n,{bayang=false,peta=false}={})=>{const m=new InstancedMesh(geo,b,n);m.count=0;m.frustumCulled=false;m.castShadow=bayang;m.receiveShadow=true;if(!peta)m.userData.tanpaPeta=true;M.adegan.add(m);return m}
  const baluster=siap(bubut([[.1,0],[.1,.05],[.055,.1],[.11,.3],[.1,.4],[.045,.56],[.045,.62],[.09,.68],[.09,.76]],{sisi:9}),M.bahan('marmer',{warna:'#e6d5bd'}),60)
  for(let i=0;i<60;i++){const X=-14.6+i*.495;if(tiangX.some(t=>abs(t-X)<.33))continue;baluster.setMatrixAt(baluster.count++,x.makeTranslation(X,DEK+.16,ZB))}

  // Untaian lampu di antara tiang. Bola kacanya padam sampai neracanya seimbang.
  const K=perakit(M,{ao:false}),untai=[]
  for(let i=0;i<tiangX.length-1;i++){
    const a=tiangX[i],b=tiangX[i+1],y=DEK+3.44,turun=t=>-.86*(1-(2*t-1)**2)
    K.pasang('karet',tali(Array.from({length:9},(_,k)=>[a+(b-a)*k/8,y+turun(k/8),ZB]),{r:.018,sisi:4,ruas:16}),{warna:'#3a2a35'})
    for(let k=1;k<9;k++)untai.push({x:a+(b-a)*k/9,y:y+turun(k/9)-.1})
  }
  K.jadi(M.adegan,{nama:'untai',bayang:false})
  untai.sort((a,b)=>abs(a.x)-abs(b.x))
  const kaca=bola(.085,{sisi:10}),bNyala=siap(kaca,M.bahan('lampu',{pancar:'#ffb14e',terang:3.6}),untai.length),bPadam=siap(kaca,M.bahan('polos',{warna:'#cdb8c8',kasar:.2}),untai.length),
    bSinar=siap(new PlaneGeometry(1,1),M.pendar({warna:'#ffbf66',kuat:.7}),untai.length)
  bSinar.renderOrder=3;bSinar.layers.set(1)
  let terangUntai=-1
  /** Lampu menyala dari tengah ke dua arah sekaligus, jadi kiri dan kanan selalu sama banyak. */
  const nyalakanUntai=n=>{
    if(n===terangUntai)return
    terangUntai=n
    bNyala.count=bPadam.count=bSinar.count=0
    untai.forEach((o,i)=>{
      const nyala=i<n
      ;(nyala?bNyala:bPadam).setMatrixAt(nyala?bNyala.count++:bPadam.count++,x.makeTranslation(o.x,o.y,ZB))
      if(nyala)bSinar.setMatrixAt(bSinar.count++,x.compose(v.set(o.x,o.y+.08,ZB+.12),tak,u.setScalar(.95)))
    })
    for(const m of [bNyala,bPadam,bSinar]){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}
  }
  nyalakanUntai(0)

  galangan(M)
  // Bola lintasan di dek kiri: tiga gelang yang berputar menurut garisnya masing-masing.
  const langitan=new Group(),O=perakit(M,{ao:false})
  O.pasang('cat',bola(.26,{sisi:20}),{y:-.26,warna:'#2b6f8c'})
  for(const [r,rx,rz,w] of [[.98,.42,0,'#e2ad50'],[.8,-.7,.4,'#d9a045'],[.6,.2,-.9,'#e8b95e']])O.pasang('kuningan',cincin(r,.035,{sisi:44,ruas:6}),{rx,rz,warna:w})
  for(const [x,y,z] of [[.98,0,0],[-.56,.42,.4],[.2,-.3,.5]])O.pasang('marmer',bola(.075,{sisi:10}),{x,y:y-.075,z,warna:'#ffe9c4'})
  O.jadi(langitan,{nama:'bola lintasan',diam:false})
  langitan.position.set(-11.4,DEK+2.1,-5.4);langitan.scale.setScalar(1.15);M.adegan.add(langitan)
  serbukBintang(M,{jumlah:90,luas:[-20,3,-36,20,17,-24],warna:['#fff6dc','#dfe6ff','#ffe0b8'],besar:2.6,kuat:1.2,biji:3})
  serbukBintang(M,{jumlah:46,luas:[-7,-1,-7,7,6,2],warna:['#ffe2a8','#ffd0a0','#e9d2ff'],besar:.7,kuat:.55,biji:9})

  // Tiang neraca ---------------------------------------------------------------------------------------------
  // Batangnya dirakit menurut tinggi layar, jadi gelang dan kepalanya tidak pernah ikut melar.
  const batang=new Group(),kepala=new Group(),H0=perakit(M,{ao:false})
  let tinggiBatang=0
  function rakitBatang(h){
    if(abs(h-tinggiBatang)<.04)return
    tinggiBatang=h
    for(const m of [...batang.children]){m.removeFromParent();m.geometry.dispose()}
    const q=perakit(M,{ao:false}),t=[[.27,0]],gelang=k=>{const y=h*k,r=.255-.045*k;t.push([r,y-.13],[r+.075,y-.07],[r+.095,y],[r+.075,y+.07],[r,y+.13])}
    for(const k of [.3,.62])gelang(k)
    t.push([.21,h])
    q.pasang('kuningan',bubut(t,{sisi:26}),{warna:'#e0a94c'})
    q.jadi(batang,{nama:'batang',diam:false})
  }
  H0.pasang('kuningan',bubut([[.2,-.62],[.27,-.58],[.27,-.5],[.21,-.46],[.24,-.3],[.4,-.12],[.42,-.02],[.36,.06],[.36,.2],[.24,.3],[.1,.36],[.08,.56],[.14,.64],[.14,.74],[.05,.8],[0,.82]],{sisi:26}),{z:ZT})
  H0.pasang('kuningan',bintang(.26,.07,{r:.014}),{y:1.02,z:ZT})
  // Lengan penyangga menjorok ke depan supaya jarumnya lewat di belakang piringan.
  H0.pasang('kuninganTempa',pahat([[-ZT+.1,-.12],[-ZT+.1,.1],[.1,.09],[.1,-.08],[1.3,-.16],[2.3,-.42],[-ZT-.1,-.86]].map(([a,b])=>[-a,b]),.16,{r:.03}),{ry:-PI/2,warna:'#d6a24a'})
  H0.jadi(kepala,{nama:'kepala tiang',diam:false})
  M.adegan.add(batang,kepala)

  // Lengan, jarum dan porosnya satu benda kaku -----------------------------------------------------------------
  const lengan=new Group(),A0=perakit(M,{ao:false})
  const atas=t=>.1+.05*cos(min(1,t/2.4)*PI/2)+.25*exp(-((t/.52)**2)),bawah=t=>-(.09+.15*cos(min(1,t/2.3)*PI/2))
  const tepi=[]
  for(let i=-24;i<=24;i++)tepi.push([i/24*2.62,atas(abs(i/24*2.62))])
  for(let i=24;i>=-24;i--)tepi.push([i/24*2.62,bawah(abs(i/24*2.62))])
  const lubang=[]
  for(const s of [-1,1])for(const [a,b] of [[.62,1.42],[1.6,2.22]]){
    const l=[],n=9,t=(k,j)=>{const X=a+(b-a)*k/n,m=(atas(X)+bawah(X))/2,h=((atas(X)-bawah(X))/2-.062)*sin(PI*k/n)**.55;return [s*X,m+j*h]}
    for(let k=0;k<=n;k++)l.push(t(k,1));for(let k=n-1;k>0;k--)l.push(t(k,-1))
    lubang.push(s>0?l:l.reverse())
  }
  A0.pasang('kuningan',pahat(tepi.reverse(),.2,{lubang,r:.028}),{warna:'#e2ab4e'})
  // Bidang lak biru laut di dalam bingkai kuningannya, supaya lengannya tetap terbaca di depan bulan.
  const lak=[],n=20,A1=.5,B1=2.36
  for(const s of [-1,1]){
    const l=[],y=(X,j)=>{const a=atas(X)-.048,b=bawah(X)+.048;return j>0?a:b}
    for(let i=0;i<=n;i++){const X=A1+(B1-A1)*i/n;l.push([s*X,y(X,1)])}
    for(let i=n;i>=0;i--){const X=A1+(B1-A1)*i/n;l.push([s*X,y(X,-1)])}
    lak.push([s>0?l.reverse():l,lubang.filter(q=>q[0][0]*s>0).map(q=>{const cx=q.reduce((a,p)=>a+p[0],0)/q.length,cy=q.reduce((a,p)=>a+p[1],0)/q.length;return q.map(([X,Y])=>[cx+(X-cx)*1.1,cy+(Y-cy)*1.42])})])
  }
  for(const [l,o] of lak)A0.pasang('cat',pahat(l,.212,{lubang:o,r:.004}),{warna:'#1c6472',bahan:{kasar:.55,lapuk:[0,.05,0,.5]}})
  for(const s of [-1,1]){
    A0.pasang('kuningan',tabung(.16,.16,.3,{sisi:22}),{x:s*LENGAN,z:-.15,rx:PI/2})
    A0.pasang('tembaga',tabung(.085,.085,.36,{sisi:16}),{x:s*LENGAN,z:-.18,rx:PI/2})
    // Lilitan kulit bekas perbaikan, supaya terbaca pernah dirawat.
    if(s<0)for(let i=0;i<4;i++)A0.pasang('kain',cincin(.128,.028,{sisi:14,ruas:5}),{x:-2.38+i*.05,y:.01,rz:PI/2,rx:0,sz:1.05,warna:i%2?'#8c4f35':'#9d5d3e'})
  }
  A0.pasang('cat',tabung(.35,.35,.26,{sisi:34,r:.03}),{z:-.13,rx:PI/2,warna:'#1f6a78'})
  A0.pasang('kuningan',cincin(.35,.035,{sisi:34,ruas:8}),{z:.13,rx:PI/2,y:0})
  A0.pasang('kuningan',bintang(.24,.06,{r:.012}),{z:.17})
  A0.pasang('besi',tabung(.09,.09,2.7,{sisi:14}),{z:-2.75,rx:PI/2})
  A0.jadi(lengan,{nama:'lengan',diam:false})
  const jarum=new Group(),J0=perakit(M,{ao:false}),ujung=new Group(),J1=perakit(M,{ao:false})
  J0.pasang('cat',pahat([[-.05,.12],[-.085,.02],[-.026,-1],[.026,-1],[.085,.02],[.05,.12]],.05,{r:.012}),{warna:'#c23f2e'})
  J0.jadi(jarum,{nama:'jarum',diam:false})
  J1.pasang('cat',pahat([[0,-.3],[-.085,-.02],[-.03,.1],[.03,.1],[.085,-.02]],.055,{r:.012}),{warna:'#e2563c'})
  J1.pasang('kuningan',tabung(.05,.05,.09,{sisi:12}),{z:-.045,rx:PI/2,y:.06})
  J1.jadi(ujung,{nama:'ujung jarum',diam:false})
  jarum.position.z=ujung.position.z=-2.36
  lengan.add(jarum,ujung)
  M.adegan.add(lengan)

  // Piringan: gantungan, pikulan, tiga rantai dan mangkuk kuningan berlapis tembaga --------------------------------
  const mata=cincin(.062,.02,{sisi:9,ruas:5}).translate(0,-.02,0),RUAS=.165
  const wadah=s=>{
    const g=new Group(),r=perakit(M,{ao:false}),mangkuk=new Group(),m=perakit(M,{ao:false})
    r.pasang('besi',cincin(.1,.026,{sisi:16,ruas:6}),{y:-.13,z:.026,rx:PI/2})
    r.pasang('kuningan',tabung(.03,.03,.18,{sisi:8}),{y:-.4})
    r.pasang('kayuGelap',tali([[-1.98,-.62,0],[-1.2,-.47,0],[0,-.38,0],[1.2,-.47,0],[1.98,-.62,0]],{r:.066,sisi:10,ruas:26}),{warna:'#7a4a30'})
    r.pasang('kayuGelap',tali([[0,-.4,0],[0,-.46,-1],[0,-.6,-1.9]],{r:.055,sisi:9,ruas:10}),{warna:'#7a4a30'})
    for(const a of [-1,1])r.pasang('kuningan',bola(.1,{sisi:14}),{x:a*1.98,y:-.72})
    r.pasang('kuningan',bola(.09,{sisi:12}),{y:-.7,z:-1.92})
    r.pasang('kuningan',tabung(.1,.1,.2,{sisi:14}),{x:-.1,y:-.38,rz:-PI/2})
    r.jadi(g,{nama:'pikulan',diam:false})
    m.pasang('kuninganTempa',bubut([[0,-.62],[.16,-.61],[.2,-.54],[.42,-.5],[1.05,-.43],[1.6,-.3],[1.93,-.12],[2,-.02],[2,-.02],[JARI+.05,.0],[JARI+.07,.045],[JARI+.02,.08],[1.95,.05],[1.9,-.02]],{sisi:54}),{warna:'#dda747'})
    m.pasang('tembaga',bubut([[1.91,0],[1.84,-.08],[1.6,-.11],[0,-.11]],{sisi:46}),{warna:'#e39b62'})
    m.pasang('kuningan',cincin(1.2,.02,{sisi:46,ruas:5}),{y:-.125})
    for(const [X,Z] of [[-1.99,0],[1.99,0],[0,-1.99]])m.pasang('kuningan',bola(.075,{sisi:12}),{x:X,y:.02,z:Z})
    if(s>0)for(let i=0;i<5;i++)m.pasang('besi',bola(.03,{sisi:7}),{x:1.62*cos(1.1+i*.12),z:1.62*sin(1.1+i*.12),y:-.33})
    m.jadi(mangkuk,{nama:'mangkuk',diam:false})
    const rantai=new InstancedMesh(mata,M.bahan('kuningan',{warna:'#ffffff'}),96)
    rantai.count=0;rantai.castShadow=true;rantai.frustumCulled=false;rantai.userData.tanpaPeta=true
    g.add(mangkuk,rantai)
    M.adegan.add(g)
    return {s,g,mangkuk,rantai,miring:pegas(0,{kaku:4.4,redam:.13}),condong:pegas(0,{kaku:3.9,redam:.15})}
  }
  const kiri=wadah(-1),kanan=wadah(1),ukurRantai=o=>{
    // Satu mata rantai dari baja: bekas yang putus lalu disambung lagi.
    const n=round((rig.H-.74)/RUAS),d=(rig.H-.74)/n,s=u.set(1,1,1.5*d/RUAS),q=[tak,new Quaternion()],hadap=[new Quaternion().setFromAxisAngle(v.set(1,0,0),PI/2),new Quaternion().setFromAxisAngle(v.set(1,0,0),PI/2).premultiply(q[1].setFromAxisAngle(w.set(0,1,0),PI/2))]
    let k=0
    for(const [X,Z] of [[-1.98,0],[1.98,0],[0,-1.94]])for(let i=0;i<n;i++){
      o.rantai.setMatrixAt(k,x.compose(v.set(X,-.74-(i+.5)*d,Z),hadap[i%2],s))
      o.rantai.setColorAt(k++,M.warna(o.s<0&&X>0&&i===5?'#c3ccd6':'#e2ad50'))
    }
    o.rantai.count=k;o.rantai.instanceMatrix.needsUpdate=true;o.rantai.instanceColor.needsUpdate=true
    o.mangkuk.position.y=-rig.H
  }
  // Rak kayu yang turun saat empat benda ditimbang sekaligus.
  const rak=new Group(),K0=perakit(M,{ao:false})
  for(let i=0;i<3;i++)K0.pasang('kayu',papan(3.86,.36,.07,{biji:i+40}),{z:-.62+i*.4,warna:'#c98f58'})
  for(const a of [-1,1])K0.pasang('kuningan',kotak(.1,.12,1.3,{r:.02}),{x:a*1.96,z:-.24,y:-.03})
  K0.jadi(rak,{nama:'rak',diam:false})
  rak.visible=false;kanan.g.add(rak)
  // Lingkaran penunjuk di piringan kosong.
  const ajakan=new Mesh(new PlaneGeometry(3,3).rotateX(-PI/2),M.pendar({warna:madu,kuat:0,pola:'cincin'}))
  ajakan.userData.tanpaPeta=true;ajakan.renderOrder=3;kanan.mangkuk.add(ajakan)

  // Busur ukur dan bintang kacanya -----------------------------------------------------------------------------
  const busur=new Group(),lampu=buatLampu(M,{bentuk:bintang(.2,.06,{r:.012}),padam:'#8d7a66',warna:'#fff0c2',pancar:'#ffb84f',terang:4.4,pendar:1.15,induk:busur})
  M.adegan.add(busur)
  let jariBusur=0
  function rakitBusur(r){
    if(abs(r-jariBusur)<.04)return
    jariBusur=r
    for(const m of busur.children.filter(m=>m.isMesh&&m.name.startsWith('busur'))){m.removeFromParent();m.geometry.dispose()}
    const W=min(.29,2.05/r),q=perakit(M,{ao:false}),sektor=(a,b,l)=>{const t=[],n=14;for(let i=0;i<=n;i++){const s=l*(i/n*2-1);t.push([b*sin(s),-b*cos(s)])}for(let i=n;i>=0;i--){const s=l*(i/n*2-1);t.push([a*sin(s),-a*cos(s)])}return t}
    q.pasang('kuninganTempa',pahat(sektor(r-.42,r+.14,W),.1,{r:.022}),{warna:'#c89240'})
    q.pasang('marmer',pahat(sektor(r-.35,r+.07,W-.014),.04,{r:.008}),{z:.06,warna:'#fff0cf'})
    for(let i=-6;i<=6;i++){
      const s=i*W/7,b=i%3===0,t=b?.17:.1,j=r-.06-t/2
      q.pasang('kayuGelap',kotak(i?.035:.05,t,.02,{r:0}),{x:j*sin(s),y:-j*cos(s)-t/2,z:.088,rz:s,warna:i?'#3d2c3a':'#c23f2e'})
    }
    for(const s of [-1,1])q.pasang('kuningan',bola(.07,{sisi:12}),{x:s*(r-.14)*sin(W),y:-(r-.14)*cos(W)-.07,z:.03})
    q.pasang('kuningan',kotak(.3,.3,.42,{r:.04}),{y:-r-.02,z:-.27})
    q.jadi(busur,{nama:'busur',diam:false})
    lampu.g.position.set(0,-r+.14,.07)
  }

  // Meja kerja di depan ----------------------------------------------------------------------------------------
  const meja=new Group(),Q=perakit(M)
  for(let i=0;i<4;i++)Q.pasang('kayu',papan(11.6,.58,.17,{biji:60+i,lenting:.002}),{y:-.17,z:-.87+i*.585,warna:['#b57a4a','#a96f43','#bb8250','#a56b40'][i]})
  Q.pasang('kuningan',kotak(11.7,.07,.08,{r:.02,serat:'x'}),{y:-.12,z:1.2})
  Q.pasang('kayuTua',kotak(11.5,.2,2.2,{r:.02}),{y:-.38,warna:'#6c4430'})
  for(let i=0;i<7;i++)Q.pasang('cat',papan(11.3,.76,.1,{biji:80+i,lenting:.001}),{y:-.76-i*.78,z:.98,rx:PI/2,warna:i%2?'#1c4a58':'#215363'})
  for(const X of [-3.9,-1.3,1.3,3.9]){
    Q.pasang('cat',kotak(2.3,.78,.1,{r:.04}),{x:X,y:-1.52,z:1.04,warna:'#2b6a78'})
    Q.pasang('kuningan',tali([[X-.3,-1.1,1.12],[X-.2,-1.22,1.2],[X+.2,-1.22,1.2],[X+.3,-1.1,1.12]],{r:.035,sisi:8,ruas:14}))
    for(const a of [-1,1])Q.pasang('kuningan',bintang(.1,.03,{r:.006}),{x:X+a*.3,y:-1.09,z:1.1})
  }
  for(const X of [-5.5,-2.6,0,2.6,5.5])Q.pasang('cat',kotak(.18,5.6,.16,{r:.03,serat:'y'}),{x:X,y:-5.98,z:1.02,warna:'#173f4c'})
  // Kain penutup meja dengan bintang kuningan.
  Q.jadi(meja,{nama:'meja',diam:false})
  M.adegan.add(meja)
  const tatakan=Array.from({length:4},()=>{
    const g=new Group(),r=perakit(M,{ao:false})
    r.pasang('kuningan',cincin(.93,.045,{sisi:40,ruas:7}),{y:-.03})
    r.pasang('kain',tabung(.92,.92,.03,{sisi:36,r:0}),{y:-.01,warna:'#1f6873'})
    r.pasang('kain',bubut([[.92,.02],[0,.02]],{sisi:36}),{warna:'#23727c'})
    r.pasang('kuningan',cincin(.52,.014,{sisi:30,ruas:4}),{y:.012})
    r.jadi(g,{nama:'tatakan',diam:false,bayang:false})
    g.visible=false;meja.add(g)
    return g
  })

  // Halo bulan: gelang cahaya tipis yang muncul saat neraca seimbang.
  const halo=new Mesh(new PlaneGeometry(1,1),M.pendar({warna:'#ffe3a6',kuat:0,pola:'cincin'}))
  halo.userData.tanpaPeta=true;halo.renderOrder=-50;halo.material.depthTest=false;halo.position.set(0,24.5,-262);halo.scale.setScalar(168);halo.visible=false
  M.adegan.add(halo)
  // Dua perahu langit yang ditahan pemberat. Begitu kedua sisi sama berat, keduanya naik bersama sampai sama tinggi.
  const armada=[-1,1].map(s=>{const g=perahuLangit(M,s);g.visible=false;M.adegan.add(g);return {g,di:new Vector3(),s}})
  let naik=0
  const aturPerahu=k=>{
    naik=k
    for(const o of armada){o.g.visible=k>0;o.g.position.copy(o.di);o.g.position.y-=(1-k)*9}
  }

  // Gerak neraca -----------------------------------------------------------------------------------------------
  const rig={B:new Vector3(),H:4,A:LENGAN,k:1,phi:pegas(0,{kaku:5.3,redam:.2})},data=new WeakMap(),udara=new Set()
  let tertata=false,aktif=[],beban=1,seimbang=false,akar=null,petakPx={u:39,b:59},pesta=false,tenang=false,kosong=false,langsung=false,skalaMeja=1
  const hitungBerat=b=>parseInt(b.item.label,10)||0
  const isiKanan=()=>{let n=0;for(const b of aktif){const o=data.get(b);if(o.tempat==='kanan'&&o.duduk)n+=hitungBerat(b)}return n}
  /** Titik papan yang jatuh di bidang tegak z. */
  const tegak=(X,Y,z,ke)=>{P.di(X,Y,0,ke).sub(P.asal);return ke.multiplyScalar((z-P.asal.z)/ke.z).add(P.asal)}
  /** Kemiringan lengan. Beda sekecil apa pun tetap terlihat, jadi mendatar selalu berarti sama berat. */
  function miringUntuk(kanan){
    const t=jepit((beban-kanan)/beban,-1,1)
    if(!t)return 0
    const a=atan(2.6*t)/atan(2.6)*10.5*PI/180,f=asin(jepit((tegak(5,BIBIR-LENGAN*sin(a),0,v).y-rig.B.y+rig.H)/rig.A,-.5,.5))
    return t>0?max(.042,f):min(-.042,f)
  }
  function pasang(){
    const f=rig.phi.x,c=cos(f)*rig.A,s=sin(f)*rig.A
    lengan.rotation.z=f
    for(const o of [kiri,kanan]){
      o.g.position.set(o.s*c,rig.B.y+o.s*s,0)
      o.g.rotation.set(o.condong.x,0,o.miring.x)
    }
    for(const b of aktif){
      const o=data.get(b)
      if(o.duduk&&o.tempat!=='meja'){titik(o,b.g.position);b.g.rotation.set(0,o.hadap,(o.tempat==='kiri'?kiri:kanan).miring.x)}
    }
    tempelAngka()
  }
  /** Tempat duduk benda saat ini. Di piringan, titiknya ikut berayun. */
  function titik(o,ke){
    if(o.tempat==='meja')return ke.copy(o.di)
    const w=o.tempat==='kiri'?kiri:kanan,a=w.miring.x,c=w.condong.x,X=o.lx,Y=o.ly-rig.H-.1
    return ke.set(X*cos(a)-Y*sin(a),X*sin(a)+Y*cos(a)*cos(c),o.lz+Y*sin(c)).add(w.g.position)
  }
  const petak=(q,ke)=>{
    ke.copy(q).sub(P.asal);ke.multiplyScalar(P.jarak/ke.dot(P.pandang)).add(P.asal).applyQuaternion(balikPapan)
    return ke.set(ke.x+5,3.5-ke.y/P.vy,0)
  }
  const balikPapan=new Quaternion()
  /** Angka HTML menempel pada bendanya, juga saat bendanya terbang atau piringannya masih berayun. */
  function tempelAngka(){
    const {u:lebar,b:baris}=petakPx
    for(const b of aktif){
      const o=data.get(b),e=o.label
      if(!e)continue
      petak(b.g.position,w)
      const ke=w.y+(o.turun||0)-o.htmlY
      e.style.translate=`${((w.x-b.item.x)*lebar).toFixed(1)}px ${(ke*baris).toFixed(1)}px`
    }
    for(const o of [kiri,kanan])if(o.label){
      petak(v.set(0,-rig.H,0).applyEuler(o.g.rotation).add(o.g.position),w)
      o.label.style.transform=`translate(${((w.x-o.htmlX)*lebar).toFixed(1)}px,${((w.y+.44-o.htmlY)*baris).toFixed(1)}px)`
    }
  }
  function aturTuju(){
    const n=isiKanan()
    rig.phi.tuju=miringUntuk(n)
    seimbang=n===beban&&aktif.length>0
    M.bangun(3)
  }

  const diamSemua=()=>rig.phi.diam&&kiri.miring.diam&&kanan.miring.diam&&kiri.condong.diam&&kanan.condong.diam&&!udara.size
  M.tiapTokoh(dt=>{
    if(diamSemua()){
      if(!tenang){tenang=true;pasang()}
    }else if(!M.diam){
      tenang=false
      const a=rig.phi.v
      rig.phi.maju(dt)
      // Beban yang sudah sama saling menahan, jadi ayunannya lebih cepat reda.
      if(seimbang)rig.phi.v*=exp(-1.8*dt)
      // Lengan yang berayun menyeret gantungannya.
      const d=(rig.phi.v-a)*.05
      for(const o of [kiri,kanan]){o.miring.v-=o.s*d;o.miring.maju(dt);o.condong.maju(dt)}
      pasang()
      M.bangun(.4)
    }
    periksaPas()
  })
  M.ambien(t=>{
    ajakan.visible=kosong
    ajakan.material.uniforms.uKuat.value=.5+.28*sin(t*2.6)
    langitan.rotation.y=t*.05
    // Keduanya mengapung seirama: tingginya selalu sama.
    if(naik===1)for(const o of armada){o.g.position.y=o.di.y+.13*sin(t*.8);o.g.rotation.z=o.s*.03*sin(t*.8+.6)}
  })
  M.sebelumGambar(k=>{halo.quaternion.copy(k.quaternion)})

  /** Jarumnya menyala karena berhenti di tengah, bukan karena misinya selesai. */
  function periksaPas(){
    const pas=seimbang&&!udara.size&&abs(rig.phi.x)<.022&&abs(rig.phi.v)<.09
    if(pas===pesta)return
    pesta=pas
    if(pas)rayakan(M.diam||langsung)
    else padamkan(M.diam||langsung)
  }
  function rayakan(langsung){
    const kuat=halo.material.uniforms.uKuat
    halo.visible=true
    lampu.atur(1,{detik:langsung?0:.7})
    if(langsung){nyalakanUntai(untai.length);kuat.value=.55;aturPerahu(1);return}
    M.bunyi('nyala',{kuat:.8});M.bunyi('dekat',{bahan:'logam',kuat:.7,tunda:.12})
    M.gerak.dari(1.7,k=>{nyalakanUntai(2*round(k*untai.length/2));kuat.value=.55*k},{ease:'sinus',atas:halo,saat:'pesta',tunda:.2})
    M.gerak.dari(2.1,k=>aturPerahu(max(.001,k)),{ease:'keluar',atas:armada,tunda:.35})
    for(const o of [kiri,kanan])M.percik(v.set(0,-rig.H+.3,0).add(o.g.position),{jumlah:12,sebar:1.7,naik:3,tunda:.2,warna:['#fff1c4','#ffd27a','#ffe9b8']})
  }
  function padamkan(langsung){
    M.gerak.hentikan(halo)
    halo.visible=false
    lampu.atur(0,{detik:langsung?0:.3})
    nyalakanUntai(0)
    if(langsung||!naik){M.gerak.hentikan(armada);aturPerahu(0)}
    else{const a=naik;M.gerak.dari(.8,k=>aturPerahu(a*(1-k)),{ease:'masuk',atas:armada})}
  }

  /** Benda melambung lewat depan bibir piringan, lalu bebannya baru terasa saat mendarat. */
  function terbang(b,o){
    const {g,badan}=b,a=g.position.clone(),s0=g.scale.x,r0=g.rotation.y,z0=g.rotation.z,naik=o.tempat!=='meja',q=new Vector3()
    M.gerak.hentikan(g)
    o.duduk=false
    udara.add(o)
    titik(o,q)
    const jauh=a.distanceTo(q),detik=jauh<.6?.3:.52,tinggi=min(1.5,.35+jauh*.2)
    M.gerak.dari(detik,(k,t)=>{
      titik(o,q)
      const z=naik?t**2.2:1-(1-t)**2.2
      g.position.set(a.x+(q.x-a.x)*k,a.y+(q.y-a.y)*k+tinggi*sin(PI*t)**.9,a.z+(q.z-a.z)*z)
      g.scale.setScalar(s0+(o.s-s0)*k)
      g.rotation.set(0,r0+(o.hadap-r0)*k,z0*(1-k)+.1*sin(t*TAU)*(a.x<q.x?-1:1))
      if(t<1||!udara.delete(o))return
      g.rotation.z=0
      o.duduk=true
      mendarat(b,o)
    },{ease:'sinus',atas:g})
    M.gerak.dari(.4,(_,k)=>{const r=exp(-k*3.2)*cos(k*PI*3)*(1-k);badan.scale.set(1+.1*r,1-.15*r,1+.1*r)},{ease:'rata',atas:badan,saat:'pantul',tunda:detik}).then(()=>badan.scale.setScalar(1))
  }
  function mendarat(b,o){
    if(o.tempat==='kanan'){
      const n=isiKanan(),berat=min(1.4,hitungBerat(b)/beban)
      M.bunyi('letak',{bahan:'logam',kuat:.45+.35*berat})
      rig.phi.v-=.5*berat
      kanan.miring.v-=o.lx*.22*berat;kanan.condong.v+=.22*berat
      if(n>beban){M.kam.hentak(.05);M.bunyi('rantai',{kuat:.55});M.percik(titik(o,v),{jenis:'debu',jumlah:5,sebar:1.2,naik:.4,umur:.5})}
    }else if(o.tempat==='meja')M.bunyi('letak',{bahan:'kayu',kuat:.5})
    aturTuju()
  }
  const lepaskan=(o,b)=>{
    if(o.duduk&&o.tempat==='kanan'){
      o.duduk=false
      // Bebannya hilang saat itu juga, jadi piringannya langsung terangkat.
      M.bunyi('angkat',{bahan:'logam',kuat:.5})
      rig.phi.v+=.3*min(1,hitungBerat(b)/beban)
      kanan.miring.v+=o.lx*.12;kanan.condong.v-=.12
      aturTuju()
    }
    o.duduk=false
  }

  const L={
    kamera:{angkat:8.5,fov:52,angkatRebah:9,fovRebah:36},
    rona:'malam',pasca:{pajanan:1.1},suasana:'orbit',
    teduh:{pusat:new Vector3(0,-1,-3),jari:11},
    sorot:()=>[0,.6,-.6,9.2],
    cincin:()=>null,
    // Geseran kecil saat bermain menunggu tampil() berikutnya, jadi neraca dan muatannya pindah bersama.
    tata(){akar=M.canvas.parentElement;if(!tertata||!aktif.length){tertata=true;this.susun()}},
    susun(){
      const s=akar.querySelector('.stage').getBoundingClientRect(),kartu=akar.querySelector('.arc-help').getBoundingClientRect(),tepi=M.canvas.getBoundingClientRect().right
      petakPx={u:s.width/10,b:s.height/7}
      balikPapan.copy(P.papan.quaternion).invert()
      // Porosnya naik ke celah di bawah kartu petunjuk bila celah itu ada, dan tidak pernah tertutup olehnya.
      const celah=kartu.right>s.left+s.width*.5?(s.top-kartu.bottom)/petakPx.b:0,poros=jepit(.42-celah,-.3,.3)
      akar.style.setProperty('--tmb-poros',poros)
      // Neraca berdiri di bidang z=0. Tiang, jarum dan busurnya di belakang, meja kerja di depan.
      tegak(5+LENGAN,BIBIR,0,v)
      rig.A=v.x;rig.k=P.skala(v)
      tegak(5,poros,0,rig.B)
      rig.H=rig.B.y-v.y
      lengan.position.copy(rig.B);lengan.scale.set(rig.A/LENGAN,1,1)
      kepala.position.copy(rig.B)
      const bawahTiang=LANTAI+1.1
      batang.position.set(0,bawahTiang,ZT);rakitBatang(rig.B.y-.6-bawahTiang)
      const r=rig.B.y-tegak(5,P.tegak?3.98:3.82,-2.4,v).y
      rakitBusur(r)
      busur.position.set(0,rig.B.y,-2.52)
      jarum.scale.y=r-.42;ujung.position.y=-(r-.36)
      ukurRantai(kiri);ukurRantai(kanan)
      tegak(5,5.96,ZM,v)
      meja.position.set(0,v.y-.03,ZM)
      skalaMeja=P.skala(v)
      rak.position.set(0,-rig.H+1.5*P.vy,-.05)
      // Perahunya naik ke celah langit yang kosong: di antara rantai saat tegak, di luar piringan saat rebah.
      const luar=P.tegak?LENGAN:min(6.4,(tepi-s.left)/petakPx.u-5.9)
      for(const o of armada){tegak(5+o.s*luar,P.tegak?1:.95,-16,o.di);o.g.scale.setScalar(P.skala(o.di)*(P.tegak?.6:.62))}
      aturPerahu(naik)
    },
    mulai(){aktif=[];udara.clear();rig.phi.loncat(0);tenang=false},
    tampil({items,view,awal,benda}){
      if(awal)this.susun()
      langsung=!!awal||M.diam
      const pilih=items.filter(i=>i.state==='selected'),n=pilih.length,taruhan=items.filter(i=>/^pick/.test(i.id))
      beban=view.balance.left
      aktif=[]
      if(langsung)udara.clear()
      const angka=[...akar.querySelectorAll('.tmb-amount')]
      for(const [o,i] of [[kiri,0],[kanan,1]]){o.label=angka[i];o.htmlX=parseFloat(angka[i].style.left)/10;o.htmlY=parseFloat(angka[i].style.top)*.07}
      for(const item of items){
        const b=benda(item.id)
        if(!b)continue
        const t=P.letak(item),dasar=t.s/P.skala(t.di),baru={hadap:t.hadap,lz:.12}
        const lama=data.get(b),o=lama||{},i=pilih.indexOf(item)
        if(item.id==='pan0')Object.assign(baru,{tempat:'kiri',lx:0,ly:0,s:dasar*rig.k*.94})
        else if(i>=0)Object.assign(baru,{tempat:'kanan',s:dasar*rig.k*(n===4?.92:1),ly:n===4&&i<2?1.5*P.vy+.17:0,
          lx:(n===4?(i%2-.5)*2.04:(i-(n-1)/2)*(n===3?1.42:1.95))*rig.k,turun:(P.vy>1.3?.02:-.1*item.size-(n===3||i>1?.09:0))-.12/P.vy,htmlY:item.y+.33*item.size})
        else{
          const di=P.lantai(item.x,5.96,meja.position.y+.05)
          Object.assign(baru,{tempat:'meja',di,s:dasar*P.skala(di),turun:.46,htmlY:item.y+1.2})
        }
        baru.label=akar.querySelector(`[data-label-for="${item.id}"]`)
        const pindah=!lama||lama.tempat!==baru.tempat
        // Yang menang adalah neracanya: benda di piringan tetap tenang supaya lengannya sungguh diam mendatar.
        if(item.mood==='win'&&baru.tempat!=='meja')M.gerak.hentikan(b.badan)
        if(pindah&&lama)lepaskan(lama,b)
        aktif.push(b)
        const geser=!pindah&&(abs((lama.lx||0)-(baru.lx||0))>.01||abs((lama.ly||0)-(baru.ly||0))>.01||abs(lama.s-baru.s)>.005)
        if(langsung||!lama){
          Object.assign(o,baru,{duduk:true});data.set(b,o)
          M.gerak.hentikan(b.g);M.gerak.hentikan(b.badan)
          titik(o,b.g.position);b.g.scale.setScalar(o.s);b.g.rotation.set(0,o.hadap,0);b.badan.position.y=0;b.badan.rotation.set(0,0,0);b.badan.scale.setScalar(1)
        }else if(pindah){Object.assign(o,baru);terbang(b,o)}
        else if(geser&&o.duduk){
          const {lx,ly,s}=o
          Object.assign(o,baru)
          M.gerak.dari(.36,k=>{o.lx=lx+(baru.lx-lx)*k;o.ly=ly+(baru.ly-ly)*k;b.g.scale.setScalar(s+(baru.s-s)*k);tenang=false},{atas:b.g,ease:'lenting'})
        }else Object.assign(o,baru)
      }
      taruhan.forEach((_,i)=>{const di=P.lantai(PETAK[taruhan.length][i],5.96,meja.position.y+.02,0,v);tatakan[i].position.set(di.x,.02,0);tatakan[i].scale.setScalar(skalaMeja);tatakan[i].visible=true})
      for(let i=taruhan.length;i<4;i++)tatakan[i].visible=false
      if(rak.visible!==(n===4)){
        rak.visible=n===4
        if(n===4&&!langsung){M.bunyi('letak',{bahan:'kayu',kuat:.5});M.gerak.dari(.34,k=>{rak.rotation.x=-1.4*(1-k)},{ease:'lenting',atas:rak})}else rak.rotation.x=0
      }
      kosong=!n
      aturTuju()
      if(langsung){
        rig.phi.loncat(rig.phi.tuju)
        for(const o of [kiri,kanan]){o.miring.loncat(0);o.condong.loncat(0)}
        pasang();periksaPas()
      }else tempelAngka()
      langsung=false
      tenang=false
    },
    /** Semua perpindahan dihitung di `tampil`, sesudah letak setiap benda diketahui. */
    pindah(b,t,{pulang}){
      const o=data.get(b)
      if(pulang&&o&&!M.diam){o.duduk=false;terbang(b,o)}
      else if(pulang&&o){o.duduk=true;titik(o,b.g.position);b.g.scale.setScalar(o.s);b.g.rotation.set(0,o.hadap,0);aturTuju();rig.phi.loncat(rig.phi.tuju);pasang()}
      return true
    },
    angkat(b){const o=data.get(b);if(o){M.gerak.hentikan(b.g);lepaskan(o,b);if(M.diam){rig.phi.loncat(rig.phi.tuju);pasang()}}}
  }
  return L
}

/** Galangan di kejauhan: kubah teropong di kiri, kapal langit yang masih berusuk dan dereknya di kanan. */
function galangan(M){
  const S=perakit(M,{ao:false}),I=[pulau(5,{biji:14,tinggi:()=>.6,dalam:7}),pulau(4.4,{biji:22,tinggi:()=>.6,dalam:6})]
  S.di({x:-15.5,z:-34,y:-5.2,s:1.25,ry:.5},r=>{
    r.pasang('rumput',I[0].atas,{warna:'#7e8a5a'});r.pasang('batuKarang',I[0].tebing,{warna:'#8b7488'})
    r.pasang('bata',tabung(2.5,2.4,2.5,{sisi:30,r:.05}),{y:.6,warna:'#ecdcc6'})
    r.pasang('ubin',tabung(2.48,2.48,.42,{sisi:30,r:0}),{y:2.45,bahan:{skala:.6}})
    r.pasang('marmer',cincin(2.5,.13,{sisi:34,ruas:7}),{y:3.02})
    r.pasang('tembaga',bola(2.42,{sisi:34,busur:PI/2}),{y:.68,sy:1,warna:'#5f9c97',bahan:{logam:.35}})
    // Celah kubah dan moncong teropong yang mengarah ke bulan.
    r.pasang('kayuGelap',kotak(.86,2.2,.6,{r:.05}),{x:1.05,y:3.5,z:1.55,ry:.6,rx:-.62,warna:'#38263a'})
    r.di({x:1.15,y:3.9,z:1.7,ry:.6,rx:.95},q=>{q.pasang('kuningan',tabung(.42,.36,2.3,{sisi:18}));q.pasang('besi',tabung(.46,.46,.22,{sisi:18}),{y:2.2})})
    for(let i=0;i<5;i++)r.pasang('lampu',kotak(.3,.62,.1,{r:.03}),{x:2.46*sin(-.9+i*.5),z:2.46*cos(-.9+i*.5),y:1.2,ry:-.9+i*.5,bahan:{terang:2.2}})
    p.pohon(r,{x:-3.3,z:1.4,y:.6,s:1.3,jenis:'cemara',warna:'#50705c'});p.pohon(r,{x:3.6,z:.4,y:.6,s:1.1,jenis:'cemara',warna:'#50705c'})
  })
  S.di({x:16,z:-37,y:-5.4,s:1.35,ry:-.45},r=>{
    r.pasang('rumput',I[1].atas,{warna:'#7e8a5a'});r.pasang('batuKarang',I[1].tebing,{warna:'#8b7488'})
    // Lunas dan rusuk kapal langit di atas penyangga.
    r.pasang('kayuTua',tali([[-3.2,2.9,0],[-2.6,1.7,0],[0,1.35,0],[2.5,1.7,0],[3.5,3.1,0]],{r:.13,sisi:7,ruas:22}),{warna:'#7d5238'})
    for(let i=0;i<9;i++){const X=-2.4+i*.6,l=1.25*(1-(X/3.4)**2)**.5,d=1.42+.045*X*X;r.pasang('kayu',tali([[X,2.95+.05*X*X,-l],[X,2,-l*.92],[X,d,0],[X,2,l*.92],[X,2.95+.05*X*X,l]],{r:.07,sisi:6,ruas:14}),{warna:'#b98352'})}
    for(const s of [-1,1])r.pasang('kayu',tali(Array.from({length:9},(_,i)=>{const X=-2.4+i*.6;return [X,2.95+.05*X*X,s*1.25*(1-(X/3.4)**2)**.5]}),{r:.08,sisi:6,ruas:20}),{warna:'#c08d5a'})
    for(const X of [-1.7,1.7])for(const s of [-1,1])r.pasang('kayuGelap',kotak(.16,1.7,.16,{r:.03,serat:'y'}),{x:X,z:s*1.1,y:.5,rx:-s*.32})
    // Derek kayu dengan beban tergantung lurus ke bawah.
    r.pasang('kayuTua',kotak(.3,7.4,.3,{r:.04,serat:'y'}),{x:3.4,z:-1.6,y:.5});r.pasang('kayuTua',kotak(6.4,.26,.26,{r:.04}),{x:1,z:-1.6,y:7.4,rz:.06})
    r.pasang('kayuTua',kotak(3.1,.18,.18,{r:.03}),{x:2.2,z:-1.6,y:6.4,rz:-.86});r.pasang('besi',tabung(.03,.03,3.2,{sisi:5,r:0}),{x:-1.6,z:-1.6,y:4.1});r.pasang('kayu',kotak(1.5,.16,.5,{r:.03}),{x:-1.6,z:-1.6,y:3.95})
    for(let i=0;i<3;i++)r.pasang('lampu',bola(.13,{sisi:8}),{x:3.4-i*2.4,z:-1.45,y:7.2-i*.12,bahan:{terang:2.6}})
    p.pohon(r,{x:-3.4,z:1,y:.6,s:1.1,jenis:'cemara',warna:'#50705c'})
  })
  const jauh=pulau(6,{biji:33,tinggi:(X,Z)=>1.4*exp(-(X*X+Z*Z)/9),dalam:8})
  for(const [X,Z,Y,s] of [[-46,-88,-9,2.4],[52,-96,-9,2.8],[30,-120,-8,2.2],[-26,-132,-8,2.4]])S.di({x:X,z:Z,y:Y,s},r=>{
    r.pasang('rumput',jauh.atas,{warna:'#7f7f68'});r.pasang('batuKarang',jauh.tebing,{warna:'#8d7890'})
    r.pasang('marmer',tabung(.8,.7,2.6,{sisi:14}),{y:1.6});r.pasang('genteng',kubah(.78,.9,{gembung:.5,sisi:16}),{y:4.2,warna:'#4f8d96'})
  })
  for(const m of S.jadi(M.adegan,{nama:'galangan',bayang:false}))m.layers.set(1)
}

/** Perahu langit kecil dari kayu dan kain, dengan lampu di haluannya. */
function perahuLangit(M,s){
  const g=new Group(),r=perakit(M,{ao:false})
  r.pasang('kayu',bola(1,{sisi:18,busur:PI/2}),{y:.5,rx:PI,sx:1.25,sy:.5,sz:.5,warna:'#b87a4a'})
  r.pasang('kuningan',cincin(1,.045,{sisi:26,ruas:5}),{y:-.045,sx:1.25,sz:.5})
  r.pasang('kayuTua',bubut([[.97,0],[0,0]],{sisi:18}),{y:-.06,sx:1.25,sz:.5})
  r.pasang('kayuGelap',tabung(.05,.035,1.9,{sisi:7}),{y:-.1})
  r.pasang('kain',pahat([[.08,.18],[.98,.2],[.7,.75],[.08,1.72]].map(([a,b])=>[a*s,b]),.03,{r:.006}),{warna:'#f6e2b6'})
  r.pasang('kain',pahat([[-.08,.3],[-.72,.26],[-.08,1.4]].map(([a,b])=>[a*s,b]),.03,{r:.006}),{warna:'#2f8088'})
  for(const x of [-1.14,1.14])r.pasang('lampu',bola(.1,{sisi:10}),{x,y:.12,bahan:{terang:4}})
  r.jadi(g,{nama:'perahu langit',diam:false,bayang:false})
  g.traverse(o=>o.layers.set(1))
  return g
}
