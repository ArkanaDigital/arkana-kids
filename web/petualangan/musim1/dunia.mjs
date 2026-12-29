// Musim 1 · Pasar di Atas Cincin. Pasar terapung di cincin es sebuah planet, disambung pita biru yang bercahaya.
// Satu hari penuh: E07 fajar, E08 pagi, E09 menjelang siang, E10 tengah hari, E11 sore, E12 senja sampai malam.
import {BufferGeometry,CatmullRomCurve3,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,ShaderMaterial,Vector3,Euler,Color} from '../mesin/tiga.mjs'
import {TAU,perakit,pulau,kotak,papan,tabung,bubut,bola,cincin,batu,bintang,gerigi,kristal,tali,kubah,pahat} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur} from '../mesin/hias.mjs'
import {pengacak} from '../logika.mjs'

const {PI,sin,cos,hypot,atan2,acos,max,min,sqrt,round,abs}=Math,rad=PI/180
export const BIRU='#3d90ee',SALJU={lapuk:[0,0,0,0],timbul:.7}

/** Titik dunia dari sudut pandang kamera `putar`: r ke kanan layar, d menjauh, y ke atas. */
export const kerangka=(putar,x=0,z=0)=>{const s=sin(putar*rad),c=cos(putar*rad);return (r,d,y=0)=>[x+c*r-s*d,y,z-s*r-c*d]}
export const campur=(a,b,t)=>a+(b-a)*t

/** Langit dingin dan jernih. Planet bercincinnya sama sepanjang musim, jam dan mataharinya milik tiap episode. */
export function langitCincin(M,{planet={},teman=[],...ubah}={}){
  return M.aturLangit({zenit:'#23448f',tengah:'#78a4e2',ufuk:'#ffd9c4',bawah:'#a9c6de',lebarUfuk:.16,nebula:['#8f7fe0','#6fc4e0'],awan:.45,bintang:.7,biji:5,
    matahari:{putar:160,angkat:18,warna:'#ffd3a4',kuat:4.3},cahayaLangit:1.35,pantulTanah:'#c9d9ea',
    kabut:{jauh:.0085,rendah:.016,surut:.55,mulai:13,warna:'#e6cdd2',cahaya:'#ffe4c8'},...ubah,
    planet:[{putar:24,angkat:9,jari:30,jenis:'gas',warna:['#7f9fd6','#f0dccb','#5f78b8'],udara:'#cfe2ff',pita:9,condong:.24,laju:.003,
      cincin:{dalam:1.4,luar:2.65,warna:'#eef2ff',miring:.42,guling:-.34},bulan:[{jari:3.4,orbit:3.1,fase:.6,laju:.05,warna:'#f3ead9'}],...planet},...teman]})
}
/**
 * Lengkung cincin raksasa di langit. Pusatnya di depan arah `putar`, `rebah` memiringkannya menjauh dan
 * `guling` membuatnya condong. Ia ikut bergerak bersama kamera, jadi selalu terasa sangat jauh.
 */
export function busurCincin(M,{putar=0,jarak=250,jari=[196,262],rebah=38,guling=0,turun=20,warna=['#e6eeff','#a9bdec'],kuat=.6,terang=1}={}){
  const a=putar*rad,t=rebah*rad,g=guling*rad,n=120,p=[],uv=[],ix=[]
  const kanan=new Vector3(cos(a),0,sin(a)),depan=new Vector3(sin(a),0,-cos(a)),naik=new Vector3(0,cos(t),0).addScaledVector(depan,sin(t))
  const u=kanan.clone().multiplyScalar(cos(g)).addScaledVector(naik,sin(g)),v=naik.clone().multiplyScalar(cos(g)).addScaledVector(kanan,-sin(g)),c=depan.clone().multiplyScalar(jarak).add(new Vector3(0,-turun,0))
  for(let i=0;i<=n;i++)for(const [k,j] of jari.entries()){const b=-.35+(PI+.7)*i/n;p.push(c.x+(u.x*cos(b)+v.x*sin(b))*j,c.y+(u.y*cos(b)+v.y*sin(b))*j,c.z+(u.z*cos(b)+v.z*sin(b))*j);uv.push(k,i/n)}
  for(let i=0;i<n;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(p,3));geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setIndex(ix)
  const b=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,uniforms:{uA:{value:M.warna(warna[0])},uB:{value:M.warna(warna[1])},uKuat:{value:kuat},uTerang:{value:terang}},
    vertexShader:'varying vec2 vU;varying float vY;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vY=normalize(p.xyz-cameraPosition).y;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying vec2 vU;varying float vY;uniform vec3 uA,uB;uniform float uKuat,uTerang;
      float h(float x){return fract(sin(x*91.7)*437.5);}
      float b(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
      void main(){float r=vU.x,d=.5*b(r*8.)+.32*b(r*27.+3.)+.18*b(r*83.);
        float a=(.25+.85*d)*smoothstep(0.,.07,r)*smoothstep(1.,.92,r)*mix(.1,1.,smoothstep(0.,.025,abs(r-.64)-.02))*smoothstep(.0,.17,vY);
        gl_FragColor=vec4(mix(uB,uA,.35+.65*b(r*5.+7.))*uTerang*(.82+.3*d),a*uKuat);}`})
  const m=new Mesh(geo,b)
  m.name='busur cincin';m.frustumCulled=false;m.renderOrder=-4;m.userData.tanpaPeta=true
  M.langit.grup.add(m)
  M.simpanBuang(()=>b.dispose())
  return m
}

// Embun beku menggantikan lumut dan debu supaya kayu dan batunya ikut berada di dunia yang dingin.
const embun={lumut:'#dfecf6',debu:'#eef5fb'},beku={
  kayu:{lapuk:[.1,.34,.3,.9]},kayuTua:{lapuk:[.3,.62,.3,.7]},kayuGelap:{lapuk:[.16,.4,.3,.9]},kayuMuda:{lapuk:[.05,.2,.3,.6]},cat:{lapuk:[.12,.34,.3,.8]},
  batu:{lapuk:[.75,.6,.2,.4]},batuKarang:{lapuk:[.75,.6,.2,.35]},bata:{lapuk:[.5,.5,.3,.5]},genteng:{lapuk:[.35,.55,0,.5]},besi:{lapuk:[.1,.35,.4,1]}}
/** Perakit yang membekukan semua kayu, batu dan genteng yang lewat. */
export function perakitBeku(M,o){
  const R=perakit(M,o),asli=R.pasang
  R.pasang=(n,g,l={})=>asli(n,g,beku[n]?{...l,bahan:{...embun,...beku[n],...l.bahan}}:l)
  return R
}

/** Lembaran halus dari kisi titik [baris][kolom]. Dipakai kain, atap tenda dan pita yang diam. */
export function anyam(kisi){
  const b=kisi.length,k=kisi[0].length,p=[],n=[],uv=[],v=(i,j)=>kisi[max(0,min(b-1,i))][max(0,min(k-1,j))]
  const jarak=(x,y)=>hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]),arah=(i,j)=>{
    const a=v(i,j+1),c=v(i,j-1),d=v(i+1,j),e=v(i-1,j),x=[a[0]-c[0],a[1]-c[1],a[2]-c[2]],y=[d[0]-e[0],d[1]-e[1],d[2]-e[2]]
    const m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...m)||1
    return [m[0]/l,m[1]/l,m[2]/l]
  }
  const u=kisi.map(r=>r.reduce((s,q,j)=>[...s,j?s[j-1]+jarak(q,r[j-1]):0],[])),w=kisi.map((r,i)=>i?jarak(r[0],kisi[i-1][0]):0).reduce((s,q)=>[...s,(s.at(-1)||0)+q],[])
  for(let i=0;i<b-1;i++)for(let j=0;j<k-1;j++)for(const [x,y] of [[i,j],[i,j+1],[i+1,j],[i,j+1],[i+1,j+1],[i+1,j]]){p.push(...v(x,y));n.push(...arah(x,y));uv.push(u[x][y],w[x])}
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return g
}
/** Pita diam lewat titik [x,y,z], untuk pemandangan jauh. */
export function pitaDiam(titik,lebar=.7,ruas=titik.length*6){
  const k=new CatmullRomCurve3(titik.map(t=>new Vector3(...t)),false,'centripetal'),a=new Vector3(),t=new Vector3(),s=new Vector3(1,0,0)
  return anyam(Array.from({length:ruas+1},(_,i)=>{
    k.getPoint(i/ruas,a);k.getTangent(i/ruas,t)
    const l=hypot(t.x,t.z);if(l>.15)s.set(t.z/l,0,-t.x/l)
    return [-.5,.5].map(f=>[a.x+s.x*f*lebar,a.y,a.z+s.z*f*lebar])
  }))
}
/** Balok lurus di antara dua titik. */
export function rusuk(R,bahan,a,b,tebal=.14,o={}){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)
  return R.pasang(bahan,kotak(tebal,l,o.lebar||tebal,{r:tebal*.16,serat:'y'}),{x:a[0],y:a[1],z:a[2],rx:acos(max(-1,min(1,d[1]/l))),ry:atan2(d[0],d[2]),...o})
}

// Pita bercahaya ---------------------------------------------------------------------------------------------
/**
 * Pita yang hidup. `susun(titik)` membentangkannya lewat titik Vector3 dan mengembalikan panjangnya.
 * `di(f,ke)` memberi letak dan arah pada bagian f (0..1) panjangnya, `nyala(n)` terangnya, `denyut(f)` cahaya yang lewat.
 */
export function buatPita(M,{lebar=1,ruas=84,warna=BIRU,tepi='#cfe6ff',pancar='#1f74ff',terang=.62,pendar=.5,induk=M.adegan,kibar=.1}={}){
  const n=ruas+1,K=[-.5,-.37,.37,.5],k=4,P=new Float32Array(n*k*3),N=new Float32Array(n*k*3),U=new Float32Array(n*k*2),W=new Float32Array(n*k*3)
  const Q=new Float32Array(n*2*3),V=new Float32Array(n*2*2),nQ=new Float32Array(n*2*3).fill(0),ia=[],ib=[]
  for(let i=0;i<ruas;i++){
    for(let j=0;j<k-1;j++){const a=i*k+j;ia.push(a,a+1,a+k,a+1,a+k+1,a+k)}
    const a=i*2;ib.push(a,a+1,a+2,a+1,a+3,a+2)
  }
  const rona=[M.warna(tepi),M.warna(warna),M.warna(warna),M.warna(tepi)]
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)rona[j].toArray(W,(i*k+j)*3)
  const badan=new BufferGeometry(),halo=new BufferGeometry(),atribut=(g,nama,d,u)=>{const a=new BufferAttribute(d,u);a.setUsage(DynamicDrawUsage);g.setAttribute(nama,a);return a}
  const aP=atribut(badan,'position',P,3),aN=atribut(badan,'normal',N,3),aU=atribut(badan,'uv',U,2)
  badan.setAttribute('color',new BufferAttribute(W,3));badan.setIndex(ia)
  const aQ=atribut(halo,'position',Q,3),aV=atribut(halo,'uv',V,2);halo.setAttribute('normal',new BufferAttribute(nQ,3));halo.setIndex(ib)
  const kain=M.bahan('kain',{unik:true,warna:'#ffffff',vertex:true,pancar,terang,tembus:'#2b6fd6',kasar:.75}),cahaya=M.pendar({warna:'#3f97ff',kuat:pendar,pola:'sinar'})
  const m=new Mesh(badan,kain),h=new Mesh(halo,cahaya),g=new Group()
  m.castShadow=m.receiveShadow=true;m.userData.tanpaPeta=h.userData.tanpaPeta=true;h.renderOrder=6;m.frustumCulled=h.frustumCulled=false
  g.name='pita';g.add(m,h);induk.add(g)
  const kurva=new CatmullRomCurve3([],false,'centripetal'),T=Array.from({length:n},()=>new Vector3()),A=Array.from({length:n},()=>new Vector3()),S=Array.from({length:n},()=>new Vector3()),L=new Float32Array(n)
  const v=new Vector3(),w=new Vector3(),x=new Vector3()
  let panjang=0,kuat=1,lewat=-1
  function tulis(t){
    for(let i=0;i<n;i++){
      const miring=M.diam?0:kibar*sin(L[i]*.9-t*1.7)*min(1,L[i]*.8),c=cos(miring),s=sin(miring)
      w.crossVectors(S[i],A[i]).multiplyScalar(-1)
      if(w.y<0)w.negate()
      v.copy(S[i]).multiplyScalar(c).addScaledVector(w,s)
      x.crossVectors(A[i],v).normalize();if(x.y<0)x.negate()
      for(let j=0;j<k;j++){
        const a=(i*k+j)*3,q=K[j]*lebar,cekung=-.035*lebar*(1-(K[j]*2)**2)
        P[a]=T[i].x+v.x*q+w.x*cekung;P[a+1]=T[i].y+v.y*q+w.y*cekung;P[a+2]=T[i].z+v.z*q+w.z*cekung
        N[a]=x.x;N[a+1]=x.y;N[a+2]=x.z
        U[(i*k+j)*2]=K[j]*lebar;U[(i*k+j)*2+1]=L[i]
      }
      const b=min(1,.42+(lewat>=0?1.4*max(0,1-abs(L[i]/max(panjang,.01)-lewat)*7):0))
      for(let j=0;j<2;j++){const a=(i*2+j)*3,q=(j-.5)*lebar*2.1;Q[a]=T[i].x+v.x*q;Q[a+1]=T[i].y+v.y*q+.03;Q[a+2]=T[i].z+v.z*q;V[(i*2+j)*2]=j;V[(i*2+j)*2+1]=1-b}
    }
    for(const a of [aP,aN,aU,aQ,aV])a.needsUpdate=true
  }
  const B={g,mesh:m,get panjang(){return panjang},
    susun(titik){
      kurva.points=titik
      panjang=0
      for(let i=0;i<n;i++){
        kurva.getPoint(i/ruas,T[i]);if(i)panjang+=T[i].distanceTo(T[i-1]);L[i]=panjang
      }
      for(let i=0;i<n;i++){
        A[i].copy(T[min(ruas,i+1)]).sub(T[max(0,i-1)]).normalize()
        const l=hypot(A[i].x,A[i].z)
        if(l>.12)S[i].set(A[i].z/l,0,-A[i].x/l);else if(i)S[i].copy(S[i-1]);else S[i].set(1,0,0)
      }
      tulis(M.waktu);M.bangun(1)
      return panjang
    },
    di(f,ke=new Vector3(),arah){
      const s=min(1,max(0,f))*panjang;let i=1
      while(i<ruas&&L[i]<s)i++
      const u=(s-L[i-1])/max(1e-4,L[i]-L[i-1])
      arah?.copy(A[i-1]).lerp(A[i],u).normalize()
      return ke.copy(T[i-1]).lerp(T[i],u)
    },
    nyala(a){kuat=a;kain.emissiveIntensity=terang*a;cahaya.uniforms.uKuat.value=pendar*a;h.visible=a>.02},
    denyut(f){lewat=f;tulis(M.waktu)},
    tampil(ya){g.visible=ya}}
  M.ambien(t=>{if(g.visible&&panjang)tulis(t)})
  M.simpanBuang(()=>{kain.dispose();cahaya.dispose()})
  return B
}

// Lampu kecil yang banyak ----------------------------------------------------------------------------------------
/**
 * Puluhan lampu dengan tiga panggilan gambar. Tiap lampu punya letak, nyala 0..1 dan boleh berdenyut.
 * letak(i,x,y,z) memindahkan, atur(i,n,{langsung,denyut}) menyalakan.
 */
export function deretLampu(M,{jumlah,bentuk=bola(.12,{sisi:9,pipih:1.15}),warna='#ffe0a6',pancar='#ffad4d',padam='#7d8ea2',terang=4.4,pendar=.5,kuat=.5,induk=M.adegan}={}){
  const buat=(g,b)=>{const m=new InstancedMesh(g,b,jumlah);m.instanceMatrix.setUsage(DynamicDrawUsage);m.frustumCulled=false;m.userData.tanpaPeta=true;induk.add(m);return m}
  const A=buat(bentuk,M.bahan('lampu',{warna,pancar,terang})),B=buat(bentuk,M.bahan('lampuMati',{warna:padam,kasar:.25})),H=buat(new PlaneGeometry(2,2),M.pendar({warna:pancar,kuat}))
  A.name='lampu nyala';B.name='lampu padam';H.name='pendar lampu';B.castShadow=true;H.renderOrder=7
  const x=new Matrix4(),q=new Quaternion(),nol=new Quaternion(),s=new Vector3(),v=new Vector3(),L=Array.from({length:jumlah},(_,i)=>({p:new Vector3(0,-50,0),kini:0,tuju:0,denyut:false,fase:i*.7,ada:false}))
  let kotor=true
  M.simpanBuang(M.tiapTokoh((dt,t)=>{
    for(const l of L){
      if(!l.ada)continue
      const n=l.denyut?(M.diam?.32:.1+.36*(.5+.5*sin(t*4.2+l.fase*.12))):l.tuju
      if(abs(n-l.kini)>.002){l.kini+=(n-l.kini)*min(1,dt*9);kotor=true}
    }
  }))
  M.simpanBuang(M.sebelumGambar(k=>{
    if(kotor)for(const [i,l] of L.entries()){
      const n=l.ada?max(0,l.kini):0
      A.setMatrixAt(i,x.compose(l.p,nol,s.setScalar(n>.01?.72+.34*n:0)));B.setMatrixAt(i,x.compose(l.p,nol,s.setScalar(l.ada&&n<.9?1:0)))
    }
    if(kotor)A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true
    k.getWorldQuaternion(q)
    for(const [i,l] of L.entries())H.setMatrixAt(i,x.compose(v.copy(l.p).setY(l.p.y+.12),q,s.setScalar(l.ada?pendar*l.kini:0)))
    H.instanceMatrix.needsUpdate=true
    kotor=false
  }))
  return {L,
    letak(i,a,b,c){const l=L[i];l.ada=true;l.p.set(a,b,c);kotor=true},
    sembunyi(i){L[i].ada=false;L[i].denyut=false;L[i].tuju=L[i].kini=0;kotor=true},
    atur(i,n,{langsung=false,denyut=false}={}){const l=L[i];l.tuju=n;l.denyut=denyut;if(langsung){l.kini=n;kotor=true}M.bangun(1)}}
}

// Perabot pasar ------------------------------------------------------------------------------------------------
/** Satu tingkat atap kain bergaris dengan pinggiran bergelombang. */
export function atapKain(r,{l,d,h=.6,ciut=.42,warna=['#cf4a34','#f7ead0'],lajur=6,renda=.17,y=0}){
  for(const [w,k,ry] of [[l,d,0],[d,l,PI/2],[l,d,PI],[d,l,-PI/2]])r.di({y,ry},q=>{
    for(let i=0;i<lajur;i++){
      const c=warna[i%warna.length],kisi=[]
      for(let j=0;j<=4;j++){const f=j/4,s=1-(1-ciut)*f;kisi.push([0,.5,1].map(u=>[((i+u)/lajur-.5)*w*s,h*(f*f*.42+f*.58)-.03*sin(u*PI)*(1-f),k/2*s]))}
      q.pasang('kain',anyam(kisi),{warna:c})
      const pinggir=[0,.2,.5,.8,1]
      q.pasang('kain',anyam([pinggir.map(u=>[((i+u)/lajur-.5)*w,-renda*sqrt(max(.03,1-(u*2-1)**2)),k/2+.03]),pinggir.map(u=>[((i+u)/lajur-.5)*w,.01,k/2+.005])]),{warna:warna[(i+1)%warna.length]})
    }
  })
}
/**
 * Kios dengan atap bertingkat. isi: gulung, buah, kain, lampu atau kosong. Mengembalikan letak lentera depannya
 * (kosongkan dengan nyala:null supaya bisa diisi buatLampu).
 */
export function kios(R,{l=2.6,d=1.8,t=2.05,tingkat=2,warna,lajur=6,isi='gulung',nyala=true,meja=true,biji=1,...letak}={}){
  const titik=[],rng=pengacak(biji*47+5)
  R.di(letak,r=>{
    for(const x of [-1,1])for(const z of [-1,1]){
      r.pasang('kayuGelap',kotak(.14,t+.12,.14,{r:.03,serat:'y'}),{x:x*(l/2-.08),z:z*(d/2-.08)})
      r.pasang('kuningan',kotak(.18,.09,.18,{r:.02}),{x:x*(l/2-.08),z:z*(d/2-.08),y:t-.24})
    }
    for(const z of [-1,1])r.pasang('kayuGelap',kotak(l+.1,.13,.1,{r:.02}),{y:t-.08,z:z*(d/2-.08)})
    for(const x of [-1,1])r.pasang('kayuGelap',kotak(.1,.13,d+.1,{r:.02,serat:'z'}),{y:t-.08,x:x*(l/2-.08)})
    if(meja){
      const n=max(4,round(l/.36))
      for(let i=0;i<n;i++)r.pasang('kayu',papan(.8,l/n-.02,.05,{biji:biji*9+i}),{x:((i+.5)/n-.5)*l*.98,y:.5,z:d/2-.1,rz:PI/2,rx:PI/2,urut:'YXZ',warna:i%2?'#b98350':'#a97243'})
      for(let i=0;i<3;i++)r.pasang('kayu',papan(l+.16,.27,.07,{biji:biji*31+i}),{y:.93,z:d/2-.38+i*.285})
      r.pasang('kain',anyam([[-.5,-.17,.17,.5].map(u=>[u*l*.5,.52+.04*sin(u*9),d/2+.215]),[-.5,-.17,.17,.5].map(u=>[u*l*.5,1.0,d/2+.2]),[-.5,-.17,.17,.5].map(u=>[u*l*.5,1.015,d/2-.4])]),{warna:warna?.[0]||'#cf4a34'})
      for(let i=0;i<4;i++)r.pasang('kayu',papan(l-.1,.36,.05,{biji:biji*51+i}),{y:.2+i*.42,z:-d/2+.1,rx:PI/2})
      r.pasang('kayu',papan(l-.2,.34,.06,{biji:biji*77}),{y:1.28,z:-d/2+.3})
    }
    const barang=(x,y,z,i)=>{
      if(isi==='gulung'){const w=['#2f86f0','#e2553d','#f3b83a','#58ab62','#8d66cf'][(i+biji)%5];r.pasang('kain',tabung(.12,.12,.24,{sisi:10,r:.02}),{x,y,z,warna:w});r.pasang('kayu',tabung(.04,.04,.3,{sisi:6,r:0}),{x,y,z})}
      else if(isi==='kain')for(let j=0;j<3;j++)r.pasang('kain',kotak(.36,.075,.26,{r:.03}),{x:x+rng.antara(-.02,.02),y:y+j*.078,z,ry:rng.antara(-.1,.1),warna:['#c9452f','#2b9a9b','#f0c26a','#f3ecdd','#7f63c4'][(i*2+j+biji)%5]})
      else if(isi==='buah'){r.pasang('kayuTua',bubut([[0,0],[.16,0],[.22,.13],[.2,.13],[.15,.03],[0,.03]],{sisi:12}),{x,y,z});for(let j=0;j<6;j++){const a=j*2.4,q=j?.1:0;r.pasang('mainan',bola(.075,{sisi:8}),{x:x+q*cos(a),y:y+(j?.05:.12),z:z+q*sin(a),warna:['#e8792f','#d8412f','#f1c23f'][(i+biji)%3]})}}
      else if(isi==='lampu')p.lentera(r,{x,y,z,s:.42,nyala:nyala!==false})
    }
    if(meja&&isi!=='kosong'){const n=max(2,round(l/.55));for(let i=0;i<n;i++){const x=((i+.5)/n-.5)*(l-.3);barang(x,1.0,d/2-.06-.16*(i%2),i);if(isi!=='lampu')barang(x,1.34,-d/2+.3,i+2)}}
    let L=l+.8,D=d+.8,y=t
    for(let i=0;i<tingkat;i++){
      const akhir=i===tingkat-1,h=(akhir?.72:.5)*(1-.1*i)
      atapKain(r,{l:L,d:D,h,ciut:akhir?.06:.5,warna,lajur:max(3,lajur-i),y,renda:.17-.03*i})
      y+=h
      if(!akhir){
        r.pasang('kayuGelap',kotak(L*.46,.26,D*.46,{r:.02}),{y:y-.05})
        for(const [k,ry,w] of [[D,0,L],[D,PI,L],[L,PI/2,D],[L,-PI/2,D]])r.di({ry,y:y+.02},q=>{for(let j=0;j<3;j++)q.pasang(nyala===false?'lampuMati':'lampu',kotak(w*.1,.13,.02,{r:0}),{x:(j-1)*w*.14,z:k*.231,bahan:{tanpaBayang:true,...(nyala===false?{}:{terang:2.2})}})})
        y+=.17;L*=.66;D*=.66
      }
    }
    r.pasang('kuningan',tabung(.03,.02,.34,{sisi:7}),{y:y-.06});r.pasang('kuningan',bola(.08,{sisi:10}),{y:y-.03});r.pasang('kuningan',bintang(.12,.03,{r:.008}),{y:y+.36})
    for(const s of [-1,1])titik.push(p.lentera(r,{x:s*(l/2+.2),z:d/2+.22,y:t+.02,gantung:true,s:.58,nyala}))
  })
  return titik
}
/** Kelos pita. Porosnya di sumbu z dan pusatnya di titik asal. `isi` seberapa penuh gulungannya. */
export function kelos(R,{r:j=1,lebar=.7,isi=.76,warna=BIRU,jauh=false,terang=.5,...letak}={}){
  R.di(letak,q=>{
    for(const s of [-1,1])jauh?q.pasang('kayu',tabung(j,j,.09,{sisi:18,r:0}),{z:s*lebar/2+.045,rx:-PI/2,warna:'#b98350'}):q.pasang('kayu',gerigi(20,j,.1,{gigi:.07*j,poros:.13*j,jari:6}),{z:s*(lebar/2+.05),warna:'#b98350'})
    if(!jauh)for(const s of [-1,1])q.pasang('kuningan',cincin(j*.9,.022*j+.008,{sisi:36,ruas:6}).translate(0,-.022*j-.008,0),{z:s*(lebar/2+.11),rx:PI/2})
    const n=jauh?4:12,t=[[.02,0]];for(let i=0;i<=n;i++)t.push([j*isi*(1-(jauh?.018:.035)*(i%2)),i/n*lebar]);t.push([.02,lebar])
    if(!jauh)for(const s of [-1,1])q.pasang('kain',tabung(j*isi*1.006,j*isi*1.006,lebar*.09,{sisi:30,r:0}),{z:s*lebar*.36-lebar*.045,rx:PI/2,warna:'#cfe6ff',bahan:{pancar:'#1f74ff',terang:terang*.6}})
    q.pasang('kain',bubut(t,{sisi:jauh?16:30}),{z:-lebar/2,rx:PI/2,warna,bahan:{pancar:'#1f74ff',terang}})
    q.pasang('kuningan',tabung(.11*j,.11*j,lebar+.42,{sisi:14}),{z:-lebar/2-.21,rx:PI/2})
  })
}
/** Tiang penggulung pita: rangka condong dengan garpu di puncaknya. Kelosnya boleh dipasang terpisah supaya bisa berputar. */
export function tiangGulung(R,{tinggi=5,r:j=1,lebar=.7,diam=true,isi=.76,warna=BIRU,jauh=false,terang=.5,...letak}={}){
  let titik
  R.di(letak,q=>{
    const z=lebar/2+.24
    for(const s of [-1,1]){
      for(const x of [-1,1])rusuk(q,'kayuTua',[x*tinggi*.2,0,s*(z+tinggi*.07)],[x*.09,tinggi,s*z],.15)
      if(!jauh)for(const f of [.3,.62])rusuk(q,'kayuGelap',[-tinggi*.2*(1-f)-.1,tinggi*f,s*(z+tinggi*.07*(1-f))],[tinggi*.2*(1-f)+.1,tinggi*f,s*(z+tinggi*.07*(1-f))],.1)
      q.pasang('kuningan',tabung(.2,.17,.2,{sisi:10}),{y:tinggi-.1,z:s*z})
    }
    if(!jauh)for(const [x,f] of [[-1,.3],[1,.3]])rusuk(q,'kayuGelap',[x*tinggi*.2*(1-f),tinggi*f,-z-tinggi*.07*(1-f)],[x*tinggi*.2*(1-f),tinggi*f,z+tinggi*.07*(1-f)],.09)
    if(diam)kelos(q,{y:tinggi,r:j,lebar,isi,warna,jauh,terang})
    titik=q.titik(0,tinggi,0)
  })
  return titik
}
/** Timbangan yang jujur: dua piringan yang sama tinggi. */
export function timbangan(R,{s=1,miring=0,...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang('kayuGelap',tabung(.24,.2,.09,{sisi:16}));r.pasang('kuningan',tabung(.035,.028,.72,{sisi:9}),{y:.06});r.pasang('kuningan',bola(.05,{sisi:10}),{y:.76})
    r.di({y:.74,rz:miring},q=>{
      q.pasang('kuningan',kotak(.96,.035,.045,{r:.012}),{y:-.018})
      for(const s of [-1,1]){
        q.di({x:s*.46,rz:-miring},k=>{
          for(let i=0;i<3;i++){const a=TAU*i/3;k.pasang('besi',tali([[0,0,0],[.15*cos(a),-.38,.15*sin(a)]],{r:.006,sisi:4,ruas:1}))}
          k.pasang('kuninganTempa',bubut([[0,0],[.13,.012],[.19,.055],[.18,.062],[.12,.025],[0,.016]],{sisi:20}),{y:-.44})
        })
      }
    })
  })
}
/** Gugusan kristal es di tepi bongkahan. */
export function gugusKristal(R,{jumlah=5,besar=.6,sebar=.5,biji=1,warna='#c4e6f6',...letak}={}){
  const rng=pengacak(biji*61+9)
  R.di(letak,r=>{for(let i=0;i<jumlah;i++){
    const a=rng()*TAU,j=i?sebar*rng.antara(.35,1):0,t=besar*(i?rng.antara(.4,.85):1.15)
    r.pasang('es',kristal(t*.24,t,{biji:biji*13+i}),{x:j*cos(a),z:j*sin(a),y:-.06,ry:rng()*6,rx:sin(a)*.42*j/sebar,rz:-cos(a)*.42*j/sebar,warna})
  }})
}
/** Bongkahan es bersalju untuk diinjak. Mengembalikan hasil pulau() yang bisa ditanya tingginya. */
export function bongkahan(R,j,{x=0,z=0,y=.5,biji=1,dalam=j*.55,...o}={}){
  const I=pulau(j,{biji,tinggi:()=>y,dalam,tepi:.15,gelombang:.1,sisi:o.jauh?24:56,cincinan:o.jauh?5:13,...o})
  R.pasang('pasir',I.atas,{x,z,warna:'#f1f6fc',bahan:SALJU})
  R.pasang('es',I.tebing,{x,z,warna:'#a9d3ea'})
  return {...I,di:(a,b)=>{const u=a-x,v=b-z;return hypot(u,v)<I.batas(atan2(v,u))*.96?I.tinggi(u,v):-9}}
}

// Pemandangan jauh ------------------------------------------------------------------------------------------------
/** Menara kedua: bertingkat seperti kios yang ditumpuk. Lampunya menyala sesudah E12. */
export function menaraPasar(R,{nyala=false,s=1,...letak}={}){
  let titik
  R.di({...letak,s},r=>{
    let y=0,l=2.6
    r.pasang('batu',kotak(3.4,.5,3.4,{r:.1}))
    for(let i=0;i<4;i++){
      const t=2.3-.3*i
      r.pasang('bata',kotak(l,t,l,{r:.06}),{y:y+.3})
      for(const ry of [0,PI/2,PI,-PI/2])r.di({ry,y:y+.3},q=>{for(const x of i<2?[-.26,.26]:[0])p.bukaan(q,{jenis:'jendela',l:.42,t:.86,x:x*l,y:t*.3,z:l/2+.01,nyala,tebal:.1})})
      y+=t+.3
      r.pasang('genteng',bubut([[l*.98,-.06],[l*.92,.02],[l*.7,.24],[l*.5,.62]],{sisi:4}).rotateY(PI/4),{y:y-.06,warna:['#2f7f92','#3a8ea0','#4a9caa','#5aaab2'][i]})
      r.pasang('kuningan',kotak(l*1.36,.07,l*1.36,{r:.02}),{y:y-.12})
      y+=.38;l*=.74
    }
    for(let i=0;i<6;i++){const a=TAU*i/6;r.pasang('kuningan',tabung(.05,.05,1.1,{sisi:5,r:0}),{x:.62*cos(a),z:.62*sin(a),y})}
    r.pasang(nyala?'lampu':'lampuMati',bola(.5,{sisi:16}),{y:y+.05,bahan:{tanpaBayang:true,...(nyala?{terang:4}:{})}})
    titik=r.titik(0,y+.55,0)
    r.pasang('genteng',kubah(.86,1,{gembung:.4,sisi:20}),{y:y+1.05,warna:'#2f7f92'});r.pasang('kuningan',tabung(.04,.02,.8,{sisi:6}),{y:y+2});r.pasang('kuningan',bintang(.26,.06,{r:.015}),{y:y+2.95})
  })
  return titik
}
/**
 * Pasar di cakrawala: kios, tiang penggulung, menara kedua dan pita yang tersambung sampai episode terakhir yang selesai.
 * `putar` memutar seluruh rangkaian supaya tiap kawasan melihatnya dari sisi lain.
 */
export function kejauhan(M,{selesai=()=>false,putar=0,jauh=1,pusat=[0,0],menara=true,kelompok=7,biji=1}={}){
  const S=perakitBeku(M,{ao:false}),rng=pengacak(biji*17+2),titik=[],urut=['E07','E08','E09','E10','E11','E12']
  const letak=(a,r)=>[pusat[0]+sin(a*rad)*r*jauh,-cos(a*rad)*r*jauh+pusat[1]]
  const pos=[[-52,30],[-30,33],[-10,35],[9,37],[25,40],[39,45]].map(([a,r])=>letak(a+putar,r))
  for(const [i,[x,z]] of pos.entries()){
    bongkahan(S,3.2,{x,z,y:.5,biji:i+3,jauh:true})
    if(i<5||!menara){const q=tiangGulung(S,{x,z,y:.4,tinggi:5+.6*(i%3),r:1.1,lebar:.8,jauh:true,ry:rng()*3,terang:selesai(urut[i])?1.1:.15});titik.push([q.x,q.y+.8,q.z])}
    else{const q=menaraPasar(S,{x,z,y:.3,s:1.12,nyala:selesai('E12')});titik.push([q.x,q.y-.4,q.z])}
  }
  for(let i=0;i<5;i++){
    const a=titik[i],b=titik[i+1],ya=selesai(urut[i+1]),t=[a,[campur(a[0],b[0],.33),campur(a[1],b[1],.33)-1.1,campur(a[2],b[2],.33)],[campur(a[0],b[0],.67),campur(a[1],b[1],.67)-1.1,campur(a[2],b[2],.67)],b]
    // Bagian yang belum dikerjakan terputus di tengah, ujungnya menjuntai.
    if(ya)S.pasang('lampu',pitaDiam(t,.8,14),{bahan:{warna:BIRU,pancar:'#2f86ff',terang:1.5,sisi:2,tanpaBayang:true}})
    else for(const [q,w] of [[t[0],t[1]],[t[3],t[2]]])S.pasang('kain',pitaDiam([q,[campur(q[0],w[0],.5),q[1]-.5,campur(q[2],w[2],.5)],[campur(q[0],w[0],.8),q[1]-2.6,campur(q[2],w[2],.8)]],.7,8),{warna:'#5b83bd'})
  }
  for(let i=0;i<kelompok;i++){
    const [x,z]=letak(putar-58+i*116/max(1,kelompok-1)+rng.antara(-4,4),rng.antara(20,27)),ry=atan2(pusat[0]-x,pusat[1]-z)
    bongkahan(S,rng.antara(2,2.8),{x,z,y:.45,biji:i+20,jauh:true})
    kios(S,{x,z,y:.42,ry:ry+rng.antara(-.5,.5),s:1.1,tingkat:2+i%2,lajur:4,isi:'kosong',biji:i+2,warna:[['#cf4a34','#f7ead0'],['#2b8f95','#f3e2b8'],['#e39a35','#f7ead0'],['#6f62c4','#f1e7f6']][i%4]})
  }
  S.jadi(M.adegan,{bayang:false,nama:'kejauhan'})
  // Butiran cincin: bongkahan es yang melayang makin rapat ke cakrawala.
  const sudut=[...pos],dekat=(x,z)=>sudut.some(([a,b])=>hypot(a-x,b-z)<4)
  const kelompokEs=[0,1].map(k=>{
    const g=new Group()
    g.add(tabur(M,{geometri:batu(.5,{biji:40+k,rincian:1,pipih:.7}),bahan:M.bahan('es',{warna:'#ffffff'}),jumlah:150,biji:biji*7+k,bayang:false,cermin:true,nama:'butiran cincin',letak(r){
      const a=r.antara(-PI,PI)+putar*rad,j=(17+30*r()**1.4)*jauh,x=pusat[0]+sin(a)*j,z=pusat[1]-cos(a)*j
      return dekat(x,z)?null:{x,y:r()<.45?-.05:r.antara(.2,1)**2*7,z,s:r.antara(.25,1.5)*(r()<.1?2.1:1),rx:r()*6,rz:r()*6,warna:r.pilih(['#d7ecf8','#bfdcf0','#f2f7fc','#e7dcec'])}
    }}))
    M.adegan.add(g)
    return g
  })
  M.ambien(t=>{kelompokEs.forEach((g,i)=>{g.position.y=.22*sin(t*.35+i*2.4)})})
}

// Rupa khusus musim ini ---------------------------------------------------------------------------------------------
const W=(b,baku)=>({merah:'#e2553d',kuning:'#f3b83a',biru:'#3f83cf',hijau:'#58ab62',ungu:'#8d66cf',jingga:'#ef8b3b',putih:'#f3ecdd'})[b.warna]||b.warna||baku
function daftarkanRupa(M){
  // Dudukan pita: garpu kuningan yang menggendong pita, dengan simpul biru di depannya.
  M.benda.daftarkan('jepit',(R,b)=>{
    R.pasang('kuningan',tali([[-.45,.44,0],[-.46,.2,0],[-.3,.08,0],[0,.05,0],[.3,.08,0],[.46,.2,0],[.45,.44,0]],{r:.034,sisi:8,ruas:34}))
    R.pasang('kuningan',tali([[.46,.2,0],[.6,.02,0],[.72,-.12,0],[.8,-.2,0]],{r:.03,sisi:7,ruas:14}))
    for(const s of [-1,1]){
      R.pasang('kuningan',bola(.06,{sisi:10}),{x:s*.45,y:.42})
      R.di({ry:s>0?0:PI},r=>{
        for(const s of [-1,1])r.pasang('kain',anyam([0,.35,.7,1].map(f=>[-.5,0,.5].map(u=>[s*(.03+.27*f),.1+.05*sin(f*PI)+u*(.08+.17*f)-.05*f,.1+.05*sin(f*PI)*(1-abs(u))]))),{warna:BIRU,bahan:{pancar:'#1f74ff',terang:.75,sisi:2}})
        r.pasang('kuninganTempa',bintang(.1,.07,{r:.015}),{y:.1,z:.11})
      })
    }
    return null
  })
}

export default async function bangun(M,ctx){
  daftarkanRupa(M);daftarkanLagi(M)
  const kawasan=await import(`./dunia/e${ctx.episode.slice(1)}.mjs`)
  return kawasan.default(M,ctx)
}

// Meluncur di atas es ---------------------------------------------------------------------------------------------
/** Peluncur di bawah lunas Lipat supaya ia bisa berjalan di es. Dipasang sekali pada tokohnya. */
export function pasangPeluncur(M,lipat){
  if(!lipat||lipat.peluncur)return
  const g=new Group(),r=perakit(M,{ao:false})
  for(const s of [-1,1]){
    r.pasang('kuningan',tali([[-1.75,.02,s*.5],[-1.3,-.42,s*.52],[0,-.46,s*.54],[1.35,-.42,s*.52],[1.95,-.05,s*.46],[1.8,.14,s*.44]],{r:.045,sisi:7,ruas:40}))
    for(const x of [-.95,0,.95])r.pasang('kayuGelap',tabung(.05,.04,.42,{sisi:6,r:0}),{x,y:-.44,z:s*.53,rx:-s*.35})
  }
  for(const x of [-.95,.95])r.pasang('kayuGelap',tabung(.045,.045,1.06,{sisi:6,r:0}),{x,y:-.3,z:-.53,rx:PI/2})
  r.jadi(g,{nama:'peluncur',diam:false})
  lipat.akar.add(g);lipat.akar.rotation.order='YXZ'
  lipat.peluncur=g
}
/**
 * Meluncurkan tokoh melewati titik-titik di atas es. Lipat berhaluan +x, Kila dan Tera menghadap +z.
 * `saat(k,letak)` dipanggil tiap bingkai, misalnya untuk penumpangnya.
 */
export function luncur(M,tokoh,titik,{detik=3,tunda=0,ease='sinus',saat,serbuk=true,miring=1}={}){
  const kapal=tokoh.nama==='lipat',kurva=new CatmullRomCurve3(titik.map(t=>t.isVector3?t:new Vector3(...t)),false,'centripetal'),v=new Vector3(),a=new Vector3(),b=new Vector3(),n=kapal?6:3
  let lalu=-1
  return M.gerak.dari(detik,k=>{
    const f=min(1,max(0,k))
    kurva.getPointAt(f,v);kurva.getTangentAt(f,a);kurva.getTangentAt(min(1,f+.06),b)
    tokoh.akar.position.copy(v)
    if(hypot(a.x,a.z)>.05)tokoh.aturHadap(kapal?atan2(-a.z,a.x):atan2(a.x,a.z),true)
    const belok=(a.x*b.z-a.z*b.x)*miring*sin(f*PI)
    if(kapal){tokoh.akar.rotation.x=max(-.3,min(.3,belok*1.1));tokoh.akar.rotation.z=max(-.5,min(.5,a.y*.7))}
    else tokoh.akar.rotation.z=max(-.35,min(.35,-belok*1.6))
    const i=Math.floor(f*detik*n)
    if(serbuk&&i!==lalu&&f>.03&&f<.97){lalu=i;M.percik(v.clone().addScaledVector(a,kapal?-1.2:-.2).setY(v.y-(kapal?.42:-.04)),{jenis:'debu',jumlah:kapal?5:2,sebar:kapal?1.1:.5,naik:.5,umur:.6,warna:['#ffffff','#dcedfb']})}
    if(k>=1){tokoh.akar.rotation.x=0;tokoh.akar.rotation.z=0}
    M.bayangKotor=true
    saat?.(f,v)
  },{ease,tunda,atas:tokoh.akar,saat:'luncur'})
}
/** Mendudukkan penumpang di geladak Lipat. Panggil hasilnya tiap bingkai selama perjalanan. */
export function tumpangan(lipat,kursi){
  const v=new Vector3()
  return ()=>{for(const [t,x,y,z,h=0] of kursi)if(t?.akar.visible){t.akar.position.copy(lipat.badan.localToWorld(v.set(x,y,z)));t.aturHadap(lipat.akar.rotation.y+h*rad,true)}}
}

// Bahan bersama E08 sampai E12 ----------------------------------------------------------------------------------------
/** Kila, wajah Lipat di tengah, lalu Tera. (r,d) letak Lipat pada kerangka `K`. */
export const bertiga=(K,putar,r=0,d=0,y=0)=>({kila:[...K(r-2.4,d-3.1,y),putar+18],tera:[...K(r-.35,d-2.8,y),putar-10],lipat:[...K(r,d,y+.47),putar+196]})
/** Semua tokoh meluncur lewat jalurnya sendiri. Titik terakhir membawa hadap. Kamera mengikuti Kila dari sudut `dari` ke `ke`. */
export async function iringan(M,tokoh,jalur,{detik=4,dari=0,ke=dari,angkat=18,jarak=9,naik=.9}={}){
  const bidik={akar:{position:new Vector3(),rotation:{y:0}}},utama=jalur.kila?'kila':'lipat',halus=f=>f*f*(3-2*f)
  M.bunyi?.('layar')
  await Promise.all(Object.entries(jalur).map(([n,q])=>{
    const t=tokoh[n]
    if(!t||!q)return null
    const titik=[t.akar.position.clone(),...q.map(x=>new Vector3(x[0],x[1],x[2]))],kurva=new CatmullRomCurve3(titik,false,'centripetal')
    // Pegas kamera tertinggal sekitar setengah detik, jadi bidikannya mendahului.
    const saat=n===utama?f=>{kurva.getPointAt(min(1,f+.1),bidik.akar.position);M.kam.ikuti(bidik,{putar:dari+(ke-dari)*halus(f),angkat,jarak,naik})}:undefined
    return luncur(M,t,titik,{detik:n==='tera'?detik-.35:detik,tunda:n==='tera'?.35:0,saat}).then(()=>t.aturHadap((q.at(-1)[3]||0)*rad))
  }))
}
/** Lingkaran cahaya soket diputar tegak menghadap kamera, untuk roda, dinding dan rak yang berdiri. */
export const tegakkanSoket=(P,{dy=.24,dz=.05,ry=0}={})=>P.grup.traverse(c=>{if(c.geometry===P.M.cincinTanah){c.rotation.set(PI/2,ry*rad,0,'YXZ');c.position.x+=dz*sin(ry*rad);c.position.y+=dy;c.position.z+=dz*cos(ry*rad)}})
/** Mata rantai di antara benda bergandengan. Putus sendiri kalau jaraknya melebihi `jauh`. */
export function gandeng(M,P,{wadah,tinggi=.2,jauh=1,tebal=.026,warna='#ffd98a',maks=48}){
  const m=new InstancedMesh(tabung(1,1,1,{sisi:6,r:0}),M.bahan('kuningan',{warna}),maks),x=new Matrix4(),q=new Quaternion(),a=new Vector3(),b=new Vector3(),u=new Vector3(),s=new Vector3(),atas=new Vector3(0,1,0)
  m.instanceMatrix.setUsage(DynamicDrawUsage);m.frustumCulled=false;m.castShadow=true;m.userData.tanpaPeta=true;m.name='gandengan';m.count=0;P.grup.add(m)
  P.tiap(()=>{
    let n=0
    for(const w of wadah){
      const isi=P.r.isi(w)
      for(let i=1;i<isi.length&&n<maks;i++){
        const g=P.benda(isi[i-1]),h=P.benda(isi[i])
        if(!g||!h)continue
        a.copy(g.position);a.y+=tinggi*g.scale.y;b.copy(h.position);b.y+=tinggi*h.scale.y
        u.copy(b).sub(a)
        const p=u.length()
        if(p<jauh&&p>.02)m.setMatrixAt(n++,x.compose(a,q.setFromUnitVectors(atas,u.multiplyScalar(1/p)),s.set(tebal,p,tebal)))
      }
    }
    m.count=n;m.instanceMatrix.needsUpdate=true
  })
  return m
}
/** Satu putaran penuh lalu kembali tepat ke sudut semula, supaya isi roda tetap pas di lubangnya. */
export function putarPenuh(M,g,{arah=-1,detik=1.5,kali=1,tunda=0,ease='halus'}={}){
  const a=g.rotation.z%TAU
  return M.gerak.dari(detik,k=>{g.rotation.z=a+(arah*TAU*kali-a)*k},{ease,tunda,atas:g,saat:'putar'}).then(ya=>{if(ya)g.rotation.z=0})
}
/** Tersangkut: bergerak sedikit lalu tertahan. */
export const tersangkut=(M,g,kuat=.12)=>M.gerak.dari(.7,k=>{g.rotation.z=-kuat*sin(k*PI*3)*(1-k)},{ease:'rata',atas:g,saat:'putar'})
/** Papan kecil bertulisan yang bisa diganti. */
export function papanAngka(M,teks,{di,ry=0,rx=0,l=1,t=.5,tinggi=.3,warna='#fff6df',tinta='#23303f',induk=M.adegan}={}){
  const g=new Group(),r=perakit(M,{ao:false})
  r.pasang('kayuGelap',kotak(l+.1,t+.1,.06,{r:.03}),{y:-t/2-.05});r.pasang('marmer',kotak(l,t,.03,{r:.012}),{y:-t/2,z:.035,warna,bahan:{lapuk:[0,0,0,0]}})
  r.jadi(g,{nama:'papan angka',diam:false})
  const h=M.angka.tulisan(String(teks),{tinggi,maks:l*.9,warna:tinta})
  h.position.z=.06;g.add(h);g.position.set(...di);g.rotation.set(rx*rad,ry*rad,0,'YXZ');induk.add(g)
  let kini=String(teks)
  return {g,h,ganti(x){if(String(x)!==kini){kini=String(x);h.ganti(kini)}}}
}
/** Kait gantung sederhana untuk hiasan rak. */
export function kaitHias(r,{x=0,y=0,z=0,s=1,bahan='besi',warna}={}){
  r.di({x,y,z,s},q=>{q.pasang(bahan,cincin(.09,.026,{sisi:11,ruas:4}).rotateX(PI/2),{y:.4,warna});q.pasang(bahan,tali([[0,.36,0],[0,.24,0],[.11,.15,0],[.07,.04,0],[-.05,.03,0],[-.11,.11,0]],{r:.031,sisi:5,ruas:11}),{warna})})
}

// Potongan cincin sepuluh lampu. Asalnya di bawah lengkungnya, poros rodanya di (0,yc).
const J0=.74,J1=1.1,JL=.92
export function ukurBusur(n){const a=n*18*rad,bawah=a<=PI/2?J0*cos(a):J1*cos(min(a,PI));return {yc:-bawah,h:J1-bawah}}
/** Letak potongan di roda berpusat `c` kalau lampunya mulai dari nomor `mulai`. */
export function busurDi([x,y,z],mulai,n){const {yc,h}=ukurBusur(n),t=(mulai+n/2)*36*rad,d=yc-h/2;return [x-d*sin(t),y-h/2-d*cos(t),z]}
/** Beri nomor, dan kembalikan fungsi yang memutar potongannya searah jarum jam. Nomornya selalu tegak. */
export function siapkanBusur(M,g,n){
  const {yc,h}=ukurBusur(n),d=new Group(),no=new Group(),r=perakit(M,{ao:false}),t=M.angka.tulisan(String(n),{tinggi:.32,maks:.36,warna:'#23303f'})
  for(const c of [...g.children]){d.add(c);c.position.y-=h/2}
  d.position.y=h/2
  r.pasang('marmer',tabung(.225,.225,.05,{sisi:24}).rotateX(PI/2),{warna:'#fff6df',bahan:{lapuk:[0,0,0,0]}});r.pasang('kuningan',cincin(.225,.022,{sisi:24,ruas:6}).rotateX(PI/2),{z:.01})
  r.jadi(no,{diam:false});t.position.z=.07;no.add(t)
  no.position.set(0,yc+.44-h/2,.05);d.add(no);g.add(d)
  return a=>{d.rotation.z=-a;no.rotation.z=a}
}
/** Geometri satu kait lengkap dengan pasaknya. `pipih` menjadikannya bayangan datar. */
export function bentukKait(M,{pipih=0}={}){
  const g=new Group(),r=perakit(M,{ao:false})
  kaitHias(r,{})
  if(!pipih)r.pasang('besi',tabung(.028,.028,.5,{sisi:7}).rotateX(PI/2),{y:.41,z:-.44})
  r.jadi(g,{diam:false})
  const b=g.children[0].geometry.clone()
  return pipih?b.scale(1,1,pipih):b
}
/** Sekumpulan benda sama bentuk dalam satu panggilan gambar. Letak dan warnanya bisa diubah satu per satu. */
export function kumpulan(M,geom,bahan,jumlah,{induk=M.adegan,bayang=true,nama='kumpulan'}={}){
  const m=new InstancedMesh(geom,bahan,jumlah),x=new Matrix4(),q=new Quaternion(),e=new Euler(),v=new Vector3(),s=new Vector3(),c=new Color('#ffffff')
  m.instanceMatrix.setUsage(DynamicDrawUsage);m.frustumCulled=false;m.castShadow=bayang;m.receiveShadow=true;m.userData.tanpaPeta=true;m.name=nama
  const taruh=(i,[a,b,d],{ry=0,rx=0,rz=0,s:k=1,sx=1,sy=1,sz=1,warna}={})=>{
    m.setMatrixAt(i,x.compose(v.set(a,b,d),q.setFromEuler(e.set(rx*rad,ry*rad,rz*rad,'YXZ')),s.set(k*sx,k*sy,k*sz)));m.instanceMatrix.needsUpdate=true
    if(warna){m.setColorAt(i,c.set(warna));m.instanceColor.needsUpdate=true}
  }
  const sembunyi=i=>taruh(i,[0,-60,0],{s:.001})
  for(let i=0;i<jumlah;i++){m.setColorAt(i,c);sembunyi(i)}
  induk.add(m)
  return {m,taruh,sembunyi}
}
/** Banyaknya satuan sebelum benda `id` pada wadah itu. Benda yang belum di sana dihitung sesudah semuanya. */
export const mulaiDi=(r,w,id)=>{let m=0;for(const x of r.isi(w)){if(x===id)break;const b=r.benda(x);m+=b.panjang||b.nilai||1}return m}
/** Urutan benda di antara yang serupa pada wadah itu. */
export const urutJenis=(r,w,id)=>{const j=r.benda(id)?.rupa,isi=r.isi(w).filter(x=>r.benda(x).rupa===j),i=isi.indexOf(id);return i<0?isi.length:i}
export const warnaBayang=n=>['#2b9a9b','#d9503a','#4f9a57','#8560c9','#dd8418','#2f7fe0'][(n+4)%6]
function daftarkanLagi(M){
  M.benda.daftarkan('bayang',(R,b)=>{
    const n=b.panjang
    R.pasang('kayuGelap',kotak(1.04,1,.06,{r:.04}),{z:-.02});R.pasang('marmer',kotak(.94,.9,.03,{r:.012}),{y:.05,z:.025,warna:'#efdcb2',bahan:{lapuk:[0,0,0,0]}})
    for(let i=0;i<n;i++){const k=i<4?0:1,m=min(4,n-k*4);kaitHias(R,{x:(i%4-(m-1)/2)*.21,y:.35-k*.25,z:.06,s:.46,bahan:'polos',warna:warnaBayang(n)})}
    return [0,.77,.06,0,0,.3,.6]
  })
  M.benda.daftarkan('busur',(R,b)=>{
    const n=b.panjang,{yc}=ukurBusur(n),a=n*18*rad-.03,m=max(6,n*4),t=[]
    for(let i=0;i<=m;i++){const u=-a+2*a*i/m;t.push([J1*sin(u),yc+J1*cos(u)])}
    for(let i=m;i>=0;i--){const u=-a+2*a*i/m;t.push([J0*sin(u),yc+J0*cos(u)])}
    R.pasang('mainan',pahat(t,.15,{r:.02}),{warna:W(b)})
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*36*rad,x=JL*sin(u),y=yc+JL*cos(u)
      R.pasang('lampu',bola(.095,{sisi:12}).translate(0,-.095,0),{x,y,z:.09,bahan:{warna:'#fff3cf',pancar:'#ffc45e',terang:2}});R.pasang('kuningan',cincin(.105,.02,{sisi:18,ruas:6}).rotateX(PI/2),{x,y,z:.06})
    }
    return null
  })
}
// Rupa khusus tiap dunia. Ukurannya mengikuti bilangan di naskah.
const POLOS={lapuk:[0,0,0,0]}
export function rupaTangga(M,u){
  M.benda.daftarkan('papan',(R,b)=>{R.pasang('mainan',kotak(.9,.56,.1,{r:.05}),{warna:W(b)});R.pasang('marmer',kotak(.76,.42,.03,{r:.012}),{y:.07,z:.05,warna:'#fff6df',bahan:POLOS});return [0,.28,.08,0,0,.34,.64]})
  M.benda.daftarkan('balok',(R,b)=>{
    const h=b.panjang*u
    R.pasang('mainan',kotak(.78,h-.01,.62,{r:.03}),{warna:W(b)})
    for(let j=1;j<b.panjang;j++)R.pasang('kayuGelap',kotak(.79,.014,.63,{r:0}),{y:j*u-.007})
    return [0,h/2,.33,0,0,.32,.6]
  })
}
export function rupaPelabuhan(M){
  M.benda.daftarkan('peti',(R,b)=>{
    R.pasang('kayu',kotak(1,.62,.68,{r:.04}),{warna:'#b98350'});for(const y of [.02,.5])R.pasang('mainan',kotak(1.04,.11,.72,{r:.02}),{y,warna:W(b)})
    for(let i=0;i<6;i++)R.pasang('kain',tabung(.13,.13,.2,{sisi:12,r:.01}),{x:(i%3-1)*.29,y:.58,z:i<3?-.16:.15,warna:i%2?'#2f86f0':'#57b4e8'})
    return [0,.31,.37,0,0,.36,.72]
  })
  M.benda.daftarkan('bal',(R,b)=>{
    for(let i=0;i<10;i++)R.pasang('kain',tabung(.155,.155,1.24,{sisi:14,r:.02}).rotateZ(PI/2).translate(.62,0,0),{y:.17+(i%3)*.29,z:Math.floor(i/3)*.29-.36,warna:i%2?'#2f86f0':'#57b4e8'})
    for(const x of [-.4,.4])R.pasang('kuningan',kotak(.09,.92,1.02,{r:.02}),{x,z:.06})
    R.pasang('marmer',kotak(.66,.5,.04,{r:.02}),{y:.21,z:.59,warna:'#fff6df',bahan:POLOS})
    return [0,.46,.63,0,0,.34,.6]
  })
}
export function rupaBazar(M){
  M.benda.daftarkan('rantai',(R,b)=>{
    const besar=b.warna==='jingga',s=besar?.33:.165
    R.pasang('kayu',kotak(.8,.06,.44,{r:.02}),{warna:'#c99560'})
    for(let i=0;i<(besar?2:8);i++)R.pasang('mainan',kotak(s-.012,s-.012,.3,{r:.02}),{x:besar?(i-.5)*s:(i%4-1.5)*s,y:.06+(besar?0:Math.floor(i/4)*s),warna:W(b)})
    R.pasang('kuningan',cincin(.09,.022,{sisi:14,ruas:6}).rotateX(PI/2),{y:.47});return null
  })
  // Pita bersekat: satu sekat satu petak. Label dan harganya ditulis dunia E12.
  M.benda.daftarkan('pita',(R,b)=>{
    const l=b.panjang*.5
    R.pasang('cat',kotak(l-.02,.36,.08,{r:.02}),{y:.32,warna:'#2a6fdc',bahan:{pancar:'#1a5fff',terang:.25,...POLOS}})
    for(let i=1;i<b.panjang;i++)for(const y of [.32,.63])R.pasang('polos',kotak(.02,.05,.09,{r:0}),{x:i*.5-l/2,y,warna:'#e9f4ff'})
    R.pasang('marmer',kotak(.92,.28,.04,{r:.02}),{warna:'#fff6df',bahan:POLOS});for(const x of [-.36,.36])R.pasang('kain',kotak(.02,.06,.02,{r:0}),{x,y:.27,warna:'#f2e2bd'})
    return null
  })
}
