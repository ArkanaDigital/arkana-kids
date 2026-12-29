// E24 · Lensa yang bisa terbang. Tepi asteroid di atas lautan awan saat matahari terbit. Lensa menggelinding di atas pita
// bingkai, ditimbang di neraca raksasa, lalu dikerek di puncak menara. Dari sana cahayanya menggambar denah observatorium
// di awan: enam menara di dalam bingkai, dan satu titik ketujuh yang berdiri di luarnya.
import {CatmullRomCurve3,Group,Mesh,PlaneGeometry,Vector3,mergeGeometries} from '../../mesin/tiga.mjs'
import {TAU,bintang,bola,bubut,campur,cincin,kotak,pahat,perakit,tabung,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import {lautAwan} from '../../mesin/cuaca.mjs'
import naskah from '../e24.mjs'
import {alam,angkaRoda,asteroid,cetak,dari,deretTulisan,papanAngka,pelataran,planetEs} from '../dunia.mjs'

const {PI,sin,cos,abs,min,max,hypot,atan2}=Math,rad=PI/180
// Bangku ukur: X0 titik nol, SP satuan dunia tiap sentimeter, HP tinggi pita di atas bangku setinggi BY.
const X0=-3,SP=.016,BY=1,HP=.35,ZP=.3
const NR=-18,N=dari(11.4,-2.8,NR),YB=4.25,LB=1.9,YP=1.6
const UR=-12,YM=7,U=dari(24.5,-9,UR,YM),naik=cm=>1.55+cm*.0104,ZT=-1.2
// Di piring neraca, benda pertama tepat di tengah dan sisanya melingkarinya.
const diPiring=i=>i%9?[.5*sin(TAU*(i%9)/8),Math.floor(i/9)*.4,.44*cos(TAU*(i%9)/8)]:[0,Math.floor(i/9)*.4,0]
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))

export default function bangun(M,{selesai}){
  const {gerak,adegan}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.25,R=perakit(M)
  alam(M,R,{selesai,
    langit:{zenit:'#2f55ae',tengah:'#8fb0ea',ufuk:'#ffc88c',bawah:'#8c98d6',lebarUfuk:.3,awan:.9,bintang:.3,cahayaLangit:1.02,pantulTanah:'#b9a6bc',
      matahari:{putar:112,angkat:17,warna:'#ffc285',kuat:5},kabut:{jauh:.003,rendah:.003,mulai:26,warna:'#aebdea',cahaya:'#ffdcb4'},planet:[planetEs({putar:22,angkat:14,jari:46})]},
    nebula:{nebula:['#ffb48a','#7fa0e8'],kuat:.3,bintang:.3},
    pulau:{x:5.6,z:-1.2,jari:13.6,biji:31,tinggi:()=>-.62,tepi:.12,bentuk:a=>1+.17*cos(2*a)+.05*sin(3*a),dalam:8},
    gugus:[[-7,-2.6,2.3,2],[-6.6,4.2,1.4,5],[5.2,-7.2,2.6,7],[17.6,1.2,1.8,3]],luas:[-12,-13,21,12],boleh:(x,z)=>hypot(x,z-.6)>6&&hypot(x-11.4,z+.8)>6,sabuk:{jumlah:26,pusat:[8,-2],dalam:30,luar:60},jauh:{E19:[-26,-7,-40,1.8,30],E21:[-4,-6,-58,2]}})
  const laut=lautAwan(M,{y:-6.5,terang:'#fff0de',teduh:'#93a2dc'});if(laut?.mesh&&!laut.mesh.parent)adegan.add(laut.mesh)
  asteroid(M,R,{x:24.5,z:-9,jari:5.6,biji:4,tinggi:()=>-.1,tepi:.18,dalam:6})
  const UBIN={a:[.8,.72,.64],b:[.3,.4,.68],skala:.36,lapuk:[0,.12,0,.3]}
  pelataran(R,0,.6,5.7,{opsi:UBIN});pelataran(R,11.4,-.8,5.7,{opsi:UBIN});R.pasang('marmer',kotak(5,.64,3,{r:.05}),{x:5.7,z:2.6,y:-.655,warna:'#e6dfee'})

  // Bangku ukur dengan mistar, dan gantungan enam pita ---------------------------------------------------------------------
  R.pasang('kayu',kotak(7.6,BY-.1,1.1,{r:.04}),{x:.55,warna:'#a8693f'});R.pasang('marmer',kotak(7.8,.1,1.3,{r:.03}),{x:.55,y:BY-.1,warna:'#f3ecf6'});R.pasang('kuninganTempa',kotak(.6,HP,.5,{r:.04}),{x:X0-.32,y:BY,z:ZP})
  for(let c=0;c<=450;c+=10)R.pasang('kuninganTempa',kotak(.02,c%50?.12:.24,.02,{r:0}),{x:X0+c*SP,y:BY-(c%50?.24:.36),z:.66})
  adegan.add(deretTulisan(M,['0','1 m','2 m','3 m','4 m'],[0,100,200,300,400].map(c=>[X0+c*SP,BY-.52,.6,0,0]),{tinggi:.24,warna:'#fff1cf',terang:1.2}))
  for(const x of [-3.2,1.7])R.pasang('kuninganTempa',kotak(.12,5.15,.12,{r:.03}),{x,z:-1.62});for(const y of [1.86,2.96,4.06])R.pasang('kayu',kotak(4.9,.08,.34,{r:.02}),{x:-.75,y,z:-1.52,warna:'#8a5a3c'});R.pasang('kuningan',kotak(5.1,.1,.16,{r:.03}),{x:-.75,y:5.12,z:-1.62})
  const papanKeliling=papanAngka(M,'keliling 2 m',{di:[X0+.5,.48,1.02],l:1.7,t:.4,tinggi:.29,tinta:'#070b14'}),papanTotal=papanAngka(M,'pita 0 cm',{di:[.2,.48,1.02],l:1.7,t:.4,tinggi:.29,tinta:'#070b14'})
  const lensa=new Group(),Q=perakit(M,{ao:false}) // jari-jari satu satuan, lalu diskala menurut kelilingnya
  Q.pasang('kuninganTempa',cincin(.93,.07,{sisi:56,ruas:9}).rotateX(PI/2));Q.pasang('kaca',tabung(.9,.9,.08,{sisi:48,r:0}).rotateX(PI/2),{z:-.04,warna:'#bff0ff',bahan:{kaca:[.4,.85],pancar:'#7fdcff',terang:.25,tanpaBayang:true}});Q.pasang('kuningan',bintang(.52,.1,{r:.02}),{z:.02});Q.pasang('mainan',kotak(.2,.34,.16,{r:.04}),{y:-1,z:.02,warna:'#e2553d',bahan:{pancar:'#e2553d',terang:.6}})
  Q.jadi(lensa,{nama:'lensa',diam:false});adegan.add(lensa)
  let gulir=0,jariLensa=.51
  const gambarLensa=d=>{gulir=d;lensa.position.set(X0+d,BY+HP+jariLensa,ZP);lensa.rotation.z=-d/jariLensa}

  // Neraca raksasa dan sasaran cahayanya --------------------------------------------------------------------------------------
  R.di({x:11.4,z:-2.8,ry:NR*rad},r=>{
    r.pasang('marmer',kotak(2.2,.34,1.5,{r:.08}),{warna:'#e6dfee'});r.pasang('kuninganTempa',bubut([[.5,0],[.5,.12],[.24,.36],[.17,2.2],[.26,3.6],[.12,YB-.36]],{sisi:22}),{y:.34,z:-.12})
    r.pasang('batu',tabung(1.12,1.12,.24,{sisi:40,r:.05}).rotateX(PI/2),{y:6.15,z:-.8,warna:'#5a74b8'});r.pasang('kuningan',cincin(1.1,.07,{sisi:44,ruas:8}).rotateX(PI/2),{y:6.15,z:-.55});r.pasang('kuninganTempa',tabung(.11,.11,5.2,{sisi:10}),{z:-.8});r.pasang('marmer',tabung(.98,.98,.04,{sisi:40}).rotateX(PI/2),{y:6.15,z:-.56,warna:'#24306a'})
    r.pasang('kayu',kotak(4.9,.5,1.75,{r:.05}),{z:3,warna:'#a8693f'});r.pasang('marmer',kotak(5,.08,1.85,{r:.03}),{z:3,y:.5,warna:'#f3ecf6'});r.pasang('marmer',kotak(4.5,.62,.8,{r:.03}),{z:2.5,y:.57,warna:'#e6dfee'})
  })
  const lengan=new Group(),A=perakit(M,{ao:false});A.pasang('kuningan',kotak(LB*2+.3,.15,.18,{r:.05}),{y:-.075});A.pasang('kuningan',bintang(.32,.24,{r:.04}));for(const s of [-1,1])A.pasang('kuninganTempa',bola(.12,{sisi:12}),{x:s*LB,y:-.12});A.jadi(lengan,{nama:'lengan neraca',diam:false})
  lengan.position.set(...N(0,YB,0));lengan.rotation.order='YXZ';lengan.rotation.y=NR*rad;adegan.add(lengan)
  const PIRING=[-1,1].map(s=>{const g=new Group(),B=perakit(M,{ao:false});B.pasang('kuningan',bubut([[0,-.1],[.6,-.09],[.86,0],[.88,.07],[.8,.03],[0,-.02]],{sisi:30}));for(let i=0;i<3;i++){const a=TAU*i/3+PI/2;B.pasang('kuninganTempa',tali([[.82*cos(a),.04,.82*sin(a)],[0,YB-YP-.06,0]],{r:.018,sisi:5,ruas:2}))}B.jadi(g,{nama:'piring neraca',diam:false});g.rotation.y=NR*rad;adegan.add(g);return {g,s}})
  let miring=0
  const turunKanan=m=>LB*sin(m*.0021),gambarNeraca=m=>{miring=m;lengan.rotation.z=-m*.0021;for(const {g,s} of PIRING)g.position.set(...N(s*LB*cos(m*.0021),YP-.02-s*turunKanan(m),0))}
  const sasaran=buatLampu(M,{di:N(0,6.15,-.5),bentuk:cincin(.26,.05,{sisi:30,ruas:8}).rotateX(PI/2).rotateY(NR*rad),warna:'#fff3cf',padam:'#c98a3a',pancar:'#ffd27a',terang:2.6,pendar:.8,nyala:0}),titikSinar=buatPendar(M,{jari:.34,warna:'#c9fbff',kuat:2.2});titikSinar.visible=false;adegan.add(titikSinar)

  // Menara observatorium: tiang kerek di puncaknya, kristal safir bersudut sama di kakinya ------------------------------------------
  R.di({x:24.5,z:-9,ry:UR*rad},r=>{
    r.pasang('batu',bubut([[2.6,-.4],[2.4,.4],[2.05,1],[1.75,5.3],[2,5.9],[3.2,6.4],[3.36,6.62],[3.36,6.94],[0,6.94]],{sisi:44}),{warna:'#7f93d2',bahan:{lapuk:[0,.14,0,.6]}});for(const [y,q] of [[1,2.08],[3.1,1.94],[5.3,1.8]])r.pasang('kuninganTempa',cincin(q,.08,{sisi:44,ruas:8}),{y});r.pasang('kuningan',cincin(3.34,.09,{sisi:56,ruas:8}),{y:6.94})
    for(const a of [-.5,.5])p.bukaan(r,{x:1.95*sin(a),z:1.95*cos(a),y:3.4,ry:a,l:.6,t:1,warna:'#ffd9a0',nyala:true});p.bukaan(r,{x:0,z:2.26,y:0,l:.95,t:1.7,jenis:'pintu',warna:'#2f7f95'})
    r.pasang('polos',tabung(3.2,3.2,.05,{sisi:56,r:0}),{y:6.945,warna:'#2a3a7a',bahan:{kasar:.3}})
    r.pasang('kuningan',tali(Array.from({length:25},(_,i)=>{const a=(-125+250*i/24)*rad;return [3.12*sin(a),YM+.82,-3.12*cos(a)]}),{r:.04,sisi:6,ruas:60}));for(let i=0;i<=12;i++){const a=(-125+250*i/12)*rad;r.pasang('kuninganTempa',tabung(.045,.035,.84,{sisi:8}),{x:3.12*sin(a),z:-3.12*cos(a),y:YM})}
    for(const x of [-.72,.72])r.pasang('kuninganTempa',kotak(.13,5.2,.16,{r:.03}),{x,y:YM,z:ZT-.1});r.pasang('kuningan',kotak(1.8,.16,.26,{r:.04}),{y:YM+5.1,z:ZT-.1});r.pasang('kuningan',tabung(.2,.2,.14,{sisi:20}).rotateX(PI/2),{y:YM+5.36,z:ZT-.16})
    for(let c=0;c<=300;c+=10)r.pasang('kuningan',kotak(c%50?.12:.26,.018,.03,{r:0}),{x:-.86-(c%50?0:.06),y:YM+naik(c),z:ZT-.02})
    r.pasang('kayuGelap',kotak(2.3,1.02,.8,{r:.05}),{y:YM,z:.7,warna:'#4a4488'});r.pasang('kuninganTempa',kotak(.62,.9,.62,{r:.05}),{x:2.25,y:YM,z:.1})
  })
  adegan.add(deretTulisan(M,['1 m','2 m','3 m'],[100,200,300].map(c=>[...U(-1.36,naik(c)-.02,ZT),UR*rad,0]),{tinggi:.27,warna:'#fff1cf',terang:1.3}))
  // Tiga kristal dari satu bentuk yang diskala: ukurannya berbeda, sudut puncaknya sama. Busur kuningan menandai sudut itu.
  const faset=g=>{const q=g.index?g.toNonIndexed():g.clone();q.computeVertexNormals();return q},BADAN=faset(tabung(.34,.5,1.9,{sisi:6,r:0})),PUNCAK=faset(tabung(.5,.002,1.05,{sisi:6,r:0})),SP2=atan2(.5,1.05)
  for(const [x,z,s,ry] of [[-2.2,4.3,1.3,.1],[.25,4.7,.85,-.06],[1.95,4.6,.52,.05]])R.di({x:24.5+x,z:-9+z,y:-.16,s,ry},r=>{for(const [g,y] of [[BADAN,0],[PUNCAK,1.9]])r.pasang('es',g,{y,warna:'#2f6df0',bahan:{kasar:.12,pancar:'#1c49cc',terang:.55,tembus:'#6fa8ff',lapuk:[0,0,0,0]}});r.pasang('kuningan',tali(Array.from({length:9},(_,i)=>{const a=-SP2+2*SP2*i/8;return [.7*sin(a),2.95-.7*cos(a),.5]}),{r:.045,sisi:7,ruas:16}));for(const q of [-1,1])r.pasang('kuningan',tali([[0,2.95,.5],[q*1.05*sin(SP2),2.95-1.05*cos(SP2),.5]],{r:.035,sisi:6,ruas:2}))})
  M.aturAir({jenis:'lantai',y:YM+.012,pusat:[24.5,-9],petak:10,bundar:3.15,dangkal:'#6f8fe0',dalam:'#1c2a66',kilap:.9,jernih:.9})
  const kereta=new Group(),C=perakit(M,{ao:false});C.pasang('kuninganTempa',cincin(.5,.06,{sisi:44,ruas:9}).rotateX(PI/2));C.pasang('kaca',tabung(.48,.48,.08,{sisi:40,r:0}).rotateX(PI/2),{z:-.04,warna:'#bff0ff',bahan:{kaca:[.4,.85],pancar:'#7fdcff',terang:.3,tanpaBayang:true}});C.pasang('kuningan',bintang(.26,.1,{r:.02}));C.pasang('kuninganTempa',kotak(1.5,.08,.08,{r:.02}),{y:-.62,z:-.04})
  C.jadi(kereta,{nama:'kereta lensa',diam:false});kereta.rotation.y=UR*rad;adegan.add(kereta)
  const soket=buatLampu(M,{di:U(0,naik(145),ZT-.24),bentuk:cincin(.62,.045,{sisi:44,ruas:8}).rotateX(PI/2).rotateY(UR*rad),warna:'#fff0c8',padam:'#e2553d',pancar:'#ffd27a',terang:2.6,pendar:.8,nyala:0}),papanSoket=papanAngka(M,'145 cm',{di:U(1.55,naik(145),ZT-.05),ry:UR*rad,l:1.15,t:.4,tinggi:.29}),papanTinggi=papanAngka(M,'0 cm',{di:U(0,.74,1.13),ry:UR*rad,l:2,t:.46,tinggi:.33})
  const suar=buatLampu(M,{di:U(-2.35,naik(145),ZT),bentuk:bola(.24,{sisi:18}),warna:'#fff6da',padam:'#5a5f8c',pancar:'#ffd27a',terang:3.6,pendar:1.1,nyala:0});let tiangSuar
  {const g=new Mesh(...cetak(M,r=>r.pasang('kuninganTempa',tabung(.07,.06,1))));g.castShadow=true;adegan.add(g);tiangSuar=g}
  const GEO=mergeGeometries([new PlaneGeometry(1,1),new PlaneGeometry(1,1).rotateY(PI/2)]),sorot=[0,1].map(()=>{const m=new Mesh(GEO,M.pendar({warna:'#fff0c4',kuat:.9,pola:'sinar'}));m.userData.tanpaPeta=true;m.renderOrder=6;m.layers.set(1);m.visible=false;adegan.add(m);return m})
  const arahkan=(m,a,b,l)=>{const x=new Vector3(...a),y=new Vector3(...b);m.position.copy(x).add(y).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new Vector3(0,1,0),y.clone().sub(x).normalize());m.scale.set(l,x.distanceTo(y),l);m.visible=true}
  // Denah observatorium di awan. Titik ketujuh dibuat terpisah supaya bisa menyala paling akhir.
  const denah=new Mesh(...cetak(M,r=>{
    const b={warna:'#d6f6ff',bahan:{pancar:'#7fdcff',terang:1.7}},pas=(g,o={})=>r.pasang('lampu',g,{...b,...o});pas(cincin(4.6,.07,{sisi:80,ruas:6}).rotateX(PI/2));pas(cincin(1.3,.05,{sisi:50,ruas:6}).rotateX(PI/2))
    for(let i=0;i<6;i++){const a=TAU*i/6,x=3.3*sin(a),y=3.3*cos(a);pas(pahat([[-.36,0],[.36,0],[.24,1.05],[.34,1.15],[0,1.6],[-.34,1.15],[-.24,1.05]],.08,{r:.01}),{x,y:y-.75});pas(tali([[1.3*sin(a),1.3*cos(a),0],[2.45*sin(a),2.45*cos(a),0]],{r:.035,sisi:5,ruas:2}))}
  })),TD=U(-.4,5.6,-27),ketujuh=buatLampu(M,{di:[TD[0]+5.4*cos(UR*rad),TD[1]+3.4,TD[2]-5.4*sin(UR*rad)],bentuk:bintang(.62,.12,{r:.03}).rotateY(UR*rad),warna:'#fff6da',padam:'#8f88c8',pancar:'#ffd27a',terang:3.4,pendar:2.6,nyala:0})
  denah.position.set(...TD);denah.rotation.y=UR*rad;denah.userData.tanpaPeta=true;denah.castShadow=false;adegan.add(denah);const layarAwan=buatPendar(M,{jari:8.5,warna:'#9fc8ff',kuat:.5});layarAwan.position.set(...TD);adegan.add(layarAwan)
  const aturDenah=(n,detik)=>{const a=denah.userData.n||0,f=k=>{const x=campur(a,n,k);denah.userData.n=x;denah.visible=layarAwan.visible=ketujuh.g.visible=x>.01;denah.scale.setScalar(max(.01,x));layarAwan.material.uniforms.uKuat.value=.5*x};if(!detik){gerak.hentikan(denah);f(1);return Promise.resolve(true)}return gerak.dari(detik,f,{ease:'keluar',atas:denah})}
  p.krat(R,{x:-4.4,z:2.6,ry:.3,s:.9});p.tong(R,{x:-4.7,z:1.4,s:.9});p.krat(R,{x:15.4,z:1.6,ry:-.3,s:.9});p.krat(R,{x:6,z:-1.6,ry:.5,s:.9})
  R.jadi(adegan,{nama:'tepi awan'})

  let tinggi=0,targetSoket=145
  const gambarKereta=c=>{tinggi=c;kereta.position.set(...U(0,naik(c),ZT))},padamkan=()=>{for(const m of sorot)m.visible=false;suar.atur(0,{detik:.2});soket.atur(0,{detik:.2})}
  function susun(v){
    const a=baca('pita',v),k=baca('kerek',v);jariLensa=a.keliling*SP/TAU;lensa.scale.setScalar(jariLensa);lensa.visible=true;gambarLensa(0);papanKeliling.ganti(`keliling ${a.tulisan.keliling}`);papanTotal.ganti(`pita ${a.tulisan.total}`)
    gambarNeraca(0);sasaran.atur(0,{detik:0});titikSinar.visible=false;targetSoket=k.soket;gambarKereta(0);papanSoket.ganti(k.tanda);papanSoket.g.position.set(...U(1.55,naik(k.soket),ZT-.05));soket.g.position.set(...U(0,naik(k.soket),ZT-.24));suar.g.position.set(...U(-2.35,naik(k.soket),ZT));tiangSuar.position.set(...U(-2.35,0,ZT));tiangSuar.scale.y=naik(k.soket)-.1
    papanTinggi.ganti(k.tulisan);for(const m of sorot)m.visible=false;suar.atur(0,{detik:0});soket.atur(0,{detik:0});ketujuh.atur(0,{detik:0});aturDenah(0,0)
  }
  susun(0)
  function pancarkan(lurus){
    const y=naik(targetSoket),a=U(-2.35,y,ZT);suar.atur(1,{detik:.15});M.bunyi?.('nyala',{kuat:.8})
    arahkan(sorot[0],a,U(lurus?0:3.6,y,ZT),.7);if(lurus){arahkan(sorot[1],U(0,y,ZT),U(-.3,5.4,-26),5);soket.atur(1,{detik:.3})}else sorot[1].visible=false
  }
  const orang=(K,ry,x,z,h)=>[...K(x,0,z),ry+h]

  return {
    rona:'pagi',pasca:{pajanan:1,mekar:.2,vinyet:.26},suasana:'awan',lantai:'batu',tanah:()=>99,teduh:{pusat:new Vector3(5.8,1.4,-.6),jari:15},
    titik:{
      bingkai:{di:[-.7,0,4.2],hadap:-14,nama:'bangku ukur',lipatJauh:true,tera:[.7,0,4.4,-26],lipat:[4.7,.6,-2.6,-26],kamera:{putar:-20,angkat:12,dekat:6.4,titik:[[0,3.4,-1.5]],rebah:{putar:-28,angkat:10}}},
      neraca:{di:N(-.7,0,5),hadap:-12,nama:'neraca raksasa',lipatJauh:true,tera:orang(N,NR,.7,5.1,-10),lipat:orang(N,NR,-3.9,.6,10).map((x,i)=>i===1?.6:x),kamera:{putar:-14,angkat:11,dekat:6.6,titik:[N(0,6.6,-.6)],rebah:{putar:-22,angkat:10}}},
      menara:{di:U(-.55,0,2),hadap:-6,nama:'puncak menara',lipatJauh:true,tera:[...U(.75,0,2.1),-20],lipat:[...U(-5.2,-.2,-1.6),6],kamera:{putar:-12,angkat:9,dekat:6.6,titik:[U(0,5.2,ZT)],rebah:{putar:-16,angkat:6}},
        tanda:{titik:[[21.4,-.2,-4.6],[27.2,3.2,-4.6]],putar:-4,angkat:7,rebah:{titik:[[14.5,-1.85,-4.6],[22.5,5.25,-4.6]],putar:-4,angkat:6}}}
    },
    jalan:[['bingkai','neraca',[[3.2,0,3.8],[6,0,2.8]]],['neraca','menara',[]]],tata({varian}){susun(varian)},
    peran:{
      'E24/pita':{get kila(){return rebah()?[-4.3,0,1.6,40]:[-2.57,0,3.2,150]},get tera(){return rebah()?[4.6,0,1.8,-50]:false},lipat:[4.9,1.6,-3.2,-28]},'E24/pita:tutup':{kila:[-.7,0,4.2,-14],tera:[.7,0,4.4,-26],lipat:[4.7,.6,-2.6,-26]},
      'E24/timbang':{get kila(){return rebah()?orang(N,NR,-3.7,2.4,30):orang(N,NR,-2.66,1.2,30)},get tera(){return rebah()?orang(N,NR,3.7,2.2,-30):false},lipat:orang(N,NR,-5.4,-2.6,10).map((x,i)=>i===1?1.4:x)},'E24/timbang:tutup':{kila:orang(N,NR,-.7,5,6),tera:orang(N,NR,.7,5.1,-10),lipat:orang(N,NR,-3.9,.6,10).map((x,i)=>i===1?.6:x)},
      'E24/kerek':{kila:[...U(-1.9,0,-.1),20],get tera(){return rebah()?[...U(-2.6,0,.9),20]:false},lipat:[...U(-6.2,1.4,-3.4),6]}
    },
    babak:{
      'E24/pita':{
        kamera:{putar:-36,angkat:20,titik:[[X0-.4,.2,1],[1.9,.3,1.9],[1.6,5.1,-1.6],[-3.1,5.1,-1.6]],rebah:{putar:-16,angkat:17}},
        wadah:{gantungan:{soket:false,skala:1.4,slot:(i,r,id)=>{const n=id?Number(id.slice(4))-1:i%6;return [n%2?.5:-1.85,1.94+(n>>1)*1.1,-1.42]}},
          meja:{soket:false,skala:SP*100,slot(i,r,id){if(!id)return [i?2.2:X0+.4,BY,ZP];const k=r.isi('meja'),a=k.slice(0,k.indexOf(id)).reduce((s,x)=>s+r.benda(x).nilai,0);return [X0+(a+r.benda(id).nilai/2)*SP,BY,ZP]}}},
        alat:{satuan:{di:[1.75,0,1.75]}},
        pasang(P){return {tampil(r,{awal,baca:b}){
          for(const [id,t] of Object.entries(b.tulisan.pita))P.benda(id)?.traverse(o=>{if(o.ganti&&o.userData.t!==t){o.userData.t=t;o.ganti(t)}})
          papanKeliling.ganti(`keliling ${b.tulisan.keliling}`);papanTotal.ganti(`pita ${b.tulisan.total}`)
          const a=gulir,t=min(b.total,450)*SP;if(awal||abs(a-t)<.001){gambarLensa(t);return 0}
          const lama=.5+min(1.5,abs(t-a)*.36);M.bunyi?.('putar',{bahan:'kaca',kuat:.6});gerak.dari(lama,k=>gambarLensa(campur(a,t,k)),{ease:'halus',atas:lensa});return lama
        },async beres(){M.percik(new Vector3(X0+gulir,BY+HP+.1,ZP+.3),{jumlah:26,sebar:1.6,naik:1.8,warna:['#c9fbff','#ffe2a8','#ffffff']});await gerak.jeda(.5)}}}
      },
      'E24/timbang':{
        kamera:{putar:NR+4,angkat:16,titik:[N(-2.8,1.2,0),N(2.8,1.2,0),N(0,7.2,-.6),N(-2.3,.3,3.8),N(2.3,.3,3.8)],rebah:{putar:NR-4,angkat:14}},
        wadah:{rak:{di:N(0,.58,3),ry:NR,slot:i=>[(i%5-2)*.92+.24,i<5?.62:0,i<5?-.5:.45],skala:.86,soket:false},kiri:{di:N(-LB,YP,0),ry:NR,slot:diPiring,skala:.78,soket:false},kanan:{di:N(LB,YP,0),ry:NR,slot:diPiring,skala:.78,soket:false}},
        pasang(P){return {tampil(r,{awal,baca:b}){
          const a=miring,t=b.miring,beda=abs(a-t)>.01;P.turun('kanan',-turunKanan(t),awal?0:.9,'lenting');P.turun('kiri',turunKanan(t),awal?0:.9,'lenting')
          if(awal||!beda)gambarNeraca(t);else{M.bunyi?.('letak',{bahan:'logam',kuat:.6});gerak.dari(.9,k=>gambarNeraca(campur(a,t,k)),{ease:'lenting',atas:lengan})}
          titikSinar.visible=b.sinar!=null;if(b.sinar!=null)titikSinar.position.set(...N(0,6.15+max(-.82,min(.82,b.sinar*.009)),-.42));sasaran.atur(b.siap?1:0,{detik:awal?0:.3});return awal||!beda?0:.9
        },async beres(){M.percik(new Vector3(...N(0,6.15,0)),{jumlah:26,sebar:1.8,naik:1.4,warna:['#c9fbff','#ffe2a8']});M.bunyi?.('nyala',{kuat:.6});await gerak.jeda(.5)}}}
      },
      'E24/kerek':{
        kamera:{putar:UR+3,angkat:14,titik:[U(-2.6,0,2.6),U(2.6,0,2.6),U(0,5.7,ZT)],rebah:{putar:UR-6,angkat:12}},wadah:{},
        alat:{meter:{di:U(-1.42,0,2.3),ry:UR},senti:{di:U(1.42,0,2.3),ry:UR},lampu:{di:U(2.25,.9,.1),ry:UR}},
        pasang(P){
          const m=angkaRoda(M,P,U(-1.42,.62,2.46),UR*rad),c=angkaRoda(M,P,U(1.42,.62,2.46),UR*rad)
          return {tampil(r,{kejadian,awal,baca:b}){
            m.ganti(String(r.alat('meter')));c.ganti(String(r.alat('senti')%100));papanTinggi.ganti(b.tulisan)
            const a=tinggi,e=kejadian.find(k=>k.jenis==='sinar')
            if(awal){gambarKereta(b.tinggi);if(b.menyala)pancarkan(b.tinggi===targetSoket);return 0}
            if(e){pancarkan(e.lurus);return .9}
            if(!b.menyala)padamkan();if(abs(a-b.tinggi)<.5)return 0
            M.bunyi?.('rantai',{kuat:.4});gerak.dari(.45,k=>gambarKereta(campur(a,b.tinggi,k)),{ease:'halus',atas:kereta});return .45
          },async beres(){M.percik(new Vector3(...U(0,naik(targetSoket),ZT+.3)),{jumlah:30,sebar:2,naik:1.6,warna:['#fff0c4','#c9fbff']});await gerak.jeda(.4)}}
        }
      }
    },
    tuntas(k,{langsung,varian}){
      if(k==='E24/pita'){const q=baca('pita',varian||0).keliling*SP;gambarLensa(q);lensa.visible=!langsung}
      if(k==='E24/timbang'){gambarNeraca(0);titikSinar.visible=false;lensa.visible=false;sasaran.atur(1,{detik:0})}
      if(k==='E24/kerek'){gambarKereta(targetSoket);papanTinggi.ganti(`${Math.floor(targetSoket/100)} m ${targetSoket%100} cm`);if(langsung){pancarkan(true);aturDenah(1,0);ketujuh.atur(1,{detik:0})}}
    },
    perjalanan:{
      async 'E24>menara'({tokoh}){
        const {kila,tera,lipat}=tokoh,kursi=[[kila,.3,.12,.32],[tera,.45,.12,-.34]].filter(k=>k[0]),tempat=([,x,y,z])=>lipat.badan.localToWorld(new Vector3(x,y,z)),arah=new Vector3()
        lipat.akar.updateMatrixWorld(true);M.kam.ikuti(lipat,{putar:-30,angkat:15,jarak:11,naik:1});M.bunyi?.('loncat')
        await Promise.all(kursi.map((k,i)=>gerak.lompat(k[0].akar,tempat(k),{tinggi:.8,detik:.6,tunda:i*.15})))
        const s=lipat.akar.position,jalur=new CatmullRomCurve3([s.clone(),new Vector3(s.x-1,3.4,s.z+4),new Vector3(14,8,6.4),new Vector3(21,10,2.4),new Vector3(...U(-5.2,-.2,-1.6))]),awal=lipat.akar.rotation.y;M.bunyi?.('layar')
        await gerak.dari(4.4,(k,t)=>{
          jalur.getPoint(k,s);jalur.getTangent(min(.98,k),arah);let b=atan2(-arah.z,arah.x)-awal;b-=TAU*Math.round(b/TAU);const c=(UR+6)*rad-awal
          lipat.akar.rotation.y=awal+(t<.8?b*min(1,t*5):campur(b,c,(t-.8)*5));lipat.akar.updateMatrixWorld(true);for(const q of kursi){q[0].akar.position.copy(tempat(q));q[0].akar.rotation.y=lipat.akar.rotation.y+PI/2}
        },{ease:'halus',atas:lipat.akar})
        M.bunyi?.('loncat');await Promise.all([gerak.lompat(kila.akar,new Vector3(...U(-.55,0,2)),{tinggi:.9,detik:.65}),tera&&gerak.lompat(tera.akar,new Vector3(...U(.75,0,2.1)),{tinggi:.9,detik:.65,tunda:.12})])
      }
    },
    adegan:{
      'E24/kerek:beres':async()=>{pancarkan(true);M.kam.bingkai([U(-2.6,0,1.6),U(2.6,0,1.6),U(-4.2,9.5,-27),U(4.6,2,-27)],{putar:UR+2,angkat:7,longgar:1.02,rebah:{putar:UR-2,angkat:5}});M.bunyi?.('tanda',{kuat:.7});await aturDenah(1,1.7);await gerak.jeda(.6)},
      'E24/tutup:2':async()=>{ketujuh.atur(1,{detik:.8});M.bunyi?.('tanda',{kuat:.6,nada:7});await gerak.jeda(1)}
    },
    sentuhan:[{di:[X0+.4,2,ZP],jari:.6,bunyi:['ketuk',{bahan:'kaca'}],saat(){}},{di:N(0,6.15,-.5),jari:.9,bunyi:['ketuk',{bahan:'logam'}],saat(){sasaran.denyut(1)}},{di:[22.2,1.4,-4.7],jari:1,bunyi:['ketuk',{bahan:'kaca',nada:2}],saat(){M.percik(new Vector3(22.2,2.8,-4.4),{jumlah:12,sebar:1,naik:1})}}]
  }
}
