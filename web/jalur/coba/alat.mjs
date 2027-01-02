// Alat bersama Lab Kila: kepulan (uap, awan, abu), cairan bening, butiran yang mengalir di jalur, dan gelembung.
import {AdditiveBlending,BufferGeometry,CatmullRomCurve3,Color,DoubleSide,DynamicDrawUsage,Euler,Float32BufferAttribute,InstancedBufferAttribute,InstancedBufferGeometry,InstancedMesh,Matrix4,Mesh,NormalBlending,PlaneGeometry,Quaternion,ShaderMaterial,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {bola} from '../../petualangan/mesin/bentuk.mjs'
import {derauGLSL} from '../../petualangan/mesin/lukis.mjs'
import {pengacak} from '../../petualangan/logika.mjs'
import {bangunTempat,rona,tempat} from '../tempat.mjs'

const {max,min,sqrt,cos,sin,PI}=Math
export const jepit=(x,a=0,b=1)=>min(b,max(a,x)),lunak=(a,b,x)=>{const t=jepit((x-a)/(b-a));return t*t*(3-2*t)},campur=(a,b,k)=>a+(b-a)*k,dekati=(a,b,laju,dt)=>a+(b-a)*(1-Math.exp(-laju*dt))

/**
 * Kepulan lembut yang selalu menghadap kamera: uap, awan, abu, debu, percik cahaya (tambah:true).
 * lahir(b,acak) mengisi {x,y,z,vx,vy,vz,umur,besar,warna}. Pakai deras(n) untuk jumlah per detik atau letus(n) sekali banyak.
 * hidup(b,dt) boleh mengubah geraknya. diam:true berarti butirnya tetap dan diatur sendiri lewat isi[].
 */
export function kepulan(P,{n=40,warna='#ffffff',teduh='#9fb4c4',alfa=.55,tambah=false,lahir,hidup,tumbuh=1.8,diam=false,induk=P.D.isi,urut=7,kusut=.55}={}){
  const {M}=P,acak=pengacak(97),g=new InstancedBufferGeometry(),b0=new PlaneGeometry(2,2)
  g.index=b0.index;g.setAttribute('position',b0.attributes.position);g.setAttribute('uv',b0.attributes.uv)
  const A=new InstancedBufferAttribute(new Float32Array(n*4),4),B=new InstancedBufferAttribute(new Float32Array(n*4),4);A.setUsage(DynamicDrawUsage);B.setUsage(DynamicDrawUsage)
  g.setAttribute('aA',A);g.setAttribute('aB',B);g.instanceCount=n
  const bahan=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,blending:tambah?AdditiveBlending:NormalBlending,uniforms:{uTeduh:{value:new Color(teduh)},uAlfa:{value:alfa},uKusut:{value:kusut}},
    vertexShader:`attribute vec4 aA,aB;varying vec2 vUv;varying vec4 vB;varying float vS;void main(){vUv=uv*2.-1.;vB=aB;vS=aA.w;vec4 p=modelViewMatrix*vec4(aA.xyz,1.);float s=length(modelMatrix[0].xyz);p.xy+=position.xy*aA.w*s;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`precision highp float;varying vec2 vUv;varying vec4 vB;varying float vS;uniform vec3 uTeduh;uniform float uAlfa,uKusut;${derauGLSL}
      void main(){float r=length(vUv);if(r>1.||vB.a<=.003)discard;float q=fb(vUv*.32+vB.rg*3.+vec2(vS*.1,vB.a*.2),vec2(4.),3);float a=smoothstep(1.,.15,r+uKusut*(q-.45)*1.4);
        ${tambah?'gl_FragColor=vec4(vB.rgb*a*vB.a*uAlfa,1.);':'float l=clamp(.62+.42*vUv.y+.5*(q-.5),0.,1.);gl_FragColor=vec4(mix(uTeduh*vB.rgb,vB.rgb,l),a*vB.a*uAlfa);'}}`})
  const mesh=new Mesh(g,bahan);mesh.frustumCulled=false;mesh.renderOrder=urut;mesh.userData.tanpaPeta=true;induk.add(mesh)
  const isi=Array.from({length:n},()=>({hidup:diam,x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0,umur:1,besar:diam?.3:.2,a:diam?1:0,warna:new Color(warna)}))
  let laju=0,tabung=0,ke=0
  const buat=()=>{const b=isi[ke++%n];Object.assign(b,{hidup:true,t:0,umur:2,besar:.25,vx:0,vy:0,vz:0,tumbuh});b.warna.set(warna);lahir?.(b,acak);return b}
  const henti=M.tiapTokoh(dt=>{
    if(!diam){tabung+=laju*dt;while(tabung>=1){tabung--;buat()}}
    let ada=false
    for(const [i,b] of isi.entries()){
      if(b.hidup&&!diam){b.t+=dt;if(b.t>=b.umur)b.hidup=false;else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;hidup?.(b,dt)}}
      const k=diam?0:b.t/b.umur,a=b.hidup?diam?b.a:min(1,k*6)*(1-k)**1.3*(b.a||1):0;if(a>0)ada=true
      A.setXYZW(i,b.x,b.y,b.z,b.hidup?b.besar*(diam?1:1+(b.tumbuh-1)*k):0);B.setXYZW(i,b.warna.r,b.warna.g,b.warna.b,a)
    }
    mesh.visible=ada;if(ada){A.needsUpdate=B.needsUpdate=true}
  })
  M.simpanBuang(()=>{henti();bahan.dispose();b0.dispose()})
  return {mesh,isi,deras(x){laju=x},letus(x){for(let i=0;i<x;i++)buat()},bersih(){laju=0;for(const b of isi)b.hidup=false},aturAlfa(x){bahan.uniforms.uAlfa.value=x}}
}

/** Dinding dan permukaan berpetak, tinggi 1. Permukaannya cukup rapat untuk beriak halus. */
function badanCairan(r,l,d){
  const p=[],n=[],ix=[],titik=(x,y,z,a,b,c)=>{p.push(x,y,z);n.push(a,b,c);return p.length/3-1},tepi=[]
  if(r){
    const S=44,C=9;for(let i=0;i<=S;i++){const a=2*PI*i/S;tepi.push([r*cos(a),r*sin(a),cos(a),sin(a)])}
    for(let j=0;j<=C;j++)for(let i=0;i<=S;i++)titik(tepi[i][0]*j/C,1,tepi[i][1]*j/C,0,1,0)
    for(let j=0;j<C;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;ix.push(a,a+1,b,b,a+1,b+1)}
  }else{
    const A=max(2,Math.round(l*7)),B=max(2,Math.round(d*7)),sisi=(x0,z0,x1,z1,a,c,N)=>{for(let i=0;i<=N;i++)tepi.push([x0+(x1-x0)*i/N,z0+(z1-z0)*i/N,a,c,i===N])}
    for(let j=0;j<=B;j++)for(let i=0;i<=A;i++)titik((i/A-.5)*l,1,(j/B-.5)*d,0,1,0)
    for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;ix.push(a,b,a+1,b,b+1,a+1)}
    sisi(-l/2,d/2,l/2,d/2,0,1,A);sisi(l/2,d/2,l/2,-d/2,1,0,B);sisi(l/2,-d/2,-l/2,-d/2,0,-1,A);sisi(-l/2,-d/2,-l/2,d/2,-1,0,B)
  }
  let lalu=-1
  for(const [x,z,a,c,putus] of tepi){const b=titik(x,0,z,a,0,c);titik(x,1,z,a,0,c);if(lalu>=0)ix.push(lalu,b,lalu+1,lalu+1,b,b+1);lalu=putus?-1:b}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));g.setIndex(ix);return g
}
/**
 * Cairan bening dengan permukaan beriak. Bentuk: {r} tabung atau {l,d} kotak. atur({tinggi,gelora,warna}) mengubahnya.
 * Dasarnya di y=0 milik induknya.
 */
export function cairan(P,{r,l,d,tinggi=.5,warna='#2f9fd0',muka='#9fe3f2',alfa=.62,induk=P.D.isi,urut=5}={}){
  const {M}=P,g=badanCairan(r,l,d),u={uWaktu:M.U.uWaktu,uMatahari:M.U.uMatahari,uT:{value:tinggi},uG:{value:.15},uC:{value:new Color(warna)},uM:{value:new Color(muka)},uA:{value:alfa}}
  const bahan=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,uniforms:u,
    vertexShader:`varying vec3 vP,vN,vL;uniform float uT,uG,uWaktu;void main(){vec3 p=position;vL=p;p.y*=uT;if(position.y>.99){p.y+=uG*(.018*sin(p.x*9.+uWaktu*2.6)+.016*sin(p.z*11.-uWaktu*3.1)+uG*.034*sin(p.x*16.-uWaktu*8.)*sin(p.z*14.+uWaktu*7.));}vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;varying vec3 vP,vN,vL;uniform vec3 uC,uM,uMatahari;uniform float uA,uG,uWaktu;${derauGLSL}
      void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);float atas=step(.5,n.y),f=pow(1.-abs(dot(n,v)),3.);
        float q=fb(vP.xz*.35+uWaktu*.012*(1.+uG*4.),vec2(7.),3),g=smoothstep(.06,.0,abs(q-.5))*.35;
        vec3 c=mix(uC*(.55+.5*vL.y),uM,atas*.55+f*.5)+atas*g;float a=mix(uA*(1.1-.35*vL.y),uA*.72+g,atas)+f*.3;
        if(n.y<-.5)discard;gl_FragColor=vec4(c,clamp(a,0.,.95));}`})
  const mesh=new Mesh(g,bahan);mesh.renderOrder=urut;mesh.userData.tanpaPeta=true;mesh.frustumCulled=false;induk.add(mesh);M.simpanBuang(()=>bahan.dispose())
  return {mesh,get tinggi(){return u.uT.value},atur({tinggi:t,gelora,warna:w,muka:m,alfa:a}={}){if(t!==undefined){u.uT.value=max(.001,t);mesh.visible=t>.004}if(gelora!==undefined)u.uG.value=gelora;if(w)u.uC.value.set(w);if(m)u.uM.value.set(m);if(a!==undefined)u.uA.value=a}}
}

/**
 * Butiran yang mengalir di sepanjang jalur: arus listrik, air, darah, gas. atur({laju,nyala,warna(k)}) mengubahnya.
 * titik: [[x,y,z],…]. tutup:true untuk jalur yang kembali ke awal.
 */
export function alir(P,{titik,n=18,r=.035,warna='#ffe27a',terang=1.2,tutup=false,laju=.5,bentuk,tegang=.5,induk=P.D.isi,goyang=0,bahan='mainan'}={}){
  const {M}=P,kurva=new CatmullRomCurve3(titik.map(p=>new Vector3(...p)),tutup,'catmullrom',tegang),panjang=kurva.getLength(),g=bentuk||bola(r,{sisi:10}).translate(0,-r,0)
  const m=new InstancedMesh(g,M.bahan(bahan,{warna:'#ffffff',lapuk:[0,0,0,0],pancar:warna,terang}),n),mx=new Matrix4(),q=new Quaternion(),p=new Vector3(),t=new Vector3(),s=new Vector3(),x=new Vector3(1,0,0),c=new Color(),acak=pengacak(31),geser=Array.from({length:n},()=>[acak()-.5,acak()-.5,acak()-.5])
  m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.userData.tanpaPeta=true;m.instanceMatrix.setUsage(DynamicDrawUsage);induk.add(m)
  let jalan=0,kini={laju,nyala:1,warna:null}
  for(let i=0;i<n;i++)m.setColorAt(i,c.set(warna))
  const tulis=()=>{
    for(let i=0;i<n;i++){
      let k=(i/n+jalan)%1;if(k<0)k+=1
      kurva.getPointAt(k,p);kurva.getTangentAt(k,t);q.setFromUnitVectors(x,t);if(goyang)p.x+=geser[i][0]*goyang,p.y+=geser[i][1]*goyang,p.z+=geser[i][2]*goyang
      const ujung=tutup?1:min(1,k*12,(1-k)*12);m.setMatrixAt(i,mx.compose(p,q,s.setScalar(max(1e-4,kini.nyala*ujung))))
      if(kini.warna)m.setColorAt(i,c.set(kini.warna(k)))
    }
    m.instanceMatrix.needsUpdate=true;if(kini.warna)m.instanceColor.needsUpdate=true
  }
  const henti=M.tiapTokoh(dt=>{if(!m.visible)return;if(kini.laju){jalan+=kini.laju*dt/panjang;tulis()}})
  tulis();M.simpanBuang(henti)
  return {mesh:m,kurva,panjang,atur(o){Object.assign(kini,o);m.visible=kini.nyala>.01;tulis()},get k(){return jalan%1}}
}

/** Gelembung yang naik di dalam tabung atau kotak cairan. atur({deras:0..1,tinggi}). */
export function gelembung(P,{r=.4,l,d,n=26,besar=.045,tinggi=.5,induk=P.D.isi,warna='#ffffff'}={}){
  const {M}=P,acak=pengacak(53),m=new InstancedMesh(bola(besar,{sisi:10}).translate(0,-besar,0),M.bahan('kaca',{warna,kaca:[.3,.95]}),n),mx=new Matrix4(),q=new Quaternion(),p=new Vector3(),s=new Vector3(),isi=Array.from({length:n},(_,i)=>({k:acak(),i,a:0,b:0,u:1,aktif:false}))
  m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.userData.tanpaPeta=true;m.renderOrder=6;induk.add(m)
  const o={deras:0,tinggi},taruh=b=>{if(l){b.a=(acak()-.5)*l*.9;b.b=(acak()-.5)*(d||l)*.9}else{const j=r*.88*sqrt(acak()),t=acak()*2*PI;b.a=j*cos(t);b.b=j*sin(t)}b.u=.45+acak()*.9;b.k=0;b.aktif=acak()<o.deras}
  for(const b of isi){taruh(b);b.k=acak()}
  const henti=M.tiapTokoh((dt,t)=>{
    let ada=false
    for(const b of isi){b.k+=dt*(.5+.7*b.u)*(.5+.5*o.deras)/max(.3,o.tinggi)*.55;if(b.k>=1)taruh(b);if(b.aktif)ada=true;const u=b.aktif?b.u*(.35+.65*b.k):1e-4;m.setMatrixAt(b.i,mx.compose(p.set(b.a+.02*sin(t*5+b.i),b.k*o.tinggi,b.b),q,s.setScalar(u)))}
    m.visible=ada;if(ada)m.instanceMatrix.needsUpdate=true
  })
  M.simpanBuang(henti)
  return {mesh:m,atur(x){Object.assign(o,x)}}
}
/** Banyak benda kembar dalam satu panggilan gambar: lidah api, embun, batu kecil. atur(i,letak) lalu tuntas(). */
export function banyak(P,{n,bentuk,bahan='mainan',warna='#ffffff',bayang=false,induk=P.D.isi,...o}){
  const m=new InstancedMesh(bentuk,P.M.bahan(bahan,{warna:'#ffffff',lapuk:[0,0,0,0],...o}),n),mx=new Matrix4(),q=new Quaternion(),e=new Euler(),p=new Vector3(),s=new Vector3(),c=new Color()
  m.castShadow=bayang;m.receiveShadow=true;m.frustumCulled=false;m.userData.tanpaPeta=true;m.instanceMatrix.setUsage(DynamicDrawUsage);if(m.material.transparent)m.renderOrder=6;induk.add(m)
  for(let i=0;i<n;i++){m.setColorAt(i,c.set(Array.isArray(warna)?warna[i%warna.length]:warna));m.setMatrixAt(i,mx.makeScale(0,0,0))}
  return {mesh:m,atur(i,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s:k=1,sx=k,sy=k,sz=k}){m.setMatrixAt(i,mx.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s.set(max(1e-5,sx),max(1e-5,sy),max(1e-5,sz))))},warnai(i,w){m.setColorAt(i,c.set(w));m.instanceColor.needsUpdate=true},tuntas(){m.instanceMatrix.needsUpdate=true}}
}
/** Lingkaran cahaya lembut yang selalu menghadap kamera. */
export function cahaya(P,[x,y,z],r,{warna='#ffd27a',kuat=1,induk=P.D.isi}={}){
  const m=new Mesh(new PlaneGeometry(2,2),P.M.pendar({warna,kuat}))
  m.position.set(x,y,z);m.scale.setScalar(r);m.renderOrder=8;m.userData.tanpaPeta=true;induk.add(m)
  const q=new Quaternion(),henti=P.M.sebelumGambar(k=>{if(!m.visible)return;m.parent.getWorldQuaternion(q).invert();m.quaternion.copy(q).multiply(k.quaternion)})
  P.M.simpanBuang(()=>{henti();m.material.dispose()})
  return {mesh:m,atur({kuat:a,r:b,warna:w}={}){if(a!==undefined){m.material.uniforms.uKuat.value=a;m.visible=a>.005}if(b!==undefined)m.scale.setScalar(b);if(w)m.material.uniforms.uWarna.value.set(w)}}
}
/** Panggung di atas meja percobaan. kode: F dermaga, B rumah kaca, K dapur, E pelataran bintang. */
export function meja(kode,{malam=false,...o}={}){
  const T=malam?{...tempat[kode],...tempat[kode].malam}:tempat[kode]
  return {suasana:{rona:rona[T.rona]},latar:M=>bangunTempat(M,T),...o}
}
/** Kila dan Tera menonton dari atas peti di belakang meja. */
export function duduk(P,{x=1.72,y=.95,z=-1.34}={}){
  const {kila,tera,lipat}=P.D.tokoh;if(!kila)return
  lipat.akar.visible=false
  for(const [t,s] of [[kila,-1],[tera,1]]){t.akar.position.set(s*x,y,z);t.akar.scale.setScalar(.84);t.aturHadap(-s*.35)}
}
/** Menoleh ke benda yang sedang digeser atau sedang bereaksi. */
export const toleh=(P,p)=>{for(const n of ['kila','tera'])if(P.D.tokoh[n]?.akar.visible)P.D.tokoh[n].lihat(p)}
