// Jantung Pompa: papan peraga kaca. Tiap denyut mendorong semua sel tepat satu langkah, dan kedua sisi jantung bekerja bersamaan.
// Papannya dilihat dari depan, jadi sisi kanan jantung ada di kiri gambar.
import {CatmullRomCurve3,Color,Mesh,PlaneGeometry,ShaderMaterial,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {buatRobot} from '../robot.mjs'
import {banyak,cahaya,campur,dekati,duduk,jepit,lunak,meja,toleh} from './alat.mjs'

const {PI,sin,cos,abs,max,min,hypot,atan2,sqrt,exp,round}=Math
// Di ponsel pendek kalimat misinya empat baris, jadi papannya diberi ruang lebih di atas.
const puncak=()=>innerHeight<640?3.3:2.98
export const panggung=({tegak})=>meja('B',{titik:tegak?[[-1.1,.03,.95],[1.1,.03,.95],[-1.1,puncak(),0],[1.1,puncak(),0]]:[[-3.05,.03,.4],[3.1,.03,.4],[-2.7,2.02,0],[2.85,2.02,0]],angkat:tegak?12:10,pusat:[0,tegak?1.4:1.2,0]})

const BIRU='#3f74e6',MERAH='#f23a32',KRIM='#ffeec2',OKSIGEN='#7fe6ff',ARANG='#7d8496'
const mulus=(t,n)=>new CatmullRomCurve3(t.map(([x,y])=>new Vector3(x,y,0)),true,'centripetal').getSpacedPoints(n).slice(0,-1).map(p=>[p.x,p.y])
// Bentuk jantung terpotong: garis luar, lalu rongga kanan (kiri gambar) dan rongga kiri (kanan gambar).
const LUAR=[[-.3,.43],[-.5,.36],[-.58,.18],[-.56,-.04],[-.48,-.26],[-.32,-.46],[-.08,-.61],[.12,-.68],[.3,-.55],[.46,-.32],[.56,-.06],[.58,.18],[.5,.37],[.3,.44],[0,.42]]
const KANAN=[[-.475,.2],[-.44,.3],[-.33,.355],[-.22,.31],[-.195,.18],[-.21,.08],[-.245,.02],[-.235,-.06],[-.195,-.11],[-.15,-.06],[-.145,.1],[-.145,.34],[-.09,.395],[-.035,.34],[-.035,.1],[-.035,-.2],[-.05,-.4],[-.11,-.49],[-.23,-.42],[-.36,-.27],[-.43,-.1],[-.425,.02],[-.465,.1]]
const KIRI=[[.475,.2],[.44,.3],[.33,.35],[.22,.31],[.195,.18],[.21,.08],[.235,.02],[.225,-.06],[.19,-.1],[.15,-.06],[.145,.1],[.145,.34],[.09,.395],[.035,.34],[.035,.1],[.04,-.2],[.06,-.42],[.12,-.53],[.21,-.43],[.32,-.27],[.385,-.1],[.395,.02],[.46,.1]]
/** Pusat empat ruang: serambi kanan, bilik kanan, serambi kiri, bilik kiri. Angka ketiga jangkauan remasannya. */
const RUANG=[[-.33,.2,.34],[-.24,-.2,.5],[.33,.2,.34],[.22,-.22,.5]]
/** Daun katup: engsel x,y, arah ke tengah, panjang, sudut menutup, sudut membuka, jenis 0 serambi-bilik atau 1 pembuluh. */
const DAUN=[[-.425,.02,1,.098,-.2,-1.35,0],[-.245,.02,-1,.098,-.2,-1.35,0],[.235,.02,1,.088,-.2,-1.35,0],[.395,.02,-1,.088,-.2,-1.35,0],[-.145,.1,1,.064,.5,1.42,1],[-.035,.1,-1,.064,.5,1.42,1],[.035,.1,1,.064,.5,1.42,1],[.145,.1,-1,.064,.5,1.42,1]]
// Batas bagian jalur dalam satuan denyut. Kedua serambi persis satu denyut, jadi isinya selalu pindah utuh ke bilik.
const BATAS=[0,1,2.1,3,4,4.8,5.8,6.9,8.2,9.1,10],PUTAR=10,TUKAR_PARU=3.5,TUKAR_OTOT=8.65
const isiSerambi=q=>q<1||q>=4.8&&q<5.8
/** Jari-jari gerombolan sel di tiap bagian jalur. */
const LEBAR=[[0,.02],[.45,.095],[1,.05],[1.55,.08],[2.1,.018],[2.5,.034],[4.7,.034],[4.8,.02],[5.25,.095],[5.8,.045],[6.35,.07],[6.9,.018],[7.3,.034],[9.9,.034],[10,.02]]
const lebar=q=>{let i=0;while(i<LEBAR.length-2&&LEBAR[i+1][0]<q)i++;const [a,x]=LEBAR[i],[b,y]=LEBAR[i+1];return campur(x,y,jepit((q-a)/(b-a)))}
/** Sel darah merah: pipih, cekung di kedua sisinya, menghadap +z. */
const cakram=(r,sisi=12)=>bubut([[0,-.1],[.38,-.14],[.72,-.28],[1,-.1],[1,.1],[.72,.28],[.38,.14],[0,.1]].map(([x,y])=>[x*r,y*r]),{sisi}).rotateX(PI/2)

export function bangun(P){
  const {D,M,tegak}=P,acak=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91)
  duduk(P,tegak?{}:{x:2.5,y:.02,z:-.78})
  const H=tegak?[0,1.43]:[0,1.09],HS=1.12,h=(x,y,z=0)=>[H[0]+x*HS,H[1]+y*HS,z],RP=.08,HALUS=.062 // pembuluh di paru-paru dan otot lebih halus
  const PARU=tegak?[0,2.45]:[-1.36,1.14],OTOT=tegak?[0,.43]:[1.3,.95]
  // --- Jalur darah: dua putaran yang hanya berbeda paru-parunya. v=-1 paru kiri gambar, v=1 paru kanan gambar. ---
  const bagian=v=>{
    const p=(x,y,z=0)=>[PARU[0]+v*x,PARU[1]+y,z],[ox,oy]=OTOT
    const serambiKanan=[h(-.47,.24),h(-.37,.22),h(-.335,.11)],bilikKanan=[h(-.335,.02),h(-.34,-.14),h(-.25,-.33),h(-.11,-.36),h(-.09,-.1)],serambiKiri=[h(.33,.2),h(.318,.11)],bilikKiri=[h(.315,.02),h(.3,-.14),h(.2,-.35),h(.11,-.38),h(.09,-.1)]
    return tegak?[
      serambiKanan,bilikKanan,[h(-.09,.1),h(-.09,.34),h(-.09,.58),v<0?[-.17,2.21,.02]:[-.02,2.21,.02]],
      [p(.3,-.18,.03),p(.43,.05,.05),p(.63,.02,.05),p(.66,-.2,.05)],[p(.47,-.33,0),...(v<0?[[-.27,2.03,-.17],[.1,2,-.19]]:[[.43,2.01,-.15]]),h(.34,.44,-.1)],
      [h(.34,.35),...serambiKiri],bilikKiri,[h(.09,.1),h(.09,.34),h(.11,.49,.02),[.3,2.04,.09],[.68,1.99,.1],[.93,1.78,.03],[.97,1.3],[.95,.72]],
      [[.66,oy,.05],[.34,oy+.06,.14],[0,oy,.16],[-.34,oy-.06,.14]],[[-.66,oy,.05],[-.95,.72],[-.97,1.3],[-.88,1.63],h(-.6,.24)]]
    :[
      serambiKanan,bilikKanan,[h(-.09,.1),h(-.09,.34),h(-.11,.5),[-.36,1.79,.02],[-.8,1.75,.06]],
      [p(.1,.36,.08),p(.3,.3,.07),p(.42,.02,.06),p(.34,-.22,.06)],[p(.13,-.33,.05),[-1.2,.62,.02],[-.84,.6,-.15],[-.3,1.02,-.22],[.16,1.5,-.21],h(.34,.47,-.1)],
      [h(.34,.35),...serambiKiri],bilikKiri,[h(.09,.1),h(.09,.34),h(.11,.5,.02),[.42,1.79,.08],[.86,1.78,.08],[1.2,1.62,.02]],
      [[ox,oy+.5,.05],[ox-.06,oy+.24,.14],[ox,oy,.16],[ox+.06,oy-.24,.14]],[[ox,oy-.5,.05],[1.06,.23],[.3,.215],[-.56,.225],[-.82,.42,.04],[-.84,.98,.04],h(-.62,.24,.01)]]
  }
  const RUAS=60,N=PUTAR*RUAS,jalur=[-1,1].map(v=>{
    const b=bagian(v),t=b.flat().map(p=>new Vector3(...p)),k=new CatmullRomCurve3(t,true,'centripetal'),data=new Float32Array((N+1)*3),n=t.length;let awal=0
    b.forEach((s,i)=>{
      const a=awal/n,z=(awal+=s.length)/n,titik=[],jauh=[0];for(let j=0;j<=80;j++){titik.push(k.getPoint(campur(a,z,j/80)%1));if(j)jauh.push(jauh[j-1]+titik[j].distanceTo(titik[j-1]))}
      let c=0;for(let q=round(BATAS[i]*RUAS);q<=round(BATAS[i+1]*RUAS);q++){const u=jepit((q/RUAS-BATAS[i])/(BATAS[i+1]-BATAS[i]))*jauh[80];while(c<79&&jauh[c+1]<u)c++;titik[c].clone().lerp(titik[c+1],jepit((u-jauh[c])/(jauh[c+1]-jauh[c]||1))).toArray(data,q*3)}
    })
    return data
  })
  /** Titik jalur v di letak q. */
  const di=(v,q,ke)=>{const d=jalur[v],x=jepit(q,0,PUTAR)*RUAS,i=min(N-1,x|0),f=x-i;return ke.set(campur(d[i*3],d[i*3+3],f),campur(d[i*3+1],d[i*3+4],f),campur(d[i*3+2],d[i*3+5],f))}
  const potong=(v,a,b)=>{const n=max(3,round((b-a)*26));return Array.from({length:n+1},(_,i)=>di(v,campur(a,b,i/n),new Vector3()))}

  // --- Papan peraga ---
  const [L,T,BX]=tegak?[2.22,2.9,0]:[3.82,1.94,-.15]
  P.rakit(r=>{
    r.pasang('mainan',kotak(L-.1,T-.1,.05,{r:.02}),{y:.05,warna:'#1d4a58'}).pasang('mainan',kotak(L-.2,.012,.02,{r:0}),{y:.2+T*.42,z:.02,warna:'#1d4a58'})
    for(const s of [-1,1])r.pasang('kayu',kotak(.09,T,.12,{r:.03}),{x:s*(L/2-.045),warna:'#c58a4d'}).pasang('kayu',kotak(.16,.07,.5,{r:.03}),{x:s*(L/2-.16),y:-.045,warna:'#a8612f'})
    for(const y of [0,T-.09])r.pasang('kayu',kotak(L,.09,.125,{r:.03}),{y,warna:'#c58a4d'})
    for(const x of [-1,1])for(const y of [.045,T-.045])r.pasang('kuningan',bola(.026,{sisi:12,pipih:.6}).translate(0,-.012,0).rotateX(PI/2),{x:x*(L/2-.045),y,z:.062})
  },{x:BX,y:.06,z:-.3})

  // --- Pipa kaca: biru ke paru-paru dan dari otot, merah sebaliknya; berganti bertahap di tempat oksigennya berpindah ---
  const warnaPipa=q=>new Color(BIRU).lerp(new Color(MERAH),oksigen(q)),oksigen=q=>lunak(TUKAR_PARU-.3,TUKAR_PARU+.3,q)*(1-lunak(TUKAR_OTOT-.3,TUKAR_OTOT+.3,q))
  const atasJantung=q0=>{let q=q0;while(di(1,q,w).y<h(0,.4)[1])q+=.02;return q},w=new Vector3(),w2=new Vector3(),keluarKanan=atasJantung(2.1),keluarKiri=atasJantung(6.9)
  P.rakit(r=>{
    const pipa=(v,a,b,n=1,j=RP)=>{for(let i=0;i<n;i++){const t=potong(v,campur(a,b,i/n),campur(a,b,(i+1)/n));r.pasang('kaca',tali(t,{r:j,sisi:10,ruas:round(t.length*1.25)}),{warna:'#'+warnaPipa(campur(a,b,(i+.5)/n)).getHexString(),bahan:{kaca:[.3,.95],tanpaBayang:true}})}}
    pipa(1,keluarKanan,2.72);for(const v of [0,1]){pipa(v,2.72,3.06);pipa(v,3.02,3.2,1,HALUS);pipa(v,3.2,3.8,6,HALUS);pipa(v,3.8,4.0,1,HALUS);pipa(v,3.96,4.66)}
    pipa(1,keluarKiri,8.24);pipa(1,8.2,8.35,1,HALUS);pipa(1,8.35,8.95,6,HALUS);pipa(1,8.95,9.1,1,HALUS);pipa(1,9.06,tegak?9.9:9.93)
    const gelang=(v,q)=>{di(v,q-.03,w2);di(v,q+.03,w);r.pasang('kuningan',cincin(RP+.012,.016,{sisi:20,ruas:6}).translate(0,-.016,0),{bahan:{tanpaBayang:true},x:(w.x+w2.x)/2,y:(w.y+w2.y)/2,z:(w.z+w2.z)/2,rz:atan2(w.y-w2.y,w.x-w2.x)-PI/2})}
    for(const q of [keluarKanan+.02,keluarKiri+.02,tegak?9.88:9.9,...(tegak?[7.75,8.08,9.28,9.55]:[7.5,7.85,9.28,9.42,9.58,9.74])])gelang(1,q)
  })

  // --- Jantung: dindingnya benar-benar bergeser ke arah ruang yang sedang meremas ---
  const jantung=P.rakit(r=>r.pasang('mainan',pahat(mulus(LUAR,50),.22,{lubang:[mulus(KANAN,54),mulus(KIRI,54)],r:.022,ruas:2}),{warna:'#dc3d45',bahan:{kasar:.32,pancar:'#a81728',terang:.22}}).pasang('mainan',pahat(mulus(LUAR,50),.05,{r:.01}),{z:-.1,warna:'#8e2034'})
    .pasang('polos',pahat(mulus(KANAN,54),.02,{r:0}),{z:-.062,warna:'#9dbcff',bahan:{kasar:.6}}).pasang('polos',pahat(mulus(KIRI,54),.02,{r:0}),{z:-.062,warna:'#ffb9a8',bahan:{kasar:.6}}),{x:H[0],y:H[1],s:HS})
  const remas=[0,0,0,0],berat=(x,y,[cx,cy,j])=>{const k=max(0,1-hypot(x-cx,y-cy)/j);return k*k*(3-2*k)}
  /** Geseran titik jantung (x,y) oleh remasan keempat ruang, ditulis ke o. */
  const geserRuang=(x,y,o)=>{let a=0,b=0;for(let k=0;k<4;k++){const c=RUANG[k],g=remas[k]*berat(x,y,c);a+=(c[0]-x)*g;b+=(c[1]-y)*g}o.x=a;o.y=b;return o}
  const lunakkan=[];jantung.traverse(m=>{
    if(!m.isMesh)return;const a=m.geometry.attributes.position,n=a.count,asal=a.array.slice(),g=new Float32Array(n*8)
    for(let i=0;i<n;i++)for(let k=0;k<4;k++){const x=asal[i*3],y=asal[i*3+1],b=berat(x,y,RUANG[k]);g[i*8+k*2]=(RUANG[k][0]-x)*b;g[i*8+k*2+1]=(RUANG[k][1]-y)*b}
    m.frustumCulled=false;lunakkan.push(()=>{const p=a.array,[A,B,C,E]=remas;for(let i=0,j=0,l=0;i<n;i++,j+=3,l+=8){p[j]=asal[j]+A*g[l]+B*g[l+2]+C*g[l+4]+E*g[l+6];p[j+1]=asal[j+1]+A*g[l+1]+B*g[l+3]+C*g[l+5]+E*g[l+7]}a.needsUpdate=true})
  })
  const daun=banyak(P,{n:8,bentuk:kotak(1,.03,.17,{r:.008}).translate(.5,-.015,0),warna:KRIM,kasar:.4,pancar:'#ffcf7a',terang:.45,induk:jantung})

  // --- Paru-paru kaca dengan cabang napas di dalamnya ---
  const LOBUS=[[.2,.27],[.1,.38],[-.05,.37],[-.19,.2],[-.275,-.05],[-.3,-.3],[-.22,-.38],[-.04,-.32],[.13,-.31],[.235,-.33],[.25,-.12],[.215,.1]],TAKIK=[[.2,.27],[.1,.38],[-.05,.37],[-.19,.2],[-.275,-.05],[-.3,-.3],[-.22,-.38],[-.04,-.33],[.1,-.34],[.16,-.24],[.14,-.1],[.215,.08]]
  const CP=tegak?.5:.3,UP=tegak?1:.94,paru=[-1,1].map(v=>P.rakit(r=>{
    const s=p=>p.map(([x,y])=>[x*-v,y])
    r.pasang('kaca',pahat(mulus(v<0?LOBUS:s(TAKIK),38),.26,{r:.1,ruas:3}),{z:-.01,warna:'#ff9db4',bahan:{kaca:[.26,.85],tanpaBayang:true,pancar:'#ff7f9d',terang:.25}})
    const akar=[v*-.2,.1,-.05],cabang=[[v*-.05,.2],[v*.06,.05],[v*.02,-.16],[v*.14,-.2],[v*-.1,-.2],[v*.02,.28]]
    for(const [x,y] of cabang){r.pasang('mainan',tali([akar,[(akar[0]+x)/2,(akar[1]+y)/2+.02,-.07],[x,y,-.06]],{r:.014,sisi:6,ruas:6}),{warna:'#ffd9c2',bahan:{tanpaBayang:true}});for(let i=0;i<4;i++){const a=i*1.6+x*9;r.pasang('mainan',bola(.036,{sisi:7}).translate(0,-.036,0),{x:x+.035*cos(a),y:y+.035*sin(a),z:-.06+.02*(i%2),warna:i%2?'#ffb0bf':'#ff95aa',bahan:{tanpaBayang:true}})}}
  },{x:PARU[0]+v*CP,y:PARU[1],s:UP}))
  const NAPAS=[-1,1].map(v=>new CatmullRomCurve3((tegak?[[0,.48],[0,.3],[v*.12,.2],[v*.3,.1],[v*.48,.1]]:[[0,.74],[0,.52],[v*.06,.42],[v*.11,.12],[v*.28,.05]]).map(([x,y])=>new Vector3(PARU[0]+x,PARU[1]+y,-.1))))
  P.rakit(r=>{
    for(const k of NAPAS)r.pasang('mainan',tali(k.getPoints(16).slice(0,15),{r:.036,sisi:10,ruas:16,lancip:.6}),{warna:'#ffe3cf'})
    for(let i=0;i<4;i++){const p=NAPAS[0].getPoint(i*.085);r.pasang('mainan',cincin(.038,.011,{sisi:18,ruas:6}),{x:p.x,y:p.y-.03,z:p.z,warna:'#f4b79c'})}
  })

  // --- Otot: seikat serat yang memendek dan menggembung ---
  const otot=P.rakit(r=>{
    for(let i=0;i<10;i++){const a=i*2.4,j=.17*sqrt((i+.5)/10),y=j*cos(a),z=j*sin(a)*.7;r.pasang('mainan',tali([[-.56,y*.3,z*.3],[-.34,y*.82,z*.82],[0,y*1.12,z*1.12],[.34,y*.82,z*.82],[.56,y*.3,z*.3]],{r:.05,sisi:8,ruas:14}),{warna:i%2?'#e9796b':'#dd6659',bahan:{kasar:.5,pancar:'#b93a34',terang:.18,tanpaBayang:true}})}
    for(const s of [-1,1])r.pasang('mainan',bola(.085,{sisi:16}).translate(0,-.085,0),{x:s*.58,sx:1.3,sy:.8,sz:.7,warna:'#fff0d0',bahan:{kasar:.5,pancar:'#b93a34',terang:.18,tanpaBayang:true}}).pasang('mainan',tali([[s*.62,0,0],[s*.72,0,0]],{r:.03,sisi:8,ruas:4}),{warna:'#fff0d0',bahan:{kasar:.5,pancar:'#b93a34',terang:.18,tanpaBayang:true}})
  },{x:OTOT[0],y:OTOT[1],z:-.06,rz:tegak?0:PI/2})

  // --- Sel darah, oksigen yang berpindah, dan udara napas ---
  const NS=60,BAHAN_SEL={bahan:'polos',kasar:.35,pancar:'#5a2030',terang:.25},sel=banyak(P,{n:NS,bentuk:cakram(.056,10),...BAHAN_SEL}),selTanda=banyak(P,{n:1,bentuk:cakram(.074,26),...BAHAN_SEL}),butir=Array.from({length:NS},(_,i)=>({q:(i+.5)/NS*PUTAR+(acak()-.5)*.06,v:i%2,a:acak()*TAU,j:sqrt(acak()),z:acak()-.5,f:acak()*TAU}))
  const PENANDA=.5,tanda=P.rakit(r=>r.pasang('kuningan',cincin(.084,.017,{sisi:24,ruas:7}).translate(0,-.017,0).rotateX(PI/2),{bahan:{pancar:'#ffc83a',terang:.9,tanpaBayang:true}}))
  const sinar=cahaya(P,[0,0,0],.2,{warna:'#ffd55e',kuat:.8})
  const lompat=banyak(P,{n:22,bentuk:bola(.022,{sisi:8}).translate(0,-.022,0),bahan:'polos',warna:OKSIGEN,pancar:'#4fd4ff',terang:.7}),udara=banyak(P,{n:12,bentuk:bola(.019,{sisi:8}).translate(0,-.019,0),bahan:'polos',warna:OKSIGEN,pancar:'#8fb0c0',terang:.5})

  // --- Monitor: garis denyut menyapu dari kiri ke kanan, angkanya denyut tiap menit ---
  const MP=tegak?[0,.03,.82]:[-2.5,.03,.34],MS=tegak?1:1.3,monitor=P.rakit(r=>{
    r.pasang('mainan',kotak(.74,.38,.12,{r:.045,ruas:3}),{y:.05,warna:'#f4ead6'}).pasang('mainan',kotak(.66,.3,.02,{r:.02}),{y:.09,z:.055,warna:'#12303b'}).pasang('mainan',kotak(.3,.05,.22,{r:.02}),{warna:'#e2a23c'})
  },{x:MP[0],y:MP[1],z:MP[2],s:MS,rx:-.1})
  const data=new Float32Array(160),uLayar={uD:{value:data},uK:{value:0}},layar=new Mesh(new PlaneGeometry(.38,.25),new ShaderMaterial({toneMapped:false,uniforms:uLayar,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;uniform vec4 uD[40];uniform float uK;
      float nilai(int i){i=clamp(i,0,159);return .3+.52*uD[i/4][i%4];}
      void main(){vec2 p=vec2(vUv.x*1.52,vUv.y);float x=vUv.x*159.;int i=int(x);float d=9.;
        for(int j=-3;j<=3;j++){vec2 a=vec2(float(i+j)/159.*1.52,nilai(i+j)),b=vec2(float(i+j+1)/159.*1.52,nilai(i+j+1)),e=b-a;d=min(d,length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.,1.)));}
        float umur=fract((uK-vUv.x)+1.),celah=smoothstep(.93,.99,umur),g=(smoothstep(.022,.012,d)+.5*exp(-d*26.))*(1.-celah)*(1.-.65*umur);
        vec2 k=abs(fract(p*8.)-.5);vec3 c=vec3(.02,.075,.09)+vec3(.01,.05,.05)*smoothstep(.46,.5,max(k.x,k.y));
        gl_FragColor=vec4(c+vec3(.35,1.,.62)*g+vec3(.7,1.,.8)*exp(-abs(umur)*90.)*.25,1.);}`}))
  layar.position.set(-.13,.245,.079);layar.userData.tanpaPeta=true;monitor.add(layar);M.simpanBuang(()=>layar.material.dispose())
  const angka=P.tulis('0',[.198,.215,.085],{induk:monitor,tinggi:.125,warna:'#9dffc4'}),hati=P.rakit(r=>r.pasang('polos',pahat(mulus([[0,.06],[.05,.1],[.095,.06],[.06,-.02],[0,-.08],[-.06,-.02],[-.095,.06],[-.05,.1]],30),.02,{r:.006}),{warna:'#ff5a5a',bahan:{pancar:'#ff2f3a',terang:.8,tanpaBayang:true}}),{x:.19,y:.33,z:.085,s:.42},monitor)

  // --- Bantal, lintasan lari, dan robotnya ---
  const TB=tegak?[-.73,.03,.82]:[2.16,.03,.12],TL=tegak?[.73,.03,.82]:[2.86,.03,.12],SR=tegak?1:1.12
  P.rakit(r=>r.pasang('kayu',kotak(.62,.05,.34,{r:.02}),{warna:'#a8612f'}).pasang('kain',kotak(.58,.06,.31,{r:.03,ruas:3}),{y:.045,warna:'#7fb7e8'}).pasang('kain',kotak(.16,.07,.27,{r:.035,ruas:3}),{x:-.2,y:.09,warna:'#fff4e0'}),{x:TB[0],y:TB[1],z:TB[2],s:SR})
  const lintasan=P.rakit(r=>{
    r.pasang('mainan',kotak(.64,.07,.34,{r:.03,ruas:3}),{warna:'#e2a23c'}).pasang('mainan',kotak(.56,.012,.24,{r:.004}),{y:.066,warna:'#26414f'}).pasang('mainan',kotak(.06,.34,.05,{r:.02}),{x:-.29,y:.05,z:-.13,warna:'#e9f1f4'}).pasang('mainan',kotak(.05,.1,.28,{r:.02}),{x:-.29,y:.34,rz:.3,warna:'#2f8fc4'})
  },{x:TL[0],y:TL[1],z:TL[2],s:SR}),garis=banyak(P,{n:6,bentuk:kotak(.018,.004,.22,{r:0}),warna:'#9fc3cf',induk:lintasan})
  const BESAR=.42*SR,robot=buatRobot(M,{polos:D.polos,besar:BESAR,warna:'#58ab9a',aksen:'#f3b83a'});D.isi.add(robot);robot.traverse(x=>{x.castShadow=false})
  const TIDUR=new Vector3(TB[0]+.27*SR,TB[1]+.215*SR,TB[2]),LARI=new Vector3(TL[0]+.03,TL[1]+.078*SR,TL[2]),wajah=robot.userData.kepala.children[1]
  robot.position.copy(TIDUR);robot.rotation.set(0,0,PI/2)

  // --- Keadaan ---
  const z={n:0,f:0,jalan:false,antre:0,oto:false,tuas:0,lari:0,bpm:0,tampil:-1,lalu:-9,lama:0,napas:0,bantal:true,pindah:false,seret:false,k:0,n0:0,lambat:1,sembunyi:false,sapu:0,lamaDalam:0,deg:0}
  const LAMBAT=70,CEPAT=165,sasaran=()=>LAMBAT+(CEPAT-LAMBAT)*z.tuas/100
  const mulaiDenyut=()=>{z.jalan=true;z.f=0;z.bunyi=false;const t=M.waktu;if(!z.oto){const d=t-z.lalu;z.bpm=d<2.5?60/max(.3,d):0;z.lalu=t}}
  const pompa=()=>{if(!z.jalan)mulaiDenyut();else z.antre=min(2,z.antre+1)}
  /** Pindahkan robot ke bantal atau lintasan, mengikuti tuas. */
  const pindahRobot=()=>{
    const a=robot.position.clone(),ra=robot.rotation.z,ya=robot.rotation.y,b=z.bantal?TIDUR:LARI;z.pindah=true;P.main('pegas',{kuat:.3,laju:1.2})
    M.gerak.dari(.55,(k,t)=>{robot.position.lerpVectors(a,b,k);robot.position.y+=.34*sin(t*PI);robot.rotation.z=campur(ra,z.bantal?PI/2:0,k);robot.rotation.y=campur(ya,z.bantal?0:-PI/2,k)},{atas:robot}).then(()=>{z.pindah=false;P.main('taruh',{kuat:.3})})
  }
  const aturTuas=(n,paksa)=>{z.tuas=n;const b=n<8;if(b!==z.bantal||paksa){z.bantal=b;if(!z.seret)pindahRobot()}}
  P.seret(robot,{bidang:'layar',jangkau:70,jika:()=>z.oto&&!z.pindah,batas(p){p.y=max(TB[1]+.08,min(p.y,1.1));p.z=TB[2];return p},mulai(){z.seret=true},
    gerak(p){robot.position.copy(p);const k=jepit((p.x-TIDUR.x)/(LARI.x-TIDUR.x)*1.6);robot.rotation.z=campur(PI/2,0,k);robot.rotation.y=campur(0,-PI/2,k)},
    lepas(p){z.seret=false;const n=abs(p.x-LARI.x)<abs(p.x-TB[0])?100:0;P.atur('tuas',{nilai:n});aturTuas(n,true)}})
  const tampil=(...ya)=>{for(const k of ['pompa','tuas'])P.atur(k,{sembunyi:!ya.includes(k)})}
  const letakTanda=new Vector3(),geser={x:0,y:0},warna=new Color(),biru=new Color(BIRU),merah=new Color(MERAH)
  const A=f=>lunak(.02,.37,f),B=f=>lunak(.42,.84,f)
  /** Letak sel: selama satu denyut, isi serambi pindah dulu ke bilik, lalu sisanya terdorong bersamaan. */
  const letak=(q0,f)=>{const q=(q0+z.n)%PUTAR;return (q+(isiSerambi(q)?A(f):B(f)))%PUTAR}
  const taruhSel=(q,v,ke,ox,oy,oz)=>{di(v,q,ke);const l=lebar(q);ke.x+=ox*l;ke.y+=oy*l;ke.z+=oz*(l>.05?.07:.03);if(q<2.3||q>4.75&&q<7.1){geserRuang((ke.x-H[0])/HS,(ke.y-H[1])/HS,geser);ke.x+=geser.x*HS;ke.y+=geser.y*HS}return ke}

  const S={
    bunyi:['jantung','pegas','gelas'],
    kendali:[
      {kode:'pompa',jenis:'tekan',nama:'Pompa',ikon:'hati',warna:'#e0453f',ubah:pompa},
      {kode:'tuas',jenis:'geser',nama:'Tidur atau berlari',kiri:'tidur',kanan:'lari',min:0,maks:100,nilai:0,warna:'#e0453f',ubah:n=>aturTuas(n)}],
    benda:{
      jantung:{g:jantung,titik:new Vector3(H[0],H[1]-.1*HS,.1),r:tegak?.66:.72,pin:()=>new Vector3(...(tegak?h(-.5,.52,.1):h(-.5,-.5,.1))),lensa:kacaJantung},
      katup:{titik:new Vector3(...h(.315,.02,.1)),r:.34,angkat:6,pin:()=>new Vector3(...h(.67,-.06,.1)),lihat(){z.lambat=.45},usai(){z.lambat=1},lensa:kacaKatup},
      paru:{g:paru,titik:new Vector3(PARU[0],PARU[1]+.02,.1),r:tegak?.74:.66,pin:()=>tegak?new Vector3(.93,2.76,.1):new Vector3(PARU[0]-.52,1.62,.1),lensa:kacaParu},
      pembuluh:{titik:tegak?new Vector3(.9,1.6,.05):new Vector3(.84,1.72,.1),r:.42,pin:()=>tegak?new Vector3(.95,.86,.1):new Vector3(.66,1.56,.1),lensa:kacaPembuluh},
      sel:{titik:()=>letakTanda.clone(),r:.3,angkat:6,ikut:true,halus:true,pin:()=>new Vector3(letakTanda.x+.13,letakTanda.y+.13,.15),lihat(){z.lambat=.35},usai(){z.lambat=1},lensa:kacaSel},
      otot:{g:otot,titik:new Vector3(OTOT[0],OTOT[1],.1),r:.6,pin:()=>tegak?new Vector3(-.6,.74,.1):new Vector3(1.55,1.25,.1),lensa:kacaOtot}},
    misi:[
      {siap(){tampil('pompa');z.oto=false;z.n0=z.n},cek:()=>z.n-z.n0>=PUTAR,langkah:()=>z.antre<2?{tekan:'pompa'}:null,titik:h(0,.2,.2)},
      {siap(){tampil('tuas');z.oto=true;P.atur('tuas',{nilai:0});aturTuas(0);z.lama=0},cek:()=>z.lama>2.4,langkah:()=>z.tuas<92?{geser:'tuas',ke:100}:null,titik:[MP[0],MP[1]+.3,MP[2]]},
      {siap(){tampil('tuas');z.oto=true;P.sudahDalam=null;z.lamaDalam=0},cek:()=>z.lamaDalam>1.6,langkah:()=>P.fokus==='katup'?P.sudahDalam==='katup'?null:{dalam:true}:{lihat:'katup'},titik:h(.315,.02,.2)}],
    bebas(){tampil('pompa','tuas');z.oto=true},
    tiap(dt,t){
      const d=min(dt,.05)
      // Denyut.
      const target=sasaran();if(z.oto)z.bpm=dekati(z.bpm<50?LAMBAT:z.bpm,target,1.6,d);else if(t-z.lalu>2.6)z.bpm=0
      if(z.oto&&!z.jalan)mulaiDenyut()
      if(z.jalan){
        const lama=z.oto?60/z.bpm/(1+.8*z.antre):.82/(1+.55*z.antre);z.f+=d/lama*(z.sembunyi&&z.lambat<.4?1.6:z.lambat)
        if(!z.bunyi&&z.f>.38){z.bunyi=true;P.main('jantung',{kuat:z.oto?.3:.55,laju:z.bpm>115?1.5:1.1})}
        if(z.f>=1){z.n++;z.jalan=false;const sisa=z.f-1;if(z.antre){z.antre--;mulaiDenyut()}else if(z.oto){mulaiDenyut();z.f=min(sisa,.1)}else z.f=0}
      }
      const f=z.jalan?z.f:0,a=A(f),b=B(f),lepas=lunak(.86,1,f)
      // Serambi mengempis saat isinya pindah, bilik menggembung lalu meremas kuat.
      remas[0]=remas[2]=-.05+.62*a*(1-b);remas[1]=remas[3]=-.06-.16*a*(1-lunak(.4,.5,f))+.8*lunak(.4,.66,f)*(1-lepas);for(const g of lunakkan)g()
      const buka=[lunak(.0,.08,f)*(1-lunak(.33,.4,f)),lunak(.41,.5,f)*(1-lunak(.8,.87,f))]
      for(let i=0;i<8;i++){const [x,y,s,l,tutup,terbuka,jenis]=DAUN[i],k=campur(tutup,terbuka,z.jalan?buka[jenis]:0);geserRuang(x,y,geser);daun.atur(i,{x:x+geser.x,y:y+geser.y,z:0,ry:s<0?PI:0,rz:k,sx:l,sy:1,sz:1})}daun.tuntas()
      // Sel penanda dulu, lalu sel lain yang memberi jalan di sekelilingnya.
      const qt=letak(PENANDA,f);z.sembunyi=!tegak&&qt>4.2&&qt<4.85;taruhSel(qt,1,letakTanda,0,0,0);letakTanda.z+=.035;tanda.position.copy(letakTanda);tanda.rotation.set(.35*sin(qt*2.2),.35*cos(qt*1.7),0);warna.copy(biru).lerp(merah,oksigen(qt));selTanda.mesh.instanceColor.setXYZ(0,warna.r,warna.g,warna.b);selTanda.mesh.instanceColor.needsUpdate=true;selTanda.atur(0,{x:letakTanda.x,y:letakTanda.y,z:letakTanda.z,rx:tanda.rotation.x,ry:tanda.rotation.y});selTanda.tuntas();sinar.mesh.position.copy(letakTanda);sinar.mesh.position.z-=.06;sinar.atur({kuat:.55+.2*sin(t*3),r:.2+.02*sin(t*3)})
      const ic=sel.mesh.instanceColor
      for(let i=0;i<NS;i++){const c=butir[i],q=letak(c.q,f),o=oksigen(q),putar=q*2.4+c.f;taruhSel(q,c.v,w,c.j*cos(c.a),c.j*sin(c.a),c.z);const jx=w.x-letakTanda.x,jy=w.y-letakTanda.y,jj=hypot(jx,jy);if(jj<.13&&q<7.1&&(q<2.1||q>4.8)){const k=.13/max(.01,jj);w.x=letakTanda.x+jx*k;w.y=letakTanda.y+jy*k;w.z-=.06}warna.copy(biru).lerp(merah,o);ic.setXYZ(i,warna.r,warna.g,warna.b);sel.atur(i,{x:w.x,y:w.y,z:w.z,rx:.75*sin(putar),ry:.75*cos(putar*.8),s:1})}sel.tuntas()
      ic.needsUpdate=true
      // Napas dan udara.
      z.napas+=d*campur(.24,.72,z.lari);const np=z.napas%1,masuk=lunak(0,.42,np),keluar=lunak(.5,.94,np),isi=masuk-keluar
      paru.forEach((g,i)=>{g.scale.set(UP*(1+.1*isi),UP*(1+.075*isi),UP*(1+.14*isi))})
      for(let i=0;i<12;i++){const ya=np<.5,u=ya?masuk*1.5-(i>>1)*.1:1.25-keluar*1.6+(i>>1)*.07;if(u>0&&u<1){NAPAS[i&1].getPoint(u,w);udara.atur(i,{x:w.x+.014*sin(i*4),y:w.y,z:.0,s:lunak(0,.1,u)*(1-lunak(.85,1,u))})}else udara.atur(i,{s:0});udara.warnai(i,ya?OKSIGEN:ARANG)}udara.tuntas()
      // Oksigen melompat masuk ke sel di paru-paru, lalu keluar dari sel ke serat otot.
      const maju=z.n+b
      for(let i=0;i<22;i++){const pr=i<12,k=(maju*(.9+.02*i)+i*.37)%1,g=sin(k*PI);if(pr){di(i&1,3.28+.44*((i>>1)+.5)/6,w);const s=i&1?1:-1;w2.set(PARU[0]+s*CP,PARU[1]+.02,0).sub(w).multiplyScalar(.62*(1-k)).add(w)}else{di(1,8.38+.54*(i-11.5)/10,w);w2.copy(w);if(tegak)w2.y+=(i&1?1:-1)*.1*k;else w2.x+=(i&1?1:-1)*.1*k;w2.z-=.05*k}
        lompat.atur(i,{x:w2.x,y:w2.y,z:w2.z+.07,s:g*(z.jalan?1:.0+.6)})}lompat.tuntas()
      // Otot, lintasan dan robot.
      z.lari=dekati(z.lari,z.bantal||z.seret?0:.25+.75*z.tuas/100,4,d);const irama=campur(.8,3.1,z.lari);z.k+=d*irama*(z.lari>.02?1:0)
      const kerut=z.lari*(.5+.5*sin(z.k*TAU))+.06*(1-z.lari)*(.5+.5*sin(t*1.4));otot.scale.set(1-.1*kerut,1+.24*kerut,1+.24*kerut)
      for(let i=0;i<6;i++){const x=((i/6+z.k*.55)%1)*.54-.27;garis.atur(i,{x,y:.078,z:0,s:1,sx:min(1,(.27-abs(x))*40)})}garis.tuntas()
      if(!z.pindah&&!z.seret){if(z.bantal){robot.position.y=TIDUR.y+.006*sin(t*1.7);robot.userData.atur({bahu:[[-30,6],[-40,0]],siku:[-50,-60],paha:[-22,-34],lutut:[34,46]})}else langkahRobot(z.k,z.lari)}
      else robot.userData.atur({bahu:[[-10,70],[-10,70]],siku:[-30,-30],paha:[-26,-8],lutut:[30,20]})
      const tidur=z.bantal&&!z.seret&&!z.pindah;wajah.scale.y=dekati(wajah.scale.y,tidur?.22:1,8,d);wajah.position.y=.145*(1-wajah.scale.y)
      // Monitor.
      z.sapu+=d/3.2;const lalu=z.iSapu??0,kini=(z.sapu%1)*160|0;for(let i=lalu;i!==kini;i=(i+1)%160){const j=(i+1)%160;data[j]=z.jalan?garisDenyut(campur(z.fLalu<f?z.fLalu:0,f,((j-lalu+160)%160)/max(1,(kini-lalu+160)%160))):0}z.iSapu=kini;z.fLalu=f;uLayar.uK.value=z.sapu%1
      const n=round(z.oto&&abs(z.bpm-target)<1.5?target:z.bpm);if(n!==z.tampil&&(t-(z.ganti||0)>.16)){z.tampil=n;z.ganti=t;angka.ganti(String(n))}
      hati.scale.setScalar(.42*(1+.45*lunak(.38,.46,f)*(1-lunak(.5,.8,f))))
      z.lama=z.oto&&z.bpm>150&&!z.bantal?z.lama+dt:0
      z.lamaDalam=P.sudahDalam==='katup'&&P.fokus==='katup'?z.lamaDalam+dt:0
      if(!z.oto&&z.jalan)toleh(P,letakTanda)
    }}
  function langkahRobot(k,l){const c=sin(k*PI*2),e=cos(k*PI*2),g=campur(22,46,l);robot.position.y=LARI.y+.03*l*abs(c);robot.userData.atur({badan:campur(3,12,l),paha:[g*c-8*l,-g*c-8*l],lutut:[10+campur(16,62,l)*max(0,e),10+campur(16,62,l)*max(0,-e)],bahu:[[-g*c,4],[g*c,4]],siku:[campur(-14,-82,l),campur(-14,-82,l)]})}
  const lonceng=(x,c,s)=>exp(-(((x-c)/s)**2)),garisDenyut=f=>.13*lonceng(f,.14,.05)-.16*lonceng(f,.355,.02)+lonceng(f,.4,.026)-.26*lonceng(f,.45,.025)+.24*lonceng(f,.7,.07)

  // --- Kaca pembesar ---
  /** Membesarkan tulisan tanpa merusak perbandingan lebarnya. */
  const besarkan=(g,k)=>{g.userData.asal??=g.scale.clone();g.scale.copy(g.userData.asal).multiplyScalar(max(.001,k))}
  /** Empat ruang dari dekat: dua serambi menerima dari atas, lalu dua bilik mendorong keluar lewat saluran tengah. */
  function kacaJantung(K){
    K.latar('#e85a5c','#b32739')
    const rongga=[[.34,1.3],[.34,.76],[.23,.6],[.23,.36],[.31,.2],[.3,.06],[.23,-.05],[.175,.06],[.17,1.3],[.05,1.3],[.05,-.3],[.1,-.62],[.28,-.76],[.5,-.62],[.63,-.28],[.59,.02],[.51,.18],[.64,.34],[.67,.58],[.55,.76],[.55,1.3]]
    K.rakit(r=>{for(const s of [-1,1]){const t=mulus(rongga.map(([x,y])=>[s*x,y]),70);r.pasang('mainan',pahat(t,.03,{r:0}),{z:-.2,...K.nyala(s<0?'#a9c8ff':'#ffd0c0',.35)}).pasang('mainan',tali([...t,t[0]].map(([x,y])=>[x,y,0]),{r:.035,sisi:8,ruas:110}),{z:-.16,...K.nyala('#ff8f88',.25)})}})
    const denyut=t=>t*.5%1,isi=[[.44,.5,.22],[.35,-.3,.34]].flatMap(([x,y,j])=>[-1,1].map(s=>K.rakit(r=>r.pasang('mainan',bola(1,{sisi:24}).translate(0,-1,0),{sx:j,sy:j*1.12,sz:.05,...K.nyala(s<0?'#6f9bf2':'#ff7d6f',.4)}),{x:s*x,y,z:-.15})))
    for(const jenis of [0,1])K.butir({n:4,r:.1,bentuk:kotak(jenis?.07:.115,.042,.2,{r:.01}).translate(jenis?.035:.0575,-.021,0),warna:KRIM,terang:.4,mula(b,i){b.sisi=i&1?1:-1;b.tengah=i&2?-1:1;b.k=jenis;b.r0=jenis?.06:.1;b.z=.06},
      gerak(b,dt,t){const u=denyut(t),buka=b.k?lunak(.48,.56,u)*(1-lunak(.84,.92,u)):lunak(.02,.1,u)*(1-lunak(.38,.45,u)),x=b.k?.11:.405;b.x=b.sisi*(x-b.tengah*b.r0);b.y=b.k?.16:.14;b.ry=b.tengah*b.sisi<0?PI:0;b.rz=b.k?campur(.5,1.4,buka):campur(-.2,-1.3,buka)}})
    const jejak=[[.44,1.15],[.44,.5],[.35,-.3],[.35,-.3],[.15,-.3],[.11,.25],[.11,1.15]]
    K.butir({n:30,r:.05,bentuk:cakram(.062,14),warna:'#ffffff',pancar:'#5a2030',mula(b,i,a){b.sisi=i%2?1:-1;b.warna=i%2?MERAH:BIRU;b.k=i%3;b.o=a()-.5;b.p=a()-.5;b.f=a()*9},
      // Tahap 0 masuk serambi, 1 turun ke bilik, 2 keluar. Serambi terisi lagi selagi bilik meremas.
      gerak(b,dt,t){const u=denyut(t),n=Math.floor(t*.5),q=(b.k+n)%3,e=q===1?lunak(.04,.42,u):lunak(.5,.9,u),lebih=.22*b.o;let x,y,l=.28
        if(q===0){x=.44;y=campur(1.25+b.p*.3,.5,e)}else if(q===1){x=campur(.44,.35,e);y=campur(.5,-.3,e);l=campur(.28+.06*e,.05,lunak(0,.25,e)*(1-lunak(.72,1,e)))}else{const k=jepit(e*1.25-lebih*.5)*5+1;const i=min(5,k|0),[x0,y0]=jejak[i],[x1,y1]=jejak[min(6,i+1)];x=campur(x0,x1,k-i);y=campur(y0,y1,k-i);l=k<3?.34:.05}
        b.x=dekati(b.x,b.sisi*x+b.o*l,16,dt);b.y=dekati(b.y,y+b.p*l,16,dt);if(q===0&&u<.5)b.y=1.25;b.z=.02;b.rx=.6*sin(t+b.f);b.ry=.6*cos(t+b.f)}})
    const papan=(teks,y,l)=>{K.rakit(r=>r.pasang('mainan',kotak(l,.17,.03,{r:.014}),K.nyala('#fff3dc',.3)),{y:y-.085,z:.28});return K.tulis(teks,[0,y,.36],{tinggi:.115,warna:'#8e2034'})},atas=papan('serambi',.5,.56),bawah=papan('bilik',-.3,.36)
    K.tiap((_,t)=>{const u=denyut(t),a=lunak(.04,.4,u)*(1-lunak(.5,.9,u)),b=lunak(.48,.62,u)*(1-lunak(.84,1,u));isi.forEach((g,i)=>g.scale.setScalar(i<2?1-.42*a:.84+.16*a-.34*b));besarkan(atas,1+.1*a);besarkan(bawah,1+.16*b)})
  }
  /** Katup menutup dengan hentakan: gelombang bunyinya menyebar dan sel di bawahnya tertahan. */
  function kacaKatup(K){
    K.latar('#ffe1da','#e98f88')
    K.rakit(r=>{for(const s of [-1,1])r.pasang('mainan',pahat(mulus([[s*.5,1.3],[s*.62,.5],[s*.44,.06],[s*.72,-.35],[s*.74,-1.3],[s*1.5,-1.3],[s*1.5,1.3]],50),.4,{r:.06,ruas:3}),{z:-.1,...K.nyala('#dc3d45',.3)})})
    const daun=[-1,1].map(s=>K.rakit(r=>r.pasang('mainan',tali([[0,0,0],[.16,-.035,0],[.34,-.05,0],[.47,-.02,0]],{r:.05,sisi:10,ruas:12}),{sz:3,...K.nyala(KRIM,.35)}),{x:s*.46,y:.08,ry:s>0?PI:0}))
    const cincinBunyi=[0,1,2,3,4,5].map(()=>{const g=K.rakit(r=>r.pasang('mainan',cincin(1,.022,{sisi:44,ruas:6}).rotateX(PI/2),{...K.nyala('#ffffff',.5)}),{y:.05,z:.24});g.visible=false;return g}),kata=[K.tulis('deg',[0,.56,.36],{tinggi:.28,warna:'#8e1f30'}),K.tulis('deg',[0,-.5,.36],{tinggi:.28,warna:'#8e1f30'})]
    let buka=0;const T=2.2,fasa=t=>(t/T)%1
    K.tiap((_,t)=>{const u=fasa(t);buka=lunak(0,.1,u)*(1-lunak(.44,.5,u));const getar=u>.5?.07*sin((u-.5)*120)*exp(-(u-.5)*26):0;daun.forEach((g,i)=>{g.rotation.z=-1.12*buka-.02+getar*(i?1:1)})
      kata.forEach((g,i)=>{const e=u-.5-i*.16,k=lunak(0,.03,e)*(1-lunak(.13,.3,e));g.visible=k>.01;besarkan(g,.7+.4*k)});cincinBunyi.forEach((g,i)=>{const e=(u-.5-(i/3|0)*.16-(i%3)*.035)/.3;g.visible=e>0&&e<1;if(g.visible){const s=.16+.72*e;g.scale.set(s,s,max(.01,1-e))}})})
    return K.butir({n:22,r:.1,bentuk:cakram(.105,16),warna:MERAH,pancar:'#a01626',mula(b,i,a){b.x0=(a()-.5)*.66;b.y=1.1-i*.1;b.f=a()*9;b.v=0;b.c=.75+.5*a();b.z=.02},
      gerak(b,dt,t){const lewat=b.y<-.12;b.v=dekati(b.v,buka>.5?1.5*b.c:lewat?.16*sin(t*5+b.f):b.y>.62?.3:.08*sin(t*4+b.f),9,dt);b.y-=b.v*dt;if(!lewat&&buka<.5&&b.y<.24)b.y=.24;if(b.y<-1.15){b.y=1.12;b.x0=(K.acak()-.5)*.66}const s=lunak(.5,0,abs(b.y-.02));b.x=b.x0*campur(1,.34,s);b.rx=.6*sin(t*1.3+b.f);b.ry=.6*cos(t*1.1+b.f)}})
  }
  /** Kantong udara berdinding tipis dengan pembuluh halus melingkari bawahnya. */
  function kacaParu(K){
    K.latar('#fff1f0','#f7b7c0')
    const kantong=[[0,.28,.58],[-.78,.56,.34],[.78,.56,.34]].map(([x,y,j])=>K.rakit(r=>r.pasang('kaca',bola(1,{sisi:36}).translate(0,-1,0),{sx:j,sy:j,sz:j*.6,warna:'#ff8fa8',bahan:{kaca:[.16,.95]}}),{x,y}))
    const busur=(u,j)=>[j*1.02*sin(u),.28-j*cos(u)*1.02]
    K.rakit(r=>r.pasang('kaca',tali(Array.from({length:15},(_,i)=>{const [x,y]=busur(-1.75+3.5*i/14,.76);return [x,y,0]}),{r:.14,sisi:16,ruas:40}),{warna:'#ff8f9a',bahan:{kaca:[.2,.8]}}))
    const warnaSel=new Color(),c1=new Color(BIRU),c2=new Color(MERAH),s=K.butir({n:11,r:.1,bentuk:cakram(.11,16),warna:'#ffffff',pancar:'#5a2030',mula(b,i){b.k=i/11},gerak(b,dt,t,i){b.k=(b.k+dt*.075)%1;const u=-1.75+3.5*b.k,[x,y]=busur(u,.76);b.x=x;b.y=y;b.z=.03;b.rx=.5*sin(t+i*2);b.ry=.5;b.rz=u;s?.mesh.setColorAt(i,warnaSel.copy(c1).lerp(c2,lunak(.36,.64,b.k)))}})
    K.tiap((_,t)=>{s.mesh.instanceColor.needsUpdate=true;const e=1+.05*sin(t*1.5);kantong.forEach(g=>g.scale.setScalar(e))})
    const lintas=(n,warna,keluar)=>K.butir({n,r:.036,warna,terang:.6,mula(b,i,a){b.k=i/n;b.u=(a()-.5)*1.7;b.r=a();b.f=a()*9},gerak(b,dt,t){b.k+=dt*.34;if(b.k>=1){b.k-=1;b.u=(K.acak()-.5)*1.7;b.r=K.acak()}const k=keluar?1-b.k:b.k,d=campur(.12+.3*b.r,.74,lunak(.1,.9,k));[b.x,b.y]=busur(b.u,d);b.x+=.03*sin(t*3+b.f);b.z=.16;b.s=lunak(0,.15,b.k)*(1-lunak(.85,1,b.k))}})
    lintas(20,OKSIGEN,false);lintas(9,ARANG,true)
    K.butir({n:16,r:.036,warna:OKSIGEN,terang:.6,mula(b,i,a){b.a=a()*TAU;b.j=.42*sqrt(a());b.f=a()*9},gerak(b,dt,t){b.x=b.j*cos(b.a+t*.3)+.03*sin(t*2+b.f);b.y=.3+b.j*.9*sin(b.a+t*.3);b.z=.1}})
  }
  /** Garis kuningan menyapu: di kiri warna gambar, di kanan warna darah sebenarnya. */
  function kacaPembuluh(K){
    K.latar('#fdeee6','#eab5a6')
    K.rakit(r=>r.pasang('kaca',tabung(.56,.56,2.2,{sisi:40,r:0}).rotateZ(PI/2),{x:1.1,warna:'#ff9a92',bahan:{kaca:[.14,.75]}}))
    const batas=K.rakit(r=>r.pasang('kuningan',tabung(.022,.022,1.2,{sisi:12}),{y:-.6}).pasang('kuningan',bola(.06,{sisi:14}).translate(0,-.06,0),{y:.6}).pasang('kuningan',bola(.06,{sisi:14}).translate(0,-.06,0),{y:-.6}),{z:.42})
    const c1=new Color(BIRU),c2=new Color('#b3182a'),s=K.butir({n:34,r:.12,bentuk:cakram(.13,16),warna:'#ffffff',pancar:'#40101c',mula(b,i,a){b.x=-1+2*a();b.y=(a()-.5)*.8;b.z=(a()-.5)*.3;b.f=a()*9;b.v=.3+.1*a()},gerak(b,dt,t,i){b.x+=b.v*dt;if(b.x>1.05)b.x=-1.05;b.rx=.8*sin(t*.9+b.f);b.ry=.8*cos(t*.7+b.f);s?.mesh.setColorAt(i,b.x<batas.position.x?c1:c2)}})
    const kiri=K.tulis('di gambar',[0,.73,.4],{tinggi:.14,warna:'#2450ab'}),kanan=K.tulis('sebenarnya',[0,-.73,.4],{tinggi:.14,warna:'#9c1526'})
    let mulai;K.tiap((_,t)=>{const x=campur(.1,-.98,lunak(1.5,4.5,t-(mulai??=t)));batas.position.x=x;s.mesh.instanceColor.needsUpdate=true;kiri.visible=x>-.55})
  }
  /** Satu sel besar, lalu kaca menjauh sampai tampak ratusan sel; yang tua digantikan sel baru. */
  function kacaSel(K){
    K.latar('#ffe6dc','#f0a08f');let mulai,zoom=7
    K.tiap((_,t)=>{mulai??=t;const u=t-mulai;zoom=campur(7,1,lunak(1.6,5.2,u))})
    const J=17,s=K.butir({n:175,r:.055,bentuk:cakram(.078,11),warna:MERAH,pancar:'#a01626',mula(b,i,a){const j=i?.085*sqrt(i*1.9):0,g=i*2.39996;b.x0=j*cos(g)*.72;b.y0=j*sin(g)*.72;b.z0=i?(a()-.5)*.3:0;b.f=i?a()*9:0;b.t=-9;b.a=a()},
      gerak(b,dt,t,i){const jauh=zoom**1.5;b.x=b.x0*jauh;b.y=b.y0*jauh;b.z=b.z0;const u=t-b.t;if(i%J===3&&zoom<1.05&&u>5+b.a*6)b.t=t;const k=u<1.2&&u>=0?abs(1-u/.6):1;b.s=i?min(zoom,7)*(hypot(b.x,b.y)>1.6?0:1)*max(.02,k):0;const e=i?1:.5;b.rx=e*sin(t*.8+b.f)-.2;b.ry=e*cos(t*.6+b.f)}})
    // Sel utama dibuat lebih halus karena tampil sangat besar.
    K.butir({n:1,r:.055,bentuk:bubut([[0,-.07],[.2,-.08],[.42,-.13],[.6,-.24],[.76,-.3],[.9,-.26],[.98,-.13],[1,0],[.98,.13],[.9,.26],[.76,.3],[.6,.24],[.42,.13],[.2,.08],[0,.07]].map(([x,y])=>[x*.078,y*.078]),{sisi:36}).rotateX(PI/2),warna:MERAH,pancar:'#a01626',terang:.2,gerak(b,dt,t){b.s=zoom;b.rx=-.3+.35*sin(t*.8);b.ry=.5*cos(t*.6)}})
    return s
  }
  /** Sel merah melepas oksigen ke serat otot, lalu karbon dioksida ikut aliran darah. */
  function kacaOtot(K){
    K.latar('#ffeadf','#efa793')
    const serat=K.rakit(r=>{for(let j=0;j<3;j++){r.pasang('mainan',tabung(.17,.17,2.3,{sisi:22,r:0}).rotateZ(PI/2),{x:1.15,y:-.24-j*.31,...K.nyala(j%2?'#e9796b':'#dd6659',.3)});for(let i=-7;i<=7;i++)r.pasang('mainan',tabung(.176,.176,.035,{sisi:22,r:0}).rotateZ(PI/2),{x:i*.15+(j%2)*.07,y:-.24-j*.31,...K.nyala('#b8453f',.3)})}})
    K.rakit(r=>r.pasang('kaca',tabung(.29,.29,2.2,{sisi:32,r:0}).rotateZ(PI/2),{x:1.1,y:.4,warna:'#ff9a92',bahan:{kaca:[.18,.8]}}))
    const c1=new Color(BIRU),c2=new Color(MERAH),c=new Color(),s=K.butir({n:9,r:.15,bentuk:cakram(.17,18),warna:'#ffffff',pancar:'#5a2030',mula(b,i){b.k=i/9},gerak(b,dt,t,i){b.k=(b.k+dt*.07)%1;b.x=-1.1+2.2*b.k;b.y=.4+.04*sin(t+i*2);b.rx=.5*sin(t*.8+i);b.ry=.5*cos(t*.7+i);s?.mesh.setColorAt(i,c.copy(c2).lerp(c1,lunak(.38,.66,b.k)))}})
    K.tiap((_,t)=>{s.mesh.instanceColor.needsUpdate=true;const e=.5+.5*sin(t*2.4);serat.scale.set(1-.12*e,1+.07*e,1)})
    K.butir({n:22,r:.042,warna:OKSIGEN,terang:.6,mula(b,i,a){b.k=i/22;b.x0=(a()-.6)*1.2;b.f=a()*9;b.d=a()},gerak(b,dt,t){b.k+=dt*.32;if(b.k>=1){b.k-=1;b.x0=(K.acak()-.6)*1.2;b.d=K.acak()}b.x=b.x0+.15*b.k+.03*sin(t*3+b.f);b.y=campur(.34,-.25-.6*b.d,lunak(0,1,b.k));b.z=.26;b.s=lunak(0,.12,b.k)*(1-lunak(.82,1,b.k))}})
    K.butir({n:14,r:.042,warna:ARANG,terang:.3,mula(b,i,a){b.k=i/14;b.x0=(a()-.5)*1.2;b.d=a()},gerak(b,dt,t){b.k+=dt*.24;if(b.k>=1){b.k-=1;b.x0=(K.acak()-.5)*1.2;b.d=K.acak()}const n=lunak(0,.55,b.k);b.x=b.x0+lunak(.5,1,b.k)*.9;b.y=campur(-.3-.5*b.d,.3+.18*b.d,n);b.z=.26;b.s=lunak(0,.12,b.k)*(1-lunak(.85,1,b.k))}})
  }
  return S
}
