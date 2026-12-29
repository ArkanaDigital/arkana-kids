// Fajar di Pulau Harta. Derek dua katrol mengangkat peti dari bawah tebing, lalu Lipat terbang ke puncak mercusuar.
// Cahaya Kila naik cincin demi cincin di inti. Sesudah penuh, sinarnya berputar dan kota terang satu per satu.
import {Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,tabung,bola,batu,cincin,pahat,lembut} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {tabur,rumput} from '../../mesin/hias.mjs'
import {buatSuluh,buatPendar} from '../../mesin/lampu.mjs'
import {langitTeluk,kejauhan} from '../dunia.mjs'
import {balok,deretLampu,buatPajangan} from '../perabot.mjs'
import {buatTali} from '../tenda.mjs'
import {buatBerkas,lantaiMenara,rumahLampu,buatPita,buatBintang,tumpangi,berlayar} from '../laut.mjs'

const {PI,sin,cos,floor,min,max,hypot,abs}=Math
const YP=.5,YB=5.2,O=[6,-44],XC=-1.45,XB=1.6,ZD=-1.6,MIRING=46
const angka=[24,13,22].map(t=>({t,p:floor(t/10),q:t%10}))
const koin=id=>!id||id.startsWith('keping'),benda=id=>koin(id)?{rupa:'keping',nilai:1,label:'1',id}:{rupa:'kantong',nilai:10,label:'10',id}
const tinggiPeti=u=>.62+2.38*u,tinggiKeranjang=u=>max(.78,2.9-1.55*u)
const diPerahu=(i,id)=>[-.3+(i%5-2)*.66,YP+.42+floor(i/5)*.42+(koin(id)&&id?.1:0),3.45-floor(i/5)*.46,0,koin(id)&&id?55:0]
const diKeranjang=(i,id)=>[(i%4-1.5)*.62,.12+floor(i/4)*.36+(koin(id)&&id?.1:0),.34-floor(i/4)*.36,0,koin(id)&&id?55:0]
const papan=(x,kolom)=>i=>[O[0]+x+(i%kolom-(kolom-1)/2)*.66,YB+.52+floor(i/kolom)*.52,O[1]+2.2-floor(i/kolom)*.5,0,MIRING]
const kain=papan(-1.15,5),peti=papan(1.86,3),cincinY=k=>YB+.95+1.05*k
const slotInti=k=>[O[0],cincinY(k)-.34,O[1]-1.1,0],slotKecil=(n,q,i)=>[O[0]+(i-(q-1)/2)*.74,cincinY(n)-.42,O[1]-.72,0,62]

export default function bangun(M,{selesai}){
  langitTeluk(M,{zenit:'#121f5c',tengah:'#4d55a6',ufuk:'#ffb07c',bawah:'#2c4878',lebarUfuk:.1,nebula:['#8a62d0','#4f86d0'],awan:.45,bintang:2.2,
    matahari:{putar:82,angkat:14,warna:'#ffb88c',kuat:2.7},cahayaLangit:1.3,
    planet:[{putar:-15,angkat:14.5,jari:17,jenis:'samudra',warna:['#3f8fb8','#e0b878','#7fc0a0'],udara:'#9fd8ff',redup:.95}],
    kabut:{jauh:.0055,rendah:.012,surut:.5,mulai:20,warna:'#8d86b4',cahaya:'#ffc09a'}})
  M.aturAir({y:0,pusat:[2,-20],petak:76,dangkal:'#4aa6b4',dalam:'#173066'})
  const gA=new Group(),gB=new Group(),RA=perakit(M),RB=perakit(M);M.adegan.add(gA,gB)

  // Pantai, tebing dan derek -------------------------------------------------------------------------------------------
  const pantai=pulau(6.4,{biji:9,dalam:5,tepi:.1,gelombang:.1,tinggi:(x,z)=>YP+.7*lembut(-1.6,-4.4,z)}),T=(x,z)=>pantai.tinggi(x,z+1.4),tebing=pulau(1.25,{biji:4,dalam:3.4,tepi:.04,gelombang:.08,tinggi:()=>0})
  RA.pasang('pasir',pantai.atas,{z:-1.4,warna:'#e6c896'});RA.pasang('batuKarang',pantai.tebing,{z:-1.4})
  RA.pasang('rumput',tebing.atas,{x:-2.95,y:2.86,z:ZD-.2});RA.pasang('batuKarang',tebing.tebing,{x:-2.95,y:2.86,z:ZD-.2,warna:'#a98a7c'})
  for(let i=0;i<4;i++)RA.pasang('kayu',balok(.38,.1,1.35),{x:-3.42+i*.41,y:2.9,z:ZD,warna:['#c79a68','#b58a5b'][i%2]});RA.pasang('mainan',balok(.08,.16,1.4),{x:-1.99,y:2.87,z:ZD,warna:'#d8553c'})
  RA.di({z:ZD-.55},r=>{
    r.pasang('kayuGelap',balok(.36,5.9,.36),{y:YP-.1});r.pasang('kayu',balok(4.3,.28,.34),{x:.08,y:5.85});for(const s of [-1,1]){r.pasang('kayu',balok(1.5,.16,.2),{x:s*.62,y:5.05,rz:s*.8});r.pasang('kayuGelap',balok(1.3,.18,.24),{x:s*.55,y:YP+.35,rz:-s*.75})}
    for(const x of [XC,XB])r.pasang('besi',balok(.12,.5,.7),{x,y:5.45,z:.3})
  })
  // Perahu kayu di tepi air.
  RA.di({x:-.3,y:YP-.12,z:3.2},r=>{const b=[[-2.35,0],[-1.8,.72],[0,.95],[1.6,.74],[2.55,0],[1.6,-.74],[0,-.95],[-1.8,-.72]];r.pasang('kayu',pahat(b,.42,{r:.06,rebah:true}),{warna:'#b06f46'});r.pasang('kayuGelap',pahat(b.map(([x,y])=>[x*.86,y*.8]),.04,{r:.01,rebah:true}),{y:.43});for(let k=1;k<3;k++)r.pasang('kayu',balok(3.5,.42*k,.44),{y:.44,z:.25-.46*k,warna:'#8f6548'})})
  p.pohon(RA,{x:4.3,z:-3.6,y:T(4.3,-3.6),s:1.5,biji:2});p.pohon(RA,{x:-4.4,z:-4.2,y:T(-4.4,-4.2),s:1.3,biji:6,jenis:'cemara'});p.batuan(RA,{x:4.6,z:.4,y:T(4.6,.4),jumlah:4,besar:.75,biji:5});p.batuan(RA,{x:-4.8,z:.6,y:T(-4.8,.6),jumlah:4,besar:.8,biji:15});p.tong(RA,{x:3.7,z:-1.6,y:T(3.7,-1.6)});p.krat(RA,{x:3.2,z:-2.6,y:T(3.2,-2.6),s:1})
  RA.jadi(gA,{nama:'pantai harta'})
  gA.add(rumput(M,{jumlah:240,luas:[-6,-7.6,6,-1.8],tinggi:T,boleh:(x,z)=>hypot(x,z+1.4)<5.6&&!(abs(x)<2.6&&z>-3),besar:.9,warna:['#8aa850','#a5b95c','#7a9a58']}),
    tabur(M,{geometri:batu(.09,{biji:2,rincian:0,pipih:.6,datar:true}),bahan:M.bahan('batu',{warna:'#ffffff'}),jumlah:150,biji:4,bayang:false,nama:'kerang',letak(r){const x=r.antara(-6,6),z=r.antara(-5,4.6);return hypot(x,z+1.4)<5.8?{x,z,y:T(x,z)-.01,s:r.antara(.4,1.3),ry:r.antara(0,6),warna:r.pilih(['#f4dcb4','#d9b890','#f0c0a0','#fff0d8'])}:null}}))
  const petiG=new Group(),PT=perakit(M,{ao:false}),tutupPeti=new Group(),TP=perakit(M,{ao:false}),keranjang=new Group(),KR=perakit(M,{ao:false})
  PT.pasang('besi',kotak(1.02,.5,.8,{r:.04}),{warna:'#7e8ea0'});for(const x of [-.36,.36])PT.pasang('kuningan',balok(.12,.54,.86),{x,y:-.01});PT.pasang('kuningan',balok(.2,.22,.08),{y:.2,z:.42});for(const x of [-.5,.5])PT.pasang('besi',tabung(.03,.03,.62,{sisi:6,r:0}),{x,y:.45,rz:-x*.95});PT.jadi(petiG,{nama:'peti besi',diam:false})
  TP.pasang('besi',kotak(1.04,.2,.82,{r:.05}).translate(0,0,.41),{warna:'#8d9db0'});for(const x of [-.36,.36])TP.pasang('kuningan',balok(.12,.23,.88).translate(0,0,.41),{x});TP.jadi(tutupPeti,{nama:'tutup peti',diam:false});tutupPeti.position.set(0,.5,-.41);petiG.add(tutupPeti)
  const intiKecil=deretLampu(M,{geometri:bola(.24,{sisi:18}),letak:[{x:0,y:.62,z:0}],warna:'#ffe08a',halo:1.3,kuat:.8,terang:2.4,induk:petiG,nama:'inti kecil'})
  KR.pasang('kayu',kotak(2.7,.1,1.35,{r:.03}),{warna:'#c49a63'});for(const z of [-.66,.66])for(const y of [.1,.22])KR.pasang('kain',balok(2.74,.09,.06),{y,z,warna:'#d7b27a'});for(const x of [-1.34,1.34]){for(const y of [.1,.22])KR.pasang('kain',balok(.06,.09,1.34),{x,y,warna:'#d7b27a'});KR.pasang('kayuGelap',tabung(.03,.03,1.86,{sisi:6,r:0}),{x,y:.1,rz:x>0?.8:-.8,z:-.3})}
  KR.jadi(keranjang,{nama:'keranjang derek',diam:false});gA.add(petiG,keranjang)
  const katrol=[XC,XB].map(x=>{const g=new Group(),r=perakit(M,{ao:false});r.pasang('kuningan',tabung(.34,.34,.12,{sisi:22}).rotateX(PI/2).translate(0,0,-.06));for(let i=0;i<3;i++)r.pasang('kuninganTempa',balok(.6,.06,.16),{y:-.03,rz:i*PI/3});r.jadi(g,{nama:'katrol',diam:false});g.position.set(x,5.45,ZD);gA.add(g);return g}),talinya=buatTali(M,3,{r:.028,warna:'#f0d8a4',induk:gA,nama:'tali derek'})
  let naik=0
  const a3=new Vector3(),b3=new Vector3()
  function derek(u,geser=0){
    naik=u;petiG.position.set(XC-1.25*geser,tinggiPeti(u)+.3*sin(PI*geser),ZD);keranjang.position.set(XB,tinggiKeranjang(u),ZD+.25)
    talinya.atur(0,a3.set(petiG.position.x,petiG.position.y+1.0,ZD),b3.set(XC-.3*geser,5.5,ZD));talinya.atur(1,a3.set(XC,5.78,ZD),b3.set(XB,5.78,ZD));talinya.atur(2,a3.set(XB,tinggiKeranjang(u)+1.38,ZD),b3.set(XB,5.5,ZD));katrol.forEach(g=>{g.rotation.z=-u*5})
  }
  const bukaPeti=(u,detik)=>{const b=-1.9*u;intiKecil.atur(0,u,{detik});if(!detik){tutupPeti.rotation.x=b;return}M.gerak.dari(detik,k=>{tutupPeti.rotation.x=b*k},{ease:'keluar',atas:tutupPeti})}

  // Puncak mercusuar dan inti cahaya ----------------------------------------------------------------------------------
  const [ox,oz]=O
  lantaiMenara(RB,{x:ox,y:YB,z:oz,r:3.8});rumahLampu(RB,{x:ox,y:YB,z:oz-1.1,r:1.95,t:4.7})
  for(const [x,l,warna] of [[-1.15,3.5,'#b8452f'],[1.86,2.2,'#7a5638']])RB.di({x:ox+x,y:YB,z:oz+1.95},r=>{r.pasang(x<0?'kain':'kayu',kotak(l,.06,1.6,{r:.02}).translate(0,-.06,0),{y:.72,rx:MIRING*PI/180,warna});for(const s of [-1,1])r.pasang('kayuGelap',balok(.12,.62,.5),{x:s*(l/2-.2),z:-.1})})
  for(let i=0;i<10;i++){const [x,y,z]=kain(i);RB.pasang('kain',cincin(.24,.02,{sisi:22,ruas:4}),{x,y:y+.012,z:z+.012,rx:MIRING*PI/180,warna:'#ffe3a4'})}
  RB.jadi(gB,{nama:'puncak mercusuar'})
  // Dari atas mercusuar bintangnya tampak banyak sekali. Taburannya baru ada sesudah lampunya menyala.
  const taburan=buatBintang(M,{pusat:new Vector3(ox-2,13,oz-4),putar:[-6,66],angkat:[6.5,25],jumlah:760,kuat:1.3})
  const inti=angka.map(({p:n,q})=>{
    const g=new Group(),r=perakit(M),letak=[],j=1.28,m=n+1
    r.pasang('kuninganTempa',tabung(.62,.5,.36,{sisi:24}),{x:ox,y:YB+.16,z:oz-1.1});r.pasang('kaca',tabung(.42,.42,1.05*m+.1,{sisi:20,r:0}),{x:ox,y:YB+.5,z:oz-1.1})
    for(let k=0;k<m;k++){
      r.pasang('kuningan',cincin(j,.05,{sisi:40,ruas:7}),{x:ox,y:cincinY(k),z:oz-1.1});r.pasang('kuningan',tabung(.4,.3,.08,{sisi:20}),{x:ox,y:cincinY(k)-.42,z:oz-1.1});for(let i=0;i<4;i++)r.pasang('kuningan',balok(j-.4,.04,.05),{x:ox+(j+.4)/2*cos(i*PI/2+PI/4),z:oz-1.1+(j+.4)/2*sin(i*PI/2+PI/4),y:cincinY(k)-.03,ry:-(i*PI/2+PI/4)})
      for(let i=0;i<10;i++){const a=PI*.75-i*PI/5;letak.push({x:ox+j*cos(a),y:cincinY(k)+.1,z:oz-1.1+j*sin(a),warna:['#ffc85a','#ffb066','#ffd98a'][k%3]})}
    }
    r.pasang('kuninganTempa',kotak(q*.62+.2,.1,.5,{r:.04}),{x:ox,y:cincinY(m)-.56,z:oz-.78});for(let i=0;i<q;i++){const [x,y,z]=slotKecil(m,q,i);r.pasang('kuningan',cincin(.23,.03,{sisi:20,ruas:5}).rotateX(62*PI/180),{x,y,z});letak.push({x,y:y+.42,z:z-.1,warna:'#9fe0ff'})}
    r.jadi(g,{nama:'inti cahaya'});gB.add(g)
    return {g,m,q,lampu:deretLampu(M,{geometri:bola(.115,{sisi:12}),letak,halo:.42,kuat:.55,terang:2.6,induk:g,nama:'lampu inti'})}
  })
  const pusatInti=buatPendar(M,{jari:2.7,warna:'#ffcf7a',kuat:0});pusatInti.position.set(ox,YB+2.4,oz-1.5);gB.add(pusatInti)
  const sorot=new Group(),sinar=[-1,1].map(s=>{const b=buatBerkas(M,{warna:'#fff0bd',lebar:2.4,kuat:0,inti:.001,induk:sorot});b.atur(new Vector3(s*1.6,0,0),new Vector3(s*46,1.5,0));return b});sorot.position.set(ox,YB+2.9,oz-1.1);sorot.visible=false;gB.add(sorot)

  // Kota gelap di seberang yang terang satu per satu ----------------------------------------------------------------------
  const RK=perakit(M,{ao:false}),jendela=[],tanahKota=pulau(9,{biji:3,dalam:3,tinggi:()=>.7})
  for(const [kx,kz,n] of [[-13,-92,9],[24,-86,8]]){
    RK.pasang('rumput',tanahKota.atas,{x:kx,z:kz,warna:'#54705a'});RK.pasang('batuKarang',tanahKota.tebing,{x:kx,z:kz})
    for(let i=0;i<n;i++){const x=kx-7+i*14/(n-1),z=kz+2.4*sin(i*2.3),t=2+1.5*abs(sin(i*1.7+kx)),l=1.35;RK.pasang('cat',balok(l,t,1.3),{x,y:.6,z,warna:['#c9876a','#d8b98a','#8fa9b0','#b9836f'][i%4]});RK.pasang('cat',tabung(l*.78,.05,.95,{sisi:4,r:0}).rotateY(PI/4),{x,y:.6+t,z,warna:['#7b4a55','#3d6470'][i%2]});jendela.push({x:x-.25,y:.6+t*.62,z:z+.68},{x:x+.3,y:.6+t*.34,z:z+.68})}
  }
  RK.jadi(M.adegan,{nama:'kota seberang',bayang:false})
  const kota=deretLampu(M,{geometri:balok(.42,.55,.06),letak:jendela,warna:'#ffd27a',halo:1.7,kuat:.5,terang:2.6,nama:'jendela kota'})
  kejauhan(M,{selesai:id=>id==='E06'?false:selesai(id),tanpa:['mercusuar','harta'],letak:{bukit:[-34,-58,2.2],stasiun:[44,-50,2]},bayang:false})
  const pita=[[0,.42],[.58,1]].map(([dari,sampai])=>buatPita(M,[[ox,YB+6.6,oz-1.1],[ox+3,YB+13,oz-18],[ox-9,30,oz-60],[ox-34,58,oz-150],[ox-66,82,oz-250]],{dari,sampai,lebar:2.2,kuat:1.1}))
  buatSuluh(M,{induk:gA,di:[.6,3.4,2.6],warna:'#ffcf96',kuat:20,jarak:11});const suluhInti=buatSuluh(M,{induk:gB,di:[ox,YB+2.6,oz+.9],warna:'#ffc983',kuat:44,jarak:12,nyala:.35})

  const pajangan=buatPajangan(M);let varian=0,putaran=0,terang=0
  const tampilkan=n=>{gA.visible=n!==1;gB.visible=n!==0},isiDari=(b,w)=>Object.entries(b||{}).filter(([,[x]])=>x===w)
  M.ambien((t,dt)=>{if(!putaran)return;sorot.rotation.y+=dt*.55*putaran;pusatInti.material.uniforms.uKuat.value=terang*(1+.06*sin(t*3))})
  const cahayaInti=n=>{const u=n/(angka[varian].t+10);terang=.75*u;pusatInti.material.uniforms.uKuat.value=terang;suluhInti.atur(.35+.65*u,{detik:.5})}
  function menyala(detik){
    putaran=1;sorot.visible=true;terang=1.05
    M.gerak.dari(detik||.01,k=>{for(const b of sinar)b.kuat(.34*k);M.langit.terang?.(1+.16*k)},{atas:sorot})
    if(detik)kota.hingga(jendela.length,{detik:.35,jeda:.09,tunda:.5});else for(let i=0;i<jendela.length;i++)kota.pasang(i,1)
  }
  const tampilInti=()=>inti.forEach((q,i)=>{q.g.visible=i===varian})
  function isiInti(b){
    const {p:n,q}=angka[varian],m=n+1,di=(w,f)=>isiDari(b,w).map(([id,[,i]])=>[benda(id),[...f(i),koin(id)?1.15:1.1]]),buat=(k,rupa,f)=>Array.from({length:k},(_,i)=>[benda(rupa+(i+1)),[...f(i),rupa==='keping'?1.15:1.1]])
    // Slot pajangan memakai lima angka: tempat, putaran, lalu besar. Keping di papan cukup direbahkan oleh papannya.
    const rata=l=>l.map(([x,q])=>[x,q.length>5?[q[0],q[1],q[2],q[3],q[5]]:q])
    pajangan.isi('inti',rata(b?[...di('inti',slotInti),...di('cekungan',i=>slotKecil(m,q,i)),...di('kain',kain),...di('peti',peti)]:[...buat(n,'kantong',slotInti),...buat(q,'keping',i=>slotKecil(m,q,i))]),gB)
  }
  function tata({varian:v,langkah=0}){
    varian=((v%3)+3)%3
    const {p:n}=angka[varian]
    tampilkan(langkah>2?1:0);tampilInti();derek(0);taburan.visible=langkah>3;bukaPeti(0);intiKecil.pasang(0,0);putaran=0;sorot.visible=false;cahayaInti(0)
    for(let i=0;i<jendela.length;i++)kota.pasang(i,0)
    for(const q of inti)for(let i=0;i<q.m*10+q.q;i++)q.lampu.pasang(i,0)
    for(const q of pita)q.nyala(0)
    pajangan.kosongkan('keranjang');pajangan.isi('perahu',Array.from({length:n+1},(_,i)=>[benda('kantong'+(i+1)),[...diPerahu(i,'kantong1').slice(0,4),1.1]]),gA);isiInti()
  }
  tata({varian:0})
  const v3=q=>new Vector3(q[0],q[1],q[2]),kam=(titik,o,langsung)=>M.kam.bingkai(titik,{longgar:1.04,...o,tegak:o.tegak||{putar:o.putar,angkat:o.angkat},rebah:o.rebah||{putar:o.putar,angkat:o.angkat}},langsung)
  const dekatKila=()=>kam([[ox-3.3,YB,oz-.7],[ox+.4,YB,oz-1.1],[ox-1.6,YB+3,oz-.9]],{putar:-52,angkat:11})
  return {
    rona:'pagi',pasca:{pajanan:1.1,mekar:.26},suasana:'teluk',lantai:'air',tanah:(x,z)=>hypot(x-ox,z-oz)<3.7?YB:hypot(x,z+1.4)<5.8?T(x,z):-9,
    teduh:{pusat:new Vector3(3,3,-20),jari:30},
    titik:{
      pantai:{di:[-2.8,YP,1.6],hadap:38,nama:'Pulau Harta',tera:[2.85,YP,1.9,-34],lantai:'air',kamera:{putar:0,angkat:13,titik:[[0,5.6,ZD]]}},
      puncak:{di:[ox-2.45,YB,oz-.7],hadap:34,nama:'puncak mercusuar',tera:[ox+2.5,YB,oz-.7,-34],lantai:'batu',kamera:{putar:0,angkat:12,titik:[[ox,YB+4.4,oz-1]]},tanda:{titik:[[ox+14,.6,-80],[ox+14,20,-80],[ox+10,9,-80]],putar:-24,angkat:5}}
    },
    jalan:[['pantai','puncak',[[-3,YP,3]]]],
    tata,
    peran:{'E06/buka':{kila:[-.9,YP,1.7,30],tera:[.5,YP,1.9,10],lipat:[-3.6,0,6.4,-14]},'E06/derek':{lipat:false},'E06/2':{lipat:[-3.2,0,5.9,-10]},'E06/inti':{lipat:false},'E06/inti:tutup':{kila:[ox-2.45,YB,oz-.7,-24],lipat:false},'E06/4':{lipat:false},'E06/tutup':{kila:[ox-2.45,YB,oz-.7,-24],lipat:[ox+5.6,YB+.5,oz+.2,172]}},
    perjalanan:{
      async 'E06>puncak'({tokoh}){
        tampilkan(2);bukaPeti(0,0)
        const turun=tumpangi(M,tokoh)
        M.kam.ikuti(tokoh.lipat,{putar:14,angkat:12,jarak:11,naik:1.2,tegak:{putar:12,angkat:11,jarak:14},rebah:{putar:14,angkat:11,jarak:10}},true);M.bunyi?.('layar')
        await berlayar(M,tokoh.lipat,[[-3.2,0,5.9],[-6.2,.7,1.4],[-7.4,3.4,-10],[-3.4,6.6,-26],[1.2,6.8,-36.5]],{detik:5.2})
        turun();tokoh.lipat.akar.visible=false;tokoh.kila.taruh(new Vector3(ox-2.45,YB,oz-.7),34*PI/180);tokoh.tera.taruh(new Vector3(ox+2.5,YB,oz-.7),-34*PI/180);tampilkan(1)
      }
    },
    babak:{
      'E06/derek'({varian:v}){
        varian=((v%3)+3)%3;pajangan.kosongkan('perahu','keranjang');M.gerak.hentikan(petiG);derek(0);keranjang.updateMatrixWorld(true)
        return {
          kamera:{putar:0,angkat:16,wadah:['perahu','keranjang'],titik:[[-3.2,YP,1.6],[3.2,YP,1.6],[0,YP,4.1],[0,6.1,ZD]],tegak:{putar:0,angkat:16},rebah:{putar:2,angkat:13}},
          wadah:{perahu:{slot:(i,r,id)=>diPerahu(i,id),soket:false,skala:1.1},keranjang:{slot:(i,r,id)=>{const [x,y,z,a,b]=diKeranjang(i,id);return [XB+x,2.9+y,ZD+.25+z,a,b]},soket:false,skala:1.05}},
          pasang(P){
            P.ikut('keranjang',keranjang)
            return {
              tampil(r,{awal,baca}){
                const a=naik,b=baca.tinggi
                if(awal){derek(b);return 0}
                if(abs(a-b)<1e-4)return .2
                M.bunyi?.('rantai',{kuat:.7});M.gerak.dari(1,k=>derek(a+(b-a)*k),{ease:'lenting',atas:petiG})
                return .95
              },
              async beres(){M.gerak.hentikan(petiG);await M.gerak.dari(.8,k=>derek(1,k),{ease:'halus',atas:petiG});M.bunyi?.('letak',{bahan:'kayu'});M.kam.hentak(.04);bukaPeti(1,.8);M.percik(new Vector3(XC-1.25,3.9,ZD),{jenis:'bintang',jumlah:20});await M.gerak.jeda(.8)}
            }
          }
        }
      },
      'E06/inti'({varian:v}){
        varian=((v%3)+3)%3;tampilkan(1);tampilInti();pajangan.kosongkan('inti')
        const {p:n,q}=angka[varian],{lampu}=inti[varian],jumlah=(n+1)*10+q
        return {
          kamera:{putar:0,angkat:16,wadah:['kain','peti','inti','cekungan','kila'],titik:[[ox-3.1,YB,oz-.4],[ox+3.1,YB,oz-.4],[ox,YB,oz+2.7],[ox,cincinY(n)+.5,oz-1.1]],tegak:{putar:0,angkat:17},rebah:{putar:0,angkat:13}},
          wadah:{peti:{slot:(i,r,id)=>peti(i),soket:false,skala:1.15},kain:{slot:(i,r,id)=>koin(id)?kain(i):[ox-1.15,YB+.62,oz+2.05,0],soket:false,skala:1.15},inti:{slot:i=>slotInti(i),soket:false,skala:1.1},cekungan:{slot:i=>slotKecil(n+1,q,i),soket:false,skala:1.15}},
          alat:{kila:{di:[ox-2.45,YB+.55,oz-.7],sembunyi:true,skala:1.5}},
          pasang:P=>({
            tampil(r,{awal,baca,kejadian}){
              const k=(kejadian||[]).find(x=>x.jenis==='cahaya')
              if(awal||!k){for(let i=0;i<jumlah;i++)lampu.pasang(i,i<baca.cahaya?1:0);cahayaInti(baca.cahaya);return awal?0:.2}
              if(k.ke<k.dari){lampu.hingga(k.ke,{detik:.2,jeda:.012});cahayaInti(k.ke);M.bunyi?.('padam');return .5}
              P.tokoh?.kila?.kedipkan?.(2);for(let i=0;i<k.dari;i++)lampu.pasang(i,1)
              const jeda=.06;for(let i=k.dari;i<k.ke;i++)lampu.atur(i,1,{detik:.16,tunda:.15+(i-k.dari)*jeda})
              for(let g=floor(k.dari/10);g<k.ke/10;g++)M.gerak.jeda(.15+max(0,g*10-k.dari)*jeda).then(()=>M.bunyi?.('nyala',{nada:g*2}))
              const detik=.4+(k.ke-k.dari)*jeda;M.gerak.jeda(detik*.7).then(()=>cahayaInti(k.ke))
              return detik
            },
            async beres(){M.bunyi?.('berhasil');menyala(1.6);M.percik(new Vector3(ox,YB+3,oz),{jenis:'bintang',jumlah:40,sebar:3});await M.gerak.jeda(1.2)}
          })
        }
      }
    },
    tuntas(k,{varian:v=0,keadaan,langsung}){
      varian=((v%3)+3)%3
      const {t}=angka[varian]
      if(k.endsWith('derek')){
        const w=(n,f)=>isiDari(keadaan?.b,n).map(([id,[,i]])=>{const q=f(i,id);return [benda(id),[q[0],q[1],q[2],0,1.05]]})
        derek(1,1);if(langsung)bukaPeti(1);pajangan.isi('perahu',w('perahu',diPerahu),gA);pajangan.isi('keranjang',w('keranjang',diKeranjang),keranjang)
      }
      if(k.endsWith('inti')){taburan.visible=true;tampilkan(1);tampilInti();isiInti(keadaan?.b);for(let i=0;i<t+10;i++)inti[varian].lampu.pasang(i,1);cahayaInti(t+10);if(langsung)menyala(0)}
    },
    adegan:{
      async 'E06/buka:0'(){kam([[-6,-.3,6],[2.6,YP,1.8],[0,6.2,ZD]],{putar:22,angkat:7},true);await M.gerak.jeda(.9)},
      async 'E06/buka:1'({tokoh}){tokoh.tera.aturJarum?.(PI);kam([[-3.8,YP,ZD],[2.6,YP,2],[0,5.6,ZD]],{putar:10,angkat:8});await M.gerak.jeda(.6)},
      async 'E06/derek:tutup:0'(){kam([[-4,2.9,ZD],[-1.2,2.9,ZD],[-2.7,4.9,ZD]],{putar:14,angkat:14});await M.gerak.jeda(.7)},
      async 'E06/inti:tutup:0'(){kam([[ox-4.4,YB-1.4,oz],[ox+4.4,YB-1.4,oz],[ox,YB+6.6,oz-1]],{putar:16,angkat:5});await M.gerak.jeda(1)},
      async 'E06/inti:tutup:1'(){dekatKila();await M.gerak.jeda(.5)},
      async 'E06/tutup:0'({tokoh}){tokoh.kila.aturCahaya(1.5);dekatKila();await M.gerak.jeda(.5)},
      async 'E06/tutup:1'(){kam([[ox-3.6,YB,oz],[ox+7.6,YB,oz],[ox,YB+7.6,oz-1]],{putar:15,angkat:5});M.gerak.dari(2.6,k=>{pita[0].nyala(k)},{ease:'rata',atas:pita[0].m});M.gerak.dari(1.4,k=>{pita[1].nyala(k)},{ease:'rata',tunda:2.2,atas:pita[1].m});M.bunyi?.('layar');await M.gerak.jeda(1.2)},
      async 'E06/tutup:2'(){for(const q of pita)q.nyala(1);await M.gerak.jeda(.3)},
      async 'E06/tutup:3'({tokoh}){
        for(const q of pita)q.nyala(1)
        tumpangi(M,tokoh);M.kam.ikuti(tokoh.lipat,{putar:16,angkat:7,jarak:11,naik:1.4,tegak:{putar:15,angkat:7,jarak:14},rebah:{putar:16,angkat:7,jarak:10}});M.bunyi?.('mesin')
        berlayar(M,tokoh.lipat,[[ox+5.6,YB+.5,oz+.2],[ox+7,YB+2.4,oz-6],[ox+2,YB+6,oz-18],[ox-10,YB+13,oz-40]],{detik:9});await M.gerak.jeda(1.2)
      }
    },
    uji:{derek,menyala}
  }
}
