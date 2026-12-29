// E23 · Cahaya yang terbagi. Kebun kristal di jam biru, dengan kolam beku dan bulan separuh. Dua cakram berpintu melempar
// potongan cahaya ke satu dinding bundar, lalu dua lensa pecah dijadikan utuh dari potongan yang ukurannya sama.
// Kejutan musim ini: begitu lensanya utuh, satu cahaya terurai menjadi tujuh warna di lantai.
import {AdditiveBlending,CircleGeometry,DoubleSide,Group,Mesh,PlaneGeometry,RingGeometry,ShaderMaterial,Vector2,Vector3,mergeGeometries} from '../../mesin/tiga.mjs'
import {TAU,bintang,bola,campur,cincin,kotak,perakit,tabung,tali} from '../../mesin/bentuk.mjs'
import {kabutGLSL} from '../../mesin/bahan.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import naskah from '../e23.mjs'
import {alam,dari,pelataran,planetEs} from '../dunia.mjs'

const {PI,sin,cos,abs,hypot}=Math,rad=PI/180
// Bangku lensa. LR jari-jari lensa, sama dengan jari-jari potongan di daftar rupa.
export const LR=1
const LT=30,L=dari(11.6,-.6,LT),ryL=LT*rad,LX=1.24,LY=.86,LAYAR=[0,5.05,-2.7],JARI=2.15,CY=1.3
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))
const pecah=q=>q.p/q.q,VS='varying vec2 vUv;varying vec3 vDunia;void main(){vUv=uv;vec4 d=modelMatrix*vec4(position,1.);vDunia=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}'
/** Jarak titik berat juring bersudut a dari pusatnya. */
export const titikBerat=a=>.667*LR*sin(a/2)/(a/2),berat=a=>a<2?Math.max(titikBerat(a),.93):titikBerat(a)

/** Dinding bundar: dua busur cahaya (jingga dan biru) yang memutih di tempat keduanya bertumpuk. */
function layarBusur(M,jari){
  const u={...M.U,uA:{value:new Vector2()},uB:{value:new Vector2()},uN:{value:24},uUtuh:{value:0}}
  const m=new Mesh(new CircleGeometry(jari,64),new ShaderMaterial({toneMapped:false,uniforms:u,vertexShader:VS,fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia;uniform vec2 uA,uB;uniform float uN,uUtuh;${kabutGLSL}
    float busur(float a,vec2 b){float d=fract(a-b.x);return b.y>.999?1.:b.y<.001?0.:smoothstep(-.0005,.003,d)*smoothstep(b.y+.0005,b.y-.003,d);}
    void main(){vec2 p=vUv*2.-1.;float r=length(p),a=fract(atan(p.x,p.y)/6.2831853+1.);
      float isi=smoothstep(.88,.865,r)*smoothstep(.06,.075,r),A=busur(a,uA)*isi,B=busur(a,uB)*isi;
      float t=abs(fract(a*uN+.5)-.5)/uN*6.2831853*r,garis=smoothstep(.016,.006,t)*smoothstep(.89,.9,r)*smoothstep(.985,.975,r);
      vec3 c=vec3(.028,.045,.12)+vec3(.02,.03,.06)*(1.-r)+smoothstep(.01,.004,t)*isi*vec3(.03,.045,.09);
      c+=A*vec3(1.12,.6,.18)*(.72+.28*r)+B*vec3(.14,.58,1.04)*(.72+.28*r);c+=garis*vec3(.95,.8,.5)*(1.+uUtuh)+uUtuh*A*B*vec3(.35,.34,.3);
      vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(c,k.rgb,k.a),1.);}`}))
  m.userData.tanpaPeta=true;M.simpanBuang(()=>m.material.dispose());return {m,u}
}
/** Muka cakram: pintunya bergeser dari pusat ke tepi, satu demi satu searah jarum jam. */
function mukaCakram(M,jari,warna){
  const u={...M.U,uPintu:{value:6},uBuka:{value:0}}
  const m=new Mesh(new CircleGeometry(jari,56),new ShaderMaterial({toneMapped:false,uniforms:u,vertexShader:VS,fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia;uniform float uPintu,uBuka;${kabutGLSL}
    void main(){vec2 p=vUv*2.-1.;float r=length(p),a=fract(atan(p.x,p.y)/6.2831853+1.),i=floor(a*uPintu),buka=clamp(uBuka-i,0.,1.);
      float t=abs(fract(a*uPintu+.5)-.5)/uPintu*6.2831853*r,s=fract(a*uPintu)-.5,lubang=step(r,mix(.17,.95,buka))*step(.17,r);
      vec3 c=mix(vec3(.13,.19,.4),vec3(.19,.27,.52),mod(i,2.))*(.75+.35*p.y);c=mix(c,vec3(.75,.56,.26),smoothstep(.07,.05,length(vec2(s*6.2831853/uPintu*r,r-.72))));
      c=mix(c,${warna}*(1.15-.3*r),lubang);c=mix(c,vec3(.72,.52,.24),max(smoothstep(.034,.02,t),smoothstep(.19,.17,r)));
      vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(c,k.rgb,k.a),1.);}`}))
  m.userData.tanpaPeta=true;M.simpanBuang(()=>m.material.dispose());return {m,u}
}

// Layar tegak yang pendek: tiang direnggangkan supaya tombolnya tidak menutupi roda di tengah.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai}){
  const {gerak,adegan}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.25,R=perakit(M)
  alam(M,R,{selesai,
    langit:{zenit:'#101a52',tengah:'#2a4796',ufuk:'#77bfd6',bawah:'#1d2f66',lebarUfuk:.24,awan:.4,bintang:1,cahayaLangit:1.25,pantulTanah:'#3b5fa8',
      matahari:{putar:-120,angkat:10,warna:'#ffb79c',kuat:1.9},kabut:{jauh:.012,rendah:.05,surut:.4,mulai:9,warna:'#4a76b4',cahaya:'#a9d6ea'},
      planet:[{putar:-30,angkat:8,jari:30,jenis:'batu',warna:['#9fb0d4','#e6edf8','#6d7fae'],udara:'#b9d2ff',biji:4},planetEs({putar:62,angkat:12,jari:26})]},
    nebula:{nebula:['#2f8fa6','#4a55c8'],kuat:.8,bintang:1},
    pulau:{x:5.4,z:-1.4,jari:15,biji:23,tinggi:()=>-.4,tepi:.14,bentuk:a=>1+.15*cos(2*a)+.05*sin(5*a),dalam:9},
    gugus:[[-3.7,-4.2,3.4,2],[3.9,-3.8,2.6,5],[-5.8,.6,2.2,7],[-5.2,4.6,1.4,3],[5.6,-10.2,3,9],[9.4,-8.6,2.4,4],[16.6,-6.6,3.2,6],[17.8,1.6,2.1,8],[5.7,3.2,1.2,11]],luas:[-12,-16,24,12],kristal:210,warnaKristal:['#5fa8f2','#8fe0f2','#7f8cf0','#4f86ea'],
    boleh:(x,z)=>hypot(x,z-1.6)>5.4&&hypot(x-11.6,z-.6)>5.6&&hypot(x-5.8,z+6)>4.4,jauh:{E22:[-20,-6,-38,1.7],E24:[8,-4,-54,2.1]}})
  const LANTAI={lapuk:[0,.05,0,.4],kasar:.5}
  for(const [x,z,r] of [[0,1.6,5.2],[11.6,.6,5.4]]){pelataran(R,x,z,r,{bahan:'marmer',warna:'#33477f',opsi:LANTAI,tebal:.5});for(const k of [.45,.86])R.pasang('kuningan',cincin(r*k,.02,{sisi:64,ruas:4}),{x,z,y:.004})}
  for(let i=0;i<6;i++)R.pasang('marmer',tabung(.62,.56,.3,{sisi:18,r:.05}),{x:5+i*.62-1.6,z:3.7+.35*sin(i*1.1),y:-.32+.05*(i%2),warna:'#8fa6da'})
  M.aturAir({jenis:'es',y:-.24,pusat:[5.8,-6],petak:16,bundar:4.2,dangkal:'#a9dcef',dalam:'#3a68a8'});p.batuan(R,{x:5.8,z:-1.9,y:-.4,jumlah:7,sebar:2.6,besar:.5,biji:3,bahan:'batu',warna:'#5a78bc'})

  // Bangku uji: dua tiang cakram dan dinding cahaya bundar ------------------------------------------------------------------
  const lebar=()=>rebah()?2.15:pendek()?2.1:1.32
  let LB=1.32
  const layar=layarBusur(M,JARI);layar.m.position.set(...LAYAR);adegan.add(layar.m)
  R.pasang('kuninganTempa',cincin(JARI+.06,.13,{sisi:64,ruas:10}).rotateX(PI/2),{x:0,y:LAYAR[1],z:LAYAR[2]});R.pasang('batu',tabung(JARI+.2,JARI+.2,.4,{sisi:48,r:.06}).rotateX(PI/2),{y:LAYAR[1],z:LAYAR[2]-.5,warna:'#4a67ae'})
  for(const s of [-1,1])R.pasang('marmer',kotak(.5,3.6,.6,{r:.08}),{x:s*1.5,z:LAYAR[2]-.35,warna:'#8fa6da'});R.pasang('marmer',kotak(4.6,.4,1.5,{r:.08}),{z:LAYAR[2]-.2,warna:'#6f88c8'});R.pasang('kuningan',bintang(.36,.1,{r:.03}),{y:LAYAR[1]+JARI+.42,z:LAYAR[2]})
  R.pasang('kayuGelap',kotak(6,.52,1.1,{r:.05}),{z:2.9,warna:'#3c3a68'});R.pasang('kuningan',kotak(6.1,.06,1.2,{r:.02}),{z:2.9,y:.52})
  const tiang=[-1,1].map((s,i)=>{
    const S=perakit(M,{ao:false}),g=new Group();S.pasang('kuninganTempa',tabung(.34,.12,CY-.06,{sisi:20}));S.pasang('kuninganTempa',kotak(.9,.1,.34,{r:.03}),{y:CY-.1});S.jadi(g,{nama:'tiang cakram',diam:false});adegan.add(g)
    const lampu=buatLampu(M,{di:[0,CY+.84,-.75],bentuk:bola(.2,{sisi:16}),induk:g,warna:i?'#cfeaff':'#ffe2b0',padam:'#39405e',pancar:i?'#4aa8ff':'#ff9a3a',terang:3.4,pendar:1,nyala:.35})
    const muka=mukaCakram(M,.8,i?'vec3(.32,.86,1.35)':'vec3(1.4,.82,.3)');muka.m.position.set(0,CY+.84,.1);g.add(muka.m)
    return {g,lampu,muka,s}
  })
  const aturLebar=n=>{LB=n;for(const t of tiang)t.g.position.set(t.s*n,0,1.35)}
  aturLebar(LB)
  let sinarKini=[[0,0],[0,0],[0,0]]
  /** a: [busur utama, busur pembanding, pintu terbuka]. */
  const gambarSinar=n=>{sinarKini=n;layar.u.uA.value.set(...n[0]);layar.u.uB.value.set(...n[1]);tiang.forEach((t,i)=>{t.muka.u.uBuka.value=n[2][i]})}

  // Bangku lensa: dua dudukan lensa, cermin di tengah, dan layar miring di belakangnya -------------------------------------------
  const layarLensa=layarBusur(M,1.3);layarLensa.m.position.set(...L(0,2.35,-2.35));layarLensa.m.rotation.set(-.5,ryL,0,'YXZ');layarLensa.u.uN.value=1;adegan.add(layarLensa.m)
  R.di({x:11.6,z:-.6,ry:ryL},r=>{
    r.pasang('kayuGelap',kotak(5.2,LY-.12,2.5,{r:.06}),{z:.2,warna:'#3c3a68'});r.pasang('marmer',kotak(5.4,.1,2.7,{r:.03}),{z:.2,y:LY-.12,warna:'#7f94cc'})
    for(const s of [-1,1]){r.pasang('kuninganTempa',cincin(LR+.09,.07,{sisi:52,ruas:8}),{x:s*LX,z:.2,y:LY+.03});r.pasang('marmer',tabung(LR+.03,LR+.03,.03,{sisi:48,r:0}),{x:s*LX,z:.2,y:LY-.01,warna:'#141d4a',bahan:{lapuk:[0,0,0,0]}});r.pasang('kuningan',tabung(.06,.05,.14,{sisi:12}),{x:s*LX,z:.2,y:LY})}
    r.pasang('kuninganTempa',tabung(.12,.09,3.5,{sisi:12}),{x:-2.5,z:-1.1});r.pasang('kuninganTempa',tabung(.12,.09,3.5,{sisi:12}),{x:2.5,z:-1.1});r.pasang('kuningan',kotak(5.1,.12,.12,{r:.03}),{y:3.5,z:-1.1})
    r.di({y:2.35,z:-2.35,rx:-.5},q=>{q.pasang('kuninganTempa',cincin(1.36,.09,{sisi:52,ruas:8}).rotateX(PI/2));q.pasang('batu',tabung(1.42,1.42,.24,{sisi:44}).rotateX(PI/2),{z:-.3,warna:'#4a67ae'})});r.pasang('marmer',kotak(.6,1.8,.5,{r:.06}),{z:-2.7,warna:'#8fa6da'})
    r.pasang('kayuGelap',kotak(4.5,.36,1.3,{r:.05}),{z:3.0,warna:'#3c3a68'});r.pasang('kuningan',kotak(4.6,.05,1.4,{r:.02}),{z:3.0,y:.34})
  })
  const cermin=buatLampu(M,{di:L(0,3.35,-1.05),bentuk:tabung(.3,.3,.06,{sisi:28}).rotateX(1.1).rotateY(ryL),warna:'#ffffff',padam:'#5a6da0',pancar:'#cfe6ff',terang:3,pendar:1.1,nyala:1})
  const GEO=mergeGeometries([new PlaneGeometry(1,1),new PlaneGeometry(1,1).rotateY(PI/2)]),berkas=[-1,1].map(s=>{
    const a=new Vector3(...L(0,3.3,-1)),b=new Vector3(...L(s*LX,LY,.2)),m=new Mesh(GEO,M.pendar({warna:'#dff1ff',kuat:.5,pola:'sinar'}))
    m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new Vector3(0,1,0),b.clone().sub(a).normalize());m.scale.set(1.5,a.distanceTo(b),1.5);m.userData.tanpaPeta=true;m.renderOrder=6;m.layers.set(1);adegan.add(m);return m
  })
  const pilihBerkas=n=>berkas.forEach((m,i)=>{m.visible=i===n})
  pilihBerkas(0)
  // Tujuh warna di lantai, muncul satu kali saat kedua lensa sudah utuh.
  const uPelangi={...M.U,uKuat:{value:0}},pelangi=new Mesh(new RingGeometry(1.9,5.5,72,1,-PI*.86,PI*.72),new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,toneMapped:false,uniforms:uPelangi,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 p;uniform float uKuat;uniform float uWaktu;
      vec3 w(float i){return i<.5?vec3(1.,.16,.14):i<1.5?vec3(1.,.45,.1):i<2.5?vec3(1.,.85,.18):i<3.5?vec3(.2,.9,.32):i<4.5?vec3(.16,.62,1.):i<5.5?vec3(.26,.3,1.):vec3(.66,.28,1.);}
      void main(){float r=length(p),t=(r-1.9)/3.6*7.,i=floor(t),f=fract(t),a=atan(p.y,p.x),tepi=smoothstep(-2.70,-2.42,a)*smoothstep(-.44,-.72,a);
        vec3 c=mix(w(i),w(min(6.,i+1.)),smoothstep(.86,1.,f))*(.72+.12*sin(uWaktu*.8+r*3.+a*2.));gl_FragColor=vec4(c*tepi*uKuat*smoothstep(0.,.3,t)*smoothstep(7.,6.7,t),1.);}`}))
  pelangi.rotation.set(-PI/2,0,ryL);pelangi.position.set(...L(0,.03,.6));pelangi.renderOrder=3;pelangi.userData.tanpaPeta=true;pelangi.visible=false;adegan.add(pelangi);M.simpanBuang(()=>pelangi.material.dispose())
  const aturPelangi=(n,detik)=>{pelangi.visible=n>0||detik>0;if(!detik){gerak.hentikan(pelangi);uPelangi.uKuat.value=n;return Promise.resolve(true)}const a=uPelangi.uKuat.value;return gerak.dari(detik,k=>{uPelangi.uKuat.value=campur(a,n,k)},{ease:'halus',atas:pelangi})}

  const lampuTaman=[[-4.2,3.4,2.4],[4.4,4.6,2.2],[16.5,-1.4,2.4]].map(([x,z,t])=>buatLampu(M,{di:p.tiangLentera(R,{x,z,tinggi:t,nyala:null,ry:x>10?2.4:.4}),s:.8,pendar:.9,nyala:.9}))
  buatSuluh(M,{di:[0,3.2,4.6],warna:'#9fd0ff',kuat:16,jarak:10,nyala:1});const suluhLensa=buatSuluh(M,{di:L(0,3.4,1.8),warna:'#cfe4ff',kuat:15,jarak:9,nyala:1})
  for(const [x,z] of [[-1.9,-4.6],[1.9,-4.8]])R.pasang('kuningan',tali([[x,0,z],[x*1.2,2.4,z],[x*.5,4.4,z+.6]],{r:.06,sisi:7,ruas:14}))
  R.jadi(adegan,{nama:'kebun kristal'});serbukBintang(M,{jumlah:150,luas:[-5,.2,-6,16,4.4,5],warna:['#bfe8ff','#d9d2ff','#ffffff'],besar:.7,kuat:.8})
  function susun(v){
    const b=baca('uji',v);tiang.forEach((t,i)=>{t.muka.u.uPintu.value=b.sinar[i].pintu;t.lampu.atur(.35,{detik:0})});layar.u.uN.value=b.putaran;layar.u.uUtuh.value=0;gambarSinar([[0,0],[0,0],[0,0]])
    const q=baca('utuh',v);layarLensa.u.uN.value=q.potong;layarLensa.u.uA.value.set(0,pecah(q.lewat));layarLensa.u.uB.value.set(0,pecah(q.lewat));layarLensa.u.uUtuh.value=0;pilihBerkas(0);aturPelangi(0,0)
  }
  susun(0)
  const juring=w=>(i,r,id)=>{
    if(!id)return [i?.6:-.6,.03,0]
    const k=r.isi(w),mulai=k.slice(0,k.indexOf(id)).reduce((s,x)=>s+r.benda(x).nilai,0),a=r.benda(id).nilai/120*TAU,t=(mulai/120)*TAU+a/2,c=berat(a);return [c*sin(t),.03,-c*cos(t),-t/rad]
  }

  return {
    rona:'dingin',pasca:{pajanan:1.12,mekar:.24,vinyet:.34},suasana:'nebula',lantai:'kaca',tanah:()=>9,teduh:{pusat:new Vector3(5.8,1.4,-.4),jari:17},
    titik:{
      bangku:{di:[-.7,0,5.1],hadap:6,nama:'bangku cahaya',lipatJauh:true,tera:[.7,0,5.2,-10],lipat:[-3.5,.6,-.6,14],kamera:{putar:6,angkat:12,dekat:6.4,titik:[[0,6.4,-2.7]],rebah:{putar:14,angkat:10}}},
      lensa:{di:L(-.7,0,4.8),hadap:34,nama:'bangku lensa',lipatJauh:true,tera:[...L(.7,0,4.9),20],lipat:[...L(3.6,.6,-.4),20],kamera:{putar:30,angkat:13,dekat:6.6,titik:[L(0,3.4,-2.4)],rebah:{putar:36,angkat:11}},
        tanda:{titik:[L(-1.6,1.4,-5),L(1.6,4.6,-5)],putar:30,angkat:5,rebah:{titik:[L(-7,-1.5,-5),L(3,3.6,-5)],putar:55,angkat:5}}}
    },
    jalan:[['bangku','lensa',[[2.6,0,4.6],[5,0,3.9],[7.6,0,3.7]]]],tata({varian}){susun(varian)},
    peran:{
      'E23/uji':{get kila(){return rebah()?[-3.9,0,.6,30]:[2.45,0,-.7,-14]},get tera(){return rebah()?[3.9,0,.4,-30]:false},lipat:false},
      'E23/utuh':{get kila(){return rebah()?[...L(-3.5,0,.6),50]:[...L(2.1,0,-2.1),24]},get tera(){return rebah()?[...L(3.5,0,.4),10]:false},lipat:false}
    },
    babak:{
      'E23/uji':()=>{
        aturLebar(lebar())
        return {
          kamera:{putar:4,angkat:14,titik:[[-LB-1.1,.2,2.9],[LB+1.1,.2,2.9],[0,LAYAR[1]+JARI+.3,LAYAR[2]],...pendek()?[[0,0,6.1]]:[]],rebah:{putar:6,angkat:12}},
          wadah:{utama:{di:[-LB,CY,1.35],alas:false,soket:false},pembanding:{di:[LB,CY,1.35],alas:false,soket:false}},
          alat:{pintu_utama:{di:[-LB,.58,2.95],panjang:1,skala:.64},pintu_pembanding:{di:[LB,.58,2.95],panjang:1,skala:.64},meja:{di:[0,0,5.5]}},
          pasang(){return {tampil(r,{awal,baca:b}){
            const a=sinarKini,[s,q]=b.sinar,tuju=[[pecah(s.mulai),pecah(s.lebar)],[pecah(q.mulai),pecah(q.lebar)],[s.buka,q.buka]];tiang.forEach((t,i)=>{t.muka.u.uPintu.value=b.sinar[i].pintu;t.lampu.atur(b.sinar[i].buka?1:.35,{detik:awal?0:.3})});gerak.dari(awal?0.01:.4,k=>{layar.u.uUtuh.value=b.masuk?k:0},{atas:tiang[0].g})
            // Busur pembanding berputar lewat jalan terdekat.
            let d=tuju[1][0]-a[1][0];d-=Math.round(d);const mulai=a[1][0]+d
            if(awal){gambarSinar(tuju);return 0}
            gerak.dari(.55,k=>gambarSinar([[tuju[0][0],campur(a[0][1],tuju[0][1],k)],[campur(a[1][0],mulai,k),campur(a[1][1],tuju[1][1],k)],a[2].map((x,i)=>campur(x,tuju[2][i],k))]),{ease:'halus',atas:layar.m});return .55
          },async beres(){M.bunyi?.('nyala',{bahan:'kaca',kuat:.8});M.percik(new Vector3(0,LAYAR[1],LAYAR[2]+.5),{jumlah:34,sebar:2.6,naik:1.6,warna:['#ffe2b0','#cfeaff','#ffffff']});await gerak.jeda(.5)}}}
        }
      },
      'E23/utuh':{
        kamera:{putar:30,angkat:50,titik:[L(-2.35,LY,.2),L(2.35,LY,.2),L(0,3.4,-2.4)],rebah:{putar:32,angkat:46}},
        wadah:{kiri:{di:L(-LX,LY,.2),ry:LT,slot:juring('kiri'),soket:false},kanan:{di:L(LX,LY,.2),ry:LT,slot:juring('kanan'),soket:false},nampan:{di:L(0,.4,3),ry:LT,slot(i,r,id){const a=id?r.benda(id).nilai/120*TAU:TAU,z=titikBerat(a)-berat(a);return i<2?[i?1.12:-1.12,0,z-.12]:[((i-2)%6-2.5)*.74,0,z+.62]},soket:false}},
        alat:{cermin:{di:L(0,.39,2.95),ry:LT,skala:.95}},
        pasang(P){
          // Tulisan potongan tetap tegak ke arah kamera walau juringnya berputar.
          P.tiap(()=>{for(const id of Object.keys(P.s.b)){const g=P.benda(id),q=g?.quaternion;if(!q)continue;const a=2*Math.atan2(q.y,q.w)-ryL;g.traverse(o=>{if(o.ganti)o.rotation.z=-a})}})
          return {tampil(r,{awal,baca:b}){
            const n=pecah(b.lewat),a=layarLensa.u.uA.value.y,utuh=b.lensa.every(x=>x.utuh);pilihBerkas(b.menyala==='kiri'?0:1);layarLensa.u.uUtuh.value=n>=1?1:0
            const f=k=>{const x=campur(a,n,k);layarLensa.u.uA.value.y=x;layarLensa.u.uB.value.y=x}
            if(awal||abs(a-n)<.001){f(1);return 0}
            gerak.dari(.6,f,{ease:'halus',atas:layarLensa.m});if(utuh)cermin.denyut(1);return .6
          },async beres(){M.bunyi?.('nyala',{bahan:'kaca',kuat:.9});await gerak.jeda(.3)}}
        }
      }
    },
    tuntas(k,{langsung,varian}){
      if(k==='E23/uji'){const s=baca('uji',varian||0);const n=1/s.sedikit;layar.u.uUtuh.value=1;gambarSinar([[0,n],[0,n],[1,1]])}
      if(k==='E23/utuh'){layarLensa.u.uA.value.y=layarLensa.u.uB.value.y=1;layarLensa.u.uUtuh.value=1;berkas.forEach(m=>{m.visible=true});if(langsung)aturPelangi(1,0)}
    },
    adegan:{
      'E23/buka:1':async()=>{for(const [i,t] of tiang.entries())t.lampu.atur(1,{detik:.5,tunda:i*.4});await gerak.jeda(1)},
      'E23/utuh:beres':async()=>{
        M.kam.bingkai([L(-3.2,0,4.6),L(3.2,0,4.6),L(0,3.2,-2)],{putar:28,angkat:26,longgar:1.05,rebah:{putar:34,angkat:22}})
        berkas.forEach(m=>{m.visible=true});suluhLensa.atur?.(.35,{detik:.8});M.bunyi?.('berhasil',{kuat:.7});await aturPelangi(1,1.5);M.percik(new Vector3(...L(0,.4,3.4)),{jumlah:40,sebar:3.4,naik:2.4,warna:['#ff8a7a','#ffd27a','#8fe6a8','#8fd4ff','#c9a8ff']});await gerak.jeda(.8)
      }
    },
    sentuhan:[...lampuTaman.map(l=>({di:l.titik,jari:.5,saat(){l.atur(l.nyala>.5?0:.9);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),{di:[-3.7,1.4,-4.2],jari:1,bunyi:['ketuk',{bahan:'kaca',nada:3}],saat(){M.percik(new Vector3(-3.7,2.4,-4),{jumlah:12,sebar:1,naik:1})}},{di:[3.9,1.2,-3.8],jari:.9,bunyi:['ketuk',{bahan:'kaca',nada:8}],saat(){M.percik(new Vector3(3.9,2,-3.6),{jumlah:12,sebar:1,naik:1})}}]
  }
}
