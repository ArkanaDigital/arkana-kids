// Di bawah dermaga kargo pada malam berbulan. Lipat terjepit di galangan, layarnya ditahan balok dengan sepuluh kait.
// Sesudah bebas, Lipat meluncur ke dermaga apung. Tiap baterai yang dimuat membuka sayapnya sedikit lagi.
import {Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bola,batu,cincin,pahat,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {tabur} from '../../mesin/hias.mjs'
import {buatSuluh} from '../../mesin/lampu.mjs'
import {langitTeluk,kejauhan} from '../dunia.mjs'
import {rad,balok,deretLampu,kacaLentera,buatPajangan} from '../perabot.mjs'
import {kapalKargo,buatSayap,layarLipat,tumpangi,berlayar} from '../laut.mjs'

const {PI,floor,min,abs}=Math
const YA=4.7,YK=.2,YG=.4,L=[0,1.4,-3.3],G=[14,0,-.1]
const angka=[{tabung:[8,5],dok:14},{tabung:[7,5],dok:12},{tabung:[6,8],dok:13}]
const JB=.68,kaca=[[.42,1.9],[1.54,1.0]],sel=i=>({rupa:'sel',nilai:1,label:'1',id:'sel'+(i+1)}),isSel=id=>!id||id.startsWith('sel')
const diTabung=(w,i,id)=>isSel(id)?[(i%5-2)*.64,kaca[w][0]+floor(i/5)*JB,kaca[w][1],0]:[0,kaca[w][0]+.34,kaca[w][1],0]
const diDok=(i,id)=>isSel(id)?[G[0]+(i%7-3)*.66,YG+.1+floor(i/7)*.5,4.75-floor(i/7)*.46,0]:[G[0],YG+.16,5.6,0]
const LAMPU=i=>[.2+.55*i,2.3-.275*i,0],MESIN=[-1.2,.42,.98],KUNCI=[-.6,2.06,-1.3,0]

export default function bangun(M,{selesai}){
  langitTeluk(M,{zenit:'#050a28',tengah:'#14245e',ufuk:'#4c68a8',bawah:'#0e1c3c',lebarUfuk:.16,nebula:['#3a4fae','#2c7fa8'],awan:.35,bintang:1.3,
    matahari:{putar:-78,angkat:40,warna:'#b4c8ff',kuat:2.1},cahayaLangit:1.25,
    planet:[{putar:13,angkat:10.5,jari:18,jenis:'batu',warna:['#dfe4ef','#a9b3c9','#f4f4fb'],udara:'#9fb6ff',redup:1}],
    kabut:{jauh:.0062,rendah:.012,surut:.5,mulai:18,warna:'#33477f',cahaya:'#7f95d0'}})
  M.aturAir({y:0,pusat:[6,-2],petak:54,dangkal:'#2f6f93',dalam:'#0a1740'})
  const R=perakit(M),kayu=['#a58a70','#927861','#b39a7e'],[gx,,gz]=G

  // Dermaga tinggi, tangga, dan lantai kerja di kolongnya -----------------------------------------------------------
  for(let i=0;i<34;i++)R.pasang('kayuTua',balok(.46,.1,4.3),{x:-8+i*.485,y:YA-.1,z:-4.45,warna:kayu[i%3]})
  for(const z of [-2.5,-6.4]){R.pasang('kayuGelap',balok(16.6,.3,.26),{y:YA-.4,z});for(const x of [-6.9,-3.3,3.3,6.9])R.pasang('kayuGelap',tabung(.2,.16,6.2,{sisi:10,r:0}),{x,z,y:-1.7})}
  p.pagarTali(R,[[-4.1,YA,-2.5],[-1.9,YA,-2.5],[.3,YA,-2.5],[2.5,YA,-2.5],[4.7,YA,-2.5],[7.9,YA,-2.5]],{tinggi:.5,kendur:.1})
  p.krat(R,{x:4.9,z:-4.7,y:YA,s:1.3});p.krat(R,{x:6.1,z:-4.9,y:YA,s:1.2,ry:.2});p.krat(R,{x:5.4,z:-4.8,y:YA+.95,s:1,ry:-.15});p.tong(R,{x:-6.3,z:-4.9,y:YA});p.tong(R,{x:-7,z:-4.2,y:YA,s:.9})
  R.pasang('batuKarang',kotak(11.6,1.4,4.9,{r:.12}),{x:-.5,y:-1.25,z:1})
  for(let i=0;i<24;i++)R.pasang('kayuTua',balok(.46,.09,4.7),{x:-6+i*.485,y:YK-.09,z:1,warna:kayu[(i+1)%3]})
  p.tangga(R,{x:-5,z:2.6,y:YK-.02,anak:17,lebar:1.3,tinggi:.265,dalam:.3,bahan:'kayu',warna:'#9a7a5c'})
  for(const x of [-1.25,1.25]){R.pasang('kayuGelap',balok(.28,1.75,1.5),{x,y:-.4,z:L[2]});R.pasang('kayuGelap',balok(.3,.24,1.9),{x,y:1.2,z:L[2]})}
  // Lubang kunci: palung kuningan panjang di depan lambung.
  R.di({x:KUNCI[0],z:KUNCI[2]},r=>{
    for(const x of [-.75,.75])r.pasang('kayuGelap',balok(.2,1.74,.24),{x,y:YK})
    r.pasang('kuninganTempa',balok(2.6,.13,.5),{y:1.92});for(const x of [-1.24,1.36])r.pasang('kuningan',tabung(.36,.36,.12,{sisi:20}).rotateZ(PI/2),{x,y:2.24})
  })
  // Dua tabung kaca. Tutupnya terbuka sampai isinya penuh.
  for(const [y,z] of kaca)R.di({y,z},r=>{
    for(const x of [-1.74,1.74])r.pasang('kuningan',cincin(.7,.06,{sisi:28,ruas:7}).rotateZ(PI/2),{x,y:.59})
    r.pasang('kuninganTempa',tabung(.68,.68,.05,{sisi:24}).rotateZ(PI/2),{x:-1.72,y:.59});for(const h of [-.05,JB-.05])r.pasang('kuningan',balok(3.4,.045,.44),{y:h})
    r.pasang('kaca',tabung(.66,.66,3.4,{sisi:22,r:0}).rotateZ(PI/2),{x:1.7,y:.59})
    for(const x of [-1.5,1.5])r.pasang('kayuGelap',balok(.18,y-YK-.02,.6),{x,y:YK-y})
  })
  // Jalan papan dan dermaga apung ------------------------------------------------------------------------------------
  for(let i=0;i<13;i++)R.pasang('kayuTua',balok(.46,.09,1.35),{x:5.5+i*.485,y:.24,z:2.5,warna:kayu[i%3]})
  for(const z of [1.95,3.05])R.pasang('kayuGelap',balok(6.4,.18,.16),{x:8.4,y:.06,z})
  for(const x of [6.4,8.6,10.8])for(const z of [1.9,3.1])R.pasang('kayuGelap',tabung(.09,.08,1.9,{sisi:8,r:0}),{x,z,y:-1.1})
  for(let i=0;i<12;i++)R.pasang('kayu',balok(.47,.1,4.7),{x:gx-2.7+i*.49,y:YG-.1,z:3.9,warna:['#b08a66','#9e7a58','#c09a74'][i%3]})
  for(const x of [-2.2,0,2.2])for(const z of [2.1,5.7])R.pasang('kayuGelap',tabung(.42,.42,.36,{sisi:16}),{x:gx+x,z,y:-.05})
  for(let k=0;k<2;k++)R.pasang('kayu',balok(4.75,.1+.5*k,.45),{x:gx,y:YG,z:4.75-.46*k,warna:['#8f6a4a','#7f5d41'][k]})
  R.di({x:gx,y:YG,z:5.6},r=>{for(const x of [-1.32,1.32])r.pasang('kuningan',cincin(.3,.04,{sisi:20,ruas:6}).rotateZ(PI/2),{x,y:.32});for(const [y,z] of [[.08,0],[.32,-.3],[.56,-.12]])r.pasang('kuningan',tabung(.025,.025,2.64,{sisi:6,r:0}).rotateZ(PI/2),{x:1.32,y,z})})
  const tiang=[p.tiangLentera(R,{x:-3.2,y:YA,z:-3.5,tinggi:2.4,nyala:null}),p.tiangLentera(R,{x:3.7,y:YA,z:-3.6,tinggi:2.4,nyala:null}),p.tiangLentera(R,{x:gx-2.55,y:YG,z:1.95,tinggi:2.5,nyala:null})]
  R.jadi(M.adegan,{nama:'dermaga'})
  M.adegan.add(tabur(M,{geometri:batu(.32,{biji:3,rincian:1,pipih:.7}),bahan:M.bahan('batuKarang',{warna:'#ffffff'}),jumlah:46,biji:5,nama:'batu tepi',letak(r){const x=r.antara(-6.6,5.6);return {x,z:3.6+r.antara(-.1,.7),y:-.28+r.antara(0,.2),s:r.antara(.5,1.3),ry:r.antara(0,6),warna:r.pilih(['#7a7484','#625f72','#8b8390'])}}}))
  const J=perakit(M,{ao:false});kapalKargo(J,{x:1.5,z:-13.5,y:-.5,ry:.08});J.jadi(M.adegan,{nama:'kapal kargo',bayang:false})
  kejauhan(M,{selesai,letak:{mercusuar:[39,-24],bukit:[-20,-38,2.2],stasiun:[-36,-20,2],harta:[60,-20,1.6]},bayang:false})
  const lampuTiang=deretLampu(M,{geometri:kacaLentera(),letak:tiang.map(q=>({x:q.x,y:q.y-.2,z:q.z})),halo:1.15,kuat:.5,terang:2.6,lantai:[0,-1.95,2.4],nama:'lampu dermaga'})
  for(let i=0;i<3;i++)lampuTiang.pasang(i,1)
  buatSuluh(M,{di:[-1.9,2.4,2.7],warna:'#ffbe78',kuat:30,jarak:10})
  const suluhDok=buatSuluh(M,{di:[gx+.9,2.9,2.3],warna:'#ffc685',kuat:30,jarak:10,nyala:.55})

  // Balok penjepit dengan sepuluh kait dan gulungan layar ---------------------------------------------------------------
  const penjepit=new Group(),PB=perakit(M,{ao:false}),kait=[],gulung=new Group(),GR=perakit(M,{ao:false})
  PB.pasang('kayuGelap',balok(5.2,.3,.34));for(const x of [-2.4,2.4]){PB.pasang('besi',tabung(.035,.035,1,{sisi:6,r:0}),{x,y:.28});PB.pasang('besi',balok(.12,.4,.44),{x,y:-.05})}
  PB.jadi(penjepit,{nama:'balok penjepit',diam:false});M.adegan.add(penjepit)
  for(let i=0;i<10;i++){const g=new Group(),r=perakit(M,{ao:false});r.pasang('kuningan',balok(.1,.78,.1).translate(0,-.78,0));r.pasang('kuningan',balok(.1,.1,.44).translate(0,-.8,-.2));r.jadi(g,{nama:'kait',diam:false});g.position.set((i-4.5)*.5,.08,.2);penjepit.add(g);kait.push(g)}
  const lampuKait=deretLampu(M,{geometri:bola(.08,{sisi:10}),letak:kait.map((_,i)=>({x:(i-4.5)*.5,y:.36,z:.1})),warna:'#ffd46b',halo:.26,kuat:.5,terang:2.4,induk:penjepit,nama:'lampu kait'})
  GR.pasang('kain',tabung(.21,.21,4.5,{sisi:14}).rotateZ(PI/2).translate(2.25,0,0),{warna:'#f7ead0'});for(let i=0;i<5;i++)GR.pasang('kayuGelap',cincin(.22,.03,{sisi:16,ruas:5}).rotateZ(PI/2),{x:-1.8+i*.9})
  GR.jadi(gulung,{nama:'gulungan layar',diam:false});gulung.position.set(0,L[1]+1.12,L[2]+.28);M.adegan.add(gulung)
  const tutup=kaca.map(([y,z])=>{const g=new Group(),r=perakit(M,{ao:false});r.pasang('kuningan',tabung(.72,.66,.1,{sisi:26}).rotateZ(-PI/2),{y:-.7});r.pasang('kuningan',bola(.1,{sisi:10}),{x:.14,y:-.7});r.jadi(g,{nama:'tutup tabung',diam:false});g.position.set(1.8,y+1.29,z);M.adegan.add(g);return g})
  const kedip=deretLampu(M,{geometri:bola(.09,{sisi:10}),letak:kaca.map(([y,z])=>({x:1.74,y:y+1.38,z:z+.1})),warna:'#8dffb0',halo:.4,kuat:.6,terang:2.4,nama:'lampu tutup'})
  let kaitKini=-1
  function aturKait(n,detik){
    if(n===kaitKini)return
    kait.forEach((g,i)=>{const a=g.rotation.x,b=i<n?-1.95:0;lampuKait.atur(i,i<n?1:0,{detik:detik?.3:0});if(!detik)g.rotation.x=b;else if(abs(a-b)>.01)M.gerak.dari(.45,k=>{g.rotation.x=a+(b-a)*k},{ease:'lenting',atas:g})})
    if(detik)M.bunyi?.('ketuk',{bahan:'logam',kuat:.6});kaitKini=n
  }
  const aturTutup=(w,rapat,detik)=>{const g=tutup[w],a=g.rotation.z,b=rapat?0:2.7;if(!detik)g.rotation.z=b;else if(abs(a-b)>.01)M.gerak.dari(.4,k=>{g.rotation.z=a+(b-a)*k},{ease:'pantul',atas:g})}

  // Perlengkapan yang ikut Lipat: lampu layar, mesin, baling-baling dan sayap ---------------------------------------------
  const rig=new Group(),RG=perakit(M,{ao:false}),baling=new Group(),BL=perakit(M,{ao:false})
  RG.pasang('kayuGelap',tabung(.05,.035,1.25,{sisi:8,r:0}),{x:1.95,y:.42,rz:-.5});RG.pasang('kain',tali([[-.1,2.86,0],[1.2,2.36,0],[2.56,1.55,0]],{r:.018,sisi:6,ruas:14}),{warna:'#ffe9c0'})
  for(let i=0;i<5;i++){const [x,y,z]=LAMPU(i);RG.pasang('kuningan',cincin(.33,.026,{sisi:22,ruas:5}).rotateX(PI/2),{x,y:y+.24,z});RG.pasang('kuningan',tabung(.16,.13,.05,{sisi:14}),{x,y:y-.05,z})}
  RG.di({x:MESIN[0],z:MESIN[2]},r=>{r.pasang('kuninganTempa',balok(2.6,.3,.56),{y:.1});for(const x of [-1.24,1.36])r.pasang('kuningan',tabung(.38,.38,.12,{sisi:22}).rotateZ(PI/2),{x,y:.58});for(const x of [-.8,.8])r.pasang('besi',balok(.14,.14,.6),{x,y:.16,z:-.5})})
  RG.jadi(rig,{nama:'perlengkapan Lipat',diam:false})
  for(let i=0;i<4;i++)BL.pasang('tembaga',pahat([[0,-.05],[.42,-.13],[.46,.08],[0,.05]],.03,{r:.005}),{rx:i*PI/2,ry:PI/2,urut:'YXZ'});BL.pasang('kuningan',bola(.1,{sisi:10}));BL.jadi(baling,{nama:'baling-baling',diam:false});baling.position.set(MESIN[0]-1.5,.45,MESIN[2]);rig.add(baling)
  const sayap=buatSayap(M,rig),lampuLayar=deretLampu(M,{geometri:cincin(.33,.036,{sisi:22,ruas:5}).rotateX(PI/2),letak:[0,1,2,3,4].map(i=>{const [x,y,z]=LAMPU(i);return {x,y:y+.24,z}}),halo:.5,kuat:.32,terang:1.25,induk:rig,nama:'lampu layar'})
  let laju=0,tokohIni=null,bebas=0
  M.ambien((t,dt)=>{baling.rotation.x+=dt*laju*9;if(laju&&tokohIni?.lipat&&Math.sin(t*5)>.97){const q=tokohIni.lipat.akar.position;M.air?.riak?.(q.x-2.6,q.z+1,.35)}})
  function layar(u,detik){
    bebas=u;gulung.visible=!u;penjepit.position.set(0,L[1]+1.9+.75*u,L[2]+.5);rig.visible=!!u
    const g=layarLipat(tokohIni?.lipat)
    if(!g)return
    g.visible=!!u;g.scale.y=u||.08
    if(u&&detik)M.gerak.dari(detik,k=>{g.scale.y=.08+.92*k},{ease:'lenting',atas:g})
  }
  const pajangan=buatPajangan(M),batang={rupa:'batang',nilai:10,label:'10',id:'batang'}
  let varian=0
  function muat(n){
    pajangan.isi('muatan',[[batang,[...MESIN,0,.95]],...Array.from({length:min(5,n-10)},(_,i)=>[sel(i),[...LAMPU(i),0,1.35]])],rig)
    pajangan.kosongkan('dok');for(let i=0;i<5;i++)lampuLayar.pasang(i,i<n-10?1:0)
    laju=1;sayap.pasang(1);suluhDok.pasang(1)
  }
  function tata({varian:v}){
    varian=((v%3)+3)%3
    const {tabung:[a,b],dok}=angka[varian],q=(w,n,geser)=>Array.from({length:n},(_,i)=>{const s=diTabung(w,i);return [sel(i+geser),[...s,1.35]]})
    pajangan.kosongkan('muatan','kunci');pajangan.isi('tabung',[...q(0,a,0),...q(1,b,a)]);pajangan.isi('dok',Array.from({length:dok},(_,i)=>[sel(i),[...diDok(i),1.35]]))
    aturKait(Math.max(a,b),0);for(const w of [0,1]){aturTutup(w,false,0);kedip.pasang(w,0)}
    for(let i=0;i<5;i++)lampuLayar.pasang(i,0)
    laju=0;sayap.pasang(0);suluhDok.pasang(.55);layar(0)
  }
  tata({varian:0})
  const YT=1.2,ZT=-1.4,geladak={kila:[gx+.9,YT+.19,ZT,24],tera:[gx-1,YT+.19,ZT+.42,4],lipat:[gx,YT,ZT,0]},v3=q=>new Vector3(q[0],q[1],q[2])
  const haluan={titik:[[gx+.1,YT,ZT],[gx+2.8,YT,ZT],[gx+1.5,YT+2.2,ZT]],o:{putar:32,angkat:13,longgar:1.06,tegak:{putar:30,angkat:13},rebah:{putar:32,angkat:12}}}
  return {
    rona:'malam',pasca:{pajanan:1.16,mekar:.26},suasana:'teluk',lantai:'kayu',tanah:(x,z)=>z<-2.3&&abs(x)<8.2?YA:x>gx-3&&z>1.5?YG:abs(x+.5)<5.8&&z>-1.4?YK:-9,
    teduh:{pusat:new Vector3(6.5,1,0),jari:15},
    titik:{
      dermaga:{di:[-.75,YA,-3.15],hadap:44,nama:'dermaga',tera:[.7,YA,-3.25,30],lipat:[...L,0],kamera:{putar:40,angkat:6,dekat:7,titik:[[0,1.2,-3.3]],tegak:{putar:40,angkat:6},rebah:{putar:40,angkat:6},jelajah:{tegak:{putar:6,angkat:16},rebah:{putar:4,angkat:14}}}},
      kolong:{di:[-2.42,YK,.4],hadap:36,nama:'kolong dermaga',tera:[2.5,YK,.2,-34],lipat:[...L,0],kamera:{putar:0,angkat:13,jelajah:{tegak:{putar:-16,angkat:22},rebah:{putar:-14,angkat:18}}},ikut:{putar:-24,angkat:18,jarak:9.5}},
      geladak:{di:[gx-2.35,YG,3],hadap:30,nama:'dermaga apung',tera:[gx+2.35,YG,2.9,-28],lipat:[...G,0],kamera:{putar:-6,angkat:12,titik:[[gx,3,0]]},
        tanda:{titik:[[gx+7,.6,-30],[gx+7,14,-30],[gx+3,6,-30]],putar:-13,angkat:5}}
    },
    jalan:[['dermaga','kolong',[[-3,YA,-3.7],[-5,YA,-3.5],[-5,YA,-2.6],[-5,YK,2.6],[-4,YK,2.5]]],['kolong','geladak',[[-2.3,YK,2.8],[4.6,YK,2.7],[8,.33,2.5],[11.3,YG,2.7]]]],
    tata,siap({tokoh}){tokohIni=tokoh;tokoh.lipat?.badan.add(rig);layar(bebas)},
    peran:{'E04/buka':{tera:[.75,YA,-3.25,34]},'E04/muatan:tutup':geladak,'E04/5':geladak,'E04/tutup':geladak},
    perjalanan:{
      async 'E04>geladak'({tokoh}){
        const {kila,tera,lipat}=tokoh,w=[[4.6,YK,2.7],[8,.33,2.5],[11.4,YG,2.7]].map(v3)
        layar(1)
        M.kam.ikuti(lipat,{putar:26,angkat:13,jarak:11,naik:1.2,tegak:{putar:24,angkat:13,jarak:13},rebah:{putar:20,angkat:12,jarak:10}})
        kila.taruh(new Vector3(2.6,YK,2.7),PI/2);tera.taruh(new Vector3(1.4,YK,2.8),PI/2)
        kila.jalan([...w,new Vector3(gx-2.35,YG,3)],{cepat:3.1});M.gerak.jeda(.5).then(()=>tera.jalan([...w,new Vector3(gx-1.2,YG,3.3),new Vector3(gx+2.35,YG,2.9)],{cepat:3.3}))
        M.bunyi?.('layar');await berlayar(M,lipat,[L,[4.4,.6,-3.6],[9,0,-1.9],[12.4,0,-.4],G],{detik:4.6})
        lipat.taruh(v3(G),0)
      }
    },
    babak:{
      'E04/kunci':()=>({
        kamera:{putar:0,angkat:17,wadah:['tabung1','tabung2','kunci'],titik:[[-2.84,YK,1.2],[2.84,YK,1.2],[0,4,-2.8],[0,YK,2.7]],tegak:{putar:0,angkat:22},rebah:{putar:3,angkat:17}},
        wadah:{tabung1:{slot:(i,r,id)=>diTabung(0,i,id),soket:false,skala:1.35},tabung2:{slot:(i,r,id)=>diTabung(1,i,id),soket:false,skala:1.35},kunci:{slot:()=>KUNCI,soket:false,skala:.95}},
        pasang(){
          pajangan.kosongkan('tabung')
          return {
            tampil(r,{awal,baca}){
              aturKait(baca.kait,awal?0:1)
              for(const w of [0,1]){const rapat=baca.tertutup==='tabung'+(w+1);aturTutup(w,rapat,awal?0:1);kedip.pasang(w,rapat||baca.isi[w]===10?1:0);if(!awal&&baca.isi[w]===10&&!rapat)kedip.denyut(w,3)}
              return awal?0:.5
            },
            async beres(){M.bunyi?.('kemas');for(let i=0;i<10;i++)lampuKait.denyut(i);await M.gerak.jeda(.35);M.bunyi?.('layar');layar(1,1.1);M.percik(new Vector3(0,L[1]+2,L[2]+.4),{jenis:'bintang',jumlah:22,sebar:2});await M.gerak.jeda(.9)}
          }
        }
      }),
      'E04/muatan'(){
        const {lipat}=tokohIni||{}
        layar(1);if(lipat){lipat.hentikanJalan?.();lipat.taruh(v3(G),0);lipat.akar.updateMatrixWorld(true)}
        pajangan.kosongkan('dok','muatan')
        const dunia=([x,y,z])=>[G[0]+x,G[1]+y,G[2]+z,0]
        return {
          kamera:{putar:0,angkat:20,wadah:['dok','mesin','lampu'],titik:[[gx-2.95,YG,3.2],[gx+2.95,YG,3.2],[gx,YG,6],[gx,3,0]],tegak:{putar:0,angkat:21},rebah:{putar:4,angkat:17}},
          wadah:{dok:{slot:(i,r,id)=>diDok(i,id),soket:false,skala:1.35},mesin:{slot:()=>dunia(MESIN),soket:false,skala:.95},lampu:{slot:i=>dunia(LAMPU(i)),soket:false,skala:1.35}},
          pasang(P){
            P.ikut('mesin',rig);P.ikut('lampu',rig)
            return {
              tampil(r,{awal,baca,s}){
                const ada=new Set(r.isi('lampu').map(id=>s.b[id][1]))
                for(let i=0;i<5;i++)lampuLayar.atur(i,ada.has(i)?1:0,{detik:awal?0:.4})
                if(baca.mesin&&!laju&&!awal)M.bunyi?.('mesin');laju=baca.mesin?1:0
                suluhDok.atur(.55+.45*baca.sayap,{detik:awal?0:.6})
                if(awal){sayap.pasang(baca.sayap);return 0}
                return sayap.atur(baca.sayap,.9)?.8:.3
              },
              async beres(){M.bunyi?.('layar');M.percik(new Vector3(gx,2.4,-.6),{jenis:'bintang',jumlah:22,sebar:2.4});for(let i=0;i<5;i++)lampuLayar.denyut(i,2);await M.gerak.jeda(.8)}
            }
          }
        }
      }
    },
    tuntas(k,{varian:v=0,keadaan}){
      varian=((v%3)+3)%3
      const {tabung:[a,b],dok}=angka[varian]
      if(k.endsWith('kunci')){
        const w=keadaan?.b?.tabung?0:a>=b?0:1,sisa=Object.entries(keadaan?.b||{}).filter(([id,[q]])=>isSel(id)&&/^tabung/.test(q)).map(([id,[q,i]])=>[{...sel(0),id},[...diTabung(+q.at(-1)-1,i),1.35]])
        layar(1);aturKait(10,0);aturTutup(w,false,0);for(const q of [0,1])kedip.pasang(q,0)
        pajangan.kosongkan('tabung');pajangan.isi('kunci',[[batang,[...KUNCI,.95]],...sisa])
      }
      if(k.endsWith('muatan')){layar(1);muat(dok)}
    },
    adegan:{
      async 'E04/buka:2'(){M.kam.bingkai([[-2.2,1.2,-3.3],[2.4,1.2,-3.3],[0,3.7,-3.3]],{putar:54,angkat:6,longgar:1.05,tegak:{putar:54,angkat:6},rebah:{putar:52,angkat:6}});await M.gerak.jeda(.5)},
      async 'E04/buka:3'(){M.kam.setel();M.kam.bingkai([[-1.6,YA,-3.1],[1.5,YA,-3.1],[0,YA+2.2,-3.2],[0,1.4,-3.3]],{putar:40,angkat:6,longgar:1.05,tegak:{putar:40,angkat:6},rebah:{putar:40,angkat:6}});await M.gerak.jeda(.4)},
      async 'E04/kunci:tutup:0'(){M.kam.bingkai([[-2.4,1,-3.3],[2.6,1,-3.3],[0,4.4,-3.3]],{putar:54,angkat:6,longgar:1.03,tegak:{putar:54,angkat:6},rebah:{putar:52,angkat:6}});await M.gerak.jeda(.7)},
      async 'E04/muatan:tutup:0'({tokoh}){
        const {lipat}=tokoh;for(const t of [tokoh.kila,tokoh.tera,lipat])t.hentikanJalan?.()
        // Sayapnya mengangkat Lipat sedikit dari air, dengan Kila dan Tera di geladaknya.
        lipat.taruh(new Vector3(gx,.1,ZT),0);const turun=tumpangi(M,tokoh);M.gerak.dari(2,k=>{lipat.akar.position.y=.1+(YT-.1)*k},{ease:'halus',atas:lipat.akar}).then(turun)
        M.kam.bingkai([[gx-2.7,YT-.5,ZT],[gx+2.9,YT-.5,ZT],[gx,YT+3.5,ZT]],{putar:-13,angkat:5,longgar:1.04,tegak:{putar:-13,angkat:5},rebah:{putar:-13,angkat:5}});await M.gerak.jeda(.8)},
      async 'E04/muatan:tutup:1'(){M.kam.bingkai(haluan.titik,haluan.o);await M.gerak.jeda(.5)},
      async 'E04/tutup:0'({tokoh}){M.kam.bingkai(haluan.titik,haluan.o);tokoh.kila.lihat(tokoh.lipat.dudukan());await M.gerak.jeda(.5)},
      async 'E04/tutup:3'({tokoh}){
        tokoh.kila.aturCahaya(1.4);tumpangi(M,tokoh);laju=1.6;M.bunyi?.('mesin')
        M.kam.ikuti(tokoh.lipat,{putar:-38,angkat:9,jarak:9.5,naik:1.3,tegak:{putar:-40,angkat:9,jarak:12},rebah:{putar:-38,angkat:8,jarak:9}})
        berlayar(M,tokoh.lipat,[[gx,YT,ZT],[17,.6,-2],[24,0,-7],[31,0,-13]],{detik:9,ease:'sinus'});await M.gerak.jeda(1.2)
      }
    },
    sentuhan:tiang.map((q,i)=>({di:q,jari:.5,bunyi:'ketuk',saat:()=>lampuTiang.denyut(i)})),
    uji:{layar,sayap}
  }
}
