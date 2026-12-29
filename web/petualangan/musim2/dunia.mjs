// Musim 2 · Kereta Kargo Nebula. Rel magnet melingkar di atas lembah hijau, dan tiap episode adalah satu perhentian
// di lingkar yang sama. Harinya bergeser dari subuh ke sore, mataharinya tetap satu.
import {BufferGeometry,CanvasTexture,CatmullRomCurve3,ConeGeometry,Euler,Float32BufferAttribute,Group,InstancedMesh,LinearFilter,LinearMipmapLinearFilter,Matrix4,Mesh,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {TAU,perakit,pulau,kotak,tabung,bola,bubut,cincin,pahat,bintang,tali,titikBintang,gunung,lembut} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur,gradasi} from '../mesin/hias.mjs'
import {pegas} from '../mesin/gerak.mjs'
import {buatLampu} from '../mesin/lampu.mjs'
import {pengacak} from '../logika.mjs'

const {PI,sin,cos,max,min,hypot,atan2,round,abs,floor}=Math
export const rad=PI/180
/** Warna kereta: badan hijau laut, tembaga, krem, dan strip magnet yang menyala. */
export const cat={teal:'#2a7a84',karat:'#b4553a',krem:'#efe3c8',biru:'#3d6f9e',lumut:'#6d8a4a',gelap:'#3c434c',magnet:'#bff7ea'}
export const magnet={pancar:'#4fe3cf',terang:1.7,tanpaBayang:true}
const energi={pancar:'#ff9a26',terang:1.5},nyalaEnergi='#ffc04a'

export function langitKargo(M,ubah={}){
  return M.aturLangit({zenit:'#245aa8',tengah:'#7fb4dc',ufuk:'#ffe2b9',bawah:'#9dbb9a',lebarUfuk:.17,nebula:['#ef7a78','#bd86e8'],awan:.9,bintang:.3,
    matahari:{putar:-160,angkat:34,warna:'#fff0d4',kuat:4.4},cahayaLangit:1.4,pantulTanah:'#c4b58c',
    kabut:{jauh:.0044,rendah:.0012,surut:.16,mulai:30,warna:'#dfe5d6',cahaya:'#fff1d6'},...ubah})
}

/** Warna akhir musim ini: bayangan sejuk, cahaya hangat, warna mainan yang penuh. */
export const ronaKargo={angkat:[-.012,-.004,.014],tengah:[1.01,1,.98],terang:[1.04,1.005,.95],jenuh:1.17,kontras:1.1}

/** Bintang yang masih terlihat di sela nebula. Semua digabung dalam satu gambar. putar dan angkat dalam derajat. */
export function taburBintang(M,{jumlah=260,putar=[-75,75],angkat=[8,60],jarak=310,kuat=2.6,biji=5,warna='#fff3dc'}={}){
  const rng=pengacak(biji*51+3),P=[],uv=[],a=new Vector3(),kanan=new Vector3(),atas=new Vector3()
  for(let i=0;i<jumlah;i++){
    const x=rng.antara(...putar)*rad,y=(angkat[0]+(angkat[1]-angkat[0])*rng()**1.25)*rad,s=.5+2.3*rng()**7
    a.set(sin(x)*cos(y),sin(y),-cos(x)*cos(y));kanan.set(cos(x),0,sin(x));atas.crossVectors(kanan,a).normalize();if(atas.y<0)atas.negate()
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const q=a.clone().multiplyScalar(jarak).addScaledVector(kanan,(u*2-1)*s).addScaledVector(atas,(v*2-1)*s);P.push(q.x,q.y,q.z);uv.push(u,v)}
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(P,3));g.setAttribute('normal',new Float32BufferAttribute(P.map(()=>0),3));g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  const m=new Mesh(g,M.pendar({warna,kuat}))
  m.userData.tanpaPeta=true;m.renderOrder=-90;m.frustumCulled=false;m.layers.set(1);M.adegan.add(m)
  M.ambien(t=>{m.material.uniforms.uKuat.value=kuat*(1+.12*sin(t*1.7))})
  return m
}

/** Benda di bawah lantai atau yang terlalu kecil tidak perlu ikut digambar di bidang pantul. */
export const tanpaCermin=o=>{o?.traverse(m=>m.layers.set(1));return o}

// Bentuk ---------------------------------------------------------------------------------------------------
/** Titik-titik halus lewat titik kendali [x,y,z]. */
export const lengkung=(titik,n=16)=>new CatmullRomCurve3(titik.map(q=>new Vector3(...q)),false,'centripetal').getPoints(n).map(v=>v.toArray())

/**
 * Sapukan profil cembung [[ke samping, ke atas],…] sepanjang jalur [[x,y,z],…]. `sisi` mengunci arah samping untuk
 * rusuk yang tegak, `skala(f)` mengecilkan profil ke ujung. Dipakai untuk rel, rusuk atap, kabel, dan jembatan.
 */
export function sapu(profil,jalur,{sisi=null,skala=()=>1,tutup=true}={}){
  const P=jalur.map(q=>new Vector3(...q)),n=P.length,m=profil.length,p=[],N=[],uv=[]
  const cx=profil.reduce((s,q)=>s+q[0],0)/m,cy=profil.reduce((s,q)=>s+q[1],0)/m
  let jauh=0
  const R=P.map((a,i)=>{
    const t=P[min(n-1,i+1)].clone().sub(P[max(0,i-1)]).normalize(),s=sisi?new Vector3(...sisi):new Vector3(-t.z,0,t.x).normalize()
    if(i)jauh+=a.distanceTo(P[i-1])
    return {a,t,s,u:new Vector3().crossVectors(s,t),j:jauh,k:skala(i/(n-1))}
  })
  const di=(r,q)=>r.a.clone().addScaledVector(r.s,q[0]*r.k).addScaledVector(r.u,q[1]*r.k),isi=(v,w,s,t)=>{p.push(v.x,v.y,v.z);N.push(w.x,w.y,w.z);uv.push(s,t)}
  let keliling=0
  for(let k=0;k<m;k++){
    const a=profil[k],b=profil[(k+1)%m],ex=b[0]-a[0],ey=b[1]-a[1],l=hypot(ex,ey)||1e-6
    let nx=-ey/l,ny=ex/l
    const balik=nx*((a[0]+b[0])/2-cx)+ny*((a[1]+b[1])/2-cy)<0
    if(balik){nx=-nx;ny=-ny}
    const normal=r=>r.s.clone().multiplyScalar(nx).addScaledVector(r.u,ny)
    for(let i=0;i<n-1;i++){
      const r=R[i],q=R[i+1],A=di(r,a),B=di(r,b),C=di(q,a),D=di(q,b),n0=normal(r),n1=normal(q),v0=keliling,v1=keliling+l
      const urut=balik?[[A,n0,r.j,v0],[C,n1,q.j,v0],[B,n0,r.j,v1],[B,n0,r.j,v1],[C,n1,q.j,v0],[D,n1,q.j,v1]]:[[A,n0,r.j,v0],[B,n0,r.j,v1],[C,n1,q.j,v0],[B,n0,r.j,v1],[D,n1,q.j,v1],[C,n1,q.j,v0]]
      for(const x of urut)isi(...x)
    }
    keliling+=l
  }
  if(tutup)for(const [r,arah] of [[R[0],-1],[R[n-1],1]]){
    const w=r.t.clone().multiplyScalar(arah)
    for(let k=1;k<m-1;k++){
      const A=di(r,profil[0]),B=di(r,profil[k]),C=di(r,profil[k+1]),muka=B.clone().sub(A).cross(C.clone().sub(A)).dot(w)>0
      for(const [v,q] of muka?[[A,profil[0]],[B,profil[k]],[C,profil[k+1]]]:[[A,profil[0]],[C,profil[k+1]],[B,profil[k]]])isi(v,w,q[0],q[1])
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(N,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return g
}
export const persegi=(l,t,y=0)=>[[-l/2,y],[l/2,y],[l/2,y+t],[-l/2,y+t]]

/** Gambar satu warna ke kanvas lalu tempelkan sebagai satu bidang: muka jarum, penggaris, papan jadwal. */
export function cetakan(M,{l,t,piksel=128,warna='#23303f',terang=1},gambar){
  const c=document.createElement('canvas'),k=c.getContext('2d'),m=M.angka.tulisan('.',{warna,terang})
  c.width=max(8,round(l*piksel));c.height=max(8,round(t*piksel))
  const x=new CanvasTexture(c)
  x.minFilter=LinearMipmapLinearFilter;x.magFilter=LinearFilter;x.anisotropy=M.mutu.anisotropi
  m.material.uniforms.uT.value=x
  m.scale.set(l,t,1)
  M.simpanBuang(()=>x.dispose())
  /** Gambar ulang. (0,0) di tengah, satuan dunia, y ke atas seperti dunianya. */
  m.lukis=f=>{
    k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,c.width,c.height);k.setTransform(piksel,0,0,piksel,c.width/2,c.height/2)
    k.fillStyle=k.strokeStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.lineCap='round'
    k.huruf=(teks,x,y,tinggi,o={})=>{k.save();k.translate(x,-y);if(o.putar)k.rotate(o.putar);k.scale(tinggi/100,tinggi/100);k.textAlign=o.rata||'center';k.font=`${o.tebal||900} 100px Nunito, sans-serif`;k.fillText(teks,0,6);k.restore()}
    k.garis=(x0,y0,x1,y1,tebal=.02)=>{k.lineWidth=tebal;k.beginPath();k.moveTo(x0,-y0);k.lineTo(x1,-y1);k.stroke()}
    f(k);x.needsUpdate=true;M.bangun(1)
    return m
  }
  return m.lukis(gambar)
}

// Rel --------------------------------------------------------------------------------------------------------
/** Lingkar rel: lurus di depan stasiun, melengkung jauh ke cakrawala, lalu kembali. Berjalan dari kiri ke kanan. */
export function lingkar({x0=-18,x1=30,z=0,y=-.85,R=38,ruas=3.4,naik=0}={}){
  const t=[],n=max(1,round((x1-x0)/ruas)),m=round(PI*R/ruas)
  for(let i=0;i<n;i++)t.push([x0+(x1-x0)*i/n,y,z])
  for(let i=0;i<m;i++){const a=PI*i/m;t.push([x1+R*sin(a),y+naik*sin(a/2)**2,z-R+R*cos(a)])}
  for(let i=0;i<n;i++)t.push([x1-(x1-x0)*i/n,y+naik,z-2*R])
  for(let i=0;i<=m;i++){const a=PI*i/m;t.push([x0-R*sin(a),y+naik*cos(a/2)**2,z-R-R*cos(a)])}
  return t
}
/** Jalur yang bisa dilalui: di(s) memberi tempat dan arah hadap pada jarak s dari titik pertama. */
export function jalur(titik){
  const P=titik.map(q=>new Vector3(...q)),J=[0]
  for(let i=1;i<P.length;i++)J.push(J[i-1]+P[i].distanceTo(P[i-1]))
  const panjang=J.at(-1)
  return {panjang,titik,di(s,ke=new Vector3()){
    s=((s%panjang)+panjang)%panjang
    let a=0,b=J.length-1
    while(b-a>1){const m=(a+b)>>1;J[m]<=s?a=m:b=m}
    ke.lerpVectors(P[a],P[b],(s-J[a])/(J[b]-J[a]||1))
    ke.ry=-atan2(P[b].z-P[a].z,P[b].x-P[a].x)
    return ke
  }}
}
const balokRel=[[-.46,-.56],[.46,-.56],[.56,-.14],[.4,0],[-.4,0],[-.56,-.14]]
/** Balok rel magnet dengan dua strip menyala dan sadel tembaga. Titik ada di muka atasnya. */
export function relMagnet(R,titik,{sadel=2.4,warna='#d9d2c4',kecil=1,jauh=false}={}){
  R.pasang(jauh?'marmer':'bata',sapu(balokRel.map(([a,b])=>[a*kecil,b*kecil]),titik),{warna})
  for(const s of [-1,1])R.pasang('lampu',sapu(persegi(.09,.035,0).map(([a,b])=>[(a+s*.27)*kecil,b*kecil]),titik),{warna:cat.magnet,bahan:magnet})
  if(sadel)sadelRel(R,titik,{jarak:sadel,kecil})
}
/** Sadel tembaga yang memeluk balok rel. Dipisah supaya lingkar jauh tetap ringan. */
export function sadelRel(R,titik,{jarak:sadel=2.4,kecil=1}={}){
  const J=jalur(titik)
  for(let s=sadel/2;s<J.panjang;s+=sadel){
    const q=J.di(s)
    R.pasang('tembaga',sapu([[-.52,-.62],[.52,-.62],[.63,-.12],[.44,.02],[-.44,.02],[-.63,-.12]],[[-.12,0,0],[.12,0,0]]),{x:q.x,y:q.y-.005,z:q.z,ry:q.ry,s:kecil})
  }
}
/** Tiang tinggi di bawah rel, dari lembah sampai ke baloknya. */
export function tiangRel(R,titik,{jarak=13,dasar=-17,mulai=6,bahan='marmer',warna='#cbbfaa',boleh=()=>true}={}){
  const J=jalur(titik)
  for(let s=mulai;s<J.panjang;s+=jarak){
    const q=J.di(s),t=q.y-.56-dasar
    if(!boleh(q.x,q.z))continue
    R.di({x:q.x,y:dasar,z:q.z,ry:q.ry},r=>{
      r.pasang(bahan,bubut([[1.05,0],[.62,t*.35],[.44,t-1.1]],{sisi:8}),{warna})
      r.pasang('marmer',pahat([[-.3,0],[.3,0],[.95,.9],[.95,1.1],[-.95,1.1],[-.95,.9]],.8,{r:.03}),{y:t-1.1,ry:PI/2,warna:'#ece3d2'})
      r.pasang('kuningan',tabung(.5,.5,.12,{sisi:8,r:0}),{y:t-1.2})
    })
  }
}

// Bangunan ---------------------------------------------------------------------------------------------------
/** Lantai peron dari petak marmer dengan bibir kuningan, garis bintang, dan tiang pemikul ke lembah. */
export function peron(R,{x0,x1,z0,z1,y=0,petak=2,warna=['#efe6d7','#e5d9c6','#f3ecdf'],garis=z0+.5,dasar=-17,tiang=9,biji=1}={}){
  const rng=pengacak(biji*37+5),nx=max(1,round((x1-x0)/petak)),nz=max(1,round((z1-z0)/petak)),l=(x1-x0)/nx,d=(z1-z0)/nz,x=(x0+x1)/2,z=(z0+z1)/2
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)R.pasang('marmer',kotak(l-.025,.14,d-.025,{r:.014}),{x:x0+(i+.5)*l,y:y-.14,z:z0+(j+.5)*d,warna:rng.pilih(warna)})
  R.pasang('batu',kotak(x1-x0-.02,.06,z1-z0-.02,{r:0}),{x,y:y-.17,z,warna:'#8d8272'})
  R.pasang('marmer',kotak(x1-x0+.24,.2,z1-z0+.24,{r:.06}),{x,y:y-.36,z,warna:'#e9dfcd'})
  R.pasang('bata',kotak(x1-x0-.1,.8,z1-z0-.1,{r:.05}),{x,y:y-1.1,z})
  R.pasang('kuningan',kotak(x1-x0+.28,.05,z1-z0+.28,{r:.02}),{x,y:y-.24,z})
  if(garis!==null){
    R.pasang('kuningan',kotak(x1-x0-.1,.008,.05,{r:0}),{x,y:y-.001,z:garis})
    for(let i=0;i<nx;i++)R.pasang('mainan',pahat(titikBintang(.17,8),.012,{r:.003,rebah:true}),{x:x0+(i+.5)*l,y:y-.003,z:garis,warna:i%2?cat.teal:cat.karat})
  }
  if(tiang)for(let i=0,n=max(2,round((x1-x0)/tiang)+1);i<n;i++)for(const s of [-1,1])R.pasang('marmer',bubut([[1.1,0],[.7,(y-1-dasar)*.4],[.52,y-1-dasar]],{sisi:8}),{x:x0+.9+(x1-x0-1.8)*i/(n-1),y:dasar,z:z+s*((z1-z0)/2-.9),warna:'#cbbfaa'})
}

/**
 * Atap stasiun berusuk: lengan-lengan melengkung dari belakang rel, seperti tulang daun, dengan kain peneduh di antaranya.
 * Mengembalikan titik gantungan di ujung tiap rusuk.
 */
export function rusuk(R,{x0,x1,jarak=2.6,z=0,tinggi=7.4,maju=5.2,dasar=-1.1,warna=cat.krem,kain=['#f2dfb8','#dd8c62'],terpal=[.5,.84],ry=0}={}){
  const n=max(2,round((x1-x0)/jarak)+1),ujung=[]
  const garis=lengkung([[0,dasar,-.1],[0,tinggi*.32,-.42],[0,tinggi*.72,.35],[0,tinggi*.95,maju*.45],[0,tinggi,maju]],22),di=f=>{const i=min(21,floor(f*22)),k=f*22-i;return garis[i].map((a,j)=>a+(garis[min(22,i+1)][j]-a)*k)}
  R.di({z,ry},r=>{
    for(let i=0;i<n;i++){
      const x=x0+(x1-x0)*i/(n-1)
      r.pasang('cat',sapu([[-.09,-.19],[.09,-.19],[.09,.19],[-.09,.19]],garis,{sisi:[1,0,0],skala:f=>1.25-.72*f}),{x,warna,bahan:{lapuk:[.05,.12,.3,.7]}})
      r.pasang('batu',kotak(.62,.5,.8,{r:.06}),{x,y:dasar-.05,z:-.12})
      for(const f of [.36,.62,.86]){const q=di(f);r.pasang('kuningan',bola(.13,{sisi:10}),{x,y:q[1]-.13,z:q[2]})}
      const q=garis.at(-1)
      r.pasang('kuningan',tabung(.02,.02,.34,{sisi:5,r:0}),{x,y:q[1]-.42,z:q[2]-.1})
      ujung.push(r.titik(x,q[1]-.42,q[2]-.1))
    }
    for(const f of [.36,.62,.86,.985]){const q=di(f);r.pasang('cat',kotak(x1-x0+.5,.09,.09,{r:.02}),{x:(x0+x1)/2,y:q[1]-.045,z:q[2],warna:'#8a5f45'})}
    if(kain)for(let i=0;i<n-1;i++){
      const a=x0+(x1-x0)*i/(n-1)+.12,b=x0+(x1-x0)*(i+1)/(n-1)-.12,g=[]
      for(let j=0;j<=7;j++){const q=di(terpal[0]+(terpal[1]-terpal[0])*j/7);g.push([0,q[1]-.12-.13*sin(PI*j/7),q[2]])}
      r.pasang('kain',sapu(persegi(b-a,.02),g,{sisi:[1,0,0]}),{x:(a+b)/2,warna:kain[i%kain.length]})
    }
  })
  return ujung
}

/** Menara sinyal: tiang bersilang dengan dua cakram bertanda bintang. Mengembalikan titik kedua lampunya. */
export function menaraSinyal(R,{tinggi=6.4,cakram=2,...letak}={}){
  const titik=[]
  R.di(letak,r=>{
    r.pasang('batu',kotak(1,.4,1,{r:.06}))
    for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])r.pasang('cat',tali([[x*.36,.3,z*.36],[x*.13,tinggi,z*.13]],{r:.045,sisi:5,ruas:1}),{warna:cat.karat})
    for(let i=0;i<6;i++){
      const f=i/6,g=(i+1)/6,a=.36-.23*f,b=.36-.23*g,y=.3+(tinggi-.3)*f,t=.3+(tinggi-.3)*g
      for(const s of [-1,1]){
        r.pasang('besi',tali([[-a*(i%2?-1:1),y,s*a],[b*(i%2?-1:1),t,s*b]],{r:.022,sisi:4,ruas:1}));r.pasang('besi',tali([[s*a,y,-a*(i%2?-1:1)],[s*b,t,b*(i%2?-1:1)]],{r:.022,sisi:4,ruas:1}))
      }
    }
    r.pasang('marmer',kotak(.74,.1,.74,{r:.03}),{y:tinggi-.06})
    r.pasang('genteng',bubut([[.52,0],[.4,.2],[.16,.52],[.05,.9],[0,.95]],{sisi:8}),{y:tinggi+.42,warna:'#b1573f'})
    for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])r.pasang('kuningan',tabung(.03,.03,.42,{sisi:5,r:0}),{x:x*.27,y:tinggi+.03,z:z*.27})
    r.pasang('kuningan',bola(.06,{sisi:8}),{y:tinggi+1.34})
    for(let i=0;i<cakram;i++){
      const y=tinggi-1-i*1.05,s=i%2?-1:1
      r.pasang('besi',kotak(.8,.07,.07,{r:.02}),{x:s*.5,y:y+.36})
      r.pasang('cat',tabung(.44,.44,.09,{sisi:24}).rotateX(PI/2),{x:s*1,y:y+.4,warna:cat.krem})
      r.pasang('kuningan',cincin(.44,.035,{sisi:24,ruas:6}).rotateX(PI/2),{x:s*1,y:y+.4,z:.07})
      titik.push(r.titik(s*1,y+.4,.1))
    }
  })
  return titik
}

/** Tiang lampu peron: batang kuningan melengkung berlengan dua. Mengembalikan titik kacanya untuk buatLampu. */
export function tiangLampu(R,{tinggi=2.7,...letak}={}){
  const titik=[]
  R.di(letak,r=>{
    r.pasang('marmer',bubut([[.26,0],[.26,.12],[.18,.2],[.12,.42],[0,.42]],{sisi:8}));r.pasang('cat',tabung(.06,.045,tinggi,{sisi:8}),{warna:cat.teal})
    for(const y of [.9,1.7])r.pasang('kuningan',tabung(.075,.075,.06,{sisi:8,r:0}),{y})
    for(const s of [-1,1]){
      r.pasang('kuningan',tali([[0,tinggi-.35,0],[s*.24,tinggi-.02,0],[s*.46,tinggi+.02,0],[s*.48,tinggi-.06,0]],{r:.024,sisi:5,ruas:9}))
      titik.push(p.lentera(r,{x:s*.48,y:tinggi-.03,gantung:true,s:.72,nyala:null}))
    }
    r.pasang('kuningan',bintang(.13,.03,{r:.008}),{y:tinggi+.08})
  })
  return titik
}

/** Pot marmer berisi semak. */
export function pot(R,{biji=1,...letak}={}){
  R.di(letak,r=>{
    r.pasang('marmer',bubut([[.3,0],[.34,.05],[.42,.42],[.46,.5],[.4,.5],[.38,.42],[0,.42]],{sisi:10}));r.pasang('kuningan',tabung(.43,.445,.05,{sisi:10,r:0}),{y:.36})
    p.pohon(r,{y:.3,s:.72,biji})
  })
}

// Pemandangan jauh --------------------------------------------------------------------------------------------
/** Lembah hijau jauh di bawah rel: bukit bergelombang, sungai, dan hutan kecil. */
export function lembah(M,{y=-19,biji=4,jari=150,warna='#86a953',sungai=true,hutan=340,pusat=[0,-50],tinggi=11,terang=['#5f8a4a','#7ba356','#8fb35c','#4f7a4c']}={}){
  const R=perakit(M,{ao:false}),[cx,cz]=pusat,bukit=(x,z)=>{const n=gunung(x*.02+biji,z*.02,biji*2.1,4);return tinggi*max(0,(n-.36)*2.1)**1.5+1.4*gunung(x*.07,z*.07,biji,2)}
  const alur=(x,z)=>z+10*sin(x*.045+biji)+5*sin(x*.11),tanah=(x,z)=>bukit(x,z)*lembut(3,24,abs(alur(x,z)+18))
  const A=pulau(jari,{biji,tinggi:tanah,cincinan:M.mutu.nama==='hemat'?30:44,sisi:M.mutu.nama==='hemat'?64:104,dalam:6,tepi:.08,gelombang:.8})
  R.pasang('rumput',A.atas,{x:cx,y,z:cz,warna,bahan:{skala:.045,timbul:.7,lapuk:[0,0,0,0]}})
  if(sungai)R.pasang('polos',sapu([[-3.6,0],[3.6,0],[3.6,.05],[-3.6,.05]],Array.from({length:44},(_,i)=>{const x=-128+i*6;return [x,.62,-18-10*sin(x*.045+biji)-5*sin(x*.11)]}),{tutup:false}),{x:cx,y,z:cz,warna:'#9fd0e2',bahan:{kasar:.12,logam:.25}})
  // Dataran luar sampai ke cakrawala. Kabut yang meleburkannya dengan langit.
  R.pasang('rumput',bubut([[520,0],[jari*1.6,-.4],[jari*.9,-2.4]],{sisi:56}),{x:cx,y:y-.4,z:cz,warna,bahan:{skala:.045,timbul:.7,lapuk:[0,0,0,0]}})
  const L=new Group();R.jadi(L,{nama:'lembah',bayang:false});M.adegan.add(tanpaCermin(L))
  if(hutan){
    const g=gradasi(new ConeGeometry(1,3.4,5,1).toNonIndexed().translate(0,1.6,0),'#6f7f5a','#ffffff',3)
    M.adegan.add(tanpaCermin(tabur(M,{geometri:g,bahan:M.bahan('daun',{warna:'#ffffff',vertex:true}),jumlah:hutan,biji:biji+3,nama:'hutan',terima:false,letak(r){
      const x=r.antara(-96,96),z=r.antara(-90,62)
      if(abs(alur(x,z)+18)<8||gunung(x*.05+9,z*.05,biji,3)<.47)return null
      return {x:x+cx,y:y+tanah(x,z)-.2,z:z+cz,s:r.antara(.6,1.35),sy:r.antara(.8,1.35),warna:r.pilih(terang)}
    }})))
  }
  return {tanah:(x,z)=>y+tanah(x-cx,z-cz)}
}

/** Stasiun kecil di lengkung jauh. Lampunya menyala sesudah episodenya selesai. */
export function perhentian(R,{nyala=false,biji=0,...letak}){
  R.di(letak,r=>{
    r.pasang('marmer',kotak(9,.5,3.4,{r:.08}),{y:-.5});r.pasang('marmer',bubut([[1.7,0],[1.1,8],[1.4,16]],{sisi:8}),{y:-16.4,warna:'#cbbfaa'})
    for(let i=0;i<4;i++)r.pasang('cat',tali([[0,0,-1.5],[0,3,-1.7],[0,4.4,-.4],[0,4.7,1.4]],{r:.12,sisi:4,ruas:8}),{x:-3.3+i*2.2,warna:cat.krem})
    r.pasang('kain',sapu(persegi(6.8,.05),[[0,3.2,-1.55],[0,4.2,-.7],[0,4.6,.6]],{sisi:[1,0,0]}),{warna:['#dd8c62','#e9c987','#7fb0ab','#d9a06a','#c98a9a','#a7b86a'][biji%6]})
    r.pasang(nyala?'lampu':'lampuMati',kotak(6.6,.12,.12,{r:0}),{y:4.4,z:1.35,bahan:nyala?{terang:3.4,tanpaBayang:true}:{}})
    r.pasang('bata',tabung(.5,.4,5.6,{sisi:8,r:0}),{x:4.2,z:-.8});r.pasang('genteng',bubut([[.75,0],[.3,.8],[0,1.5]],{sisi:8}),{x:4.2,y:5.6,z:-.8,warna:'#b1573f'})
  })
}

/**
 * Semua yang terlihat jauh: lingkar rel dengan tiangnya, perhentian episode lain, dan lembah di bawahnya.
 * Lengkung yang dimainkan dibuat rinci sendiri oleh kawasannya, jadi `dekat` memberi batas [x0,x1] yang dilewati.
 */
export function kejauhan(M,{selesai=()=>false,tanpa='',rel={},tiang={},lembah:L={},perhentianDi=[.3,.38,.46,.54,.62,.7]}={}){
  const S=perakit(M,{ao:false}),titik=lingkar(rel),J=jalur(titik)
  relMagnet(S,titik,{sadel:0,jauh:true,warna:'#ddd5c6'})
  tiangRel(S,titik,{jarak:15,dasar:-17.4,...tiang})
  ;['E13','E14','E15','E16','E17','E18'].forEach((id,i)=>{
    if(id===tanpa||perhentianDi[i]===undefined)return
    const q=J.di(J.panjang*perhentianDi[i])
    perhentian(S,{x:q.x,y:q.y+.8,z:q.z,ry:q.ry+PI,nyala:selesai(id),biji:i})
  })
  const K=new Group();S.jadi(K,{nama:'kejauhan',bayang:false});M.adegan.add(tanpaCermin(K))
  return {J,titik,lembah:L===false?null:lembah(M,L)}
}

// Kereta -------------------------------------------------------------------------------------------------------
/** Sepatu magnet di bawah gerbong: sasis gelap, kumparan tembaga. Strip menyalanya terpisah supaya bisa padam. */
export function sepatu(R,{l=4,d=1.9,y=0}={}){
  R.pasang('besi',kotak(l,.3,d*.92,{r:.06}),{y:y+.18,warna:cat.gelap})
  for(let i=0,n=max(2,round(l/1.3));i<n;i++){
    const x=(i-(n-1)/2)*l/n
    R.pasang('tembaga',tabung(.2,.2,d+.02,{sisi:12}).rotateX(PI/2).translate(0,0,-(d+.02)/2),{x,y:y+.1})
    for(const s of [-1,1])R.pasang('kuningan',tabung(.1,.08,.06,{sisi:8}).rotateX(PI/2),{x,y:y+.1,z:s*(d/2+.03)-(s<0?.06:0)})
  }
}
/** Strip magnet yang bisa menyala: atur(0..1). Satu mesh untuk kedua sisi. */
export function stripMagnet(M,{l=4,d=1.9,y=.03,induk,nyala=0}={}){
  const b=M.bahan('lampu',{unik:true,warna:'#7f8f8c',pancar:magnet.pancar,terang:0}),g=new Group(),R=[]
  for(const s of [-1,1]){const m=new Mesh(kotak(l*.94,.07,.05,{r:.02}),b);m.position.set(0,y,s*d*.48);m.userData.tanpaPeta=true;g.add(m);R.push(m)}
  induk?.add(g)
  const S={g,nyala:0,pasang(n){S.nyala=n;b.emissiveIntensity=2.6*n},atur:(n,{detik=.6,tunda=0}={})=>{const a=S.nyala;if(!detik){M.gerak.hentikan(g);S.pasang(n);return Promise.resolve(true)}return M.gerak.dari(detik,k=>S.pasang(a+(n-a)*k),{tunda,atas:g})}}
  S.pasang(nyala)
  return S
}

/**
 * Jendela muatan di lambung kereta. ruang: [{x,l,kolom,baris,px,py,tutup:[nomor]}]. Tiap ruang berceruk dengan rak,
 * lubang soket, dan pelat bintang di petak yang memang tidak dipakai. `z` muka lambung, `y` ambang bawah, `t` tingginya.
 */
export function lambung(R,ruang,{x0,x1,y0,y,t,atas,z,ceruk=.95,tebal=2.6,warna=cat.teal,dalam='#4a3526',lis=cat.krem}){
  const l=x1-x0,cx=(x0+x1)/2,b=z-ceruk,badan={bahan:{lapuk:[.04,.12,.4,.9]}}
  R.pasang('cat',kotak(l,y-y0,tebal,{r:.08}),{x:cx,y:y0,z:z-tebal/2,warna,...badan})
  R.pasang('cat',kotak(l,atas-y,tebal-ceruk,{r:.05}),{x:cx,y,z:b-(tebal-ceruk)/2,warna,...badan})
  R.pasang('cat',kotak(l,atas-y-t,ceruk+.02,{r:.05}),{x:cx,y:y+t,z:z-ceruk/2+.01,warna:lis,...badan})
  const tepi=[x0,...ruang.flatMap(r=>[r.x-r.l/2,r.x+r.l/2]),x1]
  for(let i=0;i<tepi.length;i+=2)if(tepi[i+1]-tepi[i]>.02)R.pasang('cat',kotak(tepi[i+1]-tepi[i],t+.04,ceruk,{r:.03}),{x:(tepi[i]+tepi[i+1])/2,y:y-.02,z:z-ceruk/2,warna,...badan})
  for(const r of ruang){
    R.pasang('kayuGelap',kotak(r.l,t,.04,{r:0}),{x:r.x,y,z:b+.02,warna:dalam})
    for(const s of [-1,1])R.pasang('kuningan',kotak(.06,t+.1,.1,{r:.02}),{x:r.x+s*(r.l/2+.01),y:y-.05,z:z+.01})
    for(const s of [0,1])R.pasang('kuningan',kotak(r.l+.1,.07,.12,{r:.02}),{x:r.x,y:s?y+t-.02:y-.05,z:z+.015})
    for(let j=0;j<r.baris;j++){
      if(j)R.pasang('kayu',kotak(r.l-.04,.045,ceruk*.72,{r:.012}),{x:r.x,y:y+.02+j*r.py-.045,z:b+ceruk*.36,warna:'#a9764a'})
      for(let k=0;k<r.kolom;k++){
        const n=j*r.kolom+k,x=r.x+(k-(r.kolom-1)/2)*r.px,h=y+.02+(j+.5)*r.py
        if(r.tutup?.includes(n)){R.pasang('kuninganTempa',kotak(r.px*.86,r.py*.8,.06,{r:.02}),{x,y:h-r.py*.4,z:b+ceruk*.62});R.pasang('mainan',bintang(min(r.px,r.py)*.24,.03,{r:.006}),{x,y:h,z:b+ceruk*.62+.04,warna:cat.krem})}
        else R.pasang('kuningan',cincin(min(r.px,r.py)*.24,.018,{sisi:14,ruas:4}).rotateX(PI/2),{x,y:h,z:b+.07})
      }
    }
  }
}
/** Letak benda di jendela: petak 0 kiri bawah, naik baris demi baris. */
export const slotJendela=(r,{y,z,ceruk=.95})=>i=>[r.x+(i%r.kolom-(r.kolom-1)/2)*r.px,y+.025+floor(i/r.kolom)*r.py,z-ceruk*.52,0,0]

/** Papan muat miring dari peron ke jendela. Petak 0 paling dekat jendela. jalur: [{x,l,kolom,baris,px,py}]. */
export function landai(R,jalurnya,{y,z,panjang,sudut,warna='#a9764a'}){
  const s=sin(sudut),c=cos(sudut)
  for(const j of jalurnya){
    const g=(d,w)=>[y-d*s+w*c,z+d*c+w*s],[ym,zm]=g(panjang/2,-.1)
    R.pasang('kayu',kotak(j.l,.1,panjang,{r:.03,serat:'z'}),{x:j.x,y:ym,z:zm,rx:sudut,warna})
    for(const k of [-1,1]){const [a,b]=g(panjang/2,-.06);R.pasang('kuningan',kotak(.055,.16,panjang+.06,{r:.02,serat:'z'}),{x:j.x+k*(j.l/2),y:a,z:b,rx:sudut})}
    for(let i=0;i<=j.baris;i++){const [a,b]=g(min(panjang-.03,.03+i*j.py),-.012);R.pasang('kuningan',kotak(j.l-.06,.022,.035,{r:0}),{x:j.x,y:a,z:b,rx:sudut})}
    const [a,b]=g(panjang*.62,-.1)
    for(const k of [-1,1])R.pasang('kayuTua',tabung(.06,.05,a+.02,{sisi:7,r:0}),{x:j.x+k*(j.l/2-.12),y:0,z:b})
  }
}
/** Titik di papan muat: x dunia dan jarak d menuruni papannya. */
export const diLandai=({y,z,sudut})=>(x,d)=>[x,y-d*sin(sudut)+.02*cos(sudut),z+d*cos(sudut)+.02*sin(sudut),0,sudut/rad]
export const slotLandai=(j,o)=>i=>diLandai(o)(j.x+(i%j.kolom-(j.kolom-1)/2)*j.px,(o.mulai??.05)+(floor(i/j.kolom)+.5)*j.py)

/** Lokomotif magnet. Titik nolnya di sumbu rel setinggi lantai peron, moncongnya ke −x. */
export function badanLokomotif(R,{ruang,muka=1.3,y=1.75,t=2.24,atas=4.5}){
  sepatu(R,{l:6.4,d:2.1})
  lambung(R,ruang,{x0:-3.1,x1:3.1,y0:.42,y,t,atas,z:muka})
  // Sabuk ubin di bawah jendela dan lis kuningan.
  R.pasang('ubin',kotak(6.24,.34,2.66,{r:.02}),{y:1.02,bahan:{skala:.62}})
  for(const a of [.98,1.36])R.pasang('kuningan',kotak(6.26,.05,2.7,{r:.02}),{y:a})
  for(const s of [-1,1])for(let i=0;i<9;i++)R.pasang('kuningan',bola(.035,{sisi:6}),{x:-2.9+i*.725,y:.62,z:s*1.31})
  // Atap melengkung dengan gelang tembaga.
  const busur=(a,b,l)=>pahat(Array.from({length:17},(_,i)=>[a*cos(PI*i/16),b*sin(PI*i/16)]),l,{r:.02})
  R.pasang('cat',busur(1.38,.62,6.3),{y:atas-.02,ry:PI/2,warna:'#ece0c6'})
  for(let i=0;i<6;i++)R.pasang('tembaga',busur(1.43,.68,.14),{x:-2.75+i*1.1,y:atas-.03,ry:PI/2})
  R.pasang('kuningan',kotak(6.36,.1,2.82,{r:.03}),{y:atas-.07})
  // Moncong tembaga membulat.
  const tengah=(atas+.42)/2,Z={rz:PI/2,x:-3.08,y:tengah,sx:(atas-.42)/3.24,sz:.8},gelang=(j,h,r=.04)=>R.pasang('kuningan',cincin(j,r,{sisi:34,ruas:6}),{...Z,x:-3.08-h})
  R.pasang('tembaga',bubut([[1.62,0],[1.6,.4],[1.44,1.0],[1.1,1.52],[.66,1.86],[.4,1.94],[0,1.94]],{sisi:36}),{...Z,sy:1})
  gelang(1.62,.05,.06);gelang(1.5,.86);gelang(1.06,1.56)
  R.di({x:-4.98,y:tengah,rz:PI/2},r=>{r.pasang('kuningan',tabung(.5,.56,.26,{sisi:26}));r.pasang('kuningan',bintang(.74,.05,{r:.012,rebah:true}),{y:.02})})
  // Bajak angin di bawah moncong dan sirip samping.
  R.pasang('besi',pahat([[-1.15,0],[1.15,0],[.5,.62],[-.5,.62]],1.5,{r:.05}),{x:-3.8,y:.02,ry:PI/2,warna:cat.gelap})
  for(const s of [-1,1])R.pasang('kuningan',tali([[-4.5,1.1,s*.72],[-3.7,.72,s*1.24],[-3.1,.66,s*1.36],[3.1,.66,s*1.36]],{r:.035,sisi:6,ruas:20}))
  // Jendela bundar dan lubang angin di pilar.
  for(const x of [-2.79,2.79]){
    R.pasang('kuningan',cincin(.2,.035,{sisi:20,ruas:6}).rotateX(PI/2),{x,y:3.5,z:muka+.01});R.pasang('lampu',tabung(.19,.19,.02,{sisi:18,r:0}).rotateX(PI/2),{x,y:3.5,z:muka-.01,bahan:{terang:1.2,tanpaBayang:true}});R.pasang('lampu',bola(.19,{sisi:14,pipih:1}).translate(0,-.19,0).scale(1,1,.14),{x,y:3.5,z:muka,bahan:{terang:1.2,tanpaBayang:true}})
    for(let i=0;i<4;i++)R.pasang('kuningan',kotak(.36,.045,.04,{r:.01}),{x,y:2.1+i*.13,z:muka+.02})
  }
  // Cerobong katup dan pipa daya di belakang.
  R.pasang('tembaga',bubut([[.24,0],[.24,.1],[.15,.2],[.13,.62],[.24,.78],[.24,.86],[.17,.86],[.12,.7]],{sisi:16}),{x:-2.3,y:atas+.52})
  R.pasang('kuningan',tabung(.32,.32,.5,{sisi:16}).rotateZ(PI/2),{x:3.5,y:2.62})
  R.pasang('besi',kotak(.7,.2,.36,{r:.05}),{x:3.35,y:.3,warna:cat.gelap})
}

/** Gerbong lampu: bak panjang berjendela muatan dengan lentera besar di atap datarnya. Mengembalikan titik kaca lenteranya. */
export function badanGerbong(R,{ruang,l=6.4,muka=1.3,y=1.75,t=2.6,atas=4.75,warna=cat.karat,lentera=5}){
  sepatu(R,{l,d:2.1})
  lambung(R,ruang,{x0:-l/2,x1:l/2,y0:.42,y,t,atas,z:muka,warna})
  R.pasang('ubin',kotak(l+.04,.3,2.66,{r:.02}),{y:1.04,bahan:{skala:.62}})
  for(const a of [1,1.34])R.pasang('kuningan',kotak(l+.06,.05,2.7,{r:.02}),{y:a})
  R.pasang('marmer',kotak(l+.3,.14,2.9,{r:.05}),{y:atas-.04});R.pasang('kuningan',kotak(l+.36,.06,2.96,{r:.02}),{y:atas-.09})
  const titik=[]
  for(let i=0;i<lentera;i++){
    const x=(i-(lentera-1)/2)*l/(lentera+.2)
    R.pasang('marmer',tabung(.36,.3,.16,{sisi:8}),{x,y:atas+.08});titik.push(p.lentera(R,{x,y:atas+.2,s:1.35,nyala:null}))
  }
  for(const s of [-1,1])R.pasang('kuningan',tali([[-l/2+.1,atas+.1,s*1.3],[-l/2+.1,atas+.42,s*1.3],[l/2-.1,atas+.42,s*1.3],[l/2-.1,atas+.1,s*1.3]],{r:.03,sisi:5,ruas:24}))
  for(const s of [-1,1]){R.pasang('kuningan',tabung(.32,.32,.5,{sisi:16}).rotateZ(PI/2),{x:s*(l/2+.12)+.25,y:2.62});R.pasang('besi',kotak(.7,.2,.36,{r:.05}),{x:s*(l/2+.2),y:.3,warna:cat.gelap})}
  return titik
}

// Penunjuk ------------------------------------------------------------------------------------------------------
/** Jarum daya bundar: atur(nilai), tanda(nilai) untuk sasaran, tanda2 untuk pembanding. Jarumnya berpegas. */
export function buatMeter(M,{jari=.7,maks=700,tiap=100,kecil=5,satuan='',warnaTanda='#2b9a9b'}={}){
  const g=new Group(),R=perakit(M,{ao:false}),J=jari,awal=-128,busur=256,sudut=n=>-(awal+busur*max(0,min(1.03,n/maks)))*rad,cakram=q=>bubut(q,{sisi:40}).rotateX(PI/2)
  R.pasang('kayuGelap',cakram([[0,-.14],[J+.02,-.14],[J+.07,-.08],[J+.06,.02],[0,.02]]))
  R.pasang('kuningan',cakram([[J-.03,.02],[J+.06,.02],[J+.09,.06],[J+.05,.11],[J-.02,.09]]))
  R.pasang('marmer',cakram([[J,.026],[0,.026]]),{warna:'#fff6e2'})
  R.jadi(g,{nama:'meter',diam:false})
  const muka=cetakan(M,{l:J*2,t:J*2,piksel:220},k=>{
    const n=round(maks/tiap)
    for(let i=0;i<=n*kecil;i++){const a=-sudut(i*tiap/kecil),b=i%kecil===0,r=J*.95;k.garis(sin(a)*r,cos(a)*r,sin(a)*(r-J*(b?.17:.08)),cos(a)*(r-J*(b?.17:.08)),b?J*.045:J*.022)}
    for(let i=0;i<=n;i++){const a=-sudut(i*tiap);k.huruf(String(i*tiap),sin(a)*J*.62,cos(a)*J*.62,J*.185)}
    if(satuan)k.huruf(satuan,0,-J*.66,J*.17)
  })
  muka.position.z=.034;g.add(muka)
  const buat=(titik,tebal,w,z)=>{const h=new Group(),m=new Mesh(pahat(titik,tebal,{r:tebal*.2}),M.bahan('mainan',{warna:w,lapuk:[0,0,0,0]}));m.castShadow=true;h.add(m);h.position.z=z;g.add(h);return h}
  const sasaran=buat([[-J*.12,J*.99],[J*.12,J*.99],[0,J*.74]],.05,warnaTanda,.075),jarum=buat([[-J*.075,-J*.2],[J*.075,-J*.2],[J*.02,J*.84],[-J*.02,J*.84]],.035,'#d2452f',.085)
  const pusat=new Mesh(bola(J*.11,{sisi:12}).translate(0,-J*.11,0),M.bahan('kuningan'));pusat.position.z=.1;g.add(pusat)
  const s=pegas(sudut(0),{kaku:5.5,redam:.5}),T={g,jarum,sasaran,nilai:0,
    atur(n,langsung){T.nilai=n;s.tuju=sudut(n);if(langsung){s.loncat(sudut(n));jarum.rotation.z=s.x}M.bangun(3)},tanda(n){sasaran.rotation.z=sudut(n)}}
  jarum.rotation.z=s.x
  M.simpanBuang(M.tiapTokoh(dt=>{if(s.diam&&jarum.rotation.z===s.x)return;s.maju(dt);jarum.rotation.z=s.x;M.bangun(.3)}))
  return T
}
/** Pelat email berisi satu angka. `ganti(n)` mengubahnya. */
export function pelatAngka(M,{t=.56,l=t*.86,warna='#fdf4dd',tinta='#23424c'}={}){
  const g=new Group(),R=perakit(M,{ao:false})
  R.pasang('kuningan',kotak(l+.09,t+.09,.07,{r:.03}),{y:-t/2-.045});R.pasang('mainan',kotak(l,t,.08,{r:.03}),{y:-t/2,z:.012,warna})
  R.jadi(g,{nama:'pelat',diam:false})
  const h=M.angka.tulisan('0',{tinggi:t*.86,warna:tinta,maks:l*1.1});h.position.z=.062;g.add(h);g.traverse(o=>{o.castShadow=false})
  return {g,tulisan:h,ganti(n){h.ganti(n)}}
}

// Muatan ---------------------------------------------------------------------------------------------------------
/** Sel, batang, dan kubus dibuat ulang lebih ringan karena satu babak memuat puluhan. Masing-masing hanya dua bahan. */
export const gambarMuatan={
  sel(R){
    R.pasang('kuningan',bubut([[0,0],[.108,0],[.118,.02],[.118,.06],[.09,.08]],{sisi:12}))
    R.pasang('lampu',bubut([[.092,0],[.1,.03],[.1,.17],[.082,.235],[.03,.262]],{sisi:12}),{y:.07,warna:nyalaEnergi,bahan:energi})
    R.pasang('kuningan',bubut([[.052,0],[.052,.03],[.03,.05],[0,.05]],{sisi:8}),{y:.32})
    return [0,.17,.1,0,0,.1,.16]
  },
  // Sepuluh sel berjajar. Terlihat bisa dihitung dari depan maupun dari atas.
  batang(R){
    R.pasang('kuningan',kotak(1.04,.09,.3,{r:.025}),{warna:'#8d5b39'})
    for(let i=0;i<10;i++)R.pasang('lampu',kotak(.074,.25,.2,{r:0}),{x:(i-4.5)*.096,y:.08,warna:nyalaEnergi,bahan:energi})
    for(const s of [-1,1]){R.pasang('kuningan',kotak(1.02,.04,.035,{r:0}),{y:.2,z:s*.118});R.pasang('kuningan',kotak(.05,.36,.27,{r:.016}),{x:s*.505})}
    return [0,.2,.15,0,0,.16,.7]
  },
  kubus(R){
    R.pasang('kuningan',kotak(.8,.76,.8,{r:0}),{y:.02,warna:'#6b442c'})
    const muka=r=>{
      for(let i=0;i<10;i++)r.pasang('lampu',kotak(.052,.62,.014,{r:0}),{x:(i-4.5)*.068,y:-.31,z:.402,warna:nyalaEnergi,bahan:energi})
      for(let j=1;j<10;j++)r.pasang('kuningan',kotak(.66,.014,.012,{r:0}),{y:-.31+j*.062-.007,z:.413,warna:'#6b442c'})
    }
    for(const ry of [0,PI/2,PI,-PI/2])R.di({y:.41,ry},muka)
    R.di({y:.38,rx:-PI/2},muka)
    for(const x of [-1,1])for(const z of [-1,1])R.pasang('kuningan',kotak(.1,.82,.1,{r:.022}),{x:x*.385,z:z*.385})
    for(const y of [0,.745])for(const s of [-1,1]){R.pasang('kuningan',kotak(.7,.075,.09,{r:0}),{y,z:s*.39});R.pasang('kuningan',kotak(.09,.075,.7,{r:0}),{y,x:s*.39})}
    return [0,.83,0,0,-PI/2,.26,.7]
  }
}
const warnaGerbong=['#8a8f94','#6d8a4a','#2a7a84','#8a5a86','#b4553a','#3d6f9e','#c08a35','#4d7f63','#a24d5c','#5a62a0']
/** Gerbong barang kecil. Tiga jendelanya memperlihatkan isinya: kubus, batang, dan sel. Alur bola ada di atapnya. */
export function gambarGerbong(R,{isi:[a,b,c]=[0,0,0],nilai=0}={},g,M){
  const w=nilai?warnaGerbong[a]:'#9a9384',nyala=nilai?magnet:{pancar:'#4fe3cf',terang:.05,tanpaBayang:true}
  R.pasang('cat',kotak(1.36,.2,.8,{r:.05}),{y:.08,warna:cat.gelap})
  for(const x of [-.42,.42])R.pasang('kuningan',tabung(.13,.13,.92,{sisi:12}).rotateX(PI/2).translate(0,0,-.46),{x,y:.16,warna:'#c27a4e'})
  for(const s of [-1,1])R.pasang('lampu',kotak(1.24,.055,.03,{r:0}),{y:.05,z:s*.41,warna:nilai?cat.magnet:'#6f7a78',bahan:nyala})
  R.pasang('cat',kotak(1.5,.84,1.04,{r:.08}),{y:.29,warna:w,bahan:{lapuk:[.05,.12,.4,.8]}})
  for(const y of [.3,1.08])R.pasang('kuningan',kotak(1.55,.055,1.09,{r:.02}),{y})
  for(const x of [-1,1])for(const z of [-1,1])R.pasang('kuningan',kotak(.09,.8,.09,{r:.02}),{x:x*.725,y:.31,z:z*.495})
  // Talang bola di atap.
  for(const s of [-1,1])R.pasang('kuningan',kotak(1.5,.07,.05,{r:.015}),{y:1.13,z:s*.17})
  R.pasang('kuningan',kotak(1.48,.02,.3,{r:0}),{y:1.13,warna:'#8d5b39'})
  for(const s of [-1,1])R.di({ry:s>0?0:PI},r=>{
    r.pasang('cat',kotak(1.02,.5,.03,{r:.012}),{y:.55,z:.52,warna:'#fdf4dd'})
    for(const [j,n] of [a,b,c].entries()){
      const x=(j-1)*.42
      r.pasang('cat',kotak(.38,.13,.03,{r:.01}),{x,y:.385,z:.515,warna:'#2c2a2d'})
      for(let i=0;i<n;i++)r.pasang('lampu',j===0?kotak(.052,.045,.012,{r:0}):j===1?kotak(.018,.09,.012,{r:0}):kotak(.024,.024,.012,{r:0}),j===0?{x:x+(i%5-2)*.068,y:.396+(i>4?.056:0),z:.532,bahan:energi}:j===1?{x:x+(i-4)*.038,y:.405,z:.532,bahan:energi}:{x:x+(i%5-2)*.06,y:.408+(i>4?.05:0),z:.532,bahan:energi})
    }
  })
  if(g&&M&&nilai){const h=M.angka.tulisan(String(nilai),{tinggi:.44,warna:'#23424c'});h.position.set(0,.8,-.545);h.rotation.y=PI;g.add(h)}
  return null
}

/** Rupa khusus musim ini. */
export const METER=2.4
export function daftarkanMuatan(M){
  const {daftarkan}=M.benda
  for(const [n,f] of Object.entries(gambarMuatan))daftarkan(n,f)
  // Kapsul dari satu bahan saja, karena satu babak memuat sampai tiga puluh dua.
  daftarkan('kapsul',(R,b)=>{
    R.pasang('mainan',bubut([[0,0],[.15,.01],[.21,.09],[.22,.2],[.22,.4],[.18,.52],[.09,.585],[0,.6]],{sisi:20}),{warna:b.warna==='biru'?'#3f83cf':b.warna||'#f3ecdd'})
    for(const y of [.14,.42])R.pasang('mainan',cincin(.222,.018,{sisi:20,ruas:5}),{y,warna:'#e0a63a'})
    R.pasang('mainan',tabung(.1,.1,.03,{sisi:16}).rotateX(PI/2),{y:.29,z:.2,warna:'#bff2ee'})
    return null
  })
  // Panel surya: bingkai kuningan dan sel biru bergaris.
  daftarkan('panel',R=>{
    R.pasang('kuningan',kotak(.92,.06,.92,{r:.02}));R.pasang('cat',kotak(.82,.02,.82,{r:0}),{y:.055,warna:'#1f4c94',bahan:{lapuk:[.02,.05,.1,.3]}})
    for(const k of [-1,1])R.pasang('cat',kotak(.02,.012,.82,{r:0}),{x:k*.137,y:.072,warna:'#9fc4ee'}).pasang('cat',kotak(.82,.012,.02,{r:0}),{z:k*.137,y:.072,warna:'#9fc4ee'})
    return null
  })
  // Kotak drone terbuka. Banyak isinya tertulis di tutup yang berdiri di belakang.
  daftarkan('kotak',(R,b,g)=>{
    for(const k of [-1,1]){R.pasang('cat',kotak(.05,.36,.6,{r:.012}),{x:k*.46,warna:cat.krem});R.pasang('cat',kotak(.96,.36,.05,{r:.012}),{z:k*.3,warna:cat.krem})}
    R.pasang('cat',kotak(.92,.05,.6,{r:0}),{warna:cat.gelap});R.pasang('cat',kotak(.94,.56,.05,{r:.02}),{y:.36,z:-.32,warna:'#e9f1ee'})
    for(const x of [-1,1])for(const z of [-1,1]){R.pasang('cat',kotak(.16,.05,.05,{r:0}),{x:x*.53,y:.3,z:z*.24,warna:cat.gelap});R.pasang('kuningan',tabung(.13,.13,.025,{sisi:14}),{x:x*.62,y:.36,z:z*.24})}
    R.pasang('kuningan',kotak(1,.05,.05,{r:.015}),{y:.34,z:.3})
    const h=M.angka.tulisan(String(b.muat||''),{tinggi:.38,warna:'#23424c'});h.position.set(0,.65,-.288);g.add(h)
    return null
  })
  // Potongan kabel sepanjang ukurannya: satu meter = 2,4 satuan dunia.
  daftarkan('kabel',(R,b,g)=>{
    const l=(b.panjang||1)*METER
    R.pasang('karet',tabung(.1,.1,l-.16,{sisi:12}).rotateZ(PI/2),{x:l/2-.08,y:.1,warna:'#2f6f78'})
    for(const k of [-1,1]){R.pasang('kuningan',tabung(.14,.14,.16,{sisi:14}).rotateZ(PI/2),{x:k*(l/2-.08)+.08,y:.1});R.pasang('kuningan',tabung(.17,.17,.05,{sisi:14}).rotateZ(PI/2),{x:k*(l/2-.2)+.025,y:.1})}
    const t=.34,p=Math.max(.62,String(b.label||'').length*.19)
    R.pasang('marmer',kotak(p,.05,.4,{r:.02}),{y:.19,sz:1.15,warna:'#fdf4dd'})
    const h=M.angka.tulisan(b.label||'',{tinggi:t,warna:'#23424c'});h.rotation.x=-PI/2;h.position.set(0,.25,0);g.add(h)
    return null
  })
  daftarkan('gerbong',(R,b,g)=>{gambarGerbong(R,b,g,M);const h=M.angka.tulisan(b.label,{tinggi:.44,warna:'#23424c'});h.position.set(0,.8,.545);g.add(h);return null})
}

// Meja bongkar muat ------------------------------------------------------------------------------------------------
/** Ukuran muatan di baki dan di penjepit. */
export const SKALA={kubus:.64,batang:.8,sel:1.15}
/**
 * Baki miring berpetak. Titik nolnya di tengah bibir depan dan petak 0 di kiri belakang. Satu lapis berisi sepuluh, jadi
 * muatan kesebelas dan seterusnya menumpuk di atas bibirnya. `atur(n)` mengisi pelat dan lampunya, `getar` mengguncangnya.
 */
export function buatBaki(M,{di=[0,0,0],miring=32,l=1.95,kolom=2,baris=5,px=.9,pz=.45,lapis=.3,warna=cat.teal,batas=10,nomor=true,induk=M.adegan}={}){
  const g=new Group(),R=perakit(M),d=baris*pz+.14,satu=kolom*baris,q0=new Quaternion()
  const petak=i=>[(i%kolom-(kolom-1)/2)*px,0,-d+.07+(floor(i/kolom)+.5)*pz]
  R.pasang('kayuGelap',kotak(l,.12,d,{r:.03}),{y:-.15,z:-d/2});R.pasang('cat',kotak(l-.1,.03,d-.08,{r:0}),{y:-.03,z:-d/2,warna,bahan:{lapuk:[.1,.3,.5,.5]}})
  for(const s of [-1,1])R.pasang('kuningan',kotak(.08,.25,d+.12,{r:.025,serat:'z'}),{x:s*l/2,y:-.14,z:-d/2})
  for(const z of [0,-d])R.pasang('kuningan',kotak(l+.1,.25,.08,{r:.025}),{y:-.14,z})
  for(let i=0;i<satu;i++){const [x,,z]=petak(i);R.pasang('kuningan',cincin(min(px,pz)*.36,.014,{sisi:14,ruas:4}),{x,y:.004,z})}
  R.jadi(g,{nama:'baki',diam:false});hematBayang(g)
  g.position.set(...di);g.rotation.x=miring*rad;induk.add(g);g.updateWorldMatrix(true,false);g.getWorldQuaternion(q0)
  const asal=g.matrixWorld.clone(),y0=di[1],acak=i=>((i*7919)%13)/12-.5
  const pelat=nomor?pelatAngka(M,{t:.46,l:.7}):null,lampu=batas<99?buatLampu(M,{di:[0,.16,-d-.02],s:.55,pendar:.62,warna:'#ffd0a0',pancar:'#ff6a1f',terang:5,induk:g}):null
  if(pelat){pelat.g.position.set(0,-.36,.16);pelat.g.rotation.x=-miring*rad;g.add(pelat.g)}
  let t=0,k0=0
  const B={g,n:0,getar:false,luas:[l,d],
    slot:i=>{const a=floor(i/satu),[x,,z]=petak(i%satu),p=new Vector3(x+(a?acak(i)*.16:0),.012+a*lapis,z+(a?acak(i+5)*.12:0)).applyMatrix4(asal);return [p.x,p.y,p.z,a?acak(i+3)*30:0,miring]},
    atur(n,langsung){
      B.n=n;pelat?.ganti(n);pelat?.tulisan.aturWarna?.(n>=batas?'#c2401f':'#23424c')
      lampu?.atur(n>=batas?1:0,{detik:langsung?0:.35})
      B.getar=n>=batas;if(!B.getar||langsung)t=0
    },
    /** Guncangan pendek yang berulang selama isinya meluap. Muatan ikut lewat P.ikut. */
    tik(dt){
      let k=0
      if(B.getar){t+=dt;const f=t%2.1;k=f<.9?sin(f/.9*PI):0;if(f-dt<0)M.bunyi?.('ketuk',{bahan:'logam',nada:-7,kuat:.35})}
      if(!k&&!k0)return
      k0=k;g.position.y=y0+abs(sin(t*37))*.04*k;g.rotation.z=sin(t*29)*.018*k;M.bangun(.2)
    }}
  B.atur(0,true)
  return B
}
/** Rol penukar di antara dua baki. Berputar sekali tiap sepuluh benda menjadi satu kemasan. */
export function buatRol(M,{di=[0,0,0],miring=32,l=2.3,r=.2,induk=M.adegan}={}){
  const g=new Group(),rol=new Group(),R=perakit(M,{ao:false}),S=perakit(M,{ao:false})
  for(const z of [.06,-l-.06])R.pasang('tembaga',kotak(.34,.42,.08,{r:.04}),{y:-.26,z})
  R.jadi(g,{nama:'rumah rol',diam:false})
  S.pasang('kuninganTempa',tabung(r,r,l,{sisi:16}).rotateX(-PI/2));for(const z of [-.02,-l+.1])S.pasang('tembaga',tabung(r+.035,r+.035,.1,{sisi:16}).rotateX(-PI/2),{z})
  for(let i=0;i<4;i++)S.di({rz:i*PI/2},q=>{q.pasang('cat',kotak(.17,.03,l-.4,{r:.01}),{y:r-.015,z:-l/2,warna:cat.krem});for(let k=0;k<3;k++)q.pasang('kuningan',bintang(.075,.02,{r:.004,rebah:true}),{y:r+.012,z:-.5-k*(l-1)/2})})
  S.jadi(rol,{nama:'rol penukar',diam:false});g.add(rol)
  g.position.set(...di);g.rotation.x=miring*rad;induk.add(g);g.updateWorldMatrix(true,false)
  return {g,tengah:g.localToWorld(new Vector3(0,.3,-l/2)),putar(arah=1){M.bunyi?.('putar',{kuat:.9});return M.gerak.dari(.9,k=>{rol.rotation.z=arah*TAU*k},{ease:'halus',atas:rol}).then(()=>{rol.rotation.z=0})}}
}
/** Kamera berdiri di satu tempat dan memandang ke satu arah, untuk gambar yang punya tokoh dekat dan tujuan jauh. */
export function berdiri(M,dari,{putar=0,angkat=5,rebah},langsung){
  const pilih=rebah&&M.kamera.aspect>1.25?rebah:{},q=new Vector3(...(pilih.dari||dari)),p=pilih.putar??putar,a=pilih.angkat??angkat,d=M.kamera.aspect<.8?11.2:10
  M.kam.ikuti({akar:{rotation:{y:0},position:new Vector3(q.x-sin(p*rad)*cos(a*rad)*d,q.y-sin(a*rad)*d,q.z-cos(p*rad)*cos(a*rad)*d)}},{putar:p,angkat:a,jarak:10,naik:0},langsung)
}
/** Kabari dunia begitu keadaan babak berubah, sebelum bendanya mendarat. */
export const pantau=(P,f)=>{let s=P.s;P.tiap(dt=>{if(P.s!==s){const lama=s;s=P.s;f(P.r,lama)}})}
/** Ganti lompatan bawaan dengan luncuran lewat `antara(id,awal,akhir)`. Selesainya hampir bersamaan dengan lompatannya. */
export function luncurkan(M,P,daftar,antara,{detik=.62,jeda=.05,ease='masuk',bahan='kayu'}={}){
  daftar.forEach((id,n)=>{
    const g=P.benda(id);if(!g)return
    const [w,i]=P.s.b[id],q=P.slot(w,i),a=g.position.clone(),qa=g.quaternion.clone(),qb=new Quaternion().setFromEuler(new Euler(q.rx||0,q.ry||0,0,'YXZ')),u=g.scale.x,v=P.konfig.wadah?.[w]?.skala||1
    M.gerak.hentikan(g)
    const k=new CatmullRomCurve3([a,...antara(id,a,q.p),q.p],false,'centripetal'),titik=new Vector3()
    g.userData.ukuran=new Vector3().setScalar(v)
    M.gerak.dari(detik,f=>{g.position.copy(k.getPoint(f,titik));g.quaternion.slerpQuaternions(qa,qb,lembut(.55,1,f));g.scale.setScalar(u+(v-u)*f)},{ease,tunda:n*jeda,atas:g}).then(ya=>{if(ya&&n%2===0)M.bunyi?.('letak',{bahan,nada:n%5,kuat:.45})})
  })
}

/** Gudang berkubah genteng dengan pintu bulat. Titik nolnya di tengah ambang pintu, pintunya ke +z. */
export function gudangKubah(R,{l=5.2,d=5.6,dinding=1.7,pintu=2.1,tinggiPintu=2.5,warna=cat.karat,badan='#efe3c8',atap='#b1573f',...letak}={}){
  const J=l/2,busur=(j,t=.96)=>Array.from({length:19},(_,i)=>[j*cos(PI*i/18),dinding+j*t*sin(PI*i/18)]),tengah=-d/2
  const lubang=[[-pintu/2,.03],[-pintu/2,tinggiPintu-pintu/2],...Array.from({length:9},(_,i)=>{const a=PI-PI*(i+1)/10;return [pintu/2*cos(a),tinggiPintu-pintu/2+pintu/2*sin(a)]}),[pintu/2,tinggiPintu-pintu/2],[pintu/2,.03]]
  R.di(letak,r=>{
    r.pasang('batu',kotak(l+.8,.4,d+1,{r:.07}),{y:-.4,z:tengah});r.pasang('marmer',kotak(l+.5,.12,d+.7,{r:.04}),{y:-.06,z:tengah,warna:'#e4d8c2'})
    const muka=[[-J,0],[J,0],...busur(J)]
    r.pasang('cat',pahat(muka,.3,{lubang:[lubang],r:.02}),{z:-.1,warna:badan,bahan:{lapuk:[.06,.2,.4,.8]}});r.pasang('cat',pahat(muka,.24,{r:.02}),{z:-d+.1,warna:badan,bahan:{lapuk:[.06,.2,.4,.8]}})
    for(const s of [-1,1])r.pasang('cat',kotak(.22,dinding,d-.3,{r:.02}),{x:s*(J-.11),z:tengah,warna:badan,bahan:{lapuk:[.06,.2,.4,.8]}})
    r.pasang('genteng',pahat([...busur(J+.16),...busur(J-.05).reverse()],d+.1,{r:.03}),{z:tengah,warna:atap})
    for(let i=0;i<4;i++)r.pasang('cat',pahat([...busur(J+.3),...busur(J).reverse()],.2,{r:.03}),{z:.08-i*(d-.1)/3,warna})
    // Bingkai pintu, isi gudang yang berpendar, dan jendela bintang di atasnya.
    const luar=lubang.map(([x,y])=>[x*1.16,y+(y>.1?.16:0)])
    r.pasang('kuningan',pahat([...luar,...[...lubang].reverse()],.2,{r:.03}),{z:.08})
    r.pasang('kayuGelap',kotak(pintu+.5,tinggiPintu,.06,{r:0}),{z:-1.5,warna:'#3a2a20'})
    for(let j=0;j<3;j++){r.pasang('kayu',kotak(pintu+.3,.06,.5,{r:.01}),{y:.12+j*.74,z:-1.2});for(let k=0;k<3;k++)r.pasang('lampu',kotak(.44,.44,.4,{r:0}),{x:(k-1)*.62,y:.2+j*.74,z:-1.2,warna:'#ffc04a',bahan:{pancar:'#ff9a26',terang:1.1,tanpaBayang:true}})}
    r.pasang('lampu',tabung(.4,.4,.04,{sisi:22}).rotateX(PI/2),{y:dinding+J*.62,z:.07,bahan:{terang:1.6,tanpaBayang:true}});r.pasang('kuningan',cincin(.42,.06,{sisi:26,ruas:6}).rotateX(PI/2),{y:dinding+J*.62,z:.1});r.pasang('kuningan',bintang(.3,.05,{r:.01}),{y:dinding+J*.62,z:.13})
    r.pasang('tembaga',bubut([[.3,0],[.34,.1],[.2,.3],[.2,.62],[.36,.74],[.05,1.1],[0,1.1]],{sisi:12}),{y:dinding+J*.96+.1,z:tengah})
  })
}
/** Tebing berumput yang menembus awan. Mengembalikan tinggi permukaannya di (x,z) dunia. */
export function mesa(R,{x=0,y=0,z=0,jari=5,biji=1,dalam=18,rinci=true,rumput='#8fb35a',tebing='#b48e70',gelombang=.3,tinggi=()=>0}={}){
  const A=pulau(jari,{biji,dalam,tepi:.17,cincinan:rinci?12:5,sisi:rinci?44:22,gelombang,tinggi})
  R.pasang('rumput',A.atas,{x,y,z,warna:rumput});R.pasang('batuKarang',A.tebing,{x,y,z,warna:tebing})
  return (a,b)=>y+A.tinggi(a-x,b-z)
}

/**
 * Benda yang tetap tinggal di dunia sesudah babaknya selesai. Semua salinan digabung, jadi berapa pun banyaknya
 * hanya dua mesh. daftar: [{rupa,di:[x,y,z,ry,rx],skala}].
 */
export function tumpukan(M,daftar,induk=M.adegan){
  const g=new Group(),R=perakit(M,{ao:false})
  for(const {rupa,di:[x,y,z,ry=0,rx=0],skala=1} of daftar)R.di({x,y,z,ry:ry*rad,rx:rx*rad,s:skala},r=>gambarMuatan[rupa](r,{}))
  if(daftar.length)R.jadi(g,{nama:'muatan',diam:false})
  tanpaCermin(g);induk.add(g)
  return {g,lepas(){g.removeFromParent();g.traverse(o=>o.geometry?.dispose())}}
}
const jariMesh=o=>{o.geometry.boundingSphere||o.geometry.computeBoundingSphere();return o.geometry.boundingSphere.radius}
/** Cukup bagian terbesarnya yang menjatuhkan bayangan. */
export function hematBayang(g){
  const m=[];g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)m.push(o)})
  m.sort((a,b)=>jariMesh(b)-jariMesh(a)).forEach((o,i)=>{if(i)o.castShadow=false})
  return m
}
/** Benda utuh yang dipajang di dunia: [[benda,[x,y,z,ry,rx],skala],…]. Benda yang sama digambar sekaligus. */
export function gelar(M,daftar,induk=M.adegan){
  const g=new Group(),jenis=new Map(),e=new Euler(),q=new Quaternion(),X=new Matrix4()
  for(const [b,[x,y,z,ry=0,rx=0],k=1] of daftar){
    const n=JSON.stringify(b);if(!jenis.has(n))jenis.set(n,[b,[]])
    jenis.get(n)[1].push(new Matrix4().compose(new Vector3(x,y,z),q.setFromEuler(e.set(rx*rad,ry*rad,0,'YXZ')),new Vector3(k,k,k)))
  }
  for(const [b,letak] of jenis.values()){
    const o=M.benda.benda(b);o.updateMatrixWorld(true)
    const bagian=hematBayang(o)
    for(const [i,a] of bagian.entries()){
      if(a.material.isShaderMaterial||letak.length<2){for(const m of letak){const c=a.clone();c.matrixAutoUpdate=false;c.matrix.multiplyMatrices(m,a.matrixWorld);g.add(c)}continue}
      const c=new InstancedMesh(a.geometry,a.material,letak.length);letak.forEach((m,n)=>c.setMatrixAt(n,X.multiplyMatrices(m,a.matrixWorld)))
      c.castShadow=!i;c.receiveShadow=true;c.computeBoundingSphere();g.add(c)
    }
  }
  tanpaCermin(g);induk.add(g)
  return {g,lepas(){g.removeFromParent();for(const c of g.children)c.isInstancedMesh&&c.dispose()}}
}
/** Benda babak tidak ikut di cermin, dan cukup bagian terbesarnya yang menjatuhkan bayangan. */
export function ringkas(P){
  for(const g of P.grup.children){
    let n=0;g.traverse(o=>{if(o.isMesh)n++})
    if(g.userData.ringkas===n)continue
    g.userData.ringkas=n;tanpaCermin(g);hematBayang(g)
  }
}
export function isiAkhir(keadaan,wadah){
  return Object.entries(keadaan?.b||{}).filter(([,[w]])=>w===wadah).sort((a,b)=>a[1][1]-b[1][1])
    .map(([id])=>keadaan.k?.[id]?.rupa||id.replace(/^.*-/,'').replace(/\d+$/,''))
}

export default async function bangun(M,ctx){
  daftarkanMuatan(M)
  const kawasan=await import(`./dunia/e${ctx.episode.slice(1)}.mjs`)
  return kawasan.default(M,ctx)
}
export {pegas,atan2,TAU}
