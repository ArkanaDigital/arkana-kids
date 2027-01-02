// Apung atau Tenggelam: akuarium besar di dermaga. Tiap benda punya massa jenis sendiri; gaya apungnya dihitung dari bagian yang terendam.
import {AdditiveBlending,BufferAttribute,CircleGeometry,CubicBezierCurve3,Mesh,MeshBasicMaterial,PlaneGeometry,ShaderMaterial,SphereGeometry,Vector3,Vector4} from '../../petualangan/mesin/tiga.mjs'
import {TAU,batu,bola,bubut,cincin,helai,kotak,lengkungProfil,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {pengacak} from '../../petualangan/logika.mjs'
import {banyak,cahaya,cairan,campur,dekati,duduk,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {cos,sin,abs,max,min,hypot,sqrt,exp,sign,PI}=Math
const A0=.1
const ukuran=(tegak,rendah)=>tegak?{L:2.24,D:1.06,T:1.98,W:1.56,Z:-.16}:rendah?{L:3,D:1.06,T:1.46,W:1.12,Z:0}:{L:3,D:1.06,T:1.74,W:1.38,Z:0}
export const panggung=({tegak,rendah})=>{
  const {L,T,Z}=ukuran(tegak,rendah),y=.2+A0+T
  return meja('F',{titik:tegak?[[-1.2,0,1.12],[1.2,0,1.12],[-1.18,y+.1,Z],[1.18,y+.1,Z]]:[[-2.4,0,.85],[2.4,0,.85],[-L/2,y+(rendah?.02:.15),Z],[L/2,y+(rendah?.02:.15),Z]],angkat:tegak?15:12,pusat:[0,y,Z]})
}

// --- Plastisin: satu bola yang berubah menjadi perahu. Belahan atas bola terlipat ke dalam menjadi ruang perahunya. ---
const R0=.165,PA=.41,PB=.235,PH=.25
const denah=(x,z,s)=>[x*PA*s,z*PB*s*(1-.5*max(0,x)**2.2)]
function titikPerahu(x,y,z,o){
  const e=hypot(x,z)||1e-5,f=Math.atan2(y,e)/(PI/2),ax=x/e,az=z/e,tebal=.13
  if(f<=0){const s=1+f,[a,b]=denah(ax,az,s**.55);return o.set(a,PH*(s**2.6-.5),b)}
  if(f<.14){const k=f/.14,[a,b]=denah(ax,az,1-tebal*k);return o.set(a,PH*.5+.022*sin(k*PI),b)}
  const s=1-(f-.14)/.86,[a,b]=denah(ax,az,(1-tebal)*s**.5);return o.set(a,PH*(-.36+.86*s**2.6),b)
}

/** Petak-petak rapat (butir batu, sel apel): bidang dibagi menurut titik terdekat. */
function petak(acak,S,susut,batas=1.1){
  const t=[],hasil=[]
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)t.push([(i+(j&1)*.5+(acak()-.5)*.62)*S,(j*.88+(acak()-.5)*.5)*S])
  for(const [x,y] of t){
    if(hypot(x,y)>batas)continue
    let p=[[x-S,y-S],[x+S,y-S],[x+S,y+S],[x-S,y+S]]
    for(const [a,b] of t){
      const nx=a-x,ny=b-y,l=hypot(nx,ny);if(!l||l>S*2.6)continue
      const c=l/2-susut,d=([u,v])=>((u-x)*nx+(v-y)*ny)/l-c,q=[]
      p.forEach((A,i)=>{const B=p[(i+1)%p.length],da=d(A),db=d(B);if(da<=0)q.push(A);if(da*db<0){const k=da/(da-db);q.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k])}})
      p=q;if(p.length<3)break
    }
    if(p.length>2)hasil.push({x,y,p})
  }
  return hasil
}
/** Panah dorongan di dalam kaca; pangkalnya di (0,0) dan menunjuk ke +y. */
const panah=(K,l,w,warna,letak)=>K.rakit(r=>r.pasang('mainan',tabung(w*.42,w*.42,l*.6,{sisi:12,r:0}),K.nyala(warna,.45)).pasang('mainan',bubut([[0,0],[w,0],[0,l*.45]],{sisi:16}),{y:l*.55,...K.nyala(warna,.45)}),letak)

export function bangun(P){
  const {D,M,tegak}=P,{L,D:DL,T,W,Z}=ukuran(tegak,P.rendah),DASAR=.22+A0,BIBIR=.17+A0+T,MUKA=DASAR+W,DEPAN=Z+.24,BELAKANG=Z-.22,acak=pengacak(2024)
  duduk(P)
  // Dudukan kayu, kaca dengan rangka kuningan, pasir, batu kecil dan tanaman air.
  P.rakit(r=>{
    r.pasang('kayu',kotak(L+.14,.11+A0,DL+.14,{r:.03}),{y:-A0,warna:'#b9793f'})
    for(const [y,w] of [[-A0+.02,L+.24],[.125,L+.24]])r.pasang('kayuGelap',kotak(w,.035,DL+w-L,{r:.012}),{y,warna:'#7a4a2c'})
    for(const x of [-1,1])for(const z of [-1,1])r.pasang('kuningan',tabung(.024,.024,T,{sisi:10,r:0}),{x:x*L/2,y:.16,z:z*DL/2})
    for(const y of [.16,.16+T-.02])for(const s of [-1,1])r.pasang('kuningan',kotak(L+.06,.035,.045,{r:.012}),{y,z:s*DL/2}).pasang('kuningan',kotak(.045,.035,DL+.02,{r:.012}),{x:s*L/2,y})
    r.pasang('pasir',kotak(L-.05,.06,DL-.05,{r:.02}),{y:.16,warna:'#f0d39b'})
    for(let i=0;i<20;i++)r.pasang('batu',batu(.035+.045*acak(),{biji:i+2,rincian:1}),{x:(acak()-.5)*(L-.25),y:.2,z:Z*0-DL*.14-acak()*DL*.3,warna:['#e07a5f','#7fb7be','#f2cc8f','#b8a1d9','#9fb4c4'][i%5],bahan:{lapuk:[0,0,0,0]}})
    // Gapura kecil di belakang, seperti hiasan akuarium.
    r.di({x:-L*.27,y:.2,z:-.34},q=>q.pasang('batu',tali([[-.2,0,0],[-.2,.24,0],[-.12,.4,0],[0,.46,0],[.12,.4,0],[.2,.24,0],[.2,0,0]],{r:.055,sisi:9,ruas:26}),{warna:'#c9a7d8',bahan:{lapuk:[0,0,0,0]}}))
  },{z:Z,y:A0})
  for(const [x,z,n,w] of [[-L/2+.2,-.34,7,1],[L/2-.22,-.36,8,1.15],[L/2-.5,-.42,5,.8]])P.rakit(r=>{
    for(let i=0;i<n;i++){const p=w*(.5+.45*acak());r.pasang('daun',helai(p,.035,.05,{ruas:8}),{x:(acak()-.5)*.16,z:(acak()-.5)*.1,ry:acak()*TAU,rz:1.32+.2*acak(),warna:['#3fa56b','#63bd6d','#2f8f7a'][i%3],bahan:{angin:.05,sisi:2}})}
  },{x,y:.2+A0,z:Z+z})
  P.rakit(r=>{
    for(const s of [-1,1])r.pasang('kaca',kotak(L-.04,T-.04,.014,{r:0}),{y:.19,z:s*DL/2,bahan:{kaca:[.05,.45]}}).pasang('kaca',kotak(.014,T-.04,DL-.04,{r:0}),{x:s*L/2,y:.19,bahan:{kaca:[.05,.45]}})
  },{z:Z,y:A0}).traverse(m=>{if(m.isMesh){m.castShadow=false;m.renderOrder=7}})
  const air=cairan(P,{l:L-.05,d:DL-.05,tinggi:W,warna:'#1c8fc9',muka:'#a9ecf7',alfa:.27});air.mesh.position.set(0,DASAR,Z)

  // Cahaya yang berjoget di pasir, lalu riak dan garis air di permukaan.
  const umumV='varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}'
  const kaustik=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,blending:AdditiveBlending,uniforms:{uWaktu:M.U.uWaktu},vertexShader:umumV,
    fragmentShader:`precision highp float;varying vec2 vP;uniform float uWaktu;void main(){vec2 p=mod(vP*3.4,6.2831)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float t=uWaktu*.7*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c=1.17-pow(c/4.,1.4);float a=clamp(pow(abs(c),8.),0.,1.);gl_FragColor=vec4(vec3(1.,.97,.8)*a*.55,1.);}`})
  const RI=8,riakan=Array.from({length:RI},()=>new Vector4(0,0,9,0)),garis=Array.from({length:5},()=>new Vector4(0,0,-1,0))
  const riak=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{uWaktu:M.U.uWaktu,uR:{value:riakan},uF:{value:garis}},vertexShader:umumV,
    fragmentShader:`precision highp float;varying vec2 vP;uniform float uWaktu;uniform vec4 uR[${RI}],uF[5];void main(){float a=0.;
      for(int i=0;i<${RI};i++){vec4 r=uR[i];if(r.w<=0.)continue;float d=distance(vP,r.xy),w=.018+.035*r.z,j=r.z*.62;a+=r.w*exp(-r.z*1.7)*(exp(-pow((d-j)/w,2.))+.6*exp(-pow((d-j*.62)/w,2.)));}
      for(int i=0;i<5;i++){vec4 f=uF[i];if(f.z<=0.)continue;vec2 q=abs(vP-f.xy)/f.zw;float d=pow(pow(q.x,2.6)+pow(q.y,2.6),1./2.6);a+=.5*smoothstep(1.34+.05*sin(uWaktu*3.+vP.x*9.),1.02,d)*step(.9,d);}
      gl_FragColor=vec4(.94,1.,1.,min(a,.9));}`})
  const lembar=(b,y,urut)=>{const m=new Mesh(new PlaneGeometry(L-.07,DL-.07).rotateX(-PI/2),b);m.position.set(0,y,Z);m.renderOrder=urut;m.userData.tanpaPeta=true;D.isi.add(m);M.simpanBuang(()=>b.dispose());return m}
  lembar(kaustik,DASAR+.006,3);lembar(riak,MUKA+.006,6)
  let keR=0
  const riaki=(x,z,kuat)=>riakan[keR++%RI].set(x,z,0,min(1.1,kuat))

  // Gelembung dan tetes cipratan: dua kumpulan butir yang didaur ulang.
  const NG=70,gel=banyak(P,{n:NG,bentuk:bola(.03,{sisi:9}).translate(0,-.03,0),bahan:'kaca',kaca:[.35,.95]}),G=Array.from({length:NG},()=>({a:false,x:0,y:0,z:0,v:0,u:1,f:0}));let keG=0
  const gelembungi=(x,y,z,n=1,sebar=.05,besar=1)=>{for(let i=0;i<n;i++){const b=G[keG++%NG];Object.assign(b,{a:true,x:x+(acak()-.5)*sebar*2,y:y+(acak()-.5)*sebar,z:jepit(z+(acak()-.5)*sebar,Z-DL/2+.06,Z+DL/2-.06),v:.1,u:besar*(.45+.9*acak()),f:acak()*9})}}
  const NT=46,tetes=banyak(P,{n:NT,bentuk:bola(.026,{sisi:8}).translate(0,-.026,0),bahan:'polos',warna:'#d6f4fc',kasar:.1,pancar:'#8fdcf2',terang:.45}),C=Array.from({length:NT},()=>({a:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,u:1}));let keC=0
  const debu=kepulan(P,{n:16,warna:'#f4dfb2',teduh:'#cda66a',alfa:.5,tumbuh:2.4,urut:4})
  const debui=(x,y,z)=>{for(let i=0;i<6;i++){debu.letus(1);const b=debu.isi.find(b=>b.hidup&&b.t===0&&!b.x);if(b)Object.assign(b,{x:x+(acak()-.5)*.2,y:y+.03,z:z+(acak()-.5)*.1,vx:(acak()-.5)*.3,vy:.1+.08*acak(),vz:(acak()-.5)*.1,umur:1.5,besar:.07})}}
  function cipratan(x,z,kuat,lebar){
    const n=Math.round(jepit(kuat*6,3,16))
    for(let i=0;i<n;i++){const b=C[keC++%NT],a=acak()*TAU;Object.assign(b,{a:true,x:x+cos(a)*lebar*.8,y:MUKA+.02,z:z+sin(a)*lebar*.4,vx:cos(a)*(.15+.4*acak()),vz:sin(a)*.22*acak(),vy:(.5+.75*acak())*sqrt(kuat)*1.25,u:.6+.8*acak()})}
    riaki(x,z,.5+kuat*.35);S0.gelora=min(1,S0.gelora+.3+kuat*.2);gelembungi(x,MUKA-.12,z,Math.round(3+kuat*3),lebar)
    P.main('cemplung',{kuat:min(.6,.25+kuat*.15),laju:lebar>.25?.85:1.15});toleh(P,new Vector3(x,MUKA,z))
  }

  // --- Benda ---
  const S0={gelora:.15,bentuk:0,tuju:0,misi:-1,contoh:false,selamDasar:false,naik:0,mulai:0,isi:0,air:false,udara:false}
  const RUMAH=tegak?{kayu:[-.79,1.04],batu:[-.24,1.1],apel:[.17,.98],plastisin:[.74,1.08]}:{kayu:[-2.08,.5],batu:[-1.8,1.02],apel:[1.8,.5],plastisin:[2.3,.9]}
  const B={}
  const benda=(kode,g,o)=>{const [x,z]=RUMAH[kode]||[];B[kode]={kode,g,x:x??0,y:0,z:z??0,v:0,vx:0,rz:0,vr:0,f:0,mode:'meja',lama:0,lajur:DEPAN,penuh:false,goyang:acak()*9,...o};if(x!==undefined){B[kode].y=.03+o.h;g.position.set(x,B[kode].y,z)}return B[kode]}
  benda('kayu',P.rakit(r=>{
    r.pasang('kayu',kotak(.68,.32,.38,{r:.035,ruas:2}),{y:-.16,warna:'#dba060'})
    for(const s of [-1,1])for(const [a,t] of [[.055,.008],[.1,.007],[.145,.006]])r.pasang('kayuGelap',cincin(a,t,{sisi:22,ruas:5}).translate(0,-t,0).rotateZ(PI/2),{x:s*.341,y:.0,sy:.95,warna:'#a5683a'})
  }),{h:.16,w:.34,d:.19,rho:.5})
  benda('batu',P.rakit(r=>r.pasang('batu',batu(.165,{biji:4,pipih:.85}),{y:-.075,warna:'#8d99a6',bahan:{lapuk:[0,0,0,0]}})),{h:.125,w:.16,d:.15,rho:2.6,bulat:true})
  benda('apel',P.rakit(r=>{
    r.pasang('mainan',bubut(lengkungProfil([[0,.045],[.05,.012],[.1,.01],[.165,.1],[.185,.2],[.15,.3],[.08,.335],[.03,.315],[0,.285]],26),{sisi:30}),{y:-.17,warna:'#e0382c',bahan:{kasar:.32,pancar:'#a3160f',terang:.12}})
    r.pasang('kayuGelap',tali([[0,.1,0],[.01,.17,0],[.04,.225,0]],{r:.012,sisi:7,ruas:8})).pasang('daun',helai(.17,.05,.05,{ruas:7}),{x:.012,y:.165,ry:.5,rz:.25,warna:'#67b04a'})
  }),{h:.17,w:.185,d:.18,rho:.82,bulat:true})
  // Jala plastisin: titik bola dan titik perahu disimpan, lalu dicampur sesuai bentuknya.
  const jala=new SphereGeometry(1,34,24).rotateY(PI/2),pos=jala.attributes.position,NP=pos.count,titikB=new Float32Array(NP*3),titikP=new Float32Array(NP*3),v0=new Vector3(),rng=pengacak(7)
  for(let i=0;i<NP;i++){v0.fromBufferAttribute(pos,i);const g=1+.02*sin(v0.x*9+1)*sin(v0.y*8)+.015*sin(v0.z*11);titikPerahu(v0.x,v0.y,v0.z,new Vector3()).toArray(titikP,i*3);v0.multiplyScalar(R0*g).toArray(titikB,i*3)}
  for(let i=0;i<jala.attributes.uv.count;i++)jala.attributes.uv.setXY(i,jala.attributes.uv.getX(i)*1.2,jala.attributes.uv.getY(i)*.6)
  const plast=new Mesh(jala,M.bahan('mainan',{warna:'#9a55d6',kasar:.95,timbul:1.1,sisi:2,lapuk:[0,0,0,0],pancar:'#6a2fb0',terang:.12})),wadahP=P.rakit(()=>{});plast.castShadow=plast.receiveShadow=true;wadahP.add(plast)
  // Tutup tak terlihat di bibir perahu, supaya permukaan air tidak tergambar di dalam ruangnya.
  const tutup=new Mesh(new CircleGeometry(1,36).rotateX(-PI/2),new MeshBasicMaterial({colorWrite:false})),tp=tutup.geometry.attributes.position
  for(let i=0;i<tp.count;i++){const [a,b]=denah(tp.getX(i),tp.getZ(i),.97);tp.setXYZ(i,a,PH*.5-.004,b)}
  tutup.renderOrder=4;tutup.userData.tanpaPeta=true;wadahP.add(tutup);M.simpanBuang(()=>tutup.material.dispose())
  const bentuki=k=>{const a=pos.array;for(let i=0;i<NP*3;i++)a[i]=titikB[i]+(titikP[i]-titikB[i])*k;pos.needsUpdate=true;jala.computeVertexNormals();tutup.visible=k>.97&&!B.plastisin.penuh}
  const pl=benda('plastisin',wadahP,{h:R0,w:R0,d:R0,rho:1.6,bulat:true});bentuki(0)
  function ubahBentuk(){
    const ke=S0.tuju=1-S0.tuju
    if(pl.mode!=='meja')pulang(pl)
    const a=S0.bentuk;P.main('spons',{kuat:.45});P.atur('bentuk',{nama:ke?'Jadi bola':'Jadi perahu'})
    M.gerak.dari(1.15,(k,t)=>{S0.bentuk=campur(a,ke,lunak(0,1,t));const g=sin(t*PI*5)*(1-t)*.09;plast.scale.set(1+g,1-g,1+g);bentuki(S0.bentuk)},{ease:'rata',tunda:pl.mode==='lompat'?.75:0,atas:plast}).then(()=>{
      if(S0.tuju!==ke)return
      S0.bentuk=ke;plast.scale.setScalar(1);bentuki(ke);P.main('plup',{kuat:.35})
    })
  }

  // --- Kapal selam: tangki kacanya di perut kapal, airnya terlihat naik dan turun. ---
  const TR=.128,TL=.5,TY=-.215,badan=P.rakit(r=>{
    const mati=g=>g.rotateZ(-PI/2)
    r.pasang('mainan',mati(bubut(lengkungProfil([[0,0],[.05,.008],[.13,.1],[.175,.24],[.18,.45],[.15,.66],[.075,.8],[.05,.84],[0,.85]],20),{sisi:26})).translate(-.43,0,0),{rz:PI,warna:'#ffc928',bahan:{kasar:.38,pancar:'#d98a00',terang:.16}})
    for(const x of [-.19,.2])r.pasang('kuningan',mati(cincin(.179,.011,{sisi:28,ruas:5}).translate(0,-.011,0)),{x})
    r.pasang('mainan',kotak(.26,.16,.17,{r:.06,ruas:3}),{x:.02,y:.13,warna:'#ffc928',bahan:{kasar:.38,pancar:'#d98a00',terang:.16}}).pasang('mainan',kotak(.29,.035,.2,{r:.015}),{x:.02,y:.275,warna:'#e2553d'})
    r.pasang('kuningan',tali([[.06,.3,0],[.06,.43,0],[.075,.455,0],[.15,.455,0]],{r:.016,sisi:9,ruas:18})).pasang('polos',bola(.022,{sisi:12}),{x:.155,y:.433,warna:'#bfeaff'})
    for(const x of [-.17,.03,.23]){const j=x===.23?.05:.06;r.di({x,y:.02,z:x===.23?.155:.168},q=>q.pasang('kuningan',cincin(j,.014,{sisi:20,ruas:6}).translate(0,-.014,0).rotateX(PI/2)).pasang('polos',bola(j*.95,{sisi:18}).translate(0,-j*.95,0),{sz:.4,warna:'#bdeaff',bahan:{kasar:.12,pancar:'#ffe3a0',terang:.55}}))}
    for(const rx of [0,PI/2,PI,-PI/2])r.di({rx},q=>q.pasang('mainan',pahat([[-.44,.06],[-.3,.12],[-.36,.2],[-.46,.2]],.02,{r:.006}),{warna:'#e2553d'}))
    for(const s of [-1,1])r.pasang('mainan',bola(TR+.008,{sisi:20}).translate(0,-TR-.008,0),{x:s*TL/2,y:TY,sx:.62,warna:'#e2553d',bahan:{kasar:.4}}).pasang('kuningan',mati(cincin(TR+.004,.012,{sisi:24,ruas:6}).translate(0,-.012,0)),{x:s*(TL/2-.01),y:TY})
  }),kacaT=P.rakit(r=>r.pasang('kaca',tabung(TR,TR,TL,{sisi:28,r:0}).rotateZ(-PI/2).translate(-TL/2,0,0),{y:TY,warna:'#e6fbff',bahan:{kaca:[.34,.95]}}),{},badan)
  kacaT.traverse(m=>{m.castShadow=false})
  const gT=tabung(TR*.9,TR*.9,TL-.03,{sisi:26,r:.004}).rotateZ(-PI/2).translate(-(TL-.03)/2,0,0),asliT=gT.attributes.position.array.slice(),airT=new Mesh(gT,M.bahan('polos',{warna:'#1f8fe0',kasar:.15,pancar:'#1673c9',terang:.55}));airT.position.y=TY;badan.add(airT)
  const isiTangki=k=>{const a=gT.attributes.position.array,r=TR*.9,m=-r+2*r*max(.02,k),t=sqrt(max(0,r*r-m*m));for(let i=0;i<a.length;i+=3){const y=asliT[i+1],z=asliT[i+2];a[i+1]=min(y,m);a[i+2]=y>m||m<0?jepit(z,-t,t):z}gT.attributes.position.needsUpdate=true}
  const baling=P.rakit(r=>{for(let i=0;i<3;i++)r.di({rx:TAU*i/3},q=>q.pasang('kuningan',bola(.07,{sisi:10}).translate(0,-.07,0),{y:.07,sx:.18,sz:.5}));r.pasang('kuningan',bola(.028,{sisi:10}).translate(0,-.028,0))},{x:-.455},badan)
  const se=benda('selam',badan,{h:.35,w:.47,d:.19,rho:.6,lajur:BELAKANG,atas:.27});Object.assign(se,{x:L/2-.62,y:MUKA+.02,z:BELAKANG,mode:'air',besar:.8})
  badan.position.set(se.x,se.y,se.z)
  const lampu=cahaya(P,[.03,.02,.2],.3,{warna:'#ffdf9a',kuat:.25,induk:badan})

  // --- Gerak ---
  const puncak=b=>b.kode==='plastisin'?campur(R0,PH*.5,S0.bentuk):b.h
  const lurus=(b,x,y,z)=>{b.x=x;b.y=y;b.z=z;b.g.position.set(x,y,z)}
  const berhenti=b=>{b.hop?.stop();b.hop=null}
  const lompat=(b,tujuan,detik,lewat)=>{
    berhenti(b);b.mode='lompat';b.v=b.vx=0
    const a=new Vector3(b.x,b.y,b.z),k=new CubicBezierCurve3(a,lewat[0],lewat[1],tujuan),p=new Vector3(),r0=b.rz
    const h=b.hop=M.gerak.dari(detik,t=>{k.getPoint(t,p);lurus(b,p.x,p.y,p.z);b.rz=r0*(1-t)+.25*sin(t*TAU)},{ease:'sinus'})
    return h.then(tuntas=>{if(tuntas){b.hop=null;return true}return false})
  }
  function pulang(b){
    const [x,z]=RUMAH[b.kode];if(b.mode==='meja'||b.mode==='pegang')return
    b.penuh=false;const dalam=b.y<BIBIR+b.h&&abs(b.z-b.lajur)<.1
    if(dalam&&b.f>.2){cipratan(b.x,b.z,.6,b.w*.7)}
    return lompat(b,new Vector3(x,.03+puncak(b),z),dalam?.95:.5,dalam?[new Vector3(b.x,BIBIR+1.35,b.z),new Vector3(x,BIBIR+.9,z)]:[new Vector3(b.x,b.y+.3,b.z),new Vector3(x,b.y+.2,z)]).then(ya=>{if(ya){b.mode='meja';b.rz=0;P.main('taruh',{kuat:.3})}})
  }
  const masuk=(b,x=b.x)=>{
    const X=jepit(x,-L/2+b.w+.08,L/2-b.w-.08),di=new Vector3(X,BIBIR+b.h+.14,b.lajur)
    return lompat(b,di,.7,[new Vector3(b.x,BIBIR+1,b.z),new Vector3(X,BIBIR+1,b.lajur)]).then(ya=>{if(ya){b.mode='air';b.v=-.3;b.lama=0}})
  }
  /** Titik di sinar kamera yang sama, tetapi pada kedalaman z lain. Bendanya jadi selalu tepat di bawah jari. */
  const keZ=(p,z)=>{const c=M.kamera.position,k=(z-c.z)/(p.z-c.z);return p.set(c.x+(p.x-c.x)*k,c.y+(p.y-c.y)*k,z)}
  function batas(b,p){
    const h=puncak(b),W0=L/2-b.w-.05
    if(b.dalam){
      keZ(p,b.lajur);if(p.y-h<BIBIR)p.x=jepit(p.x,-W0,W0);else if(abs(p.x)>W0+.1)b.dalam=false
      p.y=jepit(p.y,DASAR+h,BIBIR+1);p.x=jepit(p.x,-L/2-.5,L/2+.5);return p
    }
    const z0=RUMAH[b.kode]?.[1]??.9;keZ(p,z0)
    const k=abs(p.x)<L/2+b.w+.1?lunak(BIBIR+h+.02,BIBIR+h+.4,p.y):0
    keZ(p,campur(z0,b.lajur,k));p.y=jepit(p.y,.03+h,BIBIR+1);p.x=jepit(p.x,-L/2-1,L/2+1)
    if(k>.98&&abs(p.x)<W0)b.dalam=true
    return p
  }
  function jatuhkan(b){
    b.lama=0
    if(b.dalam){b.mode='air';b.vx=0;b.v=min(0,b.v)}
    else if(abs(b.x)<L/2+.1&&b.y>.03+puncak(b)+.2)masuk(b)
    else{b.mode='lepas';pulang(b)}
  }
  for(const b of Object.values(B))P.seret(b.g,{benda:b.kode,bidang:'layar',jika:()=>S0.bentuk===S0.tuju||b!==pl,
    mulai(){berhenti(b);b.dalam=b.mode==='air'||b.z<Z+DL/2&&b.y>BIBIR;b.mode='pegang';b.v=b.vx=0;b.ya=b.y},
    batas:p=>batas(b,p),
    gerak(p){const y=b.y;lurus(b,p.x,p.y,p.z);if(b.dalam&&(y-MUKA)*(b.y-MUKA)<0){riaki(b.x,b.z,.6);S0.gelora=min(1,S0.gelora+.25);if(b.y<MUKA)gelembungi(b.x,b.y,b.z,4,b.w);P.main('cemplung',{kuat:.2,laju:1.3})}},
    lepas:()=>jatuhkan(b)})

  const GAYA=5.4
  function renang(b,dt){
    const h=puncak(b),hb=b.hb??h,ht=b.atas??h,dasar=DASAR+(b.hb??h),u=jepit((MUKA-(b.y-hb))/(hb+ht)),f=b.bulat&&!(b===pl&&S0.bentuk>.5)?u*u*(3-2*u):u
    const rho=b===pl?(S0.bentuk>.5&&!b.penuh?.56:1.6):b.rho
    b.v+=GAYA*(f/rho-1)/(1+.6*f/rho)*dt;b.v*=exp(-f*(b.seret||2.3)*dt);b.v-=sign(b.v)*b.v*b.v*f*1.5*dt
    if(b.f<.04&&f>=.04&&b.v<-.5&&!b.diam0)cipratan(b.x,b.z,-b.v*(b.w>.3?1.25:.9),b.w*.8)
    if(b.f<.04&&f>=.04)b.vr+=(acak()-.5)*-b.v*(b.rho>1?5:2.2)
    b.f=f;b.y+=b.v*dt
    if(b.y<dasar){
      b.y=dasar
      if(b.v<-.3){P.main(b===pl?'spons':b===se?'taruh':'balok',{kuat:min(.5,-b.v*.45),laju:.8});debui(b.x,DASAR,b.z);M.kam.hentak(.006);b.vr+=(acak()-.5)*1.5}
      b.v=b.v<-.3?-b.v*.18:0
    }
    b.vx*=exp(-1.4*f*dt);b.vx+=f*.05*sin(M.waktu*.5+b.goyang)*dt*(b.v||f<1?1:0);b.x+=b.vx*dt
    const W0=L/2-b.w-.05;if(abs(b.x)>W0){b.x=jepit(b.x,-W0,W0);b.vx*=-.4}
    const apung=f<.999,tuju=b.y<=dasar+.002&&b.rho>1&&b===B.batu?b.rz:apung?.035*sin(M.waktu*1.9+b.goyang)+S0.gelora*.05*sin(M.waktu*5+b.goyang):b===se?jepit(-b.v*.35,-.16,.16):0
    b.vr+=(tuju-b.rz)*24*dt;b.vr*=exp(-(1.2+2.4*f)*dt);b.rz+=b.vr*dt
    b.z=dekati(b.z,b.lajur,3,dt);b.lama+=dt
  }

  const aturMisi=()=>{
    const m=S0.misi=P.misi,selam=m===2
    P.atur('bentuk',{sembunyi:selam});P.atur('air',{sembunyi:m<2});P.atur('udara',{sembunyi:m<2})
    if(!S0.tuju&&m>2)P.atur('bentuk',{nama:'Jadi perahu'})
    se.lajur=selam?Z+.06:BELAKANG;se.tujuX=selam?0:m>2?L/2-.56:se.x;se.tujuBesar=selam?1.08:.8
    if(selam)for(const k of ['kayu','batu','apel','plastisin'])pulang(B[k])
  }
  const diAir=k=>B[k].mode==='air',pos3=b=>new Vector3(b.x,b.y,b.z)

  // Tandanya paling sedikit 50 piksel dari pusat benda: peramban ponsel menarik sentuhan ke tombol yang berdekatan.
  const tanda=(b,dx)=>{const p=pos3(b),s=M.canvas.clientHeight/2/Math.tan(M.kamera.fov*PI/360)/M.kamera.position.distanceTo(p),j=max(50/s,puncak(b)+.13);return p.set(p.x+j*dx,p.y+j*sqrt(1-dx*dx),p.z)}
  // Di layar kecil bibir akuarium tertutup takarir, jadi jarinya cukup sampai ke depan kacanya; bendanya melompat masuk sendiri.
  const seret=(b,x)=>M.waktu-S0.mulai<1?null:{seret:[pos3(b),P.rendah||innerWidth<350?new Vector3(x,DASAR+W*.62,Z+DL/2):new Vector3(x,BIBIR+b.h+.2,b.lajur)]}
  const butirAir=(K,o)=>K.butir({r:.055,warna:'#3fa9dc',terang:.3,...o})
  return {
    bunyi:['cemplung','spons','plup','balok','alir','desis'],
    kendali:[
      {kode:'bentuk',jenis:'tekan',nama:'Jadi perahu',ikon:'perahu',warna:'#9a55d6',ubah(){if(S0.bentuk===S0.tuju&&pl.mode!=='pegang')ubahBentuk()}},
      {kode:'air',jenis:'tahan',nama:'Isi air',ikon:'tetes',warna:'#2f8fe0',ubah:ya=>{S0.air=ya}},
      {kode:'udara',jenis:'tahan',nama:'Isi udara',ikon:'udara',warna:'#f0a030',ubah:ya=>{S0.udara=ya}}],
    benda:{
      kayu:{seret:true,ikut:true,titik:()=>pos3(B.kayu),pin:()=>tanda(B.kayu,-.5),r:.44,
        // Irisan kayu: pipa-pipa kecil berdinding tipis, dan isinya udara.
        lensa(K){K.latar('#b9793f','#8f5526')
          const S=.27,letak=[];for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const x=(i+(j&1)*.5)*S,y=j*S*.87;if(hypot(x,y)<1.12)letak.push([x,y,abs(x-.42)<.15?.74:1])}
          // Satu jalur sel lebih sempit dan berdinding tebal, seperti garis tahun di kayu.
          K.rakit(r=>{for(const [x,y,s] of letak)r.pasang('mainan',tabung(.122,.122,.02,{sisi:18,r:0}).rotateX(PI/2),{x,y,z:-.08,s,...K.nyala('#a9dcf2',.32)}).pasang('mainan',cincin(.124,.02,{sisi:18,ruas:6}).translate(0,-.02,0).rotateX(PI/2),{x,y,s,...K.nyala(s<1?'#b8743a':'#e9b979',.14)})})
          K.butir({n:letak.length*3,r:.021,sisi:8,warna:'#ffffff',terang:.75,mula(b,i,a){const q=letak[i%letak.length];b.px=q[0];b.py=q[1];b.j=.085*q[2]*sqrt(a());b.f=a()*TAU;b.l=.6+a()*1.1;b.z=-.02},gerak(b,dt,t){b.x=b.px+b.j*sin(t*b.l*1.3+b.f);b.y=b.py+b.j*cos(t*b.l+b.f*2)}})}},
      batu:{seret:true,ikut:true,titik:()=>pos3(B.batu),pin:()=>tanda(B.batu,tegak?0:.85),r:.32,
        // Butiran mineral yang rapat. Udara memantul di luarnya karena tidak ada celah untuk masuk.
        lensa(K){K.latar('#e3f4fb','#6b5f5a')
          const w=['#9aa3ad','#b9bfc6','#7f8791','#d9c3b4','#c7a89a','#59616b','#aab1ba'],muka=x=>.34+.06*sin(x*4+1)
          K.rakit(r=>{for(const q of petak(K.acak,.27,.006,1.25)){if(q.y>muka(q.x))continue;r.pasang('mainan',pahat(q.p,.16,{r:.018}),{z:-.05+.05*K.acak(),warna:w[(K.acak()*7)|0],bahan:{kasar:.5}})}})
          K.butir({n:22,r:.055,warna:'#7cc9ee',terang:.5,mula(b,i,a){b.x=(a()-.5)*1.5;b.y=.55+a()*.4;b.z=.1;b.vx=(a()-.5)*.7;b.vy=-.3-.4*a()},gerak(b,dt){b.x+=b.vx*dt;b.y+=b.vy*dt;const m=muka(b.x)+.13;if(b.y<m){b.y=m;b.vy=abs(b.vy)}if(b.y>.97)b.vy=-abs(b.vy);if(abs(b.x)>.85)b.vx=-sign(b.x)*abs(b.vx)}})
          const k=K.pendar(0,0,.3,.3,{warna:'#ffffff',kuat:.35});K.tiap((dt,t)=>{k.position.set(.6*sin(t*.7),-.35+.3*sin(t*.9),.3)})}},
      apel:{seret:true,ikut:true,titik:()=>pos3(B.apel),pin:()=>tanda(B.apel,.25),r:.36,
        // Daging apel: dari empat petak, kira-kira satu berisi udara.
        lensa(K){K.latar('#fbeebb','#e2c873');const sel=petak(K.acak,.3,.014,1.15),rongga=[]
          K.rakit(r=>sel.forEach((q,i)=>{const kulit=q.x+q.y*.3>.78;if(!kulit&&i%4===1){rongga.push(q);r.pasang('mainan',pahat(q.p,.05,{r:.01}),{z:-.1,...K.nyala('#bfe9fb',.55)})}else r.pasang('mainan',pahat(q.p,.16,{r:.045,ruas:3}),{z:kulit?.03:0,...K.nyala(kulit?'#d8362a':['#fff3c0','#f8e6a0','#fbeeb4'][i%3],.16)})}))
          K.butir({n:rongga.length*5,r:.026,sisi:9,warna:'#3f9fd8',terang:.5,mula(b,i,a){const q=rongga[(i/5)|0];b.px=q.x;b.py=q.y;b.f=a()*TAU;b.l=.7+a();b.z=.02},gerak(b,dt,t){b.x=b.px+.075*sin(t*b.l*1.5+b.f);b.y=b.py+.075*cos(t*b.l*1.2+b.f*2)}})}},
      plastisin:{seret:true,ikut:true,titik:()=>pos3(pl),pin:()=>tanda(pl,.4),r:.42,
        // Plastisin yang sama banyak: bola mendesak sedikit air, perahu mendesak banyak air.
        lensa(K){K.latar('#f2fbff','#2f8fc9');const ungu=K.nyala('#9a55d6',.25),muka=.26
          const kapal=K.rakit(r=>r.pasang('mainan',pahat([[-.62,.34],[-.5,-.12],[-.3,-.3],[0,-.35],[.3,-.3],[.5,-.12],[.62,.34],[.52,.34],[.41,-.06],[.24,-.19],[0,-.23],[-.24,-.19],[-.41,-.06],[-.52,.34]],.34,{r:.03}),ungu),{x:.27,y:.16,s:.86})
          const gumpal=K.rakit(r=>r.pasang('mainan',bola(.17,{sisi:22}).translate(0,-.17,0),ungu),{x:-.56,y:-.3})
          K.rakit(r=>r.pasang('mainan',kotak(2.1,.02,.02,{r:0}),{y:muka,z:-.2,...K.nyala('#e8fbff',.8)}))
          const P5=[-.42,-.15,.12,.4].map((x,i)=>panah(K,.34,.075,'#ffb52e',{x:.27+x*.9,y:-.62,z:.15,rz:x*-.4})),kecil=panah(K,.16,.05,'#ffb52e',{x:-.56,y:-.7,z:.15})
          butirAir(K,{n:74,mula(b,i,a){b.x=(a()-.5)*1.9;b.y=-1+a()*(muka+.98);b.z=-.15+a()*.1;b.f=a()*TAU},gerak(b,dt,t,i){b.f+=dt*2*sin(t+i);b.x+=cos(b.f)*.2*dt;b.y+=sin(b.f)*.2*dt
            const dorong=(cx,cy,rx,ry)=>{const u=(b.x-cx)/rx,v=(b.y-cy)/ry,d=hypot(u,v);if(d<1){b.x=cx+u/d*rx;b.y=cy+v/d*ry}};dorong(.27,kapal.position.y+.17,.61,.55);dorong(-.56,gumpal.position.y,.24,.24);if(b.y>muka-.05)b.y=muka-.05;if(b.y<-.98)b.y=-.98;b.x=jepit(b.x,-.98,.98)}})
          K.tiap((dt,t)=>{kapal.position.y=.16+.025*sin(t*2.2);kapal.rotation.z=.03*sin(t*1.5);gumpal.position.y=-.3+.025*sin(t*1.1);kecil.position.y=gumpal.position.y-.4;P5.forEach((p,i)=>{p.scale.y=1+.16*sin(t*4-i*.5);p.position.y=-.62+.03*sin(t*4-i*.5)});kecil.scale.y=1+.16*sin(t*4)})}},
      selam:{seret:true,ikut:true,titik:()=>pos3(se).add(new Vector3(0,.02,0)),pin:()=>tanda(se,.75),r:.46,
        // Irisan badan kapal: ruang di antara dua dinding terisi air dari bawah, lalu didesak udara dari atas.
        lensa(K){K.latar('#8fd6f2','#1b6fae');const RL=.63,RD=.36,N=64,kuning=K.nyala('#ffc928',.25),g=K.rakit(r=>{
            const busur=(R,t,a0,a1)=>{const p=[];for(let i=0;i<=30;i++){const a=campur(a0,a1,i/30);p.push([R*cos(a),R*sin(a)])}for(let i=30;i>=0;i--){const a=campur(a0,a1,i/30);p.push([(R-t)*cos(a),(R-t)*sin(a)])}return p}
            for(const s of [0,1])r.pasang('mainan',pahat(busur(RL,.07,-PI/2+.17+s*(PI-.17),PI/2+s*(PI-.17)),.3,{r:.015}),kuning)
            r.pasang('mainan',pahat(busur(RD,.05,0,TAU-.001),.3,{r:.01}),kuning).pasang('mainan',tabung(RD-.04,RD-.04,.02,{sisi:30,r:0}).rotateX(PI/2),{z:-.16,...K.nyala('#ffdf9a',.35)})
            r.pasang('mainan',kotak(.34,.2,.3,{r:.06,ruas:3}),{y:RL-.04,...kuning}).pasang('mainan',kotak(.4,.05,.34,{r:.02}),{y:RL+.15,...K.nyala('#e2553d',.2)}).pasang('kuningan',tabung(.03,.03,.2,{sisi:12}),{x:.08,y:RL+.18})
            // Bangku, kemudi dan jendela di ruang kering.
            r.pasang('mainan',kotak(.22,.05,.1,{r:.02}),{x:-.02,y:-.2,...K.nyala('#3f83cf',.2)}).pasang('mainan',kotak(.05,.2,.1,{r:.02}),{x:-.13,y:-.2,rz:.12,...K.nyala('#3f83cf',.2)}).pasang('mainan',kotak(.05,.08,.08,{r:.015}),{x:-.02,y:-.27,...K.nyala('#3f83cf',.2)}).pasang('kuningan',cincin(.085,.016,{sisi:22,ruas:6}).translate(0,-.016,0).rotateX(PI/2),{y:.06,z:-.1}).pasang('kuningan',kotak(.16,.02,.02,{r:.005}),{y:.05,z:-.1}).pasang('kuningan',kotak(.02,.16,.02,{r:.005}),{y:-.02,z:-.1})
          })
          const isi=Array.from({length:N},()=>{const a=K.acak()*TAU,j=campur(RD+.055,RL-.125,K.acak());return [a,j]}).sort((a,b)=>a[1]*sin(a[0])-b[1]*sin(b[0]))
          const st={isi:0,y:.14},gerakan=(dasar,jalan)=>(b,dt,t,i)=>{const [x,y]=isi[i],k=lunak(0,1,jalan(i)),a=campur(dasar,dasar>0&&x>PI*1.5?x-TAU:dasar<0&&x>PI/2?x-TAU:x,k),j=campur(RL-.1,y,k);b.s=min(1,k*2);b.x=j*cos(a);b.y=j*sin(a)+st.y+.008*sin(t*6+i)}
          K.butir({n:N,r:.07,warna:'#1f7fe0',terang:.45,mula(b){b.z=.02;b.s=0},gerak:gerakan(-PI/2,i=>jepit((st.isi*1.12-i/N)*7))})
          K.butir({n:N,r:.045,warna:'#f4fbff',terang:.4,mula(b){b.z=.02;b.s=0},gerak:gerakan(PI/2,i=>jepit(1-(st.isi*1.12-i/N)*7-.15))})
          K.butir({n:16,r:.03,warna:'#dff6ff',terang:.4,mula(b,i,a){b.x=(a()-.5)*1.9;b.y=(a()-.5)*2;b.z=-.3;b.v=.15+.2*a()},gerak(b,dt){b.y+=b.v*dt;if(b.y>1)b.y=-1}})
          K.tiap((dt,t)=>{const f=(t%9)/9;st.isi=lunak(.02,.36,f)-lunak(.5,.86,f);st.y=dekati(st.y,campur(.08,-.3,st.isi),1.6,dt);g.position.y=st.y})}},
      air:{titik:new Vector3(0,DASAR+W*.5,DEPAN),pin:()=>new Vector3(-L/2+.16,DASAR+W*.42,Z+DL/2),r:.8,
        // Tekanan datang dari segala arah. Makin dalam makin kuat, jadi dorongan dari bawah menang.
        lensa(K){K.latar('#c9f0fb','#2784bf')
          const b0=K.rakit(r=>r.pasang('mainan',bola(.27,{sisi:28}).translate(0,-.27,0),{...K.nyala('#ef5a3c',.2)}).pasang('mainan',cincin(.262,.022,{sisi:34,ruas:8}).translate(0,-.022,0),K.nyala('#fff6e4',.3)))
          const A=Array.from({length:10},(_,i)=>{const a=TAU*i/10+PI/2,d=.5-.5*sin(a),l=.16+.3*d;return {g:panah(K,l,.05+.035*d,d>.6?'#ffb52e':'#fff1c9',{x:0,y:0,z:.1,rz:a+PI/2}),a,l,d}})
          butirAir(K,{n:70,r:.05,warna:'#4db3e2',mula(b,i,a){b.x=(a()-.5)*1.9;b.y=(a()-.5)*1.9;b.z=-.2;const f=a()*TAU,v=.35+.3*a();b.vx=cos(f)*v;b.vy=sin(f)*v},gerak(b,dt){b.x+=b.vx*dt;b.y+=b.vy*dt;let d=hypot(b.x,b.y),k=b.vx*b.x+b.vy*b.y;if(d>.96&&k>0){b.vx-=2*k*b.x/d/d;b.vy-=2*k*b.y/d/d}const y=b.y-b0.position.y;d=hypot(b.x,y);k=b.vx*b.x+b.vy*y;if(d<.33&&k<0){b.vx-=2*k*b.x/d/d;b.vy-=2*k*y/d/d}}})
          K.tiap((dt,t)=>{const y=.05*sin(t*1.8)+.05;b0.position.y=y;b0.rotation.z=.12*sin(t*1.1);A.forEach((p,i)=>{const s=1+.13*sin(t*5+i*1.3),j=.31+p.l*s;p.g.scale.set(1,s,1);p.g.position.set(cos(p.a)*j,y+sin(p.a)*j,.1)})})}}},
    misi:[
      {siap(){S0.mulai=M.waktu;for(const k of ['kayu','batu'])pulang(B[k])},cek:()=>diAir('kayu')&&diAir('batu')&&B.kayu.lama>1.8&&B.batu.lama>1.2&&B.batu.y<DASAR+B.batu.h+.02,
        langkah(){for(const [k,x] of [['kayu',-.5],['batu',.46]])if(!diAir(k))return B[k].mode==='meja'?seret(B[k],x):null;return null},titik:()=>new Vector3(0,MUKA+.1,Z)},
      {siap(){S0.mulai=M.waktu;if(S0.tuju)ubahBentuk()},cek:()=>S0.bentuk===1&&diAir('plastisin')&&!pl.penuh&&pl.f>.1&&pl.f<.95&&pl.lama>1.7,
        langkah(){
          if(S0.bentuk!==S0.tuju||pl.mode==='lompat')return null
          if(!S0.tuju)return {tekan:'bentuk'}
          return pl.mode==='meja'||pl.penuh?seret(pl,.1):null
        },titik:()=>new Vector3(pl.x,MUKA+.1,Z)},
      {siap(){S0.selamDasar=false;S0.isi=min(S0.isi,.1);S0.naik=0},cek:()=>S0.selamDasar&&S0.naik>.9,
        langkah:()=>!S0.selamDasar?(S0.isi<.97?{tahan:'air',lama:1500}:null):S0.isi>.03?{tahan:'udara',lama:1500}:null,titik:()=>new Vector3(0,MUKA+.2,Z)}],
    tiap(dt,t){
      if(P.misi!==S0.misi)aturMisi()
      // Sebelum misi kedua, bola plastisin diperlihatkan tenggelam lebih dulu.
      if(S0.misi===1&&!S0.contoh){S0.contoh=true;if(!S0.tuju&&pl.mode==='meja')masuk(pl,.25)}
      const isi0=S0.isi
      if(S0.air)S0.isi=min(1,S0.isi+dt/1.9);if(S0.udara)S0.isi=max(0,S0.isi-dt/1.9)
      const pindah=S0.isi!==isi0,cos0=cos(se.rz)
      if(pindah&&acak()<dt*26){if(S0.udara)gelembungi(se.x+(acak()-.5)*.4,se.y-.33*se.besar,se.z+.05,1,.04,1.15);else gelembungi(se.x+.02,se.y+.26*se.besar,se.z+.05,1,.05,.8)}
      P.dengung('alir',S0.air&&pindah,{kuat:.35,laju:1.15});P.dengung('desis',S0.udara&&pindah,{kuat:.28})
      isiTangki(S0.isi)
      se.rho=campur(.63,1.45,S0.isi);se.seret=3.4;se.besar=dekati(se.besar,se.tujuBesar,2.4,dt);se.hb=.35*se.besar;se.atas=.3*se.besar;se.w=.46*se.besar
      if(se.mode==='air'&&S0.misi>=2)se.vx+=(se.tujuX-se.x)*dt*1.1
      for(const n of [0,1]){const d=dt/2;for(const b of Object.values(B))if(b.mode==='air')renang(b,d)}
      // Benda sejajar yang bersinggungan saling mendorong.
      const A=['kayu','batu','apel','plastisin'].map(k=>B[k]).filter(b=>b.mode==='air')
      for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],wa=a===pl?campur(R0,PA,S0.bentuk):a.w,wb=b===pl?campur(R0,PA,S0.bentuk):b.w,s=wa+wb+.02-abs(a.x-b.x);if(s>0&&abs(a.y-b.y)<puncak(a)+puncak(b)){const k=sign(b.x-a.x)||1;a.vx-=k*s*9*dt;b.vx+=k*s*9*dt;a.x-=k*s*dt*2;b.x+=k*s*dt*2}}
      pl.w=campur(R0,PA,S0.bentuk)
      // Perahu yang ditekan sampai bibirnya terendam akan kemasukan air.
      if(S0.bentuk===1&&pl.dalam&&pl.mode==='pegang'){
        const bibir=pl.y+PH*.5
        if(!pl.penuh&&bibir<MUKA-.02){pl.penuh=true;gelembungi(pl.x,pl.y+.1,pl.z,12,.25,1.3);P.main('plup',{kuat:.4});tutup.visible=false}
        if(pl.penuh&&pl.y-PH*.5>MUKA){pl.penuh=false;tutup.visible=true;cipratan(pl.x,pl.z,.5,.3)}
      }
      if(pl.mode==='meja'&&pl.penuh){pl.penuh=false}
      if(S0.bentuk===1)tutup.visible=!pl.penuh
      for(const b of Object.values(B)){
        if(b.mode==='meja'){b.rz=dekati(b.rz,0,6,dt);b.y=.03+puncak(b)}
        // Sentuhan yang dibatalkan peramban memulangkan grupnya tanpa memanggil lepas; anggap bendanya dilepas di tempat terakhir.
        if(b.mode==='pegang'&&hypot(b.g.position.x-b.x,b.g.position.y-b.y)>.02){lurus(b,b.x,b.y,b.z);jatuhkan(b)}
        if(b.mode==='pegang'){b.f=jepit((MUKA-(b.y-b.h))/(2*b.h));b.rz=dekati(b.rz,.06*sin(t*3),5,dt);b.v=0}
        b.g.position.set(b.x,b.y,b.z);b.g.rotation.z=b.rz;b.g.rotation.y=b===pl?.3*S0.bentuk*(b.mode==='meja'?1:.3):b===B.batu?.4:b===se?-.12:.1
      }
      badan.scale.setScalar(se.besar);baling.rotation.x+=dt*(2+abs(se.v)*26+(pindah?9:0));lampu.atur({kuat:.2+.08*sin(t*2)})
      const sentuhDasar=se.y<DASAR+se.hb+.03
      if(se.mode==='air'&&sentuhDasar&&S0.isi>.5)S0.selamDasar=true
      S0.naik=S0.selamDasar&&se.mode==='air'&&se.f<.8&&abs(se.v)<.12?S0.naik+dt:0
      if((t%3.2)<dt)toleh(P,pos3(S0.misi===2?se:pl.mode==='air'?pl:B.kayu))
      // Riak, garis air, gelembung, tetes.
      S0.gelora=dekati(S0.gelora,.16,1.1,dt);air.atur({gelora:S0.gelora})
      for(const r of riakan)if(r.w>0){r.z+=dt;if(r.z>3)r.w=0}
      Object.values(B).forEach((b,i)=>{const di=b.f>.02&&b.f<.98&&(b.mode==='air'||b.mode==='pegang'&&b.dalam);garis[i].set(b.x,b.z,di?b.w*(b===se?.86:1):-1,(b===pl?campur(R0,PB,S0.bentuk):b.d)*(b===se?se.besar:1))})
      if(acak()<dt*3.2)gelembungi(-L/2+.24,DASAR+.06,Z-.3,1,.03,.6)
      let n=0
      for(const b of G)if(b.a){b.v=dekati(b.v,.42+.3*b.u,4,dt);b.y+=b.v*dt;b.x+=.1*sin(t*6+b.f)*dt;if(b.y>MUKA-.01){b.a=false;if(b.u>.9)riaki(b.x,b.z,.22)}else gel.atur(n++,{x:b.x,y:b.y,z:b.z,s:b.u,sy:b.u*(.9+.1*sin(t*9+b.f))})}
      gel.mesh.count=n;gel.tuntas();n=0
      for(const b of C)if(b.a){b.vy-=5.2*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(abs(b.x)>L/2-.06)b.vx*=-.3,b.x=sign(b.x)*(L/2-.06);if(abs(b.z-Z)>DL/2-.06)b.vz*=-.3,b.z=Z+sign(b.z-Z)*(DL/2-.06);if(b.y<MUKA&&b.vy<0){b.a=false;if(n%3===0)riaki(b.x,b.z,.2)}else tetes.atur(n++,{x:b.x,y:b.y,z:b.z,s:b.u,sy:b.u*(1+min(.7,abs(b.vy)*.3))})}
      tetes.mesh.count=n;tetes.tuntas()
    },
    bebas(){P.atur('bentuk',{sembunyi:false})}}
}
