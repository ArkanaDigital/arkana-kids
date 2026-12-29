// Malam paling gelap di mercusuar. Cahaya Kila mengenai cermin, terbagi dua, lalu berbelok naik ke tiang angka.
// Di balkon, dua sinar yang sama berjalan di atas laut sampai pelampung merah, dan pulau kecil muncul dari gelap.
import {Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,tabung,bola,batu,cincin,papan,lembut} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {tabur,rumput} from '../../mesin/hias.mjs'
import {buatSuluh,buatPendar} from '../../mesin/lampu.mjs'
import {langitTeluk,kejauhan} from '../dunia.mjs'
import {balok,deretLampu,buatPajangan} from '../perabot.mjs'
import {buatBerkas,lantaiMenara,rumahLampu} from '../laut.mjs'

const {PI,min,max,abs,round,hypot}=Math
const YD=.9,YB=3.6,BZ=-30,SISI={kuning:-1,biru:1},CAHAYA={kuning:'#ffcf5e',biru:'#6fc3ff'},MAKS=18
const angka=[{sumber:8,lensa:[3,1,6,-2,4],dekat:12,jauh:15},{sumber:10,lensa:[2,1,4,-1,3],dekat:13,jauh:15},{sumber:6,lensa:[3,2,6,-1,5],dekat:11,jauh:14}]
const lensa=(n,i)=>({rupa:'lensa',nilai:n,id:'lensa'+(i+1),label:(n<0?'−':'+')+abs(n),warna:n<0?'ungu':'jingga'})
// Tempat pemasangan yang sama dipakai di dua tempat. `ujung(sisi,n)` menerjemahkan angka menjadi titik di dunia.
const A={y:YD,z:0,rak:2.75,ujung:(s,n)=>new Vector3(s*2.3,YD+.95+.27*n,0),label:(s,n)=>[s*1.84,YD+1.2+.27*n,.12],kila:[-2.55,YD,2.7,34],tera:[2.6,YD,2.6,-34]}
const C={y:YB,z:BZ-1.4,rak:BZ+1.75,ujung:(s,n)=>new Vector3(s*(2.75-.115*n),.16,-38.2-1.1*n),label:(s,n)=>[s*(2.75-.115*n)+s*.15,1.15,-38.2-1.1*n],kila:[-2.5,YB,BZ+.75,30],tera:[2.5,YB,BZ+.75,-30]}
const diRak=(T,i)=>[(i-2)*.98,T.y+.42,T.rak,0],diJalur=(T,s,i)=>[s*(i?1.74:.77),T.y+.6,T.z,0]

/** Cermin, dudukan lensa, sinar, lampu angka dan tulisan untuk satu tempat. */
function buatSinar(M,g,T,{besarLampu,besarAngka,halo}){
  const R=perakit(M),tinggi=T.y+.95,pusat=new Vector3(0,tinggi,T.z),sudut=s=>new Vector3(s*2.3,tinggi,T.z),tegak=T===A
  R.di({y:T.y,z:T.z},r=>{
    r.pasang('kayuGelap',balok(.36,.6,.36));r.pasang('kuninganTempa',tabung(.28,.32,.1,{sisi:18}),{y:.58})
    for(const s of [-1,1]){
      r.pasang('kuningan',balok(.5,.56,.05),{x:s*.19,y:.67,ry:s*PI/4});r.pasang('es',balok(.42,.48,.02),{x:s*.21,y:.71,z:.03,ry:s*PI/4})
      for(const x of [.77,1.74]){r.pasang('kuninganTempa',tabung(.08,.055,.52,{sisi:10,r:0}),{x:s*x});r.pasang('kuningan',tabung(.29,.25,.08,{sisi:22}),{x:s*x,y:.51})}
      r.pasang('kayuGelap',balok(.3,.56,.3),{x:s*2.3});const cermin=(j,t)=>tegak?tabung(j,j,t,{sisi:24}):tabung(j,j,t,{sisi:24}).rotateX(-PI/2),l=tegak?{rz:s*PI/4}:{ry:s*PI/4}
      r.pasang('kuningan',cermin(.36,.06),{x:s*2.3+(tegak?s*.03:0),y:.91,...l});r.pasang('es',cermin(.3,.075),{x:s*2.3+(tegak?s*.03:0),y:.91,...l})
    }
  })
  R.di({y:T.y,z:T.rak},r=>{r.pasang('kayu',papan(5.0,.62,.09,{biji:T.y*10|0}),{y:.33});for(const x of [-2.1,0,2.1])r.pasang('kayuGelap',balok(.16,.34,.46),{x});for(let i=0;i<5;i++)r.pasang('kuningan',cincin(.3,.022,{sisi:22,ruas:4}),{x:(i-2)*.98,y:.425})})
  R.jadi(g,{nama:'meja sinar'})
  const dari=buatBerkas(M,{warna:'#ffe6a8',lebar:.3,induk:g}),jalur={},kini={kuning:0,biru:0}
  for(const [j,s] of Object.entries(SISI)){
    const warna=CAHAYA[j],q={s,datar:buatBerkas(M,{warna,lebar:.3,induk:g}),naik:buatBerkas(M,{warna,lebar:tegak?.34:.6,inti:tegak?.035:.05,induk:g}),temu:buatBerkas(M,{warna,lebar:.34,induk:g}),
      lampu:deretLampu(M,{geometri:bola(besarLampu,{sisi:10}),letak:Array.from({length:MAKS+1},(_,n)=>{const e=T.ujung(s,n);return tegak?{x:e.x+s*.24,y:e.y,z:-.02}:{x:e.x,y:.14,z:e.z}}),warna,halo:besarLampu*3.2,kuat:.4,terang:2,induk:g,nama:'lampu angka '+j}),
      kepala:deretLampu(M,{geometri:bola(besarLampu*1.7,{sisi:14}),letak:[{x:0,y:0,z:0}],warna,halo,kuat:.8,terang:2.6,induk:new Group(),nama:'ujung sinar'}),tulis:M.angka.tulisan('8',{tinggi:besarAngka,warna,terang:1.2})}
    q.g=new Group();q.kepala.pasang(0,1);for(const m of q.kepala.isi)q.g.add(m)
    g.add(q.g,q.tulis);q.datar.atur(pusat,sudut(s));jalur[j]=q
  }
  function gambar(j,n){
    const q=jalur[j],e=T.ujung(q.s,n);kini[j]=n
    q.naik.atur(sudut(q.s),e);q.g.position.copy(e);q.tulis.position.set(...T.label(q.s,n));q.tulis.ganti(String(round(n)))
    for(let i=0;i<=MAKS;i++)q.lampu.pasang(i,max(0,min(1,n-i+.5)))
  }
  return {kini,jalur,sumber(v){dari.atur(v,pusat)},pasang(u){for(const j in SISI)gambar(j,u[j])},temu(j,titik){titik?jalur[j].temu.atur(T.ujung(SISI[j],kini[j]),titik):jalur[j].temu.g.visible=false},
    atur(u,detik=.85){let ubah=false;for(const j in SISI){const a=kini[j],b=u[j];if(a===b)continue;ubah=true;M.gerak.dari(detik,k=>gambar(j,a+(b-a)*k),{ease:'halus',atas:jalur[j].g})}return ubah?detik:0}}
}

export default function bangun(M,{selesai}){
  langitTeluk(M,{zenit:'#03061c',tengah:'#0b1740',ufuk:'#27407a',bawah:'#081226',lebarUfuk:.13,nebula:['#5a49b8','#2f6fb0'],awan:.15,bintang:1.8,
    matahari:{putar:112,angkat:38,warna:'#9fb4ee',kuat:1.25},cahayaLangit:1,planet:[],
    kabut:{jauh:.006,rendah:.012,surut:.5,mulai:20,warna:'#18264f',cahaya:'#4b62a0'}})
  M.aturAir({y:0,pusat:[0,-20],petak:76,dangkal:'#235a80',dalam:'#060f2c'})
  const gA=new Group(),gB=new Group(),RA=perakit(M),RB=perakit(M);M.adegan.add(gA,gB)

  // Karang mercusuar, tiang angka dan pintu ---------------------------------------------------------------------------
  const karang=pulau(7.4,{biji:12,dalam:5,tepi:.1,gelombang:.09,tinggi:(x,z)=>YD+.5*lembut(4.6,7,hypot(x,z))*lembut(2,-2,z)}),T=(x,z)=>karang.tinggi(x,z+.4)
  RA.pasang('rumput',karang.atas,{z:-.4,warna:'#5c7a55'});RA.pasang('batuKarang',karang.tebing,{z:-.4})
  p.mercusuar(RA,{x:0,z:-2.7,y:YD-.05,tinggi:8.6,r:1.5,nyala:false})
  for(let i=0;i<9;i++)RA.pasang('batu',batu(.42,{biji:i%5+2,rincian:1,pipih:.22}),{x:(i%3-1)*.75+.2*Math.sin(i*2.1),z:1+floor3(i)*.62,y:YD-.05,ry:i*1.7,warna:['#8f8a98','#7d7988','#a09aa4'][i%3]})
  for(const s of [-1,1]){RA.pasang('kayuGelap',balok(.14,6.1,.12),{x:s*2.54,y:YD,z:-.16});RA.pasang('kuningan',bola(.12,{sisi:12}),{x:s*2.54,y:YD+6.2,z:-.16});for(let n=0;n<=MAKS;n++)RA.pasang('kuningan',balok(n%5?.16:.3,.03,.05),{x:s*(2.54+(n%5?0:.07)),y:YD+.935+.27*n,z:-.08})}
  RA.di({z:-1.12,y:YD-.02},r=>{r.pasang('batu',balok(1.5,.12,.5),{warna:'#8d8795'});for(const s of [-1,1])r.pasang('batu',balok(.2,1.75,.3),{x:s*.62,y:.1});r.pasang('batu',balok(1.5,.22,.34),{y:1.82})})
  p.batuan(RA,{x:-5,z:1.6,y:T(-5,1.6),jumlah:4,besar:.8,biji:6});p.batuan(RA,{x:5.2,z:-.6,y:T(5.2,-.6),jumlah:4,besar:.9,biji:16});p.tong(RA,{x:4,z:1.2,y:T(4,1.2),s:.9})
  RA.jadi(gA,{nama:'karang mercusuar'})
  gA.add(rumput(M,{jumlah:360,luas:[-7,-7,7,6.6],tinggi:T,boleh:(x,z)=>hypot(x,z+.4)<6.3&&hypot(x,z+2.7)>1.9&&!(abs(x)<3.1&&z>-1.2&&z<3.3),besar:.85,warna:['#4f7a52','#66904f','#3f6a58']}),
    tabur(M,{geometri:batu(.3,{biji:4,rincian:1,pipih:.7}),bahan:M.bahan('batuKarang',{warna:'#ffffff'}),jumlah:44,biji:9,nama:'batu pantai',letak(r){const a=r.antara(0,6.28),j=karang.batas(a)*r.antara(1,1.12);return {x:Math.cos(a)*j,z:-.4+Math.sin(a)*j,y:-.3+r.antara(0,.24),s:r.antara(.6,1.7),ry:r.antara(0,6),warna:r.pilih(['#6d6a80','#565468','#7f7b8c'])}}}))
  for(const s of [-1,1])for(const n of [5,10,15]){const q=M.angka.tulisan(String(n),{tinggi:.3,warna:'#ffe8b8',terang:1});q.position.set(s*2.86,YD+.95+.27*n,-.02);gA.add(q)}
  const pintu=new Group(),DP=perakit(M,{ao:false}),terang=buatPendar(M,{jari:1.3,warna:'#ffb257',kuat:0});DP.pasang('kayu',kotak(1.02,1.7,.1,{r:.03}).translate(.51,0,0),{warna:'#2f7f8a'});DP.pasang('kuningan',bola(.07,{sisi:10}),{x:.88,y:.85,z:.09});for(const y of [.35,1.3])DP.pasang('kuningan',balok(.9,.08,.13),{x:.48,y})
  DP.jadi(pintu,{nama:'pintu mercusuar',diam:false});pintu.position.set(-.51,YD+.08,-.98);terang.position.set(0,YD+.95,-1.0);gA.add(pintu,terang)
  const bolaKaca=new Group(),BK=perakit(M,{ao:false});BK.pasang('kuningan',cincin(.44,.035,{sisi:28,ruas:6}).rotateX(PI/2));BK.pasang('kuningan',tabung(.03,.03,.5,{sisi:6,r:0}),{y:.44});BK.pasang('kuninganTempa',balok(.1,.1,1),{y:.9,z:-.5});BK.pasang('kaca',bola(.36,{sisi:20}));BK.pasang('mainan',balok(.62,.42,.06),{y:-.98,z:.02,warna:'#fff3d9'});BK.jadi(bolaKaca,{nama:'bola kaca',diam:false});gA.add(bolaKaca)
  const nyalaBola=deretLampu(M,{geometri:bola(.25,{sisi:16}),letak:[{x:0,y:0,z:0}],warna:'#fff0c0',halo:1.5,kuat:.9,terang:2.6,induk:bolaKaca,nama:'nyala bola'}),angkaBola=M.angka.tulisan('12',{tinggi:.32,warna:'#20384a'});angkaBola.position.set(0,-.77,.07);bolaKaca.add(angkaBola)

  // Balkon, rumah lampu yang kosong, pelampung dan pulau kecil ----------------------------------------------------------
  lantaiMenara(RB,{x:0,y:YB,z:BZ,r:3.4});lantaiMenara(RB,{x:-5.3,y:YB,z:BZ+1.5,r:2.05});rumahLampu(RB,{x:-5.3,y:YB,z:BZ+1.5,r:1.4,t:2.7,ry:.5})
  RB.di({x:-5.3,y:YB+.18,z:BZ+1.5},r=>{r.pasang('kuningan',tabung(.55,.45,.3,{sisi:22}));r.pasang('kuningan',cincin(.62,.05,{sisi:26,ruas:6}),{y:.7});for(let i=0;i<4;i++)r.pasang('kuningan',tabung(.03,.03,.5,{sisi:6,r:0}),{x:.55*Math.cos(i*PI/2+.6),z:.55*Math.sin(i*PI/2+.6),y:.24})})
  RB.jadi(gB,{nama:'balkon mercusuar'})
  const pelampung=new Group(),PL=perakit(M,{ao:false});PL.pasang('mainan',tabung(.85,.62,.6,{sisi:22}),{y:-.2,warna:'#d9452f'});PL.pasang('mainan',tabung(.52,.3,1.1,{sisi:18}),{y:.4,warna:'#f4ead2'});PL.pasang('mainan',tabung(.31,.2,.5,{sisi:16}),{y:1.5,warna:'#d9452f'});PL.pasang('mainan',balok(1.5,1.05,.1),{y:2.0,z:.05,warna:'#fff3d9'});PL.jadi(pelampung,{nama:'pelampung merah',diam:false});gB.add(pelampung)
  const nyalaPelampung=deretLampu(M,{geometri:bola(.2,{sisi:14}),letak:[{x:0,y:3.25,z:0}],warna:'#ff7a5a',halo:2.4,kuat:.9,terang:2.8,induk:pelampung,nama:'lampu pelampung'}),angkaPelampung=M.angka.tulisan('15',{tinggi:.82,warna:'#20384a'});angkaPelampung.position.set(0,2.53,.12);pelampung.add(angkaPelampung)
  for(const n of [5,10,15]){const q=M.angka.tulisan(String(n),{tinggi:.85,warna:'#cfe0ff',terang:.9}),e=C.ujung(-1,n);q.position.set(e.x-1.15,.62,e.z);gB.add(q)}
  kejauhan(M,{selesai,tanpa:['mercusuar'],letak:{bukit:[-27,-52,2],stasiun:[25,-50,1.8],harta:[1.4,-63,1.25],kota:[-32,4,1.6]},bayang:false})
  buatSuluh(M,{induk:gA,di:[-1.2,YD+2.4,3],warna:'#ffc27c',kuat:30,jarak:10})
  const suluhLaut=buatSuluh(M,{induk:gB,di:[0,YB+2.6,BZ+1.6],warna:'#ffc27c',kuat:30,jarak:10})

  const dekat=buatSinar(M,gA,A,{besarLampu:.06,besarAngka:.42,halo:.5}),laut=buatSinar(M,gB,C,{besarLampu:.13,besarAngka:1.05,halo:1.5}),pajangan=buatPajangan(M)
  dekat.sumber(new Vector3(-2.35,YD+.75,2.5));laut.sumber(new Vector3(-2.3,YB+.75,BZ+.6))
  let varian=0
  const tampilkan=n=>{gA.visible=n!==1;gB.visible=n!==0}
  const bukaPintu=(u,detik)=>{const a=pintu.rotation.y,b=-1.9*u,q=terang.material.uniforms.uKuat;if(!detik){pintu.rotation.y=b;q.value=1.1*u;return}M.gerak.dari(detik,k=>{pintu.rotation.y=a+(b-a)*k;q.value=1.1*u*k},{ease:'keluar',atas:pintu})}
  const rakPajang=(T,di)=>pajangan.isi(T===A?'rakA':'rakB',angka[varian].lensa.map((n,i)=>{const [w,k]=di(i);return [lensa(n,i),[...(w==='rak'?diRak(T,k):diJalur(T,SISI[w],k)),1.5]]}),T===A?gA:gB)
  const susunTera=i=>[['kuning',1],['rak',0],['kuning',0],['rak',1],['biru',0]][i],hasil=(b,T)=>i=>b?.['lensa'+(i+1)]||(T===A?['rak',i]:susunTera(i))
  function pulauTerang(n,detik){
    const c=suluhLaut.cahaya
    nyalaPelampung.atur(0,n,{detik})
    if(c){if(n){c.position.set(1,5.2,-57.5);c.distance=22}else{c.position.set(0,YB+2.6,BZ+1.6);c.distance=10}}
    detik?suluhLaut.atur(n?4.5:1,{detik}):suluhLaut.pasang(n?4.5:1)
  }
  const ujungAwal=(T,v)=>{const {sumber:s,lensa:l}=angka[v];return T===A?{kuning:s,biru:s}:{kuning:s+l[2]+l[0],biru:s+l[4]}}
  function temuBola(ya){for(const j in SISI)dekat.temu(j,ya&&dekat.kini[j]===angka[varian].dekat?new Vector3(0,A.ujung(1,angka[varian].dekat).y,-.02):null)}
  function tata({varian:v,langkah=0}){
    varian=((v%3)+3)%3
    const {dekat:d,jauh}=angka[varian]
    tampilkan(langkah>2?1:0)
    bolaKaca.position.set(0,A.ujung(1,d).y,-.02);angkaBola.ganti(String(d));pelampung.position.set(0,.05,C.ujung(1,jauh).z-.4);angkaPelampung.ganti(String(jauh))
    dekat.pasang(ujungAwal(A,varian));laut.pasang(ujungAwal(C,varian));temuBola(false);nyalaBola.pasang(0,0);bukaPintu(0);pulauTerang(0,0)
    rakPajang(A,i=>['rak',i]);rakPajang(C,susunTera)
  }
  tata({varian:0})
  const babak=(T,S,kunci)=>({varian:v})=>{
    const d=angka[((v%3)+3)%3][kunci];pajangan.kosongkan(T===A?'rakA':'rakB');tampilkan(T===A?0:1)
    const jalur=s=>({slot:i=>diJalur(T,s,i),soket:false,skala:1.5})
    return {
      kamera:T===A?{putar:0,angkat:15,wadah:['rak','kuning','biru'],titik:[[-3.1,YD,2.7],[3.1,YD,2.7],[0,YD,3.3],[0,YD+6.3,0]],tegak:{putar:0,angkat:15},rebah:{putar:0,angkat:13}}
        :{putar:0,angkat:36,wadah:['rak','kuning','biru'],titik:[[-3.1,YB,BZ+.9],[3.1,YB,BZ+.9],[0,YB,BZ+2.5],[0,1.5,C.ujung(1,17).z]],tegak:{putar:0,angkat:36},rebah:{putar:0,angkat:29}},
      wadah:{rak:{slot:i=>diRak(T,i),soket:false,skala:1.5},kuning:jalur(-1),biru:jalur(1)},
      pasang:()=>({
        tampil(r,{awal,baca}){
          if(awal){S.pasang(baca.ujung);return 0}
          if(T===A)temuBola(false)
          const detik=S.atur(baca.ujung);if(detik)M.bunyi?.('nyala',{kuat:.6})
          M.gerak.jeda(detik+.05).then(()=>{if(T===A)temuBola(true)})
          return detik+.15
        },
        async beres(){
          if(T===A){nyalaBola.atur(0,1,{detik:.4});M.bunyi?.('pintu');bukaPintu(1,.9);M.percik(new Vector3(0,A.ujung(1,d).y,.2),{jenis:'bintang',jumlah:20})}
          else{pulauTerang(1,1.1);M.percik(new Vector3(0,2.6,pelampung.position.z),{jenis:'bintang',jumlah:18,sebar:2})}
          await M.gerak.jeda(1)
        }
      })
    }
  }
  const v3=q=>new Vector3(q[0],q[1],q[2]),kam=(titik,o,langsung)=>M.kam.bingkai(titik,{longgar:1.04,...o,tegak:o.tegak||{putar:o.putar,angkat:o.angkat},rebah:o.rebah||{putar:o.putar,angkat:o.angkat}},langsung)
  return {
    rona:'malam',pasca:{pajanan:1.2,mekar:.32},suasana:'malam',lantai:'batu',tanah:(x,z)=>z<BZ+4?(hypot(x,z-BZ)<3.3?YB:-9):hypot(x,z+.4)<6.6?T(x,z):-9,
    teduh:{pusat:new Vector3(0,2,-14),jari:22},
    titik:{
      mercusuar:{di:A.kila.slice(0,3),hadap:A.kila[3],nama:'mercusuar',tera:A.tera,kamera:{putar:0,angkat:13,titik:[[0,YD+5,0]]}},
      balkon:{di:C.kila.slice(0,3),hadap:C.kila[3],nama:'balkon mercusuar',tera:C.tera,kamera:{putar:0,angkat:20,titik:[[0,.5,-50]]},tanda:{titik:[[-2.7,YB,C.z],[2.7,YB,C.z],[0,.5,-49],[0,YB+1.6,C.z]],putar:14,angkat:27,tegak:{putar:12,angkat:30},rebah:{putar:14,angkat:24}}}
    },
    jalan:[['mercusuar','balkon',[[-3.1,YD,1.2],[-3.1,YD,-.6],[0,YD,-.9]],{pintu:true}]],
    tata,
    peran:{'E05/buka':{kila:[-1.5,YD,4.3,52],tera:[-.3,YD,4.6,30],lipat:[2.7,0,8.2,168]},'E05/cermin':{lipat:false},'E05/balkon':{lipat:false},'E05/3':{lipat:false},'E05/2':{lipat:false},'E05/4':{lipat:false},
      'E05/tutup':{kila:[-1.4,YB,BZ+1.4,24],tera:[-2.6,YB,BZ+.9,40],lipat:[3.6,YB+.2,BZ-5.2,8]}},
    perjalanan:{
      async 'E05>balkon'({tokoh:{kila,tera}}){
        const w=[[-3.15,YD,1.4],[-3.15,YD,-.55],[-1.2,YD,-.62],[0,YD,-.8]].map(v3)
        tampilkan(2);M.kam.ikuti(kila,{putar:8,angkat:16,jarak:8})
        M.gerak.jeda(.3).then(()=>tera.jalan([[3.15,YD,1.4],[3.15,YD,-.55],[1.2,YD,-.62],[.5,YD,-.7]].map(v3),{cepat:3}))
        await kila.jalan(w,{cepat:3.2});M.bunyi?.('langkah',{bahan:'batu'})
        tera.hentikanJalan?.();tampilkan(1);kila.taruh(new Vector3(-.6,YB,BZ+2.9),PI);tera.taruh(new Vector3(.6,YB,BZ+2.9),PI)
        kam([[-3.2,YB,BZ],[3.2,YB,BZ],[0,YB+2,BZ],[0,0,-54]],{putar:-14,angkat:22},true)
        await Promise.all([kila.jalan([[-1.9,YB,BZ+2.4],C.kila].map(v3),{cepat:2}),tera.jalan([[1.9,YB,BZ+2.4],C.tera].map(v3),{cepat:2})])
      }
    },
    babak:{'E05/cermin':babak(A,dekat,'dekat'),'E05/balkon':babak(C,laut,'jauh')},
    tuntas(k,{varian:v=0,keadaan,langsung}){
      varian=((v%3)+3)%3
      const {dekat:d,jauh}=angka[varian]
      if(k.endsWith('cermin')){dekat.pasang({kuning:d,biru:d});temuBola(true);nyalaBola.pasang(0,1);if(langsung)bukaPintu(1);rakPajang(A,hasil(keadaan?.b,A))}
      if(k.endsWith('balkon')){tampilkan(1);laut.pasang({kuning:jauh,biru:jauh});if(langsung)pulauTerang(1,0);rakPajang(C,hasil(keadaan?.b,C))}
    },
    adegan:{
      async 'E05/buka:0'(){kam([[-3,YD,4.4],[4.8,-.3,8],[0,YD+10.4,-2.7]],{putar:26,angkat:5},true);await M.gerak.jeda(.9)},
      async 'E05/buka:1'(){kam([[-2.9,YD,1.6],[2.9,YD,1.6],[0,YD+5.6,0]],{putar:8,angkat:9});await M.gerak.jeda(.6)},
      async 'E05/buka:2'({tokoh}){tokoh.kila.aturCahaya(.7);kam([[-2.6,YD,4.4],[.7,YD,4.6],[-1,YD+2.4,4.4],[0,YD+4.4,0]],{putar:20,angkat:7});await M.gerak.jeda(.5)},
      async 'E05/buka:3'({tokoh}){tokoh.kila.aturCahaya(1.2);kam([[-2.4,YD,4.3],[4.9,-.2,8],[1,3.6,6]],{putar:24,angkat:8});await M.gerak.jeda(.5)},
      async 'E05/cermin:tutup:0'(){kam([[-2.9,YD,1.8],[2.9,YD,1.8],[0,YD+5.4,0]],{putar:10,angkat:8});await M.gerak.jeda(.6)},
      async 'E05/balkon:tutup:0'(){kam([[-2.9,YB,BZ+.8],[2.9,YB,BZ+.8],[0,YB+1.7,BZ+.8],[0,0,-60]],{putar:4,angkat:17});await M.gerak.jeda(.7)},
      async 'E05/tutup:0'(){pajangan.kosongkan('rakB');kam([[-4,-.4,-62],[6.4,-.4,-62],[1.4,5,-63]],{putar:0,angkat:9});await M.gerak.jeda(.9)},
      async 'E05/tutup:1'(){kam([[1,YB-.6,BZ-5.2],[6.2,YB-.6,BZ-5.2],[3.4,YB+3.2,BZ-5.2]],{putar:8,angkat:9});await M.gerak.jeda(.6)},
      async 'E05/tutup:2'(){kam([[-7.2,YB,BZ+1.5],[-1.6,YB,BZ+1],[-5.3,YB+4.4,BZ+1.5]],{putar:28,angkat:9});await M.gerak.jeda(.6)},
      async 'E05/tutup:3'({tokoh}){tokoh.kila.aturCahaya(1.4);kam([[-3.2,YB,BZ+1.1],[-.4,YB,BZ+1.4],[-1.7,YB+2,BZ+1.2]],{putar:22,angkat:10});await M.gerak.jeda(.5)}
    },
    uji:{dekat,laut}
  }
}
function floor3(i){return Math.floor(i/3)}
