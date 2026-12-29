// E30 · Sinyal dari lembah. Senja di teras antena: batang cahaya, piringan besar, lalu menara kelima menyala.
// Papan utara selalu di kiri. Utara dunia ini menjauh ke kiri, jadi piringan membelakangi kedua papan saat ke utara.
import {Group,InstancedMesh,Mesh,Object3D,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bubut,bola,cincin,tali,pahat,gerigi} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {tabur} from '../../mesin/hias.mjs'
import {rad,latar,terasLayang,awalBabak,sifatAwan,daratan,teleskopTegak,pelat,diBusur,pagarTipis,tanggaLengkung,ubinMalam} from '../dunia.mjs'
import naskah from '../e30.mjs'

const {PI,ceil,min,max,sin,cos}=Math
// HB tinggi papan, UK tinggi satu satuan. AN tempat papan kilatan yang diputar -90 derajat, MN pusat menara, TM lantainya.
const HB=5,UK=HB/70,AN=[-9,-9],K=(x,y,z)=>[AN[0]-z,y,AN[1]+x],PIR=[0,-9],MN=[4.5,-14],TM=4.2,HADAP=[-135,45]
const WARNA={utara:['#8fd0ff','#3f8fe6'],selatan:['#ffd08a','#f58a2a']},LAMPU=[MN[0]+1.5,TM+3.1,MN[1]-1.5]
const busur=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)))
const sabit=(r,t)=>pahat([...busur(13,k=>[r*cos((50+260*k)*rad),r*sin((50+260*k)*rad)]),...busur(11,k=>[r*.45+r*.78*cos((300-240*k)*rad),r*.78*sin((300-240*k)*rad)])],t,{r:0})
const panah=(s,k)=>{const a=[[-.34,0],[0,-.22],[0,-.09],[.32,-.09],[.32,.09],[0,.09],[0,.22]].map(([x,y])=>[x*k*s,y*k]);return pahat(s>0?a:a.reverse(),.06,{r:0})}
const tanda=(r,w,letak)=>w==='pagi'?r.pasang('mainan',gerigi(10,.19,.07),{...letak,warna:'#ffd24a'}):r.pasang('mainan',sabit(.22,.07),{...letak,warna:'#c3a8ff'})

/** Satu papan: dua ruas batang bertumpuk, garis tiap lima kilatan, dan angka tiap sepuluh. */
function papanBatang(M,induk,{x,arah}){
  const g=new Group(),r=perakit(M,{ao:false}),o=new Object3D(),Y=.42,s=arah==='utara'?1:-1
  g.position.set(x,0,-2.6);induk.add(g)
  r.pasang('kayuGelap',kotak(2.5,HB+1.35,.2,{r:.06}),{z:-.16});r.pasang('cat',kotak(2.26,HB+.1,.06,{r:.03}),{y:Y-.03,z:-.05,warna:'#15143c'});r.pasang('kuningan',kotak(2.62,.12,.4,{r:.03}),{y:Y-.15});r.pasang('kuningan',kotak(2.62,.1,.3,{r:.03}),{y:HB+1.3})
  r.pasang('mainan',panah(s,.95),{x:-s*.82,y:HB+.9,z:0,warna:WARNA[arah][1]})
  r.jadi(g,{nama:'papan '+arah})
  const judul=M.angka.tulisan(arah==='utara'?'Utara':'Selatan',{tinggi:.4,warna:'#fff3d6',maks:1.4});judul.position.set(s*.28,HB+.9,.04);g.add(judul)
  const batang=WARNA[arah].map((w,i)=>{const m=new Mesh(kotak(1.1,1,.3,{r:0}),M.bahan('lampu',{warna:w,pancar:w,terang:i?.75:.95,tanpaBayang:true}));m.position.set(.18,Y,.05);g.add(m);return m})
  const garis=new InstancedMesh(kotak(2.26,.03,.03,{r:0}),M.bahan('kuningan',{}),16);garis.frustumCulled=false;g.add(garis)
  const nomor=Array.from({length:7},(_,i)=>{const h=M.angka.tulisan((i+1)*10,{tinggi:.27,warna:'#ffe9bd'});g.add(h);return h})
  let kini=[0,0,2]
  const gambar=([a,b,u])=>{
    const h=min(HB,a*UK),k=min(HB-h,b*UK)
    let n=0
    batang[0].visible=h>.01;batang[0].scale.y=max(.01,h);batang[1].visible=k>.01;batang[1].scale.y=max(.01,k);batang[1].position.y=Y+h
    for(let i=1;i*5*u*UK<HB-.02&&n<16;i++){o.position.set(0,Y+i*5*u*UK,.21);o.scale.set(1,i%2?.6:1.4,1);o.updateMatrix();garis.setMatrixAt(n++,o.matrix)}
    garis.count=n;garis.instanceMatrix.needsUpdate=true
    nomor.forEach((q,i)=>{const y=(i+1)*10*u*UK;q.visible=y<HB-.1;q.position.set(-.8,Y+y+.17,.22)})
  }
  return {g,atur(b,detik=0){
    const a=kini,ke=[...b.tinggi,b.satuan]
    if(!detik){kini=ke;gambar(ke);return}
    if(a.some((q,i)=>q!==ke[i]))M.bunyi?.(ke[0]+ke[1]>a[0]+a[1]?'maju':'kemas',{kuat:.4})
    M.gerak.dari(detik,k=>{kini=ke.map((q,i)=>a[i]+(q-a[i])*k);gambar(kini)},{ease:'halus',atas:g}).then(()=>{kini=ke;gambar(ke)})
  }}
}

// Layar tegak yang pendek: benda dan tombolnya direnggangkan supaya tetap bisa disentuh satu per satu.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai}){
  const {awan}=latar(M,{selesai,tanpa:['antena','galeri','landasan','roda','kubah','sunyi','barat'],biji:6,gumpal:9,warna:'#c998ac',teduh:'#48458a',langit:{zenit:'#060a2c',tengah:'#2b2a7c',ufuk:'#ff8f6b',bawah:'#3a2f6e',nebula:['#4b3fc0','#d0628f'],bintang:1.4,lebarUfuk:.17,cahayaLangit:1.2,matahari:{putar:-64,angkat:20,warna:'#ff9f7c',kuat:3.1},
    planet:[{putar:-7,angkat:15,jari:15,jenis:'es',warna:['#8fd0e6','#e6fbff','#5f9fd0'],udara:'#c8f0ff',cincin:{dalam:1.4,luar:1.9,warna:'#d8f2ff',miring:.35,guling:.4},biji:5},{putar:84,angkat:15,jari:19,jenis:'gas',warna:['#d98a8f','#ffd9b8','#8a5fb0'],biji:7}],
    kabut:{jauh:.0044,rendah:0,surut:.2,mulai:26,warna:'#564c94',cahaya:'#ff9f7c'}},awan:{terang:'#dba0aa',teduh:'#3f3c88'}})
  daratan(M,{y:-32,putar:30,dasar:'#5f7a6a',ladang:['#7f9a68','#b09a62','#6a8868','#94a874','#c0a876'],bukit:['#5c7470','#6b8478'],alur:'#f0cf9c',lebar:3.4})
  M.aturAir({jenis:'lantai',y:.018,pusat:[-1,-6.5],bundar:13.6,petak:30,kilap:.34})
  const R=perakit(M),adegan=M.adegan
  terasLayang(M,R,{x:-1,z:-6.5,r:14.4,sabuk:[0,13.4],bahan:ubinMalam,taman:120,dalam:7})
  // Piringan antena: tengara teras ini.
  const [px,pz]=PIR,piring=new Group()
  R.pasang('marmer',bubut([[1.3,0],[1.2,.3],[.62,.5],[.5,1],[.42,4.6],[.6,4.8],[.6,5]],{sisi:24}),{x:px,z:pz,warna:'#cfc4da'});for(const y of [.5,2.6,4.7])R.pasang('kuningan',cincin(y<1?.66:.54,.06,{sisi:26,ruas:7}),{x:px,z:pz,y})
  {const r=perakit(M,{ao:false}),q=[[0,0],[.7,.08],[1.35,.32],[1.9,.72],[2.1,.98]]
    r.di({y:.75,rx:PI/2-.3},b=>{b.pasang('marmer',bubut(q,{sisi:36}),{warna:'#efe6f2',bahan:{sisi:2}});b.pasang('kuningan',cincin(2.1,.07,{sisi:40,ruas:7}),{y:.98});for(const a of [0,120,240]){const [x,,z]=diBusur(1.7,a);b.pasang('kuningan',tali([[x,.6,z],[0,1.9,0]],{r:.04,sisi:6,ruas:2}))}b.pasang('mainan',bola(.2,{sisi:14}),{y:1.8,warna:'#e4573f'})})
    r.pasang('kuninganTempa',kotak(.7,.8,.7,{r:.08}));r.jadi(piring,{nama:'piringan',diam:false})}
  piring.position.set(px,5,pz);piring.scale.setScalar(1.15);adegan.add(piring)
  // Menara kelima dengan tangga lengkung di luarnya.
  R.di({x:MN[0],z:MN[1]},r=>{
    r.pasang('marmer',bubut([[3.3,0],[3.24,.32],[2.98,.5],[2.95,TM-.6],[3.16,TM-.36],[3.2,TM-.02],[0,TM-.02]],{sisi:40}),{warna:'#cfc4da'});r.pasang('ubin',pelat(0,3.1,.02),{y:TM-.02,bahan:ubinMalam})
    for(const y of [.5,TM-.62])r.pasang('kuningan',cincin(3,.05,{sisi:44,ruas:6}),{y})
    for(const a of [300,345,30,75]){const [x,,z]=diBusur(2.93,a);p.bukaan(r,{jenis:'jendela',l:.7,t:1.3,tebal:.14,x,z,y:1.5,ry:a*rad,nyala:true})}
    tanggaLengkung(r,{r0:3.05,r1:4.2,dari:270,ke:470,y0:0,y1:TM,anak:20});pagarTipis(r,{r:2.95,dari:128,ke:452,y:TM})
    r.di({x:1.5,z:-1.5,y:TM},q=>{q.pasang('marmer',bubut([[.62,0],[.56,.2],[.42,.34],[.4,2.3],[.62,2.5],[.62,2.62],[0,2.62]],{sisi:22}),{warna:'#dcd2e2'});for(const a of [0,90,180,270]){const [x,,z]=diBusur(.5,a+45);q.pasang('kuningan',tabung(.045,.045,1.1,{sisi:7}),{x,z,y:2.6})}q.pasang('mainan',bubut([[.72,3.68],[.66,3.8],[.36,4.12],[.08,4.34],[0,4.6]],{sisi:22}),{warna:'#4a47a8'});q.pasang('kuningan',cincin(.68,.05,{sisi:24,ruas:6}),{y:3.7})})
  })
  // Teleskop dari petualangan sebelumnya, tetap di lantai ubinnya.
  R.di({x:-6.4,z:-1.6},r=>{for(let i=0;i<24;i++)r.pasang('mainan',kotak(.47,.12,.47,{r:.04}),{x:(i%6-2.5)*.5,z:(Math.floor(i/6)-1.5)*.5,warna:'#e0a95e'});teleskopTegak(r,{y:.12,s:1.35,ry:-1.9})})
  for(const [x,z,s,b] of [[-11,-1.4,1.5,3],[8.6,-3.4,1.6,5],[-6.4,-17.4,1.5,7],[10.4,-9.6,1.4,2]]){R.pasang('marmer',bubut([[.42,0],[.52,.1],[.46,.5],[.58,.62],[.42,.5]],{sisi:16}),{x,z});p.pohon(R,{x,z,y:.42,s,biji:b,jenis:b%2?'cemara':'bundar'})}
  const tiang=[[-5,3],[5.4,1.6],[-4.6,-5],[-7,-15]].map(([x,z],i)=>p.tiangLentera(R,{x,z,ry:i%2?PI:0,tinggi:2.3,nyala:null}))
  // Meja tabel di depan papan pertama.
  const meja=(r,sel,l=5.5)=>{
    r.pasang('marmer',kotak(l,.26,2.7,{r:.05}),{z:-.25,warna:'#b9aecb'});r.pasang('kuningan',kotak(l+.12,.06,2.82,{r:.02}),{y:.2,z:-.25})
    if(sel)for(const [i,a] of ['utara','selatan'].entries())for(const [w,z] of [['pagi',.4],['sore',-.9]]){const x=(i?1:-1)*1.45;r.pasang('mainan',cincin(.46,.05,{sisi:28,ruas:6}),{x,y:.29,z,warna:WARNA[a][1]});tanda(r,w,{x:(i?1:-1)*.78,y:.3,z:z+.12,rx:-.7,s:.9})}
  }
  meja(R,true);R.pasang('kayu',kotak(5.6,.26,1,{r:.05}),{z:2.1});R.pasang('kuningan',kotak(5.7,.05,1.08,{r:.02}),{y:.2,z:2.1})
  R.jadi(adegan,{nama:'teras antena'})
  for(const [t,z] of [['Pagi',.44],['Sore',-.86]]){const h=M.angka.tulisan(t,{tinggi:.3,warna:'#2a2358',maks:.9});h.rotation.x=-.9;h.position.set(0,.36,z);adegan.add(h)}
  const kilat=new Group();kilat.position.set(AN[0],0,AN[1]);kilat.rotation.y=-PI/2;adegan.add(kilat)
  {const r=perakit(M);meja(r,false,6.2);for(const s of [-1,1])r.pasang('kaca',kotak(2.9,.06,2.1,{r:.02}),{x:s*1.66,y:.27,z:-.2});r.jadi(kilat,{nama:'meja kilatan'})}
  const lampu=tiang.map(t=>buatLampu(M,{di:t,s:.8,nyala:1,pendar:1}))
  buatSuluh(M,{di:[0,5,3.4],warna:'#ffcf9a',kuat:20,jarak:12});buatSuluh(M,{di:K(0,5,3.4),warna:'#ffcf9a',kuat:20,jarak:12})
  const buatPapan=induk=>[papanBatang(M,induk,{x:-1.45,arah:'utara'}),papanBatang(M,induk,{x:1.45,arah:'selatan'})],papanG=buatPapan(adegan),papanK=buatPapan(kilat)

  M.benda.daftarkan('tabungRekam',(r,b)=>{
    r.pasang('kuningan',tabung(.37,.35,.1,{sisi:22}));r.pasang('mainan',tabung(.31,.31,.62,{sisi:22}),{y:.1,warna:WARNA[b.arah][1]});r.pasang('kuningan',tabung(.35,.37,.08,{sisi:22}),{y:.72});tanda(r,b.waktu,{y:.98,s:1.15})
    r.pasang('mainan',kotak(.52,.4,.06,{r:.06}),{y:.2,z:.31,warna:'#fff6e2'})
    return [0,.4,.375,0,0,.34,.46]
  })
  M.benda.daftarkan('suarEkor',(r,b)=>{
    const s=b.ekor==='utara'?1:-1
    r.pasang('lampu',bola(.17,{sisi:16}),{x:s*.14,y:.24,warna:'#fff0c0',bahan:{terang:1.7}})
    r.pasang('lampu',bubut([[0,-.46],[.06,-.32],[.11,-.14],[.15,.02]],{sisi:14}).rotateZ(-PI/2*s),{x:s*.12,y:.24,warna:WARNA[b.ekor][1],bahan:{terang:.4}})
  })

  // Piringan, menara dan awan ------------------------------------------------------------------------------
  let kini=0,mode=0
  const menara=buatLampu(M,{di:LAMPU,s:1.9,nyala:0,pendar:1.6,warna:'#ffe0a0'}),kedip=buatPendar(M,{jari:1.7,warna:'#ffcf7a',kuat:0,pola:'bulat'});kedip.position.set(...LAMPU);adegan.add(kedip)
  const lembah=tabur(M,{geometri:bola(.55,{sisi:7}),bahan:M.bahan('lampu',{warna:'#ffe0a0',pancar:'#ffb84a',terang:2.2,tanpaBayang:true}),jumlah:110,biji:3,nama:'lampu lembah',bayang:false,terima:false,letak(g){const z=-g.antara(16,190),x=13*sin(z*.043)+5*sin(z*.11+1)+g.pilih([-1,1])*g.antara(6,26),a=30*rad;return {x:x*cos(a)+z*sin(a),y:-31.2,z:-x*sin(a)+z*cos(a),s:g.antara(.6,1.3)}}})
  adegan.add(lembah)
  function aturAntena(n,langsung){
    const a=piring.rotation.y,b=HADAP[n]*rad
    if(langsung||Math.abs(a-b)<.01){piring.rotation.y=b;kini=n;return 0}
    kini=n;M.bunyi?.('mesin',{kuat:.6});M.gerak.dari(1.2,k=>{piring.rotation.y=a+(b-a)*k},{ease:'halus',atas:piring})
    return 1.2
  }
  /** 0 gelap, 1 berkedip pelan, 2 menyala: awan turun dan lembahnya terlihat. */
  function aturMenara(n,langsung){
    const a=mode;mode=n
    if(n!==1)kedip.material.uniforms.uKuat.value=n?.5:0
    menara.atur(n===2?1:0,{detik:langsung?0:.8});lembah.visible=n===2
    if(langsung||a===n)awan.mesh.visible=n!==2
    else M.gerak.jeda(.9).then(()=>{awan.mesh.visible=mode!==2})
  }
  M.ambien(t=>{if(mode===1)kedip.material.uniforms.uKuat.value=.15+.55*max(0,sin(t*2.2))})

  // Gambar kincir yang dicetak teleskop.
  const gambar=new Group();{const r=perakit(M,{ao:false});r.pasang('kayu',kotak(.08,1.5,.08,{r:0}),{z:-.12,rx:.12});r.pasang('kertas',kotak(1.25,1.4,.04,{r:.01}),{y:.45});r.pasang('mainan',cincin(.42,.035,{sisi:30,ruas:5}),{y:1.18,z:.05,rx:PI/2,warna:'#2f6fc0'});for(let i=0;i<8;i++){r.pasang('mainan',kotak(.03,.42,.03,{r:0}),{y:1.18,z:.05,rz:TAU*i/8,warna:'#2f6fc0'});r.pasang('mainan',kotak(.2,.03,.04,{r:0}),{x:.45*sin(TAU*i/8),y:1.18+.45*cos(TAU*i/8),z:.05,rz:-TAU*i/8,warna:'#2f6fc0'})}r.pasang('mainan',tali([[-.5,.62,.05],[-.2,.67,.05],[.1,.6,.05],[.5,.66,.05]],{r:.022,sisi:5,ruas:14}),{warna:'#4aa6f2'});r.jadi(gambar,{nama:'gambar kincir',diam:false})}
  gambar.position.set(MN[0]-.2,TM,MN[1]-2);gambar.rotation.y=.62;gambar.visible=false;adegan.add(gambar)

  const sudutTangga=Array.from({length:9},(_,i)=>{const a=270+25*i,[x,,z]=diBusur(3.62,a);return [MN[0]+x,TM*i/8,MN[1]+z]}),atas=(x,z,h)=>[MN[0]+x,TM,MN[1]+z,h]
  const letakK={di:[AN[0],0,AN[1]],ry:-90},arahBenar=(P,s)=>P.soal.beres(s)
  return {
    ...sifatAwan,pasca:{...sifatAwan.pasca,pajanan:.98,vinyet:.34},teduh:{pusat:new Vector3(-1,0,-6),jari:15},
    titik:{
      teleskop:{di:[-3.2,0,1.2],hadap:28,nama:'papan rekaman',tera:[3.2,0,1.2,-28],kamera:{putar:-6,angkat:8,dekat:8,titik:[[0,7.6,-9]]}},
      antena:{di:K(-3.6,0,1.4),hadap:-62,nama:'papan kilatan',tera:[...K(3.6,0,1.4),-118],kamera:{putar:-90,angkat:9,dekat:8,titik:[[0,7.6,-9]],jelajah:{tegak:{putar:-28,angkat:32},rebah:{putar:-24,angkat:28}}},ikut:{putar:-50,angkat:26,jarak:10}},
      menara:{di:atas(.3,.5).slice(0,3),hadap:20,nama:'puncak menara',tera:atas(1.6,-.3,6),lipat:[MN[0]-3.9,TM-.1,MN[1]+1.2,30],kamera:{putar:30,angkat:15,dekat:7,titik:[[MN[0]+1.5,TM+2.4,MN[1]-1.5]],jelajah:{tegak:{putar:-78,angkat:48},rebah:{putar:-70,angkat:42}}},ikut:{putar:-20,angkat:24,jarak:10},
        tanda:{titik:[[-10.9,-5,-30.6],[-2.1,-5,-35.6],[-6.5,9,-33.1]],putar:30,angkat:17}}
    },
    jalan:[['teleskop','antena',[[-4.4,0,.2],[-5.4,0,-5.4],[-7.4,0,-8.4],[-9.4,0,-6.2],[-10.4,0,-11]]],['antena','menara',[[-8.2,0,-14],[-1.6,0,-15.4],...sudutTangga,atas(1.5,-.9).slice(0,3)]]],
    babak:{
      'E30/grafik':()=>({
        kamera:{putar:0,angkat:27,wadah:['rak','antena','skala'],titik:[[-3.4,0,1.2],[3.4,0,1.2],[-2.7,HB+1.4,-2.6],[2.7,HB+1.4,-2.6],...pendek()?[[0,0,6]]:[]],rebah:{angkat:22}},
        wadah:{utaraPagi:{slot:[[-1.45,.29,.4]]},utaraSore:{slot:[[-1.45,.29,-.9]]},selatanPagi:{slot:[[1.45,.29,.4]]},selatanSore:{slot:[[1.45,.29,-.9]]},rak:{slot:[-2.1,-.7,.7,2.1].map(x=>[x,.26,2.1])}},
        alat:{antena:{di:[-1.9,0,3.5]},skala:{di:pendek()?[1.7,0,4.8]:[1.5,0,4.5],panjang:1.6}},
        pasang:P=>({tampil(r,{awal,s,baca:b}){papanG[0].atur(b.utara,awal?0:.7);papanG[1].atur(b.selatan,awal?0:.7);const t=aturAntena(b.antena==='selatan'?1:0,awal);aturMenara(arahBenar(P,s)?1:0,true);return awal?0:max(.7,t)}})
      }),
      'E30/kilatan':()=>({
        kamera:{putar:-90,angkat:35,wadah:['utara','selatan','antena'],titik:[K(-3.4,0,1.2),K(3.4,0,1.2),K(-2.7,HB+1.4,-2.6),K(2.7,HB+1.4,-2.6)],rebah:{angkat:31}},
        wadah:Object.fromEntries(['utara','selatan'].map((w,i)=>[w,{...letakK,slot:n=>[(i?1:-1)*1.66+(n%4-1.5)*.84+(n<4?-.14:.14),.32,-.95+Math.floor(n/4)*1.45],kolom:8}])),
        alat:{antena:{di:K(0,0,2.5),ry:-90}},
        pasang:P=>({tampil(r,{awal,baca:b}){papanK[0].atur(b.utara,awal?0:.6);papanK[1].atur(b.selatan,awal?0:.6);const t=aturAntena(b.antena==='selatan'?1:0,awal);if(awal)aturMenara(1,true);return awal?0:max(.6,t)}})
      })
    },
    tata({varian}){
      const a=awalBabak(naskah,'grafik',varian).b,b=awalBabak(naskah,'kilatan',varian).b
      papanG[0].atur(a.utara);papanG[1].atur(a.selatan);papanK[0].atur(b.utara);papanK[1].atur(b.selatan);aturAntena(0,true);aturMenara(0,true);gambar.visible=false
    },
    tuntas(k,{keadaan,varian,langsung}){
      const {soal}=awalBabak(naskah,k.split('/')[1],varian),b=soal.baca(keadaan),q=k==='E30/grafik'?papanG:papanK
      q[0].atur(b.utara);q[1].atur(b.selatan);aturAntena(b.antena==='selatan'?1:0,true);aturMenara(k==='E30/grafik'?1:2,langsung)
    },
    adegan:{
      async 'E30/kilatan:beres'(){M.kam.bingkai([[MN[0]-3.6,0,MN[1]],[MN[0]+3.6,0,MN[1]],[MN[0]+1.4,9,MN[1]]],{putar:-68,angkat:9,longgar:1.1});M.bunyi?.('nyala');M.percik(new Vector3(...LAMPU),{jumlah:34,sebar:2.4,naik:1.6,umur:1.5});for(const l of lampu)l.denyut(1);await M.gerak.jeda(1.8)},
      async 'E30/tutup:2'(){gambar.visible=true;M.bunyi?.('surat');await M.gerak.dari(.6,k=>gambar.scale.setScalar(max(.01,k)),{ease:'lenting',atas:gambar})}
    },
    sentuhan:tiang.map((t,i)=>({di:t,jari:.6,bunyi:['nyala',{kuat:.6}],saat:()=>lampu[i].denyut(2)}))
  }
}
