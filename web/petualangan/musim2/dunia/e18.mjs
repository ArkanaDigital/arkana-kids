// E18 · Stasiun kota di ujung rel, sore keemasan di atas marmer basah. Tiga urusan harus tepat sebelum kereta tiba:
// sambungan kabel antena, kembalian karcis, dan jam mercusuar.
import {Euler,Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bola,bubut,cincin,bintang,tali,pahat} from '../../mesin/bentuk.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {gumpalAwan} from '../../mesin/cuaca.mjs'
import {rad,cat,magnet,METER,tanpaCermin,ronaKargo,langitKargo,kejauhan,peron,pot,tiangLampu,relMagnet,cetakan,gambarGerbong,buatBaki,pelatAngka,gelar,ringkas} from '../dunia.mjs'
import {ukuran,rupiah,pukul} from '../e18.mjs'

const {PI,sin,cos,min,max,floor,abs,hypot,atan2,sign,SQRT1_2:ST}=Math
const XK=-12.5,XB=13.5,XM=2.2,ZM=-17,T=45*rad
const DAFTAR=[
  {celah:150,potong:[100,50,80,70,25,120],harga:3500,berangkat:515,ruas:[10,10,10,10]},
  {celah:235,potong:[200,35,100,135,90,45],harga:3800,berangkat:590,ruas:[10,10,5]},
  {celah:180,potong:[100,80,120,60,90,90],harga:6500,berangkat:820,ruas:[10,10,10,5]}
]
const meter=cm=>cm/100*METER,kabelDari=cm=>({rupa:'kabel',panjang:cm/100,label:ukuran(cm)})
/** Letak di papan miring 45°: u ke kanan, w dari bibir depan ke atas, h di atas papannya. */
const diPapan=(x0,y0,z0)=>(u,w,h=.04)=>[x0+u,y0+(w+h)*ST,z0-(w-h)*ST,0,45]
/** Lengkung halus lewat semua titik, diukur menurut panjangnya. */
function lintasan(titik){
  const N=titik.length-1,t=k=>titik[max(0,min(N,k))],c=[],l=[0]
  for(let i=0;i<=N*36;i++){const j=min(N-1,floor(i/36)),f=i/36-j;c.push([0,1,2].map(a=>{const [p,q,r,s]=[-1,0,1,2].map(k=>t(j+k)[a]);return q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*(q-r)+s-p)))}))}
  for(let i=1;i<c.length;i++)l.push(l[i-1]+hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1],c[i][2]-c[i-1][2]))
  const panjang=l[l.length-1],di=s=>{s=max(0,min(panjang,s));let i=1;while(i<l.length-1&&l[i]<s)i++;const f=(s-l[i-1])/(l[i]-l[i-1]);return c[i].map((v,k)=>c[i-1][k]+(v-c[i-1][k])*f)}
  return {panjang,di,arah(s){const a=di(s-.25),b=di(s+.25);return atan2(a[2]-b[2],b[0]-a[0])}}
}

export default function bangun(M,{selesai}){
  langitKargo(M,{zenit:'#2c62bd',tengah:'#93b4e4',ufuk:'#ffd9a0',bawah:'#dccfa9',lebarUfuk:.2,bintang:1,nebula:['#ff9c80','#f5b3c6'],awan:.5,biji:52,
    matahari:{putar:-56,angkat:21,warna:'#ffd59c',kuat:4.7},cahayaLangit:1.22,pantulTanah:'#d8c69e',
    planet:[{putar:-5.5,angkat:9.5,jari:16,jenis:'samudra',warna:['#3c8fd2','#2b62ad','#eef6ff'],bulan:[{jari:4,orbit:1.85,fase:.6,laju:.22,warna:'#f4e8d0',miring:1}],redup:.9}],
    kabut:{jauh:.0026,rendah:.0005,surut:.2,mulai:42,warna:'#e6dcc4',cahaya:'#ffe4b4'}})
  M.aturAir({jenis:'lantai',y:.012,pusat:[0,2],petak:24,luas:18,kilap:.42})
  kejauhan(M,{selesai,tanpa:'E18',rel:{x0:-52,x1:52,z:-60,y:1,R:44},tiang:{dasar:-18,jarak:18},lembah:{y:-21,pusat:[0,-46]},perhentianDi:[.1,.2,.32,.64,.78,0]})
  tanpaCermin(gumpalAwan(M,{jumlah:8,biji:12,letak:r=>[r.antara(-44,44),r.antara(-9,-5),r.antara(-44,-26),r.antara(3,6)],warna:'#fff4e0',teduh:'#c3bfd8',pekat:.75}))

  const R=perakit(M),papan=(x,y,z,l,d,warna)=>R.di({x,y,z,rx:T},r=>{
    r.pasang('cat',kotak(l,.1,d,{r:.02}),{y:-.1,z:-d/2,warna,bahan:{lapuk:[.06,.2,.4,.7]}})
    for(const s of [-1,1])r.pasang('kuningan',kotak(.1,.2,d+.1,{r:.03}),{x:s*l/2,y:-.12,z:-d/2});for(const q of [0,-d])r.pasang('kuningan',kotak(l+.1,.2,.1,{r:.03}),{y:-.12,z:q})
  })
  peron(R,{x0:-17.5,x1:18.5,z0:-3.8,z1:7.7,petak:2,garis:6.9,warna:['#ece3d2','#ddd2be','#f4eee2'],dasar:-18,tiang:9,biji:8})
  peron(R,{x0:-.4,x1:10.6,z0:-21.6,z1:-13.6,petak:2,garis:null,warna:['#e9dcc4','#dccbb0','#f2e8d6'],dasar:-18,tiang:5.5,biji:3})
  R.pasang('marmer',kotak(1.9,.24,10.2,{r:.03}),{x:8.2,y:-.26,z:-8.7,warna:'#e6dcc8'});for(const s of [-1,1]){R.pasang('kuningan',kotak(.07,.07,10,{r:0}),{x:8.2+s*.88,y:.74,z:-8.7});for(let i=0;i<7;i++)R.pasang('kuningan',tabung(.04,.035,.76,{sisi:6,r:0}),{x:8.2+s*.88,z:-4.2-i*1.5})}
  for(const x of [-16.6,-7.2,7.4,17.6])pot(R,{x,z:4.4,biji:x|0})
  const lampu=[[-6.4,-3],[9.2,3.2]].flatMap(([x,z])=>tiangLampu(R,{x,z,tinggi:2.9})).map(di=>buatLampu(M,{di,s:.72,pendar:.8}))

  // Jam ------------------------------------------------------------------------------------------------------------------
  const mukaJam=(j,x,y,z)=>{
    const g=new Group(),r=perakit(M,{ao:false}),c=q=>bubut(q,{sisi:44}).rotateX(PI/2)
    r.pasang('kuningan',c([[0,-.12],[j+.14,-.12],[j+.18,0],[j+.1,.13],[j,.06],[0,.06]]));r.pasang('marmer',c([[j,.065],[0,.065]]),{warna:'#fff8e6'});r.jadi(g,{nama:'muka jam',diam:false})
    const a=cetakan(M,{l:2*j,t:2*j,piksel:110,warna:'#2b3a4c'},k=>{for(let i=1;i<61;i++){const s=sin(i*TAU/60)*j,q=cos(i*TAU/60)*j,d=i%5?.93:.87;k.garis(s*.97,q*.97,s*d,q*d,i%5?.014:.04);if(i%5===0)k.huruf(String(i/5),s*.71,q*.71,j*.26)}})
    a.position.z=.09;g.add(a)
    const jarum=(t,l,w,zz)=>{const n=new Group();n.add(new Mesh(pahat([[-l/2,-.1],[l/2,-.1],[l*.3,t],[-l*.3,t]],.03,{r:.004}),M.bahan('mainan',{warna:w})));n.position.z=zz;g.add(n);return n}
    const jj=jarum(j*.5,j*.11,'#23303f',.12),jm=jarum(j*.82,j*.075,'#c94b36',.17)
    g.position.set(x,y,z);tanpaCermin(g);M.adegan.add(g)
    return {g,atur(n){jm.rotation.z=-TAU*(n%60)/60;jj.rotation.z=-TAU*(n%720)/720}}
  }
  // Menara jam kota dengan tiga lampu gerbang, satu untuk tiap urusan yang selesai.
  R.pasang('marmer',kotak(1.3,5.7,1.1,{r:.06}),{x:4.3,z:-2.7,warna:'#efe5d2'});R.pasang('marmer',kotak(1.8,.4,1.6,{r:.05}),{x:4.3,z:-2.7,warna:'#d9ccb4'});R.pasang('cat',kotak(2.7,2.7,1,{r:.2}),{x:4.3,y:5.6,z:-2.7,warna:cat.teal})
  R.pasang('genteng',bubut([[2,0],[1,.7],[.3,1.5],[0,2.2]],{sisi:4}).rotateY(PI/4),{x:4.3,y:8.25,z:-2.7,warna:'#b1573f'});R.pasang('kuningan',bintang(.26,.07,{r:.01}),{x:4.3,y:10.3,z:-2.7})
  R.pasang('cat',kotak(2.3,.56,.3,{r:.08}),{x:4.3,y:4.5,z:-2,warna:cat.gelap})
  const jamKota=mukaJam(1.1,4.3,6.95,-2.1),lampuGerbang=[-.72,0,.72].map(x=>buatLampu(M,{di:[4.3+x,4.62,-1.78],s:.66,pendar:.75,warna:'#d8ffe8',pancar:'#4fe08a',terang:4}))

  // Kereta, rel berkelok, dan mercusuar ketiga -------------------------------------------------------------------------------
  const J=lintasan([[-30,-.15,-15],[-20,-.15,-12.4],[-10,-.15,-8.8],[-3,-.15,-6.3],[2.3,-.15,-6.9],[3.1,-.15,-9.2],[-1,-.15,-10.8],[-4.2,-.15,-12.8],[-3,-.15,-16.6],[-2.6,-.15,-24]])
  const cari=f=>{let s=0;while(s<J.panjang&&!f(J.di(s)))s+=.05;return s},S0=cari(q=>q[0]>-1),S1=cari(q=>q[2]<-17.4)
  relMagnet(R,Array.from({length:61},(_,i)=>J.di(J.panjang*i/60)),{sadel:0});for(let i=1;i<9;i++){const [x,,z]=J.di(J.panjang*i/9);R.pasang('marmer',tabung(.44,.36,17,{sisi:8,r:0}),{x,y:-17.4,z,warna:'#cbbfaa'})}
  const kereta=[0,1,2].map(i=>{
    const g=new Group(),r=perakit(M,{ao:false})
    if(i)gambarGerbong(r,{nilai:0,isi:i>1?[0,4,6]:[2,3,0]})
    else{
      r.pasang('cat',kotak(1.9,.66,.9,{r:.16}),{y:.2,warna:cat.karat});r.pasang('cat',kotak(1.15,.46,.78,{r:.12}),{x:-.3,y:.82,warna:cat.krem});r.pasang('kuningan',kotak(1.94,.07,.94,{r:.02}),{y:.5})
      r.pasang('lampu',kotak(.9,.2,.8,{r:.02}),{x:-.26,y:.94,warna:'#ffeec2',bahan:{terang:1.3,tanpaBayang:true}});r.pasang('lampu',bola(.13,{sisi:12}),{x:.92,y:.3,warna:'#fff3cf',bahan:{terang:3,tanpaBayang:true}});r.pasang('lampu',kotak(1.6,.06,.5,{r:0}),{y:.12,warna:cat.magnet,bahan:magnet})
    }
    r.jadi(g,{nama:'kereta',diam:false});g.scale.setScalar(1.15);M.adegan.add(tanpaCermin(g));return g
  })
  let sK=0
  const aturKereta=s=>{sK=s;kereta.forEach((g,i)=>{const q=J.di(s-i*2.3);g.position.set(q[0],q[1]+.12,q[2]);g.rotation.y=J.arah(s-i*2.3)})}
  const batas=DAFTAR.map(({ruas})=>{const t=ruas.reduce((a,b)=>a+b),q=[S0];for(const n of ruas)q.push(q[q.length-1]+(S1-S0)*n/t);return q})
  const strip=batas.map(q=>q.slice(1).map((b,i)=>{const a=q[i],l=buatLampu(M,{di:[0,0,0],bentuk:tali(Array.from({length:12},(_,k)=>{const [x,y,z]=J.di(a+.2+(b-a-.4)*k/11);return [x,y+.36,z+.72]}),{r:.08,sisi:5,ruas:26}),pendar:0,warna:'#fff0c8',padam:i%2?'#7f9fb2':'#c98466',pancar:'#ffc45a',terang:4});tanpaCermin(l.g);return l}))
  const papanRuas=[0,1,2,3].map(()=>{const g=new Group(),r=perakit(M,{ao:false}),q=pelatAngka(M,{t:.86,l:1.15});r.pasang('kuningan',tabung(.07,.06,1.1,{sisi:8}));r.jadi(g,{nama:'tiang ruas',diam:false});q.g.position.y=1.5;g.add(q.g);tanpaCermin(g);M.adegan.add(g);return {g,ganti:q.ganti}})
  R.pasang('marmer',bubut([[2.3,-17],[1.8,-4],[1.55,0],[1.32,4.4],[1.22,5.6],[1.52,5.8],[1.52,6.05],[0,6.05]],{sisi:28}),{x:XM,z:ZM,warna:'#f2e8d6'})
  for(const [y,j] of [[.6,1.53],[4.4,1.33]]){R.pasang('cat',bubut([[j,0],[j+.02,0],[j-.02,.7],[j-.05,.7]],{sisi:28}),{x:XM,y,z:ZM,warna:cat.karat});for(const k of [0,1])R.pasang('kuningan',cincin(j+.02-.03*k,.045,{sisi:28,ruas:5}),{x:XM,y:y+k*.7,z:ZM})}
  for(let i=0;i<8;i++){const a=i*PI/4;R.pasang('tembaga',tali([[1.15*cos(a),6.05,1.15*sin(a)],[1.12*cos(a),6.9,1.12*sin(a)],[.6*cos(a),7.6,.6*sin(a)],[.05*cos(a),7.85,.05*sin(a)]],{r:.05,sisi:6,ruas:12}),{x:XM,z:ZM})}
  R.pasang('kuningan',cincin(1.14,.05,{sisi:28,ruas:6}),{x:XM,y:6.9,z:ZM});R.pasang('kuningan',bintang(.26,.06,{r:.01}),{x:XM,y:8.1,z:ZM})
  const jamMercu=mukaJam(.95,XM,2.95,ZM+1.6),mercu=buatLampu(M,{di:[XM,6.35,ZM],s:2.7,pendar:2.3,warna:'#fff3cf',pancar:'#ffc95e',terang:4.6});tanpaCermin(mercu.g)

  // Gerbong radio: papan kabel dan antenanya -----------------------------------------------------------------------------------
  papan(XK,.45,3.3,7.2,4.9,'#8f6a45');for(const s of [-1,1])R.pasang('cat',kotak(.2,3.4,.2,{r:.03}),{x:XK+s*3.4,z:0,warna:cat.krem})
  R.pasang('cat',kotak(7,3,2.1,{r:.35}),{x:XK,y:.35,z:-2.5,warna:cat.teal});R.pasang('cat',kotak(7.04,.36,2.14,{r:.05}),{x:XK,y:2.5,z:-2.5,warna:cat.krem});R.pasang('kuningan',kotak(6.4,.14,1.7,{r:.04}),{x:XK,y:3.32,z:-2.5});R.pasang('lampu',kotak(6,.06,1.2,{r:0}),{x:XK,y:.22,z:-2.5,warna:cat.magnet,bahan:magnet})
  const papanK=diPapan(XK,.45,3.3),antena=new Group();{const r=perakit(M,{ao:false});r.pasang('kuningan',tabung(.12,.07,3.5,{sisi:10}));for(let i=0;i<4;i++)r.pasang('tembaga',cincin(.62-.12*i,.05,{sisi:24,ruas:6}),{y:1.5+i*.55});r.pasang('besi',tabung(.24,.2,.3,{sisi:14}));r.jadi(antena,{nama:'antena',diam:false})}
  antena.position.set(XK+1.7,3.44,-2.5);M.adegan.add(antena);const lampuAntena=buatLampu(M,{induk:antena,di:[0,3.5,0],s:.8,pendar:1.1,warna:'#d6fff5',pancar:'#35d6b4'})
  const jepit=[-1,1].map(()=>{const g=new Group(),r=perakit(M,{ao:false});r.pasang('besi',kotak(.2,.42,.7,{r:.04}),{warna:cat.gelap});r.pasang('kuningan',kotak(.28,.1,.78,{r:.02}),{y:.4});r.jadi(g,{nama:'jepit kabel',diam:false});g.rotation.x=T;M.adegan.add(g);return {g,l:buatLampu(M,{induk:g,di:[0,.5,0],s:.6,pendar:.65,warna:'#d6fff5',pancar:'#35d6b4',terang:4})}})
  const merah=buatLampu(M,{induk:jepit[1].g,di:[0,.5,0],s:.62,pendar:.65,warna:'#ffd0b8',pancar:'#ff5a2c',terang:3.6,nyala:1})
  const mistar=cetakan(M,{l:7,t:.62,piksel:90,warna:'#fff3d6'},()=>{});{const [x,y,z]=papanK(0,3.5,.03);mistar.position.set(x,y,z);mistar.rotation.x=-T;M.adegan.add(mistar)}

  // Loket karcis dengan timbangan uang -----------------------------------------------------------------------------------------
  // Dindingnya dirakit terpisah tanpa bayangan sudut: keempat sudutnya menempel pada tiang, lantai, dan atap.
  perakit(M,{ao:false}).pasang('cat',kotak(7.8,6.3,.9,{r:.06}),{x:XB,z:-3,warna:cat.krem}).jadi(M.adegan,{nama:'dinding loket'});R.pasang('genteng',pahat([[-4.4,0],[4.4,0],[3.5,1.3],[-3.5,1.3]],2,{r:.04}),{x:XB,y:6.4,z:-3,warna:'#b1573f'});for(const s of [-1,1])R.pasang('cat',kotak(.3,6.4,.3,{r:.04}),{x:XB+s*3.85,z:-2.4,warna:cat.teal})
  R.pasang('cat',kotak(3.3,.9,.12,{r:.05}),{x:XB,y:6.62,z:-1.94,warna:cat.teal});{const m=cetakan(M,{l:3.1,t:.84,piksel:90,warna:'#fff3d6'},k=>k.huruf('LOKET',0,0,.66));m.position.set(XB,7.07,-1.86);M.adegan.add(m)}
  const kaki=(x,z,t)=>R.pasang('cat',kotak(.16,t,.16,{r:.03}),{x,z,warna:cat.gelap});for(const s of [-1,1]){kaki(XB+s*2.9,3,1.4);kaki(XB+s*2.9,1.9,2.4);kaki(XB-1.4+s*1.6,3.7,.8)}
  const kantong=buatBaki(M,{di:[XB-1.4,.4,4.5],miring:45,l:3.8,kolom:2,baris:1,px:1.8,pz:1.02,warna:cat.biru,batas:99,nomor:false}),papanL=diPapan(XB,1.36,3.4)
  papan(XB,1.36,3.4,6.3,2.16,'#8f6a45')
  const slotLaci=i=>papanL(i<5?[-2.1,-.68,.34,1.36,2.38][i]:(i-7)*1.04,i<5?1.58:.54)
  const YT=3.6,panci=[[XB-2.5,2.1,1,1.9,cat.teal],[XB+1.2,4.6,4,1.1,cat.karat]].map(([x,l,kolom,px,warna])=>{const b=buatBaki(M,{di:[x,YT,1.05],miring:45,l,kolom,baris:2,px,pz:1.02,lapis:.12,warna,batas:99,nomor:false}),r=perakit(M,{ao:false});for(const s of [-1,1])r.pasang('besi',tali([[s*l*.42,0,-2.1],[s*l*.2,.45,-2.5],[0,.75,-2.75]],{r:.035,sisi:5,ruas:6}));r.jadi(b.g,{nama:'rantai',diam:false});return b})
  const balok=new Group();{const r=perakit(M,{ao:false});r.pasang('kuningan',kotak(4.3,.2,.24,{r:.06}),{y:-.1});r.pasang('kuningan',bola(.24,{sisi:18}),{y:-.24});r.pasang('mainan',pahat([[-.16,0],[.16,0],[0,.62]],.08,{r:.01}),{y:.1,warna:'#e2553d'});r.jadi(balok,{nama:'lengan timbangan',diam:false})}
  balok.position.set(XB-.65,6.05,-1.4);M.adegan.add(balok);R.pasang('cat',kotak(.3,6,.3,{r:.05}),{x:XB-.65,z:-1.75,warna:cat.gelap})
  const pelatUang=(b,x)=>{const q=pelatAngka(M,{t:.52,l:1.75});q.g.position.set(x,.1,.3);q.g.rotation.x=-66*rad;b.g.add(q.g);return q},tBayar=pelatUang(panci[0],0),tHarga=pelatUang(panci[1],-1.15),tKembali=pelatUang(panci[1],1.15)
  let miring=0
  const aturTimbang=m=>{miring=m;panci[0].g.position.y=YT-.34*m;panci[1].g.position.y=YT+.34*m;balok.rotation.z=.13*m}
  const karcis=new Group();{const r=perakit(M,{ao:false});r.pasang('kertas',kotak(2,.04,1,{r:.02}),{warna:'#fff1cf'});r.pasang('mainan',bintang(.24,.03,{r:.004,rebah:true}),{x:-.66,y:.04,warna:'#e2553d'});r.jadi(karcis,{nama:'karcis',diam:false});const m=cetakan(M,{l:1.3,t:.6,piksel:120,warna:'#23424c'},k=>k.huruf('KARCIS',0,0,.32));m.rotation.x=-PI/2;m.position.set(.28,.06,0);karcis.add(m)}
  M.adegan.add(karcis)

  // Peti di kaki mercusuar: lensa retak dan gambar Bengkel Prisma.
  const peti=new Group(),tutupPeti=new Group(),isiPeti=new Group()
  {const r=perakit(M,{ao:false}),q=perakit(M,{ao:false}),l=perakit(M,{ao:false})
    r.pasang('kayu',kotak(1.8,.8,1.1,{r:.05}),{warna:'#9a6a40'});q.pasang('kayu',kotak(1.8,.24,1.1,{r:.06}),{z:.55,warna:'#8a5c36'});for(const s of [-1,1]){r.pasang('kuningan',kotak(.12,.84,1.14,{r:.02}),{x:s*.66});q.pasang('kuningan',kotak(.12,.27,1.14,{r:.02}),{x:s*.66,z:.55})}
    r.pasang('kuningan',bintang(.22,.05,{r:.006}),{y:.5,z:.58});r.jadi(peti,{nama:'peti',diam:false});q.jadi(tutupPeti,{nama:'tutup peti',diam:false})
    l.pasang('kuningan',cincin(.6,.08,{sisi:30,ruas:7}).rotateX(PI/2),{x:-.62,z:.34});l.pasang('es',tabung(.56,.56,.08,{sisi:28}).rotateX(PI/2),{x:-.62,z:.3,warna:'#bfe9f5'});for(const t of [[[-.36,.4],[-.1,.12],[-.2,-.1],[.06,-.42]],[[-.1,.12],[.2,.2],[.44,.06]]])l.pasang('cat',tali(t.map(([x,y])=>[x-.62,y,.4]),{r:.022,sisi:4,ruas:12}),{warna:'#35505c'})
    l.pasang('kertas',kotak(1.9,1.4,.05,{r:.02}),{x:.5,y:-.4,warna:'#fff1cf'});l.jadi(isiPeti,{nama:'isi peti',diam:false})
    const g=cetakan(M,{l:1.8,t:1.3,piksel:120,warna:'#3a3f55'},k=>{const b=(...t)=>t.slice(1).forEach((q,i)=>k.garis(...t[i],...q,.04));b([.02,-.3],[.02,.12],[.36,.4],[.7,.12],[.7,-.3],[.02,-.3]);b([.24,-.3],[.24,0],[.48,0],[.48,-.3]);b([-.5,-.02],[-.2,-.02]);b([-.2,-.24],[0,.16]);for(const y of [.3,.14,-.02])k.garis(.7,.2,.86,y,.03);k.huruf('Bengkel Prisma',0,-.5,.17)});g.position.set(.5,.3,.05);isiPeti.add(g)}
  tutupPeti.position.set(0,.8,-.55);peti.add(tutupPeti);peti.position.set(6.4,0,-17.4);peti.add(isiPeti);M.adegan.add(peti)
  const aturPeti=k=>{tutupPeti.rotation.x=-1.8*k;isiPeti.visible=k>.05;isiPeti.position.set(0,.3+1.3*k,.05);isiPeti.scale.setScalar(.5+.5*k)}
  const papanJam=pelatAngka(M,{t:.7,l:1.9}),papanMercu=pelatAngka(M,{t:.5,l:1.36});papanJam.g.position.set(2.4,2.35,1.5);papanMercu.g.position.set(-2.95,.3,4.75);papanMercu.g.rotation.x=-40*rad;for(const q of [papanJam,papanMercu])M.adegan.add(q.g)
  R.pasang('kuningan',tabung(.08,.07,2.05,{sisi:8}),{x:2.4,z:1.42});R.pasang('besi',tabung(.4,.34,.12,{sisi:18}),{x:2.4,z:1.42})
  for(const o of [antena,...jepit.map(j=>j.g),mistar,kantong.g,...panci.map(b=>b.g),balok,karcis,peti,papanJam.g,papanMercu.g,...[...lampu,...lampuGerbang].map(l=>l.g)])tanpaCermin(o)
  R.jadi(M.adegan,{nama:'stasiun kota'})

  // Keadaan --------------------------------------------------------------------------------------------------------------------
  let v=0,sisa=[],waktu=0
  const bersih=()=>{for(const q of sisa)q.lepas();sisa=[]},cm=id=>DAFTAR[v].potong[+String(id).replace(/\D/g,'')-1]||0
  const slotRak=i=>{const q=DAFTAR[v].potong,a=i-i%2,l=meter(q[a]),k=meter(q[a+1]),w=l+k+.6;return papanK(i%2?w/2-k/2:l/2-w/2,2.78-floor(i/2)*1.07)}
  const slotDuduk=(i,r,id)=>{const ada=r?.isi?.('dudukan')||[];return papanK(-meter(DAFTAR[v].celah)/2+meter(ada.slice(0,i).reduce((a,b)=>a+cm(b),0)+cm(id??ada[i])/2),4.25)}
  const kabelJadi=keadaan=>Object.entries(keadaan?.b||{}).filter(([,[w]])=>w==='dudukan').sort((a,b)=>a[1][1]-b[1][1]).map(([id])=>id)
  return {
    rona:{...ronaKargo,terang:[1.04,1.01,.96]},pasca:{pajanan:1.02,mekar:.13,vinyet:.25},suasana:'orbit',lantai:'batu',tanah:()=>0,
    teduh:{pusat:new Vector3(0,1,-3),jari:21},
    titik:{
      stasiun:{di:[-1.1,0,5.6],hadap:8,nama:'stasiun kota',tera:[1.1,0,5.7,-8],lipat:[-3,6.6,-11,-10],lipatJauh:true,kamera:{putar:-6,angkat:10,dekat:7,titik:[[-3.8,.4,3],[5,8.4,-2.7]],rebah:{putar:4,angkat:9},jelajah:{tegak:{putar:40,angkat:19},rebah:{putar:26,angkat:17}}}},
      gerbong:{di:[XK-1.1,0,5.6],hadap:8,nama:'gerbong radio',tera:[XK+1.1,0,5.7,-8],lipat:[XK-1.4,6.4,-7,-10],lipatJauh:true,kamera:{putar:-6,angkat:10,dekat:7,titik:[[XK-3.8,.4,3],[XK+3.8,7,-2.7]],rebah:{putar:4,angkat:9},jelajah:{tegak:{putar:40,angkat:19},rebah:{putar:26,angkat:17}}}},
      loket:{di:[XB-1.1,0,6],hadap:8,nama:'loket karcis',tera:[XB+1.1,0,6.1,-8],lipat:[XB-.6,8.4,-7,-10],lipatJauh:true,kamera:{putar:-6,angkat:10,dekat:7,titik:[[XB-3.8,.4,3],[XB+3.8,7.6,-2.7]],rebah:{putar:4,angkat:9},jelajah:{tegak:{putar:-52,angkat:19},rebah:{putar:-30,angkat:17}}}},
      menara:{di:[5.2,0,-15],hadap:10,nama:'mercusuar ketiga',tera:[7.4,0,-15.1,-12],lipat:[5.7,3.5,-20.8,-6],lipatJauh:true,kamera:{putar:8,angkat:8,dekat:7,titik:[[1.2,.4,-17],[9,7,-17]],rebah:{putar:28,angkat:6,longgar:1}},
        tanda:{titik:[[3,.2,-15],[9.4,.2,-15],[3,5,-17],[9.4,5,-17]],putar:8,angkat:5,rebah:{putar:24,angkat:0}}}
    },
    jalan:[['stasiun','gerbong',[[-6,0,5.8]]],['gerbong','loket',[[-5,0,6.2],[6,0,6.2]],'E18/kabel'],['loket','stasiun',[[6,0,6]],'E18/loket'],['stasiun','menara',[[6.6,0,4.6],[8.2,0,-2],[8.2,0,-13.6]],'E18/jam']],
    peran:{
      'E18/kabel':{kila:[XK-1.5,0,5.8,8],tera:[XK+1.5,0,5.8,-8],lipat:[XK-1.4,6.8,-7.6,-10]},
      'E18/loket':{kila:[XB-1.5,0,6.3,8],tera:[XB+1.5,0,6.3,-8],lipat:[XB-.6,8.8,-7.6,-10]},
      'E18/jam':{kila:[.7,0,6,8],tera:[3.6,0,5.8,-14],lipat:[-3.4,7,-12,-10]}
    },
    tata({varian}){
      v=varian%3;bersih();const d=DAFTAR[v]
      sisa.push(gelar(M,d.potong.map((n,i)=>[kabelDari(n),slotRak(i)])));jepit.forEach((j,i)=>{const [x,y,z]=papanK((i?1:-1)*(meter(d.celah)/2+.14),4.25,0);j.g.position.set(x,y,z);j.l.atur(0,{detik:0})});merah.g.visible=false
      mistar.lukis(k=>{const x0=-meter(d.celah)/2;for(let n=0;x0+meter(n)<3.4;n+=5){const x=x0+meter(n);k.garis(x,.3,x,n%50?n%10?.2:.12:-.02,n%50?.022:.045);if(n%50===0)k.huruf(String(n),x,-.17,.3)}})
      M.gerak.hentikan(antena);antena.rotation.z=1.44;M.gerak.hentikan(balok);aturTimbang(0);tHarga.ganti(rupiah(d.harga));tBayar.ganti(rupiah(0));tKembali.ganti(rupiah(0));karcis.visible=false
      M.gerak.hentikan(kereta[0]);aturKereta(S0);jamKota.atur(d.berangkat);jamMercu.atur(0);papanJam.ganti(pukul(d.berangkat));papanMercu.g.visible=false
      strip.forEach((q,j)=>q.forEach(l=>{l.g.visible=j===v;l.atur(0,{detik:0})}));papanRuas.forEach((q,i)=>{const b=batas[v];q.g.visible=i<d.ruas.length;if(!q.g.visible)return;const [x,y,z]=J.di((b[i]+b[i+1])/2);q.g.position.set(x,y+.1,z+.75);q.ganti(d.ruas[i])})
      aturPeti(0);for(const l of [mercu,lampuAntena,...lampuGerbang,...lampu])l.atur(0,{detik:0})
    },
    babak:{
      'E18/kabel':()=>({
        kamera:{titik:[[XK-3.6,.4,3.6],[XK+3.6,.4,3.6],[XK-3.5,5.6,-2.4],[XK+3.5,5.6,-2.4]],putar:0,angkat:28,longgar:.98,rebah:{angkat:23,longgar:1}},
        wadah:{dudukan:{slot:slotDuduk,soket:false},rak:{slot:slotRak,soket:false}},
        pasang(P){
          sisa[0].g.visible=false
          const e=new Euler();let arah=0
          // Terlalu pendek: ujungnya terkulai. Terlalu panjang: ujungnya mencuat lewat penjepit.
          P.tiap(dt=>{
            waktu+=dt;if(!arah)return
            const ada=P.r.isi('dudukan'),n=ada.length-1,g=n>=0&&P.benda(ada[n]),q=g&&P.slot('dudukan',n)
            if(!q||g.position.distanceTo(q.p)>.7)return
            const a=arah*(.075+.02*sin(waktu*2.2)),t=meter(cm(ada[n]))/2*sin(a)
            g.position.set(q.p.x,q.p.y+t*ST,q.p.z-t*ST);g.quaternion.setFromEuler(e.set(T,a,0,'XYZ'));M.bangun(.2)
          })
          return {tampil(r,{awal,baca}){
            const detik=awal?0:.35
            ringkas(P);arah=baca.panjang?sign(baca.beda):0;jepit[0].l.atur(baca.panjang?1:0,{detik});jepit[1].l.atur(baca.panjang&&baca.beda===0?1:0,{detik})
            if(baca.beda>0&&!merah.g.visible&&!awal)M.bunyi?.('tolak',{kuat:.6});merah.g.visible=baca.beda>0
            return detik
          },async beres(){arah=0;M.bunyi?.('putar',{bahan:'logam'});lampuAntena.atur(1,{tunda:.7});await M.gerak.dari(1.1,k=>{antena.rotation.z=1.44*(1-k)},{ease:'lenting',atas:antena});M.bunyi?.('nyala')}}
        }
      }),
      'E18/loket':()=>({
        kamera:{titik:[[XB-3.6,.3,4.7],[XB+3.6,.3,4.7],[XB-3.6,6.2,-1.4],[XB+3.6,6.2,-1.4]],putar:0,angkat:26,longgar:.98,rebah:{angkat:21,longgar:1}},
        wadah:{bayar:{slot:panci[0].slot,skala:1.9,soket:false},kembali:{slot:panci[1].slot,skala:1.9,soket:false},kantong:{slot:kantong.slot,skala:1.8,soket:false},laci:{slot:slotLaci,skala:1.9,soket:false}},
        pasang(P){
          aturTimbang(0);P.ikut('bayar',panci[0].g);P.ikut('kembali',panci[1].g)
          return {tampil(r,{awal,baca}){
            ringkas(P);tBayar.ganti(baca.tulis.bayar);tKembali.ganti(baca.tulis.kembali);tHarga.ganti(baca.tulis.harga)
            const m=baca.miring*min(1,.4+abs(baca.beda)/4000),a=miring
            if(awal){aturTimbang(m);return 0}
            if(abs(m-a)<.01)return 0
            M.bunyi?.('ketuk',{bahan:'logam',kuat:.5});M.gerak.dari(.7,k=>aturTimbang(a+(m-a)*k),{ease:'lenting',atas:balok})
            return .7
          },async beres(){
            karcis.visible=true;M.bunyi?.('mesin',{bahan:'logam',kuat:.6});karcis.rotation.set(.9,0,0)
            await M.gerak.dari(1.1,k=>karcis.position.set(XB,6-2.4*k+1.2*sin(k*PI),-2.2+6.4*k),{ease:'halus',atas:karcis});M.percik(karcis.position,{jumlah:18,sebar:2,naik:1.4})
          }}
        }
      }),
      'E18/jam':()=>({
        kamera:{titik:[[-3.6,0,5],[3.6,0,5],[-4.6,.4,-12.6],[5.4,8.4,-2.7],[XM,7.2,ZM]],putar:0,angkat:22,longgar:1,rebah:{angkat:19}},
        alat:{mercu:{di:[-1.5,0,2.9],skala:2.6},kereta:{di:[2.45,0,4.1],skala:2.2}},
        pasang(P){
          papanMercu.g.visible=true
          const muka=new Mesh(bubut([[.62,.048],[0,.048]],{sisi:44}).rotateX(PI/2),M.bahan('marmer',{warna:'#fff8e6'}));muka.position.y=.74;P.alat('mercu')?.add(muka)
          return {tampil(r,{awal,baca}){
            jamMercu.atur(baca.mercu);papanMercu.ganti(baca.tulis.mercu)
            const jauh=!!baca.kereta,ke=jauh?S1:S0,a=sK
            if(awal){aturKereta(ke);return 0}
            if(abs(a-ke)<.1)return 0
            // Kereta melewati ruas satu demi satu. Mercusuar menyambut hanya kalau jamnya sama dengan waktu tiba.
            const detik=jauh?2.8:1.3;M.bunyi?.('maju');if(!jauh){strip[v].forEach(l=>l.atur(0));mercu.atur(0)}
            M.gerak.dari(detik,k=>{aturKereta(a+(ke-a)*k);if(jauh)strip[v].forEach((l,i)=>{if(sK>=batas[v][i+1]-.1&&!l.sudah){l.sudah=true;l.atur(1,{detik:.2});M.bunyi?.('dekat',{nada:i*2})}});else strip[v].forEach(l=>{l.sudah=false})},{ease:'sinus',atas:kereta[0]})
              .then(()=>{if(!jauh)return;if(baca.sambut){mercu.atur(1);M.bunyi?.('nyala')}else{M.bunyi?.('tolak');M.gerak.goyang(jamMercu.g,{kuat:.12,detik:.8,kali:3,sumbu:'z'})}})
            return detik+.4
          },async beres(){mercu.atur(1);mercu.denyut(3);M.percik(new Vector3(XM,7.2,ZM),{jumlah:40,sebar:4,naik:2});M.bunyi?.('penuh');await M.gerak.jeda(.7)},lepas(){papanMercu.g.visible=false}}
        }
      })
    },
    tuntas(k,{keadaan}={}){
      if(k==='E18/kabel'){
        const jadi=kabelJadi(keadaan),r={isi:()=>jadi};sisa[0]?.lepas();sisa[0]=gelar(M,[...jadi.map((id,i)=>[kabelDari(cm(id)),slotDuduk(i,r,id)]),...DAFTAR[v].potong.flatMap((n,i)=>jadi.includes('kabel'+(i+1))?[]:[[kabelDari(n),slotRak(i)]])])
        merah.g.visible=false;M.gerak.hentikan(antena);antena.rotation.z=0;for(const l of [lampuAntena,...jepit.map(j=>j.l)])l.atur(1,{detik:0});lampuGerbang[0].atur(1)
      }
      if(k==='E18/loket'){aturTimbang(0);karcis.visible=true;karcis.position.set(XB+1.9,.95,4.4);karcis.rotation.set(.8,0,0);lampuGerbang[1].atur(1)}
      if(k==='E18/jam'){M.gerak.hentikan(kereta[0]);aturKereta(S1);jamMercu.atur(DAFTAR[v].berangkat+DAFTAR[v].ruas.reduce((a,b)=>a+b));strip[v].forEach(l=>l.atur(1,{detik:0}));mercu.atur(1,{detik:0});lampuGerbang[2].atur(1);lampu.forEach((l,i)=>l.atur(1,{tunda:i*.1}))}
    },
    adegan:{
      async 'E18/kabel:beres'(){M.kam.bingkai([[XK-3.4,2,-1.4],[XK+3.4,2,-1.4],[XK-3.4,7.6,-2.6],[XK+3.4,7.6,-2.6]],{putar:-14,angkat:12});lampuAntena.denyut(2);await M.gerak.jeda(1.3)},
      async 'E18/loket:beres'(){await M.gerak.jeda(.8)},
      async 'E18/jam:beres'(){M.kam.bingkai([[-3.6,.4,-15],[6,.4,-15],[-3.6,9,-17.4],[6,9,-17.4]],{putar:0,angkat:9});await M.gerak.jeda(1.6)},
      async 'E18/tutup:1'(){M.kam.bingkai([[4.4,0,-16.4],[8.4,0,-16.4],[4.4,2.9,-17.4],[8.4,2.9,-17.4]],{putar:-6,angkat:12});M.bunyi?.('buka');await M.gerak.dari(1.4,aturPeti,{ease:'lenting',atas:peti});M.percik(new Vector3(6.4,1.9,-17),{jumlah:20,sebar:1.8,naik:1.4})},
      async 'E18/tutup:2'(){aturPeti(1);M.gerak.goyang(isiPeti,{kuat:.05,detik:.8,kali:2,sumbu:'z'})},
      async 'E18/tutup:3'({cerita}){aturPeti(1);mercu.denyut(2);cerita.bingkaiCerita('menara')}
    },
    sentuhan:[
      ...lampu.map(l=>({di:l.titik,jari:.5,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:[4.3,6.95,-2],jari:1.1,bunyi:['ketuk',{bahan:'logam',nada:5}],saat(){M.gerak.goyang(jamKota.g,{kuat:.06,detik:.8,kali:3,sumbu:'z'})}},
      {di:[XK,2,-1.4],jari:1.2,bunyi:['ketuk',{bahan:'logam',nada:-4}],saat(){lampuAntena.nyala>.5&&lampuAntena.denyut(1)}}
    ],
    uji:{aturKereta,aturTimbang,aturPeti}
  }
}
