// Musim 5 · Kincir di Planet Hujan. Stasiun air di atas tiang karang, di sela awan tembaga.
// Di sini langit musim, air yang mengalir dan yang tertampung, perabot tembaga, serta pemandangan jauhnya.
import {BufferGeometry,CatmullRomCurve3,Color,DoubleSide,Euler,Float32BufferAttribute,Group,InstancedBufferAttribute,InstancedBufferGeometry,
  InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,ShaderMaterial,Vector3,AdditiveBlending,mergeGeometries} from '../mesin/tiga.mjs'
import {TAU,batu,campur,perakit,pulau,kotak,tabung,bubut,cincin,tali,pahat,papan,kubah,lengkungProfil,rumpun} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur,gradasi,rumput,kerikil} from '../mesin/hias.mjs'
import {lautAwan,gumpalAwan} from '../mesin/cuaca.mjs'
import {kabutGLSL} from '../mesin/bahan.mjs'
import {modelAlat,warnaBenda} from '../mesin/benda.mjs'
import {pengacak} from '../logika.mjs'

const {PI,sin,cos,hypot,atan2,acos,max,min,ceil,round,abs}=Math
export const rad=PI/180
export const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')

// Tembaga tua: hijaunya tumbuh di sisi atas dan di celah, tepinya tetap terang karena sering tersentuh.
export const PATINA={lumut:'#5fae9c',lapuk:[.74,.08,.7,.9],lumutTinggi:.5}
export const BESI={lumut:'#a3623c',lapuk:[.42,.2,.8,.9],lumutTinggi:.4}

// Langit ---------------------------------------------------------------------------------------------
/**
 * Langit biru kelabu dengan celah madu di cakrawala. Airlah warna paling jenuh di musim ini.
 * Tiap episode mengubah jam dan cuacanya sendiri.
 * `mega` tebalnya awan di langit, `awan` hamparan di bawah (atau false), `air` warna semua air yang mengalir.
 */
export function langitHujan(M,{awan,air,mega=.85,matahari,kabut,...lain}={}){
  M.warnaAir={terang:'#77cbf8',dalam:'#0b4a9a',buih:'#f3fbff',...air}
  const L=M.aturLangit({zenit:'#2f4a68',tengah:'#7d9bb2',ufuk:'#f3cf9f',bawah:'#5b7083',lebarUfuk:.14,nebula:['#33465a','#b98455'],awan:mega,bintang:0,
    cahayaLangit:1.4,pantulTanah:'#5f7a68',...lain,
    matahari:{putar:-84,angkat:34,warna:'#ffe3bd',kuat:4.1,...matahari},
    kabut:{jauh:.0068,rendah:.004,surut:.15,mulai:16,warna:'#a4b9ca',cahaya:'#ffdfb0',...kabut}})
  // Laut awan selalu di bawah bidang pantul, jadi tidak pernah terlihat di dalam pantulannya.
  if(awan!==false){M.awanBawah=lautAwan(M,{y:-6,tinggi:7.5,terang:'#d3dae3',teduh:'#3d5478',laju:.3,skala:.04,...awan});M.awanBawah.mesh.layers.set(1)}
  return L
}
/** Bayangan kebiruan, sisi terang sedikit hangat. */
export const RONA={angkat:[-.008,.002,.018],tengah:[.98,1,1.02],terang:[1.04,1,.96],jenuh:1.14,kontras:1.1}
/** Benda jauh atau yang terhalang tebing tidak perlu digambar ulang di dalam pantulan kolam. */
export const tanpaCermin=daftar=>{for(const m of [].concat(daftar))m.layers.set(1);return daftar}
/** Rincian kecil hanya digambar bila kamera cukup dekat. Lapisannya yang dimatikan, jadi `visible` tetap milik pemiliknya. */
export function dekatSaja(M,daftar,[x,y,z],jarak){
  const isi=[],pusat=new Vector3(x,y,z)
  let ya=true
  for(const o of [].concat(daftar))o.traverse(m=>{if(m.isMesh||m.isPoints)isi.push([m,m.layers.mask])})
  M.simpanBuang(M.sebelumGambar(k=>{const n=k.position.distanceTo(pusat)<jarak;if(n!==ya){ya=n;M.bayangKotor=true;for(const [m,a] of isi)m.layers.mask=n?a:0}}))
}

// Jalur dan sapuan --------------------------------------------------------------------------------------
/** Kerangka jalur: titik, arah, sisi dan atas yang selalu tegak, jadi talang tidak pernah terpuntir. */
export function rangka(titik,rapat=.28){
  if(titik.panjang)return titik
  const v=titik.map(q=>q.isVector3?q.clone():new Vector3(...q)),k=new CatmullRomCurve3(v,false,'centripetal'),panjang=k.getLength(),n=max(2,ceil(panjang/rapat)),tegak=new Vector3(0,1,0),r=[]
  for(let i=0;i<=n;i++){
    const t=k.getTangentAt(i/n),s=new Vector3().crossVectors(tegak,t)
    if(s.lengthSq()<1e-3)s.copy(r.at(-1)?.s||new Vector3(1,0,0));else s.normalize()
    r.push({p:k.getPointAt(i/n),t,s,u:new Vector3().crossVectors(t,s),d:panjang*i/n})
  }
  return Object.assign(r,{panjang,kurva:k})
}
/** Sapukan pita-pita profil [x ke sisi, y ke atas] di sepanjang jalur. Tiap pita halus di dalamnya, tajam di antaranya. */
export function sapu(titik,pita,rapat){
  const r=rangka(titik,rapat),bagian=[]
  for(const P of pita){
    const q=[],uv=[],idx=[],m=P.length
    let v=0
    const V=P.map((a,j)=>j?v+=hypot(a[0]-P[j-1][0],a[1]-P[j-1][1]):0)
    for(const f of r)P.forEach(([x,y],j)=>{q.push(f.p.x+f.s.x*x+f.u.x*y,f.p.y+f.s.y*x+f.u.y*y,f.p.z+f.s.z*x+f.u.z*y);uv.push(f.d,V[j])})
    for(let i=0;i<r.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;idx.push(a,b,a+1,b,b+1,a+1)}
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(q,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
    bagian.push(g.toNonIndexed());g.dispose()
  }
  return bagian.length>1?mergeGeometries(bagian):bagian[0]
}
const busur=(r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const s=a+(b-a)*i/n;return [r*cos(s),r*sin(s)]})
/** Setengah pipa terbuka. Jalurnya adalah garis tengah bibirnya, dan r jari-jari dalamnya. */
export const setengahPipa=(titik,r=.2,rapat)=>{const w=.032,l=.03,b=r+w+.022;return sapu(titik,[busur(r,PI,TAU),[[r,0],[r,l]],[[r,l],[b,l]],[[b,l],[b,-l]],[[b,-l],[r+w,-l]],busur(r+w,TAU,PI),[[-r-w,-l],[-b,-l]],[[-b,-l],[-b,l]],[[-b,l],[-r,l]],[[-r,l],[-r,0]]],rapat)}
/** Hadapkan tabung (sumbu y) ke arah t. */
export const searah=t=>({rx:acos(max(-1,min(1,t.y))),ry:atan2(t.x,t.z)})

/** Talang tembaga dengan gelang kuningan di sambungannya. */
export function talang(R,titik,{r=.2,sambung=1.3,patina=PATINA,warna='#c0744a',rapat}={}){
  const F=rangka(titik,rapat),n=max(1,round(F.panjang/sambung))
  R.pasang('tembaga',setengahPipa(F,r),{warna,bahan:patina})
  for(let i=0;i<=n;i++){
    const d=min(F.panjang-.06,max(.06,F.panjang*i/n)),a=F.kurva.getPointAt((d-.05)/F.panjang),b=F.kurva.getPointAt((d+.05)/F.panjang)
    R.pasang('kuningan',sapu([a,b],[busur(r+.062,TAU+.22,PI-.22)],.2),{bahan:{lapuk:[.2,.2,.7,.9]}})
  }
}
/** Pipa tertutup dengan flensa kuningan. */
export function pipa(R,titik,{r=.13,sambung=1.5,patina=PATINA,warna='#c0744a',flensa=true}={}){
  const F=rangka(titik,.3)
  R.pasang('tembaga',tali(titik,{r,sisi:12,ruas:F.length}),{warna,bahan:patina})
  if(!flensa)return
  const n=max(1,round(F.panjang/sambung))
  for(let i=0;i<=n;i++){const u=min(.985,max(.015,i/n)),q=F.kurva.getPointAt(u),t=F.kurva.getTangentAt(u);R.pasang('kuningan',tabung(r*1.45,r*1.45,.08,{sisi:14,r:.015}).translate(0,-.04,0),{x:q.x,y:q.y,z:q.z,...searah(t),bahan:{lapuk:[.2,.2,.7,.9]}})}
}
/** Kuda-kuda besi dari dasar sampai talang: dua kaki miring dan satu palang. */
export function kudaKuda(R,{x=0,z=0,ry=0,atas,bawah=0,lebar=.34}){
  R.di({x,z,ry},r=>{
    const t=atas-bawah
    for(const s of [-1,1])r.pasang('besi',tali([[s*(lebar+t*.1),bawah,0],[s*lebar*.72,atas,0]],{r:.035,sisi:7,ruas:2}),{bahan:BESI})
    r.pasang('besi',kotak(lebar*2,.05,.07,{r:.012}),{y:bawah+t*.45,bahan:BESI})
    for(const s of [-1,1])r.pasang('batu',tabung(.12,.1,.1,{sisi:9}),{x:s*(lebar+t*.1),y:bawah-.03})
  })
}

/** Jembatan besi berpalang silang dengan lantai papan. Boleh menanjak. */
export function jembatanBesi(R,{dari,ke,lebar=1.35,biji=1}){
  const [a,b]=[new Vector3(...dari),new Vector3(...ke)],d=b.clone().sub(a),datar=hypot(d.x,d.z),panjang=d.length(),n=max(2,round(panjang/.3)),m=max(2,round(panjang/1.25)),rng=pengacak(biji*37)
  R.di({x:a.x,y:a.y,z:a.z,ry:-atan2(d.z,d.x),rz:atan2(d.y,datar)},r=>{
    for(let i=0;i<n;i++)r.pasang('kayuTua',papan(lebar*rng.antara(.97,1.03),panjang/n-.03,.07,{biji:biji*90+i}),{x:(i+.5)*panjang/n,y:-.075+rng.antara(-.006,.006),ry:PI/2,warna:rng.pilih(['#8a6d50','#94775a','#7f654c'])})
    for(const s of [-1,1]){
      const z=s*lebar*.52
      r.pasang('besi',kotak(panjang+.1,.16,.07,{r:.015}),{x:panjang/2,y:-.22,z,bahan:BESI})
      r.pasang('kuningan',tali([[0,.74,z],[panjang,.74,z]],{r:.032,sisi:7,ruas:3}))
      r.pasang('besi',tali([[0,.4,z],[panjang,.4,z]],{r:.018,sisi:5,ruas:2}),{bahan:BESI})
      for(let i=0;i<=m;i++){
        const x=panjang*i/m
        r.pasang('besi',tabung(.035,.03,.98,{sisi:7,r:0}),{x,y:-.2,z,bahan:BESI})
        if(i<m){r.pasang('besi',tali([[x,-.12,z],[x+panjang/m,.7,z]],{r:.013,sisi:4,ruas:1}),{bahan:BESI});r.pasang('besi',tali([[x,.7,z],[x+panjang/m,-.12,z]],{r:.013,sisi:4,ruas:1}),{bahan:BESI})}
      }
    }
  })
}

/** Tangga besi: anak tangga papan yang rata di antara dua ibu tangga. */
export function tanggaBesi(R,{dari,ke,lebar=1.25,biji=1}){
  const [a,b]=[new Vector3(...dari),new Vector3(...ke)],d=b.clone().sub(a),datar=hypot(d.x,d.z),panjang=d.length(),n=max(3,round(abs(d.y)/.26)),rng=pengacak(biji*41),m=atan2(d.y,datar),t=max(2,round(panjang/1.4))
  R.di({x:a.x,y:a.y,z:a.z,ry:-atan2(d.z,d.x)},r=>{
    for(let i=0;i<=n;i++)r.pasang('kayuTua',papan(lebar,datar/n*.92,.07,{biji:biji*70+i}),{x:datar*i/n,y:d.y*i/n-.07,ry:PI/2,warna:rng.pilih(['#8a6d50','#94775a','#7f654c'])})
    r.di({rz:m},q=>{
      for(const s of [-1,1]){
        const z=s*lebar*.52
        q.pasang('besi',kotak(panjang+.3,.2,.06,{r:.012}),{x:panjang/2,y:-.22,z,bahan:BESI})
        q.pasang('kuningan',tali([[-.1,.78,z],[panjang+.1,.78,z]],{r:.03,sisi:7,ruas:3}))
        for(let i=0;i<=t;i++)q.pasang('besi',tabung(.03,.026,.92,{sisi:6,r:0}),{x:panjang*i/t,y:-.12,z,rz:-m,bahan:BESI})
      }
    })
  })
}
/** Sepotong jalur, dari bagian a sampai b (0..1), supaya air tepat mengikuti pipanya. */
export const potong=(titik,a,b,n=8)=>{const k=rangka(titik).kurva;return Array.from({length:n},(_,i)=>k.getPointAt(a+(b-a)*i/(n-1)))}
/** Keadaan selesai satu babak menurut penyelesai naskahnya sendiri, untuk menata dunia yang dilanjutkan. */
export function akhirBabak(naskah,id,varian=0){
  const {soal}=naskah.alur.find(l=>l.id===id&&l.soal)
  let s=soal.awal(varian)
  for(let n=0;n<99&&!soal.beres(s);n++)s=soal.aksi(s,soal.langkah(s)).state
  return {...soal.baca(s),s}
}

// Rakitan kembar -------------------------------------------------------------------------------------------
const P=new Vector3(),Q=new Quaternion(),E=new Euler(),S=new Vector3()
export const matriks=({x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,sx=s,sy=s,sz=s}={},ke=new Matrix4())=>ke.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S.set(sx,sy,sz))
/** Satu rakitan yang dipasang berkali-kali dengan satu panggilan gambar per bahan. tata([letak|null,…]) memindahkannya. */
export function deret(M,isi,maks,{induk=M.adegan,nama='deret',bayang=true}={}){
  const R=perakit(M,{ao:false}),m=new Matrix4()
  isi(R)
  const daftar=R.jadi(null,{nama,diam:false,bayang}).map(a=>{const k=new InstancedMesh(a.geometry,a.material,maks);k.castShadow=a.castShadow;k.receiveShadow=true;k.name=a.name;k.renderOrder=a.material.transparent?4:0;induk.add(k);return k})
  const O={daftar,letak:[],
    satu(i,l){O.letak[i]=l;for(const k of daftar){k.setMatrixAt(i,matriks(l||{s:0},m));k.instanceMatrix.needsUpdate=true}},
    tata(L){L.forEach((l,i)=>O.satu(i,l));for(const k of daftar){k.count=L.length;k.visible=L.length>0;k.computeBoundingSphere()}},
    tampak(ya){for(const k of daftar)k.visible=ya}}
  O.tata([])
  return O
}
/** Papan enamel dengan angka yang bisa berganti. Papannya satu gambar, tulisannya masing-masing. */
export function papanAngka(M,{banyak=1,l=.86,t=.3,tinggi=.24,induk=M.adegan,warna='#fff4dc',tinta='#22384a'}={}){
  const D=deret(M,R=>{
    R.pasang('kuningan',kotak(l+.07,t+.07,.045,{r:.018}),{y:-.035,z:-.022})
    R.pasang('marmer',kotak(l,t,.05,{r:.02}),{warna,bahan:{lapuk:[0,.12,0,.2]}})
  },banyak,{induk,nama:'papan angka',bayang:false})
  const teks=Array.from({length:banyak},()=>{const h=M.angka.tulisan('',{tinggi,maks:l*.93,warna:tinta}),g=new Group();h.position.set(0,t/2,.036);g.add(h);induk.add(g);return {h,g}}),m=new Matrix4()
  return {teks,D,
    tata(L){D.tata(L);teks.forEach(({g},i)=>{g.visible=!!L[i];if(L[i]){matriks(L[i],m);m.decompose(g.position,g.quaternion,g.scale)}})},
    ganti(i,n){teks[i].h.ganti(n)}}
}

// Air ------------------------------------------------------------------------------------------------------
const warna=c=>({value:new Color(c)})
const airGLSL=`precision highp float;${kabutGLSL}uniform sampler2D uLangit,uDerau;uniform vec3 uTerang,uDalam,uBuih;
  vec3 langit(vec3 d){return texture2D(uLangit,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5)).rgb;}
  vec3 kilau(vec3 N,vec3 V,float tajam){return uKabutCahaya*pow(max(0.,dot(reflect(-uMatahari,N),V)),tajam);}
  float siang(){return .62+.55*max(0.,uMatahari.y);}`
function bahanAir(M,vs,fs,{u={},warna:w={},...lain}={}){
  const c={...M.warnaAir,...w},m=new ShaderMaterial({transparent:true,toneMapped:false,vertexShader:vs,fragmentShader:airGLSL+fs,
    uniforms:{...M.U,uLangit:{value:M.langit.peta},uTerang:warna(c.terang),uDalam:warna(c.dalam),uBuih:warna(c.buih),...u},...lain})
  M.simpanBuang(()=>m.dispose())
  return m
}

/**
 * Air yang mengalir di sepanjang `jalur`, satu panggilan gambar untuk `banyak` salinan.
 * jenis 'talang' mengisi setengah pipa berjari r, 'jatuh' tiang air yang turun dari cerat.
 * atur(i,debit,{tunda}) dengan debit 0..1. Airnya datang dari hulu, dan surutnya juga dari hulu.
 * Mengembalikan detik saat air sampai di ujung, jadi aliran berikutnya bisa menunggu.
 */
export function aliran(M,{jalur,r=.2,jenis='talang',banyak=1,induk=M.adegan,laju=1.5,cepat=5.2,warna:w}){
  const jatuh=jenis==='jatuh',F=rangka(jalur,jatuh?.12:.24),J=F.panjang,m=jatuh?9:6,q=[],s=[],u=[],a=[],idx=[],v=new Vector3()
  for(const f of F)for(let j=0;j<=m;j++){
    const b=TAU*j/m,k=j/m*2-1
    jatuh?v.copy(f.s).multiplyScalar(cos(b)).addScaledVector(f.u,sin(b)):v.copy(f.s).multiplyScalar(k)
    q.push(f.p.x,f.p.y,f.p.z);s.push(v.x,v.y,v.z);u.push(f.u.x,f.u.y,f.u.z);a.push(f.d,jatuh?j/m:k)
  }
  for(let i=0;i<F.length-1;i++)for(let j=0;j<m;j++){const A=i*(m+1)+j,B=A+m+1;idx.push(A,B,A+1,B,B+1,A+1)}
  const g=new BufferGeometry()
  for(const [n,d,k] of [['position',q,3],['sisi',s,3],['naik',u,3],['arus',a,2]])g.setAttribute(n,new Float32BufferAttribute(d,k))
  g.setIndex(idx)
  const debit=new InstancedBufferAttribute(new Float32Array(banyak*4),4),rng=pengacak(ceil(J*97)+banyak)
  g.setAttribute('debit',debit)
  g.computeBoundingSphere();g.boundingSphere.radius+=r
  const b=bahanAir(M,`attribute vec3 sisi,naik;attribute vec2 arus;attribute vec4 debit;uniform float uR;varying vec3 vP,vN;varying vec2 vA;varying vec4 vD;varying float vL;
    void main(){vA=arus;vD=debit;vec3 q=position;
    #ifdef JATUH
    float k=sqrt(clamp(debit.x,0.,1.));vL=uR*k*(1.+.35*arus.x/${J.toFixed(3)});q+=sisi*vL;vec3 n=sisi;
    #else
    float f=clamp(pow(max(debit.x,0.),.62),0.,1.);vL=uR*sqrt(max(0.,1.-(1.-f)*(1.-f)));q+=sisi*vL-naik*uR*(1.-f)*.985;vec3 n=naik;
    #endif
    mat4 K=modelMatrix*instanceMatrix;vec4 d=K*vec4(q,1.);vP=d.xyz;vN=mat3(K)*n;gl_Position=projectionMatrix*viewMatrix*d;}`,
  `varying vec3 vP,vN;varying vec2 vA;varying vec4 vD;varying float vL;uniform float uLaju;
    void main(){
      if(vD.x<.004)discard;
      float t=uWaktu*uLaju,u=vA.x,f=u/${J.toFixed(3)};
      #ifdef JATUH
      float x=vA.y*${(TAU*r).toFixed(3)}+vD.w*7.;t*=1.9;
      #else
      float x=vA.y*vL+vD.w*7.;
      #endif
      float a=texture2D(uDerau,vec2(x*.8,u*.16-t*.16)).r,b=texture2D(uDerau,vec2(x*1.9+.3,u*.4-t*.4)).g,c=texture2D(uDerau,vec2(x*3.6,u*.75-t*.75)).a;
      float ujung=vD.y-u+(b-.5)*.5,pangkal=u-vD.z+(c-.5)*.4;
      if(ujung<0.||pangkal<0.)discard;
      vec3 V=normalize(cameraPosition-vP),N=normalize(normalize(vN)+vec3((b-.5)*.9,0.,(a-.5)*.7));
      #ifdef JATUH
      float muka=abs(dot(normalize(vN),V)),buih=smoothstep(.42,.72,b*.5+c*.5+f*.16+.35*exp(-ujung*2.5));
      vec3 w=mix(uDalam,uTerang,.35+.6*a)*siang();
      w=mix(w,langit(reflect(-V,N)),.18);
      w=mix(w,uBuih*(siang()+.12),buih*.8);
      float alfa=smoothstep(0.,.42,muka)*mix(.62,.96,buih)*smoothstep(1.12,.6,f+(.5-c)*.8*f);
      #else
      float tepi=pow(abs(vA.y),5.),buih=smoothstep(.55,.76,b*.5+c*.42+tepi*.2+.45*exp(-ujung*2.5));
      float F=.03+.97*pow(1.-max(0.,dot(N,V)),5.);
      vec3 w=mix(uDalam,uTerang,smoothstep(.2,.85,a*.7+b*.4))*siang();
      w=mix(w,langit(vec3(reflect(-V,N).x,abs(reflect(-V,N).y),reflect(-V,N).z)),clamp(F+.13,0.,1.))+kilau(N,V,70.)*1.5;
      w=mix(w,uBuih*(siang()+.1),buih*.72);
      float alfa=.94;
      #endif
      vec4 k=kabut(vP,cameraPosition);gl_FragColor=vec4(mix(w,k.rgb,k.a),alfa);
    }`,{u:{uR:{value:r},uLaju:{value:laju}},warna:w,side:DoubleSide,depthWrite:!jatuh,defines:jatuh?{JATUH:1}:{}})
  const mesh=new InstancedMesh(g,b,banyak)
  mesh.renderOrder=3;mesh.name='aliran';mesh.castShadow=false
  for(let i=0;i<banyak;i++)mesh.setMatrixAt(i,new Matrix4())
  induk.add(mesh)
  const D=Array.from({length:banyak},()=>({k:0,depan:0,ekor:-1,tuju:0,acak:rng()}))
  const tulis=i=>{const d=D[i];debit.setXYZW(i,d.k,d.depan,d.ekor,d.acak);debit.needsUpdate=true}
  return {mesh,panjang:J,
    tata(L){L.forEach((l,i)=>mesh.setMatrixAt(i,matriks(l)));mesh.count=L.length;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()},
    pasang(i,k){const d=D[i];M.gerak.hentikan(d);Object.assign(d,{k,tuju:k,depan:J+2,ekor:-1});tulis(i)},
    debit:i=>D[i].tuju,
    atur(i,k,{tunda=0}={}){
      const d=D[i],a={...d},lari=J/cepat
      if(d.tuju===k)return tunda+(k?.08:0)
      d.tuju=k
      if(k>0){
        const baru=a.k<.004,mulai=baru?0:a.depan,detik=max(.45,(J+2-mulai)/cepat)
        M.gerak.dari(detik,(_,t)=>{d.ekor=-1;d.k=baru?k:a.k+(k-a.k)*min(1,t*detik/.45);d.depan=mulai+(J+2-mulai)*t;tulis(i)},{ease:'rata',tunda,atas:d})
        return tunda+(baru?lari:.12)
      }
      const mulai=max(0,a.ekor)
      M.gerak.dari(lari+.25,(_,t)=>{d.ekor=mulai+(J+1-mulai)*t;if(t>=1)Object.assign(d,{k:0,depan:0,ekor:-1});tulis(i)},{ease:'rata',tunda,atas:d})
      return tunda+lari*.6
    }}
}

/** Percikan dan buih di kaki air terjun. titik: [[x,y,z],…]. atur(i,0..1). */
export function percikan(M,{banyak=1,tiap=12,jari=.34,induk=M.adegan}){
  const g=new InstancedBufferGeometry(),n=banyak*(tiap+1),rng=pengacak(banyak*13+tiap),asal=new InstancedBufferAttribute(new Float32Array(n*3),3),acak=new Float32Array(n*4),kuat=new InstancedBufferAttribute(new Float32Array(n),1)
  g.setAttribute('position',new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3])
  for(let i=0;i<n;i++)acak.set([i%(tiap+1)?rng():-1,rng(),rng(),rng()],i*4)
  g.setAttribute('asal',asal);g.setAttribute('acak',new InstancedBufferAttribute(acak,4));g.setAttribute('kuat',kuat);g.instanceCount=n
  const m=bahanAir(M,`attribute vec3 asal;attribute vec4 acak;attribute float kuat;varying vec2 vU;varying float vJ,vK,vR;varying vec3 vP;uniform float uWaktu,uJari;
    void main(){vU=position.xy;vK=kuat;vJ=acak.x<0.?1.:0.;vR=acak.y;vec3 p=asal;vec4 d;
      if(vJ>.5){p+=vec3(position.x,0.,-position.y)*uJari*(.4+.75*sqrt(kuat))*step(.01,kuat)+vec3(0.,.02,0.);d=modelMatrix*vec4(p,1.);}
      else{float t=fract(uWaktu*(.95+.6*acak.w)+acak.x*7.),a=acak.y*6.2832,v=(.2+.5*acak.z)*(.5+.6*kuat);p+=vec3(cos(a)*v*t,(1.5+acak.x)*t*(.45+.55*kuat)-2.6*t*t*(.6+.4*kuat),sin(a)*v*t);
        vJ=0.;vR=1.-t;d=viewMatrix*modelMatrix*vec4(p,1.);d.xy+=position.xy*(.012+.026*acak.z)*step(.01,kuat);vP=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*d;return;}
      vP=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}`,
  `varying vec2 vU;varying float vJ,vK,vR;varying vec3 vP;
    void main(){float r=length(vU);if(r>1.||vK<.01)discard;float a;
      if(vJ>.5){float n=texture2D(uDerau,vU*.34+vR*3.+vec2(0.,uWaktu*.12)).g*.6+texture2D(uDerau,vU*.8-uWaktu*.09).b*.5,g=fract(uWaktu*.9+vR);a=(smoothstep(.45,.85,n+.42*(1.-r))*smoothstep(1.,.35,r)+.5*smoothstep(.09,.0,abs(r-g))*(1.-g))*.85;}
      else a=smoothstep(1.,.2,r)*smoothstep(0.,.35,vR)*.9;
      vec4 k=kabut(vP,cameraPosition);gl_FragColor=vec4(mix(uBuih*(siang()+.15),k.rgb,k.a),a);}`,{u:{uJari:{value:jari}},depthWrite:false})
  const mesh=new Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=3;mesh.userData.tanpaPeta=true;mesh.name='percikan';induk.add(mesh)
  const N=new Float32Array(banyak),pegang=Array.from({length:banyak},()=>({}))
  const isi=(i,k)=>{N[i]=k;for(let j=0;j<=tiap;j++)kuat.setX(i*(tiap+1)+j,k);kuat.needsUpdate=true}
  return {mesh,
    tata(L){L.forEach(([x,y,z],i)=>{for(let j=0;j<=tiap;j++)asal.setXYZ(i*(tiap+1)+j,x,y,z)});g.instanceCount=L.length*(tiap+1);asal.needsUpdate=true},
    atur(i,k,{tunda=0,detik=.35}={}){const a=N[i];if(!detik){M.gerak.hentikan(pegang[i]);return isi(i,k)}if(a!==k||tunda)M.gerak.dari(detik,t=>isi(i,N[i]+(k-N[i])*t),{tunda,atas:pegang[i]})}}
}

const mukaGLSL=`vec3 muka(vec2 q,vec3 V,out vec3 N){float t=uWaktu;
    N=normalize(vec3((texture2D(uDerau,q*.55+t*.022).r-.5)*.34+(texture2D(uDerau,q*1.9-t*.05).g-.5)*.2,1.,(texture2D(uDerau,q.yx*.55-t*.026).r-.5)*.34+(texture2D(uDerau,q.yx*1.9+t*.045).g-.5)*.2));
    float F=.03+.97*pow(1.-max(0.,dot(N,V)),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
    return mix(mix(uDalam,uTerang,.42)*siang(),langit(R),clamp(F*1.25+.16,0.,1.))+kilau(N,V,160.)*2.;}`
/**
 * Air di dalam bak dengan tinggi yang tepat. `geometri` berdiri di y=0 dan setinggi satu, lalu ditarik setinggi isinya.
 * atur(i,tinggi,{detik,tunda}) dan pasang(i,tinggi). Tinggi dalam satuan dunia.
 */
export function kolomAir(M,{geometri,banyak=1,induk=M.adegan,warna:w,pekat=.88}){
  const g=geometri.clone(),isi=new InstancedBufferAttribute(new Float32Array(banyak),1)
  g.setAttribute('isi',isi)
  g.computeBoundingSphere();g.boundingSphere.radius*=2.6
  const b=bahanAir(M,`attribute float isi;varying vec3 vP,vN;varying float vT,vH;void main(){vT=position.y;vH=isi;vec3 q=vec3(position.x,position.y*isi,position.z);mat4 K=modelMatrix*instanceMatrix;vec4 d=K*vec4(q,1.);vP=d.xyz;vN=normalize(mat3(K)*normal);gl_Position=projectionMatrix*viewMatrix*d;}`,
    `varying vec3 vP,vN;varying float vT,vH;uniform float uPekat;${mukaGLSL}
    void main(){
      if(vH<.003)discard;
      vec3 N=normalize(vN),V=normalize(cameraPosition-vP),c,n;float a,d=(1.-vT)*vH;
      if(N.y>.6){c=muka(vP.xz,V,n);a=.95;}
      else{
        float q=vP.x+vP.z,g=texture2D(uDerau,vec2(q*.45,vP.y*.35-uWaktu*.03)).g*.6+texture2D(uDerau,vec2(q*.9+.4,vP.y*.5+uWaktu*.02)).r*.4;
        c=mix(uTerang,uDalam,smoothstep(.0,1.5,d)*.8+.08)*siang()+uTerang*.24*smoothstep(.55,.72,g)*exp(-d*.7);
        float F=pow(1.-abs(dot(N,V)),3.);c=mix(c,langit(reflect(-V,N)),F*.45);
        c=mix(c,uBuih*(siang()+.2),smoothstep(.05,.014,d)*.9);a=uPekat;
      }
      vec4 k=kabut(vP,cameraPosition);gl_FragColor=vec4(mix(c,k.rgb,k.a),a);
    }`,{u:{uPekat:{value:pekat}},warna:w,depthWrite:true})
  const mesh=new InstancedMesh(g,b,banyak),H=new Float32Array(banyak),tuju=new Float32Array(banyak),pegang=Array.from({length:banyak},()=>({}))
  mesh.renderOrder=3;mesh.name='kolom air'
  for(let i=0;i<banyak;i++)mesh.setMatrixAt(i,new Matrix4())
  induk.add(mesh)
  const tulis=(i,h)=>{H[i]=h;isi.setX(i,h);isi.needsUpdate=true;K.saat?.(i,h)}
  const K={mesh,saat:null,tinggi:i=>H[i],
    tata(L){L.forEach((l,i)=>mesh.setMatrixAt(i,matriks(l)));mesh.count=L.length;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()},
    pasang(i,h){M.gerak.hentikan(pegang[i]);tuju[i]=h;tulis(i,h)},
    atur(i,h,{detik=.9,tunda=0,ease='halus'}={}){
      if(abs(tuju[i]-h)<1e-5)return Promise.resolve(true)
      tuju[i]=h
      let a=null
      return M.gerak.dari(detik,k=>{a??=H[i];tulis(i,max(0,a+(h-a)*k))},{ease,tunda,atas:pegang[i]})
    }}
  return K
}
/** Kolam kecil tanpa pantulan benda, hanya langit dan riaknya. riak(i,[x,z],kuat) untuk kaki air terjun. */
export function kolam(M,{geometri,di,warna:w,pinggir=0,induk=M.adegan}){
  const riak=Array.from({length:7},()=>new Vector3()),b=bahanAir(M,'varying vec3 vP;varying vec2 vQ;void main(){vQ=position.xz;vec4 d=modelMatrix*vec4(position,1.);vP=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}',
    `varying vec3 vP;varying vec2 vQ;uniform vec3 uRiak[7];uniform float uPinggir;${mukaGLSL}
    void main(){vec3 V=normalize(cameraPosition-vP),N;vec2 g=vec2(0.);
      for(int i=0;i<7;i++){vec3 r=uRiak[i];if(r.z<.01)continue;vec2 v=vP.xz-r.xy;float d=length(v);g+=v/max(d,.04)*cos(d*13.-uWaktu*7.)*exp(-d*1.5)*r.z*.55;}
      vec3 c=muka(vP.xz+g*.05,V,N);N=normalize(N+vec3(g.x,0.,g.y)*.55);float F=.03+.97*pow(1.-max(0.,dot(N,V)),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
      c=mix(c,langit(R),clamp(length(g)*.7,0.,.6))+kilau(N,V,90.)*1.2;
      float r=length(vQ)/max(uPinggir,.01),a=uPinggir>0.?smoothstep(1.,.86,r):1.;
      vec4 k=kabut(vP,cameraPosition);gl_FragColor=vec4(mix(c,k.rgb,k.a),a*.95);}`,{u:{uRiak:{value:riak},uPinggir:{value:pinggir}},warna:w,depthWrite:false})
  const m=new Mesh(geometri,b);m.position.set(...di);m.renderOrder=2;m.name='kolam';induk.add(m)
  return {mesh:m,riak(i,[x,z],k){riak[i].set(x,z,k)}}
}
/** Tirai hujan di kejauhan, turun dari awannya. */
export function tiraiHujan(M,{di,lebar=9,tinggi=12,kuat=.5,warna:w='#ffe9c9',induk=M.adegan}){
  const m=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,blending:AdditiveBlending,side:DoubleSide,uniforms:{...M.U,uWarna:warna(w),uKuat:{value:kuat}},
    vertexShader:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 d=modelMatrix*vec4(position,1.);vP=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}',
    fragmentShader:`precision highp float;${kabutGLSL}varying vec2 vU;varying vec3 vP;uniform sampler2D uDerau;uniform vec3 uWarna;uniform float uKuat;
      void main(){float x=vU.x+(1.-vU.y)*.05,a=texture2D(uDerau,vec2(x*3.1,vU.y*.32+uWaktu*.16)).a*.6+texture2D(uDerau,vec2(x*7.,vU.y*.6+uWaktu*.3)).g*.5;
      a=smoothstep(.42,.8,a)*smoothstep(0.,.22,vU.x)*smoothstep(1.,.78,vU.x)*smoothstep(0.,.35,vU.y)*smoothstep(1.,.8,vU.y);gl_FragColor=vec4(uWarna*a*uKuat*(1.-kabut(vP,cameraPosition).a*.7),1.);}`})
  M.simpanBuang(()=>m.dispose())
  const t=new Mesh(new PlaneGeometry(lebar,tinggi).translate(0,-tinggi/2,0),m);t.position.set(...di);t.renderOrder=6;t.userData.tanpaPeta=true;t.name='tirai hujan';induk.add(t)
  M.simpanBuang(M.sebelumGambar(k=>{t.rotation.y=atan2(k.position.x-t.position.x,k.position.z-t.position.z)}))
  return {mesh:t,atur(n){m.uniforms.uKuat.value=kuat*n;t.visible=n>.01}}
}

// Tanah yang menghijau ----------------------------------------------------------------------------------------
/** Bahan karang, batu dan tanah satu episode. atur(0..1) mengubah tanah kering berdebu menjadi berlumut basah. */
export function tanahHidup(M,{kering='#74684c',hijau='#4f8a41',lumutKering='#5d6a3a',lumutHijau='#4c8a38',lapuk=[.42,.22,1,.35],subur=[1.18,.06,1,.35]}={}){
  const isi=new Set(),A=new Color(kering),B=new Color(hijau),C=new Color(lumutKering),E2=new Color(lumutHijau)
  const T={nilai:0,opsi:{unik:true,lumut:lumutKering,lapuk},warna:kering,
    daftar(meshes,jenis='batu'){for(const m of meshes)isi.add([m,jenis]);T.atur(T.nilai);return meshes},
    atur(n){
      T.nilai=n
      for(const [m,j] of isi){
        const u=m.material.userData.u
        if(!u)continue
        u.uLumut.value.copy(C).lerp(E2,n)
        u.uLapuk.value.x=lapuk[0]+(subur[0]-lapuk[0])*n;u.uLapuk.value.y=lapuk[1]+(subur[1]-lapuk[1])*n
        if(j==='tanah')m.material.color.setRGB(1+(B.r/A.r-1)*n,1+(B.g/A.g-1)*n,1+(B.b/A.b-1)*n)
      }
      M.bangun(1)
    },
    ke(n,detik=2,opsi){const a=T.nilai;return M.gerak.dari(detik,k=>T.atur(a+(n-a)*k),{atas:T,...opsi})}}
  return T
}
/** Rumput yang tumbuh mengikuti air. urut(x,z) antara 0 dan 1 menentukan giliran, atur(0..1) jauhnya tumbuh. */
export function rumputTumbuh(M,{jumlah,luas,tinggi,boleh=()=>true,urut=()=>0,warna:W=['#5f9c42','#7fb552','#4b8a3a','#9cc460'],besar=1,biji=5,awal=0,bentuk,bahan='daun',nama='rumput tumbuh',dalam=.02,opsi}){
  const daun=bahan==='daun',b=M.bahan(bahan,{unik:true,warna:'#ffffff',vertex:!bentuk,...(daun?{angin:.5,tembus:'#a9cf55'}:{}),...opsi}),u={value:awal},lama=b.onBeforeCompile,U=[]
  b.onBeforeCompile=s=>{lama(s);s.uniforms.uTumbuh=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float urut;uniform float uTumbuh;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed*=smoothstep(0.,.16,uTumbuh*1.16-urut);')}
  const kunci=b.customProgramCacheKey?.()||'';b.customProgramCacheKey=()=>kunci+'-tumbuh'
  const m=tabur(M,{geometri:bentuk||gradasi(rumpun({helai:9,biji,tinggi:.36,lebar:.05}),'#5d7436','#ffffff',.28),bahan:b,jumlah,biji,nama,letak(r){
    const x=r.antara(luas[0],luas[2]),z=r.antara(luas[1],luas[3])
    if(!boleh(x,z))return null
    U.push(urut(x,z)*(.86+.14*r()))
    return {x,y:tinggi(x,z)-dalam,z,s:besar*r.antara(.55,1.25),warna:r.pilih(W)}
  }})
  m.geometry.setAttribute('urut',new InstancedBufferAttribute(new Float32Array(U.length?U:[0]),1))
  return {mesh:m,get nilai(){return u.value},atur(n){u.value=n;M.bangun(1)},ke(n,detik=2,opsi){const a=u.value;return M.gerak.dari(detik,k=>{u.value=a+(n-a)*k},{atas:u,ease:'rata',...opsi})}}
}

/** Bantal lumut, daun teratai dan pakis untuk taman lumut. Semuanya bentuk untuk rumputTumbuh. */
export const bantalLumut=()=>mergeGeometries([[0,0,.21],[.17,.06,.14],[-.12,.12,.15]].map(([x,z,r],i)=>batu(r,{biji:i+3,rincian:1,pipih:.62}).translate(x,-r*.18,z)))
export const teratai=()=>pahat([[0,0],...Array.from({length:19},(_,i)=>{const a=.24+(TAU-.48)*i/18;return [.24*cos(a),.24*sin(a)]})],.022,{r:.006,rebah:true})
export const pakis=()=>gradasi(rumpun({helai:9,biji:12,tinggi:.62,lebar:.17,sebar:.06,rebah:.95}),'#4d6a33','#ffffff',.5)

/** Pulau karang satu episode. L: [[pulau,x,y,z],…]. `isi(batu)` menambah batu lain. tanah(x,z) bernilai -9 di luar pulau. */
export function daratan(M,T,L,{tebing='#6b707e',skala=.5,nama='daratan',isi}={}){
  const G=perakit(M),K=perakit(M),batuan=p.saring(K,()=>true,T.opsi)
  for(const [I,x,y,z] of L){G.pasang('rumput',I.atas,{x,y,z,warna:T.warna,bahan:{unik:true,skala,timbul:.7,lapuk:T.opsi.lapuk,lumut:T.opsi.lumut}});batuan.pasang('batuKarang',I.tebing,{x,y,z,warna:tebing})}
  isi?.(batuan)
  return {daftar:[...T.daftar(G.jadi(M.adegan,{nama}),'tanah'),...T.daftar(K.jadi(M.adegan,{nama:nama+' tebing'}))],
    tanah(x,z){let t=-9;for(const [I,a,b,c] of L)if(hypot(x-a,z-c)<I.batas(atan2(z-c,x-a))*.97)t=max(t,b+I.tinggi(x-a,z-c));return t}}
}
/** Rumput kering, kerikil, dan tumbuhan yang menghijau sesudah air datang. atur(0..1) dan ke(n,detik) ikut mengubah tanah T. */
export function taman(M,{T,luas,tanah,boleh=()=>true,urut=()=>0,biji=3,rumput:n=380,lumut=80,paku=26,batu:k=80}){
  const sah=(x,z)=>tanah(x,z)>-5&&boleh(x,z),umum={luas,tinggi:tanah,boleh:sah,urut}
  M.adegan.add(rumput(M,{jumlah:round(n*.55),luas,tinggi:tanah,boleh:sah,warna:['#8f8a50','#7c7a45','#a69c5e'],biji}),kerikil(M,{jumlah:k,luas,tinggi:tanah,boleh:sah,warna:['#7f8590','#98a0a8','#6b7078'],biji:biji+1}))
  const isi=[rumputTumbuh(M,{...umum,jumlah:n,biji:biji+2}),
    rumputTumbuh(M,{...umum,jumlah:lumut,biji:biji+3,bentuk:bantalLumut(),bahan:'rumput',warna:['#5f9a40','#78ad4c','#48803a','#92b956'],nama:'lumut',opsi:{skala:.6}}),
    rumputTumbuh(M,{...umum,jumlah:paku,biji:biji+4,bentuk:pakis(),warna:['#6fae4c','#528f40','#8cc05c'],nama:'pakis',opsi:{vertex:true}})]
  for(const t of isi)M.adegan.add(t.mesh)
  return {isi,atur(x){T.atur(x);for(const t of isi)t.atur(x)},ke(x,detik=3.2){T.ke(x,detik);for(const t of isi)t.ke(x,detik)}}
}

// Perabot stasiun ---------------------------------------------------------------------------------------------
/** Juring pipih yang tegak menghadap +z. a dan b bagian lingkaran, searah jarum jam dari atas. */
export function juring(luar,dalam,a,b,tebal,o={r:.015}){
  const n=max(2,ceil((b-a)*64)),di=(j,f)=>[j*sin(TAU*f),j*cos(TAU*f)],t=[]
  for(let i=0;i<=n;i++)t.push(di(luar,a+(b-a)*i/n))
  if(dalam>0)for(let i=n;i>=0;i--)t.push(di(dalam,a+(b-a)*i/n));else t.push([0,0])
  return pahat(t.reverse(),tebal,o)
}
/** Roda kincir tegak yang menghadap +z, porosnya di titik asal. `pelat` bagian lingkaran yang tertutup tembaga, `hilang` nomor dayung yang kosong. */
export function kincir(R,{r=3,dayung=12,hilang=[],pelat=[[0,1]],tebal=.5,...letak}={}){
  R.di(letak,q=>{
    for(const s of [-1,1])q.pasang('kayuTua',cincin(r,r*.034,{sisi:60,ruas:7}).rotateX(PI/2),{z:s*tebal/2,warna:'#7d6248'})
    for(let i=0;i<dayung;i++)q.di({rz:-TAU*i/dayung},w=>{
      for(const s of [-1,1])w.pasang('kayuTua',kotak(r*.04,r*.97,r*.03,{r:0}),{z:s*tebal/2,warna:'#7d6248'})
      if(!hilang.includes(i)){w.pasang('kayuTua',kotak(tebal*.1,r*.26,tebal*1.5,{r:.01}),{y:r*.9,warna:'#93755a'});w.pasang('kuningan',kotak(tebal*.13,r*.03,tebal*1.54,{r:0}),{y:r*1.15})}
    })
    for(const [a,b] of pelat)if(b>a)q.pasang('tembaga',juring(r*.84,r*.16,a,b,.07),{z:tebal/2+r*.03,warna:'#c0744a',bahan:PATINA})
    q.pasang('kuningan',tabung(r*.15,r*.15,tebal*1.9,{sisi:22}).translate(0,-tebal*.95,0),{rx:PI/2})
  })
}
/** Alat yang tetap berdiri di dunia sebelum dan sesudah babaknya. Selama babak, alat milik babak yang terlihat. */
export function alatTetap(M,rupa,{di,ry=0,skala=1,nilai=0,...lain}){
  const a=modelAlat[rupa](M,lain)
  a.g.position.set(...di);a.g.rotation.y=ry*rad;a.g.scale.setScalar(skala)
  a.g.traverse(o=>{if(o.isMesh&&!o.userData.tanpaPeta)o.castShadow=o.receiveShadow=true})
  a.atur(nilai,nilai);M.adegan.add(a.g)
  return {g:a.g,atur:a.atur,konfig:{di,ry,skala,...lain}}
}
/** Bingkai tempat pintu air dipasang. Dasar pintunya di y=0. */
export const bingkaiPintu=(R,letak={})=>R.di(letak,r=>{
  r.pasang('kayuGelap',kotak(1.08,.74,.04,{r:.01}),{y:-.02,z:-.1})
  r.pasang('kuningan',kotak(1.3,.09,.24,{r:.025}),{y:-.09,bahan:{lapuk:[.2,.2,.7,.9]}})
  for(const s of [-1,1])r.pasang('kuningan',kotak(.09,.84,.2,{r:.025}),{x:s*.6,y:-.05,bahan:{lapuk:[.2,.2,.7,.9]}})
})
/** Pintu kecil kembar: satu pintu di bingkainya berarti satu pintu kecil turun di setiap pipa. */
export function kembaran(M,maks,{induk=M.adegan}={}){
  const g=mergeGeometries([kotak(.4,.36,.07,{r:.025,ruas:2}),kotak(.12,.1,.09,{r:.02}).translate(0,.33,0)]),m=new InstancedMesh(g,M.bahan('mainan',{warna:'#ffffff'}),maks),x=new Matrix4(),w=new Color()
  let asal={x:0,y:0,z:0},L=[],k=0,kini=''
  const terap=n=>{k=n;L.forEach((l,i)=>m.setMatrixAt(i,matriks({x:campur(asal.x,l.x,n),y:campur(asal.y,l.y,n)+.35*sin(n*PI),z:campur(asal.z,l.z,n),s:(l.s||1)*(.2+.8*n)},x)));m.instanceMatrix.needsUpdate=true;m.visible=n>.01}
  const cat=n=>{kini=n;if(!n)return;w.set(warnaBenda[n]||n);for(let i=0;i<maks;i++)m.setColorAt(i,w);m.instanceColor.needsUpdate=true}
  m.castShadow=m.receiveShadow=true;m.name='pintu kembar';m.frustumCulled=false;induk.add(m);cat('jingga');terap(0);kini=''
  return {mesh:m,tata(a,l){asal=a;L=l;m.count=l.length;terap(k)},
    pasang(n){M.gerak.hentikan(m);cat(n);terap(n?1:0)},
    atur(n,{detik=.5,tunda=0}={}){if((n||'')===kini)return;const a=n?0:k;if(n)cat(n);else kini='';M.gerak.dari(n?detik:.28,t=>terap(a+((n?1:0)-a)*t),{ease:n?'lenting':'masuk',tunda,atas:m})}}
}
/** Kelopak penadah hujan di atas tangki. */
export const penadah=(r=.72)=>bubut([[.1,0],[.12,.1],[r*.5,.24],[r,.5],[r+.03,.53],[r-.02,.55],[r*.48,.31],[.06,.18],[0,.16]],{sisi:28})

/** Bangunan musim ini dilihat dari jauh. Yang sudah dipulihkan terlihat hidup. */
export function kejauhan(M,{selesai,tanpa=[],geser=[0,0,0],letak:ubah={}}){
  const R=perakit(M,{ao:false}),[gx,gy,gz]=geser,batuJauh={warna:'#636b7a',bahan:{lapuk:[.55,.1,0,.2]}}
  const letak={tangki:[-24,2,-30,1.4],kincir:[25,-1,-38,2.1],teras:[-38,-1,-14,1.5],menara:[8,1,-52,2.2],mesin:[40,-2,-18,1.6],karang1:[-12,-3,-46,1.6],karang2:[33,-3,-6,1.2],karang3:[-30,-3,6,1.2],...ubah}
  const T=[pulau(3.4,{biji:41,tinggi:()=>.5,dalam:9,cincinan:8,sisi:30}),pulau(2.7,{biji:52,tinggi:()=>.4,dalam:8,cincinan:8,sisi:30})]
  for(const [i,[n,[x,y,z,s]]] of Object.entries(letak).entries()){
    if(tanpa.includes(n))continue
    R.di({x:x+gx,y:y+gy,z:z+gz,s},r=>{
      r.pasang('batuKarang',T[i%2].tebing,batuJauh);r.pasang('rumput',T[i%2].atas,{warna:selesai('E31')?'#5f8f4a':'#77704e'})
      if(n==='tangki')for(let k=0;k<3;k++){r.pasang('tembaga',tabung(.5,.46,1.5,{sisi:12}),{x:-1.3+k*1.3,y:.4,bahan:PATINA});r.pasang('tembaga',penadah(.68),{x:-1.3+k*1.3,y:1.9,bahan:PATINA})}
      if(n==='kincir'){r.pasang('kayuTua',cincin(1.5,.1,{sisi:28,ruas:5}),{y:1.9,z:.4,rx:PI/2});for(let k=0;k<8;k++)r.pasang('kayuTua',kotak(3,.08,.12,{r:0}),{y:1.86,z:.4,rz:k*PI/8});r.pasang('batu',kotak(1.1,2.1,.7,{r:.05}),{z:-.4})}
      if(n==='teras'){r.pasang('tembaga',kubah(1.2,1.1,{sisi:16}),{y:1.6,bahan:PATINA});for(let k=0;k<6;k++)r.pasang('marmer',tabung(.08,.08,1.3,{sisi:6}),{x:1.05*cos(k*PI/3),z:1.05*sin(k*PI/3),y:.4})}
      if(n==='mesin'){r.pasang('bata',kotak(2.2,1.3,1.5,{r:.04}),{y:.4});r.pasang('tembaga',tabung(.24,.16,1.7,{sisi:9}),{x:.7,y:1.6,bahan:PATINA});r.pasang('tembaga',bubut(lengkungProfil([[1.2,0],[1.05,.35],[.5,.62],[0,.7]],8),{sisi:14}),{x:-.3,y:1.7,bahan:PATINA})}
      if(n==='menara')p.mercusuar(r,{y:.3,tinggi:3.6,r:.62,nyala:selesai('E36')})
    })
  }
  tanpaCermin(R.jadi(M.adegan,{nama:'kejauhan',bayang:false}))
}
/** Gumpalan awan di sela tiang karang, dari depan sampai jauh. */
export const sela=(M,o={})=>gumpalAwan(M,{warna:'#eef1f4',teduh:'#8093ad',laju:.1,rebah:.62,pekat:.85,...o})

// Rupa benda khusus musim ini ------------------------------------------------------------------------------------
const catBenda=(b,baku)=>warnaBenda[b.warna]||b.warna||baku
/** Jari-jari bilah kincir, dan jarak titik berat juring selebar w lingkaran dari porosnya. */
export const RJ=1.75,titikJuring=w=>RJ*2/3*sin(PI*w)/(PI*w)
const warnaPecahan={3:'#ef9a52',4:'#f0c04a',5:'#8cc065',6:'#57b3ab',8:'#6aa0e0',10:'#9a8fe0',12:'#d58fd0',20:'#e58fa0',24:'#c3cad2'}
/** Bejana kaca E34. Satu liter selalu 0,9 satuan isi, jadi tinggi cairannya tepat di setiap bentuk. */
export const BEJANA={jeriken:[1.05,.75],gayung:[.66,.6],mesin:[1,1]},DASAR_BEJANA=.05
export const tinggiCair=(rupa,ml)=>ml*.0009/(rupa==='mesin'?PI/4:BEJANA[rupa][0]*BEJANA[rupa][1])
/** Satu sentimeter tangki E35 dalam satuan dunia. */
export const CM=.06
const bejana=(R,b,rupa)=>{
  const [l,d]=BEJANA[rupa],h=tinggiCair(rupa,b.besar)
  R.pasang('kaca',kotak(l+.07,h+.1,d+.07,{r:.03}),{y:.03,bahan:{tanpaBayang:true}})
  R.pasang('tembaga',kotak(l+.14,.07,d+.14,{r:.02}),{warna:'#c0744a',bahan:PATINA})
  for(const x of [-1,1])for(const z of [-1,1])R.pasang('tembaga',kotak(.07,h+.14,.07,{r:.015}),{x:x*(l/2+.05),z:z*(d/2+.05),warna:'#c0744a',bahan:PATINA})
  for(const s of [-1,1]){R.pasang('kuningan',kotak(l+.17,.06,.07,{r:.015}),{y:h+.1,z:s*(d/2+.05)});R.pasang('kuningan',kotak(.07,.06,d+.17,{r:.015}),{y:h+.1,x:s*(l/2+.05)})}
  for(let ml=50;ml<b.besar;ml+=50){const u=ml%250===0;R.pasang('marmer',kotak(u?.3:.15,u?.022:.014,.012,{r:0}),{x:-l/2+(u?.2:.13),y:DASAR_BEJANA+tinggiCair(rupa,ml)-.008,z:d/2+.045,warna:'#fffaf0'})}
  if(rupa==='gayung')R.pasang('kayuGelap',tali([[l/2+.05,h*.75,0],[l/2+.2,h+.1,0],[l/2+.26,h+.55,0]],{r:.045,sisi:8,ruas:8}))
  else R.pasang('kuningan',tali([[-.28,h+.12,0],[-.24,h+.36,0],[.24,h+.36,0],[.28,h+.12,0]],{r:.04,sisi:8,ruas:12}))
  return null
}
const rupa={
  // Pintu air: papan bercat dengan rusuk kuningan dan gelang pengangkat.
  pintu(R,b){
    R.pasang('mainan',kotak(.96,.6,.1,{r:.045,ruas:2}),{warna:catBenda(b,'#ef8b3b')})
    for(const s of [-1,1])R.pasang('kuningan',kotak(.07,.62,.14,{r:.02}),{x:s*.46,y:-.005})
    R.pasang('kuningan',cincin(.11,.026,{sisi:20,ruas:7}).rotateX(PI/2),{y:.66})
    return [0,.31,.06,0,0,.33,.78]
  },
  // Juring terbaring, busurnya ke arah -z dan titik beratnya di titik asal. Labelnya di pegangan luar busur.
  juring(R,b){
    const w=b.panjang/b.besar,c=titikJuring(w)
    R.pasang('mainan',juring(RJ,.3,-w/2,w/2,.1).rotateX(-PI/2).translate(0,.05,c),{warna:warnaPecahan[String(b.label).split('/')[1]]||'#ef9a52'})
    R.pasang('marmer',kotak(.88,.44,.09,{r:.03}).translate(0,RJ-.03,0).rotateX(-PI/2).translate(0,.05,c),{warna:'#fff6e0'})
    return [0,.104,c-RJ-.19,0,-PI/2,.36,.78]
  },
  jeriken:(R,b)=>bejana(R,b,'jeriken'),
  gayung:(R,b)=>bejana(R,b,'gayung'),
  mesin(R,b){
    const h=tinggiCair('mesin',b.besar)
    R.pasang('kaca',tabung(.53,.53,h+.08,{sisi:30,r:0}),{y:.03,bahan:{tanpaBayang:true}})
    for(const [y,t] of [[0,.08],[h+.08,.1]])R.pasang('kuningan',tabung(.62,.6,t,{sisi:30}),{y})
    for(let ml=100;ml<b.besar;ml+=100){const u=ml%500===0;R.pasang('marmer',kotak(u?.34:.17,u?.026:.016,.02,{r:0}),{x:-.3+(u?.08:0),y:DASAR_BEJANA+tinggiCair('mesin',ml)-.01,z:.47,warna:'#fffaf0'})}
    return null
  },
  // Alas berpetak 5 cm. Ukurannya tertulis di keping yang menempel di tepi depan.
  alas(R,b){
    const p=b.panjang*CM,l=b.besar*CM
    R.pasang('tembaga',kotak(p,.08,l,{r:.02}),{warna:'#4f9a96',bahan:{lapuk:[.1,.1,.2,.5]}})
    for(let i=1;i<b.panjang/5;i++)R.pasang('marmer',kotak(.016,.008,l-.04,{r:0}),{x:-p/2+i*5*CM,y:.078,warna:'#e9fbf4'})
    for(let i=1;i<b.besar/5;i++)R.pasang('marmer',kotak(p-.04,.008,.016,{r:0}),{z:-l/2+i*5*CM,y:.078,warna:'#e9fbf4'})
    R.pasang('marmer',kotak(1.9,.46,.05,{r:.02}).rotateX(-PI/4),{y:-.19,z:l/2+.36,warna:'#fff6e0'})
    return [0,-.004,l/2+.222,0,-PI/4,.34,1.74]
  },
  // Bak hujan: tinggi airnya sebanding dengan isinya, 3,5 per seratus satuan untuk tiap liter.
  bak(R,b){
    const h=b.besar*.035
    R.pasang('polos',kotak(.6,h,.4,{r:0}),{y:.05,warna:'#2f8fe6'})
    R.pasang('tembaga',kotak(.7,.06,.5,{r:.02}),{warna:'#c0744a',bahan:PATINA})
    for(const s of [-1,1]){R.pasang('tembaga',kotak(.7,h+.12,.05,{r:.015}),{z:s*.225,warna:'#c0744a',bahan:PATINA});R.pasang('tembaga',kotak(.05,h+.12,.5,{r:.015}),{x:s*.325,warna:'#c0744a',bahan:PATINA})}
    R.pasang('marmer',kotak(.7,.36,.03,{r:.012}),{y:.02,z:.265,warna:'#fff6e0'})
    return [0,.2,.287,0,0,.29,.62]
  }
}

export default async function bangun(M,ctx){
  for(const [n,f] of Object.entries(rupa))M.benda.daftarkan(n,f)
  const nomor=ctx.episode.slice(1)
  const kawasan=await import(`./dunia/e${nomor}.mjs`)
  return kawasan.default(M,ctx)
}
