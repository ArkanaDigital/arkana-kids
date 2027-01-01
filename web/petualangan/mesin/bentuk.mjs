// Geometri prosedural. Semua bentuk berdiri di atas y=0, menghadap +z, dan UV-nya memakai satuan dunia
// supaya butir tekstur sama besar di benda kecil maupun besar.
import {BoxGeometry,BufferGeometry,CatmullRomCurve3,CylinderGeometry,Euler,ExtrudeGeometry,Float32BufferAttribute,
  IcosahedronGeometry,LatheGeometry,Matrix4,Mesh,Path,Quaternion,RoundedBoxGeometry,Shape,SphereGeometry,TorusGeometry,
  TubeGeometry,Vector2,Vector3,Color,mergeVertices} from './tiga.mjs'
import {pengacak} from '../logika.mjs'

const {PI,sin,cos,abs,max,min,floor,hypot,sqrt}=Math
export const TAU=PI*2
export const campur=(a,b,t)=>a+(b-a)*t
export const jepit=(x,a=0,b=1)=>min(b,max(a,x))
export const lembut=(a,b,x)=>{const t=jepit((x-a)/(b-a));return t*t*(3-2*t)}

/** Tingkat rincian. 0 dipakai QA untuk membandingkan bentuk dasar dengan bentuk prosedural. */
let rinci=1
export const aturRinci=n=>{rinci=n}

const acak3=(x,y,z)=>{
  let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647)
  h=Math.imul(h^h>>>13,1274126177)
  return ((h^h>>>16)>>>0)/4294967295
}
/** Derau nilai 3D, 0..1, untuk membentuk permukaan. */
export function derau(x,y=0,z=0){
  const i=floor(x),j=floor(y),k=floor(z),h=t=>t*t*(3-2*t),u=h(x-i),v=h(y-j),w=h(z-k)
  const a=(p,q,r)=>acak3(i+p,j+q,k+r)
  return campur(campur(campur(a(0,0,0),a(1,0,0),u),campur(a(0,1,0),a(1,1,0),u),v),
    campur(campur(a(0,0,1),a(1,0,1),u),campur(a(0,1,1),a(1,1,1),u),v),w)
}
export const gunung=(x,y,z,n=4)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*derau(x,y,z);t+=a;x*=2.03;y*=2.03;z*=2.03;a*=.5}return s/t}

const lepas=g=>{
  const h=g.index?g.toNonIndexed():g
  if(h!==g)g.dispose()
  for(const n of Object.keys(h.attributes))if(!['position','normal','uv'].includes(n))h.deleteAttribute(n)
  h.clearGroups?.()
  return h
}

/** UV per bidang dalam satuan dunia. `serat` menentukan arah serat kayu. */
export function uvKotak(g,serat='x'){
  g=lepas(g)
  const p=g.attributes.position,uv=new Float32Array(p.count*2),s={x:0,y:1,z:2}[serat]
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  for(let i=0;i<p.count;i+=3){
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
    n.copy(b).sub(a).cross(c.clone().sub(a))
    const m=[abs(n.x),abs(n.y),abs(n.z)],d=m.indexOf(max(...m)),sisa=[0,1,2].filter(k=>k!==d)
    const U=sisa.includes(s)?s:sisa.includes(0)?0:sisa[1],V=sisa.find(k=>k!==U)
    for(let j=0;j<3;j++){
      const q=[p.getX(i+j),p.getY(i+j),p.getZ(i+j)]
      uv[(i+j)*2]=q[U];uv[(i+j)*2+1]=q[V]
    }
  }
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return g
}

const uvLuas=(g,u,v,tukar)=>{
  const a=g.attributes.uv
  for(let i=0;i<a.count;i++){
    const x=a.getX(i)*u,y=a.getY(i)*v
    tukar?a.setXY(i,y,x):a.setXY(i,x,y)
  }
  return g
}

/** Balok bersudut bulat: lebar, tinggi, dalam. */
export function kotak(l,t,d,{r=min(l,t,d)*.12,ruas=1,serat='x'}={}){
  const g=rinci&&r>0?new RoundedBoxGeometry(l,t,d,ruas,min(r,min(l,t,d)*.49)):new BoxGeometry(l,t,d)
  return uvKotak(g.translate(0,t/2,0),serat)
}

/** Bubut dari titik [jari, tinggi]. Titik kembar membuat rusuk yang tajam. */
export function bubut(titik,{sisi=28,mulai=0,busur=TAU,tegak=true}={}){
  if(!rinci)sisi=max(6,sisi>>2)
  const pts=titik.map(([x,y])=>new Vector2(max(x,1e-4),y))
  let panjang=0,jari=0
  for(let i=1;i<pts.length;i++)panjang+=pts[i].distanceTo(pts[i-1])
  for(const p of pts)jari=max(jari,p.x)
  return datarkan(lepas(uvLuas(new LatheGeometry(pts,sisi,mulai,busur),jari*busur,panjang,tegak)))
}
/** Bidang yang rebah memakai koordinat datar supaya pola ubin dan seratnya tidak memusat di tengah. */
function datarkan(g){
  const n=g.attributes.normal,p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i+=3){
    if(min(abs(n.getY(i)),abs(n.getY(i+1)),abs(n.getY(i+2)))<.92)continue
    for(let j=i;j<i+3;j++)uv.setXY(j,p.getX(j),p.getZ(j))
  }
  return g
}

/** Profil halus lewat titik kendali, untuk kubah, guci dan badan lentera. */
export function lengkungProfil(titik,n=24){
  const k=new CatmullRomCurve3(titik.map(([x,y])=>new Vector3(x,y,0)),false,'centripetal')
  return k.getPoints(n).map(p=>[max(0,p.x),p.y])
}

export function tabung(bawah,atas,t,{sisi=20,r=min(bawah,atas||bawah,t)*.16}={}){
  if(!rinci||r<=0)return lepas(uvLuas(new CylinderGeometry(atas,bawah,t,rinci?sisi:8),TAU*max(bawah,atas),t,true).translate(0,t/2,0))
  const p=[[0,0],[bawah-r,0]],n=3
  for(let i=1;i<=n;i++){const a=PI/2*i/n;p.push([bawah-r+r*sin(a),r-r*cos(a)])}
  for(let i=0;i<=n;i++){const a=PI/2*i/n;p.push([atas-r+r*cos(a),t-r+r*sin(a)])}
  p.push([0,t])
  return bubut(p,{sisi})
}

export const bola=(r,{sisi=20,busur=PI,mulai=0,pipih=1}={})=>
  lepas(uvLuas(new SphereGeometry(r,rinci?sisi:8,rinci?max(6,sisi*.6|0):5,0,TAU,mulai,busur),TAU*r,PI*r).scale(1,pipih,1).translate(0,r*pipih,0))
/** Cincin rebah di bidang tanah. */
export const cincin=(R,r,{sisi=28,ruas=10,busur=TAU}={})=>
  lepas(uvLuas(new TorusGeometry(R,r,rinci?ruas:5,rinci?sisi:10,busur),busur*R,TAU*r).rotateX(-PI/2).translate(0,r,0))

/** Papan kayu dengan panjang di sumbu x, sedikit melengkung dan tidak kembar satu sama lain. */
export function papan(p,l,t,{biji=1,lenting=.012,r=t*.22}={}){
  if(!rinci)return kotak(p,t,l,{r:0})
  const g=uvKotak(new RoundedBoxGeometry(p,t,l,1,min(r,t*.45)).translate(0,t/2,0),'x'),a=g.attributes.position,rng=pengacak(biji*977+13)
  const b=rng.antara(-1,1)*lenting,c=rng.antara(-1,1)*lenting,f=rng()*9
  for(let i=0;i<a.count;i++){
    const x=a.getX(i)/p*2,z=a.getZ(i)/l*2
    a.setY(i,a.getY(i)+p*.25*b*x*x+l*.6*c*x*z)
    a.setX(i,a.getX(i)+l*.03*(derau(z*2+f,x>0?7:3)-.5)*Math.sign(x)*(abs(x)>.9))
  }
  return g
}

/** Batu alam. `pipih` menekan tinggi, `kasar` mengatur tonjolan. */
export function batu(r,{biji=1,rincian=3,pipih=.8,kasar=.42,datar=0}={}){
  const g=mergeVertices(new IcosahedronGeometry(1,rinci?rincian:0).deleteAttribute('uv').deleteAttribute('normal')),a=g.attributes.position
  const v=new Vector3(),o=biji*17.3
  for(let i=0;i<a.count&&rinci;i++){
    v.fromBufferAttribute(a,i)
    const n=gunung(v.x*1.1+o,v.y*1.1,v.z*1.1,2),m=gunung(v.x*3.1,v.y*3.1+o,v.z*3.1,2)
    // Potongan datar memberi kesan batu yang pecah, bukan kentang.
    let s=1+kasar*(n-.5)*1.7+kasar*.32*(m-.5)
    for(let k=0;k<5;k++){
      const b=acak3(biji,k,1)*TAU,c=acak3(biji,k,2)*1.6-.6,q=sqrt(max(0,1-c*c))
      const d=v.x*q*cos(b)+v.y*c+v.z*q*sin(b)
      if(d>.62)s=min(s,.72/d)
    }
    v.multiplyScalar(s)
    if(datar&&v.y>datar)v.y=datar+(v.y-datar)*.15
    a.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeVertexNormals()
  return uvKotak(g.scale(r,r*pipih,r).translate(0,r*pipih*.55,0))
}

const garisShape=t=>{const s=new Shape();t.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
/** Bentuk datar yang diberi tebal. Titik [x,y] pada bidang tegak, tebal ke arah z. */
export function pahat(titik,tebal,{lubang=[],r=min(.04,tebal*.2),ruas=2,rebah=false,lengkung=10}={}){
  const s=titik instanceof Shape?titik:garisShape(titik)
  for(const l of lubang)s.holes.push(l instanceof Path?l:garisShape(l))
  const b=rinci&&r>0
  const g=new ExtrudeGeometry(s,{depth:max(.001,tebal-(b?2*r:0)),bevelEnabled:!!b,bevelSize:r,bevelThickness:r,bevelOffset:-r,bevelSegments:ruas,curveSegments:rinci?lengkung:4})
  g.translate(0,0,-(tebal-(b?2*r:0))/2)
  if(rebah)g.rotateX(-PI/2).translate(0,tebal/2,0)
  return uvKotak(g)
}
export const lingkaran=(r,n=24,x=0,y=0)=>Array.from({length:n},(_,i)=>[x+r*cos(TAU*i/n),y+r*sin(TAU*i/n)])

/** Roda gigi tegak. Rebahkan dengan rx bila perlu. */
export function gerigi(n,R,tebal,{gigi=R*.16,poros=R*.16,jari=5,r=tebal*.12}={}){
  const t=[]
  for(let i=0;i<n;i++)for(const [f,j] of [[.02,R-gigi],[.27,R-gigi],[.36,R],[.66,R],[.75,R-gigi]]){
    const a=TAU*(i+f)/n
    t.push([j*cos(a),j*sin(a)])
  }
  const lubang=[lingkaran(poros,18).reverse()],dalam=(R-gigi)*.8,tengah=max(poros*2.1,R*.3)
  if(jari&&rinci)for(let i=0;i<jari;i++){
    const l=[],m=.13,a0=TAU*(i/jari),a1=TAU*((i+1)/jari)
    for(let j=0;j<=6;j++){const a=campur(a0+m*.75,a1-m*.75,j/6);l.push([dalam*cos(a),dalam*sin(a)])}
    for(let j=4;j>=0;j--){const a=campur(a0+m*1.9,a1-m*1.9,j/4);l.push([tengah*cos(a),tengah*sin(a)])}
    lubang.push(l.reverse())
  }
  return pahat(t,tebal,{lubang,r})
}

/** Bintang delapan dari dua persegi, tanda pengenal dunia ini. */
export const titikBintang=(R,n=8,dalam=R*.7654)=>Array.from({length:n*2},(_,i)=>{const a=TAU*i/(n*2)+PI/2,j=i%2?dalam:R;return [j*cos(a),j*sin(a)]})
export const bintang=(R,tebal,{n=8,dalam,...o}={})=>pahat(titikBintang(R,n,dalam),tebal,o)

/** Bingkai pintu dan jendela berpuncak runcing. l dan t adalah ukuran lubangnya. */
export function lengkungan(l,t,tebal,{bingkai=.14,isi=false,r=.03}={}){
  const jalur=(w,h)=>{
    const s=[[-w/2,0]],kaki=max(.02,h-w*.72),n=9
    s.push([-w/2,kaki])
    for(let i=1;i<n;i++){const f=i/n;s.push([-w/2+w/2*(1-cos(f*PI/2)),kaki+(h-kaki)*sin(f*PI/2)**.88])}
    s.push([0,h+w*.05])
    for(let i=s.length-2;i>=0;i--)s.push([-s[i][0],s[i][1]])
    return s
  }
  if(isi)return pahat(jalur(l,t),tebal,{r})
  return pahat([...jalur(l+bingkai*2,t+bingkai*1.35),...jalur(l,t).reverse()],tebal,{r:min(r,bingkai*.3)})
}

/** Kubah berpuncak. `gembung` 0 setengah bola, 1 seperti kuncup. */
export function kubah(R,t=R*1.15,{gembung=.35,sisi=32,puncak=true}={}){
  const g=gembung,p=lengkungProfil([[R*.94,0],[R*(1+.09*g),t*.2],[R*(1+.02*g),t*.42],[R*.72,t*.7],[R*.34,t*.89],[R*.1,t*.98],[0,t*1.02]],22)
  if(puncak)p.splice(-1,1,[R*.035,t*1.03],[R*.03,t*1.1])
  return bubut(p,{sisi})
}

/** `lancip` membandingkan jari di ujung dengan di pangkal, misalnya .4 untuk batang yang mengecil ke atas. */
export function tali(titik,{r=.03,sisi=6,ruas=titik.length*8,kendur=0,lancip=1}={}){
  const v=titik.map(p=>p.isVector3?p:new Vector3(...p))
  if(kendur&&v.length===2)v.splice(1,0,v[0].clone().lerp(v[1],.25).add(new Vector3(0,-kendur*.75,0)),
    v[0].clone().lerp(v[1],.5).add(new Vector3(0,-kendur,0)),v[0].clone().lerp(v[1],.75).add(new Vector3(0,-kendur*.75,0)))
  const k=new CatmullRomCurve3(v,false,'centripetal'),n=rinci?ruas:v.length,m=rinci?sisi:4,g=new TubeGeometry(k,n,r,m)
  if(lancip!==1){
    const a=g.attributes.position,p=new Vector3()
    for(let i=0;i<=n;i++){
      const c=k.getPointAt(i/n),s=campur(1,lancip,i/n)
      for(let j=0;j<=m;j++)p.fromBufferAttribute(a,i*(m+1)+j).sub(c).multiplyScalar(s).add(c).toArray(a.array,(i*(m+1)+j)*3)
    }
  }
  return lepas(uvLuas(g,k.getLength(),TAU*r))
}

/** Helai daun dari pangkal ke ujung +x: runcing, terlipat di tulang tengahnya, naik lalu merunduk setinggi `naik`. */
export function helai(p=.4,l=.07,naik=.15,{lipat=.3,ruas=8}={}){
  const a=[],idx=[],n=rinci?ruas:3,g=new BufferGeometry()
  for(let i=0;i<=n;i++){
    const t=i/n,w=l*sin(PI*t**.78)**.85+.004*(1-t),y=naik*sin(t*PI*.82)
    a.push(p*t,y+w*lipat,-w,p*t,y,0,p*t,y+w*lipat,w)
    if(i)for(const k of [0,1]){const q=i*3+k;idx.push(q-3,q-2,q,q-2,q+1,q)}
  }
  g.setAttribute('position',new Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals()
  return uvKotak(g)
}

export function kristal(r,t,{sisi=6,biji=1}={}){
  const rng=pengacak(biji*31+5),p=[],h=[]
  for(let i=0;i<sisi;i++){const a=TAU*i/sisi;h.push([r*cos(a)*rng.antara(.86,1.08),r*sin(a)*rng.antara(.86,1.08),t*rng.antara(.62,.8)])}
  const u=[r*rng.antara(-.25,.25),t,r*rng.antara(-.25,.25)]
  for(let i=0;i<sisi;i++){
    const a=h[i],b=h[(i+1)%sisi]
    p.push(a[0]*.86,0,a[1]*.86, a[0],a[2],a[1], b[0]*.86,0,b[1]*.86,  b[0]*.86,0,b[1]*.86, a[0],a[2],a[1], b[0],b[2],b[1],  a[0],a[2],a[1], ...u, b[0],b[2],b[1])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.computeVertexNormals()
  return uvKotak(g,'y')
}

/** Dekorasi kristal untuk peta dan dunia 3D. Pertahankan ukuran dan nama varian di tata letak lama. */
export function gugusKristal(R,{s=1,jenis='bundar',biji=1,warna,...letak}={}){
  const t=jenis==='kurma'?2.1:jenis==='cemara'?1.72:1.14
  R.di({...letak,s},r=>{
    r.pasang('mainan',kristal(.36,t,{biji}),{warna:warna||'#58a89d'})
    r.pasang('mainan',kristal(.21,t*.62,{biji:biji+1}),{x:-.3,z:.12,rz:.24,warna:'#8fcdbd'})
    r.pasang('mainan',kristal(.22,t*.45,{biji:biji+2}),{x:.32,z:.15,rz:-.27,warna:'#82afc6'})
  })
}

/** Penanda abstrak. Di tepi kolam tingginya berubah sesuai pertumbuhan yang diamati. */
export function rumpun({tinggi=.42,sebar=.12,biji=1}={}){
  return kristal(sebar*.82,tinggi*.55,{sisi:5,biji})
}

/**
 * Pulau terapung atau daratan. `tinggi(x,z)` memberi permukaan di atas titik itu. `landai` 0 membuat tepi
 * bertebing batu, 1 membuat pantai yang turun sampai ke bawah air. Bagian bawahnya meruncing.
 * Mengembalikan {atas,tebing,tinggi(x,z),batas(sudut)}.
 */
export function pulau(R,{biji=1,tinggi=()=>0,tepi=.18,dalam=R*.9,cincinan=26,sisi=72,bentuk=()=>1,landai=0,gelombang=.2}={}){
  if(!rinci){cincinan=5;sisi=12}
  const o=biji*13.7,batas=a=>R*bentuk(a)*(1+tepi*(gunung(cos(a)*1.6+o,sin(a)*1.6,o,3)-.5)*2)
  const muka=(x,z)=>{
    const a=Math.atan2(z,x),f=hypot(x,z)/batas(a)
    return tinggi(x,z)*(1-lembut(campur(.88,.62,landai),1,f)*campur(.24,1.35,landai))+(gunung(x*.7+o,z*.7,o,3)-.5)*gelombang
  }
  const G=(titik,balik)=>{
    const p=[],baris=titik.length,g=new BufferGeometry(),idx=[]
    for(const b of titik)for(const v of b)p.push(...v)
    for(let i=0;i<baris-1;i++)for(let j=0;j<sisi;j++){
      const a=i*sisi+j,b=i*sisi+(j+1)%sisi,c=a+sisi,d=b+sisi
      balik?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)
    }
    g.setAttribute('position',new Float32BufferAttribute(p,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return uvKotak(g)
  }
  const atas=[],bawah=[]
  for(let i=0;i<=cincinan;i++)atas.push(Array.from({length:sisi},(_,j)=>{
    const a=TAU*j/sisi,r=batas(a)*(i/cincinan)**.85,x=r*cos(a),z=r*sin(a)
    return [x,muka(x,z),z]
  }))
  const n=rinci?14:4
  for(let i=0;i<=n;i++)bawah.push(Array.from({length:sisi},(_,j)=>{
    const a=TAU*j/sisi,f=i/n,b=batas(a),x0=b*cos(a),z0=b*sin(a)
    const q=gunung(cos(a)*2.4+o,f*3.2,sin(a)*2.4,4),r=b*(1+.05*sin(f*PI)-f**1.7*.93)*(1+(q-.5)*.5*sin(min(1,f*1.6)*PI*.5))
    return i?[r*cos(a),muka(x0,z0)-dalam*f*(.75+.5*q),r*sin(a)]:[x0,muka(x0,z0),z0]
  }))
  return {atas:G(atas,true),tebing:G(bawah,true),tinggi:muka,batas}
}

/** Gabungkan banyak bagian menjadi sedikit mesh, satu untuk tiap bahan. Warna tiap bagian disimpan di titiknya. */
export function perakit(M,{ao=true,uvAcak=true}={}){
  const kelompok=new Map(),tumpuk=[new Matrix4()],m=new Matrix4(),q=new Quaternion(),e=new Euler(),rng=pengacak(91)
  const matriks=({x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,sx=s,sy=s,sz=s,urut='YXZ'}={})=>
    new Matrix4().compose(new Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz,urut)).clone(),new Vector3(sx,sy,sz))
  // Tekstur kayu memakai satuan dunia, jadi serat selebar papan tampak belang di tiang kecil. Benda tipis mendapat serat lebih rapat.
  const rapat=(nama,g)=>{
    if(!M.seratRapat||!nama.startsWith('kayu'))return 1
    g.computeBoundingBox()
    const d=g.boundingBox.getSize(new Vector3()).toArray().sort((a,b)=>b-a)[1]
    return jepit(.42/d,1,6)
  }
  const R={
    /** pasang('kayu', geometri, {x,y,z,rx,ry,rz,s,warna, bahan:{…pilihan bahan}}) */
    pasang(nama,g,letak={}){
      const {warna,bahan={}}=letak,kunci=nama+JSON.stringify(bahan)
      if(!kelompok.has(kunci))kelompok.set(kunci,{nama,bahan,bagian:[]})
      m.multiplyMatrices(tumpuk.at(-1),matriks(letak))
      const h=g.clone().applyMatrix4(m)
      kelompok.get(kunci).bagian.push({g:h,warna:M.warna(warna||M.warnaBaku(nama)),u:uvAcak?rng()*7:0,v:uvAcak?rng()*7:0,rapat:rapat(nama,g),balik:m.determinant()<0})
      return R
    },
    /** Kerjakan `isi` dalam koordinat setempat, misalnya satu rumah yang diputar. */
    di(letak,isi){
      tumpuk.push(new Matrix4().multiplyMatrices(tumpuk.at(-1),matriks(letak)))
      isi(R)
      tumpuk.pop()
      return R
    },
    titik:(x,y,z)=>new Vector3(x,y,z).applyMatrix4(tumpuk.at(-1)),
    jadi(ke,{bayang=true,terima=true,nama='rakitan',diam=true}={}){
      const hasil=[]
      for(const k of kelompok.values()){
        let n=0
        for(const b of k.bagian)n+=b.g.attributes.position.count
        const p=new Float32Array(n*3),N=new Float32Array(n*3),uv=new Float32Array(n*2),w=new Float32Array(n*3)
        let i=0
        for(const {g,warna,u,v,rapat,balik} of k.bagian){
          const a=g.attributes,c=a.position.count
          p.set(a.position.array,i*3);N.set(a.normal.array,i*3)
          for(let j=0;j<c;j++){
            uv[(i+j)*2]=a.uv.getX(j)*rapat**.6+u;uv[(i+j)*2+1]=a.uv.getY(j)*rapat+v
            w[(i+j)*3]=warna.r;w[(i+j)*3+1]=warna.g;w[(i+j)*3+2]=warna.b
          }
          if(balik)for(let j=0;j<c;j+=3)for(const [d,s] of [[p,3],[N,3],[uv,2]])for(let t=0;t<s;t++){
            const A=(i+j+1)*s+t,B=(i+j+2)*s+t,x=d[A];d[A]=d[B];d[B]=x
          }
          i+=c
          g.dispose()
        }
        const g=new BufferGeometry()
        g.setAttribute('position',new Float32BufferAttribute(p,3))
        g.setAttribute('normal',new Float32BufferAttribute(N,3))
        g.setAttribute('uv',new Float32BufferAttribute(uv,2))
        g.setAttribute('color',new Float32BufferAttribute(w,3))
        if(ao)g.setAttribute('ao',new Float32BufferAttribute(new Float32Array(n).fill(1),1))
        const mesh=new Mesh(g,M.bahan(k.nama,{...k.bahan,warna:'#ffffff',vertex:true,...(ao?{ao:true}:{})}))
        mesh.castShadow=bayang&&!k.bahan.tanpaBayang
        mesh.receiveShadow=terima
        mesh.name=nama+':'+k.nama
        if(diam){mesh.matrixAutoUpdate=false;mesh.updateMatrix()}
        ke?.add(mesh)
        hasil.push(mesh)
      }
      kelompok.clear()
      return hasil
    }
  }
  return R
}
export {Color,Vector3,Vector2,Shape,Path}
