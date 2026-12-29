// E32 · Gerimis. Bengkel dan galeri pompa dalam satu balai yang atapnya terbuka separuh. Lantai sabaknya basah dan
// memantulkan jam enam puluh menit. Sekat membelah semua kotak sekaligus, lalu dua pompa mencari menit temunya.
import {Color,Group,Vector3} from '../../mesin/tiga.mjs'
import {TAU,bola,cincin,jepit,kotak,lembut,lengkungan,lingkaran,pahat,perakit,pulau,tabung,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatHujan} from '../../mesin/cuaca.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import naskah from '../e32.mjs'
import {BESI,PATINA,RONA,akhirBabak,alatTetap,aliran,daratan,deret,kejauhan,kincir,kudaKuda,langitHujan,papanAngka,percikan,pipa,rad,sela,talang,taman,tanahHidup,tanpaCermin} from '../dunia.mjs'

const {PI,sin,cos,min,max,abs,floor,ceil,round}=Math
const K=-11.5,ATAS=.6,LEBAR=4,DALAM=3.4,ZT=-.4,LOGAM={lapuk:[.2,.2,.7,.9]},CAT={2:'#3f83cf',3:'#ef8b3b',5:'#8d66cf'},TEPI='#c98a5a'
const JAM=[0,2.62,-.5],SISI=[-1,1],NADA=['#ffb640','#7fd8ff'],JALUR=[1.38,1.06],TALANG=[[0,2.05,-1.0],[0,1.98,-4],[.15,1.92,-11],[.4,1.86,-18.4]],RODA=[.4,-1.9,-22]
const diJam=(m,r,z=.09)=>({x:JAM[0]+r*sin(TAU*m/60),y:JAM[1]+r*cos(TAU*m/60),z:JAM[2]+z,rz:-TAU*m/60})

/** Titik n benda yang selega mungkin di bidang w × d. */
function petak(n,w,d){
  let b={s:-1}
  for(let c=1;c<=n;c++){const s=min(w/c,d/ceil(n/c));if(s>b.s+1e-6)b={s,c}}
  const c=b.c,R=ceil(n/c)
  return Array.from({length:n},(_,i)=>{const z=floor(i/c),m=min(c,n-z*c);return [((i%c)+.5-m/2)*min(w/c,.52),((z+.5)-R/2)*min(d/R,.52)]})
}
/** Letak kotak, dinding dan semua barang untuk satu susunan sekat. Pembagian kolom dan barisnya yang paling persegi. */
function bagan({belah,kotak:n,tiap,baki,mur,cincin}){
  let q
  for(let m=0;m<1<<belah.length;m++){
    let kx=1,kz=1
    belah.forEach((f,i)=>m>>i&1?kz*=f:kx*=f)
    const a=LEBAR/kx,b=DALAM/kz,s=max(a/b,b/a)
    if(!q||s<q.s-1e-6)q={s,kx,kz,m}
  }
  const {kx,kz,m}=q,sx=LEBAR/kx,sz=DALAM/kz,w=sx-.16,d=sz-.16,kotak=[],dinding=[]
  const warna=(k,banyak,F)=>{if(!k||k===banyak)return TEPI;let s=banyak;for(const f of F){s/=f;if(k%s===0)return CAT[f]}return TEPI},fx=belah.filter((_,i)=>!(m>>i&1)),fz=belah.filter((_,i)=>m>>i&1)
  for(let j=0;j<kz;j++)for(let i=0;i<kx;i++){
    const x=K+(i+.5)*sx-LEBAR/2,z=ZT+(j+.5)*sz-DALAM/2
    kotak.push({x,z,w,d})
    dinding.push({x,z:z-d/2,sx:w,warna:warna(j,kz,fz)},{x,z:z+d/2,sx:w,warna:warna(j+1,kz,fz)},{x:x-w/2,z,ry:PI/2,sx:d,warna:warna(i,kx,fx)},{x:x+w/2,z,ry:PI/2,sx:d,warna:warna(i+1,kx,fx)})
  }
  const N=mur+cincin,titik=[],y=ATAS+.045
  if(!belah.length){const g=petak(N,w-.1,d-.1);for(let i=0;i<N;i++){const [a,b]=g[(i*37+11)%N];titik.push([K+a,y,ZT+b])}}
  else{
    const total=tiap.mur+tiap.cincin||1,D=d-.12,dm=D*tiap.mur/total,A=petak(tiap.mur,w-.1,dm),B=petak(tiap.cincin,w-.1,D-dm),C=petak(baki.mur+baki.cincin,3.9,.62)
    for(const [banyak,per,G,geser,mulai] of [[mur,tiap.mur,A,-D/2+dm/2,0],[cincin,tiap.cincin,B,dm/2,baki.mur]])for(let i=0;i<banyak;i++){
      if(i<n*per){const k=kotak[i%n],[a,b]=G[floor(i/n)];titik.push([k.x+a,y,k.z+geser+b])}
      else{const [a,b]=C[mulai+i-n*per];titik.push([K+a,ATAS-.03,ZT+DALAM/2+.5+b])}
    }
  }
  return {kotak,dinding,titik}
}

export default function bangun(M,{selesai}){
  const sudah=selesai('E32'),{gerak}=M
  langitHujan(M,{zenit:'#40566a',tengah:'#93a9b8',ufuk:'#f2dcb8',matahari:{putar:122,angkat:37,warna:'#fbefdc',kuat:3.5},awan:{y:-10,tinggi:6.5},kabut:{jauh:.0085,warna:'#b2c2cd'}})
  M.aturAir({jenis:'lantai',y:.035,luas:1,kilap:.17});M.air.muka.scale.set(21.2,9.5,1);M.air.muka.position.set(-5.6,.035,.5)
  M.basah(.7)
  const T=tanahHidup(M),{tanah:karang}=daratan(M,T,[[pulau(9.9,{biji:5,tepi:.1,dalam:12,gelombang:.1}),.4,-.12,.8],[pulau(9.6,{biji:9,tepi:.1,dalam:12,gelombang:.1}),-11.6,-.12,.8]])
  const balai=(x,z)=>x>-16.4&&x<5.1&&z>-4.5&&z<5.3,tanah=(x,z)=>balai(x,z)?0:karang(x,z)

  // Balai: ubin sabak, lengkung bata, dan rusuk atap yang separuh terbuka ---------------------------------------
  const ubin=deret(M,R=>R.pasang('batu',kotak(1.1,.12,1.04,{r:.025}),{warna:'#ffffff',bahan:{lapuk:[.2,.05,0,.3]}}),171,{nama:'ubin'}),cat=new Color(),nada=['#3b4650','#45515c','#343e47','#4d5963']
  ubin.tata(Array.from({length:171},(_,i)=>({x:-15.68+(i%19)*1.12,y:-.11+.012*sin(i*7.3),z:-3.74+floor(i/19)*1.06})))
  for(let i=0;i<171;i++)ubin.daftar[0].setColorAt(i,cat.set(nada[(i*7+floor(i/19)*3)%4]))
  const W=perakit(M),A=perakit(M)
  W.pasang('batu',kotak(21.6,.2,.3,{r:.04}),{x:-5.6,y:-.12,z:5.35,warna:'#6d7a84'})
  for(const x of [-16,-12.6,-9.2,-5.8,-3.5,3.5]){
    W.pasang('bata',kotak(.72,4.6,.72,{r:.05}),{x,z:-4.2,warna:'#7f9196',bahan:{lapuk:[.8,.1,1,.5]}});W.pasang('marmer',kotak(.92,.16,.92,{r:.04}),{x,y:4.6,z:-4.2,warna:'#b9c0bd'})
    A.pasang('besi',tali([[x,4.7,-4.2],[x,6.2,-3.7],[x,7.3,-2.5],[x,7.8,-.7]],{r:.075,sisi:7,ruas:12}),{bahan:BESI})
  }
  for(const x of [-14.3,-10.9,-7.5])W.pasang('bata',lengkungan(2.4,3.3,.42,{bingkai:.3}),{x,z:-4.25,warna:'#8b9da1',bahan:{lapuk:[.8,.1,1,.5]}})
  for(const [y,z] of [[6.2,-3.7],[7.3,-2.5],[7.8,-.7]])A.pasang('besi',tali([[-16.1,y,z],[-3.4,y,z]],{r:.045,sisi:6,ruas:3}),{bahan:BESI})
  A.pasang('besi',cincin(3.5,.13,{sisi:40,ruas:8,busur:PI}).rotateX(-PI/2),{y:4.55,z:-4.2,bahan:BESI})
  talang(A,[[-16.2,4.95,-3.75],[-3.6,4.8,-3.75]],{r:.17,sambung:2.2})
  for(const x of [-13.2,-6.6])pipa(A,[[x,4.75,-3.7],[x,4.4,-3.72],[x,.1,-3.75]],{r:.11,sambung:2})
  // Meja servis: dudukan kotak, baki sisa, celah sekat, dan rak bertingkat.
  W.di({x:K},r=>{
    r.pasang('kayuTua',kotak(4.8,.16,5.7,{r:.03}),{y:ATAS-.22,z:.05,warna:'#7a5f48'})
    for(const x of SISI)for(const z of [-2.5,2.5])r.pasang('besi',kotak(.2,ATAS-.2,.2,{r:.03}),{x:x*2.1,z,bahan:BESI})
    r.pasang('kuninganTempa',kotak(LEBAR+.22,.07,DALAM+.2,{r:.02}),{y:ATAS-.075,z:ZT,warna:'#8b6a4a'})
    r.pasang('tembaga',kotak(4.2,.05,.76,{r:.02}),{y:ATAS-.07,z:ZT+DALAM/2+.5,warna:'#5f7f86',bahan:PATINA})
    for(const [x,z,l,ry] of [[0,1.4,4.2,0],[0,2.2,4.2,0],[-2.1,1.8,.8,PI/2],[2.1,1.8,.8,PI/2]])r.pasang('kuningan',kotak(l,.09,.05,{r:.015}),{x,y:ATAS-.05,z,ry,bahan:LOGAM})
    r.pasang('kayuGelap',kotak(3.9,.12,.42,{r:.03}),{y:ATAS-.06,z:2.56})
    for(const [y,z] of [[.42,3.42],[.04,4.08]])r.pasang('kayuTua',kotak(3.8,y,.6,{r:.02}),{x:.42,z:z+.04,warna:'#8a6a4a'})
  })
  p.krat(W,{x:K-3.6,z:-2.6,ry:.3});p.krat(W,{x:K-3.5,y:.7,z:-2.6,ry:.1,s:.7});p.tong(W,{x:K-2.95,z:-3.2});p.tong(W,{x:K+3.3,z:-3.1,s:1.1});p.tong(W,{x:K+3.9,z:-2.5,s:.9})
  // Galeri: panggung jam, meja kendali, dan bangku dudukan kotak servis.
  W.pasang('batu',kotak(6.9,.24,1.1,{r:.04}),{z:.1,warna:'#66727b'});W.pasang('kayuTua',kotak(6.5,.06,.5,{r:.02}),{y:.24,z:.42,warna:'#8a6a4a'})
  W.pasang('batu',kotak(3.3,.12,1.0,{r:.04}),{z:1.95,warna:'#66727b'})
  for(const s of SISI)A.pasang('besi',tali([[s*2.35,.2,-.6],[s*2.12,1.6,-.56],[s*2.02,2.62,-.54]],{r:.08,sisi:8,ruas:6}),{bahan:BESI})
  A.pasang('besi',kotak(4.9,.16,.34,{r:.03}),{y:.24,z:-.55,bahan:BESI})
  talang(A,TALANG,{r:.36,sambung:2.6});for(const [z,y] of [[-3.1,0],[-8.5,-6],[-14,-8]])kudaKuda(A,{x:.1,z,atas:1.62,bawah:y,lebar:.4})
  W.jadi(M.adegan,{nama:'balai'});A.jadi(M.adegan,{nama:'rangka'})

  // Jam enam puluh menit ---------------------------------------------------------------------------------------
  const J=perakit(M)
  J.di({x:JAM[0],y:JAM[1],z:JAM[2]},r=>{
    r.pasang('marmer',pahat(lingkaran(2,76),.1,{lubang:[lingkaran(.86,56)],r:.02}),{warna:'#f1e8d2',bahan:{lapuk:[.08,.1,.1,.3]}})
    for(const [j,t] of [[2,.075],[.86,.05]])r.pasang('kuningan',cincin(j,t,{sisi:68,ruas:8}).rotateX(PI/2),{z:-.04,bahan:LOGAM})
    for(let i=0;i<60;i++){const b=i%5===0;r.di({rz:-TAU*i/60},q=>q.pasang('kayuGelap',kotak(b?.042:.018,b?.14:.08,.02,{r:0}),{y:1.5,z:.055}))}
    for(let i=0;i<3;i++)r.pasang('besi',tabung(.018,.018,1.74,{sisi:6,r:0}).translate(0,-.87,0),{rz:i*PI/3,z:-.03,bahan:BESI})
    r.pasang('kuningan',tabung(.12,.12,.34,{sisi:18}).translate(0,-.17,0),{rx:PI/2,z:.06,bahan:LOGAM})
  })
  J.jadi(M.adegan,{nama:'jam'})
  for(let i=0;i<12;i++){const t=M.angka.tulisan(String(i*5),{tinggi:.25,warna:'#22384a'}),l=diJam(i*5,1.79,.062);t.position.set(l.x,l.y,l.z);t.layers.set(1);t.traverse(o=>o.layers.set(1));M.adegan.add(t)}
  const jarum=[[1.5,.13],[1.18,.15]].map(([panjang,l],i)=>{
    const g=new Group(),R=perakit(M,{ao:false})
    R.pasang('mainan',pahat([[-l/2,-.16],[l/2,-.16],[l*.42,panjang*.8],[0,panjang],[-l*.42,panjang*.8]],.035,{r:.008}),{warna:i?'#2f8fd6':'#e8872c'})
    R.jadi(g,{nama:'jarum',diam:false});g.position.set(JAM[0],JAM[1],JAM[2]+.16+.05*i);M.adegan.add(g);return g
  })
  const nyalaTanda=[deret(M,R=>R.pasang('lampu',bola(.105,{sisi:14}).translate(0,-.105,0),{warna:'#ffc861',bahan:{pancar:'#ff9a26',terang:1.7,tanpaBayang:true}}),12,{nama:'tanda satu',bayang:false}),
    deret(M,R=>R.pasang('lampu',pahat(lingkaran(.13,4),.12,{r:.02}),{warna:'#a7e6ff',bahan:{pancar:'#2f9fe8',terang:1.5,tanpaBayang:true}}),12,{nama:'tanda dua',bayang:false})]
  const temu=deret(M,R=>R.pasang('lampu',kotak(.34,.66,.04,{r:.015}),{warna:'#fff0b0',bahan:{pancar:'#ffcb45',terang:2.4,tanpaBayang:true}}),3,{nama:'lampu temu',bayang:false}),kilau=buatPendar(M,{jari:.9,warna:'#ffe08a',kuat:0});M.adegan.add(kilau)

  // Dua pompa angguk. Tembaganya kusam oleh debu sampai kotak servisnya datang ---------------------------------------
  const B=perakit(M),KUSAM={unik:true,lumut:PATINA.lumut,debu:'#9b917f',lapuk:[.45,1.35,.7,.9],lumutTinggi:.5}
  for(const s of SISI)B.di({x:s*2.5,z:-2.3},r=>{
    r.pasang('batu',tabung(1.12,1.0,.42,{sisi:10}),{warna:'#66727b'})
    r.pasang('tembaga',tabung(.46,.46,1.7,{sisi:22}),{x:s*1.36,y:.4,warna:'#cf7f4c',bahan:KUSAM});for(const y of [.6,1.9])r.pasang('kuningan',cincin(.47,.045,{sisi:24,ruas:7}),{x:s*1.36,y,bahan:KUSAM})
    for(const a of SISI)r.pasang('besi',tali([[s*a*.62,.4,.42],[s*a*.1,4.25,.12]],{r:.075,sisi:7,ruas:2}),{bahan:BESI}),r.pasang('besi',tali([[s*a*.62,.4,-.42],[s*a*.1,4.25,-.12]],{r:.075,sisi:7,ruas:2}),{bahan:BESI})
    r.pasang('tembaga',tali([[s*1.0,.75,.2],[s*.5,.7,.9],[0,.8,1.2],[0,1.4,1.2],[0,2.42,1.2]],{r:.13,sisi:12,ruas:16}),{warna:'#cf7f4c',bahan:KUSAM})
    r.pasang('tembaga',tabung(.2,.56,.36,{sisi:24}),{y:2.36,z:1.2,warna:'#cf7f4c',bahan:KUSAM});r.pasang('kuningan',cincin(.56,.04,{sisi:28,ruas:7}),{y:2.68,z:1.2,bahan:KUSAM})
  })
  const debu=B.jadi(M.adegan,{nama:'pompa'}).map(m=>m.material.userData.u).filter(u=>u&&u.uLapuk.value.y>1)
  const balok=SISI.map(s=>{
    const g=new Group(),R=perakit(M,{ao:false})
    R.pasang('besi',pahat([[-1.45,.03],[-.7,.2],[0,.3],[.7,.2],[1.45,.03],[1.45,-.1],[.7,-.18],[0,-.24],[-.7,-.18],[-1.45,-.1]],.2,{r:.025}),{warna:'#5b7f86'})
    R.pasang('kuningan',tabung(.15,.15,.36,{sisi:18}).translate(0,-.18,0),{rx:PI/2,bahan:LOGAM});R.pasang('mainan',kotak(.16,.3,.24,{r:.03}),{x:-s*.62,y:-.14,warna:s<0?'#e8872c':'#2f8fd6'})
    R.jadi(g,{nama:'balok angguk',diam:false});g.position.set(s*2.5,4.32,-2.3);M.adegan.add(g);return g
  })
  const batang=SISI.map(s=>{const g=new Group(),R=perakit(M,{ao:false});R.pasang('kuningan',tabung(.05,.05,2.3,{sisi:9}),{y:-2.3,bahan:LOGAM});R.jadi(g,{nama:'batang torak',diam:false});g.position.set(s*3.86,4.3,-2.3);M.adegan.add(g);return g})
  const lampuP=SISI.map((s,i)=>buatLampu(M,{di:[-s*1.36,.02,0],bentuk:bola(.2,{sisi:18}),warna:i?'#c9f0ff':'#ffe0a0',pancar:NADA[i],padam:'#5a6268',pendar:.95,terang:3.4,induk:balok[i]}))
  const papanMenit=papanAngka(M,{banyak:2,l:1.0,t:.56,tinggi:.46});papanMenit.tata(SISI.map(s=>({x:s*2.5,y:1.58,z:-.9})))
  for(const s of [0,1])M.adegan.add((()=>{const R=perakit(M,{ao:false}),g=new Group();R.pasang('mainan',kotak(1.08,.09,.06,{r:.02}),{x:SISI[s]*2.5,y:2.18,z:-.9,warna:s?'#2f8fd6':'#e8872c'});R.jadi(g,{nama:'pita papan'});return g})())
  const asal=SISI.map(s=>({x:s*2.5,y:2.62,z:-1.1,ry:s>0?PI:0}))
  const pancar=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[.02,.7,0],[.12,.95,0],[.26,.66,0],[.34,.02,0]],r:.13,banyak:2,cepat:5}),lengkung=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[.32,1.4,0],[1.25,2.5,0],[2.5,2.78,0]],r:.17,banyak:2,cepat:5.4})
  pancar.tata(asal);lengkung.tata(asal)
  const curah=aliran(M,{jenis:'jatuh',jalur:[[0,5.44,-1.1],[0,5.2,-1.1],[0,3.8,-1.1],[0,2.05,-1.1]],r:.3,cepat:6}),salur=aliran(M,{jalur:TALANG,r:.36,cepat:9}),ujung=aliran(M,{jenis:'jatuh',jalur:[[.4,1.8,-18.3],[.4,1.75,-18.9],[.4,.9,-19.5],[.4,-6,-19.7]],r:.36,cepat:8}),cipratan=percikan(M,{banyak:3,jari:.5})
  cipratan.tata([[0,2.0,-1.1],[-2.3,2.66,-1.1],[2.3,2.66,-1.1]])
  tanpaCermin([salur.mesh,ujung.mesh,cipratan.mesh])

  let ketuk=[0,0],menit=0,hidup=false,selang=[6,8]
  const angguk=(i,k)=>{const a=.17-.34*k;balok[i].rotation.z=SISI[i]*a;batang[i].position.y=4.32+1.36*sin(a)}
  const semburan=(o,i,lama)=>{const d=o.atur(i,1);gerak.jeda(lama).then(()=>o.atur(i,0));return d}
  function pukul(i){
    gerak.dari(.66,(_,t)=>{angguk(i,sin(PI*t));lampuP[i].pasang(.12+1.1*max(0,1-abs(t-.42)*2.6))},{ease:'rata',atas:balok[i]})
    semburan(pancar,i,.34);cipratan.atur(i+1,.6,{detik:.2});gerak.jeda(.6).then(()=>cipratan.atur(i+1,0));M.bunyi?.('ketuk',{bahan:'air',kuat:.4,nada:i?4:0})
  }
  /** Dua dorongan menjadi satu: kedua pancaran bertemu di atas jam lalu jatuh bersama ke talang. */
  function bersama(lama=1.1){
    pukul(0);pukul(1)
    const t=lengkung.panjang/5.4;semburan(lengkung,0,lama);semburan(lengkung,1,lama)
    gerak.jeda(t).then(()=>{semburan(curah,0,lama);cipratan.atur(0,1);M.percik(new Vector3(0,5.4,-1.1),{jumlah:16,jenis:'debu',warna:['#dff3ff','#ffffff'],sebar:1.3,naik:.7,umur:.7});gerak.jeda(lama+.4).then(()=>cipratan.atur(0,0))})
    salur.atur(0,.8,{tunda:t+.5});ujung.atur(0,1,{tunda:t+.6+salur.panjang/9})
    return t
  }
  const arah=(i,m)=>{jarum[i].rotation.z=-TAU*m/60}
  M.ambien((t,dt)=>{
    if(!hidup)return
    const a=floor(menit);menit+=min(dt,.1)/.2
    for(const i of [0,1])arah(i,menit)
    for(let m=a+1;m<=floor(menit);m++){const k=selang.map(s=>m%s===0);if(k[0]&&k[1])bersama();else for(const i of [0,1])if(k[i])pukul(i)}
  })
  const semua=s=>Array.from({length:floor(60/s)},(_,i)=>(i+1)*s)
  function tandai(b,awal){
    for(const i of [0,1]){
      const L=b.tanda[i].map(m=>diJam(m,JALUR[i])),baru=!awal&&L.length>nyalaTanda[i].letak.filter(Boolean).length
      nyalaTanda[i].letak.length=0;nyalaTanda[i].tata(L)
      if(baru)gerak.dari(.34,k=>nyalaTanda[i].satu(L.length-1,{...L.at(-1),s:k}),{ease:'lenting',atas:nyalaTanda[i]})
      papanMenit.ganti(i,b.menit[i])
    }
    const n=temu.daftar[0].count;temu.tata(b.lampu.map(m=>({...diJam(m,.89,.035)})))
    const l=b.lampu.at(-1)
    if(l){const q=diJam(l,1.22,.2);kilau.position.set(q.x,q.y,q.z);if(!awal&&b.lampu.length>n)M.bunyi?.('tanda',{kuat:.6})}
    kilau.material.uniforms.uKuat.value=l?1.1:0;kilau.visible=!!l
  }

  // Meja servis ------------------------------------------------------------------------------------------------
  const dinding=deret(M,R=>R.pasang('mainan',kotak(1,.24,.055,{r:.018}),{warna:'#ffffff'}),80,{nama:'sekat kotak'}),alas=deret(M,R=>R.pasang('kayu',kotak(1,.035,1,{r:0}),{warna:'#e0c39a'}),20,{nama:'alas kotak'})
  const mur=deret(M,R=>R.pasang('kuningan',pahat(lingkaran(.14,6),.1,{lubang:[lingkaran(.062,10)],r:.012,rebah:true}),{warna:'#f0b23e'}),40,{nama:'mur'}),cincinB=deret(M,R=>R.pasang('perak',cincin(.1,.036,{sisi:16,ruas:6}),{warna:'#dfe8ee'}),50,{nama:'cincin'})
  const papanMeja=papanAngka(M,{banyak:3,l:.86,t:.44,tinggi:.36});papanMeja.tata([-1,0,1].map(i=>({x:K+i*1.5+.2,y:ATAS-.04,z:-2.5,rx:-.35})))
  const ikon=perakit(M)
  for(const [i,f] of [r=>r.pasang('tembaga',kotak(.3,.22,.26,{r:.03}),{y:.05,warna:TEPI}),r=>r.pasang('kuningan',pahat(lingkaran(.17,6),.12,{lubang:[lingkaran(.075,12)],r:.015}),{y:.2,warna:'#f0b23e'}),r=>r.pasang('perak',cincin(.13,.045,{sisi:20,ruas:7}).rotateX(PI/2),{y:.2,warna:'#dfe8ee'})].entries())ikon.di({x:K+(i-1)*1.5-.46,y:ATAS-.04,z:-2.42},f)
  ikon.jadi(M.adegan,{nama:'ikon'})
  let kini=null,letakB=[],nMur=0
  const meja={},taruh=(i,q)=>{letakB[i]=q;const l={x:q[0],y:q[1],z:q[2],ry:i*1.7};i<nMur?mur.satu(i,l):cincinB.satu(i-nMur,l)}
  function diri(q,h){
    dinding.tata(q.dinding.map(l=>({...l,y:ATAS+.01,sy:max(.001,h)})));q.dinding.forEach((l,i)=>dinding.daftar[0].setColorAt(i,cat.set(l.warna)));dinding.daftar[0].instanceColor.needsUpdate=true
    alas.tata(q.kotak.map(k=>({x:k.x,y:ATAS,z:k.z,sx:k.w,sz:k.d})))
  }
  function belah(b,awal){
    const q=bagan(b),lama=kini,dari=letakB.slice()
    kini=q;papanMeja.ganti(0,b.kotak);papanMeja.ganti(1,b.tiap.mur);papanMeja.ganti(2,b.tiap.cincin)
    if(awal||!lama){
      gerak.hentikan(meja);nMur=b.mur;letakB=[]
      mur.tata(Array.from({length:b.mur},()=>({x:K})));cincinB.tata(Array.from({length:b.cincin},()=>({x:K})))
      diri(q,1);q.titik.forEach((t,i)=>taruh(i,t));for(const o of [mur,cincinB])o.daftar[0].computeBoundingSphere()
      return 0
    }
    const n=q.titik.length
    gerak.dari(1.1,(_,t)=>{
      t<.18?diri(lama,1-t/.18):diri(q,min(1,(t-.18)/.3))
      q.titik.forEach((a,i)=>{const o=dari[i],k=lembut(0,1,jepit((t-.14-.3*i/n)/.44));taruh(i,[o[0]+(a[0]-o[0])*k,o[1]+(a[1]-o[1])*k+.55*sin(k*PI),o[2]+(a[2]-o[2])*k])})
    },{ease:'rata',atas:meja})
    M.bunyi?.('ketuk',{bahan:'kayu',kuat:.6});if(b.baki.mur+b.baki.cincin)M.bunyi?.('koin',{tunda:.75,kuat:.5})
    return 1.1
  }
  // Kotak servis: ditutup di meja, naik ke gerobak, lalu satu untuk setiap dudukan.
  const servis=deret(M,R=>{R.pasang('tembaga',kotak(.36,.25,.32,{r:.03}),{warna:'#d08650'});R.pasang('kuningan',kotak(.385,.06,.345,{r:.015}),{y:.22,bahan:LOGAM});R.pasang('mainan',kotak(.12,.1,.02,{r:.01}),{y:.09,z:.162,warna:'#f3efe2'})},15,{nama:'kotak servis'}),dudukan=deret(M,R=>R.pasang('kuningan',cincin(.17,.03,{sisi:18,ruas:6}),{bahan:LOGAM}),15,{nama:'dudukan'})
  for(const m of servis.daftar)m.frustumCulled=false
  const gerobak=new Group(),GR=perakit(M,{ao:false});GR.pasang('kayuTua',kotak(2.1,.12,1.2,{r:.03}),{y:.28,warna:'#8a6a4a'})
  for(const x of SISI)for(const z of SISI)GR.pasang('besi',tabung(.2,.2,.09,{sisi:18}).rotateX(PI/2),{x:x*.72,y:.2,z:z*.62-.045,bahan:BESI})
  GR.pasang('kuningan',tali([[-1.0,.36,-.4],[-1.35,.95,-.4],[-1.35,.95,.4],[-1.0,.36,.4]],{r:.035,sisi:7,ruas:12}),{bahan:LOGAM});GR.jadi(gerobak,{nama:'gerobak',diam:false});M.adegan.add(gerobak)
  let n=12
  const diMeja=i=>{const k=kini.kotak[i];return {x:k.x,y:ATAS+.02,z:k.z,sx:k.w/.36,sy:1.05,sz:k.d/.32}},diGerobak=(i,x=gerobak.position.x)=>({x:x+(i%5-2)*.4,y:.4,z:gerobak.position.z+(floor(i/5)-1)*.37}),diDudukan=i=>({x:(i-(n-1)/2)*min(.6,6.1/n),y:.3,z:.42})
  const kosongkan=()=>{for(const o of [dinding,alas,mur,cincinB])o.tata([]);letakB=[]}
  const antara=(a,b,k,naik=0)=>{const c=(u,v)=>u+(v-u)*k;return {x:c(a.x,b.x),y:c(a.y,b.y)+naik*sin(k*PI),z:c(a.z,b.z),sx:c(a.sx||1,b.sx||1),sy:c(a.sy||1,b.sy||1),sz:c(a.sz||1,b.sz||1)}}
  const gosok=x=>{for(const u of debu)u.uLapuk.value.y=1.35-1.27*x;M.bangun(1)}
  function terpasang(){kosongkan();servis.tata(Array.from({length:n},(_,i)=>diDudukan(i)));gerobak.position.set(-5.3,0,3.5);gosok(1)}

  // Kincir yang masih bolong di ujung talang, dan pemandangan di sela gerimis --------------------------------------------
  const Q=perakit(M,{ao:false})
  kincir(Q,{r:3.6,tebal:.9,hilang:[1,2,3],pelat:[[5/12,1]],x:RODA[0],y:RODA[1],z:RODA[2]});Q.pasang('bata',kotak(2.4,9,1.5,{r:.06}),{x:RODA[0],y:-9.4,z:-24,warna:'#7f8f94'})
  tanpaCermin(Q.jadi(M.adegan,{nama:'kincir',bayang:false}));kejauhan(M,{selesai,tanpa:['kincir','karang2'],geser:[0,-2,0]})
  tanpaCermin(sela(M,{letak:[[-7,-3.5,-15,4.4],[7,-3.2,-14,4.2],[-3.6,-6.4,-20,4],[5,-6.6,-23,4.4],[13,-2,-6,4],[-22,-2,-8,4.5]],warna:'#dfe6ea',teduh:'#7487a0'}))
  buatHujan(M,{jumlah:900,luas:[16,12,16],laju:8.5,miring:.05,titik:r=>[r.antara(-15.5,4.6),.06,r.antara(-3.6,5)],percikan:110}).atur(.42)
  const hijau=taman(M,{T,luas:[-20,-8,10,10.4],tanah:karang,boleh:(x,z)=>!balai(x,z),urut:(x,z)=>min(1,(abs(x)+abs(z-5))/26),jumlah:420,biji:4})
  const Lk=perakit(M),lampu=[p.tiangLentera(Lk,{x:K-3.4,z:1.6,ry:.2,nyala:null}),p.tiangLentera(Lk,{x:-5.2,z:-2.9,ry:0,nyala:null})].map(di=>buatLampu(M,{di,s:.78,pendar:1,nyala:1}))
  Lk.jadi(M.adegan,{nama:'lentera'})
  const kendali=SISI.map(s=>alatTetap(M,'roda',{di:[s*1.36,.12,1.95],skala:.8,warna:s<0?'#e8a04a':'#6fb6e6'}))

  function mula(varian){
    const a=akhirBabak(naskah,'kotak',varian),b=akhirBabak(naskah,'irama',varian)
    n=a.kotak;selang=b.selang;hidup=false;menit=0;ketuk=[0,0]
    for(const o of [pancar,lengkung])for(const i of [0,1])o.pasang(i,0)
    curah.pasang(0,0);salur.pasang(0,0);ujung.pasang(0,0);for(const i of [0,1,2])cipratan.atur(i,0,{detik:0})
    for(const i of [0,1]){gerak.hentikan(balok[i]);angguk(i,0);lampuP[i].pasang(.12);arah(i,0);kendali[i].atur(0,0)}
    tandai({tanda:[[],[]],menit:[0,0],lampu:[]},true);gosok(0)
    kini=null;servis.tata([]);gerobak.position.set(K+4.1,0,2.6);dudukan.tata(Array.from({length:n},(_,i)=>diDudukan(i)))
    belah({...a,kotak:1,belah:[],tiap:{mur:a.mur,cincin:a.cincin},baki:{mur:0,cincin:0}},true);hijau.atur(sudah?1:0)
  }
  let langkahKini=0
  mula(0)
  const jalankan=b=>{hidup=true;menit=b.menit[0];tandai({tanda:selang.map(semua),menit:b.menit,lampu:semua(b.menit[0])},true);salur.pasang(0,.8);ujung.pasang(0,1)}

  const D={
    rona:RONA,pasca:{pajanan:1.06},suasana:'hujan',lantai:'batu',tanah,teduh:{pusat:new Vector3(-5.6,1,0),jari:13},
    titik:{
      bengkel:{di:[K-1.5,0,3.4],hadap:28,nama:'bengkel servis',tera:[K-.2,0,3.9,10],lipat:[K+5.3,1.0,-1.1,194],lipatJauh:true,kamera:{putar:16,angkat:15,titik:[[K+2.2,1,-1]]}},
      galeri:{di:[-2.5,0,1.35],hadap:22,nama:'galeri pompa',tera:[2.5,0,1.35,-22],lipat:[-5.6,1.3,-1.0,-12],lipatJauh:true,kamera:{putar:0,angkat:11,titik:[[0,4.7,-.6]],rebah:{putar:12},jelajah:{tegak:{putar:-60,angkat:17},rebah:{putar:-34,angkat:17}}},
        tanda:{titik:[[-3.2,0,1.6],[3.2,0,1.6],[0,5.6,-1]],putar:-6,angkat:7,longgar:1.04,rebah:{putar:10}}}
    },
    jalan:[['bengkel','galeri',[[-6,0,3.6]]]],
    peran:{'E32/kotak':{kila:[K-1.35,0,-3.15,8],tera:[K+1.3,0,-3.15,-8]}},
    tata({varian,langkah}){langkahKini=langkah;mula(varian)},
    babak:{
      'E32/kotak':{
        kamera:{putar:0,angkat:47,wadah:['rak','meja'],titik:[[K-2.3,.6,-2.6],[K+2.3,.6,-2.6],[K,1.05,-2.6],[K-2,0,5.5],[K+2.95,.2,3.6]],tegak:{titik:[[K-2.5,.6,-2.6],[K+2.5,.6,-2.6],[K,1.45,-3.1],[K,0,4.4],[K+3.25,.2,3.6]],longgar:1.02},rebah:{putar:9,angkat:46,longgar:1.02}},
        wadah:{meja:{slot:[-1.2,0,1.2].map(x=>[K+x,ATAS+.13,2.6,0,40])},rak:{slot:(i=>[K+.42+(i%3-1)*1.2,i<3?.6:.22,i<3?3.46:4.14,0,40])}},
        pasang:()=>({tampil:(r,{awal,baca})=>belah(baca,awal),
          beres(){kini.kotak.forEach((k,i)=>M.percik(new Vector3(k.x,ATAS+.3,k.z),{jumlah:5,jenis:'bintang',warna:['#ffe08a','#fff6dc'],sebar:.5,naik:.7,umur:.8,tunda:.06*i}));M.bunyi?.('berhasil',{kuat:.4});return gerak.jeda(.9)}})
      },
      'E32/irama':{
        kamera:{putar:0,angkat:15,wadah:['pompa1','pompa2'],titik:[[-2.95,.1,1.9],[2.95,.1,1.9],[-3.1,4.6,-1.6],[3.1,4.6,-1.6],[0,0,4.3]],tegak:{longgar:1.02},rebah:{putar:12,angkat:13,longgar:1.02}},
        alat:{pompa1:kendali[0].konfig,pompa2:kendali[1].konfig},
        pasang(){
          for(const k of kendali)k.g.visible=false
          let b
          return {lepas(){for(const k of kendali)k.g.visible=true},
            tampil(r,{awal,baca,s}){
              b=baca;tandai(b,awal)
              const kini=[s.a.pompa1,s.a.pompa2]
              for(const i of [0,1]){
                kendali[i].atur(0,0)
                if(awal){gerak.hentikan(jarum[i]);arah(i,b.menit[i])}
                else if(kini[i]!==ketuk[i]){const a=ketuk[i]*selang[i],c=b.menit[i];gerak.dari(.4,k=>arah(i,a+(c-a)*k),{ease:'lenting',atas:jarum[i]});if(kini[i]>ketuk[i])pukul(i)}
              }
              ketuk=kini
              return awal?0:.7
            },
            // Putar ulang dari menit nol: anak melihat semua nyala sampai keduanya bertemu.
            async beres(){
              const t=b.menit[0];let a=0
              await gerak.dari(t*.085,(_,k)=>{for(const i of [0,1])arah(i,k*t);for(;a<floor(k*t+1e-6);){a++;if(a<t)for(const i of [0,1])if(a%selang[i]===0)pukul(i)}},{ease:'rata',tunda:.2})
              M.kam.hentak(.05);M.bunyi?.('cipratan',{kuat:.8});await gerak.jeda(bersama(1.5)+.9)
            }}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const w=k.split('/')[1],soal=naskah.alur.find(l=>l.id===w)?.soal
      if(!soal)return
      const b=soal.baca(keadaan)
      if(w==='kotak'){if(langsung)langkahKini>2?terpasang():belah(b,true)}
      else{jalankan(b);langsung?hijau.atur(1):hijau.ke(1,3.6)}
    },
    perjalanan:{
      // Setiap kotak ditutup, naik gerobak, lalu mendapat dudukannya. Pompa yang diservis menjadi mengilap.
      async 'E32>galeri'({tokoh:{kila,tera}}){
        const I=Array.from({length:n},(_,i)=>i),G=D.titik.galeri,a=I.map(diMeja),b=I.map(i=>diGerobak(i))
        servis.tata(a);kosongkan();M.bunyi?.('kemas');M.kam.ikuti(kila,{putar:-18,angkat:20,jarak:9})
        const naik=(A,B,detik,geser)=>gerak.dari(detik,(_,t)=>I.forEach(i=>servis.satu(i,antara(A[i],B[i],lembut(0,1,jepit((t-geser*i/n)/(1-geser))),.8))),{ease:'rata'})
        const lari=[kila.jalan([[K+2.4,0,4.1],[-5,0,3.9],[-3,0,2.6],G.di],{cepat:3.1}),gerak.jeda(.4).then(()=>tera.jalan([[K+2.4,0,4.4],[-4,0,4.2],[1.6,0,3.5],G.tera.slice(0,3)],{cepat:3.2}))]
        await naik(a,b,1.2,.45);M.bunyi?.('mesin',{lama:2.4,kuat:.4})
        const x0=gerobak.position.x
        await gerak.dari(2.3,k=>{gerobak.position.x=x0+(-5.3-x0)*k;gerobak.position.z=2.6+.9*k;I.forEach(i=>servis.satu(i,diGerobak(i)))},{ease:'halus'})
        M.kam.bingkai([[-3.4,0,.6],[3.4,0,.6],[-3,4.6,-2],[3,4.6,-2]],{putar:-10,angkat:12});I.forEach(i=>i%2||M.bunyi?.('letak',{tunda:.3+1.3*i/n,kuat:.5}))
        gerak.dari(1.6,k=>gosok(k),{tunda:.8});await naik(I.map(i=>diGerobak(i)),I.map(diDudukan),1.9,.6)
        await Promise.all(lari);terpasang();kila.aturHadap(G.hadap*rad);tera.aturHadap(G.tera[3]*rad)
      }
    },
    adegan:{
      async 'E32/buka'(){M.kam.bingkai([[-3.3,0,.5],[3.3,0,.5],[0,5.2,-1]],{putar:-14,angkat:9,longgar:1.05});await gerak.jeda(.7)},
      async 'E32/buka:1'(){M.kam.bingkai([[K-2.3,.5,1.4],[K+2.3,.5,1.4],[K,1.3,-2.6]],{putar:14,angkat:34,longgar:1.04});await gerak.jeda(.6)},
      async 'E32/buka:2'({cerita}){cerita.bingkaiCerita()},
      async 'E32/tutup:2'(){M.kam.bingkai([[RODA[0]-3.9,-5.4,-22],[RODA[0]+3.9,2.6,-22]],{putar:16,angkat:7,longgar:1.06});await gerak.jeda(1)}
    },
    sentuhan:lampu.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
    uji:{belah,pukul,bersama,tandai}
  }
  return D
}
