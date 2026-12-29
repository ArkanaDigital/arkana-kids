// Stasiun kereta kayu di dermaga batu, saat senja mulai biru. Gudang gelap, peron, gerbong sepuluh jendela,
// rel putar, lalu titian ke Bukit Tenda. Satu baterai menyalakan satu jendela, atau memajukan lampu rel satu langkah.
import {Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,tabung,bubut,bola,batu,cincin,papan,pahat,bintang,titikBintang,lingkaran,lembut} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,bunga,tabur} from '../../mesin/hias.mjs'
import {langitTeluk,kejauhan} from '../dunia.mjs'
import {rad,balok,deretLampu,busur,buatJalur,relJalur,titian,rodaKereta,lokomotif,gerbongKayu,gerbongBuka,buatGelap,semafor,daftarkanRupa,buatPajangan} from '../perabot.mjs'
import {Group} from '../../mesin/tiga.mjs'

const {PI,sin,cos,hypot,atan2,max,min,abs,sqrt}=Math
const Y=1,YR=Y+.04,ZR=5
// Rel putar: pusat, jari-jari piringan, parit baterai, lampu tepi. Satu baterai memutar 12 derajat.
const CX=4,CZ=-3.6,RP=2.36,RB=2.74,RL=3.44,LANGKAH=12
const sudut=k=>(k-10)*LANGKAH*rad
const melingkar=(k,r)=>[CX+r*sin(sudut(k)),CZ-r*cos(sudut(k))]
const BUKIT=[-8.2,-21.6],TROLI=[-2.2,Y,9.0],RAK=[6.85,Y,2.8]
const paket=['paket1','paket2','paket3','paket4','paket5']
// Letak paket di troli dua tingkat dan di bak pendek dekat rel putar.
const diTroli=[[-.74,.9,-.36],[1.0,.9,-.36],[-.98,.3,.36],[.2,.3,.36],[1.06,.3,.36]]
const diBak=[[0,.2,-.92],[-.78,.2,0],[.78,.2,0],[-.62,.2,.92],[.62,.2,.92]]

export default function bangun(M,{selesai}){
  langitTeluk(M,{zenit:'#121f58',tengah:'#4a63b0',ufuk:'#ffa983',bawah:'#1f4468',lebarUfuk:.15,nebula:['#8f6be0','#4f8fd0'],awan:.6,
    matahari:{putar:-126,angkat:14,warna:'#ffbd88',kuat:4},cahayaLangit:1.3,
    planet:[{putar:-37,angkat:12,jari:34,jenis:'gas',warna:['#d08f88','#f6dcc6','#8f6f9c'],udara:'#ffd2c0',cincin:{dalam:1.35,luar:2.1,warna:'#f0dcc8',miring:.34,guling:-.3},bulan:[{jari:4,orbit:2.7,fase:1.1,warna:'#dfe6f2'}]}],
    kabut:{jauh:.0064,rendah:.013,surut:.5,mulai:16,warna:'#b993ad',cahaya:'#ffcfa8'}})
  M.aturAir({y:0,pusat:[0,-6],petak:54,dangkal:'#4fb0bb',dalam:'#153f6d'})
  daftarkanRupa(M)
  const sudah=selesai('E02'),R=perakit(M)

  // Jalur kereta: peron, tikungan, rel putar, lalu titian yang mendaki ke bukit --------------------------------
  const naik=f=>YR+2.35*lembut(0,1,f)
  const lurus=[1.31,-13.72],akhir=[1.31-.788*8.4,-13.72-.616*8.4]
  const panjangNaik=7*52*rad+8.4
  const J=buatJalur([[-15,YR,ZR],[0,YR,ZR],...busur(0,1,4,PI/2,0,YR).slice(1),[4,YR,-8.2],
    ...busur(-3,-8.2,7,0,-52*rad,f=>naik(f*7*52*rad/panjangNaik)).slice(1),
    ...Array.from({length:14},(_,i)=>{const f=(i+1)/14;return [lurus[0]+(akhir[0]-lurus[0])*f,naik((7*52*rad+8.4*f)/panjangNaik),lurus[1]+(akhir[1]-lurus[1])*f]})])
  const sPutar=15+2*PI+4.6,contohJalur=Array.from({length:130},(_,i)=>J.di(i*.24)),dekatRel=(x,z)=>contohJalur.reduce((d,q)=>min(d,hypot(q.x-x,q.z-z)),99)

  // Dermaga batu ---------------------------------------------------------------------------------------------
  const lingkar=Array.from({length:41},(_,i)=>{const a=(160+219*i/40)*rad;return [CX+4.4*cos(a),CZ+4.4*sin(a)]})
  const garis=[[-14.4,3.4],[-.3,3.4],[-.3,-2.1],...lingkar,[8.5,-2.1],[8.5,4.6],[5.4,4.9],[3.5,6.1],[1.8,6.6],[1.8,10.4],[-14.4,10.4]]
  R.pasang('bata',pahat(garis.map(([x,z])=>[x,-z]),2.4,{lubang:[lingkaran(3.12,56,CX,-CZ).reverse()],r:.07,rebah:true}),{y:Y-.05-2.4,warna:'#cfb795'})
  const dalam=(x,z)=>{let ya=false;for(let i=0,j=garis.length-1;i<garis.length;j=i++){const [a,b]=garis[i],[c,d]=garis[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)ya=!ya}return ya}
  // Lempeng batu berselang-seling. Satu panggilan gambar untuk semuanya.
  const lempeng=[]
  for(let j=0;j<25;j++)for(let i=0;i<24;i++){
    const x=-14+i*.98+(j%2)*.49,z=-7.6+j*.72
    if([[-.4,-.3],[.4,.3],[-.4,.3],[.4,-.3]].every(([a,b])=>dalam(x+a,z+b))&&dekatRel(x,z)>1.02&&hypot(x-CX,z-CZ)>4.25)lempeng.push([x,z])
  }
  let ke=0
  M.adegan.add(tabur(M,{geometri:balok(.95,.09,.69,{r:.022}),bahan:M.bahan('batu',{warna:'#ffffff',lapuk:[.25,.2,1,.5]}),jumlah:Math.ceil(lempeng.length/M.mutu.hiasan),biji:4,nama:'lempeng batu',
    letak:rng=>{const q=lempeng[ke++];return q?{x:q[0],z:q[1],y:Y-.09+rng.antara(-.012,.006),ry:rng.antara(-.012,.012),rx:rng.antara(-.008,.008),rz:rng.antara(-.008,.008),warna:rng.pilih(['#e0cdb0','#cfb899','#d8c2a2','#c4ab8c','#dccbb4','#c9b6a6'])}:null}}))
  // Tepi peron: batu lis, garis kuning dan bintang ubin.
  R.pasang('marmer',kotak(15.2,.12,.26,{r:.03}),{x:-6,y:Y-.05,z:6.02});for(let i=0;i<15;i++)R.pasang('mainan',kotak(.78,.03,.1,{r:.01}),{x:-13.1+i*1.0,y:Y+.06,z:6.02,warna:'#f0b63a'})
  relJalur(R,J,.4,sPutar-3.16);relJalur(R,J,sPutar+3.16,J.panjang-.1);titian(R,J,sPutar+5.2,J.panjang-1.6)
  p.pagarTali(R,[[-13.2,Y,3.75],[-11,Y,3.75],[-8.8,Y,3.75],[-6.6,Y,3.75],[-4.4,Y,3.75],[-2.2,Y,3.75]])

  // Gudang ----------------------------------------------------------------------------------------------------
  const GX=-12.1,GZ=8.75,mulut=[[-.95,0],[.95,0],[.95,1.5],[.72,1.98],[.36,2.26],[0,2.36],[-.36,2.26],[-.72,1.98],[-.95,1.5]]
  R.di({x:GX,z:GZ,y:Y-.02},r=>{
    const dinding={warna:'#c7a27c'}
    for(const s of [-1,1]){r.pasang('bata',kotak(3.9,2.6,.24,{r:.03}),{z:s*1.55,...dinding});r.pasang('kayuGelap',kotak(4.1,.16,.34,{r:.03}),{z:s*1.55,y:2.52})}
    r.pasang('bata',kotak(.24,2.6,3.1,{r:.03}),{x:-1.85,...dinding})
    r.pasang('bata',pahat([[-1.6,0],mulut[0],...mulut.slice(2).reverse(),mulut[1],[1.6,0],[1.6,2.62],[0,4.0],[-1.6,2.62]],.26,{r:.02}),{x:1.85,ry:PI/2,...dinding})
    r.pasang('bata',pahat([[-1.6,2.5],[1.6,2.5],[0,4.0]],.24,{r:.02}),{x:-1.85,ry:PI/2,...dinding})
    for(const s of [-1,1])r.pasang('genteng',kotak(4.5,.12,2.36,{r:.03,serat:'x'}),{y:3.24,z:s*.92,rx:s*.715,warna:'#3b6f86'})
    r.pasang('kayuGelap',kotak(4.6,.16,.2,{r:.04}),{y:4.0});r.pasang('mainan',bintang(.26,.05,{r:.01}),{x:2.02,y:2.95,ry:PI/2,warna:'#fff0cf'})
    p.bukaan(r,{jenis:'jendela',l:.6,t:.95,x:.1,y:.9,z:1.68,nyala:false})
    for(const s of [-1,1])r.pasang('kayu',kotak(.09,2.0,.92,{r:.02,serat:'y'}),{x:2.02,z:s*1.46,ry:s*.18,warna:'#a5663c'})
    r.pasang('kayuGelap',kotak(.06,2.5,2.9,{r:0,serat:'z'}),{x:-1.7,warna:'#4b3426'});for(const s of [-1,1])r.pasang('kayuGelap',kotak(3.5,2.5,.06,{r:0}),{z:s*1.4,warna:'#4b3426'})
    r.pasang('kayuGelap',kotak(3.6,.06,2.9,{r:0}),{y:2.5,warna:'#3a2a22'});r.pasang('kayuGelap',kotak(3.6,.05,2.8,{r:0}),{y:.0,warna:'#4b3426'})
    // Rak kayu di dalam, hanya terlihat sesudah diterangi.
    for(const y of [.7,1.5])r.pasang('kayuTua',kotak(3.3,.07,.5,{r:.015}),{y,z:-1.15});p.krat(r,{x:-1.1,z:-1.15,y:.77,s:.7});p.krat(r,{x:.3,z:-1.12,y:1.57,s:.62,ry:.2});p.tong(r,{x:-1.2,z:.95,s:.9})
  })
  p.krat(R,{x:-8.9,z:6.62,y:Y,ry:.12,l:.9,t:.7});p.krat(R,{x:-8.85,z:6.66,y:Y+.71,ry:-.25,s:.66});p.tong(R,{x:-8.0,z:6.6,y:Y,s:.8})
  const tiangLampu=[p.tiangLentera(R,{x:-10.2,z:6.45,y:Y,ry:-.6,tinggi:2.5,nyala:null}),p.tiangLentera(R,{x:-7.4,z:6.75,y:Y,ry:-.5,tinggi:2.7,nyala:null}),p.tiangLentera(R,{x:8.0,z:-1.4,y:Y,ry:2.7,tinggi:2.5,nyala:null}),p.tiangLentera(R,{x:.25,z:2.75,y:Y,ry:-.4,tinggi:2.4,nyala:null})]

  // Bibir rel putar: cincin batu, parit baterai, dan lampu yang tertanam di tepinya --------------------------------
  R.pasang('batu',tabung(3.3,3.3,.1,{sisi:44,r:0}),{x:CX,z:CZ,y:Y-.62});R.pasang('batu',bubut([[0,.1],[3.3,.1]],{sisi:44}),{x:CX,z:CZ,y:Y-.62,warna:'#6f6a70'})
  R.pasang('marmer',bubut([[3.1,-.62],[3.1,-.02],[3.14,.015],[3.78,.015],[3.82,-.02],[3.82,-.1]],{sisi:72}),{x:CX,z:CZ,y:Y,warna:'#d9c8ae'});R.pasang('batu',bubut([[3.085,-.6],[3.085,-.04]].reverse().reverse(),{sisi:72}),{x:CX,z:CZ,y:Y,warna:'#5b5560'})
  R.pasang('kuningan',cincin(3.12,.022,{sisi:72,ruas:6}),{x:CX,z:CZ,y:Y-.01})
  const letakLampu=Array.from({length:17},(_,i)=>{const [x,z]=melingkar(i+1,RL);return {x,z,y:Y+.035,ry:-sudut(i+1),s:i===9?1.7:1,warna:i===9?'#9ff0ff':'#ffffff'}})
  for(const [i,l] of letakLampu.entries()){R.pasang('kuningan',cincin(.2*l.s,.024,{sisi:16,ruas:4}),{...l,y:Y+.0,s:1,warna:undefined});R.pasang('lampuMati',pahat(titikBintang(.165*l.s,8),.03,{r:.006,rebah:true}),{...l,y:Y+.005,s:1,warna:i===9?'#39626d':undefined})}
  for(let k=1;k<=18;k++){const [x,z]=melingkar(k-.5,RB);R.pasang('kuningan',kotak(.03,.05,.6,{r:0}),{x,z,y:Y-.53,ry:-sudut(k-.5)})}
  R.jadi(M.adegan,{nama:'stasiun'})

  // Pulau kecil dan Bukit Tenda ---------------------------------------------------------------------------------
  const D=perakit(M,{ao:false}),bukit=pulau(5.6,{biji:12,dalam:5,tepi:.16,tinggi:(x,z)=>3.1+2.6*lembut(5,0,hypot(x+1.4,(z+1.6)*1.15))}),karang=pulau(2.6,{biji:9,dalam:2.4,tepi:.2,tinggi:()=>.75}),timur=pulau(2.2,{biji:14,dalam:2,tepi:.2,tinggi:()=>.55})
  const tanah3=[[bukit,...BUKIT],[karang,-13.2,-6.5],[timur,13.6,-7.5]]
  for(const [I,x,z] of tanah3){D.pasang('rumput',I.atas,{x,z,warna:'#86a35a'});D.pasang('batuKarang',I.tebing,{x,z})}
  const tanah=(x,z)=>{if(dalam(x,z))return Y;let y=-9;for(const [I,a,b] of tanah3)if(hypot(x-a,z-b)<I.batas(atan2(z-b,x-a))*.96)y=max(y,I.tinggi(x-a,z-b));return y}
  const T=(x,z)=>bukit.tinggi(x-BUKIT[0],z-BUKIT[1])
  p.pohon(D,{x:-13.8,z:-7,y:.75,s:1.9,jenis:'cemara'});p.pohon(D,{x:-12.3,z:-5.9,y:.7,s:1.35,jenis:'cemara'});p.pohon(D,{x:13.4,z:-7.8,y:.5,s:1.3,jenis:'kurma',biji:5})
  p.pohon(D,{x:-11.8,z:-20.3,y:T(-11.8,-20.3),s:1.5,jenis:'cemara'});p.pohon(D,{x:-4.4,z:-23.6,y:T(-4.4,-23.6),s:1.3,biji:8})
  p.batuan(D,{x:-1.2,z:2.2,jumlah:6,besar:.8,biji:2});p.batuan(D,{x:9.6,z:2.6,jumlah:6,besar:.85,biji:7});p.batuan(D,{x:9.0,z:-4.6,jumlah:4,besar:.7,biji:11});p.batuan(D,{x:-15.2,z:6,jumlah:6,besar:1,biji:5});p.batuan(D,{x:3.6,z:9.6,jumlah:5,besar:.8,biji:19})
  D.jadi(M.adegan,{nama:'pulau'})
  // Tenda yang bergoyang ditiup angin, dan lentera kecil yang masih redup.
  const tenda=[[-9.6,-23.0,1.9,'#e8b45e',.2],[-7.2,-23.4,1.6,'#d9744a',.9],[-10.6,-20.6,1.35,'#58a0a6',1.7],[-6.0,-21.4,1.2,'#efe0bd',2.6]].map(([x,z,s,warna,ry],i)=>{const g=new Group(),r=perakit(M,{ao:false});r.pasang('kain',p.tendaKecil(),{s,ry,warna});r.pasang('kayuTua',tabung(.05,.035,1.5*s,{sisi:6,r:0}));r.pasang('mainan',pahat([[0,0],[.42,.09],[0,.2]],.015,{r:0}),{y:1.28*s,warna:'#e0523a'});r.jadi(g,{nama:'tenda',diam:false});g.position.set(x,T(x,z)-.05,z);M.adegan.add(g);return g})
  const lampuBukit=deretLampu(M,{geometri:bola(.1,{sisi:8}),letak:[[-8.4,-21.2],[-9.4,-21.6],[-7.2,-21.9],[-6.2,-20.3],[-8.9,-19.4]].map(([x,z])=>({x,z,y:T(x,z)+.4})),halo:.55,kuat:.5,terang:2.2,nama:'lentera bukit'});for(let i=0;i<5;i++)lampuBukit.pasang(i,sudah?1:.42)
  kejauhan(M,{selesai,tanpa:['stasiun','bukit'],letak:{mercusuar:[-17,-33],kota:[37,-7,1.8],harta:[-38,-22,1.5]},bayang:false})

  // Kereta: lokomotif, gerbong sepuluh jendela, dan gerbong terbuka untuk penumpang ------------------------------
  const loko=lokomotif(M,{nyala:0}),gerbong=gerbongKayu(M),buka=gerbongBuka(M)
  M.adegan.add(loko.g,gerbong.g,buka.g)
  const S0=17.36,S1=sPutar-7.5,S2=J.panjang-3.2,kereta={s:S0}
  function taruhKereta(s,selip=0){
    kereta.s=s
    J.taruh(loko.g,s,1.1);J.taruh(gerbong.g,s-5.36,1.8);J.taruh(buka.g,s-10.2,.8)
    const a=s-S0+selip;loko.putar(a);gerbong.putar(a);buka.putar(a)
  }
  const jendela=gerbong.jendela
  taruhKereta(S0)
  // Penanda petak kosong: cincin tipis yang bernapas di dasar bak.
  const petak=deretLampu(M,{geometri:cincin(.17,.014,{sisi:18,ruas:5}),letak:Array.from({length:10},(_,i)=>{const [x,y,z]=gerbong.sel(i);return {x,y:y+.004,z}}),halo:0,terang:1.5,induk:gerbong.g,nama:'petak gerbong'})

  // Rel putar ------------------------------------------------------------------------------------------------
  const putar=new Group(),U=perakit(M,{ao:false})
  U.pasang('kayuGelap',tabung(RP,RP,.5,{sisi:56,r:.03}),{y:-.52});U.pasang('kuningan',cincin(RP-.03,.035,{sisi:64,ruas:6}),{y:-.04})
  for(let i=0;i<11;i++){const z=(i-5)*.42,l=2*sqrt(max(.1,(RP-.1)**2-(abs(z)+.2)**2));U.pasang('kayu',papan(l,.39,.05,{biji:200+i}),{y:-.035,z})}
  for(const s of [-1,1])U.pasang('besi',kotak(2*sqrt(RP*RP-.2)-.02,.08,.06,{r:.012}),{y:-.04,z:s*.43})
  U.pasang('kuningan',pahat([[1.0,-.2],[1.62,-.2],[1.62,-.36],[2.2,0],[1.62,.36],[1.62,.2],[1.0,.2]],.035,{r:.008,rebah:true}),{y:.012});U.pasang('kuningan',tabung(.26,.22,.05,{sisi:22}),{y:.01});U.pasang('mainan',pahat(titikBintang(.17,8),.02,{r:.004,rebah:true}),{y:.058,warna:'#fff0cf'})
  U.jadi(putar,{nama:'rel putar',diam:false});putar.position.set(CX,YR,CZ);M.adegan.add(putar)
  const ujung=deretLampu(M,{geometri:pahat([[1.1,-.12],[1.68,-.12],[1.68,-.25],[2.08,0],[1.68,.25],[1.68,.12],[1.1,.12]],.02,{r:.004,rebah:true}),letak:[{x:0,y:.05,z:0}],halo:.5,kuat:.3,terang:2,induk:putar,nama:'panah rel'});ujung.pasang(0,.9)
  let meja=7
  const aturMeja=k=>{meja=k;putar.rotation.y=PI/2-sudut(k)}
  const lampuTepi=deretLampu(M,{geometri:pahat(titikBintang(.16,8),.03,{r:.006,rebah:true}),letak:letakLampu,halo:.52,kuat:.55,terang:2.6,nama:'lampu rel putar'})
  const petakMesin=deretLampu(M,{geometri:cincin(.17,.014,{sisi:18,ruas:5}),letak:Array.from({length:10},(_,i)=>{const [x,z]=melingkar(i+1,RB);return {x,z,y:Y-.46}}),halo:0,terang:1.5,nama:'petak mesin'})
  const sinyal=semafor(M,{x:2.45,y:Y,z:-7.45,ry:PI+.35,s:1.05})
  const slotMesin=(mulai,panjang)=>{const k=mulai+(panjang+1)/2,[x,z]=melingkar(k,RB);return [x,Y-.52,z,-sudut(k)/rad]}

  // Troli dan bak baterai --------------------------------------------------------------------------------------
  const troli=new Group(),V=perakit(M,{ao:false})
  for(const [y,z] of [[.24,.36],[.84,-.36]]){for(let i=0;i<2;i++)V.pasang('kayu',papan(3.55,.33,.06,{biji:140+i+y*10}),{y,z:z+(i-.5)*.34});V.pasang('kayuGelap',kotak(3.6,.1,.05,{r:.015}),{y:y-.01,z:z+.36})}
  for(const x of [-1.72,1.72]){V.pasang('kayuGelap',kotak(.08,.72,.68,{r:.02}),{x,y:.24,z:-.36});V.pasang('kayuGelap',kotak(.08,.2,.7,{r:.02}),{x,y:.22,z:.36});V.pasang('kuningan',tabung(.035,.035,1.05,{sisi:8}),{x,y:.76,z:-.64});V.pasang('kuningan',bola(.06,{sisi:10}),{x,y:1.8,z:-.64})}
  V.pasang('kuningan',kotak(3.44,.05,.05,{r:.02}),{y:1.68,z:-.64})
  V.jadi(troli,{nama:'troli',diam:false})
  const rodaTroli=rodaKereta(M,{jari:.17,induk:troli,letak:[-1.3,1.3].flatMap(x=>[[x,.17,.62],[x,.17,-.62]]),warna:'#4e8f96'})
  M.adegan.add(troli)
  const aturTroli=x=>{troli.position.set(x,Y,TROLI[2]);rodaTroli.putar((x-TROLI[0])/.17)}
  const bak=perakit(M,{ao:false}),B=new Group()
  for(let i=0;i<6;i++)bak.pasang('kayu',papan(3.0,.44,.09,{biji:310+i}),{y:.09,z:(i-2.5)*.46,warna:'#b07c4e'});for(const s of [-1,1]){bak.pasang('kayuGelap',kotak(3.1,.2,.08,{r:.02}),{z:s*1.4,y:.06});bak.pasang('kayuGelap',kotak(.08,.2,2.84,{r:.02}),{x:s*1.51,y:.06})}
  for(const x of [-1.2,1.2])bak.pasang('kayuGelap',kotak(.2,.1,2.6,{r:.02}),{x})
  bak.jadi(B,{nama:'bak baterai',diam:false});B.position.set(...RAK);M.adegan.add(B)
  const gelap=buatGelap(M,{geometri:pahat(mulut,.01,{r:0}),x:GX+2.0,y:Y-.02,z:GZ,ry:PI/2,warna:'#0c1230'})

  // Benda anak yang tetap terlihat di luar percobaan ---------------------------------------------------------------
  const pajangan=buatPajangan(M),angka=[[6,7],[5,8],[4,6]]
  let varian=0
  const benda=i=>({rupa:'baterai',id:paket[i],panjang:[3,2,2,1,1][i],warna:['biru','hijau','hijau','kuning','kuning'][i]}),tetap=i=>({rupa:'baterai',id:'tetap'+i,panjang:1,warna:'putih'})
  const panjang=id=>[3,2,2,1,1][paket.indexOf(id)]
  const jajar=(n,ids)=>{let m=n;return ids.map(id=>{const q=[id,m];m+=panjang(id);return q})}
  const isiDari=(b,w)=>Object.entries(b||{}).filter(([,[x]])=>x===w).sort((a,c)=>a[1][1]-c[1][1]).map(([id])=>id).filter(id=>paket.includes(id))
  function tampilTroli(ids=paket){pajangan.isi('troli',ids.map(id=>[benda(paket.indexOf(id)),diTroli[paket.indexOf(id)]]),troli)}
  function tampilBak(ids=paket){pajangan.isi('bak',ids.map(id=>[benda(paket.indexOf(id)),diBak[paket.indexOf(id)]]),B)}
  function tampilGerbong(ids=[]){
    const n=angka[varian][0]
    pajangan.isi('gerbong',[...Array.from({length:n},(_,i)=>[tetap(i),gerbong.sel(i)]),...jajar(n,ids).map(([id,m])=>{const [x,y,z]=gerbong.sel(m+(panjang(id)-1)/2);return [benda(paket.indexOf(id)),[x,y,z]]})],gerbong.g)
  }
  function tampilMesin(ids=[]){
    const n=angka[varian][1]
    pajangan.isi('mesin',[...Array.from({length:n},(_,i)=>[tetap(i),slotMesin(i,1)]),...jajar(n,ids).map(([id,m])=>[benda(paket.indexOf(id)),slotMesin(m,panjang(id))])])
  }

  // Keadaan yang mengikuti isi ------------------------------------------------------------------------------------
  let isiG=6,isiM=7
  function nyalakanGerbong(isi,awal,lebih=0){
    const beda=isi-isiG;isiG=isi
    const n=min(10,isi),d=awal?0:.45
    jendela.hingga(n,{detik:d})
    for(let i=0;i<10;i++)petak.atur(i,i>=n?.55:0,{detik:awal?0:.3})
    const tutup=isi===10?1:lebih?.18:0
    if(awal){gerbong.aturPintu(tutup);return 0}
    if(!beda)return 0
    const {gerak}=M
    // Gerbong tersentak maju lalu kembali. Rodanya memutar sepersepuluh putaran untuk tiap baterai.
    gerak.dari(.95,(_,t)=>{taruhKereta(kereta.s0+(beda>0?.16:-.07)*sin(min(1,t*1.4)*PI)*(1-t*.4),(isiLama+beda*min(1,t*1.25)-angka[varian][0])*.24)},{ease:'rata',atas:gerbong.g,saat:'sentak'}).then(()=>{isiLama=isi})
    if(beda>0)gerak.jeda(.12).then(()=>{M.bunyi?.('mesin',{kuat:.35});uap(3)})
    const a=gerbong.bukaan
    if(lebih){
      // Pintunya menutup, membentur baterai yang menonjol, lalu terbuka lagi.
      gerak.dari(1.0,(_,t)=>{gerbong.aturPintu(t<.4?a+(.62-a)*t/.4:.62+(.18-.62)*M.gerak.laju.pantul((t-.4)/.6))},{ease:'rata',atas:gerbong.pintu,tunda:.3})
      gerak.jeda(.7).then(()=>{M.bunyi?.('tolak',{kuat:.6});M.kam.hentak(.03)})
    }else gerak.dari(tutup?.5:.4,k=>gerbong.aturPintu(a+(tutup-a)*k),{ease:tutup?'pantul':'halus',atas:gerbong.pintu,tunda:tutup?.35:0}).then(ya=>{if(ya&&tutup)M.bunyi?.('letak',{bahan:'logam'})})
    return lebih?1.35:1
  }
  let isiLama=6
  const uap=n=>{for(const x of [-2.2,2.2])M.percik(gerbong.g.localToWorld(new Vector3(x,.35,.8)),{jenis:'debu',jumlah:n,sebar:.7,naik:.5,umur:.9,ukuran:2.2,warna:['#f1ebe6','#ddd6d6']})}
  function nyalakanMesin(isi,awal){
    isiM=isi
    lampuTepi.hingga(min(17,isi),{detik:awal?0:.45,jeda:.12})
    for(let i=0;i<10;i++)petakMesin.atur(i,i>=isi?.55:0,{detik:awal?0:.3})
  }
  let selesaiPutar=Promise.resolve()
  function putarMeja(k,awal){
    const a=meja
    if(awal||a===k){M.gerak.hentikan(putar);aturMeja(k);return 0}
    M.bunyi?.('mesin',{kuat:.7})
    selesaiPutar=M.gerak.dari(.55+.16*abs(k-a),f=>aturMeja(a+(k-a)*f),{ease:'halus',atas:putar}).then(ya=>{
      if(!ya)return
      aturMeja(k);M.kam.hentak(k===10?.05:.025);M.bunyi?.(k===10?'jembatan':'letak',{bahan:'logam',kuat:.8})
      const [x,z]=melingkar(k,RP);M.percik(new Vector3(x,Y+.1,z),{jenis:k===10?'bintang':'debu',jumlah:k===10?16:6,sebar:.9,naik:1})
    })
    return .65+.16*abs(k-a)
  }
  const lampuPeron=deretLampu(M,{geometri:bubutKaca(),letak:tiangLampu.map(q=>({x:q.x,y:q.y,z:q.z,s:.78})),halo:1.15,kuat:.5,terang:3,nama:'lampu peron'})
  const nyalaPeron=(n,detik)=>{for(let i=0;i<4;i++)lampuPeron.atur(i,n,{detik,tunda:detik?i*.12:0})}

  // Hiasan ------------------------------------------------------------------------------------------------------
  const boleh=(x,z)=>!dalam(x,z)&&tanah(x,z)>.45
  M.adegan.add(rumput(M,{jumlah:720,luas:[-16,-28,16,-3],tinggi:tanah,boleh,besar:1.15}),bunga(M,{jumlah:56,luas:[-15,-27,-2,-16],tinggi:tanah,boleh}),
    tabur(M,{geometri:batu(.1,{biji:2,rincian:0,pipih:.6,datar:true}),bahan:M.bahan('batu',{warna:'#ffffff'}),jumlah:520,biji:2,bayang:false,nama:'kerikil',letak(r){
      const x=r.antara(-14,4.9),z=r.antara(-2,6),d=dekatRel(x,z)
      return dalam(x,z)&&d<.95&&d>.06&&hypot(x-CX,z-CZ)>3.95?{x,z,y:Y-.055,s:r.antara(.35,1.15),ry:r.antara(0,6),warna:r.pilih(['#8d8078','#a79683','#766d6c','#b3a08c'])}:null
    }}))
  let bergerak=false
  M.ambien((t,dt)=>{
    tenda.forEach((g,i)=>{g.rotation.z=.045*sin(t*1.6+i*1.3)+.03*sin(t*3.7+i);g.rotation.x=.03*sin(t*1.9+i*2.1)})
    if(loko.nyala&&!bergerak&&(kepul-=dt)<0){kepul=2.6;loko.asap(2)}
  })
  let kepul=1

  // Kila dan Tera duduk di gerbong terbuka saat kereta berjalan ----------------------------------------------------
  let penumpang=null
  const dudukkan=t=>{penumpang=t;if(t)for(const [n,x] of [['kila',.62],['tera',-.45]])if(t[n]?.akar.visible){t[n].hentikanJalan();t[n].tumpang=x}}
  M.simpanBuang(M.tiapTokoh(()=>{
    if(!penumpang)return
    for(const n of ['kila','tera']){const o=penumpang[n];if(!o?.akar.visible||o.tumpang===undefined)continue;o.akar.position.copy(buka.g.localToWorld(new Vector3(o.tumpang,.7,0)));o.aturHadap(buka.g.rotation.y+(n==='kila'?.35:.1),true)}
  }))
  /** Kereta melaju dari tempatnya ke `ke`. Kecepatannya naik lalu turun, rodanya tidak pernah selip. */
  function jalankan(ke,detik,ease='halus'){
    const a=kereta.s
    bergerak=true
    let kepulan=0
    return M.gerak.dari(detik,(k,t)=>{taruhKereta(a+(ke-a)*k);if((kepulan+=1)%11===0)loko.asap(3)},{ease,atas:loko.g}).then(ya=>{bergerak=false;return ya})
  }

  function tata({varian:v}){
    varian=((v%3)+3)%3
    dudukkan(null)
    isiG=isiLama=angka[varian][0];kereta.s0=S0;taruhKereta(S0);loko.nyala=0;loko.sorot(0);nyalaPeron(sudah?1:0,0)
    nyalakanGerbong(isiG,true);nyalakanMesin(angka[varian][1],true);putarMeja(angka[varian][1],true)
    sinyal.pasang(0)
    aturTroli(GX+.15);gelap.pasang(1)
    tampilTroli();tampilBak();tampilGerbong();tampilMesin()
  }
  tata({varian:0})

  const kameraPeron={putar:30,angkat:9,dekat:6.4,titik:[[-3.6,3.6,5.2]],tegak:{putar:32,angkat:10},rebah:{putar:26,angkat:8}}
  return {
    rona:'senja',pasca:{pajanan:1.1,mekar:.2},suasana:'teluk',lantai:'batu',tanah,
    teduh:{pusat:new Vector3(-2,1,2),jari:15},
    titik:{
      peron:{di:[-7.1,Y,8.7],hadap:30,nama:'peron',tera:[-6.2,Y,7.4,40],kamera:kameraPeron},
      depo:{di:[7.05,Y,-.35],hadap:14,nama:'rel putar',tera:[8.15,Y,-.05,6],
        kamera:{putar:28,angkat:13,dekat:7,titik:[[5.6,3.2,-3.4]],tegak:{putar:30,angkat:15},rebah:{putar:24,angkat:12},jelajah:{tegak:{putar:-30,angkat:36},rebah:{putar:-8,angkat:28}}},
        ikut:{putar:-6,angkat:30,jarak:10.5},
        tanda:{titik:[[-2,7.4,-24],[-10,8,-24],[-6,3,-24],[-12,3,-24]],putar:30,angkat:5,tegak:{putar:32},rebah:{putar:28}}}
    },
    jalan:[['peron','depo',[[-.6,Y,8.2],[1.1,Y,7.6],[3.1,Y,5.9],[5.2,Y,4.3],[5.25,Y,.9]]]],
    tata,
    peran:{
      'E02/gerbong':{kila:[-4.9,Y,9.2,26],tera:[-6.2,Y,7.7,40]},
      'E02/gerbong:tutup':{kila:[.5,Y,8.6,30],tera:[-.8,Y,7.7,34]},
      'E02/2':{kila:[.5,Y,8.6,30],tera:[-.8,Y,7.7,34]},
      'E02/rel':{kila:[6.75,Y,-.2,10],tera:[8.0,Y,.1,6]},
      'E02/rel:tutup':{kila:[6.9,Y,-.35,14],tera:[8.1,Y,-.05,6]}
    },
    babak:{
      'E02/gerbong'({def}){
        const n=def.wadah.tetap.muat,letakId=(r,id)=>{let m=n;for(const x of r.isi('gerbong')){const l=r.benda(x).panjang;if(x===id)return m+(l-1)/2;m+=l}return m}
        kereta.s0=S0;taruhKereta(S0);aturTroli(TROLI[0]);gelap.pasang(0)
        pajangan.kosongkan('troli','gerbong')
        const dunia=i=>{const [x,y,z]=gerbong.sel(i),q=gerbong.g.localToWorld(new Vector3(x,y,z));return [q.x,q.y,q.z,0]}
        return {
          kamera:{putar:27,angkat:11,wadah:['rak'],titik:[[-6.0,Y+.75,6],[1.5,Y+1.4,5.8],[-3,Y+3.35,5],[-5.6,Y+1.7,8.8]],tegak:{putar:29,angkat:11.5},rebah:{putar:20,angkat:10}},
          wadah:{
            rak:{slot:(i,r,id)=>{const [x,y,z]=diTroli[id?paket.indexOf(id):min(4,i)];return [TROLI[0]+x,Y+y,TROLI[2]+z,0]},soket:false},
            gerbong:{slot:(i,r,id)=>id?dunia(letakId(r,id)):dunia(letakId(r)+max(0,i-(r?.kosong('gerbong')??0))),soket:false},
            tetap:{slot:i=>dunia(i),soket:false}
          },
          pasang(P){
            P.ikut('gerbong',gerbong.g);P.ikut('tetap',gerbong.g)
            return {tampil:(r,{awal,baca})=>nyalakanGerbong(baca.isi,awal,baca.lebih),
              async beres(){for(let i=0;i<10;i++)M.gerak.jeda(i*.05).then(()=>jendela.denyut(i));loko.nyala=1;loko.sorot(1);loko.asap(8);nyalaPeron(1,.5);M.bunyi?.('nyala')}}
          }
        }
      },
      'E02/rel'({def}){
        const n=def.wadah.tetap.muat,letakId=(r,id)=>{let m=n;for(const x of r.isi('mesin')){const l=r.benda(x).panjang;if(x===id)return slotMesin(m,l);m+=l}return m}
        pajangan.kosongkan('bak','mesin')
        return {
          kamera:{putar:0,angkat:50,wadah:['rak','tuas'],titik:[[.5,Y,CZ],[7.5,Y,CZ],[CX,Y+.4,-7.4],[6.8,Y+1.5,-.2],[CX,Y+1.2,1.2]],tegak:{putar:2,angkat:52},rebah:{putar:-45,angkat:43}},
          wadah:{
            rak:{slot:(i,r,id)=>{const [x,y,z]=diBak[id?paket.indexOf(id):min(4,i)];return [RAK[0]+x,Y+y,RAK[2]+z,0]},soket:false},
            mesin:{slot:(i,r,id)=>id?letakId(r,id):slotMesin(letakId(r)+max(0,i-(r?.kosong('mesin')??0)),1),soket:false},
            tetap:{slot:i=>slotMesin(i,1),soket:false}
          },
          alat:{meja:{di:[CX,Y-.4,CZ],sembunyi:true,tombol:false,skala:1.8},tuas:{di:[1.15,Y,-.35],ry:14,skala:1.7}},
          pasang(P){
            return {tampil(r,{awal,baca}){nyalakanMesin(baca.isi,awal);return awal||baca.meja!==meja?putarMeja(baca.meja,awal):.6},
              async beres(){await selesaiPutar;sinyal.atur(1);M.bunyi?.('buka',{bahan:'logam'});for(let i=0;i<10;i++)M.gerak.jeda(i*.05).then(()=>lampuTepi.denyut(i))}}
          }
        }
      }
    },
    tuntas(k,{langsung,varian:v=0,keadaan}){
      varian=((v%3)+3)%3
      const n=k.split('/')[1],b=keadaan?.b
      if(n==='gerbong'){
        const isi=b?isiDari(b,'gerbong'):['paket2','paket3']
        aturTroli(TROLI[0]);gelap.pasang(0);tampilGerbong(isi);tampilTroli(paket.filter(i=>!isi.includes(i)))
        if(langsung){isiG=10;nyalakanGerbong(10,true);loko.nyala=1;loko.sorot(1);nyalaPeron(1,0);kereta.s0=S1;taruhKereta(S1)}
      }
      if(n==='rel'){
        const isi=b?isiDari(b,'mesin'):['paket1']
        tampilMesin(isi);tampilBak(paket.filter(i=>!isi.includes(i)))
        if(langsung){nyalakanMesin(10,true);putarMeja(10,true);sinyal.pasang(1)}
      }
    },
    adegan:{
      async 'E02/buka:0'(){
        // Kereta mencoba berangkat, tersentak sedikit, lalu diam lagi.
        M.kam.bingkai([[-5.6,1,6],[5.6,1,3],[-3,4.1,5],[4.2,3.7,2.4]],{putar:34,angkat:10,longgar:1.04,tegak:{putar:58,angkat:8},rebah:{putar:28,angkat:9}},true)
        await M.gerak.jeda(.5)
        for(let i=0;i<2;i++){
          M.bunyi?.('mesin',{kuat:.6});uap(5);loko.asap(5)
          await M.gerak.dari(.75,(_,t)=>{taruhKereta(S0+.2*sin(t*PI)*(1-i*.4),1.5*t*(1-i*.4)*(1-t));for(let j=0;j<isiG;j++)jendela.pasang(j,1-.55*abs(sin(t*PI*2)))},{ease:'rata',atas:gerbong.g})
        }
        for(let j=0;j<isiG;j++)jendela.pasang(j,1)
        taruhKereta(S0)
      },
      async 'E02/buka:1'({tokoh}){
        M.kam.bingkai([[-10.1,1,8],[-10.1,4.2,10.2],[-6.6,1,9.1],[-5.9,2.6,7.4]],{putar:62,angkat:9,longgar:1.05,tegak:{putar:60,angkat:10},rebah:{putar:58,angkat:8}})
        for(const t of [tokoh.kila,tokoh.tera])t.lihat(new Vector3(-10,1.6,8.5))
        await M.gerak.jeda(.7)
      },
      async 'E02/buka:2'({tokoh}){
        const {kila}=tokoh
        kila.aturCahaya(.75)
        await kila.jalan([new Vector3(-9.15,Y,7.72)],{cepat:2.6})
        kila.lihat(new Vector3(-11,1.4,8.6))
        kila.aturCahaya(1.9)
        M.bunyi?.('nyala')
        await gelap.atur(0,.9)
      },
      async 'E02/buka:3'({tokoh}){
        const a=troli.position.x
        M.gerak.jeda(.9).then(()=>{M.kam.bingkai([[-8.6,1,8.8],[-1.0,1,8.8],[-4,3.6,5.4],[-1,2.6,8]],{putar:34,angkat:12,tegak:{putar:34,angkat:13},rebah:{putar:26,angkat:11}});tokoh.kila.aturCahaya(1.15)})
        M.bunyi?.('mesin',{kuat:.3})
        await M.gerak.dari(2.3,k=>aturTroli(a+(TROLI[0]-a)*k),{ease:'halus',atas:troli})
        M.bunyi?.('letak',{bahan:'kayu'})
      },
      async 'E02/gerbong:tutup:0'(){
        // Kereta yang sudah terang bergerak sendiri sampai ke tepi rel putar.
        M.kam.bingkai([[-5.6,1,8.8],[5,1,1],[4.4,3.8,.4],[-3,4,5]],{putar:36,angkat:12,longgar:1.08,tegak:{putar:44,angkat:15},rebah:{putar:28,angkat:11}})
        M.bunyi?.('mesin');uap(6)
        jalankan(S1,3.4).then(ya=>{if(!ya)return;kereta.s0=S1;M.kam.hentak(.04);uap(6);M.bunyi?.('letak',{bahan:'logam'})})
        await M.gerak.jeda(1.4)
      },
      async 'E02/gerbong:tutup:1'({tokoh}){
        M.kam.bingkai([[1.2,1,-7.2],[7.4,1,-3],[4,3.4,2.4],[4,1,-8]],{putar:8,angkat:26,longgar:1.05,tegak:{putar:10,angkat:32},rebah:{putar:2,angkat:24}})
        for(const t of [tokoh.kila,tokoh.tera])t.lihat(new Vector3(CX,1,CZ))
        await M.gerak.jeda(.6)
      },
      async 'E02/rel:tutup:0'(){
        M.kam.bingkai([[.6,1,-3.6],[7.4,1,-3.6],[4,1,-7.6],[7,2.7,-.2],[4,3.4,1.4]],{putar:14,angkat:30,tegak:{putar:16,angkat:36},rebah:{putar:4,angkat:27}})
        await M.gerak.jeda(.4)
      },
      async 'E02/tutup:0'({tokoh}){
        dudukkan(tokoh);aturTroli(-9.4)
        M.kam.ikuti({akar:buka.g},{putar:36,angkat:9,jarak:7.2,naik:1.35,tegak:{putar:34,angkat:9,jarak:9},rebah:{putar:30,angkat:8,jarak:8}},true)
        await M.gerak.jeda(.3)
      },
      async 'E02/tutup:1'({tokoh}){
        // Kereta mendaki titian tepat di depan matahari senja.
        dudukkan(tokoh)
        taruhKereta(max(kereta.s,sPutar+10))
        M.kam.ikuti({akar:gerbong.g},{putar:134,angkat:6,jarak:20,naik:1.2,tegak:{putar:128,angkat:4,jarak:21,naik:1.2},rebah:{putar:130,angkat:4,jarak:17,naik:1.2}},true)
        M.bunyi?.('mesin');loko.asap(8)
        jalankan(S2,11,'rata')
        await M.gerak.jeda(1.6)
      },
      async 'E02/tutup:2'(){
        M.kam.bingkai([[-10.5,3,-22],[-5.4,3,-20],[-8.4,8.2,-22.6],[-1.2,2,-15.5]],{putar:24,angkat:9,longgar:1.12,tegak:{putar:26,angkat:10},rebah:{putar:34,angkat:7}})
        M.gerak.jeda(.5).then(()=>{for(const [i,g] of tenda.entries())M.gerak.goyang(g,{kuat:.16,kali:4,detik:2.4,sumbu:'z'}).then(()=>i);M.bunyi?.('layar')})
        for(let i=0;i<5;i++)lampuBukit.atur(i,.9,{detik:.6,tunda:.4+i*.15})
        await M.gerak.jeda(.9)
      },
      async 'E02/tutup:3'({tokoh}){
        if(kereta.s<S2-1.5){taruhKereta(S2-1.5);jalankan(S2,5,'keluar')}
        dudukkan(tokoh)
        M.kam.ikuti({akar:buka.g},{putar:52,angkat:9,jarak:7.4,naik:1.3,tegak:{putar:46,angkat:9,jarak:9},rebah:{putar:52,angkat:8,jarak:7.8}},true)
        tokoh.kila.aturCahaya(1.4)
        await M.gerak.jeda(.5)
      }
    },
    sentuhan:[
      ...tiangLampu.map((q,i)=>({di:q,jari:.5,bunyi:'ketuk',saat:()=>lampuPeron.denyut(i)})),
      {di:[-2.4,3,5],jari:1.2,bunyi:'ketuk',saat:()=>{uap(3);M.gerak.goyang(gerbong.pintu,{kuat:.12,sumbu:'y'})}},
      {di:sinyal.titik(),jari:.6,bunyi:'letak',saat:()=>M.gerak.goyang(sinyal.g,{kuat:.05})}
    ],
    uji:{loko,gerbong,putar,troli,aturMeja,taruhKereta,J}
  }
}
const bubutKaca=()=>bubut([[.1,0],[.145,.08],[.155,.2],[.15,.32],[.12,.43]],{sisi:10})
