// Perabot mini untuk peta. Dilihat dari jauh, jadi bentuknya gemuk dan sedikit seginya: satu balok di sini
// 44 segitiga dan jauh lebih cepat dibuat daripada balok episode. Semua berdiri di atas y=0 setempat.
import {BufferGeometry,CatmullRomCurve3,Float32BufferAttribute,Vector3} from '../mesin/tiga.mjs'
import {TAU,tabung,bubut,bola,cincin,pahat,bintang,lengkungan,kubah,tali,gerigi,batu,kristal,pulau,lingkaran,lengkungProfil} from '../mesin/bentuk.mjs'

const {PI,sin,cos,hypot,atan2,min,max,round,abs}=Math

// Susunan titik balok dihitung sekali. Tiap titik: [tanda x, tanda y, tanda z, sumbu mukanya], tiap segitiga punya sumbu UV.
const susunan=(()=>{
  const s=[],tri=(a,b,c,k)=>{
    // Arah putarnya diperiksa pada balok satuan supaya semua muka menghadap ke luar.
    const p=v=>[0,1,2].map(i=>i===v[3]?v[i]:v[i]*.7),[A,B,C]=[p(a),p(b),p(c)],u=[0,1,2].map(i=>B[i]-A[i]),w=[0,1,2].map(i=>C[i]-A[i])
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],luar=n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2])>0
    s.push([a,luar?b:c,luar?c:b,k])
  }
  const T=[-1,1],v=(k,t)=>{const r=[...t,k];return r}
  for(let k=0;k<3;k++)for(const q of T){
    const [a,b]=[(k+1)%3,(k+2)%3],f=(x,y)=>{const t=[0,0,0];t[k]=q;t[a]=x;t[b]=y;return v(k,t)}
    tri(f(-1,-1),f(1,-1),f(1,1),k);tri(f(-1,-1),f(1,1),f(-1,1),k)
  }
  for(let k=0;k<3;k++){const a=(k+1)%3,b=(k+2)%3;for(const q of T)for(const w of T){
    const f=(m,y)=>{const t=[0,0,0];t[k]=q;t[a]=w;t[b]=y;return v(m,t)}
    tri(f(k,-1),f(k,1),f(a,1),k);tri(f(k,-1),f(a,1),f(a,-1),k)
  }}
  for(const x of T)for(const y of T)for(const z of T)tri(v(0,[x,y,z]),v(1,[x,y,z]),v(2,[x,y,z]),1)
  return s
})()

/** Balok bersudut lembut: lebar, tinggi, dalam. `serat` arah serat kayunya. */
export function balok(l,t,d,{r=min(l,t,d)*.13,serat='x'}={}){
  const h=[l/2,t/2,d/2],n=susunan.length*3,p=new Float32Array(n*3),N=new Float32Array(n*3),uv=new Float32Array(n*2),S={x:0,y:1,z:2}[serat]
  let i=0
  for(const s of susunan){
    const k=s[3],sisa=k===0?[1,2]:k===1?[0,2]:[0,1],U=sisa.includes(S)?S:sisa[0],V=sisa[0]===U?sisa[1]:sisa[0]
    for(let j=0;j<3;j++,i++){
      const v=s[j]
      for(let m=0;m<3;m++)p[i*3+m]=v[m]*(m===v[3]?h[m]:h[m]-r)+(m===1?h[1]:0)
      N[i*3+v[3]]=v[v[3]]
      uv[i*2]=p[i*3+U];uv[i*2+1]=p[i*3+V]
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('normal',new Float32BufferAttribute(N,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return g
}

/** Segi banyak tegak bertebal dengan puncak meruncing, misalnya dinding segitiga di bawah atap. */
const segitiga=(l,t,d)=>pahat([[-l/2,0],[l/2,0],[0,t]],d,{r:0})

/** Jendela atau pintu kecil. Kacanya masuk ke lampu tempat itu, jadi menyala saat episodenya tamat. */
export function jendela(R,{l=.34,t=.5,warna='#ffdf9e',bingkai='#f3ead8',...letak}={}){
  R.di(letak,r=>{
    r.pasang('marmer',balok(l+.16,t+.16,.09),{y:-.08,warna:bingkai})
    r.pasang('lampu',balok(l,t,.06),{z:.035,warna})
    r.pasang('marmer',balok(.05,t,.05,{r:.01}),{z:.06,warna:bingkai})
  })
}
export function pintu(R,{l=.5,t=.8,warna='#2f7f86',bingkai='#f3ead8',...letak}={}){
  R.di(letak,r=>{
    r.pasang('marmer',lengkungan(l,t,.14,{bingkai:.1,r:0}),{warna:bingkai})
    r.pasang('cat',balok(l,t*.98,.08),{warna})
  })
}

/** Atap dua sisi. Lerengnya dua papan tebal supaya siluetnya terbaca dari jauh. */
export function atapPelana(R,{l=2,d=1.6,h=l*.42,warna='#d9683f',dinding='cat',warnaDinding,lebih=.22,...letak}={}){
  const m=hypot(l/2+lebih,h*(1+lebih/(l/2))),a=atan2(h,l/2)
  R.di(letak,r=>{
    r.pasang(dinding,segitiga(l-.04,h-.02,d-.08),{warna:warnaDinding})
    for(const s of [-1,1])r.pasang('genteng',balok(m,.13,d+lebih*2,{serat:'z'}),{x:s*(l/4+lebih/2),y:h/2-.02-lebih*h/l,rz:-s*a,warna})
    r.pasang('kayuGelap',balok(.17,.15,d+lebih*2+.06,{serat:'z'}),{y:h+.01})
  })
}

/** Limas berdenah persegi yang sisinya sejajar sumbu, jadi boleh dipipihkan dengan `sz` tanpa menjadi miring. */
export const limas=profil=>bubut(profil,{sisi:4}).rotateY(PI/4)

/** Rumah balok kecil. atap: 'pelana', 'kubah', 'datar', 'limas'. */
export function rumahMini(R,{l=1.7,t=1.15,d=1.4,dinding='cat',warna='#e8b04a',atap='pelana',warnaAtap='#d9683f',pintuDi=0,jendelaDi=[],cerobong=false,warnaPintu,alas=true,...letak}={}){
  R.di(letak,r=>{
    if(alas)r.pasang('batu',balok(l+.3,.2,d+.3),{y:-.06,warna:'#a39d97'})
    r.pasang(dinding,balok(l,t,d,{r:.05}),{y:.06,warna})
    if(pintuDi!==null)pintu(r,{x:pintuDi*l,y:.1,z:d/2+.02,l:min(.5,l*.3),t:min(.82,t*.72),warna:warnaPintu})
    for(const x of jendelaDi)jendela(r,{x:x*l,y:t*.42,z:d/2+.02,l:min(.36,l*.2),t:min(.44,t*.38)})
    jendela(r,{x:l/2+.02,y:t*.42,ry:PI/2,l:min(.4,d*.26),t:min(.44,t*.38)})
    if(atap==='pelana')atapPelana(r,{l,d,y:t+.05,warna:warnaAtap,dinding,warnaDinding:warna})
    else if(atap==='kubah'){
      const j=min(l,d)*.46
      r.pasang('marmer',balok(l+.18,.16,d+.18),{y:t})
      r.pasang('marmer',tabung(j*1.05,j*1.02,.2,{sisi:18,r:0}),{y:t+.14})
      r.pasang('genteng',kubah(j,j*1.12,{gembung:.5,sisi:18}),{y:t+.32,warna:warnaAtap})
      r.pasang('kuningan',bintang(.17,.06,{r:0}),{y:t+.32+j*1.36})
    }else if(atap==='datar')r.pasang('marmer',balok(l+.24,.2,d+.24),{y:t,warna:warnaAtap})
    else if(atap==='limas')r.pasang('genteng',limas([[l*.78,0],[l*.7,.06],[.08,l*.62],[0,l*.66]]),{y:t+.03,warna:warnaAtap,sz:d/l})
    if(cerobong)r.pasang('bata',balok(.3,.8,.3),{x:l*.26,y:t+.18,z:-d*.18})
  })
}

/** Tiang dengan lentera besar. Kacanya ikut lampu tempat itu. */
export function tiangMini(R,{t=1.5,s=1,warna='#7a5238',...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang('kayuGelap',tabung(.09,.07,t,{sisi:7,r:0}),{warna})
    lenteraMini(r,{y:t})
  })
}
export function lenteraMini(R,{s=1,...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang('kuningan',tabung(.2,.2,.07,{sisi:8,r:0}))
    r.pasang('lampu',bubut([[.12,0],[.17,.1],[.17,.28],[.13,.38]],{sisi:8}),{y:.06})
    r.pasang('kuningan',bubut([[.24,0],[.2,.07],[.08,.2],[0,.26]],{sisi:8}),{y:.42})
  })
}
/** Untaian lentera kecil di antara dua titik. */
export function untaian(R,a,b,{jumlah=4,kendur=.35,s=.55}={}){
  R.pasang('kain',tali([a,b],{r:.025,sisi:4,ruas:8,kendur}),{warna:'#6b5140'})
  for(let i=1;i<=jumlah;i++){
    const f=i/(jumlah+1),k=kendur*(1-(2*f-1)**2)
    R.pasang('lampu',bola(.16*s,{sisi:7}),{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f-k-.2*s,z:a[2]+(b[2]-a[2])*f})
  }
}

export function tenda(R,{r:j=.8,t=1.2,warna='#e8604a',warna2='#fff1d8',sisi=8,...letak}={}){
  R.di(letak,r=>{
    // Dua kerucut berseling warna supaya belangnya terbaca tanpa tekstur khusus.
    for(let i=0;i<sisi;i++)r.pasang('kain',bubut([[.03,t],[j*.34,t*.62],[j*.72,t*.26],[j,0]],{sisi:1,mulai:TAU*i/sisi,busur:TAU/sisi*1.01}),{warna:i%2?warna2:warna})
    r.pasang('kain',bubut([[j*.05,t*.94],[j*.5,t*.46],[j*.98,.02]],{sisi:3,mulai:-.28,busur:.56}),{y:.012,s:1.012,warna:'#5b3a34'})
    r.pasang('kuningan',bola(.09,{sisi:8}),{y:t-.03})
  })
}

export function kratMini(R,{s=.6,warna='#c98f55',lambang,...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang('kayu',balok(1,.9,.9),{warna})
    for(const y of [0,.74])r.pasang('kayuGelap',balok(1.06,.16,.96),{y})
    if(lambang)r.pasang('kuningan',bintang(.24,.06,{r:0}),{y:.45,z:.46,warna:lambang})
  })
}
/** Balok mainan berbintang, sama dengan yang dihitung anak di episode pertama. */
export function balokMainan(R,{s=.5,warna='#5aa86a',...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang('mainan',balok(1,1,1,{r:.12}),{warna})
    r.pasang('kertas',bintang(.3,.05,{r:0}),{y:.5,z:.5,warna:'#ffe9bd'})
    r.pasang('kertas',bintang(.3,.05,{r:0}).rotateX(-PI/2),{y:1,warna:'#ffe9bd'})
  })
}

export function pohonMini(R,{s=1,jenis='bundar',warna,biji=1,...letak}={}){
  R.di({...letak,s},r=>{
    if(jenis==='cemara'){
      r.pasang('kayuTua',tabung(.1,.07,.5,{sisi:6,r:0}))
      for(const [y,j,h] of [[.32,.62,.8],[.82,.48,.7],[1.26,.33,.62]])r.pasang('daun',bubut([[j*.5,-.04],[j,0],[j*.52,h*.42],[0,h]],{sisi:8}),{y,ry:y*3,warna:warna||(y<.5?'#3d7a4a':y<1?'#4b8c52':'#63a35f')})
    }else if(jenis==='kurma'){
      const m=.28+.12*(biji%3)
      r.pasang('kayuTua',tali([[0,0,0],[m*.2,.75,0],[m*.62,1.5,0],[m,2.15,0]],{r:.1,sisi:6,ruas:8}))
      const helai=lengkung(pahat([[0,-.06],[.45,-.17],[.95,-.1],[1.18,0],[.95,.1],[.45,.17],[0,.06]],.03,{r:0,rebah:true}))
      for(let i=0;i<8;i++)r.pasang('daun',helai,{x:m,y:2.12,ry:TAU*(i+.3*(i%2))/8,warna:i%2?'#6d9a3c':'#86b04a'})
      for(let i=0;i<3;i++)r.pasang('mainan',bola(.09,{sisi:6}),{x:m+.12*cos(i*2.1),y:1.96,z:.12*sin(i*2.1),warna:'#a5552d'})
    }else{
      r.pasang('kayuTua',tabung(.1,.07,.7,{sisi:6,r:0}))
      for(const [x,y,z,b] of [[0,.62,0,.5],[.32,.55,.1,.34],[-.26,.58,.2,.36],[-.06,.55,-.3,.34]])r.pasang('rumput',batu(b,{biji:biji*7+round(x*10),rincian:1,pipih:.95,kasar:.25}),{x,y,z,warna:warna||(x>0?'#86ad4c':'#6f9a45'),bahan:{lapuk:[0,0,0,0],skala:.7}})
    }
  })
}
// Daun palem melengkung turun ke ujungnya.
function lengkung(g){
  const a=g.attributes.position
  for(let i=0;i<a.count;i++){const x=a.getX(i);a.setY(i,a.getY(i)+.34*x-.62*x*x-abs(a.getZ(i))*.35)}
  g.computeVertexNormals()
  return g
}

/** Dermaga papan dari titik ke titik. Papannya lebar supaya tetap terhitung dari jauh. */
export function dermagaMini(R,{dari,ke,y=.5,lebar=1,dasar=-.7,warna,tiang=true,bahan='kayuTua'}={}){
  const [x0,z0]=dari,[x1,z1]=ke,p=hypot(x1-x0,z1-z0),n=max(2,round(p/.34))
  R.di({x:x0,z:z0,ry:-atan2(z1-z0,x1-x0)},r=>{
    for(let i=0;i<n;i++)r.pasang(bahan,balok(p/n-.05,.1,lebar*(1+.04*((i*7)%3-1)),{serat:'z'}),{x:(i+.5)*p/n,y:y-.1+.012*((i*5)%3),warna})
    for(const s of [-1,1])r.pasang(bahan,balok(p,.14,.12),{x:p/2,y:y-.22,z:s*lebar*.34,warna})
    if(tiang)for(let i=0;i<=round(p/1.3);i++)for(const s of [-1,1])r.pasang(bahan,tabung(.1,.09,y-dasar+.24,{sisi:7,r:0}),{x:.1+i*(p-.2)/max(1,round(p/1.3)),y:dasar,z:s*lebar*.5,warna})
  })
}

/** Rel melengkung lewat titik-titik [x,z] dengan bantalan. */
export function relMini(R,titik,{y=.12,lebar=.5,tutup=false}={}){
  const n=titik.length,ruas=tutup?n:n-1
  for(let i=0;i<ruas;i++){
    const a=titik[i],b=titik[(i+1)%n],p=hypot(b[0]-a[0],b[1]-a[1]),k=max(1,round(p/.36))
    R.di({x:a[0],z:a[1],y,ry:-atan2(b[1]-a[1],b[0]-a[0])},r=>{
      for(let j=0;j<k;j++)r.pasang('kayuTua',balok(.16,.08,lebar+.34,{serat:'z'}),{x:(j+.5)*p/k})
      for(const s of [-1,1])r.pasang('besi',balok(p+.06,.09,.08,{r:.015}),{x:p/2,y:.07,z:s*lebar/2})
    })
  }
}

/** Gerbong kecil. jenis: 'loko', 'bak', 'penumpang'. Panjang sekitar 1.5, menghadap +x. */
export function gerbong(R,{jenis='penumpang',warna='#c9473a',warna2='#f3e2bd',isi,...letak}={}){
  R.di(letak,r=>{
    for(const x of [-.45,.45])for(const z of [-.31,.31])r.pasang('besi',tabung(.17,.17,.1,{sisi:12,r:0}).rotateX(PI/2),{x,y:.17,z:z-.05})
    r.pasang('kayuGelap',balok(1.45,.14,.66),{y:.2})
    if(jenis==='loko'){
      r.pasang('cat',tabung(.29,.29,.86,{sisi:14}).rotateZ(-PI/2),{x:-.2,y:.63,warna})
      r.pasang('kuningan',tabung(.31,.31,.09,{sisi:14,r:0}).rotateZ(-PI/2),{x:.62,y:.63})
      r.pasang('lampu',bola(.12,{sisi:9}),{x:.74,y:.52})
      r.pasang('besi',bubut([[.09,0],[.09,.26],[.17,.4],[.14,.42],[0,.42]],{sisi:10}),{x:.4,y:.86})
      r.pasang('kuningan',kubah(.14,.17,{sisi:10}),{x:.08,y:.88})
      r.pasang('cat',balok(.56,.86,.68),{x:-.42,y:.32,warna})
      jendela(r,{x:-.42,y:.72,z:.35,l:.26,t:.24})
      r.pasang('genteng',balok(.74,.12,.86),{x:-.42,y:1.17,warna:'#33566b'})
    }else if(jenis==='bak'){
      r.pasang('cat',balok(1.36,.42,.72),{y:.32,warna})
      r.pasang('kayu',balok(1.42,.09,.78),{y:.68,warna:warna2})
      isi?.(r)
    }else{
      r.pasang('cat',balok(1.36,.68,.7),{y:.32,warna})
      r.pasang('cat',balok(1.4,.14,.74),{y:.5,warna:warna2})
      for(const x of [-.42,0,.42])jendela(r,{x,y:.68,z:.35,l:.24,t:.22})
      r.pasang('genteng',balok(1.52,.13,.84),{y:1,warna:'#33566b'})
    }
  })
}

/** Menara mercusuar kecil. Mengembalikan titik lampunya. */
export function menara(R,{t=4,r:j=.62,warna='#f2eadb',warna2='#d4553f',belang=3,atap='#2f8790',...letak}={}){
  let titik
  R.di(letak,r=>{
    r.pasang('batu',tabung(j*1.55,j*1.35,.34,{sisi:14}),{warna:'#a8a29a'})
    const n=belang*2-1
    for(let i=0;i<n;i++){const a=.3+(t-.3)*i/n,b=.3+(t-.3)*(i+1)/n,q=y=>j*(1-.32*(y/t));r.pasang('cat',bubut([[q(a),0],[q(b),b-a]],{sisi:20}),{y:a,warna:i%2?warna2:warna})}
    pintu(r,{y:.32,z:j*.96,l:.42,t:.74})
    jendela(r,{y:t*.56,z:j*.82,l:.2,t:.34})
    r.pasang('marmer',bubut([[j*.62,0],[j*1.1,.18],[j*1.1,.3],[0,.3]],{sisi:18}),{y:t-.06})
    r.pasang('kuningan',cincin(j*1.02,.035,{sisi:18,ruas:4}),{y:t+.52})
    for(let i=0;i<8;i++){const a=TAU*i/8;r.pasang('kuningan',tabung(.03,.03,.3,{sisi:4,r:0}),{x:j*1.02*cos(a),z:j*1.02*sin(a),y:t+.23})}
    r.pasang('lampu',tabung(j*.5,j*.5,.72,{sisi:12}),{y:t+.24})
    for(let i=0;i<6;i++){const a=TAU*(i+.5)/6;r.pasang('kayuGelap',balok(.07,.74,.07),{x:j*.56*cos(a),z:j*.56*sin(a),y:t+.24,ry:-a})}
    r.pasang('genteng',kubah(j*.76,j*1.05,{gembung:.4,sisi:16}),{y:t+.94,warna:atap})
    r.pasang('kuningan',bintang(.17,.06,{r:0}),{y:t+.94+j*1.3})
    titik=r.titik(0,t+.6,0)
  })
  return titik
}

/** Pulau kecil. Mengembalikan tinggi permukaannya di titik setempat. */
export function pulauMini(R,{r:j=2,t=.5,biji=1,atas='rumput',warna,tebing='batuKarang',warnaTebing,dalam=2.4,tinggi,landai=0,bentuk,tepi=.16,gelombang=.12,cincinan=11,sisi=40,lapuk,skala,...letak}={}){
  const P=pulau(j,{biji,tinggi:tinggi||(()=>t),dalam,landai,tepi,gelombang,cincinan,sisi,...(bentuk?{bentuk}:{})})
  R.di(letak,r=>{r.pasang(atas,P.atas,{warna,...(lapuk||skala?{bahan:{...(lapuk&&{lapuk}),...(skala&&{skala})}}:{})});r.pasang(tebing,P.tebing,{warna:warnaTebing})})
  return (x,z)=>P.tinggi(x,z)
}

export function batuanMini(R,{jumlah=4,sebar=1,besar=.4,biji=1,bahan='batu',warna,...letak}={}){
  R.di(letak,r=>{for(let i=0;i<jumlah;i++){
    const a=i*2.4+biji,j=sebar*Math.sqrt((i+.5)/jumlah),b=besar*(.55+.45*((i*7+biji*3)%5)/4)
    r.pasang(bahan,batu(b,{biji:biji*10+i,rincian:1}),{x:j*cos(a),z:j*sin(a),y:-b*.3,ry:i*1.7,warna})
  }})
}

export function pipaMini(R,titik,{r:j=.11,logam='tembaga',warna}={}){
  R.pasang(logam,tali(titik,{r:j,sisi:8,ruas:titik.length*5}),{warna})
  for(const [i,p] of titik.entries())if(i%2===0)R.pasang('kuningan',bola(j*1.35,{sisi:8}),{x:p[0],y:p[1]-j*1.35,z:p[2]})
}

/** Pita kain lewat titik-titik. `rebah` membuatnya terhampar di tanah, selain itu lebarnya tegak seperti spanduk. */
export function pitaMini(R,titik,{lebar=.3,ruas=titik.length*6,warna='#2f74bd',rebah=false,ombak=0,bahan='kain',tutup=false}={}){
  const k=new CatmullRomCurve3(titik.map(p=>new Vector3(...p)),tutup,'centripetal'),p=[],uv=[],idx=[],s=new Vector3(),atas=new Vector3(0,1,0),n=k.getLength()
  for(let i=0;i<=ruas;i++){
    const f=i/ruas,c=k.getPointAt(f)
    if(rebah)s.crossVectors(k.getTangentAt(f),atas).normalize();else s.set(0,1,0)
    s.multiplyScalar(lebar/2)
    c.y+=ombak*sin(f*n*2.2)
    p.push(c.x-s.x,c.y-s.y,c.z-s.z,c.x+s.x,c.y+s.y,c.z+s.z);uv.push(f*n,0,f*n,lebar)
    if(i<ruas){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx)
  g.computeVertexNormals()
  R.pasang(bahan,g.toNonIndexed(),{warna})
}

/** Muka jam. Lempengnya ikut lampu tempat itu. Berdiri di bidang z=0, pusatnya di y=0. */
export function jamMini(R,{r:j=.4,bingkai='kuningan',pukul=[10,2],...letak}={}){
  R.di(letak,r=>{
    r.pasang(bingkai,tabung(j*1.14,j*1.14,.1,{sisi:22,r:0}).rotateX(PI/2),{z:-.04})
    r.pasang('lampu',tabung(j*.95,j*.95,.05,{sisi:22,r:0}).rotateX(PI/2),{z:.05,warna:'#fff0cf'})
    for(let i=0;i<4;i++)r.pasang('kayuGelap',balok(j*.09,j*.2,.05,{r:.005}),{x:-j*.74*sin(TAU*i/4),y:j*.74*cos(TAU*i/4)-j*.1,z:.11})
    for(const [i,a] of pukul.entries())r.di({z:.12,rz:-TAU*a/12},q=>q.pasang('kayuGelap',balok(j*.11,j*(i?.76:.52),.04,{r:.005}),{y:-j*.08}))
  })
}
/** Panel surya atau papan petak: bidang biru dengan garis tipis. */
export function panelMini(R,{l=1.2,t=.8,kolom=3,baris=2,warna='#2c62b4',bingkai='besi',...letak}={}){
  R.di(letak,r=>{
    r.pasang(bingkai,balok(l+.12,t+.12,.08),{y:-.06})
    for(let i=0;i<kolom;i++)for(let j=0;j<baris;j++)r.pasang('biru',balok(l/kolom-.05,t/baris-.05,.06,{r:.01}),{x:(i+.5)*l/kolom-l/2,y:j*t/baris+.025,z:.04,warna})
  })
}
export function pilarMini(R,{t=1.6,r:j=.16,warna='#f2efe6',bahan='marmer',...letak}={}){
  R.di(letak,r=>{
    r.pasang(bahan,balok(j*2.7,.13,j*2.7,{r:.03}),{warna})
    r.pasang(bahan,bubut([[j*1.15,0],[j,.1],[j*.84,t-.3],[j*1.2,t-.16],[j*1.2,t-.12],[0,t-.12]],{sisi:12}),{y:.1,warna})
    r.pasang(bahan,balok(j*2.8,.12,j*2.8,{r:.03}),{y:t-.1,warna})
  })
}
/** Rumpun kristal runcing. Bahannya sedikit berpijar dari dalam supaya tidak tampak seperti batu. */
export function kristalMini(R,{jumlah=5,sebar=.7,besar=1,biji=1,warna=['#4f86f0','#7fc4ff','#8a6ff0'],terang=.42,...letak}={}){
  R.di(letak,r=>{for(let i=0;i<jumlah;i++){
    const a=i*2.4+biji*1.7,j=i?sebar*Math.sqrt((i+.3)/jumlah):0,s=besar*(i?.45+.4*((i*5+biji*3)%4)/3:1),c=warna[(i+biji)%warna.length]
    r.pasang('polos',kristal(.27*s,1.3*s,{biji:biji*9+i}),{x:j*cos(a),z:j*sin(a),y:-.06,rz:-j*.55*cos(a),rx:j*.55*sin(a),ry:i,warna:c,bahan:{kasar:.16,pancar:'#3f7fff',terang}})
  }})
}

export const roda=(R,{r:j=.6,gigi=10,tebal=.16,bahan='kuningan',warna,...letak}={})=>R.pasang(bahan,gerigi(gigi,j,tebal,{jari:4,r:0}),{...letak,warna})
export {TAU,tabung,bubut,bola,cincin,pahat,bintang,lengkungan,kubah,tali,gerigi,batu,kristal,lingkaran,lengkungProfil}
