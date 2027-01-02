// Petir: butir es bertabrakan, muatan terkumpul, lalu melompat ke benda tertinggi. Gunturnya menyusul tiga detik untuk tiap kilometer.
// Kilatnya paling banyak dua denyut lembut dalam sedetik dan hanya menerangi sekitarnya, supaya aman untuk anak yang peka cahaya.
import {AdditiveBlending,BufferAttribute,BufferGeometry,CatmullRomCurve3,Color,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,Group,InstancedBufferAttribute,InstancedBufferGeometry,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry,TubeGeometry,Vector3,mergeGeometries} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,cincin,gunung,kotak,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {derauGLSL} from '../../petualangan/mesin/lukis.mjs'
import {buatSuluh} from '../../petualangan/mesin/lampu.mjs'
import {alir,banyak,cahaya,campur,dekati,duduk,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {PI,abs,cos,exp,floor,hypot,max,min,round,sin,sqrt}=Math
const susun=tegak=>tegak?{X:[-1.24,1.24],Z:[-.95,1.08],pohon:[-.6,-.12],sp:.84,rumah:[.5,.26],sr:.96,awan:[0,2.8,-.12],R:[1.02,.5],rak:[-.34,.8],jauh:[.25,1.75,-13],angkat:13}
  :{X:[-1.86,1.86],Z:[-.9,1],pohon:[-1,-.05],sp:.64,rumah:[.95,.2],sr:.8,awan:[-.05,2.26,-.3],R:[1.3,.34],rak:[-.05,.68],jauh:[-.6,1.5,-13],angkat:12}
export const panggung=({tegak})=>meja('E',{malam:true,titik:tegak?[[-1.3,0,1.2],[1.3,0,1.2],[-1,3.3,-.1],[1,3.3,-.1]]:[[-1.95,.1,1.05],[1.95,.1,1.05],[-1.3,2.6,-.2],[1.3,2.6,-.2]],angkat:susun(tegak).angkat,pusat:[0,1.2,.2]})

const YT=.42,DALAM=.1
/** Lembar dari fungsi f(i,j) -> [x,y,z,u,v]. */
function lembar(nu,nv,f,{warna,balik=false}={}){
  const p=[],c=[],t=[],ix=[],w=new Color(),g=new BufferGeometry()
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i,j);p.push(q[0],q[1],q[2]);t.push(q[3]??q[0],q[4]??q[2]);if(warna){warna(w,i,j,q);c.push(w.r,w.g,w.b)}if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;balik?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}}
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(t,2));if(warna)g.setAttribute('color',new Float32BufferAttribute(c,3))
  g.setIndex(ix);g.computeVertexNormals();return g
}
const kurang=()=>kotak(1,.32,.3,{r:0}).translate(0,-.16,0),tambah=()=>mergeGeometries([kurang(),kotak(.32,1,.3,{r:0}).translate(0,-.5,0)])

// --- Kilat: satu batang dan enam cabang, disusun ulang tiap sambaran ---
const BATANG=34,CABANG=6,RUAS=9
/** Garis patah dari a ke b: titik tengahnya digeser berulang kali, makin lama makin kecil. */
function patah(a,b,n,goyang){
  const t=Array.from({length:n},(_,i)=>new Vector3().lerpVectors(a,b,i/(n-1)))
  for(let l=n-1,g=goyang;l>1;l/=2,g*=.58){
    const s=Array.from({length:floor((n-1)/l)+2},()=>[(Math.random()-.5)*2*g,(Math.random()-.5)*g])
    for(let i=1;i<n-1;i++){const f=i/l,q=floor(f),k=f-q,u=i/(n-1),o=min(1,u*6)*min(1,(1-u)*5);t[i].x+=campur(s[q][0],s[q+1][0],k)*o;t[i].z+=campur(s[q][1],s[q+1][1],k)*o}
  }
  return t
}
function buatKilat(induk,bahan){
  const v=(BATANG+CABANG*RUAS)*2,g=new BufferGeometry(),buf=(k,u)=>{const a=new BufferAttribute(new Float32Array(v*u),u);a.setUsage(DynamicDrawUsage);g.setAttribute(k,a);return a},A=buf('position',3),B=buf('aP',3),C=buf('aN',3),S=buf('aS',4),ix=[]
  const jalin=(mulai,m)=>{for(let i=0;i<m-1;i++){const a=(mulai+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  jalin(0,BATANG);for(let k=0;k<CABANG;k++)jalin(BATANG+k*RUAS,RUAS);g.setIndex(ix)
  const u={uK:{value:0},uMaju:{value:0}},m=new Mesh(g,bahan(`attribute vec3 aP,aN;attribute vec4 aS;varying float vX,vU,vT;void main(){vec4 a=modelViewMatrix*vec4(aP,1.),b=modelViewMatrix*vec4(aN,1.),p=modelViewMatrix*vec4(position,1.);vec2 d=b.xy/b.z-a.xy/a.z;d=length(d)>1e-6?normalize(d):vec2(0.,1.);p.xy+=vec2(-d.y,d.x)*aS.x*aS.y;vX=aS.x;vU=aS.z;vT=aS.w;gl_Position=projectionMatrix*p;}`,
    `varying float vX,vU,vT;uniform float uK,uMaju;void main(){if(vU>uMaju)discard;float x=abs(vX),inti=smoothstep(.15,.06,x),halo=pow(max(0.,1.-x),3.);float ujung=smoothstep(.1,0.,uMaju-vU)*step(uMaju,.999);gl_FragColor=vec4((vec3(2.6,2.7,3.2)*inti+vec3(.32,.42,1.15)*halo*.85)*(uK*vT+ujung*1.2),1.);}`,u,{transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending}))
  m.frustumCulled=false;m.userData.tanpaPeta=true;m.renderOrder=12;m.visible=false;induk.add(m)
  const isi=(mulai,t,tebal,u0,u1,terang)=>{const m=t.length;for(let i=0;i<m;i++){const p=t[i],a=t[max(0,i-1)],c=t[min(m-1,i+1)],k=i/(m-1),w=tebal*(terang<1?1-.75*k:1-.25*k);for(let s=0;s<2;s++){const q=(mulai+i)*2+s;A.setXYZ(q,p.x,p.y,p.z);B.setXYZ(q,a.x,a.y,a.z);C.setXYZ(q,c.x,c.y,c.z);S.setXYZW(q,s?1:-1,w,campur(u0,u1,k),terang<1?terang*(1-.7*k):1)}}}
  return {m,u,susun(a,b,besar=1){
    const L=a.distanceTo(b),t=patah(a,b,BATANG,L*.13);isi(0,t,.125*besar,0,1,1)
    for(let k=0;k<CABANG;k++){const i=3+floor((BATANG-10)*(k+Math.random()*.8)/CABANG),p=t[i],s=Math.random()<.5?-1:1,l=L*(.13+.2*Math.random())*(1-.4*i/BATANG),u0=i/(BATANG-1);isi(BATANG+k*RUAS,patah(p,new Vector3(p.x+s*l*(.5+.5*Math.random()),p.y-l*(.6+.4*Math.random()),p.z+(Math.random()-.5)*l*.6),RUAS,l*.16),.085*besar,u0,min(1,u0+.25),.7)}
    for(const x of [A,B,C,S])x.needsUpdate=true
  }}
}

export function bangun(P){
  const {D,M,tegak}=P,diam=M.diam,T=susun(tegak),[xp,zp]=T.pohon,[xr,zr]=T.rumah,sr=T.sr,sp=T.sp
  duduk(P)
  const acak=(()=>{let s=9137;return()=>(s=(s*16807)%2147483647)/2147483647})()
  const U={uWaktu:M.U.uWaktu,uDerau:M.U.uDerau}
  const bahan=(vertexShader,isi,u={},o={})=>{const m=new ShaderMaterial({toneMapped:false,uniforms:{...U,...u},vertexShader,fragmentShader:'precision highp float;uniform float uWaktu;uniform sampler2D uDerau;'+derauGLSL+isi,...o});M.simpanBuang(()=>m.dispose());return m}
  const pasang=(g,b,induk=D.isi,urut=0)=>{const m=new Mesh(g,b);m.userData.tanpaPeta=true;m.renderOrder=urut;m.frustumCulled=false;induk.add(m);return m}

  // --- Tanah desa dengan potongan di tepinya ---
  const tinggi=(x,z)=>YT+.035*(gunung(x*2+5,1,z*2,2)-.5)+.11*lunak(.62,.05,hypot(x-xp,(z-zp)*1.1))+.1*lunak(T.Z[0]+.45,T.Z[0],z)*(.5+gunung(x*2,3,z,2))-.03*lunak(.55,.4,hypot(x-xr,z-zr))
  const jalan=(x,z)=>abs(x-xr+.12*sr-.1*sin(z*4))<.085&&z>zr+.2
  {
    const [a,b]=T.X,[c,d]=T.Z,nx=round((b-a)/.062),nz=round((d-c)/.062),tepi=[0,.34,.35,.72,.73,1],q=(i,n)=>i<6?tepi[i]:i>n+6?tepi[n+12-i]:1,w1=['#8fcf6a','#6fb858','#b57a4c','#8a5a3a','#6d5a60','#e0bf8c'].map(w=>new Color(w)),lapis=k=>k<.345?w1[4]:k<.725?w1[3]:w1[2]
    const g=lembar(nx+12,nz+12,(i,j)=>{const x=campur(a,b,jepit((i-6)/nx)),z=campur(c,d,jepit((j-6)/nz)),k=min(q(i,nx),q(j,nz)),y=campur(DALAM,tinggi(x,z),k);return [x,y,z,(x+z*.3)*.8,(z*.8-y)*.8]},{balik:true,warna(w,i,j,[x,y,z]){const k=min(q(i,nx),q(j,nz)),n=gunung(x*5,y*9,z*5,2);if(k<1||i<6||j<6||i>nx+6||j>nz+6)w.copy(lapis(k<1?k:.9)).multiplyScalar(.85+.35*n);else{w.copy(w1[0]).lerp(w1[1],lunak(.35,.65,n)).multiplyScalar(.9+.2*n);if(jalan(x,z))w.copy(w1[5]).multiplyScalar(.85+.3*n)}}})
    const m=new Mesh(g,M.bahan('batuKarang',{warna:'#ffffff',vertex:true,skala:.5,timbul:.7,lapuk:[0,0,0,0],sisi:2}));m.castShadow=m.receiveShadow=true;D.isi.add(m)
  }
  // --- Rumah, pohon, pagar, dan dudukan penangkal ---
  const yr=tinggi(xr,zr)-.01,yp=tinggi(xp,zp)-.02,[xk,zk]=T.rak,yk=tinggi(xk,zk),ATAP=.43,BUB=.37,L=.68,DD=.5
  P.rakit(r=>{
    r.pasang('kayu',kotak(T.X[1]-T.X[0]+.14,.1,T.Z[1]-T.Z[0]+.14,{r:.03,ruas:2}),{z:(T.Z[0]+T.Z[1])/2,warna:'#a8683a'})
    r.pasang('kayu',tabung(.1,.085,.07,{sisi:22}),{x:xk,y:yk-.01,z:zk,warna:'#c98a4c'}).pasang('mainan',cincin(.03,.012,{sisi:16,ruas:6}),{x:xk,y:yk+.055,z:zk,warna:'#e6b354'})
    const pagar=(x0,z0,x1,z1,n)=>{for(let i=0;i<=n;i++){const x=campur(x0,x1,i/n),z=campur(z0,z1,i/n);r.pasang('mainan',kotak(.035,.15,.02,{r:0}),{x,y:tinggi(x,z)-.01,z,ry:x1-x0?0:PI/2,warna:'#f4efe2'})}for(const y of [.05,.1])r.pasang('mainan',tali([[x0,tinggi(x0,z0)+y,z0],[(x0+x1)/2,tinggi((x0+x1)/2,(z0+z1)/2)+y,(z0+z1)/2],[x1,tinggi(x1,z1)+y,z1]],{r:.008,sisi:4,ruas:4}),{warna:'#f4efe2'})}
    const xg=xr-.62*sr-.05;pagar(xg,zr+.62,xr-.3*sr,zr+.62,4);pagar(xg,zr-.2,xg,zr+.62,8)
  })
  const gRumah=P.rakit(r=>{
    r.pasang('marmer',kotak(L+.06,.05,DD+.06,{r:0}),{y:-.01,warna:'#b9b2a6'}).pasang('marmer',kotak(L,ATAP,DD,{r:0}),{warna:'#ffe9c6'})
    r.pasang('marmer',pahat([[-L/2,0],[L/2,0],[0,BUB-.03]],DD-.02,{r:0}),{y:ATAP,warna:'#ffe9c6'})
    const a=Math.atan2(BUB,L/2+.08),l=hypot(BUB,L/2+.08)+.03
    for(const s of [-1,1])r.pasang('genteng',kotak(l,.035,DD+.16,{r:.008}),{x:s*(L/4+.04),y:ATAP+BUB/2-.045,rz:-s*a,warna:'#c9503c'})
    r.pasang('genteng',tabung(.026,.026,DD+.18,{sisi:8,r:0}).translate(0,-(DD+.18)/2,0).rotateX(PI/2),{y:ATAP+BUB,warna:'#a83f30'})
    r.pasang('marmer',kotak(.1,.26,.1,{r:0}),{x:-.19,y:ATAP+.13,z:-.1,warna:'#c9745a'})
    r.pasang('kayu',kotak(.15,.25,.03,{r:.008}),{x:-.12,y:.02,z:DD/2,warna:'#8a4f2c'}).pasang('mainan',bola(.012,{sisi:8}),{x:-.075,y:.13,z:DD/2+.03,warna:'#e6b354'}).pasang('marmer',kotak(.24,.03,.12,{r:0}),{x:-.12,y:-.005,z:DD/2+.06,warna:'#cfc8ba'})
    for(const [x,y,l,t,z] of [[.16,.16,.17,.16,DD/2],[0,ATAP+.07,.12,.12,DD/2-.01]])r.pasang('kayu',kotak(l+.035,t+.035,.02,{r:0}),{x,y:y-.017,z,warna:'#f7f1e4'}).pasang('lampu',kotak(l,t,.012,{r:0}),{x,y,z:z+.012,bahan:{terang:1.7}}).pasang('kayu',kotak(l,.012,.012,{r:0}),{x,y:y+t/2,z:z+.022,warna:'#f7f1e4'}).pasang('kayu',kotak(.012,t,.012,{r:0}),{x,y,z:z+.022,warna:'#f7f1e4'})
    for(const z of [-.1,.12])r.pasang('kayu',kotak(.02,.17,.15,{r:0}),{x:-L/2-.004,y:.15,z,warna:'#f7f1e4'}).pasang('lampu',kotak(.012,.14,.12,{r:0}),{x:-L/2-.014,y:.165,z,bahan:{terang:1.7}})
  },{x:xr,y:yr,z:zr,s:sr})
  const gPohon=P.rakit(r=>{
    r.pasang('kayuTua',tali([[0,-.06,0],[.035,.25,.01],[.0,.5,0],[.03,.78,0]],{r:.085,sisi:10,ruas:14,lancip:.5}),{warna:'#9a6a44'})
    for(const [x,y,z] of [[.3,.84,.05],[-.3,.8,.08],[.1,.9,-.25]])r.pasang('kayuTua',tali([[.01,.48,0],[x*.5,.62,z*.5],[x,y,z]],{r:.036,sisi:7,ruas:8,lancip:.5}),{warna:'#9a6a44'})
    for(let i=0;i<5;i++){const a=i*TAU/5+.4;r.pasang('kayuTua',tali([[0,.07,0],[.1*cos(a),.01,.1*sin(a)],[.2*cos(a),-.06,.2*sin(a)]],{r:.035,sisi:6,ruas:6,lancip:.3}),{warna:'#8a5d3c'})}
  },{x:xp,y:yp,z:zp,s:sp}),tajuk=P.rakit(r=>{
    for(const [i,[x,y,z,j]] of [[0,.2,0,.31],[-.3,.05,.08,.23],[.31,.08,.04,.24],[.06,.02,.24,.22],[-.14,.38,.02,.23],[.18,.36,.02,.23],[.02,.52,0,.19],[-.02,.1,-.24,.25]].entries())r.pasang('daun',bola(j,{sisi:14}),{x,y:y-j,z,warna:['#5fb050','#4f9f4a','#74c05c','#58a84e'][i%4]})
  },{y:.88},gPohon)
  const PUNCAK=()=>new Vector3(xp+.02*sp,yp+1.56*sp,zp),UJUNG=new Vector3(xr,yr+(ATAP+BUB+.41)*sr,zr+.08*sr),KAKI=UJUNG.clone();KAKI.y-=.42*sr
  // Retakan kulit pohon yang membara sebentar setelah tersambar.
  const uR={uK:{value:0}},retak=pasang(lembar(2,14,(i,j)=>{const v=j/14,y=campur(.78,.02,v),l=.03*sin(PI*min(1,v*1.15))*(1+.5*sin(j*2.7));return [.035*sin(v*3+.6)+(i-1)*l+.02*sin(j*1.9),y,.088-.035*(1-v),i/2,v]}),bahan('varying vec2 vUv;uniform float uK;void main(){vUv=uv;vec3 p=position;p.x=mix(.02,p.x,min(1.,uK*1.6));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}','varying vec2 vUv;uniform float uK;void main(){float x=abs(vUv.x-.5)*2.;gl_FragColor=vec4(mix(vec3(1.9,.75,.2)*uK,vec3(.1,.05,.03),smoothstep(.2,.95,x)*.8+.2*(1.-uK)),smoothstep(0.,.25,uK)*smoothstep(1.,.8,x));}',uR,{transparent:true,depthWrite:false,side:DoubleSide}),gPohon,5)
  const polosan=g=>{const q=g.index?g.toNonIndexed():g;for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}
  const semak=banyak(P,{n:16,bentuk:mergeGeometries([new SphereGeometry(.07,8,5).translate(0,.03,0),new SphereGeometry(.05,7,5).translate(.06,.02,.02)]),kasar:1.1,warna:['#4c9447','#5fa84a','#79bd55']}),bunga=banyak(P,{n:26,bentuk:mergeGeometries([new SphereGeometry(.016,6,4).translate(0,.05,0),tabung(.003,.003,.05,{sisi:3,r:0})].map(polosan)),warna:['#ffd25a','#ff8f8f','#ffffff','#c79bff']})
  for(const [b,n] of [[semak,16],[bunga,26]]){
    let i=0
    for(let k=0;k<600&&i<n;k++){const x=campur(T.X[0]+.08,T.X[1]-.08,acak()),z=campur(T.Z[0]+.08,T.Z[1]-.06,acak());if(hypot(x-xr,z-zr)<.52||hypot(x-xp,z-zp)<.2||hypot(x-xk,z-zk)<.24||jalan(x,z)||abs(x-xr-.5)<.16&&z>zr||n===16&&z>.35)continue;b.atur(i++,{x,y:tinggi(x,z)-.008,z,ry:acak()*6,s:.75+.6*acak()})}
    b.tuntas()
  }

  // --- Penangkal petir: batang yang digeser tangan, lalu kabelnya turun sampai ke dalam tanah ---
  const logam={pancar:'#a8552a',terang:.35},batang=P.rakit(r=>{
    r.pasang('mainan',tabung(.014,.01,.34,{sisi:12}),{warna:'#f0a268',bahan:logam}).pasang('mainan',tabung(.016,.001,.09,{sisi:12,r:0}),{y:.33,warna:'#ffd9a0',bahan:logam}).pasang('mainan',bola(.028,{sisi:14}),{y:.24,warna:'#f0a268',bahan:logam}).pasang('mainan',tabung(.034,.026,.05,{sisi:14}),{warna:'#e6b354',bahan:logam}).pasang('mainan',cincin(.05,.008,{sisi:20,ruas:5}),{y:.12,warna:'#e6b354',bahan:logam})
  },{x:xk,y:yk+.06,z:zk,s:sr}),RAK=batang.position.clone()
  const X=x=>xr+x*sr,Y=y=>yr+y*sr,Z=z=>zr+z*sr,xs=X(L/2+.03),zd=Z(DD/2-.06),depan=T.Z[1]+.012,jalurKabel=[[X(0),Y(ATAP+BUB+.03),Z(.08)],[X(.12),Y(ATAP+BUB-.055),Z(.12)],[X(.3),Y(ATAP+.1),zd],[X(L/2+.1),Y(ATAP-.02),zd],[xs+.01,Y(ATAP-.12),zd],[xs,Y(.2),zd],[xs,Y(.03),zd+.02],[xs,tinggi(xs,zd+.15)+.012,zd+.14],[xs,tinggi(xs,T.Z[1]-.1)+.012,T.Z[1]-.08],[xs,YT-.03,depan],[xs,.3,depan],[xs,.17,depan]]
  const kurva=new CatmullRomCurve3(jalurKabel.map(p=>new Vector3(...p)),false,'centripetal'),NT=90,kabel=new Mesh(new TubeGeometry(kurva,NT,.013,7),M.bahan('tembaga',{warna:'#f0a268',lapuk:[0,0,0,0],pancar:'#8a4420',terang:.3}));kabel.userData.tanpaPeta=true;kabel.frustumCulled=false;D.isi.add(kabel)
  P.rakit(r=>r.pasang('tembaga',tabung(.02,.03,.2,{sisi:12}),{x:xs,y:.13,z:depan}).pasang('tembaga',kotak(.2,.03,.03,{r:.008}),{x:xs,y:.125,z:depan}))
  const arus=alir(P,{titik:jalurKabel,n:26,warna:'#fff0a0',terang:2.4,laju:0,bentuk:new SphereGeometry(.026,8,6)});arus.atur({nyala:0})
  const sebar=cahaya(P,[xs,.2,depan+.03],.3,{warna:'#ffd27a',kuat:0})

  // --- Awan badai ---
  const awan=new Group(),[RX,RY]=T.R,uA={uKilat:{value:0},uMuat:{value:0},uSambar:{value:new Vector3()}};awan.position.set(...T.awan);D.isi.add(awan)
  {
    const n=78,b0=new PlaneGeometry(2,2),g=new InstancedBufferGeometry(),isi=[];g.index=b0.index;g.setAttribute('position',b0.attributes.position)
    for(let i=0;i<n;i++){const v=i/n,y=v<.3?-.78+.25*acak():v<.72?-.5+1*acak():.45+.5*acak(),lebar=y<-.5?.95:y<.35?.82:.98,a=acak()*TAU,q=sqrt(acak())*lebar;isi.push({x:q*cos(a)*RX,y:y*RY,z:q*sin(a)*.42,s:(y<-.5?.27:.3+.12*acak())*(tegak?1:.82),b:acak()*9})}
    isi.sort((a,b)=>a.z-b.z);g.setAttribute('aA',new InstancedBufferAttribute(new Float32Array(isi.flatMap(b=>[b.x,b.y,b.z,b.s])),4));g.setAttribute('aB',new InstancedBufferAttribute(new Float32Array(isi.map(b=>b.b)),1));g.instanceCount=n
    pasang(g,bahan(`attribute vec4 aA;attribute float aB;varying vec2 vQ;varying vec3 vL;varying float vB;uniform float uWaktu;void main(){vQ=position.xy;vB=aB;vec3 c=aA.xyz+vec3(.018*sin(uWaktu*.5+aB*3.),.012*sin(uWaktu*.7+aB*5.),0.);vL=c+vec3(position.xy*aA.w,0.);vec4 p=modelViewMatrix*vec4(c,1.);p.xy+=position.xy*aA.w*1.25*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
      `varying vec2 vQ;varying vec3 vL;varying float vB;uniform float uKilat,uMuat;uniform vec3 uSambar;
      void main(){float r=length(vQ);if(r>1.)discard;vec2 s=vec2(vB*.37,vB*.71);vec4 a=texture2D(uDerau,vQ*.16+s+uWaktu*.0015),b=texture2D(uDerau,vQ*.37+s.yx-uWaktu*.003);float n=a.r*.62+b.g*.38,m=texture2D(uDerau,vQ*.16+s+uWaktu*.0015+vec2(-.012,.02)).r*.62+b.g*.38;
        float alfa=smoothstep(.98,.4,r+(n-.5)*1.25);vec3 N=normalize(vec3(vQ*.95,sqrt(max(.05,1.-r*r))));float h=clamp(vL.y/${RY.toFixed(2)}*.5+.5,0.,1.),l=clamp(dot(N,normalize(vec3(-.45,.8,.45)))*.5+.42+(n-m)*3.2+(n-.5)*.35,0.,1.);
        vec3 c=mix(vec3(.022,.028,.075),vec3(.36,.43,.72),l*l*(.28+.85*h));c*=mix(1.,.72,uMuat*(1.-h));c+=vec3(.16,.13,.3)*pow(1.-max(0.,N.z),2.)*.35*h;
        float d=length((vL-vec3(0.,-.1,0.))*vec3(.9,1.5,1.)),denyut=uMuat*(.5+.5*sin(uWaktu*2.1+vB*1.7))*.16;c+=vec3(.34,.42,1.1)*denyut*exp(-d*d*2.6)*n*2.;
        float e=length(vL-uSambar);c+=vec3(.75,.85,1.5)*uKilat*exp(-e*e*3.4)*(.35+.9*n);
        gl_FragColor=vec4(c,alfa*.93);}`,uA,{transparent:true,depthWrite:false}),awan,6)
  }
  // Butir es: yang ringan terangkat, yang berat turun. Muatan + dan − terkumpul di dua sisinya.
  const NE=34,NT2=13,es=banyak(P,{n:NE,bentuk:new SphereGeometry(1,7,5),warna:'#eef7ff',pancar:'#9fc4ff',terang:.5,induk:awan}),esIsi=Array.from({length:NE},(_,i)=>({berat:i%3===0,x:(acak()-.5)*1.5*RX,k:acak(),v:.7+.6*acak(),f:acak()*9}))
  const merah={bahan:'lampu',pancar:'#ff6a3c',warna:'#ff8a5a',terang:1.5},tPlus=banyak(P,{n:NT2,bentuk:tambah(),...merah,induk:awan}),tMin=banyak(P,{n:NT2,bentuk:kurang(),bahan:'lampu',pancar:'#3fa8ff',warna:'#7cc8ff',terang:1.9,induk:awan}),tTanah=banyak(P,{n:7,bentuk:tambah(),...merah})
  const letakTanda=Array.from({length:NT2},(_,i)=>{const a=((i*5)%NT2-6)/6;return {a:a*.78*RX,b:((i*7)%3-1)*.17*RY+(.5-abs(a))*.14*RY}})
  const bentur=kepulan(P,{n:26,tambah:true,warna:'#cfe4ff',alfa:1.6,kusut:0,tumbuh:.4,induk:awan,urut:10,lahir(b,a){b.x=(a()-.5)*1.4*RX;b.y=(a()-.5)*.8*RY;b.z=.45;b.umur=.3;b.besar=.05+.04*a()}})
  const uH={uDeras:{value:0},uBawah:{value:-2}}
  {
    const n=150,b0=new PlaneGeometry(1,1),g=new InstancedBufferGeometry();g.index=b0.index;g.setAttribute('position',b0.attributes.position);g.setAttribute('uv',b0.attributes.uv);g.setAttribute('aA',new InstancedBufferAttribute(new Float32Array(Array.from({length:n},()=>[(acak()*2-1)*RX*.86,(acak()*2-1)*.5,acak(),acak()]).flat()),4));g.instanceCount=n
    pasang(g,bahan('attribute vec4 aA;uniform float uWaktu,uBawah;varying vec2 vUv;varying float vA;void main(){vUv=uv;vA=aA.w;float k=fract(aA.z+uWaktu*(1.1+.5*aA.w));vec4 p=modelViewMatrix*vec4(aA.x+.06*k,mix(-.25,uBawah,k),aA.y,1.);p.x+=position.x*.007;p.y+=position.y*.13;gl_Position=projectionMatrix*p;}','varying vec2 vUv;varying float vA;uniform float uDeras;void main(){if(vA>uDeras)discard;gl_FragColor=vec4(.62,.78,1.,.34*vUv.y*smoothstep(.5,.2,abs(vUv.x-.5)));}',uH,{transparent:true,depthWrite:false}),awan,5)
  }

  // --- Kilat, cahayanya, gelombang bunyi, asap ---
  const kilat=buatKilat(D.isi,bahan),suluh=buatSuluh(M,{induk:D.isi,warna:'#b9ccff',kuat:5.5,jarak:4.5,luruh:1.3,nyala:0}),kilau=cahaya(P,[0,0,0],.3,{warna:'#a9c4ff',kuat:0})
  buatSuluh(M,{induk:D.isi,di:[xr-.1,yr+.4,zr+.75],warna:'#ffb060',kuat:.9,jarak:1.8,luruh:1.3})
  const SG=17,uG={uR:{value:0},uKuat:{value:0},uLuas:{value:2}},gelombang=pasang(new PlaneGeometry(2,2).rotateX(-PI/2),bahan('varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`uniform float uR,uKuat,uLuas;varying vec2 vUv;void main(){float r=length(vUv*2.-1.)*${SG}.,a=0.;for(int i=0;i<4;i++){float q=uR-float(i)*.3;if(q>0.)a+=smoothstep(.085,.0,abs(r-q))*(1.-.22*float(i));}gl_FragColor=vec4(vec3(.4,.62,1.2)*a*uKuat*smoothstep(uLuas,uLuas*.6,r),1.);}`,uG,{transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending}),D.isi,4);gelombang.scale.setScalar(SG)
  const uap=kepulan(P,{n:34,warna:'#eef2ff',teduh:'#8f9cc4',alfa:.6,tumbuh:3,lahir(b,a){const y=.1+.65*a();Object.assign(b,{x:xp+(a()-.5)*.1,y:yp+y*sp,z:zp+.1*sp,vx:(a()-.5)*.35,vy:.3+.25*a(),vz:.12*a(),umur:1.8+a(),besar:.045+.04*a()})}})
  const daun=banyak(P,{n:16,bentuk:new SphereGeometry(.022,6,4).scale(1.5,.3,1),warna:['#74c05c','#5fb050','#a5d86a']}),daunIsi=Array.from({length:16},()=>({t:9,x:0,y:0,z:0,f:0}))
  const papan=(l,o)=>P.rakit(r=>r.pasang('kayu',kotak(l,.17,.045,{r:.03,ruas:2}),{warna:'#c98a4c'}).pasang('mainan',kotak(l-.08,.115,.012,{r:.02}),{y:.027,z:.024,warna:'#fff6e4',bahan:{pancar:'#ffeecb',terang:.35}}),o)
  const tulisKm=P.tulis('0 km',[0,.085,.036],{induk:papan(.6,tegak?{x:-.62,z:T.Z[1]+.14,rx:-.22}:{x:-1.4,y:YT-.02,z:.8,rx:-.2,ry:.12}),tinggi:.1,warna:'#12344a'}),tulisS=P.tulis('0 detik',[0,.085,.036],{induk:papan(.72,tegak?{x:.2,z:T.Z[1]+.14,rx:-.22}:{x:-.65,y:YT-.02,z:.84,rx:-.2,ry:.06}),tinggi:.1,warna:'#12344a'})

  // --- Keadaan ---
  const z={muatan:0,tahan:false,tiup:0,km:0,jalan:0,terpasang:false,kabel:0,sambar:null,guntur:null,kali:0,kaliLogam:0,jauhTerdengar:0,sejak:9,retak:0,goyang:0,hangat:0,tunjuk:0}
  const aturKm=n=>{z.km=n;tulisKm.ganti(String(n).replace('.',',')+' km')}
  const sasaran=()=>z.km>=.5?new Vector3(awan.position.x+.25,awan.position.z<-3.4?-1.72:-1.1,awan.position.z):z.terpasang?UJUNG.clone():PUNCAK()
  const asal=()=>{const b=sasaran(),p=awan.position;return new Vector3(campur(p.x,b.x,z.km<.5?.55:0),p.y-RY*.72*awan.scale.y,p.z+.15)}
  function menyambar(){
    const a=asal(),b=sasaran(),km=z.km;kilat.susun(a,b,km>=.5?1+km*.55:1)
    z.sambar={t:0,b,km,logam:km<.5&&z.terpasang,pohon:km<.5&&!z.terpasang,sudah:false};awan.worldToLocal(uA.uSambar.value.copy(a));suluh.cahaya?.position.set(campur(a.x,b.x,.7),campur(a.y,b.y,.7),b.z+.5);kilau.mesh.position.copy(b)
    tulisS.ganti('0 detik');if(km<.5)toleh(P,b)
  }
  function kena(s){
    z.kali++;if(s.logam)z.kaliLogam++;z.sejak=0;P.main('zap',{kuat:s.km>=.5?.16:.34,laju:.8})
    z.guntur={t:0,jeda:max(.35,s.km*3),km:s.km,b:s.b.clone(),L:max(.8,hypot(s.b.x-.2,s.b.z-.8)),hitung:0}
    if(s.pohon){z.retak=1;z.goyang=1;uap.letus(20);for(const d of daunIsi)Object.assign(d,{t:-.5*acak(),x:xp+(acak()-.5)*.9*sp,y:yp+(.8+.6*acak())*sp,z:zp+(acak()-.3)*.5*sp,f:acak()*9})}
    if(s.logam){z.hangat=1;P.percik(UJUNG,{jumlah:10,sebar:.7,naik:.6,warna:['#ffe08a','#bcd4ff']})}
  }
  const bergemuruh=g=>{const j=g.km/3;P.main('guntur',{kuat:campur(.85,.4,j),laju:campur(1,.72,j)});if(!diam)M.kam.hentak(campur(.03,.006,j));z.goyang=max(z.goyang,campur(.6,.15,j));if(g.km>=1)z.jauhTerdengar++}
  const pasangBatang=ya=>{z.terpasang=ya;const a=batang.position.clone(),b=ya?KAKI:RAK;M.gerak.dari(.45,(k,t)=>{batang.position.lerpVectors(a,b,k);batang.position.y+=.12*sin(PI*t)},{atas:batang});P.main(ya?'kunci':'taruh',{kuat:.45});if(ya)P.percik(KAKI,{jumlah:8,sebar:.7,naik:.8})}
  P.seret(batang,{benda:'penangkal',bidang:'layar',jangkau:54,mulai(){z.terpasang=false;P.main('pita',{kuat:.25})},gerak(p){batang.position.copy(p);batang.position.y=max(p.y,YT)},
    lepas(){const [a,b]=D.diLayar(batang.position),[c,d]=D.diLayar(KAKI);pasangBatang(hypot(a-c,b-d)<78)}})
  const tanpaPantul=g=>g.traverse(x=>{if(x.isMesh)x.layers.set(1)})
  for(const g of D.isi.children)if(g!==awan&&g!==kilat.m)tanpaPantul(g)
  for(const x of M.adegan.children)if(x.name.startsWith('meja')||x.name==='kila'||x.name==='tera')tanpaPantul(x)
  const lompatan=x=>x<0?0:min(1,x/.06)*exp(-max(0,x-.06)*5),nolkan=()=>{if(z.km){aturKm(0);P.atur('jarak',{nilai:0})}},isiAwan={tahan:'awan',lama:1500}

  return {
    bunyi:['guntur','zap','hujan','kunci'],
    kendali:[
      {kode:'awan',jenis:'tahan',nama:'Awan',ikon:'petir',warna:'#6a5fd0',ubah(ya){z.tahan=ya}},
      {kode:'jarak',jenis:'geser',nama:'Jarak badai',kiri:'awan',kanan:'jauh',min:0,maks:3,langkah:.5,nilai:0,warna:'#4f8fd8',baca:n=>String(n).replace('.',',')+' kilometer',ubah:aturKm}],
    benda:lensaY4({tegak,awan,RX,RY,batang,gRumah,sasaran,asal,xr,yr,zr,sr,xp,yp,zp,sp}),
    misi:[
      {siap(){z.kali=0;z.muatan=min(z.muatan,.3)},cek:()=>z.kali>0&&z.sejak>1.5,langkah:()=>z.sambar||z.kali?null:isiAwan,titik:()=>PUNCAK()},
      {siap(){if(z.terpasang)pasangBatang(false);nolkan();z.kaliLogam=0;z.muatan=min(z.muatan,.3)},cek:()=>z.kaliLogam>0&&z.sejak>2.2,langkah:()=>z.sambar||z.kaliLogam?null:z.terpasang?isiAwan:{seret:[batang.position.clone().add(new Vector3(0,.16*sr,0)),KAKI.clone().add(new Vector3(0,.16*sr,0))]},titik:()=>UJUNG.clone()},
      {siap(){z.jauhTerdengar=0;nolkan();z.muatan=min(z.muatan,.3)},cek:()=>z.jauhTerdengar>0,langkah:()=>z.km<1?{geser:'jarak',ke:2}:z.sambar||z.guntur?null:isiAwan}],
    tiap(dt,t){
      z.sejak+=dt
      // Badai menjauh: awannya sungguh pindah ke atas laut.
      z.jalan=dekati(z.jalan,z.km/3,2.2,dt);const j=z.jalan;awan.position.set(campur(T.awan[0],T.jauh[0],j**.7),campur(T.awan[1],T.jauh[1],j**.45),campur(T.awan[2],T.jauh[2],j));awan.scale.setScalar(1+.35*j)
      // Muatan naik selagi ditahan; sambaran mengurasnya.
      const sibuk=!!z.sambar||!!z.guntur
      if(z.tahan&&!sibuk)z.muatan=min(1,z.muatan+dt/3.9);else if(z.sambar?.sudah)z.muatan=max(0,z.muatan-dt*2.6);else z.muatan=max(0,z.muatan-dt*.02)
      if(z.muatan>=1&&!sibuk)menyambar()
      const S=z.sambar;z.tiup=dekati(z.tiup,z.tahan&&!S?1:0,3,dt)
      uA.uMuat.value=z.muatan;uH.uDeras.value=dekati(uH.uDeras.value,.3+.6*z.muatan,2,dt);uH.uBawah.value=(campur(YT,-1.7,jepit(j*3))-awan.position.y)/awan.scale.y
      for(const [i,b] of esIsi.entries()){b.k+=dt*b.v*(.07+.75*z.tiup)*(diam?.5:1);if(b.k>=1){b.k-=1;b.x=(acak()-.5)*1.5*RX}const y=(b.berat?1-2*b.k:2*b.k-1)*.74*RY;es.atur(i,{x:b.x+.05*sin(t*(1+2*z.tiup)+b.f),y,z:.44,s:(b.berat?.034:.016)*min(1,b.k*7,(1-b.k)*7)})}es.tuntas()
      bentur.deras(z.tiup>.3?16*z.tiup:0)
      for(const [i,q] of letakTanda.entries()){const s=.115*lunak(i/NT2*.92,i/NT2*.92+.07,z.muatan)*(tegak?1:.86),g=.012*sin(t*2+i);tPlus.atur(i,{x:q.a,y:.5*RY+q.b+g,z:.47,s});tMin.atur(i,{x:q.a+.05,y:-.56*RY+q.b-g,z:.47,s})}tPlus.tuntas();tMin.tuntas()
      {const c=z.km<.5?z.terpasang?UJUNG:PUNCAK():null,l=z.terpasang?.13:.42*sp;for(let i=0;i<7;i++){const a=(i-3)/3;tTanah.atur(i,c?{x:c.x+a*l,y:c.y-(z.terpasang?.05+.1*(i%2):.02+.24*a*a*sp),z:c.z+.16,s:.075*lunak(.35+i*.07,.5+i*.07,z.muatan)}:{s:0})}tTanah.tuntas()}
      // Kilat: lidah redup turun dulu, lalu satu terang dan satu susulan yang lebih lembut.
      let terang=0
      if(S){
        S.t+=dt;const q=S.t-.24;if(q>=0&&!S.sudah){S.sudah=true;kena(S)}
        terang=diam?.6*lompatan(q):lompatan(q)+.5*lompatan(q-.46);kilat.u.uMaju.value=min(1,S.t/.24);kilat.u.uK.value=q<0?.22:terang;kilat.m.visible=true
        if(S.t>1.7){z.sambar=null;kilat.m.visible=false}
      }else if(P.fokus==='kilat'){
        // Dilihat dari dekat, kilatnya ditahan menyala redup tanpa berkedip.
        z.tunjuk-=dt;if(z.tunjuk<=0){z.tunjuk=3.4;kilat.susun(asal(),sasaran(),z.km>=.5?1+z.km*.55:1)}
        kilat.m.visible=true;kilat.u.uMaju.value=1;kilat.u.uK.value=.75*lunak(0,.7,3.4-z.tunjuk)*lunak(0,.7,z.tunjuk)
      }else kilat.m.visible=false
      const dekat=S?S.km<.5?1:.25:0;uA.uKilat.value=dekati(uA.uKilat.value,S?S.t<.24?.25:terang*.9:0,16,dt);suluh.pasang(terang*dekat*.8);kilau.atur({kuat:terang*.8,r:S?.3+S.km*.35:.3})
      // Guntur menyusul. Gelombangnya merambat ke desa selama jedanya.
      const G=z.guntur,tunjukG=!G&&!S&&P.fokus==='guntur'
      if(G){
        G.t+=dt;const n=min(round(G.jeda),floor(G.t+.02));if(n!==G.hitung){G.hitung=n;tulisS.ganti(n+' detik');P.main('klik',{kuat:.22,laju:.8+n*.05})}
        gelombang.position.set(G.b.x,G.km<.5?YT+.07:.045,G.b.z);uG.uLuas.value=G.km<.5?1.5:G.L*1.15;uG.uR.value=G.L*G.t/G.jeda;uG.uKuat.value=min(1,G.t*5)*lunak(G.jeda+1,G.jeda,G.t)
        if(!G.bunyi&&G.t>=G.jeda){G.bunyi=true;bergemuruh(G)}
        if(G.t>G.jeda+1)z.guntur=null
      }else if(tunjukG){const b=sasaran(),k=(t*.45)%1;gelombang.position.set(b.x,z.km<.5?YT+.07:.045,b.z);uG.uLuas.value=z.km<.5?1.5:6;uG.uR.value=k*(z.km<.5?1.7:4);uG.uKuat.value=sin(PI*k)}
      gelombang.visible=!!G||tunjukG
      // Pohon berasap sebentar lalu pulih; penangkal membawa arusnya ke tanah.
      z.retak=max(0,z.retak-dt/4.2);uR.uK.value=z.retak;retak.visible=z.retak>.01;uap.deras(z.retak>.3?9*z.retak:0)
      z.goyang=max(0,z.goyang-dt*.9);const g=diam?0:z.goyang;tajuk.rotation.z=.02*sin(t*1.1)+.07*g*sin(t*23);tajuk.rotation.x=.05*g*sin(t*19+1);gRumah.position.x=xr+.006*g*sin(t*51)
      for(const [i,d] of daunIsi.entries()){d.t+=dt;if(d.t>0&&d.t<4)daun.atur(i,{x:d.x+.07*sin(d.t*3+d.f),y:max(tinggi(d.x,d.z)+.01,d.y-.38*d.t),z:d.z,rx:d.t*2+d.f,rz:sin(d.t*3+d.f)*.6,s:lunak(4,3.2,d.t)*min(1,d.t*6)});else daun.atur(i,{s:0})}daun.tuntas()
      z.kabel=dekati(z.kabel,z.terpasang?1:0,z.terpasang?2.4:7,dt);kabel.visible=z.kabel>.02;kabel.geometry.setDrawRange(0,floor(NT*min(1,z.kabel*1.02))*7*6)
      z.hangat=max(0,z.hangat-dt/2);arus.atur({laju:z.hangat>0?2.6:0,nyala:lunak(0,.35,z.hangat)});sebar.atur({kuat:.9*z.hangat,r:.2+.25*(1-z.hangat)})
      P.dengung('hujan',true,{kuat:.16})
    }}
}

function lensaY4({tegak,awan,RX,RY,batang,gRumah,sasaran,asal,xr,yr,zr,sr,xp,yp,zp,sp}){
  const V=(x,y,z)=>new Vector3(x,y,z),ukur=(q,k)=>{q.userData.s0??=q.scale.clone();q.scale.copy(q.userData.s0).multiplyScalar(max(.001,k));q.userData.k=k},tengahKilat=()=>asal().lerp(sasaran(),.5)
  return {
    awan:{titik:()=>awan.position.clone(),pin:()=>awan.position.clone().add(V(-RX*.62,RY*.62,.5)),r:tegak?1:.8,angkat:4,
      // Es ringan naik, es berat turun. Tiap tabrakan memindahkan muatan: yang ringan menjadi +, yang berat menjadi −.
      lensa(K){K.latar('#3a4a8c','#141b42')
        const kilap=Array.from({length:4},()=>({p:K.pendar(0,0,.34,.01,{warna:'#dff0ff',kuat:0}),t:1}));let ke=0
        const berat=K.butir({n:7,r:.1,sisi:14,warna:'#dfeaff',pancar:'#8fa8e0',terang:.3,mula(b,i,a){b.k=i/7;b.x0=-.6+i*.2+.05*a();b.f=a()*9;b.z=.06;b.m=0},gerak(b,dt,t){b.k+=dt*.17;if(b.k>=1){b.k-=1;b.m=0;berat.warnai(b,'#dfeaff')}b.y=campur(1.05,-.62-.12*sin(b.f*3),lunak(0,.8,b.k));b.x=b.x0+.03*sin(t*1.3+b.f);b.s=min(1,b.k*9,(1-b.k)*9);b.rz=t*.6+b.f}})
        const ringan=K.butir({n:20,bentuk:new SphereGeometry(.05,6,4).scale(1,1.3,1),warna:'#ffffff',pancar:'#9fc0ff',terang:.45,mula(b,i,a){b.k=i/20;b.x0=-.72+1.44*((i*.618)%1);b.f=a()*9;b.z=.16;b.m=0},gerak(b,dt,t){
          b.k+=dt*.2;if(b.k>=1){b.k-=1;b.m=0;ringan.warnai(b,'#ffffff')}b.y=campur(-1.05,.6+.14*sin(b.f*3),lunak(0,.8,b.k));b.x=b.x0+.06*sin(t*2+b.f);b.s=min(1,b.k*9,(1-b.k)*9);b.ry=t*2+b.f
          if(!b.m&&b.y<.45)for(const q of berat.isi)if(hypot(q.x-b.x,q.y-b.y)<.15){b.m=q.m=1;ringan.warnai(b,'#ff9a72');berat.warnai(q,'#63b4ff');const s=kilap[ke++%4];s.t=0;s.p.position.set((b.x+q.x)/2,(b.y+q.y)/2,.34);break}}})
        K.tiap(dt=>{for(const s of kilap){s.t=min(1,s.t+dt*3);s.p.scale.setScalar(.06+.16*s.t);s.p.material.uniforms.uKuat.value=1.1*(1-s.t)}})
        const ikut=(sumber,n,bentuk,warna,s0,z)=>K.butir({n,bentuk,warna,terang:1.3,mula(b){b.s=0;b.z=z;b.k=0},gerak(b,dt,t,i){const q=sumber.isi[i];b.k=dekati(b.k,q.m,8,dt);b.x=q.x;b.y=q.y+(sumber===ringan?.11:0);b.s=s0*b.k*q.s}})
        ikut(ringan,20,tambah(),'#ff6a3c',.1,.28);ikut(berat,7,kurang(),'#ffffff',.13,.26)}},
    kilat:{titik:tengahKilat,pin:()=>tengahKilat().add(V(tegak?.42:.5,.02,.1)),r:tegak?1.05:.85,angkat:6,
      // Kita turun menyusuri jalurnya: lebarnya tetap tiga sentimeter, panjangnya berkilo-kilometer.
      lensa(K){K.latar('#2c3a7a','#0f1538');const TP=2.4,zig=[[0,0],[.1,.3],[-.05,.62],[.07,.95],[-.1,1.3],[.04,1.66],[-.06,2.05]],t=[];for(let k=-1;k<3;k++)for(const [x,y] of zig)t.push([x,y+k*TP,0])
        const jalur=K.rakit(r=>{r.pasang('mainan',tali(t,{r:.05,sisi:10,ruas:120}),K.nyala('#dbe6ff',2));for(const [x,y,s] of [[.07,.95,1],[-.05,.62,-1],[-.06,2.05,-1]])for(let k=-1;k<2;k++)r.pasang('mainan',tali([[x,y+k*TP,0],[x+s*.16,y-.12+k*TP,0],[x+s*.2,y-.28+k*TP,0],[x+s*.36,y-.42+k*TP,0]],{r:.022,sisi:6,ruas:12,lancip:.2}),K.nyala('#8fa8ff',1.1))})
        const halo=K.pendar(0,0,.05,1,{warna:'#7f9cff',kuat:.55});halo.scale.set(.42,.95,1)
        let m=0;const km=[1,2,3].map(n=>K.tulis(n+' km',[.5,0,.2],{tinggi:.15,warna:'#ffffff'}))
        K.butir({n:16,r:.11,sisi:12,warna:'#7f8cc4',terang:.12,mula(b,i,a){b.x=(i%2?1:-1)*(.35+.5*a());b.y0=i*.34;b.z=-.3;b.s0=.6+.7*a()},gerak(b){b.y=((b.y0+m*.6)%5.4)-1.4;b.s=b.s0}})
        K.tiap((dt,t)=>{m+=dt*.55;jalur.position.y=m%TP;halo.material.uniforms.uKuat.value=.5+.08*sin(t*3);for(const [i,q] of km.entries()){const y=((m-i*1.5)%4.5+4.5)%4.5-1.3;q.position.y=y;const s=lunak(.82,.6,abs(y-.06));ukur(q,s);q.visible=s>.01}})
        // Jangka sorong yang menjepit jalurnya.
        K.rakit(r=>{r.pasang('mainan',kotak(.96,.17,.05,{r:.02}),{x:-.3,y:-.56,...K.nyala('#fff3d6',.3)});for(const x of [-.16,.16])r.pasang('mainan',kotak(.045,.42,.06,{r:.012}),{x,y:-.46,...K.nyala('#e6b354',.35)});for(let i=0;i<9;i++)r.pasang('mainan',kotak(.008,i%2?.035:.06,.01,{r:0}),{x:-.16+i*.04,y:-.42,z:.03,...K.nyala('#12344a',.05)})},{z:.2})
        K.tulis('3 cm',[-.42,-.475,.26],{tinggi:.13})}},
    guntur:{titik:()=>{const b=sasaran();return V(b.x,max(.45,b.y-.9),b.z+.2)},pin:()=>{const b=sasaran();return b.z<-1.5?V(b.x+1.1,b.y+.9,b.z):tegak?V(-1.02,.62,.5):V(-1.62,.62,.1)},r:tegak?1.05:.95,angkat:22,
      // Cahaya dan bunyi berlomba sejauh satu kilometer. Cahayanya tiba seketika, bunyinya pada hitungan ketiga.
      lensa(K){K.latar('#35468c','#141c46');const A=-.64,B=.54;let t0=0
        K.rakit(r=>{r.pasang('mainan',kotak(2.2,.5,.4,{r:0}),{y:-1.02,z:-.1,...K.nyala('#4f8f4a',.16)}).pasang('mainan',kotak(B-A,.05,.3,{r:.01}),{x:(A+B)/2,y:-.535,z:.02,...K.nyala('#e0bf8c',.25)})
          for(let i=0;i<=3;i++)r.pasang('mainan',kotak(.018,.07,.05,{r:0}),{x:campur(A,B,i/3),y:-.5,z:.19,...K.nyala('#12344a',.1)})
          r.pasang('mainan',bola(.3,{sisi:18}),{x:A-.06,y:.42,...K.nyala('#5a6596',.2)}).pasang('mainan',bola(.22,{sisi:16}),{x:A+.2,y:.44,...K.nyala('#66719f',.2)}).pasang('mainan',bola(.2,{sisi:16}),{x:A+.02,y:.62,...K.nyala('#7480b0',.2)})})
        const kilat=K.rakit(r=>r.pasang('mainan',pahat([[.05,.95],[-.12,.45],[-.01,.47],[-.07,0],[.15,.58],[.03,.56],[.13,.95]],.05,{r:0}),K.nyala('#ffe98a',1.3)),{x:A,y:-.5,z:.1}),silau=K.pendar(A,-.05,.2,.5,{warna:'#ffe9a0',kuat:0})
        const rumah=K.rakit(r=>r.pasang('mainan',kotak(.3,.26,.24,{r:.01}),K.nyala('#ffe9c6',.25)).pasang('mainan',pahat([[-.21,0],[.21,0],[0,.2]],.28,{r:0}),{y:.26,...K.nyala('#d9553f',.3)}),{x:B+.05,y:-.5,z:.04}),jendela=K.pendar(B+.05,-.36,.24,.16,{warna:'#fff0b0',kuat:0})
        const sinar=K.rakit(r=>r.pasang('mainan',kotak(1,.03,.02,{r:0}).translate(.5,0,0),K.nyala('#fff0a8',1.5)),{x:A,y:-.02,z:.12})
        const busur=K.rakit(r=>{for(let i=0;i<4;i++)r.pasang('mainan',cincin(.2,.018,{sisi:18,ruas:6,busur:1.7}).rotateX(PI/2).rotateZ(-.85).translate(-.2-i*.09,0,0),K.nyala('#7fd0ff',.9-.16*i))},{y:-.3,z:.2})
        const angka=[1,2,3].map(n=>K.tulis(n+'',[campur(A,B,n/3),-.69,.24],{tinggi:.19,warna:'#ffffff'}));K.tulis('1 km',[0,-.87,.24],{tinggi:.11,warna:'#ffffff'})
        K.tiap(dt=>{t0=(t0+dt)%5.4;const q=t0-.5,k=jepit(q/3),k1=q<0?0:min(1,q/.1)*exp(-max(0,q-.3)*1.6);kilat.scale.setScalar(.6+.4*min(1,k1*1.4));silau.material.uniforms.uKuat.value=.9*k1;sinar.scale.x=max(.001,jepit(q/.12)*(B-A));sinar.visible=q>0&&q<1.1;sinar.scale.y=max(.001,lunak(1.1,.5,q));jendela.material.uniforms.uKuat.value=q>.1?exp(-(q-.1)*1.1):0
          busur.visible=q>.05&&q<3.3;busur.position.x=campur(A+.1,B-.1,k);busur.scale.setScalar(lunak(3.3,3,q)*.9+.1)
          const n=q<0?0:min(3,floor(q+.02));for(const [i,a] of angka.entries())ukur(a,dekati(a.userData.k??.55,n>i?1:.55,10,dt))
          const g=q>3?exp(-(q-3)*3):0;rumah.position.x=B+.05+.02*g*sin(q*60);rumah.scale.setScalar(1+.08*g)})}},
    penangkal:{g:batang,seret:true,halus:true,titik:()=>batang.position.clone().add(V(0,.2*sr,0)),pin:()=>batang.position.clone().add(V(0,.17*sr,0)),r:.42,angkat:12,
      // Di dalam logam elektron bebas bergerak. Di dalam tembok mereka tersangkut.
      lensa(K){K.latar('#4a5b9c','#1b2450');const XK=.4
        K.rakit(r=>{for(let j=0;j<6;j++)for(let i=0;i<4;i++)r.pasang('mainan',kotak(.29,.18,.2,{r:.02}),{x:-1+i*.31+(j%2)*.15-.06,y:-.32+j*.215,...K.nyala(['#c9745a','#d4836a','#bd6650'][(i*2+j)%3],.18)});r.pasang('mainan',kotak(1.22,1.4,.14,{r:0}),{x:-.52,y:-.34,z:-.04,...K.nyala('#e2d2bc',.12)})
          r.pasang('mainan',kotak(2.2,.72,.3,{r:0}),{y:-1.06,z:-.1,...K.nyala('#8a5a3a',.16)}).pasang('mainan',kotak(2.2,.05,.32,{r:0}),{y:-.36,z:-.1,...K.nyala('#6fb858',.2)})
          for(const s of [-1,1])r.pasang('mainan',kotak(.05,1.7,.2,{r:.01}),{x:XK+s*.17,y:-.58,z:.08,...K.nyala('#f0a268',.35)});r.pasang('mainan',kotak(.3,1.7,.05,{r:0}),{x:XK,y:-.58,z:.07,...K.nyala('#a5552c',.3)})
          for(const y of [.45,0])r.pasang('mainan',kotak(.34,.06,.1,{r:.01}),{x:XK-.28,y,z:.06,...K.nyala('#8a97a3',.2)})},{z:-.1})
        K.butir({n:44,r:.04,warna:'#8ff0ff',terang:1.3,mula(b,i,a){b.k=i/44;b.d=(a()-.5)*.22;b.a=campur(-2.9,-.25,a());b.z=.16;b.v=.9+.3*a()},gerak(b,dt,t){b.k=(b.k+dt*.52*b.v)%1;const k=b.k;if(k<.72){b.x=XK+b.d+.01*sin(t*9+b.i);b.y=campur(1,-.58,k/.72);b.s=1}else{const q=(k-.72)/.28;b.x=XK+b.d+q*.75*cos(b.a);b.y=-.58+q*.34*sin(b.a);b.s=1-q}}})
        K.butir({n:9,r:.04,warna:'#8ff0ff',terang:1.1,mula(b,i,a){b.x0=-.72+(i%3)*.3;b.y0=.6-(i/3|0)*.34+.1*a();b.f=a()*9;b.z=.18},gerak(b,dt,t){b.x=b.x0+.03*sin(t*5+b.f)*cos(t*3.1+b.f);b.y=b.y0+.025*cos(t*6+b.f)}})
        const p=K.pendar(XK,-.58,.3,.3,{warna:'#ffd27a',kuat:.5});K.tiap((dt,t)=>p.scale.setScalar(.28+.03*sin(t*4)))}},
    pohon:{titik:()=>V(xp,yp+.75*sp,zp),pin:()=>V(xp-.42*sp,yp+.5*sp,zp+.2),r:tegak?.72:.6,angkat:10,
      // Air merambat naik di batang, mendidih menjadi uap saat tersambar, lalu mendorong kulitnya sampai terbelah.
      lensa(K){K.latar('#5b7fb0','#24345f');let t0=0,k=0
        K.rakit(r=>{r.pasang('mainan',kotak(.86,2.2,.1,{r:0}),{y:-1.1,z:-.2,...K.nyala('#e8bd84',.2)});for(const x of [-.3,-.1,.1,.3])r.pasang('mainan',kotak(.1,2.2,.03,{r:0}),{x,y:-1.1,z:-.14,...K.nyala('#c98f58',.18)})})
        const kulit=[-1,1].map(s=>K.rakit(r=>{for(let j=0;j<9;j++)r.pasang('mainan',kotak(.2+.05*((j*7)%3),.25,.3,{r:.035}),{x:s*(.1+.02*((j*5)%3)),y:-1.1+j*.24,...K.nyala(['#7a4f34','#8a5d3c','#6b442c'][(j*2+(s>0))%3],.2)})},{x:s*.42}))
        const bara=K.pendar(0,0,.25,1,{warna:'#ffb060',kuat:0});bara.scale.set(.5,1,1)
        K.tiap(dt=>{t0=(t0+dt)%7.5;const q=t0-2.4;k=q<0?0:lunak(0,.35,q)*lunak(4.6,2.9,q);for(const [i,g] of kulit.entries()){const s=i?1:-1;g.position.x=s*(.42+.2*k);g.rotation.z=-s*.1*k}bara.material.uniforms.uKuat.value=q<0?0:min(1,q/.1)*exp(-q*1.5)})
        const air=K.butir({n:36,r:.05,warna:'#3a9df0',pancar:'#5a9ad0',terang:.5,mula(b,i,a){b.x0=-.3+(i%4)*.2;b.k=(i/36+a()*.03)%1;b.a=a()*TAU;b.v=.7+.6*a();b.z=.05;b.u=0;b.j=0},gerak(b,dt,t){
          const q=t0-2.4,uap=q>.05&&q<3.4;if(uap!==!!b.u){b.u=uap?1:0;air.warnai(b,uap?'#ffffff':'#3a9df0');if(!uap){b.j=0;b.t=0}}
          b.k=(b.k+dt*.1)%1;b.y=campur(-1,1,b.k);if(b.u){b.j+=dt*b.v*.5;b.x=b.x0+(b.x0<0?-1:1)*b.j+.05*sin(t*8+b.a);b.y+=.25*b.j*sin(b.a);b.s=(1+2*min(1,b.j*2.4))*lunak(1.1,.7,b.j)}else{b.t=min(1,(b.t??1)+dt);b.x=b.x0+.012*sin(t*3+b.a);b.s=b.t}}})}},
    rumah:{g:gRumah,titik:()=>V(xr,yr+.4*sr,zr),pin:()=>V(xr+.02*sr,yr+.28*sr,zr+.34*sr),r:tegak?.62:.56,angkat:14,
      // Jarum berjalan tiga puluh menit sesudah guntur terakhir; awannya pergi, lalu bola boleh dimainkan lagi.
      lensa(K){const a1=new Color('#3f4f8a'),a2=new Color('#9fdcf6'),b1=new Color('#232d5c'),b2=new Color('#e9f6e6'),c1=new Color(),c2=new Color();let t0=0,k=0,s=0
        K.rakit(r=>{r.pasang('mainan',kotak(2.2,.5,.3,{r:0}),{y:-1.08,z:-.1,...K.nyala('#6fb858',.2)})
          r.pasang('mainan',tabung(.46,.46,.06,{sisi:44}).rotateX(PI/2),{x:-.3,y:.14,z:-.06,...K.nyala('#e6b354',.3)}).pasang('mainan',tabung(.41,.41,.04,{sisi:44,r:0}).rotateX(PI/2),{x:-.3,y:.14,z:0,...K.nyala('#fff8ea',.35)})
          for(let i=0;i<12;i++)r.pasang('mainan',kotak(.022,i%3?.04:.07,.02,{r:0}).translate(0,.31,0).rotateZ(-i*TAU/12),{x:-.3,y:.14,z:.05,...K.nyala('#12344a',.1)})
          r.pasang('mainan',kotak(.34,.3,.26,{r:.01}),{x:.48,y:-.6,...K.nyala('#ffe9c6',.25)}).pasang('mainan',pahat([[-.24,0],[.24,0],[0,.22]],.3,{r:0}),{x:.48,y:-.3,...K.nyala('#d9553f',.3)}).pasang('mainan',kotak(.11,.17,.02,{r:0}),{x:.48,y:-.59,z:.14,...K.nyala('#8a4f2c',.2)})})
        const jarum=K.rakit(r=>r.pasang('mainan',kotak(.032,.33,.02,{r:.005}),K.nyala('#d9452f',.4)).pasang('mainan',bola(.035,{sisi:12}).translate(0,-.035,0),K.nyala('#d9452f',.4)),{x:-.3,y:.14,z:.1})
        K.butir({n:31,r:.021,sisi:8,warna:'#35b37e',terang:.6,mula(b,i){const a=PI/2-i/30*PI;b.x=-.3+.36*cos(a);b.y=.14+.36*sin(a);b.z=.09;b.s=0},gerak(b,dt,t,i){b.s=lunak(i/30-.02,i/30+.01,k)}})
        const surya=K.pendar(.52,.46,-.1,.36,{warna:'#ffcf5a',kuat:0});K.butir({n:1,r:.13,sisi:22,warna:'#ffd25a',terang:1.1,mula(b){b.x=.52;b.y=.46;b.z=-.1;b.s=0},gerak(b){b.s=s}})
        K.butir({n:6,r:.16,sisi:14,warna:'#76819f',terang:.2,mula(b,i,a){b.x0=.36+(i%4)*.11;b.y0=.44+(i>3?.11:0);b.z=.04+i*.02;b.s0=.7+.3*a()},gerak(b){b.x=b.x0+.9*lunak(.35,.95,k);b.y=b.y0;b.s=b.s0}})
        K.butir({n:16,bentuk:new SphereGeometry(.014,6,4).scale(1,3,1),warna:'#8fc8ff',terang:.5,mula(b,i,a){b.x0=.3+.5*a();b.k=a();b.z=.05},gerak(b,dt){b.k=(b.k+dt*1.4)%1;b.x=b.x0;b.y=campur(.36,-.5,b.k);b.s=lunak(.45,.15,k)*min(1,b.k*6)}})
        K.butir({n:1,r:.085,sisi:20,warna:'#ff7a5a',terang:.35,mula(b){b.x=.12;b.z=.12;b.y=-.5},gerak(b,dt,t){b.y=-.5+.3*s*abs(sin(t*3.2));b.rz=-t*s}})
        K.rakit(r=>r.pasang('mainan',kotak(.56,.17,.03,{r:.03}),K.nyala('#fff8ea',.35)),{x:-.3,y:-.5,z:.1});K.tulis('30 menit',[-.3,-.415,.16],{tinggi:.115,warna:'#12344a'})
        K.tiap(dt=>{t0=(t0+dt)%10;k=t0<.3?0:jepit((t0-.6)/5.4);s=dekati(s,k>.97?1:0,3,dt);jarum.rotation.z=-k*PI;K.latar(c1.copy(a1).lerp(a2,lunak(.4,1,k)),c2.copy(b1).lerp(b2,lunak(.4,1,k)));surya.material.uniforms.uKuat.value=.9*s})}}}
}
