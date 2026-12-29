// E17 · Empat peron berpegas di atas danau, sore yang jernih. Peron yang lebih berat turun, dan relnya baru lurus
// kalau isinya sama. Di ujung dermaga, kotak drone menunggu kapsulnya.
import {Euler,Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bubut,cincin,bintang,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {gumpalAwan} from '../../mesin/cuaca.mjs'
import {rad,cat,magnet,tanpaCermin,ronaKargo,langitKargo,kejauhan,peron,pot,menaraSinyal,tiangLampu,mesa,gambarGerbong,buatBaki,pelatAngka,gelar,ringkas} from '../dunia.mjs'

const {PI,sin,cos,min,max,floor,abs}=Math
const XL=19,PX=[-2.85,-.95,.95,2.85],WARNA=['#d2553c','#e4ad38','#3d78b8','#5c9648'],PERON=['merah','kuning','biru','hijau'],YP=1.5
const KIRIM=[24,32,20],TITIP=[[24,3],[28,4],[30,5]],S35=sin(35*rad),C35=cos(35*rad)
const tinggiPeron=n=>1.95-.1*n,KAPSUL={rupa:'kapsul'},KOTAK=n=>({rupa:'kotak',muat:n,corak:String(n)})

export default function bangun(M,{selesai}){
  langitKargo(M,{zenit:'#2467bd',tengah:'#79b6e6',ufuk:'#ffe3b4',bawah:'#dfe6d8',lebarUfuk:.16,bintang:.8,nebula:['#ffae88','#f7a9c6'],awan:.7,biji:33,
    matahari:{putar:-50,angkat:36,warna:'#ffe8c2',kuat:4.6},cahayaLangit:1.25,pantulTanah:'#a9cfc6',
    planet:[{putar:24,angkat:22,jari:11,jenis:'batu',warna:['#e8b79a','#b77a63','#f6dcc2'],redup:.4}],
    kabut:{jauh:.0028,rendah:.0005,surut:.3,mulai:40,warna:'#dde9e4',cahaya:'#ffeccb'}})
  M.aturAir({y:-1,pusat:[8,-8],petak:60,dangkal:'#58c9bd',dalam:'#1c6490',ombak:.5,jernih:1.1,kilap:.13})
  kejauhan(M,{selesai,tanpa:'E17',lembah:false,rel:{x0:-36,x1:52,z:-50,y:3.4,R:34},tiang:{dasar:-6,jarak:16},perhentianDi:[.03,.1,.18,.25,0,.9]})
  M.adegan.add(tanpaCermin(gumpalAwan(M,{jumlah:9,biji:3,letak:r=>[r.antara(-60,80),r.antara(17,26),r.antara(-90,-60),r.antara(5,10)],warna:'#fff8ec',teduh:'#b9c3e2',pekat:.75})))

  const R=perakit(M)
  const pulau=[[-13,-17,5.4,1.2,3],[12,-24,6.4,2.2,5],[33,-15,5,1,8],[-30,-36,9,4,2],[46,-40,10,5,7],[2,-44,7,2.6,4]].map(([x,z,jari,y,b])=>({x,z,jari,f:mesa(R,{x,z,y,jari,biji:b,dalam:7+y,rinci:z>-30,rumput:'#93b955',tebing:'#b99a7c',gelombang:.5,tinggi:(a,c)=>1.1*Math.exp(-((a-x)**2+(c-z)**2)/(jari*3))})}))
  for(const [i,a,b,s] of [[0,-1.6,.4,1.7],[0,1.4,-1.2,1.3],[1,-2,.8,2],[1,1.6,-.6,1.5],[2,.4,.2,1.7],[3,1,1,2.4],[4,-2,2,2.4]]){const q=pulau[i],x=q.x+a,z=q.z+b;p.pohon(R,{x,y:q.f(x,z),z,s,biji:i*3+s*2|0,jenis:i%2?'cemara':'bundar'})}
  for(const q of pulau.slice(0,3))M.adegan.add(rumput(M,{jumlah:190,biji:q.x|0,luas:[q.x-q.jari,q.z-q.jari,q.x+q.jari,q.z+q.jari],tinggi:q.f,besar:1.4,boleh:(x,z)=>Math.hypot(x-q.x,z-q.z)<q.jari*.84}))
  peron(R,{x0:-7,x1:27,z0:3,z1:7,petak:2,garis:6.4,warna:['#efe0c6','#e5d2b4','#f4ead6'],dasar:-6,tiang:7,biji:5})
  for(const x of [-6.2,10.2,26.2])pot(R,{x,z:3.7,biji:x|0});p.krat(R,{x:7.6,z:3.8,ry:.2});p.krat(R,{x:8.5,z:3.7,ry:-.15,s:.85});p.tong(R,{x:12.2,z:3.7})
  const lampu=[[-5,3.5],[9.4,3.5],[13.6,3.5]].flatMap(([x,z])=>tiangLampu(R,{x,z,tinggi:2.7})).map(di=>buatLampu(M,{di,s:.72,pendar:.7}))
  menaraSinyal(R,{tinggi:9,cakram:3,x:XL+6,y:-1,z:-3.4})

  // Ban berjalan dengan kincir air di sampingnya ------------------------------------------------------------------------
  const ban=buatBaki(M,{di:[0,3.75,-1],miring:50,l:9.1,kolom:8,baris:4,px:1.1,pz:1.1,lapis:.5,warna:cat.gelap,batas:99,nomor:false}),slotBan=i=>ban.slot((3-floor(i/8))*8+i%8)
  for(const s of [-1,1])for(const [z,t] of [[-1.2,4.6],[-3.9,8]])R.pasang('cat',kotak(.26,t,.26,{r:.04}),{x:s*4.7,y:-1,z,warna:cat.krem})
  R.pasang('cat',kotak(9.7,.24,.24,{r:.04}),{y:3.35,z:-1.2,warna:cat.krem});R.pasang('cat',kotak(9.7,.24,.24,{r:.04}),{y:6.75,z:-3.95,warna:cat.krem})
  for(const [y,z] of [[3.72,-.86],[7.2,-3.95]])R.pasang('tembaga',tabung(.2,.2,9.1,{sisi:14}).rotateZ(PI/2),{x:4.55,y,z})
  const kincir=new Group(),W=perakit(M,{ao:false});for(const z of [-.5,.5]){W.pasang('kayu',cincin(2.5,.11,{sisi:36,ruas:6}).rotateX(PI/2),{z,warna:'#9a6a40'});W.pasang('kuningan',cincin(1.5,.06,{sisi:30,ruas:5}).rotateX(PI/2),{z})}
  for(let i=0;i<12;i++){const a=i*TAU/12;W.pasang('kayu',kotak(.72,.09,1.1,{r:.02}),{x:2.35*cos(a),y:2.35*sin(a),rz:a,warna:'#b98350'});if(i%2)for(const z of [-.5,.5])W.pasang('kayu',tali([[0,0,z],[2.45*cos(a),2.45*sin(a),z]],{r:.06,sisi:5,ruas:1}),{warna:'#8a5c36'})}
  W.pasang('tembaga',tabung(.26,.26,1.5,{sisi:14}).rotateX(PI/2),{z:-.75});W.jadi(kincir,{nama:'kincir air',diam:false});kincir.position.set(-7.6,1,-2.6);M.adegan.add(kincir)
  for(const s of [-1,1])R.pasang('kayuTua',tali([[-7.6-1.2,-1.4,-2.6+s*.95],[-7.6,1.1,-2.6+s*.95],[-7.6+1.2,-1.4,-2.6+s*.95]],{r:.1,sisi:6,ruas:12}))

  // Peron berpegas -----------------------------------------------------------------------------------------------------------
  const helai=tali(Array.from({length:61},(_,i)=>{const a=i/60;return [.44*cos(a*5*TAU),a,.44*sin(a*5*TAU)]}),{r:.075,sisi:6,ruas:110})
  const pad=PX.map((x,i)=>{
    const b=buatBaki(M,{di:[x,YP,2],miring:35,l:1.74,kolom:3,baris:4,px:.54,pz:.64,lapis:.5,warna:WARNA[i],batas:99}),r=perakit(M,{ao:false})
    r.di({z:-2.8,rx:-35*rad},q=>{q.pasang('marmer',kotak(1.86,.16,.42,{r:.02}),{warna:'#e9dfcd'});for(const s of [-1,1])q.pasang('lampu',kotak(1.86,.04,.07,{r:0}),{y:.15,z:s*.12,warna:cat.magnet,bahan:magnet})})
    r.di({z:-1.35,rx:-35*rad},q=>q.pasang('tembaga',tabung(.55,.62,.22,{sisi:20}),{y:-1.02}))
    r.jadi(b.g,{nama:'rel peron',diam:false})
    const m=new Mesh(helai,M.bahan('besi',{warna:'#8f979e'}));m.castShadow=true;m.position.set(x,-.95,.9);M.adegan.add(m)
    R.pasang('batu',bubut([[.95,0],[.8,.5],[.62,.62],[0,.62]],{sisi:16}),{x,y:-1.5,z:.9})
    return {b,m,atur(y){b.g.position.y=y;m.scale.y=y+.77-.35+.95;return y}}
  })
  const sambung=[0,1,2].map(i=>buatLampu(M,{di:[PX[i]+.95,0,2-2.8*C35],bentuk:kotak(.3,.1,.34,{r:.02}),pendar:.42,warna:'#d6fff5',padam:'#6a5148',pancar:'#35d6b4',terang:4}))
  const tinggi=[0,0,0,0]
  function aturPad(i,y){tinggi[i]=pad[i].atur(y);sambung.forEach((l,k)=>{const a=tinggi[k],b=tinggi[k+1];l.g.position.y=(a+b)/2+2.8*S35+.09;l.g.rotation.z=Math.atan2(b-a,.4)})}
  const gerakPad=(n,detik)=>n.map((k,i)=>{const a=tinggi[i],y=tinggiPeron(k);if(!detik){M.gerak.hentikan(pad[i].b.g);aturPad(i,y);return}return abs(a-y)<.005?0:M.gerak.dari(detik,f=>aturPad(i,a+(y-a)*f),{ease:'lenting',atas:pad[i].b.g})})
  const lengan=new Group(),L=perakit(M,{ao:false});L.pasang('kuningan',kotak(.34,.3,.4,{r:.05}));L.pasang('tembaga',tali([[0,.1,0],[0,.05,.5],[0,-.45,.9]],{r:.07,sisi:7,ruas:12}));L.pasang('cat',kotak(1.5,.16,.12,{r:.04}),{y:-.6,z:.92,warna:cat.karat});L.jadi(lengan,{nama:'lengan pembagi',diam:false});M.adegan.add(lengan)
  const lenganDi=x=>lengan.position.set(x,3.3,-.72);R.pasang('besi',kotak(10.6,.1,.12,{r:0}),{y:3.22,z:-.86})
  const takar=pelatAngka(M,{t:.62,l:.72});takar.g.position.set(-1.35,.32,4.75);takar.g.rotation.x=-42*rad;M.adegan.add(takar.g)
  const kereta=new Group(),K=perakit(M,{ao:false});gambarGerbong(K,{nilai:1,isi:[1,2,3]});K.jadi(kereta,{nama:'kereta kecil',diam:false});kereta.scale.setScalar(.8);M.adegan.add(kereta)

  // Landasan drone -----------------------------------------------------------------------------------------------------------
  const land=buatBaki(M,{di:[XL,2.35,.1],miring:35,l:6.5,kolom:5,baris:2,px:1.28,pz:1.36,lapis:.6,warna:'#3f6b78',batas:99,nomor:false}),rak=[-1.78,1.78].map(x=>buatBaki(M,{di:[XL+x,.4,2.5],miring:35,l:3.45,kolom:3,baris:2,px:1.12,pz:1.12,lapis:.62,warna:'#8f6a45',batas:99,nomor:false}))
  const ban2=buatBaki(M,{di:[XL,4.7,-2.5],miring:50,l:6.6,kolom:10,baris:3,px:.64,pz:.62,lapis:.5,warna:cat.gelap,batas:99,nomor:false}),slotBan2=i=>ban2.slot((2-floor(i/10))*10+i%10)
  for(const s of [-1,1])for(const [x,z,t] of [[3.3,-.2,3.2],[3.3,-2.2,4.7],[3.4,-3.9,7]])R.pasang('cat',kotak(.22,t,.22,{r:.04}),{x:XL+s*x,y:-1,z,warna:cat.krem})
  for(const s of [-1,1])for(const x of [.2,3.4])for(const [z,t] of [[2.3,1.2],[.7,2.4]])R.pasang('cat',kotak(.16,t,.16,{r:.03}),{x:XL+s*x,y:-1,z,warna:cat.teal})
  R.pasang('kuningan',cincin(1.2,.06,{sisi:34,ruas:6}),{x:XL,y:.02,z:4.35});R.pasang('mainan',bintang(.5,.02,{r:.004,rebah:true}),{x:XL,y:.005,z:4.35,warna:'#e9b23c'})
  const kembali=new Group();{const g=M.benda.benda(KOTAK(''));kembali.add(g);const r=perakit(M,{ao:false});r.pasang('kuningan',tabung(.16,.16,.5,{sisi:16}),{y:.1});r.pasang('tembaga',cincin(.24,.06,{sisi:20,ruas:7}),{y:.42});r.pasang('kuningan',tabung(.09,.05,.4,{sisi:12}),{y:.58});r.jadi(kembali,{nama:'sambungan antena',diam:false});kembali.scale.setScalar(1.25);M.adegan.add(kembali)}
  for(const b of [ban,ban2,land,...rak,...pad.map(q=>q.b)])tanpaCermin(b.g)
  R.jadi(M.adegan,{nama:'danau peron'})

  // Keadaan --------------------------------------------------------------------------------------------------------------------
  let v=0,sisa=[],waktu=0
  const bersih=()=>{for(const q of sisa)q.lepas();sisa=[]}
  M.ambien(t=>{kincir.rotation.z=-t*.35})
  // Kapsul di dalam kotak ikut miringnya landasan.
  const slotMuat=n=>i=>{const [x,y,z]=land.slot(floor(i/n)),dx=(i%n-(n-1)/2)*(n>4?.17:.21);return [x+dx,y+.07*C35,z+.07*S35,0,35]}
  const lampuSambung=(rel,detik)=>sambung.forEach((l,i)=>l.atur(rel[i]?1:0,{detik}))
  return {
    rona:{...ronaKargo,terang:[1.03,1.01,.97]},pasca:{pajanan:1.02,mekar:.1},suasana:'teluk',lantai:'batu',tanah:(x,z)=>z>2.8?0:-9,
    teduh:{pusat:new Vector3(XL/2,1,0),jari:18},
    titik:{
      peron:{di:[-.9,0,5.3],hadap:6,nama:'empat peron',tera:[1.2,0,5.4,-8],lipat:[.6,8.2,-5.4,-8],lipatJauh:true,kamera:{putar:-6,angkat:9,dekat:7,titik:[[-3.7,6.4,-2.4],[3.7,10.6,-5]],rebah:{putar:4,angkat:9}}},
      landasan:{di:[XL-1.2,0,5.5],hadap:6,nama:'landasan drone',tera:[XL+1.3,0,5.6,-8],lipat:[XL-.4,7.6,-5.4,-8],lipatJauh:true,
        kamera:{putar:-6,angkat:10,dekat:7,titik:[[XL-3.2,5.6,-2.4],[XL+3.2,10,-5]],rebah:{putar:4,angkat:9},jelajah:{tegak:{putar:-52,angkat:19},rebah:{putar:-30,angkat:17}},ikut:{putar:-24,angkat:18,jarak:9.5}},
        tanda:{titik:[[-4.4,-.8,3],[4.4,-.8,3],[-4.4,7.6,-4],[4.4,7.6,-4]],putar:-14,angkat:15}}
    },
    jalan:[['peron','landasan',[[4,0,5.4],[10.4,0,5.4],[XL-4,0,5.4]],'E17/bagi']],
    peran:{
      'E17/bagi':{kila:[.6,0,5.6,0],tera:[-3.6,0,5.4,12],lipat:[.6,8.4,-5.8,-8]},
      'E17/drone':{kila:[XL-1.4,0,5.7,8],tera:[XL+1.5,0,5.7,-8],lipat:[XL-.4,7.8,-5.8,-8]}
    },
    tata({varian}){
      v=varian%3;bersih();gerakPad([0,0,0,0],0);lampuSambung([1,1,1],0);lenganDi(-4.4);kereta.visible=false;kembali.visible=false;lampu.forEach(l=>l.atur(0,{detik:0}))
      sisa.push(gelar(M,Array.from({length:KIRIM[v]},(_,i)=>[KAPSUL,slotBan(i),1.5])))
      sisa.push(gelar(M,[...Array.from({length:10},(_,i)=>[KOTAK(TITIP[v][1]),rak[i<5?0:1].slot(i%5)]),...Array.from({length:TITIP[v][0]},(_,i)=>[{...KAPSUL,warna:'biru'},slotBan2(i),1])]))
    },
    babak:{
      'E17/bagi':()=>({
        kamera:{titik:[[-3.9,0,4.9],[3.9,0,4.9],[-4.4,7.2,-3.9],[4.4,7.2,-3.9]],putar:0,angkat:28,longgar:.95,rebah:{angkat:22,longgar:1}},
        wadah:{ban:{slot:slotBan,skala:1.5,soket:false},...Object.fromEntries(PERON.map((w,i)=>[w,{slot:pad[i].b.slot,skala:1.02,soket:false}]))},
        alat:{takaran:{di:[-1.35,0,3.9],skala:1.25,panjang:1.8},lengan:{di:[2.3,0,3.9],skala:1.6}},
        pasang(P){
          sisa[0].g.visible=false
          for(const [i,w] of PERON.entries()){aturPad(i,YP);P.ikut(w,pad[i].b.g)}
          return {tampil(r,{awal,baca,kejadian}){
            ringkas(P);takar.ganti(baca.takaran);pad.forEach((q,i)=>q.b.atur(baca.isi[i],awal))
            const ubah=baca.isi.some((n,i)=>abs(tinggi[i]-tinggiPeron(n))>.01)
            gerakPad(baca.isi,awal?0:.75);lampuSambung(baca.rel,awal?0:.5)
            if(awal||!ubah)return 0
            M.bunyi?.('dekat');if(baca.timpang>2){M.bunyi?.('tolak',{kuat:.5,tunda:.3});M.kam.hentak(.02)}
            return .8
          },async beres(){
            // Relnya lurus: sebuah gerbong kecil meluncur dari peron pertama sampai yang terakhir.
            const y=tinggi[0]+2.8*S35+.18,z=2-2.8*C35;kereta.visible=true;M.bunyi?.('maju');lampuSambung([1,1,1],.2)
            await M.gerak.dari(2.1,k=>kereta.position.set(-6.4+12.8*k,y,z),{ease:'halus',atas:kereta})
            kereta.visible=false
          }}
        }
      }),
      'E17/drone':()=>({
        kamera:{wadah:['landasan','rakKiri','rakKanan'],titik:[[XL-3.6,.2,2.9],[XL+3.6,.2,2.9],[XL-3.5,6.3,-3.9],[XL+3.5,6.3,-3.9]],putar:0,angkat:28,longgar:.97,rebah:{angkat:22,longgar:1}},
        wadah:{landasan:{slot:land.slot,soket:false},rakKiri:{slot:rak[0].slot,soket:false},rakKanan:{slot:rak[1].slot,soket:false},ban:{slot:slotBan2,skala:1,soket:false},muatan:{slot:slotMuat(TITIP[v][1]),skala:.72,soket:false}},
        pasang(P){
          sisa[1].g.visible=false
          const e=new Euler(0,0,0,'YXZ');let kosong=0
          // Kotak tanpa isi terlalu ringan: ia terangkat dan bergoyang.
          P.tiap(dt=>{
            waktu+=dt;if(!kosong)return
            const ada=P.r.isi('landasan')
            ada.slice(ada.length-kosong).forEach((id,n)=>{const g=P.benda(id),i=ada.length-kosong+n,q=P.slot('landasan',i);if(!g||Math.hypot(g.position.x-q.p.x,g.position.z-q.p.z)>.5)return;g.position.set(q.p.x+.14*sin(waktu*1.7+n),q.p.y+.62+.16*sin(waktu*2.3+n*2),q.p.z);g.quaternion.setFromEuler(e.set((20+7*sin(waktu*2+n))*rad,.2*sin(waktu+n),.12*sin(waktu*1.9+n),'YXZ'));M.bangun(.2)})
          })
          return {tampil(r,{awal,baca,kejadian}){
            ringkas(P);kosong=baca.kosong
            if(kosong&&!awal)M.bunyi?.('angkat',{kuat:.6})
            return kejadian.some(k=>k.jenis==='muat')?.5:awal?0:.3
          },async beres(){
            const n=TITIP[v][1],kotak=P.r.isi('landasan').map(id=>P.benda(id)),isi=P.r.isi('muatan').map(id=>P.benda(id))
            M.bunyi?.('mesin',{bahan:'logam'});M.bunyi?.('maju',{tunda:.4})
            await Promise.all(kotak.map((g,j)=>{
              const ikut=[g,...isi.slice(j*n,j*n+n)].filter(Boolean),asal=ikut.map(o=>o.position.clone()),s=j%2?1:-1
              return M.gerak.dari(1.9,k=>ikut.forEach((o,i)=>o.position.set(asal[i].x+s*k*k*(7+j),asal[i].y+1.1*sin(min(1,k*2.4)*PI/2)+6*k*k,asal[i].z-15*k*k)),{ease:'rata',tunda:j*.08,atas:g}).then(()=>ikut.forEach(o=>{o.visible=false}))
            }))
          }}
        }
      })
    },
    tuntas(k){
      if(k==='E17/bagi'){
        const n=KIRIM[v]/4;sisa[0]?.lepas();PERON.forEach((_,i)=>aturPad(i,YP))
        const g=PERON.map((_,i)=>gelar(M,Array.from({length:n},(_,j)=>[KAPSUL,pad[i].b.slot(j),1.02])));g.forEach((q,i)=>pad[i].b.g.attach(q.g))
        sisa[0]={g:g[0].g,lepas(){for(const q of g)q.lepas()}};gerakPad([n,n,n,n],0);pad.forEach(q=>q.b.atur(n,true));lampuSambung([1,1,1],0);lampu.forEach((l,i)=>l.atur(1,{tunda:i*.1}))
      }
      if(k==='E17/drone'){
        const n=TITIP[v][0]/TITIP[v][1];sisa[1]?.lepas();sisa[1]=gelar(M,Array.from({length:10-n},(_,i)=>[KOTAK(TITIP[v][1]),rak[i%2].slot(floor(i/2))]))
      }
    },
    adegan:{
      async 'E17/buka:0'(){for(let i=0;i<4;i++){gerakPad([0,0,0,0].map((_,j)=>j===i?3:0),.4);M.bunyi?.('ketuk',{bahan:'logam',nada:i*2});await M.gerak.jeda(.35)}gerakPad([0,0,0,0],.5)},
      async 'E17/bagi:buka:0'(){gerakPad([5,0,0,0],.5);lampuSambung([0,1,1],.3);await M.gerak.jeda(1);gerakPad([0,0,0,0],.6);lampuSambung([1,1,1],.3)},
      async 'E17/bagi:buka:1'(){for(const x of [4.4,-4.4]){const a=lengan.position.x;await M.gerak.dari(.8,k=>lenganDi(a+(x-a)*k),{ease:'halus',atas:lengan})}},
      async 'E17/bagi:beres'(){M.kam.bingkai([[-4,.6,2.4],[4,.6,2.4],[-4,5.4,-1.4],[4,5.4,-1.4]],{putar:-22,angkat:14});await M.gerak.jeda(.8)},
      async 'E17/drone:beres'(){M.kam.bingkai([[XL-3,0,4.6],[XL+3,0,4.6],[XL-3,8,-4],[XL+3,8,-4]],{putar:-12,angkat:8});await M.gerak.jeda(.8)},
      async 'E17/tutup:0'({tokoh}){
        // Satu drone pulang membawa sambungan antena.
        kembali.visible=true;M.bunyi?.('mesin',{bahan:'logam',kuat:.6})
        await M.gerak.dari(2.1,k=>{const j=1-k;kembali.position.set(XL+.1+9*j*j,.04+7*j*j+.5*sin(k*PI),4.35-13*j*j);kembali.rotation.z=.16*j},{ease:'keluar',atas:kembali})
        M.bunyi?.('letak',{bahan:'kayu'});M.percik(kembali.position.clone().add(new Vector3(0,.8,0)),{jumlah:16,sebar:1.4,naik:1.4})
        for(const o of [tokoh.kila,tokoh.tera])o.lihat(kembali.position)
      }
    },
    sentuhan:[
      ...lampu.map(l=>({di:l.titik,jari:.5,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:[-7.6,1,-2],jari:1.8,bunyi:['cipratan',{kuat:.6}],saat(){M.air?.riak?.(-7.6,-1.4,.6)}},
      ...PX.map((x,i)=>({di:[x,-.4,.9],jari:.6,saat(){M.air?.riak?.(x,1.4,.5);M.bunyi?.('ketuk',{bahan:'logam',nada:i*2})}}))
    ],
    uji:{gerakPad}
  }
}
