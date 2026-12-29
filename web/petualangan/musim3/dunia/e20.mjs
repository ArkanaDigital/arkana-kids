// E20 · Jejak pecahan kaca. Gudang kaca di sore keemasan. Kaca baru datang lewat jembatan di atas kolam pendingin,
// berjajar di rak menurut nilainya, lalu mengisi soket meja pemoles satu demi satu. Di halaman sebelah berdiri tabung
// stok setinggi isi rak. Pintu gudang ditahan sepotong kaca, dan di situlah selisih catatannya bersembunyi.
import {Group,Mesh,PlaneGeometry,ShaderMaterial,Vector3} from '../../mesin/tiga.mjs'
import {TAU,bintang,bola,bubut,campur,cincin,kotak,lengkungan,pahat,papan,perakit,tabung,tali,titikBintang} from '../../mesin/bentuk.mjs'
import {kabutGLSL} from '../../mesin/bahan.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {pengacak} from '../../logika.mjs'
import naskah from '../e20.mjs'
import {PLAT,alam,berkasMatahari,dari,papanAngka,planetEs,tumpukanKaca} from '../dunia.mjs'

const {PI,sin,cos,abs,min,max,floor,round,sqrt}=Math,rad=PI/180
const MATAHARI={putar:-74,angkat:19},CAIR='#8ff0ff'
const RZ=4.5,TINGKAT={kubus:[.86,.04],batang:[.2,1.0],sel:[.12,2.02]},LEDGE=.86,MZ=-2.95
// Ganjal pintu terjepit di antara pasak Z0 dan tepi pintu.
const PX=4.2,JALUR=PX+.27,Z0=-.55,TUTUP=-2.02,panjangGanjal={batang:.88,kubus:.68}
const CR=56,C=dari(9,1,CR),ryC=CR*rad,SK=3.3/700,DASAR=.86,TZ=-1.2,TR=[2.7,-8]
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))

/** Letak kaca ke-n dari `banyak` yang sejenis di rak. Lewat dari sepuluh, barisnya bertambah ke depan. */
function diRak(rupa,n,banyak){
  const [y,z]=TINGKAT[rupa],muat=rupa==='kubus'?5:10,b=floor(n/muat),k=n%muat,lapis=rupa==='sel'?3:rupa==='batang'?2:1
  const jarak=banyak>muat?4/(muat-1):min(rupa==='kubus'?.84:.68,4/max(1,banyak-1)),tinggi={kubus:.67,batang:.87,sel:.135}[rupa]
  return [-1.72+k*jarak+(b%lapis?.5*jarak*(b%2):0),y+floor(b/lapis)*tinggi,z+(banyak>muat&&lapis>1?(b%lapis-(lapis-1)/2)*(rupa==='sel'?.4:.42):0)]
}
function diMeja(rupa,n){
  if(rupa==='kubus')return [-2.16+(n%3)*.6,LEDGE+floor(n/3)*.55,MZ+.06]
  const b=floor(n/5),k=n%5
  return rupa==='batang'?[-.34+k*.3+(b%2)*.12,LEDGE+floor(b/2)*.7,MZ-.2+(b%2)*.38]:[1.2+k*.33+(b%2)*.1,LEDGE+floor(b/2)*.115,MZ-.16+(b%2)*.34]
}
// Mesin masih menanyakan tempat benda yang baru saja dibuka, padahal bendanya sudah tidak ada. Jadi tempat terakhirnya diingat.
const ingat={},letakAda=(r,id,cari)=>r.benda(id)?ingat[id]=cari():ingat[id]||[0,.6,0]
const jenisDi=(r,w,id)=>{const k=r.benda(id).rupa,s=r.isi(w).filter(x=>r.benda(x).rupa===k);return [k,s.indexOf(id),s.length]}

/** Papan soket: tiga petak berisi seratus, tiap petak sepuluh lajur, tiap lajur sepuluh. Yang berlebih tidak bersoket. */
function papanSoket(M,l,t){
  const u={...M.U,uBanyak:{value:196},uIsi:{value:0}}
  const m=new Mesh(new PlaneGeometry(l,t),new ShaderMaterial({toneMapped:false,uniforms:u,
    vertexShader:'varying vec2 vUv;varying vec3 vDunia;void main(){vUv=uv;vec4 d=modelMatrix*vec4(position,1.);vDunia=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}',
    fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia;uniform float uBanyak,uIsi;${kabutGLSL}
      float acak(float n){return fract(sin(n*12.9898)*43758.5453);}
      void main(){
        vec2 p=vUv*vec2(32.,11.)-.5;float petak=clamp(floor(p.x/10.5),0.,2.),x=p.x-petak*10.5,px=max(fwidth(p.x),fwidth(p.y));
        float sah=step(0.,x)*step(x,9.9999)*step(0.,p.y)*step(p.y,9.9999),n=petak*100.+floor(x)*10.+floor(p.y),h=acak(n+1.);
        float ada=step(n+.5,uBanyak)*sah,isi=clamp(uIsi-n,0.,1.)*sah,lebih=isi*(1.-ada);
        vec2 q=fract(vec2(x,p.y))-.5;q+=lebih*.13*vec2(sin(uWaktu*5.+h*30.),cos(uWaktu*4.+h*40.));
        float d=length(q)*2.,halus=max(px*1.6,.06),cincin=smoothstep(halus,0.,abs(d-.76)-.1)*ada;
        vec3 c=mix(vec3(.04,.055,.13),vec3(.06,.08,.17),step(.5,fract(floor(x)*.5)));
        c=mix(c,vec3(.015,.02,.045),smoothstep(.68+halus,.68-halus,d)*ada);c=mix(c,vec3(.55,.37,.14)*(.75+.5*q.y),cincin);
        c=mix(c,vec3(.42,1.25,1.5)*(.9+.35*h)*(1.25-.55*d),smoothstep(.8+halus,.8-halus,d)*isi*ada);
        c=mix(c,vec3(1.35,.5,.12)*(.8+.4*h),smoothstep(halus,-halus,max(abs(q.x),abs(q.y))-.24)*lebih);
        // Dari jauh satu soket lebih kecil dari dua piksel, jadi pakai rata-ratanya.
        vec3 rata=mix(mix(vec3(.04,.055,.13),vec3(.15,.11,.08),ada),mix(vec3(.7,.3,.12),vec3(.36,.95,1.15),ada),isi);
        c=mix(c,rata,smoothstep(.3,.75,px)*sah);vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(c,k.rgb,k.a),1.);
      }`}))
  m.userData.tanpaPeta=true;M.simpanBuang(()=>m.material.dispose())
  return {m,u}
}

// Layar tegak yang pendek: isi babak didekatkan atau direnggangkan supaya tiap benda dan tombolnya tetap bisa disentuh.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai}){
  const {gerak,adegan}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.25,R=perakit(M),rng=pengacak(20)
  alam(M,R,{selesai,
    langit:{zenit:'#27337f',tengah:'#8a63a8',ufuk:'#ffb266',bawah:'#6d4a86',lebarUfuk:.34,awan:.75,bintang:.5,cahayaLangit:1.15,pantulTanah:'#9a7078',
      matahari:{...MATAHARI,warna:'#ffc27c',kuat:4.6},kabut:{jauh:.008,rendah:.01,mulai:15,warna:'#a583b0',cahaya:'#ffc88c'},planet:[planetEs({putar:20,angkat:15,jari:48})]},
    nebula:{nebula:['#e0764a','#4d56c8'],kuat:.62,bintang:.55},
    pulau:{x:2.4,z:-1.6,jari:14.6,biji:5,tinggi:()=>-.74,tepi:.1,bentuk:a=>1+.14*cos(2*a)+.05*sin(3*a),dalam:9.5},
    gugus:[[-7.9,4.6,1.7,2],[-8.6,-2.8,2.4,5],[-6.6,-8.4,1.9,7],[13.4,2.6,2,3],[13.2,-6.2,2.5,9],[10.6,-9.8,1.9,6]],luas:[-14,-18,18,14],
    boleh:(x,z)=>!(x>-7&&x<12.8&&z>-7.6&&z<7.7)&&!(x>-2.2&&x<9.8&&z>-11.8&&z<-5),
    sabuk:{jumlah:36,pusat:[2,-2],dalam:22,luar:56,warna:['#4a5fa0','#6a5a98','#5570ae'],boleh:(x,z,y)=>!((x>12||z>12)&&y>-7)},
    jauh:{E21:[-13,-5.5,-42,2.3],E19:[-34,-6,-6,1.8,60],E24:[9,-4,-50,2]}})
  M.aturAir({jenis:'air',y:-.16,luas:1,pusat:[-1.3,4.5],petak:12,dangkal:'#4fb3bd',dalam:'#16406c',buih:'#e6fbff',ombak:.2,jernih:.8,arus:[.12,.05]})
  M.air.muka.scale.set(8.5,2.7,1);M.air.muka.position.set(-1.3,-.16,4.5)

  // Lantai papan, halaman ubin, dan kolam pendingin ---------------------------------------------------------------
  const BATU={lapuk:[0,.2,0,.7],debu:'#c9a98c'}
  const papanan=(x0,x1,z0,z1)=>{
    R.pasang('batu',kotak(x1-x0,.76,z1-z0,{r:.03}),{x:(x0+x1)/2,z:(z0+z1)/2,y:-.83,warna:'#4a63a6',bahan:BATU})
    const n=round((z1-z0)/.5),d=(z1-z0)/n
    for(let i=0;i<n;i++)for(let x=x0;x<x1-.02;){let l=rng.antara(1.7,3.4);if(x1-x-l<.9)l=x1-x;R.pasang('kayu',papan(l-.02,d-.02,.07,{biji:round(rng()*90)}),{x:x+l/2,z:z0+(i+.5)*d,y:-.07,warna:rng.pilih(['#a87149','#9d6942','#b27b50','#94623d']),bahan:{lapuk:[0,.3,0,.9],debu:'#e8c99a'}});x+=l}
  }
  papanan(-6.6,PX,-5.1,3.2);papanan(-6.6,PX,5.8,7.4);papanan(2.9,PX,3.2,5.8);papanan(-6.6,-5.5,3.2,5.8);papanan(-1.8,9.4,-11.4,-7.4);papanan(-1.8,PX,-7.4,-5.1)
  for(const [x,z,l,d] of [[-1.3,3.26,8.5,.2],[-1.3,5.74,8.5,.2],[-5.46,4.5,.2,2.6],[2.86,4.5,.2,2.6]])R.pasang('marmer',kotak(l,.16,d,{r:.03}),{x,z,y:-.08,warna:'#cfd8ee'})
  R.pasang('batu',kotak(8.2,.76,14.2,{r:.03}),{x:8.32,z:-.3,y:-.83,warna:'#4a63a6',bahan:BATU});R.pasang('ubin',kotak(8.2,.06,14.2,{r:0}),{x:8.32,z:-.3,y:-.06,bahan:{a:[.36,.42,.66],b:[.14,.19,.42],skala:.34,lapuk:[0,.22,0,.3],debu:'#e8c99a'}})

  // Dinding bata, rusuk kuningan, dan jendela kipas berwarna sebagai tengara gudang ----------------------------------
  const BATA={lapuk:[0,.14,0,.6],debu:'#e8c39a',skala:.34},SY=2.2,CXR=-.3,LX=4.5,LY=3.3,busur=a=>[CXR+LX*cos(a),SY+LY*sin(a)]
  R.pasang('bata',kotak(9.1,1.5,.34,{r:.02}),{x:CXR,z:-5.05,warna:'#7f93d2',bahan:BATA});R.pasang('marmer',kotak(9.3,.12,.5,{r:.03}),{x:CXR,z:-5.05,y:1.5,warna:'#d3dcf2'})
  for(const [z0,z1] of [[-5.05,TUTUP-.12],[1.16,3.3]]){
    R.pasang('bata',kotak(.32,1,z1-z0,{r:.02}),{x:PX,z:(z0+z1)/2,warna:'#7f93d2',bahan:BATA});R.pasang('marmer',kotak(.46,.1,z1-z0+.06,{r:.03}),{x:PX,z:(z0+z1)/2,y:1,warna:'#d3dcf2'})
    const n=round((z1-z0)/.95);for(let i=0;i<=n;i++)R.pasang('kuningan',kotak(.07,SY-1,.07,{r:.015}),{x:PX,z:campur(z0+.05,z1-.05,i/n),y:1.08})
  }
  for(const z of [TUTUP-.13,1.18])R.pasang('marmer',kotak(.42,2.72,.28,{r:.04}),{x:PX,z,warna:'#d3dcf2'})
  R.pasang('marmer',kotak(.4,.3,3.4,{r:.04}),{x:PX,z:-.42,y:2.72,warna:'#d3dcf2'});R.pasang('kuninganTempa',kotak(.2,.16,8.5,{r:.03}),{x:PX,z:-.85,y:SY-.06});R.pasang('kuninganTempa',kotak(.2,.16,5,{r:.03}),{x:CXR-LX,z:-2.6,y:SY-.06})
  for(const z of [-5.05,-2.65,-.3]){
    R.pasang('marmer',tabung(.2,.16,SY,{sisi:14}),{x:CXR-LX,z,warna:'#d3dcf2'});R.pasang('kuninganTempa',tabung(.26,.2,.18,{sisi:14}),{x:CXR-LX,z,y:SY-.24})
    R.pasang('kuningan',tali(Array.from({length:17},(_,i)=>[...busur(PI*i/16),z]),{r:z<-5?.09:.075,sisi:7,ruas:40}))
  }
  for(const a of [30,60,90,120,150]){const [x,y]=busur(a*rad);R.pasang('kuningan',tabung(.034,.034,4.8,{sisi:6,r:0}),{x,y,z:-5.05,rx:PI/2})}
  const kipas=(a0,a1,r0,r1)=>{const t=[];for(let i=0;i<=5;i++){const a=campur(a0,a1,i/5);t.push([LX*r1*cos(a),LY*r1*sin(a)])}for(let i=5;i>=0;i--){const a=campur(a0,a1,i/5);t.push([LX*r0*cos(a),LY*r0*sin(a)])}return pahat(t,.03,{r:0})}
  const WARNA=['#7fd8ee','#4f8fe6','#ffc57a','#8fe6dc','#6f7fe8','#ffad86']
  for(let i=0;i<10;i++){
    const a0=PI*i/10+.012,a1=PI*(i+1)/10-.012,am=(a0+a1)/2
    for(const [r0,r1,k] of [[.34,.64,0],[.66,.985,3]])R.pasang('kaca',kipas(a0,a1,r0,r1),{x:CXR,y:SY,z:-5.05,warna:WARNA[(i+k)%6],bahan:{kaca:[.5,.9],tembus:'#ffffff',pancar:'#ffd9a8',terang:.12,tanpaBayang:true}})
    R.pasang('kuningan',tali([[LX*.33*cos(PI*i/10),LY*.33*sin(PI*i/10),0],[LX*cos(PI*i/10),LY*sin(PI*i/10),0]],{r:.03,sisi:5,ruas:2}),{x:CXR,y:SY,z:-5.05})
    R.pasang('kuningan',pahat(titikBintang(.3),.05,{lubang:[titikBintang(.21).reverse()],r:.01}),{x:CXR+LX*.83*cos(am),y:SY+LY*.83*sin(am),z:-4.99})
  }
  for(const k of [.33,.65])R.pasang('kuningan',tali(Array.from({length:15},(_,i)=>[LX*k*cos(PI*i/14),LY*k*sin(PI*i/14),0]),{r:.045,sisi:6,ruas:30}),{x:CXR,y:SY,z:-5.05})
  R.pasang('kuningan',bintang(.62,.09,{r:.02}),{x:CXR,y:SY+.46,z:-5});R.pasang('kuninganTempa',kotak(9,.14,.2,{r:.03}),{x:CXR,y:SY-.06,z:-5.05})

  // Gerbong di atas jembatan -----------------------------------------------------------------------------------------
  p.rel(R,[[-10.5,-.02,RZ],[3.3,-.02,RZ]],{lebar:.66})
  for(const s of [-.42,.42]){R.pasang('kayuTua',kotak(13.4,.16,.12,{r:.03}),{x:-3.7,z:RZ+s,y:-.2});for(const x of [-7.6,-4.4,-2.6,-.8,1,2.4])R.pasang('kayuTua',tabung(.09,.08,.8,{sisi:8}),{x,z:RZ+s,y:-.9})}
  const gerbong=new Group(),bak=new Group(),G=perakit(M,{ao:false}),B=perakit(M,{ao:false})
  G.pasang('kuninganTempa',kotak(3.2,.12,.56,{r:.03}),{y:.26});for(const x of [-1.2,0,1.2])for(const z of [-.3,.3])G.pasang('tembaga',tabung(.075,.06,.2,{sisi:10}),{x,z,y:.34})
  for(const x of [-1.15,1.15])for(const z of [-.38,.3])G.pasang('besi',tabung(.21,.21,.08,{sisi:20,r:.02}).rotateX(PI/2),{x,y:.21,z})
  G.jadi(gerbong,{nama:'rangka gerbong',diam:false})
  B.pasang('kayu',kotak(3.36,.09,1,{r:.025}),{y:-.09,warna:'#8f5836'});for(const z of [-.5,.5])B.pasang('kuningan',kotak(3.36,.05,.05,{r:.015}),{z,y:.03})
  B.jadi(bak,{nama:'bak',diam:false});gerbong.add(bak);gerbong.position.set(0,0,RZ);adegan.add(gerbong)
  const TINGGIBAK=.56,turunBak=n=>-.11*n
  let bebanBak=1
  function aturBak(n,langsung){const a=bebanBak,f=k=>{bak.position.y=TINGGIBAK+turunBak(campur(a,n,k))};bebanBak=n;if(langsung){gerak.hentikan(bak);f(1)}else gerak.dari(.7,f,{ease:'lenting',atas:bak})}
  const geserGerbong=(x,detik,ease='halus')=>{const a=gerbong.position.x;if(!detik){gerak.hentikan(gerbong);gerbong.position.x=x;return Promise.resolve(true)}return gerak.dari(detik,k=>{gerbong.position.x=campur(a,x,k)},{ease,atas:gerbong})}

  // Rak bertingkat: kubus, batang, keping, tiap tingkat dengan papan jumlahnya ------------------------------------------
  for(const [n,l] of [['sel',.12],['batang',.2],['kubus',.86]]){
    const z=TINGKAT[n][1]
    R.pasang('kayuGelap',kotak(4.96,l-.04,1,{r:.02}),{z,warna:'#6d4434'});R.pasang('kayu',kotak(5.02,.05,1.02,{r:.015}),{z,y:l-.05,warna:'#a86a42'});R.pasang('kuningan',kotak(5.02,.055,.04,{r:.012}),{z:z+.51,y:l-.055})
    R.di({x:-2.23,y:l,z:z+.16,rx:-.2},r=>{r.pasang('marmer',kotak(.44,.36,.05,{r:.018}),PLAT);r.pasang('kuningan',kotak(.5,.42,.035,{r:.018}),{y:-.02,z:-.025})})
    for(const s of [-1,1])R.pasang('kayu',kotak(.09,l+{sel:.2,batang:.62,kubus:.5}[n],1.02,{r:.03,serat:'y'}),{x:s*2.54,z,warna:'#8f5836'})
  }
  const jumlahRak=Object.fromEntries(Object.entries(TINGKAT).map(([n,[y,z]])=>{const h=M.angka.tulisan('0',{tinggi:.3,warna:'#23303f',maks:.38});h.position.set(-2.23,y+.17,z+.16);h.rotation.x=-.2;h.translateZ(.03);adegan.add(h);return [n,h]}))

  // Meja pemoles bersoket, roda poles yang turun saat semua soket terisi, dan tungku ----------------------------------------
  R.pasang('kayuGelap',kotak(5,LEDGE-.1,.9,{r:.03}),{z:MZ,warna:'#6d4434'});R.pasang('kayu',kotak(5.24,.1,1.06,{r:.03}),{z:MZ,y:LEDGE-.1,warna:'#a86a42'})
  const papanJumlah=papanAngka(M,'196 soket',{di:[0,.5,MZ+.5],l:1.9,tinggi:.32})
  R.di({y:.95,z:-3.5,rx:-PI/4},r=>{r.pasang('kayuGelap',kotak(5.24,1.94,.12,{r:.03}),{y:-.04,z:-.02,warna:'#4a3040'});for(const y of [.03,1.82])r.pasang('kuningan',kotak(5.1,.06,.06,{r:.015}),{y,z:.06})})
  const soket=papanSoket(M,4.86,1.67);soket.m.position.set(0,.95+.93*cos(PI/4)+.075*sin(PI/4),-3.5-.93*sin(PI/4)+.075*cos(PI/4));soket.m.rotation.x=-PI/4;adegan.add(soket.m)
  for(const x of [-2.78,2.78]){R.pasang('kuninganTempa',kotak(.16,3.9,.16,{r:.03}),{x,z:-3.76});R.pasang('kuninganTempa',kotak(.14,1.9,.14,{r:.03}),{x:x*.82,z:-4.6})}
  R.pasang('kuningan',kotak(5.5,.12,.12,{r:.03}),{y:3.74,z:-3.76})
  const poles=new Group(),putarPoles=new Group(),Q=perakit(M,{ao:false})
  for(const x of [-1.6,0,1.6]){Q.pasang('kain',tabung(.5,.5,.42,{sisi:26,r:.1}).rotateZ(PI/2),{x:x+.21,warna:'#f2ddb6'});for(let i=0;i<8;i++)Q.pasang('kain',kotak(.44,.03,.05,{r:0}),{x,y:.488*sin(TAU*i/8)-.015,z:.488*cos(TAU*i/8),rx:-TAU*i/8,warna:'#c98f5c'})}
  Q.pasang('besi',tabung(.06,.06,5.5,{sisi:10,r:0}).rotateZ(PI/2),{x:2.75});Q.jadi(putarPoles,{nama:'roda poles',diam:false});poles.add(putarPoles);adegan.add(poles)
  let giling=0
  const aturPoles=(n,langsung)=>{const a=giling,f=k=>{giling=campur(a,n,k);poles.position.set(0,campur(3.24,2.06,min(1,giling*1.6)),-3.76)};if(langsung){gerak.hentikan(poles);f(1);return Promise.resolve(true)}return gerak.dari(1.2,f,{ease:'halus',atas:poles})}
  M.ambien((t,dt)=>{if(giling>.01)putarPoles.rotation.x+=dt*7*giling})
  const K=dari(-3.95,-3.35,48)
  R.di({x:-3.95,z:-3.35,ry:48*rad},r=>{
    r.pasang('bata',bubut([[1.02,0],[1.02,.9],[1.1,.94],[1.1,1.04],[1,1.08],[.92,1.5],[.66,1.95],[.36,2.2],[0,2.24]],{sisi:22}),{warna:'#d08e6c',bahan:{lapuk:[0,.1,0,.6],debu:'#6d5560',skala:.5}})
    r.pasang('marmer',lengkungan(.86,.92,.34,{bingkai:.17}),{y:.18,z:.94,warna:'#d3b9a8'});r.pasang('kuninganTempa',cincin(1.09,.045,{sisi:28,ruas:7}),{y:.99});r.pasang('bata',tabung(.34,.25,5,{sisi:12}),{y:2,warna:'#c07f62',bahan:{lapuk:[0,.1,0,.6],debu:'#6d5560',skala:.5}})
  })
  const api=buatLampu(M,{di:K(0,.24,.92),bentuk:lengkungan(.8,.82,.05,{isi:true,r:0}).rotateY(48*rad),warna:'#ffd79a',padam:'#5a2f22',pancar:'#ff7a28',terang:4.2,pendar:1.25,tanah:[...K(0,0,1.9),1.9],nyala:.55})
  const suluh=buatSuluh(M,{di:K(.2,1.1,2.1),warna:'#ff9a4a',kuat:15,jarak:8,nyala:.5}),aturTungku=(n,langsung)=>{api.atur(.5+.5*n,{detik:langsung?0:.8});suluh.atur(.4+.6*n,{detik:langsung?0:.8})}
  /** Nyalakan soket satu demi satu. Kembalikan lamanya. */
  function aturSoket(n,langsung){
    const a=soket.u.uIsi.value,beda=abs(n-a),lama=langsung||!beda?0:min(1.5,.3+beda*.006)
    if(!lama){gerak.hentikan(soket.m);soket.u.uIsi.value=n;return 0}
    gerak.dari(lama,k=>{soket.u.uIsi.value=campur(a,n,k)},{ease:'sinus',atas:soket.m,tunda:.12})
    const ketuk=min(7,2+floor(beda/12));for(let i=0;i<ketuk;i++)M.bunyi?.('ketuk',{bahan:'kaca',kuat:.45,nada:n>a?i*2:12-i*2,tunda:.12+lama*i/ketuk})
    return lama+.12
  }
  p.krat(R,{x:-5.7,z:1.3,ry:.2,s:.95});p.krat(R,{x:-5.75,z:.35,ry:-.1,s:.8});p.krat(R,{x:-5.65,z:1.25,y:.68,ry:-.25,s:.62});p.tong(R,{x:-5.75,z:-.75});p.krat(R,{x:5.2,z:4.2,ry:.3,s:.9});p.tong(R,{x:5.1,z:3.1,s:.9})
  for(const [x,z] of [[-2.6,-2.65],[1.9,-2.65],[-2.2,-.3],[1.6,-.3]])p.lentera(R,{x,y:SY+LY*sqrt(1-((x-CXR)/LX)**2)-.02,z,gantung:true,s:.62})

  // Pintu geser dan ganjalnya --------------------------------------------------------------------------------------------
  R.pasang('besi',kotak(.07,.1,6,{r:.015,serat:'z'}),{x:JALUR,z:.95,y:2.58});R.pasang('kuningan',kotak(.16,.035,6,{r:.01,serat:'z'}),{x:JALUR,z:.95,y:-.01});R.pasang('kuninganTempa',kotak(.2,.2,.12,{r:.03}),{x:JALUR,z:Z0-.07,y:.01})
  const pintu=new Group(),D=perakit(M,{ao:false}),LP=3.12
  for(const z of [.06,LP*.33,LP*.67,LP-.06])D.pasang('kuningan',kotak(.09,2.46,.1,{r:.02}),{z,y:.05});for(const y of [.05,.86,2.39])D.pasang('kuningan',kotak(.08,.12,LP,{r:.02}),{z:LP/2,y})
  D.pasang('cat',kotak(.05,.72,LP-.2,{r:.015}),{z:LP/2,y:.16,warna:'#2f7f95'});D.pasang('kaca',kotak(.02,1.46,LP-.2,{r:0}),{z:LP/2,y:.95,warna:'#d6f2f8',bahan:{tanpaBayang:true}})
  D.jadi(pintu,{nama:'pintu geser',diam:false});pintu.position.set(JALUR,0,1);adegan.add(pintu)
  function geserPintu(tepi,detik){const a=pintu.position.z;if(!detik){gerak.hentikan(pintu);pintu.position.z=tepi;return Promise.resolve(true)}return gerak.dari(detik,k=>{pintu.position.z=campur(a,tepi,k)},{ease:'masuk',atas:pintu})}
  const letakGanjal=k=>k==='batang'?[JALUR,.17,Z0,0,90]:[JALUR,.03,Z0+.34]

  // Halaman: meja panel dengan tiga perhentian, dan tabung stok setinggi isi rak ----------------------------------------------
  R.di({x:9,z:1,ry:ryC},r=>{
    r.pasang('kayuGelap',kotak(3.5,.62,1.9,{r:.05}),{warna:'#6d4434'});r.pasang('kayu',kotak(3.76,.1,2.14,{r:.03}),{y:.62,warna:'#a86a42'});r.pasang('marmer',kotak(3.5,.03,1.9,{r:.01}),{y:.71,warna:'#20336c',bahan:{lapuk:[0,.05,0,0]}})
    for(const [x,z] of [[-1.16,.5],[1.16,.5],[0,-.36]]){r.pasang('marmer',tabung(.5,.5,.03,{sisi:30,r:.008}),{x,z,y:.735,warna:'#e9eefb'});r.pasang('kuningan',cincin(.52,.026,{sisi:34,ruas:6}),{x,z,y:.76})}
    r.pasang('kuninganTempa',bubut([[.5,0],[.5,.1],[.36,.16],[.34,.28]],{sisi:24}),{y:DASAR-.28,z:TZ});r.pasang('kuninganTempa',bubut([[.33,0],[.35,.1],[.2,.2],[.06,.34],[0,.36]],{sisi:22}),{y:DASAR+3.42,z:TZ})
    for(let i=0;i<4;i++){const a=PI/4+i*PI/2;r.pasang('kuningan',tabung(.026,.026,3.44,{sisi:7,r:0}),{x:.32*cos(a),z:TZ+.32*sin(a),y:DASAR})}
    for(let i=0;i<=7;i++)r.pasang('kuningan',cincin(.3,.014,{sisi:26,ruas:5}),{y:DASAR+i*100*SK,z:TZ})
    r.pasang('kaca',tabung(.28,.28,3.42,{sisi:24,r:0}),{y:DASAR,z:TZ,bahan:{tanpaBayang:true}})
  })
  papanAngka(M,'gerbong',{di:C(-1.16,.4,1.04),ry:ryC,l:1.05,t:.34,tinggi:.24});papanAngka(M,'meja',{di:C(1.16,.4,1.04),ry:ryC,l:1.05,t:.34,tinggi:.24})
  const kolomStok=new Mesh(tabung(.21,.21,1,{sisi:20,r:0}),M.bahan('lampu',{warna:'#c9fbff',pancar:'#43cfe8',terang:1.9}));kolomStok.position.set(...C(0,DASAR,TZ));kolomStok.userData.tanpaPeta=true;adegan.add(kolomStok)
  const muka=buatPendar(M,{jari:.62,warna:CAIR,kuat:.8});adegan.add(muka)
  const angkaStok=papanAngka(M,'375',{di:C(-1.05,DASAR,TZ),ry:ryC,l:1.15,t:.52,tinggi:.44}),angkaGaris=papanAngka(M,'awal 375',{di:C(1.1,DASAR,TZ+.1),ry:ryC,l:1.3,t:.42,tinggi:.3})
  const garis=buatLampu(M,{di:[0,0,0],bentuk:cincin(.42,.05,{sisi:34,ruas:8}),warna:'#ffe9c4',padam:'#e2553d',pancar:'#ffd27a',terang:2.6,pendar:.9,nyala:0})
  let stok=0,patokan=375
  const gambarStok=n=>{const y=DASAR+max(.004,n*SK);stok=n;kolomStok.scale.y=y-DASAR;muka.position.set(...C(0,y,TZ));angkaStok.g.position.set(...C(-1.05,y,TZ))}
  function aturStok(n,langsung){const a=stok,selesaiStok=()=>{angkaStok.ganti(n);garis.atur(n===patokan?1:0)};if(langsung||a===n){gerak.hentikan(kolomStok);gambarStok(n);selesaiStok();return 0}angkaStok.ganti('…');gerak.dari(1,k=>gambarStok(campur(a,n,k)),{ease:'halus',atas:kolomStok}).then(ya=>{if(ya)selesaiStok()});M.bunyi?.('putar',{bahan:'kaca',kuat:.5});return 1}
  // Panah di meja menunjuk ke mana kacanya pergi, lalu berputar balik saat kiriman itu dimundurkan.
  const PANAH=pahat([[-.34,-.11],[.06,-.11],[.06,-.27],[.42,0],[.06,.27],[.06,.11],[-.34,.11]],.06,{rebah:true,r:.015})
  const panah=(x,z,ry)=>{const g=new Mesh(PANAH,M.bahan('lampu',{warna:'#c9fbff',pancar:'#43cfe8',terang:1.6}));g.position.set(...C(x,.76,z));g.rotation.y=ryC+ry;g.userData.awal=ryC+ry;g.userData.tanpaPeta=true;adegan.add(g);return g}
  const panahMasuk=panah(-.66,.04,.62),panahKeluar=panah(.66,.04,-.62)
  const aturPanah=(g,mundur,langsung)=>{const a=g.rotation.y,b=g.userData.awal+(mundur?PI:0);if(langsung||abs(a-b)<.01){gerak.hentikan(g);g.rotation.y=b}else gerak.dari(.8,k=>{g.rotation.y=campur(a,b,k)},{ease:'halus',atas:g})}
  const lampuHalaman=[[10.9,-3.8,PI],[11.2,4.6,PI*.8]].map(([x,z,ry])=>buatLampu(M,{di:p.tiangLentera(R,{x,z,ry,tinggi:2.3,nyala:null}),s:.78,pendar:.8,nyala:.7}))

  // Di balik gudang: troli prisma mengilap di atas rel menuju roda pemantul ----------------------------------------------------
  const RT=-25*rad,T=dari(TR[0],TR[1],0),ujung=n=>[TR[0]+sin(RT)*n,-.02,TR[1]-cos(RT)*n]
  R.pasang('marmer',lengkungan(1.1,1.1,.5,{bingkai:.16}),{x:2.6,y:.3,z:-5.2,ry:PI,warna:'#d3dcf2'});R.pasang('kayuGelap',lengkungan(1.06,1.08,.1,{isi:true,r:0}),{x:2.6,y:.3,z:-5.26,ry:PI,warna:'#1b2148'});R.pasang('perak',kotak(.9,.06,1.7,{r:.02}),{x:2.62,z:-6.05,y:.52,rx:-.24,warna:'#c5d6f2'})
  p.rel(R,[ujung(-1.3),ujung(3.3)],{lebar:.6});p.rel(R,[ujung(3.3),ujung(23)],{lebar:.6,bantalan:.62,bahan:'kayuGelap'})
  const troli=new Group(),V=perakit(M,{ao:false})
  V.pasang('kayu',kotak(1,.12,2.4,{r:.02,serat:'z'}),{y:.3,warna:'#8f5836'});V.pasang('kain',kotak(.86,.08,1.3,{r:.03}),{y:.41,z:-.42,warna:'#6a3f73'});for(const x of [-.36,.36])for(const z of [-.75,.75])V.pasang('besi',tabung(.18,.18,.08,{sisi:16}).rotateZ(PI/2),{x:x+.04,y:.18,z})
  for(let i=0;i<12;i++)V.pasang('es',pahat([[-.15,0],[.15,0],[0,.27]],.2,{r:.014}),{x:(i%3-1)*.27,z:-.9+floor(i/3)*.32,y:.48,ry:.12*(i%2),warna:['#bff0f6','#d6f6ff','#a9dcff'][i%3],bahan:{kasar:.18,pancar:'#5fc4ee',terang:.5,tembus:'#8fe6ff',lapuk:[0,0,0,0]}})
  V.jadi(troli,{nama:'troli prisma',diam:false});troli.position.set(TR[0],0,TR[1]);troli.rotation.y=-RT;adegan.add(troli)
  const lampuTroli=buatLampu(M,{di:[0,.42,-1.16],bentuk:bola(.09,{sisi:12}),induk:troli,pendar:.5,terang:3,nyala:1})
  const tempatPrisma=T(-.15,.86,.62),prismaKita=buatLampu(M,{di:tempatPrisma,bentuk:bintang(.26,.2,{r:.03}).rotateY(.55),warna:'#e6fbff',padam:'#e6fbff',pancar:'#6fd6ff',terang:1.3,pendar:.7,nyala:1})
  R.pasang('kuninganTempa',tabung(.2,.05,.56,{sisi:16}),{x:tempatPrisma[0],z:tempatPrisma[2]})
  R.jadi(adegan,{nama:'gudang kaca'})
  berkasMatahari(M,MATAHARI,[[-4.7,5,-3.2,8.5,1.3],[-4.7,4.1,-.9,9,1],[PX+.1,3.3,-1.6,9,1.25],[PX+.1,3,.6,8.2,.9]])
  serbukBintang(M,{jumlah:170,luas:[4.4,.15,-2.6,8.6,3,.8],warna:['#ffe2a8','#c9fbff','#ffffff'],besar:1.25,kuat:1.8})

  // Isi rak, meja dan gerbong di luar percobaan -------------------------------------------------------------------------------
  const hiasan=tumpukanKaca(M),bakiHias=[],ganjalHias=new Group();adegan.add(ganjalHias)
  let nVarian=0,ganjalJenis='batang'
  const kosongkanBaki=()=>{for(const g of bakiHias.splice(0))g.removeFromParent()},tepiPintu=()=>Z0+panjangGanjal[ganjalJenis]+.02
  function susunHiasan(rak,meja){
    const l={kubus:[],batang:[],sel:[]}
    for(const k of Object.keys(l)){for(let i=0;i<(rak?.[k]||0);i++)l[k].push(diRak(k,i,rak[k]));for(let i=0;i<(meja?.[k]||0);i++)l[k].push([...diMeja(k,i),.8])}
    hiasan.isi(l);hiasan.g.visible=!!rak
    if(rak)for(const k of Object.keys(l))jumlahRak[k].ganti(String(rak[k]))
  }
  const hitung=(keadaan,w)=>{const r=soal('angkut').pembaca(keadaan),n={kubus:0,batang:0,sel:0};for(const id of r.isi(w))n[r.benda(id).rupa]=(n[r.benda(id).rupa]||0)+1;return n}
  function susun(v){
    const b=baca('angkut',v),q=baca('periksa',v),r=soal('angkut').pembaca(soal('angkut').awal(v%soal('angkut').varian))
    nVarian=v;patokan=q.garis;ganjalJenis=q.pinjam===100?'kubus':'batang';soket.u.uBanyak.value=b.soket.banyak;papanJumlah.ganti(`${b.soket.banyak} soket`)
    kosongkanBaki();r.isi('gerbong').forEach((id,i)=>{const g=M.benda.benda({...r.benda(id),id});g.position.set((i-1)*1.04,0,0);bak.add(g);bakiHias.push(g)})
    geserGerbong(0);aturBak(1,true);susunHiasan(b.rak);aturSoket(0,true);aturPoles(0,true);aturTungku(0,true)
    ganjalHias.clear();{const g=M.benda.benda({rupa:ganjalJenis,id:'ganjal'}),[x,y,z,,rx=0]=letakGanjal(ganjalJenis);g.position.set(x,y,z);g.rotation.x=rx*rad;ganjalHias.add(g)}
    ganjalHias.visible=false;geserPintu(1);garis.g.position.set(...C(0,DASAR+patokan*SK,TZ));angkaGaris.g.position.set(...C(1.1,DASAR+patokan*SK,TZ+.1));angkaGaris.ganti(`awal ${patokan}`)
    aturStok(b.rak.jumlah,true);aturPanah(panahMasuk,false,true);aturPanah(panahKeluar,false,true)
  }
  susun(0)

  return {
    rona:'senja',pasca:{pajanan:1.06,mekar:.2,vinyet:.3},suasana:'prisma',lantai:'kayu',
    tanah:(x,z)=>x>-5.4&&x<2.8&&z>3.35&&z<5.65?-1:0,teduh:{pusat:new Vector3(2.6,1.4,-1.6),jari:17},
    titik:{
      gudang:{di:[1.3,0,6.35],hadap:-14,nama:'gudang kaca',lipatJauh:true,tera:[.1,0,6.5,-6],lipat:[-3.3,.5,2.6,-12],kamera:{putar:-16,angkat:13,dekat:6.4,titik:[[0,3.4,-4]],rebah:{putar:-26,angkat:11}}},
      panel:{di:C(-.75,0,2.5),hadap:58,nama:'panel stok',lipatJauh:true,tera:[...C(.7,0,2.65),46],lipat:[...C(-3.4,.5,.3),62],kamera:{putar:54,angkat:14,dekat:6.4,titik:[C(0,3.8,TZ)],rebah:{putar:48,angkat:12}},tanda:{titik:[[5.1,.5,-1.2],[7.5,3.1,-1.2]],putar:-4,angkat:9,rebah:{titik:[[-.5,-2.4,-1.2],[8,3.3,-1.2]]}}},
      pemoles:{di:[4.7,0,-7.7],hadap:16,nama:'troli prisma',lipatJauh:true,tera:[5.7,0,-8.5,10],lipat:[.2,.7,-10.2,26],kamera:{putar:24,angkat:13,dekat:6.6,titik:[[2.4,1.2,-8.2]],rebah:{putar:30,angkat:11}}}
    },
    jalan:[['gudang','panel',[[3.5,0,5.7],[3.45,0,1.4],[3.6,0,-1.2],[5.1,0,-1.25],[6.7,0,.6],[7.3,0,3.5],[8.7,0,4.4]]],['panel','pemoles',[[12,0,.4],[10.8,0,-3.2],[8.4,0,-6.4],[6.4,0,-7.6]]]],
    tata({varian}){susun(varian)},
    peran:{
      'E20/angkut':{get kila(){return rebah()?[3.3,0,.6,-40]:[2.92,0,-1.35,-24]},get tera(){return rebah()?[3.4,0,2,-40]:false},lipat:[.2,3.9,-2.3,-14]},
      'E20/angkut:tutup':{kila:[1.3,0,6.35,-14],tera:[.1,0,6.5,-6],lipat:[-1.7,.55,4.3,-14]},
      'E20/periksa':{kila:[...C(1.62,0,-1.35),44],tera:[...C(2.4,0,-.55),40],lipat:[2.9,2.1,-.8,56]},
      'E20/periksa:tutup':{kila:[...C(-.75,0,2.5),58],tera:[...C(.7,0,2.65),46],lipat:[...C(-3.4,.5,.3),62]}
    },
    babak:{
      'E20/angkut':{
        kamera:{putar:-14,angkat:25,wadah:['rak','meja'],get titik(){return [[-1.75,.4,RZ],[1.75,.4,RZ],[-2.75,1.3,.04],[-2.75,.3,2.02],...(pendek()?[]:[[0,innerHeight<450?1.5:2.6,-4.7]])]},rebah:{putar:-30,angkat:22}},
        wadah:{
          gerbong:{di:[0,TINGGIBAK,RZ],soket:false,slot(i,r,id){
            if(!id)return [(i%3-1)*1.04,0,0]
            return letakAda(r,id,()=>{
              if(r.benda(id).rupa==='baki')return [(Number(id.slice(4))-2)*1.04,0,0]
              const s=r.isi('gerbong').filter(x=>r.benda(x).rupa!=='baki'),n=s.indexOf(id);return [-1.35+(n%6)*.54,floor(n/12)*.4,floor(n/6)%2?.24:-.2]
            })
          }},
          rak:{soket:false,slot(i,r,id){if(id)return letakAda(r,id,()=>diRak(...jenisDi(r,'rak',id)));const n=max(8,r.isi('rak').length);return i===0||i>=n-1?[2.57,1.2,.04]:[-1.8+((i-1)%5)*.9,[.2,.6,1.1][floor((i-1)/5)%3],[2.02,1,.04][floor((i-1)/5)%3]]}},
          meja:{soket:false,skala:.8,slot(i,r,id){if(id)return letakAda(r,id,()=>diMeja(...jenisDi(r,'meja',id)));return i===0||i>=7?[1.7,LEDGE+.1,MZ+.1]:[-2.2+i*.62,LEDGE+.1,MZ+.1]}}
        },
        pasang(P){
          susunHiasan(null);kosongkanBaki()
          return {tampil(r,{awal,baca:b}){
            const isi=b.gerbong.jumlah/b.masuk
            if(awal||abs(isi-bebanBak)>.001){aturBak(isi,awal);P.turun('gerbong',turunBak(isi),awal?0:.7,'lenting')}
            for(const k of ['kubus','batang','sel']){jumlahRak[k].ganti(String(b.rak[k]));jumlahRak[k].aturWarna?.(b.rak[k]>9&&k!=='kubus'?'#c2461f':'#23303f')}
            aturTungku(min(1,b.meja.jumlah/b.soket.banyak),awal)
            return aturSoket(b.meja.jumlah,awal)
          },async beres(){M.bunyi?.('berhasil',{kuat:.5});await gerak.jeda(.2)}}
        }
      },
      'E20/periksa':{
        kamera:{putar:55,angkat:22,titik:[C(-1.5,.7,1),C(1.6,.7,1),C(0,-.1,1.7),C(0,4,TZ),[JALUR,.2,-.4],[JALUR,2.2,-1.2]],rebah:{putar:46,angkat:19}},
        wadah:{
          rak:{di:C(0,.765,-.36),ry:CR,soket:false,slot(i,r,id){if(!id)return [0,0,0];const s=r.isi('rak');return [(s.indexOf(id)-(s.length-1)/2)*.9,0,0]}},
          gerbong:{di:C(-1.16,.765,.5),ry:CR,slot:()=>[0,0,0],soket:false},meja:{di:C(1.16,.765,.5),ry:CR,slot:()=>[0,0,0],soket:false},pintu:{soket:false,slot:()=>letakGanjal(ganjalJenis)}
        },
        pasang(){
          ganjalHias.visible=false
          return {tampil(r,{awal,baca:b}){
            aturPanah(panahMasuk,b.mundur.masuk,awal);aturPanah(panahKeluar,b.mundur.keluar,awal)
            const tutup=!b.ganjal,tepi=tutup?TUTUP:tepiPintu()
            if(awal)geserPintu(tepi);else if(abs(pintu.position.z-tepi)>.01){geserPintu(tepi,tutup?1.1:.6).then(ya=>{if(ya&&tutup)M.bunyi?.('letak',{bahan:'kayu',kuat:.7})});M.bunyi?.('pintu',{bahan:'kayu',kuat:.6})}
            return max(aturStok(b.stok,awal),tutup&&!awal?1.1:0)
          },async beres(){M.bunyi?.('berhasil',{kuat:.5});garis.denyut(2);M.percik(new Vector3(...C(0,DASAR+patokan*SK,TZ+.4)),{jumlah:26,sebar:1.6,naik:1.3,warna:['#c9fbff','#8ff0ff','#fff3d6']});await gerak.jeda(.5)}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const n=k.split('/')[1]
      if(n==='angkut'){
        const rak=hitung(keadaan,'rak'),meja=hitung(keadaan,'meja')
        if(langsung){geserGerbong(-14);rak[ganjalJenis]=max(0,rak[ganjalJenis]-1);ganjalHias.visible=true;geserPintu(tepiPintu())}
        susunHiasan(rak,meja);kosongkanBaki();aturBak(0,true);aturSoket(soal('angkut').baca(keadaan).meja.jumlah,true);aturPoles(langsung?1:0,langsung);aturTungku(1,langsung);aturStok(baca('periksa',nVarian).stok,true)
      }
      if(n==='periksa'){ganjalHias.visible=false;geserPintu(TUTUP);aturPanah(panahMasuk,true,true);aturPanah(panahKeluar,true,true);aturStok(patokan,true)}
    },
    adegan:{
      'E20/buka:0':async()=>{geserGerbong(-9.5);M.bunyi?.('mesin',{kuat:.5});for(const [i,x] of [-3,-1,1].entries())gerak.jeda(.9+i*.3).then(()=>M.air.riak(x,RZ,.5));await geserGerbong(0,2,'keluar')},
      'E20/angkut:buka:0':async()=>{await gerak.dari(.9,k=>{soket.u.uIsi.value=soket.u.uBanyak.value*sin(k*PI)},{ease:'rata',atas:soket.m});soket.u.uIsi.value=0},
      'E20/angkut:beres':async()=>{
        M.kam.bingkai([[-2.6,.6,-2.6],[2.6,.6,-2.6],[0,3.9,-3.9],[-4.2,2,-3.4]],{putar:-8,angkat:14,longgar:1.05,rebah:{putar:-16,angkat:12}})
        M.bunyi?.('mesin',{kuat:.6});geserGerbong(-14,2.6,'masuk');await aturPoles(1)
        for(const x of [-1.6,0,1.6])M.percik(new Vector3(x,1.7,-3.7),{jumlah:16,sebar:1.7,naik:1.6,warna:['#c9fbff','#8ff0ff','#ffe2a8']})
        await gerak.jeda(.9)
      },
      'E20/angkut:tutup:1':async()=>{
        // Lipat memang menahan pintunya, tetapi lihat apa yang diselipkannya di jalur pintu.
        M.kam.bingkai([[PX,.1,-1.9],[PX,.1,.9],[PX-1.2,2.7,-.4]],{putar:-34,angkat:17,longgar:1.35,rebah:{putar:-44,angkat:14}})
        M.bunyi?.('pintu',{bahan:'kayu',kuat:.6});ganjalHias.visible=true;const g=ganjalHias.children[0],q=g.position.clone(),r=g.rotation.x
        gerak.dari(.9,(k,t)=>{g.position.set(campur(2.4,q.x,k),campur(1.3,q.y,k)+1.1*sin(t*PI),campur(.9,q.z,k));g.rotation.x=r*k},{ease:'halus',atas:g})
        await geserPintu(tepiPintu(),1.1);M.bunyi?.('letak',{bahan:'kaca',kuat:.7});await gerak.jeda(.7)
      },
      'E20/tutup:2':async({cerita,tokoh:{kila}})=>{cerita.bingkaiCerita();await gerak.lompat(kila.akar,new Vector3(...T(.42,.42,1)),{tinggi:.7,detik:.6});M.bunyi?.('loncat',{bahan:'kayu',kuat:.6});lampuTroli.denyut(2);await gerak.jeda(.6)}
    },
    sentuhan:[
      ...lampuHalaman.map(l=>({di:l.titik,jari:.5,saat(){l.atur(l.nyala>.5?0:.8);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:K(0,.6,1),jari:.8,bunyi:['mesin',{kuat:.5}],saat(){api.denyut(2)}},
      {di:tempatPrisma,jari:.4,bunyi:['tanda',{kuat:.5}],saat(){prismaKita.denyut(2);M.percik(new Vector3(...tempatPrisma),{jumlah:14,sebar:1,naik:1.1,warna:['#e6fbff','#bff4ff']})}}
    ]
  }
}
