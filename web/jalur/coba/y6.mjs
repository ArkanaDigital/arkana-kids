// Gunung Busa: soda kue dan cuka masuk lewat corong samping, habis bersamaan, dan gasnya keluar lewat mulut botol ke balon atau ke selang.
// Satu sendok tepat habis dengan satu tuang. Yang lebih sedikit menentukan banyaknya gas.
import {BufferGeometry,Color,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,Mesh,PlaneGeometry,ShaderMaterial,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,lengkungProfil,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {derauGLSL} from '../../petualangan/mesin/lukis.mjs'
import {pengacak} from '../../petualangan/logika.mjs'
import {banyak,cahaya,cairan,campur,dekati,duduk,gelembung,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {PI,cos,sin,abs,atan2,cbrt,hypot,max,min,sqrt}=Math
export const panggung=({tegak,rendah})=>meja('K',{titik:tegak?[[-1.1,.05,.95],[1.1,.05,.95],[-1.05,2.2,0],[1.05,2.2,0]]:[[-1.8,.03,.66],[1.8,.03,.66],[-1.8,rendah?2.08:2.2,-.3],[1.8,rendah?2.08:2.2,-.3]],angkat:tegak?19:rendah?12:15,pusat:[0,1.2,0]})

const PENUH=4,BESAR=2.9,R=.4,TINGGI=1.08,DASAR=.07,BZ=-.06,CORONG=[-.55,1.02],BAKI=.64
/** Jari-jari luar botol pada tinggi y. */
const badan=y=>y<.44?R:y<.82?campur(R,.108,lunak(.44,.82,y)):.108
const MULUT=new Vector3(0,DASAR+TINGGI,BZ)
const putih='#fffdf8',cuka='#f2a93b',sisa='#bfe6df'

/** Bidang nyala lilin: pangkal biru, tengah kuning, ujung jingga. uK 0..1 tingginya. */
function lidahApi(M,induk,l,t){
  const u={uWaktu:M.U.uWaktu,uK:{value:1}},bahan=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,uniforms:u,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;uniform float uWaktu,uK;void main(){
      vec2 p=vec2(vUv.x*2.-1.,vUv.y);p.x+=(.15*sin(uWaktu*4.6-p.y*5.)+.07*sin(uWaktu*11.3-p.y*9.))*p.y*p.y;
      float y=p.y/max(.001,uK*(.95+.05*sin(uWaktu*8.)));if(y>1.||uK<.02)discard;
      float w=1.12*pow(y,.44)*pow(1.-y,.78)*(.55+.45*uK),d=abs(p.x)/max(w,.001),a=smoothstep(1.,.7,d),i=smoothstep(1.,.12,d+.5*(y-.3));
      vec3 c=mix(vec3(1.,.3,.03),vec3(1.,.66,.13),smoothstep(.0,.45,i));c=mix(c,vec3(1.,.93,.62),smoothstep(.45,1.,i));
      float biru=smoothstep(.24,.03,y);c=mix(c,vec3(.12,.34,1.),biru*.85);gl_FragColor=vec4(c*1.5,a*mix(1.,.55,biru));}`})
  const m=new Mesh(new PlaneGeometry(1,1).translate(0,.5,0),bahan);m.scale.set(l,t,1);m.renderOrder=6;m.userData.tanpaPeta=true;induk.add(m)
  return {mesh:m,atur(k){u.uK.value=k;m.visible=k>.02},buang(){bahan.dispose()}}
}
/** Busa yang terlihat lewat kaca botol: sel gelembung di dinding, dari tinggi a sampai b. */
function busaBotol(P,induk){
  const titik=[[0,.012]];for(let i=0;i<=22;i++){const y=.012+(TINGGI-.03)*i/22;titik.push([badan(y)-.018,y])}titik.push([0,TINGGI-.018])
  const u={uA:{value:0},uB:{value:0},uG:{value:0},uMatahari:P.M.U.uMatahari},bahan=uTutup=>new ShaderMaterial({toneMapped:false,uniforms:{...u,uTutup:{value:uTutup}},
    vertexShader:'varying vec3 vL,vN;void main(){vL=position;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec3 vL,vN;uniform vec3 uMatahari;uniform float uA,uB,uG,uTutup;${derauGLSL}
      // Tiap sel digambar sebagai gelembung kecil yang diterangi dari kiri atas: x terang, y pinggir, z kilap.
      vec3 sel(vec2 q){vec2 c=floor(q),f=q-c,o;float d1=9.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.5+.3*(h2(c+g)*2.-1.)-f;float d=dot(r,r);if(d<d1){d1=d;o=r;}}
        vec2 n=-o*1.35;float z=sqrt(max(.05,1.-dot(n,n)));return vec3(.5+.5*dot(vec3(n,z),vec3(-.36,.6,.71)),smoothstep(.72,.4,sqrt(d1)),smoothstep(.15,.06,length(n-vec2(-.3,.4))));}
      void main(){float s=atan(vL.z,vL.x);if(uTutup<.5){float t=uB+.02*sin(s*5.+uG*2.)+.014*sin(s*11.-uG*3.);if(vL.y<uA-.004||vL.y>t)discard;}
        vec2 q=uTutup>.5?vL.xz*13.:vec2(s*4.4,vL.y*12.-uG);vec3 a=sel(q),b=sel(q*2.3+3.7);float l=(.74+.26*max(0.,dot(normalize(vN),uMatahari)))*mix(.8,1.,a.y*.6+.4*b.y)*mix(.74,1.05,a.x*.7+b.x*.3);
        gl_FragColor=vec4(mix(vec3(.6,.55,.86),vec3(1.,.985,.96),smoothstep(.5,.98,l))*(.8+.3*l)+a.z*.16,1.);}`})
  const m=new Mesh(bubut(titik,{sisi:36}),bahan(0)),atap=new Mesh(bola(1,{sisi:24,pipih:.34,busur:PI/2}).translate(0,-.34,0),bahan(1))
  for(const x of [m,atap]){x.userData.tanpaPeta=true;x.visible=false;induk.add(x);P.M.simpanBuang(()=>x.material.dispose())}
  return {atur(a,b,laju){u.uA.value=a;u.uB.value=b;u.uG.value+=laju;m.visible=atap.visible=b>a+.012;atap.position.y=b-.012;atap.scale.setScalar(badan(b)-.02)}}
}
/** Selang karet lentur: pipa di sepanjang lengkung Bezier yang dihitung ulang saat ujungnya bergerak. */
function selangLentur(P,{r=.03,ruas=34,sisi=9}={}){
  const n=(ruas+1)*sisi,g=new BufferGeometry(),p=new Float32BufferAttribute(new Float32Array(n*3),3),N=new Float32BufferAttribute(new Float32Array(n*3),3),uv=new Float32Array(n*2),ix=[]
  for(let i=0;i<=ruas;i++)for(let j=0;j<sisi;j++){uv[(i*sisi+j)*2]=i*.06;uv[(i*sisi+j)*2+1]=j/sisi*.2;if(i<ruas){const a=i*sisi+j,b=i*sisi+(j+1)%sisi;ix.push(a,b,a+sisi,b,b+sisi,a+sisi)}}
  p.setUsage(DynamicDrawUsage);N.setUsage(DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('normal',N);g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix)
  const m=new Mesh(g,P.M.bahan('kaca',{warna:'#7fd6c9',kaca:[.42,.95],kasar:.2}));m.frustumCulled=false;m.castShadow=true;m.renderOrder=6;m.userData.tanpaPeta=true;P.D.isi.add(m)
  const A=new Vector3(),B=new Vector3(),C=new Vector3(),D=new Vector3(),c=new Vector3(),t=new Vector3(),u=new Vector3(0,0,1),v=new Vector3()
  const di=(k,ke)=>{const q=1-k;return ke.set(0,0,0).addScaledVector(A,q*q*q).addScaledVector(B,3*q*q*k).addScaledVector(C,3*q*k*k).addScaledVector(D,k*k*k)}
  const arah=(k,ke)=>{const q=1-k;return ke.set(0,0,0).addScaledVector(A,-q*q).addScaledVector(B,q*q-2*q*k).addScaledVector(C,2*q*k-k*k).addScaledVector(D,k*k).normalize()}
  return {mesh:m,di,titik:[A,B,C,D],segar(){
    u.set(0,0,1)
    for(let i=0;i<=ruas;i++){
      const k=i/ruas;di(k,c);arah(k,t);u.addScaledVector(t,-u.dot(t)).normalize();v.crossVectors(t,u)
      for(let j=0;j<sisi;j++){const a=TAU*j/sisi,x=cos(a),y=sin(a),o=i*sisi+j;N.setXYZ(o,u.x*x+v.x*y,u.y*x+v.y*y,u.z*x+v.z*y);p.setXYZ(o,c.x+N.getX(o)*r,c.y+N.getY(o)*r,c.z+N.getZ(o)*r)}
    }
    p.needsUpdate=N.needsUpdate=true
  }}
}
/** Balon karet: terkulai saat kosong, membulat saat diisi. Mulutnya di y=0. */
function karetBalon(P,induk){
  const J=24,S=26,n=(J+1)*S,g=new BufferGeometry(),p=new Float32BufferAttribute(new Float32Array(n*3),3),uv=new Float32Array(n*2),ix=[]
  for(let i=0;i<=J;i++)for(let j=0;j<S;j++){uv[(i*S+j)*2]=j/S;uv[(i*S+j)*2+1]=i/J;if(i<J){const a=i*S+j,b=i*S+(j+1)%S;ix.push(a,a+S,b,b,a+S,b+S)}}
  p.setUsage(DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix)
  const m=new Mesh(g,P.M.bahan('mainan',{warna:'#f0452f',kasar:.3,timbul:.15,lapuk:[0,0,0,0],pancar:'#c2200f',terang:.22}));m.castShadow=true;m.frustumCulled=false;induk.add(m)
  return {mesh:m,atinggi:r=>.07+2.16*r,
    /** r jari-jari balon, goyang simpangan ke samping, pasang 0 tergeletak sampai 1 terpasang di mulut botol. */
    atur(r,goyang,pasang){
      const isi=lunak(.075,.2,r),H=campur(.32,2.16*r,isi),lentur=campur(campur(.25,2.2,pasang),0,isi)+goyang,mulut=campur(.5,1,pasang),badan=max(campur(.115,.075,pasang),r),gepeng=campur(campur(.42,.6,pasang),1,isi);let x=0,y=.07
      for(let i=0;i<=J;i++){
        const k=max(0,(i-4)/(J-4)),s=sqrt(max(0,1-((k-.57)/(k<.57?.63:.43))**2)),j=i<4?[.128,.132,.118,.082][i]*mulut:campur(.07*mulut,badan*s,lunak(0,.34,k)),f=lentur*k**.8
        if(i>4){x+=sin(f)*H/(J-4);y+=cos(f)*H/(J-4)}
        const y0=i<4?[0,.022,.04,.055][i]:y,px=i<4?0:x,c=i<4?1:cos(f),q=i<4?0:sin(f),pipih=campur(1,gepeng,lunak(0,.3,k)),riak=1+(1-isi)*.06*sin(k*11)
        for(let a=0;a<S;a++){const w=TAU*a/S-PI/2,u=j*cos(w)*riak*(pasang<1?campur(pipih,1,pasang):1),v=j*sin(w)*(pasang<1?campur(1,pipih,pasang):pipih);p.setXYZ(i*S+a,px+u*c,y0-u*q,v)}
      }
      p.needsUpdate=true;g.computeVertexNormals()
    }}
}
/** Lintasan busa yang tumpah: naik dari mulut, turun menyusuri leher dan badan botol, lalu melebar di baki. */
const lintas=(()=>{
  const t=[[0,TINGGI-.02],[.03,TINGGI+.05],[.1,TINGGI+.055],[.15,TINGGI],[.15,TINGGI-.08]];for(let y=.86;y>=.04;y-=.05)t.push([badan(y)+.012,y]);t.push([R+.05,.0],[R+.1,-.03],[BAKI-.06,-.035])
  const s=[0];for(let i=1;i<t.length;i++)s.push(s[i-1]+hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1]))
  return {panjang:s.at(-1),di(x,ke){let i=1;while(i<t.length-1&&s[i]<x)i++;const k=jepit((x-s[i-1])/(s[i]-s[i-1])),a=t[i-1],b=t[i],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);ke.r=a[0]+dx*k;ke.y=a[1]+dy*k;ke.nr=-dy/l;ke.ny=dx/l;return ke}}
})()

/** Molekul gas karbon dioksida di dalam kaca pembesar: satu karbon diapit dua oksigen. */
const gasCO2=(K,{r=.06,...o})=>{
  const c=K.butir({r,warna:'#4b5866',terang:.25,...o})
  K.butir({n:o.n*2,r:r*.95,warna:'#e8503e',terang:.35,gerak(b,_,t,i){const p=c.isi[i>>1],s=(i&1?1:-1)*r*1.5;b.x=p.x+s*cos(p.rz);b.y=p.y+s*sin(p.rz);b.z=p.z;b.s=p.s},mula(b){b.s=0}})
  return c
}
const pantul=(b,dt,x0,y0,j)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;const dx=b.x-x0,dy=b.y-y0,d=hypot(dx,dy);if(d>j){const nx=dx/d,ny=dy/d,k=b.vx*nx+b.vy*ny;if(k>0){b.vx-=2*k*nx;b.vy-=2*k*ny}b.x=x0+nx*j;b.y=y0+ny*j;return true}}

export function bangun(P){
  const {D,M,tegak}=P,acak=pengacak(613)
  duduk(P)
  const T=tegak?{soda:[-.84,.03,.68],cuka:[-.96,.03,-.2],lilin:[.91,.03,.2],balon:[.6,.03,.82]}:{soda:[-1.2,.03,.16],cuka:[-1.58,.03,-.1],lilin:[1.2,.03,.04],balon:[1.62,.03,.34]}
  const LX=T.lilin[0],LZ=T.lilin[2],V=a=>new Vector3(...a)

  // Benda diam: baki, tiang lonceng, toples soda, pasak balon.
  const TX=.36,TZ=-.52,LONCENG=1.97
  P.rakit(r=>{
    r.pasang('mainan',bubut([[0,0],[BAKI-.05,0],[BAKI+.02,.07],[BAKI+.05,.075],[BAKI+.055,.06],[BAKI+.02,.0]].map(([x,y])=>[x,y+.03]),{sisi:52}),{z:BZ,warna:'#2b9a9b'}).pasang('mainan',tabung(BAKI-.05,BAKI-.04,.012,{sisi:48}),{y:.03,z:BZ,warna:'#37b0ae'}).pasang('kuningan',cincin(BAKI+.045,.014,{sisi:56,ruas:7}),{y:.09,z:BZ})
    r.pasang('kayuGelap',tabung(.17,.15,.06,{sisi:28}),{x:TX,y:.03,z:TZ-.1}).pasang('kuningan',tali([[TX,.06,TZ-.1],[TX,1.2,TZ-.1],[TX,1.95,TZ-.08],[TX-.04,LONCENG+.2,TZ+.06],[.1,LONCENG+.26,BZ-.16],[0,LONCENG+.2,BZ]],{r:.02,sisi:8,ruas:36})).pasang('kuningan',tali([[TX,1.3,TZ-.1],[TX+.1,1.35,TZ-.04],[.58,1.36,-.48],[.6,1.4,-.44]],{r:.016,sisi:8,ruas:14})).pasang('kuningan',bola(.03,{sisi:12}),{y:LONCENG+.165,z:BZ})
    const [x,y,z]=T.soda
    r.pasang('kaca',bubut([[0,0],[.19,0],[.205,.02],[.205,.25],[.19,.27],[.195,.285],[.18,.285],[.185,.25],[.185,.03],[0,.02]],{sisi:36}),{x,y,z}).pasang('mainan',bubut([[0,0],[.178,0],[.178,.15],[.15,.185],[.07,.215],[0,.22]],{sisi:32}),{x,y:y+.022,z,warna:putih,bahan:{kasar:1.2,pancar:'#fff6e6',terang:.14}}).pasang('kuningan',cincin(.195,.013,{sisi:40,ruas:7}),{x,y:y+.262,z})
      .pasang('mainan',bubut([[.208,.05],[.208,.17]],{sisi:16,mulai:-.72,busur:1.44}),{x,y,z,warna:'#fff3d6'})
    const [bx,by,bz]=T.balon
    r.pasang('kayu',bubut([[0,0],[.15,0],[.19,.035],[.18,.04],[.14,.018],[0,.016]],{sisi:32}),{x:bx,y:by,z:bz,sx:1.3,warna:'#c98f52'})
  })
  P.tulis('Soda kue',[T.soda[0],.14,T.soda[2]+.214],{tinggi:.066,warna:'#3b5563'})
  const lonceng=P.rakit(r=>r.pasang('kuningan',bubut(lengkungProfil([[.105,0],[.088,.025],[.068,.08],[.05,.125],[.018,.145],[0,.148]],14),{sisi:28}).translate(0,-.16,0)).pasang('kuninganTempa',bola(.022,{sisi:10}),{y:-.185}),{y:LONCENG+.18,z:BZ})

  // Botol reaksi dengan corong samping. Semua isinya ikut saat botol dibilas.
  const botol=P.rakit(r=>{
    const p=[[0,0],[R-.05,0],[R-.012,.012],[R,.045]];for(let i=1;i<=20;i++){const y=.045+(.98-.045)*i/20;p.push([badan(y),y])}
    r.pasang('kaca',bubut([...p,[.108,1],[.135,1.025],[.14,1.05],[.128,TINGGI],[.095,TINGGI],[.092,1]],{sisi:44}),{bahan:{kaca:[.09,.85],tanpaBayang:true}})
      .pasang('kaca',tali([[-.23,.6,0],[-.39,.7,0],[-.52,.8,0],[CORONG[0],.88,0]],{r:.046,sisi:12,ruas:16}),{bahan:{kaca:[.09,.85],tanpaBayang:true}}).pasang('kaca',bubut([[.045,.0],[.05,.03],[.145,.14],[.15,.15]],{sisi:32}),{x:CORONG[0],y:CORONG[1]-.15,bahan:{kaca:[.09,.85],tanpaBayang:true}})
      .pasang('kuningan',cincin(.15,.014,{sisi:36,ruas:7}),{x:CORONG[0],y:CORONG[1]-.014}).pasang('kuningan',cincin(.13,.012,{sisi:32,ruas:7}),{y:1.0}).pasang('kuningan',cincin(R+.002,.012,{sisi:52,ruas:7}),{y:.035})
      .pasang('kuningan',tabung(.06,.06,.07,{sisi:18}).translate(0,-.035,0).rotateZ(.95),{x:-.4,y:.71})
  },{y:DASAR,z:BZ})
  const keran=P.rakit(r=>r.pasang('mainan',kotak(.17,.035,.04,{r:.015}).translate(0,-.0175,0),{warna:'#e2553d'}).pasang('kuningan',tabung(.018,.018,.09,{sisi:10}).rotateX(PI/2),{z:-.08}),{x:-.4,y:.71,z:.085,rz:.95+PI/2},botol)
  const isi=cairan(P,{r:R-.028,tinggi:.001,warna:cuka,muka:'#ffe3a6',alfa:.66,induk:botol}),didih=gelembung(P,{r:R-.06,tinggi:.2,induk:botol,n:30,besar:.03}),gunduk=P.rakit(r=>r.pasang('mainan',bola(.2,{sisi:22,pipih:.5}).translate(0,-.03,0),{warna:putih,bahan:{kasar:1.3,pancar:'#fff6e6',terang:.2}}),{y:.02},botol),dalam=busaBotol(P,botol)

  // Busa yang tumpah: tiap gumpalan berjalan sendiri di sepanjang lintas.
  const NB=210,gumpal=banyak(P,{n:NB,bentuk:bola(1,{sisi:12}).translate(0,-1,0),bahan:'polos',kasar:.42,pancar:'#dfe8ff',terang:.34,induk:botol}),busa=Array.from({length:NB},(_,i)=>({i,ada:false,s:0,a:0,t:0})),titikLintas={}
  gumpal.mesh.userData.tanpaPeta=true
  const keluar=()=>{
    const b=busa.find(b=>!b.ada);if(!b)return
    Object.assign(b,{ada:true,t:0,s:.02+.05*acak(),a:acak()*TAU,akhir:acak()<.3?.16+.55*acak():campur(.75,lintas.panjang,sqrt(acak())),laju:.8+.7*acak(),besar:(.042+.06*acak()**1.7)*(1+.1*z.jadi),naik:.2+.8*acak(),umur:7+6*acak(),sisa:acak()<.24,f:acak()*9})
  }

  // Lilin di dalam gelas: gas yang lebih berat mengendap dari bawah sampai menutupi api.
  const LY=.05,lilin=P.rakit(r=>{
    r.pasang('kaca',bubut([[0,0],[.25,0],[.265,.02],[.265,.5],[.28,.515],[.265,.525],[.248,.5],[.248,.03],[0,.022]],{sisi:36}),{bahan:{kaca:[.07,.75],tanpaBayang:true}}).pasang('kuningan',cincin(.27,.012,{sisi:44,ruas:7}),{y:.503})
      .pasang('mainan',bubut(lengkungProfil([[0,0],[.085,0],[.088,.02],[.082,.15],[.07,.172],[.03,.162],[0,.16]],16),{sisi:28}),{y:.02,warna:'#ffd9c9',bahan:{kasar:.5,pancar:'#ff9a6a',terang:.16}}).pasang('mainan',tabung(.15,.14,.018,{sisi:30}),{y:.02,warna:'#8d66cf'}).pasang('karet',tali([[0,.17,0],[.004,.19,0],[.012,.215,0]],{r:.007,sisi:6,ruas:5}),{warna:'#2b2422'})
  },V(T.lilin)),api=lidahApi(M,D.isi,.12,.17),bara=cahaya(P,[LX+.012,LY+.245,LZ],.025,{warna:'#ff7a2a',kuat:0}),terang=cahaya(P,[LX,LY+.3,LZ],.42,{warna:'#ffb45c',kuat:.6})
  api.mesh.position.set(LX+.01,LY+.18,LZ);M.simpanBuang(api.buang)
  const kabutGas=cairan(P,{r:.242,tinggi:.001,warna:'#a89be0',muka:'#ece6ff',alfa:.34,induk:lilin,urut:5});kabutGas.mesh.position.y=.024
  const asap=kepulan(P,{n:16,warna:'#f1edf4',teduh:'#9a94a8',alfa:.5,tumbuh:3.2,lahir(b,a){Object.assign(b,{x:LX+.01,y:LY+.24,z:LZ,vx:(a()-.5)*.05,vy:.3+.16*a(),vz:(a()-.5)*.05,umur:1.5+.9*a(),besar:.03})},hidup(b,dt){b.vx+=.5*sin(b.t*5+b.umur*9)*dt}})
  const semprot=kepulan(P,{n:30,warna:'#efe9ff',teduh:'#a99be0',alfa:.5,tumbuh:2.6,lahir(b,a){const p=ujung.position;Object.assign(b,{x:p.x+(a()-.5)*.03,y:p.y-.02,z:p.z+(a()-.5)*.03,vx:(a()-.5)*.1+(z.diLilin?.08:0),vy:-.34-.2*a(),vz:(a()-.5)*.1,umur:.9+.4*a(),besar:.035+.02*a()})},hidup(b,dt){const dasar=z.diLilin?LY+.05:.07;if(b.y<dasar+.04){b.y=dasar+.04;b.vy=0;b.vx*=1-dt;b.vz*=1-dt}}})

  // Selang: sumbat gabus dengan pipa kaca siku, pipa karet, dan ujung kuningan yang dikaitkan ke bibir gelas.
  const sumbat=P.rakit(r=>r.pasang('kayu',tabung(.085,.118,.12,{sisi:24}),{y:-.05,warna:'#d9a566'}).pasang('kaca',tali([[0,-.02,0],[0,.12,0],[.03,.19,0],[.1,.21,0],[.17,.21,0]],{r:.024,sisi:10,ruas:18}),{bahan:{kaca:[.3,.95]}}))
  const ujung=P.rakit(r=>r.pasang('kuningan',bubut([[.022,0],[.03,.0],[.034,.03],[.03,.12],[.04,.125],[.04,.15],[.02,.15]],{sisi:18})).pasang('kuningan',cincin(.036,.01,{sisi:20,ruas:6}),{y:.05}))
  const KAIT=new Vector3(LX-.2,LY+.47,LZ+.02),SELA=new Vector3(.5,.06,.5),TIDUR={s:new Vector3(.88,.62,-.47),u:new Vector3(.5,.68,-.45),a:new Vector3(.68,1.66,-.44),b:new Vector3(.5,1.62,-.44)}
  const selang=selangLentur(P),mutiara=banyak(P,{n:10,bentuk:bola(.02,{sisi:9}).translate(0,-.02,0),warna:'#f3eeff',pancar:'#cdbcff',terang:.5})
  sumbat.position.copy(TIDUR.s);ujung.position.copy(TIDUR.u)

  const REBAH=-1.5,balon={g:P.rakit(()=>{}),r:.07,v:0,x:0,vx:0},RAK=V(T.balon).add(new Vector3(-.2,.072,0));balon.karet=karetBalon(P,balon.g);balon.g.position.copy(RAK);balon.g.rotation.z=REBAH

  // Sendok, botol cuka, dan jalur bahan di dalam corong.
  const SENDOK=V(T.soda).add(new Vector3(.02,.25,.01)),sendok=P.rakit(r=>r.pasang('besi',bubut(lengkungProfil([[0,-.035],[.05,-.022],[.078,.008],[.075,.012],[.045,-.012],[0,-.022]],14),{sisi:26}),{warna:'#e3eaef'}).pasang('besi',tali([[-.07,.006,0],[-.16,.05,0],[-.27,.085,0],[-.38,.1,0]],{r:.014,sisi:8,ruas:16}),{warna:'#e3eaef'}).pasang('mainan',tali([[-.27,.085,0],[-.38,.1,0]],{r:.024,sisi:10,ruas:8}),{warna:'#e2553d'}),SENDOK)
  const muatan=P.rakit(r=>r.pasang('mainan',bola(.066,{sisi:18,pipih:.8}).translate(0,-.035,0),{warna:putih,bahan:{kasar:1.3,pancar:'#fff6e6',terang:.2}}),{},sendok),MIRING=-.95;sendok.rotation.z=MIRING
  const botolCuka=P.rakit(r=>{
    const p=lengkungProfil([[.15,.03],[.152,.2],[.148,.34],[.11,.44],[.055,.5],[.048,.6]],26)
    r.pasang('kaca',bubut([[0,0],[.14,0],...p,[.062,.605],[.062,.63],[.04,.635]],{sisi:32}),{warna:'#dff3e4',bahan:{kaca:[.14,.85],tanpaBayang:true}}).pasang('madu',bubut([[0,.015],[.13,.015],...p.filter(q=>q[1]<.4).map(([x,y])=>[x-.016,y]),[0,.385]],{sisi:28}),{warna:'#ffc25c',bahan:{pancar:'#f09a1e',terang:.35}})
      .pasang('mainan',bubut([[.158,.1],[.157,.28]],{sisi:16,mulai:-.95,busur:1.9}),{warna:'#fff3d6'}).pasang('kuningan',cincin(.056,.01,{sisi:22,ruas:6}),{y:.565})
  },V(T.cuka));P.tulis('Cuka',[0,.19,.166],{induk:botolCuka,tinggi:.095,warna:'#8a4a12'})
  const CUKA=V(T.cuka),pancur=P.rakit(r=>r.pasang('polos',tabung(.02,.014,1,{sisi:10,r:0}).translate(0,-1,0),{warna:cuka,bahan:{kasar:.1,pancar:'#f09a1e',terang:.35}}));pancur.visible=false
  const butir=banyak(P,{n:34,bentuk:bola(.018,{sisi:8}).translate(0,-.018,0),warna:putih,kasar:1,pancar:'#fff6e6',terang:.35,induk:botol}),tetes=banyak(P,{n:26,bentuk:bola(.022,{sisi:8}).translate(0,-.022,0),bahan:'polos',warna:cuka,kasar:.1,pancar:'#f09a1e',terang:.35,induk:botol})
  const jalur=[[CORONG[0],CORONG[1]+.1],[CORONG[0],CORONG[1]-.12],[-.4,.71],[-.24,.6],[-.12,.47]]
  /** Letak butir bahan: 0 di atas corong, 1 di muka cairan. */
  const turun=(k,ke)=>{const d=campur(0,5,k),i=min(4,d|0),f=d-i,a=jalur[i],b=i<4?jalur[i+1]:[-.04,max(.03,muka())];ke.x=campur(a[0],b[0],f);ke.y=campur(a[1],b[1],i===4||!i?f*f:f);return ke}

  const MX=tegak?0:-.76,MZ=tegak?.8:.58
  // Manik penanda: satu putih untuk tiap sendok, satu kuning untuk tiap tuang. Yang habis bereaksi mengecil bersamaan.
  P.rakit(r=>{r.pasang('kayu',kotak(.56,.05,.2,{r:.02}),{warna:'#a8612f'});for(let i=0;i<4;i++)for(let j=0;j<2;j++)r.pasang('mainan',cincin(.033,.008,{sisi:18,ruas:6}),{x:(i-1.5)*.125,y:.045,z:(j-.5)*.09,warna:'#5d3a22',bahan:{tanpaBayang:true}})},{x:MX,y:.03,z:MZ,rx:.3})
  const manik=banyak(P,{n:8,bentuk:bola(.034,{sisi:14}),warna:['#ffffff','#ffffff','#ffffff','#ffffff',cuka,cuka,cuka,cuka],kasar:.3})

  const z={soda:0,cuka:0,s0:0,c0:0,vol:0,jadi:0,laju:0,diamnya:9,B:0,luap:0,tumpah:0,gas:0,api:1,padam:false,lamaPadam:0,balon:0,mulut:'buka',diLilin:false,alir:0,bilas:0,buka:0,lonceng:0,vl:0,bunyiLonceng:0,pasang:0,coba:0}
  const muka=()=>max(.02,z.vol*.098+min(z.soda,1.5)*.01),kerja=[],letak={x:0,y:0},w=new Vector3(),warnaKini=new Color(),warnaCuka=new Color(cuka),warnaSisa=new Color(sisa)
  let jalan=false
  async function antre(f){kerja.push(f);if(jalan)return;jalan=true;while(kerja.length&&!P.mati){await kerja[0]();kerja.shift()}jalan=false}
  const segar=()=>{if(P.mati)return;P.atur('soda',{mati:z.s0>=PENUH||z.bilas>0});P.atur('cuka',{mati:z.c0>=PENUH||z.bilas>0});P.atur('bersih',{mati:z.bilas>0})}
  const cepat=()=>kerja.length>1?.62:1

  async function tuangSoda(){
    const c=cepat(),a=sendok.position.clone(),q=sendok.rotation.z,atas=new Vector3(CORONG[0]-.07,DASAR+CORONG[1]+.15,BZ)
    await M.gerak.dari(.42*c,(k,t)=>{sendok.position.lerpVectors(a,atas,k);sendok.position.y+=.14*sin(t*PI);sendok.rotation.z=campur(q,.12,k)},{atas:sendok})
    P.main('gerus',{kuat:.3,laju:1.3});let lalu=0
    await M.gerak.dari(.8*c,(_,k)=>{
      sendok.rotation.z=campur(.12,-1.15,lunak(0,.3,k))+.05*sin(k*50)*lunak(.3,.4,k)*(1-k);z.buka=1
      muatan.scale.setScalar(max(.001,1-lunak(.15,.55,k)))
      for(let i=0;i<34;i++){const j=(k-.12-i*.011)/.5;if(j>0&&j<1){turun(j,letak);butir.atur(i,{x:letak.x+.05*(acak()-.5),y:letak.y,z:.05*sin(i*7),s:.7+.5*((i*7)%5)/4})}else butir.atur(i,{s:0})}butir.tuntas()
      const j=jepit((k-.45)/.5);z.soda+=j-lalu;lalu=j
    },{ease:'rata',atas:sendok})
    const b=sendok.position.clone()
    M.gerak.dari(.4*c,(k,t)=>{sendok.position.lerpVectors(b,SENDOK,k);sendok.position.y+=.16*sin(t*PI);sendok.rotation.z=campur(-1.15,MIRING,k);if(t>.8)muatan.scale.setScalar((t-.8)*5)},{atas:sendok}).then(()=>muatan.scale.setScalar(1))
    await M.gerak.jeda(.3*c)
  }
  async function tuangCuka(){
    const c=cepat(),a=botolCuka.position.clone(),q=botolCuka.rotation.z,S=2.02,atas=new Vector3(CORONG[0]-.035-sin(S)*.63,DASAR+CORONG[1]+.13-cos(S)*.63,BZ+.02)
    P.main('gelas',{kuat:.3})
    await M.gerak.dari(.55*c,(k,t)=>{botolCuka.position.lerpVectors(a,atas,k);botolCuka.position.y+=.1*sin(t*PI);botolCuka.rotation.z=campur(q,-S+.35,k)},{atas:botolCuka})
    P.main('tuang',{kuat:.5});let lalu=0
    await M.gerak.dari(1.05*c,(_,k)=>{
      const miring=lunak(0,.14,k)*(1-lunak(.86,1,k));botolCuka.rotation.z=campur(-S+.35,-S,miring);z.buka=1
      const nyala=miring>.5;pancur.visible=nyala;pancur.position.set(CORONG[0]-.01,DASAR+CORONG[1]+.13,BZ);pancur.scale.set(1+.15*sin(k*60),.24,1+.15*sin(k*60))
      for(let i=0;i<26;i++){const j=((k*2.1-i/26)%1+1)%1,u=k*2.1-i/26;if(u>0&&u<1.72&&j>.16){turun(j,letak);tetes.atur(i,{x:letak.x+.018*sin(i*5),y:letak.y,z:.018*cos(i*3),s:1,sy:j>.8?1.9:1.2})}else tetes.atur(i,{s:0})}tetes.tuntas()
      const j=jepit((k-.28)/.66);z.cuka+=j-lalu;z.vol+=j-lalu;lalu=j
    },{ease:'rata',atas:botolCuka})
    pancur.visible=false;for(let i=0;i<26;i++)tetes.atur(i,{s:0});tetes.tuntas()
    const b=botolCuka.position.clone(),q1=botolCuka.rotation.z
    await M.gerak.dari(.45*c,(k,t)=>{botolCuka.position.lerpVectors(b,CUKA,k);botolCuka.position.y+=.06*sin(t*PI);botolCuka.rotation.z=campur(q1,0,k)},{atas:botolCuka});P.main('taruh',{kuat:.25})
  }
  const soda=()=>{if(z.s0>=PENUH||z.bilas)return false;z.s0++;segar();antre(tuangSoda);return true},tuang=()=>{if(z.c0>=PENUH||z.bilas)return false;z.c0++;segar();antre(tuangCuka);return true}
  /** Kosongkan botol, baki dan gelas lilin. Lilinnya menyala lagi. */
  function bersihkan(){
    if(z.bilas||!z.s0&&!z.c0&&!z.padam&&z.gas<.02&&!kerja.length)return
    kerja.splice(jalan?1:0);z.bilas=1;segar()
    antre(async()=>{
      P.main('timba',{kuat:.45});for(const b of busa){b.sisa=false;b.umur=min(b.umur,b.t+.1+.7*acak())}
      const a={vol:z.vol,soda:z.soda,cuka:z.cuka,B:z.B,gas:z.gas}
      await M.gerak.dari(1.15,(_,k)=>{const q=1-lunak(.1,.85,k);for(const n in a)z[n]=a[n]*q;botol.rotation.z=.09*sin(k*PI*6)*(1-k);botol.rotation.x=.05*sin(k*PI*5)*(1-k);botol.position.y=DASAR+.05*sin(k*PI)},{ease:'rata',atas:botol})
      Object.assign(z,{s0:0,c0:0,vol:0,soda:0,cuka:0,jadi:0,B:0,luap:0,tumpah:0,gas:0,diamnya:9,lamaPadam:0});botol.rotation.set(0,0,0);botol.position.y=DASAR
      P.main('gelas',{kuat:.3,laju:1.3});P.percik([0,DASAR+.5,BZ+.3],{jumlah:7,sebar:.9,naik:1.2,ukuran:.5})
      if(z.padam){z.padam=false;P.main('plup',{kuat:.4,laju:1.4});P.percik([LX,LY+.3,LZ],{jumlah:5,sebar:.5,naik:1,ukuran:.4})}
      z.bilas=0;segar()
    })
  }

  // Mulut botol: terbuka, ditutup balon, atau disumbat selang.
  const aturMulut=m=>{
    if(z.mulut===m)return;const lama=z.mulut;z.mulut=m
    if(lama==='balon'){if(z.balon>.3)P.main('balon',{kuat:.45,laju:1.2});pindahBalon(RAK)}
    if(lama==='selang'){z.diLilin=false;P.atur('selang',{nilai:false});pasangSumbat(false);pindahUjung(TIDUR.u,0)}
    if(m==='balon')pindahBalon(MULUT)
    if(m==='selang')pasangSumbat(true)
    P.atur('balon',{nilai:m==='balon'})
  }
  const pindahBalon=ke=>{const a=balon.g.position.clone(),b=ke===MULUT?w.copy(MULUT).clone():ke;if(ke===MULUT)b.y-=.045;balon.gerak=true;const q=balon.g.rotation.z;return M.gerak.dari(.5,(k,t)=>{balon.g.position.lerpVectors(a,b,k);balon.g.rotation.z=campur(q,ke===MULUT?0:REBAH,k);balon.g.position.y+=.28*sin(t*PI)},{atas:balon.g}).then(()=>{balon.gerak=false;if(ke===MULUT&&z.mulut==='balon'){P.main('plup',{kuat:.5,laju:.8});balon.v+=.25}})}
  const pasangSumbat=ya=>{const a=sumbat.position.clone(),b=ya?MULUT:TIDUR.s,q=sumbat.rotation.z,p=z.pasang;return M.gerak.dari(.5,(k,t)=>{sumbat.position.lerpVectors(a,b,k);sumbat.position.y+=.25*sin(t*PI);sumbat.rotation.z=campur(q,ya?0:PI/2,k);z.pasang=campur(p,ya?1:0,k)},{atas:sumbat}).then(()=>ya&&P.main('plup',{kuat:.45,laju:.7}))}
  const pindahUjung=(b,rz)=>{const a=ujung.position.clone(),q=ujung.rotation.z;return M.gerak.dari(.45,(k,t)=>{ujung.position.lerpVectors(a,b,k);ujung.position.y+=.16*sin(t*PI);ujung.rotation.z=campur(q,rz,k)},{atas:ujung})}
  const arahkan=ya=>{if(ya)aturMulut('selang');z.diLilin=ya;P.atur('selang',{nilai:ya});pindahUjung(ya?KAIT:z.mulut==='selang'?SELA:TIDUR.u,ya?0:z.mulut==='selang'?.55:0).then(()=>{if(ya)P.main('gelas',{kuat:.3,laju:1.2})})}
  sumbat.rotation.z=PI/2

  /** Geser titik ke kedalaman z tanpa beranjak dari bawah jari. */
  const sejajar=(p,tuju,awal,jauh=.55)=>{const z=campur(awal.z,tuju,jepit(hypot(p.x-awal.x,p.y-awal.y)/jauh)),c=M.kamera.position,s=(z-c.z)/(p.z-c.z);p.x=c.x+(p.x-c.x)*s;p.y=c.y+(p.y-c.y)*s;p.z=z;return p}
  const dekatLayar=(p,q,x=1)=>hypot(p.x-q.x,(p.y-q.y)*x)
  P.seret(sendok,{benda:'soda',bidang:'layar',jangkau:110,jika:()=>!kerja.length&&!z.bilas,batas:(p,a)=>{sejajar(p,BZ,a);p.y=max(SENDOK.y,p.y);return p},
    gerak(p){sendok.position.copy(p);sendok.rotation.z=campur(MIRING,.1,jepit((p.y-SENDOK.y)/.35))},
    lepas(p){if(dekatLayar(p,{x:CORONG[0],y:DASAR+CORONG[1]+.1},.7)<.42&&soda())return;const a=sendok.position.clone(),q=sendok.rotation.z;M.gerak.dari(.4,k=>{sendok.position.lerpVectors(a,SENDOK,k);sendok.rotation.z=campur(q,MIRING,k)},{atas:sendok})}})
  P.seret(botolCuka,{benda:'cuka',bidang:'layar',jika:()=>!kerja.length&&!z.bilas,batas:(p,a)=>{sejajar(p,BZ,a);p.y=max(.03,p.y);return p},
    gerak(p){botolCuka.position.copy(p);botolCuka.rotation.z=-1.1*jepit((p.y-.4)/.7)},
    lepas(p){if(dekatLayar(p,{x:CORONG[0]-.3,y:DASAR+CORONG[1]+.1},.6)<.55&&tuang())return;const a=botolCuka.position.clone(),q=botolCuka.rotation.z;M.gerak.dari(.4,k=>{botolCuka.position.lerpVectors(a,CUKA,k);botolCuka.rotation.z=campur(q,0,k)},{atas:botolCuka}).then(()=>P.main('taruh',{kuat:.3}))}})
  P.seret(balon.g,{benda:'balon',bidang:'layar',batas:(p,a)=>{sejajar(p,BZ,a);p.y=max(.05,p.y);return p},gerak(p){balon.g.position.copy(p);balon.g.rotation.z=campur(REBAH,0,jepit((p.y-.2)/.5))},mulai(){balon.gerak=true;if(z.mulut==='balon'){z.mulut='buka';P.atur('balon',{nilai:false});if(z.balon>.3)P.main('balon',{kuat:.45,laju:1.2})}},
    lepas(p){if(dekatLayar(p,MULUT,.8)<.5)aturMulut('balon');else pindahBalon(RAK)}})
  P.seret(ujung,{bidang:'layar',jangkau:80,batas:(p,a)=>{sejajar(p,KAIT.z,a);p.y=max(.06,p.y);return p},mulai(){aturMulut('selang');z.diLilin=false},
    gerak(p){ujung.position.copy(p);ujung.rotation.z=campur(.55,0,jepit(p.y/.5))},lepas(p){arahkan(dekatLayar(p,KAIT)<.5)}})

  const kurang=n=>{const bisa=min(z.soda+PENUH-z.s0,z.cuka+PENUH-z.c0);return bisa<n-.05}
  /** Langkah menambah bahan sampai cukup untuk n satuan gas lagi. */
  const tambah=n=>kerja.length||z.bilas||z.laju>0?null:kurang(n)?{tekan:'bersih'}:z.soda<n-.05?{tekan:'soda'}:z.cuka<n-.05?{tekan:'cuka'}:null
  // Layar 320 px hanya muat tiga kendali; balon dan selang tetap bisa digeser tangan.
  const tampil=(...ya)=>{const muat=innerWidth>=350?ya:ya.filter(k=>!['balon','selang','ganti'].includes(k));for(const k of ['soda','cuka','balon','selang','ganti','bersih'])P.atur(k,{sembunyi:!muat.includes(k)})}
  const kotor=()=>z.s0||z.c0||z.padam
  const semangat=new Vector3(0,1,0)
  const S={
    bunyi:['gerus','tuang','desis','gelas','timba','plup','balon','bel','semprot'],
    kendali:[
      {kode:'soda',jenis:'tekan',nama:'Soda kue',ikon:'sendok',warna:'#8d66cf',ubah:soda},
      {kode:'cuka',jenis:'tekan',nama:'Cuka',ikon:'botol',warna:'#e79a26',ubah:tuang},
      {kode:'balon',jenis:'sakelar',nama:'Balon',ikon:'balon',warna:'#e2553d',ubah:ya=>aturMulut(ya?'balon':'buka')},
      {kode:'selang',jenis:'sakelar',nama:'Selang',ikon:'lilin',warna:'#2b9a9b',ubah:arahkan},
      {kode:'ganti',jenis:'tekan',nama:'Ganti tutup',ikon:'balon',warna:'#e2553d',ubah(){if(z.mulut==='buka')aturMulut('balon');else if(z.mulut==='balon')arahkan(true);else aturMulut('buka')}},
      {kode:'bersih',jenis:'tekan',nama:'Bersihkan',ikon:'bersih',warna:'#2f8fc4',ubah:bersihkan}],
    benda:{
      soda:{seret:true,titik:()=>V(T.soda).add(new Vector3(0,.2,0)),r:.34,pin:()=>V(T.soda).add(new Vector3(-.17,.02,.2)),
        // Di dalam butir soda tersimpan calon gas. Setetes asam membebaskannya satu per satu.
        lensa(K){K.latar('#f3ecff','#b9a3e6')
          const g=K.rakit(r=>r.pasang('kaca',kotak(1.06,1.06,.5,{r:.16,ruas:3}).translate(0,-.53,0),{warna:'#ffffff',bahan:{kaca:[.5,.97]}}),{y:-.14,rz:.12})
          K.rakit(r=>{for(const [x,y,s,a] of [[-.72,.5,.3,.5],[.74,-.62,.34,-.3],[-.78,-.66,.26,.2]])r.pasang('mainan',kotak(s,s,s*.6,{r:s*.16,ruas:2}).translate(0,-s/2,0),{x,y,rz:a,warna:'#fffdf8',bahan:{pancar:'#e8dcff',terang:.35}})},{z:-.2})
          const S=.34,isi=gasCO2(K,{n:9,r:.062,mula(b,i){b.x=b.x0=(i%3-1)*S;b.y=b.y0=-.14+(1-(i/3|0))*S;b.z=.05;b.rz=.5+i;b.v=0},gerak(b,dt,t,i){if(b.v){b.v+=dt*.5;b.y+=b.v*dt;b.x+=.25*sin(t*3+i)*dt;b.z=.3;b.rz+=dt*2;if(b.y>1.1)b.s=0}else{b.x=b.x0+.012*sin(t*13+i*3);b.y=b.y0+.012*cos(t*11+i*5)}}})
          const asam=K.butir({n:3,r:.085,warna:'#f29a2e',terang:.45,mula(b,i){b.x=(i-1)*.5;b.y=1.1+i*.55;b.z=.3;b.tuju=-1},gerak(b,dt,t,i){
            let c=isi.isi[b.tuju];if(!c||c.v)c=isi.isi[b.tuju=isi.isi.findIndex(q=>!q.v&&!asam.isi.some(o=>o.tuju===q.i))]
            b.y-=dt*.62;if(!c){if(b.y<-1.1)b.y=1.2;return}
            b.x+=(c.x0-b.x)*dt*1.5;if(b.y<c.y0+.14){c.v=.12;g.userData.k=1;b.y=1.15+.5*i;b.x=(K.acak()-.5)*1.3;b.tuju=-1}}})
          K.tiap((dt,t)=>{const k=g.userData.k=max(0,(g.userData.k||0)-dt*2.5);g.rotation.z=.12+.05*sin(t*40)*k;if(isi.isi.every(b=>!b.s)){for(const b of isi.isi)Object.assign(b,{v:0,x:b.x0,y:b.y0,z:.05,s:1})}})}},
      cuka:{seret:true,titik:()=>CUKA.clone().add(new Vector3(0,.32,0)),r:.38,putar:tegak?30:-15,pin:()=>CUKA.clone().add(new Vector3(-.1,.5,.1)),
        // Air hanya lewat. Asam yang menyentuh soda habis menjadi gelembung, lalu semuanya berhenti.
        lensa(K){K.latar('#fff6df','#f3cd84')
          const s=K.rakit(r=>r.pasang('mainan',bola(.86,{sisi:30,pipih:.42}),{warna:putih,bahan:{kasar:1.3,pancar:'#e9dcff',terang:.25}}),{y:-1.16})
          const liar=(b,dt,t,i,v)=>{b.f+=dt*2.2*sin(t*.9+i);b.x+=cos(b.f)*v*dt;b.y+=sin(b.f)*v*dt;const d=hypot(b.x,b.y);if(d>.9){b.x*=.9/d;b.y*=.9/d;b.f+=PI*.7}}
          const acak0=(b,a)=>{const t=a()*TAU,j=.9*sqrt(a());b.x=j*cos(t);b.y=max(-.35,j*sin(t));b.z=(a()-.5)*.4;b.f=a()*TAU}
          K.butir({n:40,r:.06,warna:'#58b7e0',terang:.3,mula(b,i,a){acak0(b,a)},gerak(b,dt,t,i){liar(b,dt,t,i,.32);if(b.y<-.5)b.f=PI/2}})
          const asap=K.butir({n:10,r:.1,warna:'#ffffff',bahan:'kaca',terang:0,mula(b){b.s=0},gerak(b,dt,t,i){if(b.s){b.y+=dt*.75;b.x+=.2*sin(t*6+i)*dt;b.s=min(1,b.s+dt*2);if(b.y>.98)b.s=0}}})
          let jeda=0
          const asam=K.butir({n:10,r:.085,warna:'#f0861c',terang:.45,mula(b,i,a){acak0(b,a)},gerak(b,dt,t,i){if(!b.s)return;if(b.baru){b.baru=max(0,b.baru-dt);b.s=1-b.baru}liar(b,dt,t,i,.42);b.y-=dt*.1;if(b.y<-.5-.5*b.x*b.x&&!b.baru){b.s=0;const g=asap.isi[i];g.s=.3;g.x=b.x;g.y=b.y;s.userData.k=1}}})
          K.tiap(dt=>{const k=s.userData.k=max(0,(s.userData.k||0)-dt*3);s.scale.set(1+.02*k,1-.05*k,1);if(asam.isi.every(b=>!b.s)){jeda+=dt;if(jeda>2.4){jeda=0;for(const b of asam.isi){acak0(b,K.acak);b.y=abs(b.y);b.baru=1;b.s=.01}}}})}},
      busa:{titik:()=>new Vector3(0,z.tumpah?DASAR+TINGGI-.14:DASAR+max(.3,z.atas||.3),BZ),r:.46,angkat:16,pin:()=>new Vector3(-.16,z.tumpah?DASAR+TINGGI-.2:DASAR+max(.25,z.atas||0),BZ+.35),jika:()=>z.tumpah>0||z.B>.12,
        // Asam dan soda bertemu di bawah, lalu lahir molekul gas baru yang terkurung di gelembung.
        lensa(K){K.latar('#eef7ff','#a9bfe8')
          const kamar=[[0,.3,.56],[-.63,-.08,.33],[.64,-.1,.34],[-.58,.66,.28],[.6,.66,.27]]
          K.rakit(r=>{for(const [x,y,j] of kamar)r.pasang('kaca',bola(j,{sisi:28}).translate(0,-j,0),{x,y,warna:'#ffffff',bahan:{kaca:[.14,.95]}})},{z:.05})
          const gas=gasCO2(K,{n:16,r:.05,mula(b,i,a){const c=i<8?0:1+(i-8)/2|0;b.c=c;const t=a()*TAU,v=.3+.25*a();b.x=kamar[c][0];b.y=kamar[c][1];b.vx=cos(t)*v;b.vy=sin(t)*v;b.rz=a()*6;b.w=(a()-.5)*5},gerak(b,dt){b.rz+=b.w*dt;const [x,y,j]=kamar[b.c];if(b.lahir){b.y+=dt*.5;b.s=min(1,b.s+dt*2);if(b.y>y-j+.16)b.lahir=false}else pantul(b,dt,x,y,j-.11)}})
          const kiri=K.butir({n:3,r:.085,warna:'#ffffff',terang:.3,mula(b,i){b.k=i/3},gerak(b,dt){b.k=(b.k+dt*.28)%1;b.x=-.95+.87*b.k;b.y=-.78+.06*sin(b.k*9);b.s=b.k<.97?1:0}})
          const kilat=K.pendar(0,-.74,.2,.01,{warna:'#ffe9a8',kuat:.9});let n=0
          K.butir({n:3,r:.085,warna:'#f0861c',terang:.45,mula(b,i){b.k=i/3},gerak(b,dt,t,i){b.k=kiri.isi[i].k;b.x=.95-.87*b.k;b.y=-.78+.06*sin(b.k*9+2);b.s=b.k<.97?1:0;if(b.lalu>b.k){const g=gas.isi[n++%8];Object.assign(g,{x:0,y:-.74,s:.1,lahir:true});kilat.userData.k=1}b.lalu=b.k}})
          K.tiap(dt=>{const k=kilat.userData.k=max(0,(kilat.userData.k||0)-dt*2.4);kilat.scale.setScalar(.01+.42*sin(k*PI))})}},
      balon:{seret:true,titik:()=>balon.g.position.clone().add(new Vector3(0,.06+balon.r,0)),get r(){return max(.26,balon.r+.12)},angkat:8,pin:()=>balon.g.position.clone().add(z.mulut==='balon'?new Vector3(.12+balon.r*.7,.05+balon.r*.5,balon.r*.6):new Vector3(tegak?.5:.56,0,.05)),
        // Gas naik dari leher botol, menumbuk karet dari dalam, dan karetnya meregang.
        lensa(K){K.latar('#eaf8ff','#8fcbe6')
          let r=.3,d=0
          const karet=K.rakit(g=>g.pasang('mainan',cincin(1,.05,{sisi:60,ruas:8,busur:TAU*.93}).translate(0,-.05,0).rotateX(PI/2).rotateZ(-PI/2+TAU*.035),{warna:'#f0452f',bahan:{pancar:'#d2301c',terang:.3}}))
          K.rakit(g=>{for(const s of [-1,1])g.pasang('kaca',kotak(.05,.5,.3,{r:.02}),{x:s*.17,y:-1.16,warna:'#dff6ff',bahan:{kaca:[.55,.95]}})})
          const Y=()=>-.66+r,gas=gasCO2(K,{n:20,r:.045,mula(b,i,a){b.x=(a()-.5)*.16;b.y=-1.05;b.s=0;b.rz=a()*6;b.w=(a()-.5)*6;const t=a()*TAU,v=.45+.3*a();b.vx=cos(t)*v;b.vy=abs(sin(t))*v},gerak(b,dt,t,i){
            b.rz+=b.w*dt;if(!b.s){if(d>i*.3){b.s=.01;b.x=(K.acak()-.5)*.14;b.y=-1.05;b.dalam=false}return}
            b.s=min(1,b.s+dt*3);if(!b.dalam){b.y+=dt*.6;if(b.y>-.56){b.dalam=true}return}if(pantul(b,dt,0,Y(),max(.1,r-.1)))karet.userData.k=1}})
          K.butir({n:12,r:.035,warna:'#7db7d8',terang:.3,mula(b,i,a){b.a=a()*TAU;b.j=.88+.06*a();b.v=(a()-.5)*.5},gerak(b,dt){b.a+=b.v*dt;b.x=b.j*cos(b.a);b.y=b.j*sin(b.a);if(b.y<-.5)b.v*=-1}})
          K.tiap((dt,t)=>{d+=dt;const n=gas.isi.filter(b=>b.s).length,q=karet.userData.k=max(0,(karet.userData.k||0)-dt*3);if(d>11){d=0;for(const b of gas.isi)b.s=0}r=dekati(r,.24+.5*sqrt(n/20),d<.6?6:1.6,dt);karet.position.y=Y();karet.scale.setScalar(r*(1+.02*q*sin(t*30)))})}},
      lilin:{g:[lilin],titik:()=>new Vector3(LX,LY+.27,LZ),r:.34,angkat:10,pin:()=>new Vector3(LX+.16,LY+.5,LZ+.2),
        // Oksigen biru memberi makan api. Gas berat masuk dari atas, menumpuk dari bawah, dan mendesak oksigen.
        lensa(K){K.latar('#39406e','#1c2145')
          const f=lidahApi(M,K.wadah,.5,.72);f.mesh.position.set(0,-.42,.1);f.mesh.renderOrder=34;K.usai(f.buang)
          K.rakit(r=>r.pasang('mainan',tabung(.2,.19,.62,{sisi:28}),{y:-1.08,warna:'#ffd9c9',bahan:{pancar:'#ff9a6a',terang:.3}}).pasang('karet',tabung(.016,.014,.14,{sisi:8}),{y:-.48,warna:'#231c1a'}))
          const pijar=K.pendar(0,-.16,.05,.8,{warna:'#ffad52',kuat:.55});let d=0,k=1,muka=-1.1
          K.butir({n:16,r:.05,warna:'#6fc6ff',terang:.55,mula(b,i,a){b.p=i&1;if(!b.p){b.x=(a()-.5)*1.7;b.y=a()*1.4-.5;b.v=.2+.2*a();b.f=a()*9}},gerak(b,dt,t,i){
            const q=K.o2||(K.o2=[]);if(!b.p){q[i]=b;const api=muka<-.4;b.x+=(api?-Math.sign(b.x)*.3*b.v*5*(abs(b.x)>.08):.12*sin(t+b.f))*dt*.7;b.y+=(api?(-.32-b.y)*.5:max(0,muka+.16-b.y)*3)*dt+.03*sin(t*3+b.f)*dt;b.s=min(1,b.s+dt*1.5);if(api&&abs(b.x)<.1&&abs(b.y+.3)<.2){b.x=(K.acak()<.5?-1:1)*(.75+.15*K.acak());b.y=-.3+K.acak()*.9;b.s=.05}if(b.y>.86)b.y=.86}
            else{const o=q[i-1];if(o){b.x=o.x+.085*cos(t*1.3+i);b.y=o.y+.085*sin(t*1.3+i);b.z=o.z;b.s=o.s}}}})
          gasCO2(K,{n:30,r:.05,mula(b,i,a){b.s=0;b.rz=a()*6;b.w=(a()-.5)*3;b.tx=((i%8)-3.5)*.23+(a()-.5)*.2;b.ty=-.88+(i/8|0)*.24+(a()-.5)*.2},gerak(b,dt,t,i){b.rz+=b.w*dt
            if(d>2.2+i*.13&&d<9.5){if(!b.s){b.x=-.72;b.y=.72;b.z=.2;b.s=.01}b.s=min(1,b.s+dt*3);const jauh=abs(b.x-b.tx);b.x+=(b.tx-b.x)*dt*1.5;b.y+=max(-.95*dt,(b.ty-b.y)*dt*(jauh<.5?2.6:1.1));b.x+=.02*sin(t*3+i)*dt}else if(b.s)b.s=max(0,b.s-dt*1.2)}})
          K.tiap(dt=>{d+=dt;if(d>12.5)d=0;muka=d<2.2?-1.1:d<9.5?-1.1+lunak(2.6,6.6,d)*1.05:campur(-.05,-1.1,jepit(d-9.5));k=dekati(k,muka>-.42?0:1,muka>-.42?3:2,dt);f.atur(k);pijar.material.uniforms.uKuat.value=.55*k})}},
      larutan:{titik:()=>new Vector3(0,DASAR+max(.12,muka()*.6),BZ),r:.4,angkat:14,lihat(){z.bening=true},usai(){z.bening=false},pin:()=>new Vector3(.14,DASAR+max(.07,muka()*.5),BZ+.33),jika:()=>z.jadi>.5&&!z.laju&&!kerja.length,
        // Timbangan: sebelum dan sesudah sama berat, tetapi hanya kalau gasnya ikut ditimbang.
        lensa(K){K.latar('#e9fbf6','#8fd2c4')
          K.rakit(r=>r.pasang('kuningan',tabung(.045,.04,1.15,{sisi:16}),{y:-.82}).pasang('kayu',tabung(.34,.28,.12,{sisi:28}),{y:-.9,warna:'#a8612f'}).pasang('kuningan',bola(.07,{sisi:16}),{y:.27}),{z:-.16})
          const lengan=K.rakit(r=>r.pasang('kuningan',kotak(1.24,.05,.05,{r:.02}).translate(0,-.025,0)).pasang('mainan',kotak(.03,.2,.03,{r:.01}),{y:0,warna:'#e2553d'}),{y:.33,z:-.1})
          const piring=r=>{r.pasang('kuningan',bubut(lengkungProfil([[0,0],[.24,.01],[.31,.06]],10),{sisi:28}),{y:-.62});for(const s of [-1,1])r.pasang('kuningan',tabung(.01,.01,.63,{sisi:6}).rotateZ(s*.47),{x:s*.29,y:-.57})}
          const gelas=(r,w,x)=>r.pasang('polos',tabung(.13,.14,.17,{sisi:22}),{x,y:-.58,warna:w,bahan:{kasar:.15,pancar:w,terang:.25}}).pasang('kaca',tabung(.14,.155,.27,{sisi:22,r:0}),{x,y:-.6,bahan:{kaca:[.25,.95]}})
          const kiri=K.rakit(r=>{piring(r);gelas(r,cuka,.1);r.pasang('mainan',bola(.1,{sisi:16,pipih:.75}),{x:-.15,y:-.6,warna:putih,bahan:{pancar:'#efe6ff',terang:.3}})}),kanan=K.rakit(r=>{piring(r);gelas(r,sisa,0)})
          const gas=K.rakit(r=>r.pasang('mainan',bola(.17,{sisi:22,pipih:1.12}),{y:-.02,warna:'#f0452f',bahan:{pancar:'#d2301c',terang:.3}}).pasang('mainan',tabung(.03,.015,.04,{sisi:10}),{y:-.055,warna:'#f0452f'}))
          let d=0,a=0,v=0
          K.tiap(dt=>{d=(d+dt)%9;const lepas=lunak(3,4.2,d)*(1-lunak(7,8.2,d)),tuju=.2*jepit(lepas*2);v+=((tuju-a)*22-v*3.4)*dt;a+=v*dt;lengan.rotation.z=a
            kiri.position.set(-.6*cos(a),.33-.6*sin(a),0);kanan.position.set(.6*cos(a),.33+.6*sin(a),0);gas.position.set(.6*cos(a),kanan.position.y-.36+.62*lepas,.08)})}}},
    misi:[
      {siap(){tampil('soda','cuka','bersih');if(kotor())bersihkan();segar()},cek:()=>z.jadi>.95&&z.diamnya>1&&!kerja.length,titik:[0,1.3,0],
        langkah:()=>z.bilas||kerja.length||z.laju?null:z.soda<.5?z.s0<PENUH?{seret:[D.pusat(sendok),new Vector3(CORONG[0]-.02,DASAR+CORONG[1]+.16,BZ)]}:{tekan:'bersih'}:z.cuka<.5?{tekan:'cuka'}:null},
      {siap(){tampil('soda','cuka','balon','bersih');aturMulut('buka');if(kotor())bersihkan();segar()},cek:()=>z.mulut==='balon'&&z.balon>=BESAR&&z.diamnya>.9,titik:[0,1.9,0],
        langkah:()=>z.bilas?null:z.mulut!=='balon'?{seret:[D.pusat(balon.g),MULUT]}:tambah(BESAR-z.balon)},
      {siap(){tampil('soda','cuka','selang','bersih');if(z.mulut!=='selang'||z.diLilin){aturMulut('selang');arahkan(false)}if(kotor())bersihkan();z.padam=false;segar()},cek:()=>z.padam&&z.lamaPadam>1.3,titik:[LX,.8,LZ],
        langkah:()=>z.bilas?null:!z.diLilin?{seret:[D.pusat(ujung),KAIT.clone().add(new Vector3(0,.07,0))]}:tambah(1)}],
    bebas(){tampil('soda','cuka','ganti','bersih')},
    tiap(dt,t){
      const d=min(dt,.05)
      // Reaksi: keduanya berkurang sama banyak sampai salah satu habis.
      const sedikit=min(z.soda,z.cuka);let hasil=0
      if(sedikit>1e-4&&!z.bilas){hasil=min(sedikit,(.22+.75*sedikit)*d);z.soda-=hasil;z.cuka-=hasil;z.jadi+=hasil;z.diamnya=0;if(min(z.soda,z.cuka)<=1e-3){z.soda=max(0,z.soda-1e-3);z.cuka=max(0,z.cuka-1e-3)}}else z.diamnya+=d
      const laju=z.laju=hasil/d
      if(z.mulut==='balon'&&!balon.gerak)z.balon+=hasil;else if(z.balon>.001)z.balon=max(0,z.balon*Math.exp(-5*d)-.05*d)
      if(z.bilas)z.balon=dekati(z.balon,0,4,d)
      z.alir=dekati(z.alir,z.mulut==='selang'?laju:0,z.mulut==='selang'&&laju?4:2,d)
      if(z.diLilin)z.gas=min(.44,z.gas+z.alir*d*.36);z.gas=max(0,z.gas-d*.006)

      // Busa naik di botol. Kalau mulutnya terbuka, kelebihannya tumpah.
      const atas=muka(),ruang=(z.mulut==='buka'?TINGGI-.01:.66)-atas
      z.B=max(0,z.B+hasil*(z.mulut==='buka'?2.4:1.3)-d*(z.B*.22+.018))
      // Saat cairan sisanya dilihat dari dekat, busa yang menutupinya menyingkir.
      if(z.bening){z.B*=Math.exp(-3*d);for(const b of busa)if(b.ada){b.sisa=false;b.umur=min(b.umur,b.t)}}
      if(z.B>ruang){if(z.mulut==='buka'){z.luap+=z.B-ruang}z.B=ruang}
      while(z.luap>.006){z.luap-=.006;keluar()}
      z.atas=atas+z.B;dalam.atur(atas,z.B>.015?z.atas:0,d*(.3+laju*3))
      let ada=0
      for(const b of busa){
        if(!b.ada)continue
        b.t+=d;b.s+=max(0,b.akhir-b.s)*b.laju*d*(.7+.5*min(1,laju));lintas.di(b.s,titikLintas)
        const tua=b.t>b.umur?lunak(0,2.6,b.t-b.umur):0,k=min(1,b.t*4.5)*(1-tua*(b.sisa?.5:1))*(1+.05*sin(t*6+b.f));if(tua>=1&&!b.sisa){b.ada=false;continue}
        const j=b.besar*k,n=j*(.55+.75*b.naik*(b.s<.2||b.s>.85?1:.5)),r=titikLintas.r+titikLintas.nr*n,y=max(j*.7-.035,titikLintas.y+titikLintas.ny*n),l=1+.25*min(1,laju)*sin(t*11+b.f)*(b.s<.3)
        gumpal.atur(ada++,{x:r*cos(b.a),y:y,z:r*sin(b.a),s:j*l})
      }
      z.tumpah=ada;gumpal.mesh.count=ada;gumpal.tuntas();gumpal.mesh.visible=ada>0

      // Cairan dan gundukan soda yang belum bereaksi.
      isi.atur({tinggi:z.vol>.01?atas:0,gelora:.1+min(1,laju)*1.1,warna:warnaKini.copy(warnaCuka).lerp(warnaSisa,z.vol?jepit(1-z.cuka/max(.01,z.vol)):0)})
      didih.atur({deras:min(1,laju*1.6),tinggi:atas})
      const q=cbrt(z.soda)*.78;gunduk.visible=z.soda>.01;gunduk.scale.set(max(.01,q*1.25),max(.01,q*.95),max(.01,q*1.25))
      z.buka=dekati(z.buka,0,5,d);keran.rotation.z=.95+PI/2*(1-jepit(z.buka*1.4))
      for(let i=0;i<4;i++){const a=jepit(z.soda-i),b=jepit(z.cuka-i),x=MX+(i-1.5)*.125;manik.atur(i,{x,y:.063+.0135,z:MZ-.04,s:lunak(0,.9,a)});manik.atur(4+i,{x,y:.063-.0135,z:MZ+.046,s:lunak(0,.9,b)})}manik.tuntas()

      // Balon: jari-jari mengikuti akar pangkat tiga isinya, dengan ayunan karet.
      const tuju=max(.07,.255*cbrt(z.balon));balon.v+=((tuju-balon.r)*120-balon.v*9)*d;balon.r=max(.06,balon.r+balon.v*d)
      balon.vx+=(-balon.x*40-balon.vx*2.6+(z.mulut==='balon'?laju*3*sin(t*9):0))*d;balon.x+=balon.vx*d
      balon.karet.atur(balon.r,balon.x*.5+.02*sin(t*1.7),1+balon.g.rotation.z/1.5)
      if(z.mulut==='balon'&&!balon.gerak)balon.g.position.copy(botol.localToWorld(w.set(0,TINGGI-.045,0)))
      // Loncengnya berbunyi saat balon menyentuhnya.
      const kena=z.mulut==='balon'&&balon.g.position.y+balon.karet.atinggi(balon.r)>LONCENG-.02
      if(kena&&!z.bunyiLonceng){z.bunyiLonceng=1;z.vl=5.5;P.main('bel',{kuat:.6});P.percik([0,LONCENG+.05,BZ+.1],{jumlah:10,sebar:1.2,naik:1.4,ukuran:.7})}if(!kena&&z.balon<BESAR-.4)z.bunyiLonceng=0
      z.vl+=((kena?.3:0)-z.lonceng)*60*d-z.vl*1.3*d;z.lonceng+=z.vl*d;lonceng.rotation.z=z.lonceng*.5;lonceng.rotation.x=-.12*abs(z.lonceng)

      // Selang dan mutiara gas di dalamnya.
      if(z.mulut==='selang'&&z.pasang>=1&&z.bilas)sumbat.position.copy(botol.localToWorld(w.set(0,TINGGI,0)))
      const [A,B,C,E]=selang.titik,c=cos(sumbat.rotation.z),s=sin(sumbat.rotation.z),cu=cos(ujung.rotation.z),su=sin(ujung.rotation.z),p=z.pasang
      A.set(sumbat.position.x+.165*c-.21*s,sumbat.position.y+.165*s+.21*c,sumbat.position.z);E.set(ujung.position.x-.145*su,ujung.position.y+.145*cu,ujung.position.z)
      const l=max(.2,A.distanceTo(E)*.5);B.copy(TIDUR.a).lerp(w.set(A.x+l*.75,A.y+l*.2,A.z+.05),p);C.copy(TIDUR.b).lerp(w.set(E.x-su*l*.9-.05,E.y+cu*l*.9,E.z),p);selang.segar()
      for(let i=0;i<10;i++){const k=(i/10+t*.55)%1;selang.di(k,w);mutiara.atur(i,{x:w.x,y:w.y,z:w.z,s:jepit(z.alir*2.2)*(.7+.4*sin(i*5))})}mutiara.tuntas();mutiara.mesh.visible=z.alir>.03
      semprot.deras(z.alir>.05?10+14*min(1,z.alir):0)
      kabutGas.atur({tinggi:z.gas,gelora:.3+z.alir*.8})

      // Api mengecil saat gasnya naik, lalu padam dengan seberkas asap.
      if(!z.padam&&z.gas>.265){z.padam=true;z.lamaPadam=0;asap.letus(14);bara.atur({kuat:1});P.main('semprot',{kuat:.18,laju:1.6})}
      if(z.padam)z.lamaPadam+=d
      z.api=dekati(z.api,z.padam?0:1-.72*lunak(.15,.265,z.gas),z.padam?9:3.5,d);api.atur(z.api);terang.atur({kuat:.55*z.api*(.94+.06*sin(t*13))});bara.atur({kuat:z.padam?max(0,1-z.lamaPadam*.5):0})
      P.dengung('desis',laju>.05,{kuat:.34});if(laju>.3&&acak()<d*7)P.main('plup',{kuat:.1+.1*acak(),laju:1.1+.9*acak()})
      if(laju>.1&&(t%2)<d)toleh(P,z.mulut==='selang'?KAIT:semangat)
      if(laju>0||ada)M.bangun(1)
    }}
  // Nyala lilin selalu menghadap kamera, tetapi tetap tegak.
  const henti=M.sebelumGambar(k=>{api.mesh.rotation.y=atan2(k.position.x-LX,k.position.z-LZ)});M.simpanBuang(henti)
  return S
}
