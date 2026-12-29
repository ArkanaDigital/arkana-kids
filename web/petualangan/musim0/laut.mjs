// Perlengkapan laut musim 0: sinar, kapal kargo, puncak mercusuar, pita, sayap Lipat, dan cara menumpanginya.
import {CatmullRomCurve3,Group,Mesh,PlaneGeometry,Vector3} from '../mesin/tiga.mjs'
import {perakit,tabung,bola,cincin,pahat,bubut,lengkungProfil} from '../mesin/bentuk.mjs'
import {rad,balok,buatJalur} from './perabot.mjs'

const {PI,sin,cos,abs,max,min,round}=Math

/** Sinar lurus dari A ke B. Panjangnya boleh berubah tiap bingkai. */
export function buatBerkas(M,{warna='#ffd27a',lebar=.34,kuat=.4,inti=.03,induk=M.adegan}={}){
  const g=new Group(),bidang=new PlaneGeometry(1,1).translate(0,.5,0),uv=bidang.attributes.uv,m=M.pendar({warna,kuat,pola:'sinar'}),arah=new Vector3(),Y=new Vector3(0,1,0)
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*.3)
  for(const r of [0,PI/2]){const q=new Mesh(bidang,m);q.rotation.y=r;q.scale.x=lebar;g.add(q)}
  const c=new Mesh(tabung(1,1,1,{sisi:8,r:0}),M.bahan('lampu',{warna,pancar:warna,terang:2.2}));c.scale.set(inti,1,inti);g.add(c)
  g.visible=false;induk.add(g)
  return {g,kuat(n){m.uniforms.uKuat.value=n},atur(a,b){
    arah.subVectors(b,a);const p=arah.length();g.visible=p>.03
    if(!g.visible)return
    g.position.copy(a);g.quaternion.setFromUnitVectors(Y,arah.divideScalar(p));g.scale.set(1,p,1)
  }}
}

export function kapalKargo(R,letak){
  R.di(letak,r=>{
    r.pasang('cat',pahat([[-5.6,2.6],[-4.8,0],[4.6,0],[6.4,3.2],[4.9,2.7]],3.4,{r:.12}),{warna:'#7c3f3a'});r.pasang('cat',balok(9.6,.18,3.5),{y:2.5,x:-.3,warna:'#d8c9ac'})
    r.pasang('cat',balok(2.4,1.7,2.4),{x:-3.6,y:2.6,warna:'#e6d8bd'});r.pasang('cat',balok(2.8,.2,2.8),{x:-3.6,y:4.3,warna:'#3b7f86'});r.pasang('cat',tabung(.5,.42,1.7,{sisi:14}),{x:-4.3,y:4.4,warna:'#c9593c'})
    for(let i=0;i<3;i++)r.pasang('mainan',balok(1.3,1.0,1.9),{x:-1.0+i*1.5,y:2.65,warna:['#3f8f95','#d99a3a','#b9523c'][i]})
    for(const x of [-.4,3.4])r.pasang('besi',tabung(.1,.07,4.2,{sisi:7,r:0}),{x,y:2.6})
  })
}

/** Lantai bundar di puncak menara, dengan pagar kuningan dan badan menara sampai ke laut. */
export function lantaiMenara(R,{x,y,z,r=3.4,warna='#e9dfcf',celah=()=>false}={}){
  R.di({x,z},q=>{
    q.pasang('bata',bubut([[r*.72,-2],[r*.64,.4],[r*.58,y-1.5],[r*.86,y-.55],[r*.97,y-.26]],{sisi:30}),{warna})
    q.pasang('batu',tabung(r,r,.26,{sisi:40}),{y:y-.26,warna:'#b3a89f',bahan:{lapuk:[.12,.2,1,.6]}});q.pasang('kuningan',cincin(r-.02,.05,{sisi:44,ruas:6}),{y:y-.1})
    for(let i=0;i<24;i++){const a=i/12*PI;if(!celah(a))q.pasang('kuningan',tabung(.04,.032,.66,{sisi:6,r:0}),{x:(r-.14)*cos(a),z:(r-.14)*sin(a),y})}
    q.pasang('kuningan',cincin(r-.14,.04,{sisi:44,ruas:5}),{y:y+.66})
  })
}

/** Rumah lampu: tiang, cincin atas dan kubah. Depannya dibiarkan terbuka. */
export function rumahLampu(R,{x,y,z,ry=0,r=1.5,t=3,sudut=[-160,-115,-65,-20,18,162]}={}){
  R.di({x,y,z,ry},q=>{
    q.pasang('batu',tabung(r*1.16,r*1.1,.18,{sisi:28}),{warna:'#8f8580'})
    for(const a of sudut)q.pasang('kuninganTempa',tabung(.075,.06,t,{sisi:9,r:0}),{x:r*cos(a*rad),z:r*sin(a*rad),y:.16})
    q.pasang('kuninganTempa',tabung(r*1.12,r*1.12,.16,{sisi:30}),{y:t+.14})
    q.pasang('cat',bubut(lengkungProfil([[r*1.16,0],[r*1.02,.3],[r*.72,.78],[r*.34,1.08],[.06,1.25]],12),{sisi:28}),{y:t+.28,warna:'#2f7f8a'});q.pasang('kuningan',bola(.16,{sisi:14}),{y:t+1.48})
  })
}

/** Pita cahaya di sepanjang titik. `nyala(k)` menggambar pitanya sampai bagian k. */
export function buatPita(M,titik,{lebar=1.4,warna='#58b2ff',dari=0,sampai=1,kuat=1,ruas=70}={}){
  const c=new CatmullRomCurve3(titik.map(q=>new Vector3(...q))),g=new PlaneGeometry(1,1,1,ruas),P=g.attributes.position,uv=g.attributes.uv,a=new Vector3(),b=new Vector3()
  for(let i=0;i<P.count;i++){
    const x=P.getX(i),t=dari+(sampai-dari)*(.5-P.getY(i));c.getPoint(t,a)
    b.set(cos(t*7),sin(t*7)*.8+.3,0).multiplyScalar(x*lebar);P.setXYZ(i,a.x+b.x,a.y+b.y,a.z);uv.setY(i,.12)
  }
  g.computeBoundingSphere();g.setDrawRange(0,0)
  const m=new Mesh(g,M.pendar({warna,kuat,pola:'sinar'}));m.name='pita biru';m.frustumCulled=false;M.adegan.add(m)
  return {m,nyala(k){g.setDrawRange(0,6*round(ruas*max(0,min(1,k))))}}
}

/** Sayap lipat: delapan bilah perak yang mekar seperti kipas di belakang layar. */
export function buatSayap(M,induk){
  const bilah=[];let kini=0
  for(const s of [-1,1])for(let k=0;k<4;k++){
    const r=perakit(M,{ao:false}),g=new Group(),p=2.35-.12*k
    r.pasang('perak',pahat([[0,-.08],[p*.5,-.23],[p,-.02],[p*.9,.12],[p*.48,.2],[0,.1]],.035,{r:.006}),{warna:['#e6eef3','#c3d8e2','#a4c8d6','#8bb9cc'][k]})
    r.jadi(g,{nama:'bilah sayap',diam:false});g.position.set(s*.22,.5,-.6-.035*k);g.scale.x=s;induk.add(g);bilah.push([g,s,k])
  }
  const pasang=u=>{kini=u;for(const [g,s,k] of bilah)g.rotation.z=s*(.02*k+u*(.3+k*.33))}
  pasang(0)
  return {pasang,atur(u,detik=.8){if(abs(u-kini)<1e-3)return 0;const a=kini;M.gerak.dari(detik,k=>pasang(a+(u-a)*k),{ease:'lenting',atas:induk});return detik}}
}

export const layarLipat=l=>l?.badan.children.find(c=>c.isGroup&&abs(c.position.y-.75)<.01)

/** Kila dan Tera menumpang di geladak Lipat. Hasilnya fungsi untuk turun. */
export function tumpangi(M,{kila,tera,lipat},tempat={kila:[.85,.17,0,40],tera:[-1,.17,.42,20]}){
  const q=new Vector3(),lepas=M.tiapTokoh(()=>{
    lipat.badan.updateWorldMatrix(true,false)
    for(const [t,[x,y,z,h]] of [[kila,tempat.kila],[tera,tempat.tera]]){t.akar.visible=true;t.akar.position.copy(lipat.badan.localToWorld(q.set(x,y,z)));t.aturHadap(lipat.akar.rotation.y+h*rad,true)}
  })
  M.simpanBuang(lepas)
  return lepas
}

/** Lipat melaju menyusuri titik. Haluannya mengikuti arah jalan. */
export function berlayar(M,lipat,titik,{detik=4,ease='sinus',saat}={}){
  const J=buatJalur(titik)
  lipat.hentikanJalan?.()
  return M.gerak.dari(detik,k=>{const q=J.arah(J.panjang*min(.999,max(.001,k)),.4);lipat.akar.position.copy(q.p);lipat.aturHadap(q.ry,true);if(q.p.y<.3)M.air?.riak?.(q.p.x,q.p.z,.5);saat?.(k)},{ease,atas:lipat.akar})
}

/** Taburan bintang kecil di satu bagian langit, dilihat dari `pusat`. Semua sudut dalam derajat. */
export function buatBintang(M,{pusat,putar=[-30,30],angkat=[6,26],jumlah=600,r=60,warna='#fff0d2',kuat=1,biji=61}){
  let b=biji
  const acak=()=>(b=b*16807%2147483647)/2147483647,p=[],uv=[],urut=[],q=new Vector3(),x=new Vector3(),y=new Vector3()
  for(let i=0;i<jumlah;i++){
    const a=(putar[0]+(putar[1]-putar[0])*acak())*rad,e=(angkat[0]+(angkat[1]-angkat[0])*Math.sqrt(acak()))*rad,u=acak(),s=(u<.05?.5:u<.25?.32:.2)*r/60
    q.set(sin(a)*cos(e),sin(e),-cos(a)*cos(e)).multiplyScalar(r).add(pusat);x.set(cos(a),0,sin(a));y.set(-sin(a)*sin(e),cos(e),cos(a)*sin(e))
    for(const [h,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(q.x+s*(h*x.x+v*y.x),q.y+s*(h*x.y+v*y.y),q.z+s*(h*x.z+v*y.z));uv.push((h+1)/2,(v+1)/2)}
    urut.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
  }
  const g=new PlaneGeometry(1,1),Atribut=g.attributes.uv.constructor
  g.setAttribute('position',new Atribut(p,3));g.setAttribute('uv',new Atribut(uv,2));g.deleteAttribute('normal');g.setIndex(urut);g.computeBoundingSphere()
  const m=new Mesh(g,M.pendar({warna,kuat}));m.name='taburan bintang';m.frustumCulled=false;M.adegan.add(m)
  return m
}
