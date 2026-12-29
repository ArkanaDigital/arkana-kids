// E13 · Perhentian pertama di Lingkar Kargo saat fajar. Lokomotif magnet di peron marmer yang masih basah oleh embun,
// gerbong lampu di belakangnya, lalu wesel tempat gerbong lain menunggu giliran disambung.
import {Group,Mesh,PlaneGeometry,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bola,bubut,cincin,bintang,pahat,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {kerikil} from '../../mesin/hias.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import {gumpalAwan} from '../../mesin/cuaca.mjs'
import {rad,cat,tanpaCermin,ronaKargo,langitKargo,taburBintang,kejauhan,relMagnet,sadelRel,peron,rusuk,menaraSinyal,tiangLampu,pot,lengkung,
  badanLokomotif,badanGerbong,stripMagnet,buatMeter,pelatAngka,slotJendela,landai,slotLandai,diLandai,gambarGerbong,tumpukan,isiAkhir} from '../dunia.mjs'

const {PI,sin,min,max,floor}=Math
const RUANG=['ratusan','puluhan','satuan'],REL=['relKubus','relBatang','relSel'],RUPA=['kubus','batang','sel']
// Sumbu rel, muka lambung, tempat lokomotif, tempat gerbong lampu, dan jalur simpang.
const ZR=-2.9,ZF=ZR+1.3,LX=-.5,WX=7.15,ZS=1.05,YR=-.42
const JL={y:1.95,t:2.24,z:1.3},JW={y:1.95,t:2.3,z:1.3}
const ruangL=[{x:-1.675,l:1.55,kolom:2,baris:3,px:.74,py:.74},{x:.18,l:1.76,kolom:2,baris:5,px:.86,py:.444,tutup:[9]},{x:1.86,l:1.2,kolom:2,baris:5,px:.56,py:.444,tutup:[9]}]
const ruangW=[{x:-2.36,l:1.42,kolom:2,baris:3,px:.68,py:.76},{x:.34,l:2.9,kolom:4,baris:5,px:.7,py:.456},{x:2.5,l:1.08,kolom:2,baris:5,px:.5,py:.456,tutup:[9]}]
const SUDUT=45*rad,SUDUT_W=40*rad,PAPAN=[2.72,3.0]
const pelatDi=(x,j)=>[x,j.y+j.t+.26,j.z+.03]
const xRel=i=>11.75+1.86*i,xSimpang=i=>12.35+1.86*i,LAYANG=.34
const AMBANG={y:.92,x:10.95}
const rakit4=(i)=>[floor(i/10)*2+i%10%2,floor(i%10/2)]

export default function bangun(M,{selesai}){
  langitKargo(M,{zenit:'#15317c',tengah:'#4777c6',ufuk:'#ffc293',bawah:'#c9c3a4',lebarUfuk:.13,bintang:4.5,nebula:['#ff7288','#a07cff'],awan:1.12,biji:4,
    matahari:{putar:-128,angkat:23,warna:'#ffdcae',kuat:4.8},cahayaLangit:1.25,
    planet:[{putar:17,angkat:9.6,jari:13,jenis:'gas',warna:['#f0c39a','#d18a72','#f8e2bd'],cincin:{dalam:1.35,luar:2.05,warna:'#ffe3b8',miring:1.2,guling:.35}}],
    kabut:{jauh:.0021,rendah:.0006,surut:.2,mulai:34,warna:'#e9d0c4',cahaya:'#ffdcae'}})
  taburBintang(M,{biji:9})
  const lantai=M.aturAir({jenis:'lantai',y:0,pusat:[-.75,1.65],petak:24,luas:6,kilap:.2})
  lantai.muka.scale.x=23.2/6
  kejauhan(M,{selesai,tanpa:'E13',rel:{x0:-20,x1:32,z:ZR,y:YR,R:40},tiang:{mulai:4,boleh:(x,z)=>z<ZR-1||x<-12.6||x>11.4}})

  // Stasiun --------------------------------------------------------------------------------------------------
  const R=perakit(M)
  peron(R,{x0:-12.4,x1:10.9,z0:-1.4,z1:4.6,petak:1.95,garis:.62,tiang:7.6})
  sadelRel(R,[[-20,YR,ZR],[32,YR,ZR]],{jarak:2.6})
  R.pasang('marmer',kotak(17,.3,1.5,{r:.05}),{x:2.6,y:-1.05,z:-5.55});R.pasang('bata',kotak(16.8,.9,1.3,{r:.05}),{x:2.6,y:-1.9,z:-5.55})
  for(const x of [-4.6,2.6,9.8])R.pasang('marmer',bubut([[1,0],[.6,6],[.5,15.2]],{sisi:8}),{x,y:-17,z:-5.55,warna:'#cbbfaa'})
  rusuk(R,{x0:-5,x1:10.2,jarak:2.53,z:-5.6,tinggi:8.1,maju:5.9,dasar:-.75})
  const sinyal=[...menaraSinyal(R,{x:-14.6,y:-1.2,z:-5.8,tinggi:7.4,ry:.5}),...menaraSinyal(R,{x:21.6,y:-1.6,z:-5.9,tinggi:7,ry:-.5})]
  for(const [x,z] of [[-14.6,-5.8],[21.6,-5.9]])R.pasang('marmer',bubut([[1.2,0],[.8,8],[.75,15.6]],{sisi:8}),{x,y:-17,z,warna:'#cbbfaa'})
  const tiangPeron=[[-6.9,-.86],[3.05,-1.0],[10.35,-.9]].flatMap(([x,z])=>tiangLampu(R,{x,z,tinggi:2.9}))
  pot(R,{x:-11.7,z:-.7,biji:3});pot(R,{x:4.0,z:4.1,biji:5})
  p.krat(R,{x:-9.9,z:-.72,ry:.2});p.krat(R,{x:-10.75,z:-.6,ry:-.15,s:.85});p.krat(R,{x:-10.2,y:.7,z:-.7,ry:-.35,s:.7});p.tong(R,{x:-9.05,z:-.75,s:.9})
  p.krat(R,{x:10.1,z:3.9,ry:.5,s:.9});p.tong(R,{x:9.2,z:4.05,s:.85})
  // Papan muat dari peron ke jendela kedua kendaraan.
  const geserX=(r,x)=>r.map(j=>({...j,x:j.x+x}))
  // Papannya lebih lebar daripada jendelanya: tiap muatan berjarak sedikitnya satu ujung jari, juga di layar kecil.
  const LL=geserX([{x:-1.87,l:1.72,kolom:2,px:.86},{x:.03,l:1.98,kolom:2,px:.96},{x:1.9,l:1.7,kolom:2,px:.86}],LX).map(j=>({...j,baris:3,py:.9}))
  const LW=geserX([{x:-2.52,l:1.72,kolom:2,px:.86},{x:.17,l:2.96,kolom:3,px:.97},{x:2.63,l:1.72,kolom:2,px:.86}],WX).map(j=>({...j,baris:3,py:.98}))
  const papanMuat=[[LL,JL,PAPAN[0],SUDUT],[LW,JW,PAPAN[1],SUDUT_W]].map(([j,k,panjang,sudut])=>{const g=new Group(),T=perakit(M);landai(T,j,{y:k.y-.02,z:ZF+.06,panjang,sudut});T.jadi(g,{nama:'papan muat',diam:false});M.adegan.add(g);return g})
  // Jalur simpang di sisi depan, dengan penyangga di ujungnya.
  const simpang=lengkung([[29,YR,ZR],[26,YR,ZR+.35],[23.4,YR,ZS-.5],[21.2,YR,ZS],[19,YR,ZS]],22)
  relMagnet(R,[...simpang,[11.25,YR,ZS]],{sadel:2.6})
  for(const x of [13.2,20.6])R.pasang('marmer',bubut([[1.05,0],[.6,6],[.42,16]],{sisi:8}),{x,y:-17,z:ZS,warna:'#cbbfaa'})
  R.pasang('cat',kotak(.2,.7,.9,{r:.05}),{x:11.3,y:YR,z:ZS,warna:cat.karat});for(const s of [-1,1])R.pasang('kuningan',tabung(.1,.12,.2,{sisi:12}).rotateZ(-PI/2),{x:11.4,y:YR+.42,z:ZS+s*.25})
  R.jadi(M.adegan,{nama:'stasiun'})

  // Kereta ----------------------------------------------------------------------------------------------------
  const kereta=new Group();M.adegan.add(kereta)
  const kendaraan=(x,isi)=>{const g=new Group(),G=perakit(M);isi(G);G.jadi(g,{nama:'kereta',diam:false});g.position.set(x,0,ZR);kereta.add(g);return g}
  const loko=kendaraan(LX,G=>{
    badanLokomotif(G,{ruang:ruangL,y:JL.y,t:JL.t,atas:4.7})
    for(const x of [.55,1.35])G.pasang('kuningan',tabung(.05,.05,.5,{sisi:7}),{x,y:4.62,z:1.02})
    for(const x of [-1.5,-.4])G.pasang('kuningan',tabung(.05,.05,.4,{sisi:7}),{x,y:4.62,z:1.05})
  })
  let titikAtap
  const gerbong=kendaraan(WX,G=>{
    titikAtap=badanGerbong(G,{ruang:ruangW,l:7,y:JW.y,t:JW.t,atas:4.8})
    // Corong penerima bola daya dan pipanya ke atap.
    G.pasang('tembaga',bubut([[.12,0],[.16,.1],[.34,.34],[.4,.36]],{sisi:18}).rotateZ(-PI/2),{x:3.5,y:AMBANG.y+.22})
    G.pasang('kuningan',cincin(.38,.035,{sisi:22,ruas:6}).rotateZ(-PI/2),{x:3.84,y:AMBANG.y+.22})
    G.pasang('tembaga',tali([[3.62,AMBANG.y+.3,0],[3.62,2.4,.1],[3.62,4.6,.1],[3.3,5.0,.1],[2.9,5.02,.1]],{r:.1,sisi:9,ruas:22}))
    for(const x of [2.75,3.4])G.pasang('kuningan',tabung(.05,.05,.4,{sisi:7}),{x:x-6.05,y:4.72,z:1.02})
  })
  // Pintu penukar: tabung berputar di antara ruang ratusan dan ruang puluhan.
  const pintu=new Group(),D=perakit(M,{ao:false})
  D.pasang('kuninganTempa',tabung(.23,.23,JW.t-.16,{sisi:18}));for(const y of [0,JW.t-.24])D.pasang('tembaga',tabung(.27,.27,.09,{sisi:18}),{y})
  for(let i=0;i<4;i++)D.di({ry:i*PI/2},r=>{r.pasang('cat',kotak(.17,1.5,.03,{r:.012}),{y:.34,z:.225,warna:cat.krem});for(let k=0;k<3;k++)r.pasang('kuningan',bintang(.075,.02,{r:.004}),{y:.62+k*.46,z:.25})})
  D.jadi(pintu,{nama:'pintu penukar',diam:false});pintu.position.set((ruangW[0].x+ruangW[0].l/2+ruangW[1].x-ruangW[1].l/2)/2,JW.y+.08,1.12);gerbong.add(pintu)

  const alur=[loko,gerbong].map((g,i)=>stripMagnet(M,{l:i?7:6.4,d:2.1,induk:g}))
  const jendela=[[loko,ruangL,JL],[gerbong,ruangW,JW]].map(([g,ruang,j])=>ruang.map(r=>{
    const m=new Mesh(new PlaneGeometry(r.l*1.06,j.t*1.04),M.pendar({warna:'#ffb04c',kuat:0}));m.position.set(r.x,j.y+j.t/2,j.z-.86);m.userData.tanpaPeta=true;m.renderOrder=1;g.add(m)
    const pelat=pelatAngka(M,{t:.44,l:.56});pelat.g.position.set(...pelatDi(r.x,j));g.add(tanpaCermin(pelat.g))
    return {n:0,pelat,atur(n,penuh,langsung){pelat.ganti(n);const b=n?.35+.75*min(1,n/penuh):0,a=m.material.uniforms.uKuat;if(langsung){M.gerak.hentikan(m);a.value=b}else{const c=a.value;if(c!==b)M.gerak.dari(.5,k=>{a.value=c+(b-c)*k;m.visible=a.value>.01},{atas:m})}m.visible=b>0||!langsung}}
  }))
  const jarum=[buatMeter(M,{jari:.92,maks:700}),buatMeter(M,{jari:.92,maks:700})]
  jarum[0].g.position.set(1.15,5.86,1.0);loko.add(jarum[0].g);jarum[1].g.position.set(-2.1,5.9,1.46);gerbong.add(jarum[1].g)
  const sasaran=[pelatAngka(M,{t:.66,l:1.5}),pelatAngka(M,{t:.6,l:1.36})]
  sasaran[0].g.position.set(-1.05,5.36,1.02);loko.add(sasaran[0].g)
  sasaran[1].g.position.set(-.15,5.3,1.46);gerbong.add(sasaran[1].g)
  for(const [i,s] of sasaran.entries()){const m=new Mesh(pahat([[-.13,.2],[.13,.2],[0,0]],.05,{r:.01}),M.bahan('mainan',{warna:'#2b9a9b',lapuk:[0,0,0,0]}));m.position.set(0,.36-.03*i,.02);s.g.add(m);tanpaCermin(s.g)}

  const muka=buatLampu(M,{di:[-5.2,2.56,0],bentuk:bola(.42,{sisi:20,pipih:1}).translate(0,-.42,0).scale(.3,1,1),pendar:2.4,terang:5.4,warna:'#fff0cf',pancar:'#ffc56e',induk:loko})
  const lentera=titikAtap.map(di=>buatLampu(M,{di,s:1.35,pendar:1.5,terang:5,induk:gerbong}))
  const lampuPeron=tiangPeron.map(di=>buatLampu(M,{di,s:.72,pendar:.9}))
  for(const l of [...lampuPeron,...lentera])tanpaCermin(l.g.children[1])
  const lampuSinyal=sinyal.map((di,i)=>buatLampu(M,{di,bentuk:tabung(.3,.3,.05,{sisi:22}).rotateX(PI/2),warna:i%2?'#b9fff0':'#ffd9b0',pancar:i%2?'#3fe0bb':'#ff8a3c',pendar:.9,terang:3,nyala:i%2?0:1}))

  // Soket yang copot: petak terakhir yang dipakai lokomotif, tetapi di sini hanya tinggal lubang dan kabelnya.
  const soket=[2,1,4].map(n=>{
    const g=new Group(),S=perakit(M,{ao:false}),r=ruangW[0],z=JW.z-.95
    for(let i=n;i<6;i++){
      const x=r.x+(i%2-.5)*r.px,y=JW.y+.02+(floor(i/2)+.5)*r.py
      if(i>n){S.pasang('kuninganTempa',kotak(r.px*.88,r.py*.84,.06,{r:.02}),{x,y:y-r.py*.42,z:z+.6});S.pasang('mainan',bintang(.17,.03,{r:.006}),{x,y,z:z+.64,warna:cat.krem});continue}
      S.pasang('besi',tabung(.24,.24,.05,{sisi:16}).rotateX(PI/2),{x,y,z:z+.05,warna:'#1d1a1c'})
      S.pasang('kuningan',cincin(.22,.035,{sisi:18,ruas:6}).rotateX(PI/2),{x:x+.1,y:y-.2,z:z+.34,rz:.6,ry:.5})
      for(const s of [-1,1])S.pasang('karet',tali([[x+s*.06,y+.04,z+.08],[x+s*.12,y-.02,z+.3],[x+s*.1+.06,y-.22,z+.36]],{r:.018,sisi:5,ruas:9}),{warna:s>0?'#c94b36':'#2f6f92'})
    }
    S.jadi(g,{nama:'soket copot',diam:false});gerbong.add(g)
    return g
  })

  // Gerbong yang menunggu, bola daya, dan gerbong kosong yang nanti tertinggal ------------------------------------
  const kosong=new Group(),K=perakit(M,{ao:false})
  gambarGerbong(K,{});K.pasang('karet',tali([[.75,.5,.2],[1.0,.2,.24],[1.1,-.02,.3]],{r:.03,sisi:5,ruas:9}))
  K.jadi(kosong,{nama:'gerbong kosong',diam:false});kosong.position.set(20.25,YR+.03,ZS);kosong.rotation.y=.02;M.adegan.add(kosong)
  const bolaDaya=new Group(),inti=new Mesh(bola(.23,{sisi:18}).translate(0,-.23,0),M.bahan('lampu',{warna:'#fff2c8',pancar:'#ffb63d',terang:3.6}))
  inti.userData.tanpaPeta=true;bolaDaya.add(inti,buatPendar(M,{jari:1.15,warna:'#ffb63d',kuat:.95}));bolaDaya.visible=false;M.adegan.add(bolaDaya)
  let gandengan=null
  const angkatan=[0,1,2,3].map(i=>{const g=new Group();for(const s of [-1,1]){const m=new Mesh(new PlaneGeometry(1.3,1).translate(0,.5,0).rotateX(PI).translate(0,1,0),M.pendar({warna:'#7ff0df',kuat:.95,pola:'sinar'}));m.position.z=s*.36;m.userData.tanpaPeta=true;m.renderOrder=6;g.add(m)}g.position.set(xRel(i),YR+.02,ZR);g.visible=false;kereta.add(tanpaCermin(g));return g})

  // Keadaan ----------------------------------------------------------------------------------------------------
  let butuh=305,urut=[],tumpuk={},hidup=0
  const kepul=(o,x,y,z,n=9)=>M.percik(o.localToWorld(new Vector3(x,y,z)),{jenis:'debu',jumlah:n,sebar:.5,naik:1.9,umur:1.1,ukuran:2.1,warna:['#ffffff','#f3ece2','#ffe9cf']})
  function aturDaya(i,{daya=0,angka=[0,0,0]},langsung){
    jarum[i].atur(daya,langsung)
    ;[9,i?20:9,9].forEach((penuh,k)=>jendela[i][k].atur(angka[k],k?penuh:5,langsung))
    const n=min(1,daya/butuh)
    alur[i].atur(daya===butuh?1:.62*n,{detik:langsung?0:.7})
    if(i)lentera.forEach((l,k)=>l.atur(daya===butuh?1:(k+1)*butuh<=daya*5?.55:0,{detik:langsung?0:.4,tunda:langsung?0:k*.06}))
  }
  function hidupkan(i,langsung){
    const g=i?gerbong:loko
    hidup=max(hidup,i+1)
    if(langsung){g.position.y=.14;if(!i)muka.atur(1,{detik:0});return}
    M.gerak.dari(1.1,k=>{g.position.y=.14*k},{ease:'lenting',atas:g})
    M.bunyi?.('mesin',{bahan:'logam',kuat:.8});M.kam.hentak(.03)
    for(let k=0;k<5;k++)M.percik(new Vector3(g.position.x-2.6+k*1.3,.02,ZF+.1),{jenis:'debu',jumlah:3,sebar:1,naik:.4,umur:.7,tunda:k*.05})
    if(!i){muka.atur(1,{tunda:.3});kepul(loko,-2.3,5.7,0,12)}
  }
  /** Papan muat masuk ke celah di lantai peron supaya kereta terlihat utuh saat berangkat. */
  const lipatPapan=(n,detik=0)=>papanMuat.forEach((g,i)=>{const a=i?SUDUT_W:SUDUT,l=PAPAN[i],pakai=k=>{g.position.set(0,-l*Math.sin(a)*k,l*Math.cos(a)*k);g.visible=k<.98};if(!detik){M.gerak.hentikan(g);pakai(n);return}const lalu=g.visible?-g.position.y/l/Math.sin(a):1;g.visible=true;M.gerak.dari(detik,k=>pakai(lalu+(n-lalu)*k),{atas:g,ease:'masuk',tunda:i*.12})})
  const taruh=(nama,daftar,induk)=>{tumpuk[nama]?.lepas();tumpuk[nama]=daftar?tumpukan(M,daftar,induk):null}
  const isiKendaraan=(i,keadaan)=>{
    const ruang=i?ruangW:ruangL,j=i?JW:JL,skala=i?SKW:SKL
    taruh('ruang'+i,RUANG.flatMap((w,k)=>isiAkhir(keadaan,w).map((rupa,n)=>({rupa,di:slotRuang(ruang[k],j,i&&k===1)(n),skala:skala[RUPA.indexOf(rupa)]}))),i?gerbong:loko)
    taruh('sisa'+i,REL.flatMap((w,k)=>isiAkhir(keadaan,w).map((rupa,n)=>({rupa,di:slotJalur(i,k)(n),skala:skala[RUPA.indexOf(rupa)]}))),papanMuat[i])
  }
  // Letak benda ------------------------------------------------------------------------------------------------
  const SKL=[.76,.8,1.1],SKW=[.68,.66,1.05]
  const slotRuang=(r,j,dua)=>{const f=slotJendela(r,j);if(!dua)return f;return i=>{const [k,b]=rakit4(i);return [r.x+(k-1.5)*r.px+(k>1?.05:-.05),j.y+.025+b*r.py,j.z-.95*.52,0,0]}}
  const slotJalur=(i,k)=>{
    const j=(i?LW:LL)[k],o={y:(i?JW:JL).y-.02,z:ZF+.06,sudut:i?SUDUT_W:SUDUT}
    // Sembilan petak pertama lega untuk jari. Batang tambahan mengisi sela di antara barisnya.
    if(i&&k===1)return n=>{const [x,b]=n<9?[(n%3-1)*j.px,floor(n/3)]:[(((n-9)%4)-1.5)*.72,.5+floor((n-9)/4)];return diLandai(o)(j.x+x,.05+(b+.5)*j.py)}
    return slotLandai(j,o)
  }
  const keDunia=(f,x)=>i=>{const q=f(i);return [q[0]+x,q[1],q[2]+ZR,q[3],q[4]]}
  const letakMuatan=i=>({
    ...Object.fromEntries(RUANG.map((w,k)=>[w,{slot:keDunia(slotRuang((i?ruangW:ruangL)[k],i?JW:JL,i&&k===1),i?WX:LX),skala:(i?SKW:SKL)[k],soket:false}])),
    ...Object.fromEntries(REL.map((w,k)=>[w,{slot:slotJalur(i,k),skala:(i?SKW:SKL)[k],soket:false}]))
  })

  const yRel=id=>YR+.3+LAYANG*urut.indexOf(id),bolaDi=(x,y)=>new Vector3(x,y+1.17+.21,ZR)
  let putaran=0
  /** Bola menggelinding dari gerbong paling belakang. `b` hasil bacaan naskah, `susun[i]` id gerbong di petak i. */
  async function gelinding({mulai,henti,sebab},susun,penuh){
    const kali=++putaran,sah=()=>kali===putaran,g=bolaDaya
    M.gerak.hentikan(g)
    if(mulai<0){g.visible=false;return}
    const ke=(tuju,detik,ease='rata')=>{const a=g.position.clone(),d=tuju.x-a.x;return M.gerak.dari(detik,k=>{g.position.lerpVectors(a,tuju,k);inti.rotation.z=-g.position.x/.23},{ease,atas:g}).then(()=>d)}
    g.visible=true;g.position.copy(bolaDi(xRel(mulai)+.6,yRel(susun[mulai])))
    g.scale.setScalar(.01);M.bunyi?.('kemas',{kuat:.5})
    await M.gerak.ke(g,{ukuran:1},.22,{ease:'lenting'})
    for(let i=mulai;i>=henti&&sah();i--){
      const y=yRel(susun[i])
      await ke(bolaDi(xRel(i)-.62,y),i===mulai?.34:.22,i===mulai?'masuk':'rata')
      if(!sah())return
      if(i>henti){const a=g.position.clone(),b=bolaDi(xRel(i-1)+.62,yRel(susun[i-1]));M.bunyi?.('ketuk',{bahan:'logam',nada:4-(mulai-i)*2,kuat:.5});await M.gerak.dari(.2,k=>{g.position.lerpVectors(a,b,k);g.position.y=a.y+(b.y-a.y)*k*k},{ease:'rata',atas:g})}
    }
    if(!sah())return
    if(sebab==='sampai'){
      const a=g.position.clone(),b=new Vector3(WX+3.5,AMBANG.y+.22,ZR)
      await M.gerak.dari(.3,k=>{g.position.lerpVectors(a,b,k);g.position.y=a.y+(b.y-a.y)*k*k},{ease:'rata',atas:g})
      if(!sah())return
      g.visible=false;M.bunyi?.('dekat')
      for(let i=lentera.length-1;i>=0;i--){lentera[i].denyut(1);M.bunyi?.('ketuk',{bahan:'kaca',nada:8-i*2,kuat:.45});await M.gerak.jeda(.13);if(!sah())return}
      muka.denyut(penuh?3:1)
    }else if(sebab==='tinggi'){
      M.bunyi?.('ketuk',{bahan:'logam',nada:-6});M.gerak.goyang(P1?.benda(susun[henti-1])||g,{kuat:.05,detik:.4,kali:2})
      const x=g.position.x;await M.gerak.dari(.7,(_,t)=>{g.position.x=x+.34*sin(t*PI)*(1-t*.55)},{ease:'rata',atas:g})
    }else{const x=g.position.x;M.bunyi?.('tolak',{kuat:.4});await M.gerak.dari(.9,(_,t)=>{g.position.x=x-.1*sin(t*PI*3)*(1-t)},{ease:'rata',atas:g})}
  }
  let P1=null
  const melayang=daftar=>angkatan.forEach((g,i)=>{const id=daftar?.[i];g.visible=!!id;if(id)g.scale.y=yRel(id)-YR+.02})
  function gandengkan(daftar){
    gandengan?.removeFromParent();gandengan=null
    melayang(daftar&&urut)
    if(!daftar)return
    const G=new Group(),S=perakit(M,{ao:false})
    daftar.forEach((x,i)=>{
      const y=yRel('gerbong'+x),h=M.angka.tulisan(String(x),{tinggi:.44,warna:'#23424c'})
      S.di({x:xRel(i),y},r=>{gambarGerbong(r,{nilai:x,isi:[floor(x/100),floor(x/10)%10,x%10]})})
      h.position.set(xRel(i),y+.8,.545);G.add(tanpaCermin(h))
      S.pasang('kuningan',tali([[xRel(i)-1.12,i?y+.5-LAYANG*.5:.75,0],[xRel(i)-.93,y+.36,0],[xRel(i)-.72,y+.5,0]],{r:.05,sisi:7,ruas:10}))
    })
    S.jadi(G,{nama:'gandengan',diam:false});G.position.z=ZR;kereta.add(G);gandengan=G
  }
  M.ambien(t=>{
    if(hidup>0&&!P1)loko.position.y=.14+.018*sin(t*1.6)
    if(hidup>1&&!P1)gerbong.position.y=.14+.018*sin(t*1.6-.8)
  })
  M.adegan.add(gumpalAwan(M,{jumlah:16,letak:r=>[r.antara(-46,56),r.antara(-13,-8),r.antara(-46,-9),r.antara(3,8)],warna:'#fff1e2',teduh:'#c7a9b8',pekat:.75}),
    kerikil(M,{jumlah:40,luas:[-12,3.6,10.6,4.4],tinggi:()=>0,besar:.5}))

  const butuhkan=v=>{butuh=[305,240,502][v];const g=[[530,305,350],[590,950,509,905],[427,274,472,247]][v];urut=[...g].sort((a,b)=>a-b).map(x=>'gerbong'+x)}
  const letakLoko=[LX-2.7,LX+2.7],letakGer=[WX-3.35,WX+3.3]
  const bingkai=([a,b],y)=>[[a,0,.35],[b,0,.35],[a,y,ZF],[b,y,ZF]]
  return {
    rona:ronaKargo,pasca:{pajanan:1.08,mekar:.12},suasana:'nebula',lantai:'batu',tanah:(x,z)=>x>-12.5&&x<11&&z>-1.5&&z<4.7?0:-19,
    teduh:{pusat:new Vector3(3,1,-1),jari:19},
    titik:{
      stasiun:{di:[-8.7,0,1.3],hadap:8,nama:'peron',lipat:[-9.3,1.1,-5.5,12],lipatJauh:true,kamera:{putar:-30,angkat:9,dekat:6,titik:[[-5.7,3.4,-2.9]],tegak:{putar:-24,angkat:9},rebah:{putar:-34,angkat:8}}},
      lokomotif:{di:[LX-.4,0,1.5],hadap:10,nama:'lokomotif',kamera:{putar:16,angkat:11,titik:[[LX+.2,6.2,-1.7],[LX-2.4,3,-1.7],[LX+2.4,3,-1.7]]}},
      gerbong:{di:[WX-.5,0,1.7],hadap:10,nama:'gerbong lampu',lipat:[WX+7.4,1.4,2.4,-150],lipatJauh:true,kamera:{putar:14,angkat:11,titik:[[WX-2.6,6.4,-1.7],[WX+1.2,5.6,-1.7]]}},
      wesel:{di:[9.85,0,1.35],hadap:40,nama:'rel bercabang',lipat:[14.2,2.6,-6.4,14],lipatJauh:true,kamera:{putar:28,angkat:12,titik:[[13.4,2.6,-2.9]],tegak:{putar:34,angkat:12}},
        tanda:{titik:[[8,3.5,-5],[17,3.5,-5],[8,13,-5],[17,13,-5]],putar:18,angkat:5}}
    },
    jalan:[['stasiun','lokomotif',[[-5.2,0,1.4]]],['lokomotif','gerbong',[[3.05,0,1.5]],'E13/panel'],['gerbong','wesel',[],'E13/pintu']],
    peran:{
      'E13/panel':{kila:[3.45,0,.6,-32],tera:[4.65,0,1.5,-36],lipat:false},
      'E13/panel:tutup':{kila:[LX-1.1,0,1.75,24],tera:[LX+.5,0,1.7,-6],lipat:false},
      'E13/pintu':{kila:[2.55,0,.5,32],tera:[2.45,0,1.8,28]},
      'E13/pintu:tutup':{kila:[WX-1.3,0,1.8,24],tera:[WX+.4,0,1.75,-6]},
      'E13/gandeng':{kila:[10.1,0,.35,58],tera:[9.7,0,1.6,56]}
    },
    tata({varian}){
      butuhkan(varian%3);hidup=0;putaran++
      kereta.position.set(0,0,0);lipatPapan(0);loko.position.y=gerbong.position.y=0
      for(const i of [0,1]){aturDaya(i,{},true);jarum[i].tanda(butuh);sasaran[i].ganti(butuh);taruh('ruang'+i,null);taruh('sisa'+i,null)}
      soket.forEach((g,i)=>{g.visible=i===varian%3})
      muka.atur(0,{detik:0});lampuPeron.forEach(l=>l.atur(0,{detik:0}))
      bolaDaya.visible=false;gandengkan(null)
    },
    babak:{
      'E13/panel':()=>({
        kamera:{putar:10,angkat:15,titik:bingkai(letakLoko,6.7),tegak:{putar:5,angkat:17},rebah:{putar:12,angkat:13}},
        wadah:letakMuatan(0),
        pasang(P){
          P1=P;let lalu=0
          for(const w of RUANG)P.ikut(w,loko)
          return {tampil(r,{awal,baca}){
            aturDaya(0,baca,awal)
            if(!awal&&baca.beda>0&&baca.daya>lalu){M.bunyi?.('padam',{kuat:.8});for(let k=0;k<3;k++)M.gerak.jeda(k*.22).then(()=>kepul(loko,-2.3,5.7,0));M.gerak.goyang(jarum[0].g,{kuat:.06,detik:.7,kali:6})}
            else if(!awal&&baca.daya>lalu)M.gerak.goyang(loko,{kuat:.006+.01*min(1,(baca.daya-lalu)/300),detik:.5,kali:3,sumbu:'x'})
            const lama=baca.daya===lalu?0:baca.beda>0?.9:.65
            lalu=baca.daya
            return lama
          },beres(){hidupkan(0)},lepas(){P1=null}}
        }
      }),
      'E13/pintu':()=>({
        kamera:{putar:8,angkat:20,titik:bingkai(letakGer,6.8),tegak:{putar:4,angkat:23},rebah:{putar:10,angkat:18}},
        wadah:letakMuatan(1),
        pasang(P){
          P1=P;let lalu=0
          for(const w of RUANG)P.ikut(w,gerbong)
          return {tampil(r,{awal,baca,kejadian}){
            aturDaya(1,baca,awal)
            const tukar=kejadian.find(e=>e.jenis==='buka'||e.jenis==='kemas')
            if(tukar&&!awal){
              const a=pintu.rotation.y,b=(tukar.jenis==='buka'?1:-1)*PI*2
              M.bunyi?.('putar',{kuat:.9});M.gerak.dari(.9,k=>{pintu.rotation.y=a+b*k},{ease:'halus',atas:pintu}).then(()=>{pintu.rotation.y=0})
              M.percik(gerbong.localToWorld(pintu.position.clone().add(new Vector3(0,1.1,.3))),{jumlah:16,sebar:1.2,naik:1.6})
            }
            if(!awal&&baca.beda>0&&baca.daya>lalu){M.bunyi?.('padam',{kuat:.7});lentera.forEach((l,k)=>M.gerak.jeda(k*.05).then(()=>l.denyut(3)));M.gerak.goyang(jarum[1].g,{kuat:.06,detik:.7,kali:6})}
            const lama=tukar?1:baca.daya===lalu?0:baca.beda>0?.9:.65
            lalu=baca.daya
            return lama
          },beres(){hidupkan(1)},lepas(){P1=null}}
        }
      }),
      'E13/gandeng':({def})=>{
        const n=def.wadah.rel.muat,akhir=xRel(n-1)
        return {
          kamera:{putar:24,angkat:24,titik:[[10.7,0,ZR],[akhir+.9,2.4,ZR],[xSimpang(n-1)+.9,-.3,ZS+.6],[11.4,-.3,ZS+.6]],tegak:{putar:26,angkat:22},rebah:{putar:22,angkat:17}},
          wadah:{rel:{slot:(i,r,id)=>[xRel(i),id?yRel(id):YR+.3,ZR],soket:true},simpang:{slot:i=>[xSimpang(i),YR+.05,ZS],soket:true}},
          pasang(P){
            P1=P
            const baris=r=>Array.from({length:n},(_,i)=>r.pada('rel',i))
            return {tampil(r,{awal,baca}){
              const b=baris(r)
              melayang(b)
              if(awal||baca.mulai<0){putaran++;bolaDaya.visible=false;return}
              gelinding(baca,b,baca.sebab==='sampai'&&r.banyak('rel')===n)
              return .5+.42*(baca.mulai-baca.henti)+{sampai:1.15,tinggi:.35,sela:.3}[baca.sebab]
            },async beres(){await M.gerak.jeda(.4)},lepas(){P1=null}}
          }
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const n=k.split('/')[1]
      if(n==='panel'||n==='pintu'){
        const i=n==='pintu'?1:0,angka=RUANG.map(w=>isiAkhir(keadaan,w).length)
        isiKendaraan(i,keadaan);aturDaya(i,{daya:butuh,angka},langsung);hidupkan(i,langsung)
        if(!i)lampuPeron.forEach((l,j)=>l.atur(1,langsung?{detik:0}:{tunda:.5+j*.16}))
      }
      if(n==='gandeng'){putaran++;bolaDaya.visible=false;gandengkan(urut.map(x=>+x.slice(7)))}
    },
    adegan:{
      async 'E13/panel:buka:0'({tokoh,cerita}){
        // Kila mencoba menyalakan lampu depan sendirian. Lampunya hanya berkedip lemah lalu padam.
        cerita.bingkaiCerita('lokomotif')
        M.bunyi?.('nyala',{kuat:.5});tokoh.kila.aturCahaya(1.6)
        await muka.atur(.4,{detik:.8});await M.gerak.jeda(.3);await muka.atur(0,{detik:.9});M.bunyi?.('padam',{kuat:.4});tokoh.kila.aturCahaya(1)
      },
      async 'E13/panel:buka:1'({cerita}){cerita.babak?.bingkai()},
      async 'E13/panel:beres'(){
        // Dari depan: lampu depannya menyala dan seluruh lokomotif terangkat dari relnya.
        M.kam.bingkai([[LX-5.4,.2,-1.6],[LX-5.2,4.6,-3.6],[LX+2.4,.2,-1],[LX+1.2,6.6,-2]],{putar:-42,angkat:9,longgar:1.12,tegak:{putar:-50,angkat:9}})
        await M.gerak.jeda(1.1);M.bunyi?.('nyala');muka.denyut(1);await M.gerak.jeda(.8)
      },
      async 'E13/gandeng:beres'(){
        // Cahaya berlari dari gerbong paling belakang sampai ke lampu depan.
        M.kam.bingkai([[LX-5.4,.2,-1.6],[LX-5.2,4.8,-3.6],[xRel(urut.length-1)+.8,0,ZR],[WX,6,-2]],{putar:-52,angkat:12,longgar:1.06,tegak:{putar:-64,angkat:13}})
        await M.gerak.jeda(.7)
        for(let i=lentera.length-1;i>=0;i--){lentera[i].denyut(1);M.bunyi?.('ketuk',{bahan:'kaca',nada:8-i*2,kuat:.5});await M.gerak.jeda(.13)}
        M.bunyi?.('nyala');M.kam.hentak(.02);await muka.denyut(2)
      },
      async 'E13/tutup:0'(){
        M.kam.bingkai([[2,0,1.4],[13.4,-.4,1],[1,5.6,-2.9],[14,3.4,-2.9]],{putar:26,angkat:12,tegak:{putar:46,angkat:13}})
        await M.gerak.jeda(.3)
        M.bunyi?.('seret',{bahan:'kayu'});lipatPapan(1,.7)
        await M.gerak.jeda(.75)
        M.bunyi?.('mesin',{bahan:'logam'})
        await M.gerak.dari(2.8,k=>{kereta.position.x=-8*k},{ease:'halus',atas:kereta})
      },
      async 'E13/tutup:1'({tokoh}){
        M.kam.bingkai([[9.4,0,1.4],[9.4,1.6,1.4],[21.2,-.6,ZS],[21.2,2,ZS]],{putar:12,angkat:13,tegak:{putar:-52,angkat:14}})
        tokoh.tera.aturHadap?.(1.3);tokoh.kila.aturHadap?.(1.2)
        await M.gerak.jeda(.7);M.gerak.goyang(kosong,{kuat:.05,detik:.8,kali:2})
      },
      async 'E13/tutup:2'({cerita}){cerita.bingkaiCerita('wesel');lampuPeron.forEach((l,i)=>M.gerak.jeda(i*.12).then(()=>l.denyut(1)))}
    },
    sentuhan:[
      ...lampuPeron.map(l=>({di:l.titik,jari:.5,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      ...lampuSinyal.map(l=>({di:l.titik,jari:.8,saat(){l.nyala>.5?l.atur(0):l.atur(1);M.bunyi?.('ketuk',{bahan:'kaca'})}})),
      {di:[-9.9,.5,-.7],jari:.7,bunyi:['ketuk',{bahan:'kayu',nada:-4}],saat(){M.percik(new Vector3(-9.9,.9,-.4),{jenis:'debu',jumlah:6,sebar:.6,naik:.5})}},
      {di:[LX-2.3,5.6,ZR],jari:.8,bunyi:['padam',{kuat:.5}],saat(){kepul(loko,-2.3,5.7,0)}}
    ],
    uji:{kereta,loko,gerbong,aturDaya,hidupkan}
  }
}
