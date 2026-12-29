// Laut Bintang · Samudra Orbit. Laut tenang yang memantulkan planet bercincin. Bintang yang jatuh ke laut
// diantar kembali ke langit, dan lampion apung menandai jalan yang sudah dilewati kapal.
import {BufferGeometry,Color,CylinderGeometry,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {perakit,uvKotak,gunung,lembut,batu,bintang,bubut,cincin,kotak,pahat,pulau,tabung,tali,bola,TAU} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur,gradasi} from '../mesin/hias.mjs'
import {buatPendar} from '../mesin/lampu.mjs'

const {PI,sin,cos,abs,min,max,hypot,atan2}=Math

/** Lambung kapal dari irisan melintang: haluan tajam di +x, buritan lebih gemuk di −x. */
export function lambung({p:P=1.6,l=.58,t=.46,ruas=26,iris=9}={}){
  const titik=[],sisi=[],lebar=u=>l/2*(1-abs(u)**(u>0?2.1:5))**(u>0?.72:.5),atas=u=>t*(.72+(u>0?.42*u**2.2:.2*u*u)),bawah=u=>t*(u>0?.5*u**5:.16*abs(u)**6)
  const di=(i,j,s)=>{const u=-1+2*i/ruas,v=j/iris,b=lebar(u);return [u*P/2+(u>0?.1*P*u**4*v:0),bawah(u)+(atas(u)-bawah(u))*v**1.15,s*b*(v**.42)]}
  const muka=(a,b,c,d)=>{titik.push(...a,...b,...c,...a,...c,...d)}
  for(let i=0;i<ruas;i++)for(let j=0;j<iris;j++)for(const s of [1,-1]){
    const a=di(i,j,s),b=di(i+1,j,s),c=di(i+1,j+1,s),d=di(i,j+1,s)
    s>0?muka(a,b,c,d):muka(a,d,c,b)
  }
  const dek=[]
  for(let i=0;i<ruas;i++){
    const a=di(i,iris,1),b=di(i+1,iris,1),c=di(i+1,iris,-1),d=di(i,iris,-1)
    for(const q of [a,b,c,a,c,d])dek.push(q[0],q[1]-.05*t/.46,q[2]*.94)
  }
  const jadi=t=>{const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(t,3));return g}
  const badan=jadi(titik)
  // Normal dihaluskan antar irisan supaya lambungnya tidak bersudut.
  const peta=new Map(),k=(x,y,z)=>`${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`,a=badan.attributes.position
  badan.computeVertexNormals()
  const n=badan.attributes.normal
  for(let i=0;i<a.count;i++){const c=k(a.getX(i),a.getY(i),a.getZ(i)),w=peta.get(c)||new Vector3();w.x+=n.getX(i);w.y+=n.getY(i);w.z+=n.getZ(i);peta.set(c,w)}
  for(let i=0;i<a.count;i++){const w=peta.get(k(a.getX(i),a.getY(i),a.getZ(i))),d=w.length()||1;n.setXYZ(i,w.x/d,w.y/d,w.z/d)}
  const lantai=jadi(dek);lantai.computeVertexNormals()
  for(let u=0;u<=ruas;u++)sisi.push(di(u,iris,1))
  return {badan:uvKotak(badan),dek:uvKotak(lantai),bibir:s=>sisi.map(([x,y,z])=>[x,y,z*s]),atas:u=>atas(u),lebar}
}

/** Layar segitiga yang menggembung oleh angin. */
function layar(titik,{gembung=.16,ruas=10}={}){
  const [a,b,c]=titik.map(q=>new Vector3(...q)),t=[],v=(i,j)=>{
    const u=i/ruas,w=j/ruas,s=1-u-w,o=new Vector3().addScaledVector(a,s).addScaledVector(b,u).addScaledVector(c,w)
    o.z+=gembung*27*s*u*w*.6+gembung*.8*sin(PI*min(1,max(0,w)))*s
    return o
  }
  for(let i=0;i<ruas;i++)for(let j=0;j<ruas-i;j++){
    t.push(v(i,j),v(i+1,j),v(i,j+1))
    if(j<ruas-i-1)t.push(v(i+1,j),v(i+1,j+1),v(i,j+1))
  }
  const g=new BufferGeometry().setFromPoints(t)
  g.computeVertexNormals()
  return uvKotak(g)
}

function kapal(M){
  const g=new Group(),R=perakit(M,{ao:false}),L=lambung({p:1.62,l:.62,t:.5})
  R.pasang('cat',L.badan,{warna:'#c9483a',bahan:{lapuk:[0,.05,1,1]}})
  R.pasang('kayu',L.dek,{warna:'#d9a56a'})
  for(const s of [1,-1])R.pasang('kayu',tali(L.bibir(s*1.02),{r:.028,sisi:7,ruas:30}),{warna:'#f1dcb4'})
  R.pasang('kayu',tali(L.bibir(1).map(([x,y,z])=>[x*.985,y-.12,z*.97+.004]),{r:.018,sisi:6,ruas:30}),{warna:'#f6e6c4'})
  R.pasang('kayuGelap',tabung(.036,.026,1.62,{sisi:9}),{x:.08,y:.28,warna:'#8a5a38'})
  R.pasang('kayuGelap',tabung(.02,.016,.86,{sisi:8}),{x:-.36,y:.62,rz:PI/2-.04,z:0,warna:'#8a5a38'})
  R.pasang('kain',layar([[.03,.66,.02],[-.72,.68,.02],[.03,1.78,.02]],{gembung:.13}),{warna:'#fbf1d8'})
  R.pasang('kain',layar([[.8,.55,.01],[.14,.62,.01],[.12,1.62,.01]],{gembung:.1}),{warna:'#e9743f'})
  R.pasang('kuningan',bintang(.13,.02,{r:.006}),{x:-.2,y:1.02,z:.14,ry:-.12})
  R.pasang('kain',pahat([[0,0],[.34,-.09],[0,-.2]],.008,{r:0}),{x:.08,y:1.9,warna:'#ffc94d'})
  R.pasang('kuningan',bola(.038,{sisi:10}),{x:.08,y:1.92})
  p.lentera(R,{s:.3,x:-.74,y:.42,z:0})
  R.jadi(g,{nama:'kapal',diam:false})
  // Wajahnya di lambung, dan ukurannya mengikuti panjang kapal tanpa menghitung tiang.
  g.userData.wajah={x:.14,y:.25,s:.0142}
  g.userData.ukur=[1.7,1.62,.62]
  return g
}

function bintangApung(M){
  const g=new Group(),R=perakit(M,{ao:false})
  // Pelampung cincin belang merah putih supaya langsung terbaca sebagai benda yang mengapung.
  for(let i=0;i<8;i++)R.pasang('mainan',cincin(.34,.085,{sisi:7,ruas:10,busur:TAU/8}),{y:.04,ry:i*TAU/8,warna:i%2?'#fff3df':'#e2553d'})
  R.pasang('lampu',bintang(.5,.2,{n:5,dalam:.27,r:.05,ruas:3}),{y:.58,warna:'#ffcf52',bahan:{pancar:'#ffab2e',terang:.66}})
  R.jadi(g,{nama:'bintang',diam:false})
  const halo=new Mesh(new PlaneGeometry(2,2),M.pendar({warna:'#ffcf73',kuat:.42}))
  halo.position.set(0,.56,-.12);halo.userData.tanpaPeta=true;halo.renderOrder=2
  g.add(halo)
  g.userData.ukur=[1,1.08,.8]
  g.userData.wajah={x:0,y:.55,s:.0104,tangan:false}
  return g
}

function mercusuarKecil(M){
  const g=new Group(),R=perakit(M,{ao:false}),jari=y=>.44-.075*y
  p.batuan(R,{jumlah:6,sebar:.6,besar:.4,biji:4,bahan:'batuKarang',y:-.1})
  R.pasang('batuKarang',batu(.72,{biji:9,rincian:3,pipih:.42,datar:.5}),{y:-.06})
  R.pasang('marmer',bubut([[jari(0)+.03,0],[jari(0),.08],[jari(1),1],[jari(1.72),1.72]],{sisi:28}),{y:.16,warna:'#fbf3e4'})
  for(const [a,b] of [[.1,.36],[1.36,1.6]])R.pasang('cat',bubut([[jari(a)+.012,a],[jari(b)+.012,b]],{sisi:28}),{y:.16,warna:'#d8523f'})
  R.pasang('marmer',bubut([[.3,0],[.36,.05],[.48,.11],[.48,.17],[0,.17]],{sisi:28}),{y:1.84})
  for(let i=0;i<10;i++){const a=TAU*i/10;R.pasang('kuningan',tabung(.014,.014,.2,{sisi:5,r:0}),{x:.44*cos(a),z:.44*sin(a),y:2.01})}
  R.pasang('kuningan',cincin(.44,.016,{sisi:26,ruas:6}),{y:2.21})
  for(let i=0;i<6;i++){const a=TAU*(i+.5)/6;R.pasang('kayuGelap',kotak(.035,.44,.035,{r:.006}),{x:.26*cos(a),z:.26*sin(a),y:2.01,ry:-a})}
  R.pasang('lampu',bola(.15,{sisi:16}),{y:2.2})
  R.pasang('genteng',bubut([[.36,0],[.35,.04],[.27,.2],[.12,.34],[0,.4]],{sisi:28}),{y:2.44,warna:'#2b8c93'})
  R.pasang('kuningan',bintang(.09,.025,{r:.006}),{y:2.93})
  R.jadi(g,{nama:'mercusuar',diam:false})
  g.userData.ukur=[1.6,2.7,1.4]
  g.userData.wajah={x:0,y:1.02,s:.0112,tangan:false}
  return g
}

function batuLaut(M){
  const g=new Group(),R=perakit(M,{ao:false})
  R.pasang('batuKarang',batu(.62,{biji:3,rincian:3,pipih:.92,kasar:.5}),{x:-.12,y:.16,warna:'#8b8288'})
  R.pasang('batuKarang',batu(.42,{biji:7,rincian:3,pipih:.86,kasar:.5}),{x:.5,y:.04,z:.12,warna:'#99908f'})
  R.pasang('batuKarang',batu(.28,{biji:12,rincian:2,pipih:.8}),{x:-.62,y:-.02,z:.24,warna:'#7d757d'})
  R.jadi(g,{nama:'batu',diam:false})
  g.userData.ukur=[1.62,1.05,1.1]
  g.userData.wajah={x:-.1,y:.36,s:.0098,tangan:false}
  return g
}

/** Pulau kecil di cakrawala: gapura batu, pohon dan rumah berjendela terang. */
function kejauhan(M){
  const S=perakit(M,{ao:false}),I=[pulau(5,{biji:13,tinggi:(x,z)=>.7+1.6*Math.exp(-(x*x+z*z)/7),dalam:3}),pulau(4,{biji:41,tinggi:()=>.8,dalam:3})]
  const daftar=[[-15,-74,2.3,0],[17,-86,2.6,1],[36,-60,1.9,0],[-44,-66,2.4,1],[62,-74,2.6,1],[-70,-48,2.2,0]]
  daftar.forEach(([x,z,s,j],i)=>S.di({x,z,s,ry:i*1.3},r=>{
    r.pasang('rumput',I[j].atas,{warna:'#8fae62'});r.pasang('batuKarang',I[j].tebing,{warna:'#9a8a88'})
    if(j){p.rumah(r,{y:.75,l:2,t:1.2,d:1.4,atap:'kubah',warna:'#4f9aa3',dinding:'marmer'});p.pohon(r,{x:-2,y:.7,s:1.2,biji:i,jenis:'cemara'});p.pohon(r,{x:1.9,z:.7,y:.7,s:1,biji:i+3})}
    else{for(const a of [-1,1])r.pasang('batuKarang',batu(1.15,{biji:20+i+a,rincian:3,pipih:1.7}),{x:a*1.7,y:2.1});r.pasang('batuKarang',batu(1.35,{biji:28+i,rincian:3,pipih:.55}),{y:3.8,sx:1.75});p.pohon(r,{x:2.7,z:.4,y:.8,s:1,biji:i})}
  }))
  p.mercusuar(S,{x:-27,z:-80,y:.6,tinggi:8,r:1.3})
  S.jadi(M.adegan,{nama:'kejauhan'})
}

export default function bangun(M,P){
  M.aturLangit({zenit:'#122a6b',tengah:'#3f86c8',ufuk:'#ffd2a6',bawah:'#1f7488',lebarUfuk:.13,nebula:['#9a78ea','#49c6d4'],awan:.75,biji:5,
    matahari:{putar:-56,angkat:34,warna:'#ffe3bf',kuat:4.4},cahayaLangit:1.5,
    planet:[{putar:4,angkat:11.5,jari:36,jenis:'gas',warna:['#e0a077','#fbe6c5','#b07a76'],cincin:{dalam:1.34,luar:2.2,warna:'#fae6c8',miring:.34,guling:-.2},bulan:[{jari:4,orbit:2.6,fase:1,warna:'#e3e9f4'}]},
      {putar:-34,angkat:24,jari:12,jenis:'es',warna:['#8fc3e6','#dff2fb','#6a93c8']}],
    kabut:{jauh:.0042,rendah:.008,surut:.6,mulai:26,warna:'#f0d0b2',cahaya:'#ffe9c9'}})
  M.aturAir({y:0,pusat:[0,-6],petak:64,dangkal:'#35c3ba',dalam:'#0f5488',ombak:.6,jernih:1.25,kilap:.12,arus:[.35,.16]})

  // Dasar laut: gosong pasir yang dangkal di bawah papan dan makin dalam ke luar.
  const S=perakit(M,{ao:false}),alas=new PlaneGeometry(76,76,76,76).rotateX(-PI/2),q=alas.attributes.position
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),z=q.getZ(i),r=hypot(x,z*.8)
    q.setY(i,min(-1.5,-2.3-7*lembut(5,26,r)+2.6*(gunung(x*.13,3,z*.13,3)-.5)))
  }
  S.pasang('pasir',uvKotak(alas),{z:-6,warna:'#f0d5a4',bahan:{lapuk:[0,0,0,0]}})
  S.jadi(M.adegan,{nama:'dasar'})
  kejauhan(M)

  // Bingkai depan: batu berlumut, lentera tambatan dan ilalang laut di dua sudut layar.
  const depan=[new Group(),new Group()]
  depan.forEach((g,i)=>{
    const R=perakit(M)
    R.pasang('batuKarang',batu(1.5,{biji:51+i,rincian:3,pipih:.62,kasar:.5}),{y:-.1})
    R.pasang('batuKarang',batu(.9,{biji:61+i,rincian:3,pipih:.7}),{x:i?-1.4:1.4,y:-.15,z:.5})
    R.pasang('batuKarang',batu(.5,{biji:71+i,rincian:2}),{x:i?-2.1:2.1,y:-.12,z:-.2})
    if(!i)p.tiangLentera(R,{y:.55,tinggi:2.3,lengan:.5,ry:.2})
    R.jadi(g,{nama:'depan'})
    M.adegan.add(g)
  })
  const hijau=gradasi(p.rumpun({helai:12,tinggi:.8,lebar:.05,sebar:.2,rebah:.5,biji:4}),'#3f6a4a','#ffffff',.6)
  for(const [i,g] of depan.entries())g.add(tabur(M,{geometri:hijau,bahan:M.bahan('daun',{warna:'#ffffff',vertex:true,angin:.6,tembus:'#a9cf6a'}),jumlah:16,biji:5+i,nama:'ilalang',
    letak:r=>{const a=r()*TAU,d=.35+.6*r();return {x:cos(a)*d*1.3,z:sin(a)*d,y:.62-.32*d,s:r.antara(.6,1.1),warna:r.pilih(['#8fb866','#b7cf74','#6fa35c'])}}}))

  // Lampion apung: petak kosong punya lampion padam, petak dan jalan yang sudah dilewati lampionnya menyala.
  const N=100,x=new Matrix4(),tak=new Quaternion(),v=new Vector3(),u=new Vector3(),satu=n=>v.set(n,n,n)
  const siap=(geo,b,n=N)=>{const m=new InstancedMesh(geo,b,n);m.count=0;m.frustumCulled=false;m.userData.tanpaPeta=true;M.adegan.add(m);return m}
  const R0=perakit(M,{ao:false}),sementara=new Group()
  R0.pasang('kayu',bubut([[0,0],[.15,0],[.2,.05],[.17,.1],[0,.11]],{sisi:14}),{warna:'#c98f58'})
  R0.pasang('kayu',cincin(.13,.022,{sisi:16,ruas:6}),{y:.12,warna:'#f0cf91'})
  R0.jadi(sementara,{diam:false})
  const kaca=bubut([[0,0],[.075,.01],[.1,.09],[.07,.18],[0,.2]],{sisi:12})
  const badan=siap(sementara.children[0].geometry,sementara.children[0].material),
    nyala=siap(kaca,M.bahan('lampu',{pancar:'#ffb14e',terang:3.4})),padam=siap(kaca,M.bahan('polos',{kasar:.2})),
    sinar=siap(new PlaneGeometry(2,2).rotateX(-PI/2),M.pendar({warna:'#ffbf66',kuat:.95}))
  sinar.renderOrder=3;sinar.layers.set(1)
  padam.setColorAt(0,new Color('#dfeef0'))
  let apung=[],hitung=0
  const gambarApung=t=>{
    let a=0,b=0,c=0
    for(const o of apung){
      const y=.02+.035*sin(t*1.5+o.f),s=o.s*o.muncul
      if(s<.01)continue
      badan.setMatrixAt(a++,x.compose(u.set(o.x,y-.03,o.z),tak,satu(s)))
      x.compose(u.set(o.x,y+.08*s,o.z),tak,satu(s))
      if(o.nyala){nyala.setMatrixAt(b,x);sinar.setMatrixAt(b++,x.compose(u.set(o.x,.03,o.z),tak,satu(s*(.78+.07*sin(t*2.1+o.f)))))}
      else{padam.setMatrixAt(c,x);padam.setColorAt(c++,abu)}
    }
    badan.count=a;nyala.count=sinar.count=b;padam.count=c
    for(const m of [badan,nyala,padam,sinar])m.instanceMatrix.needsUpdate=true
  }
  const abu=new Color('#e4eef0')
  M.ambien(gambarApung)

  // Berkas mercusuar baru menyapu laut ketika kapalnya pulang.
  const suar=new Group(),berkas=new Mesh(new CylinderGeometry(2.4,.1,17,24,1,true).translate(0,8.5,0).rotateZ(-PI/2),M.pendar({warna:'#ffe6a8',kuat:0,pola:'kerucut'}))
  berkas.userData.tanpaPeta=true;berkas.renderOrder=8
  suar.add(berkas);suar.visible=false;M.adegan.add(suar)
  M.ambien(t=>{if(suar.visible){berkas.rotation.y=.5+.62*sin(t*.42);berkas.rotation.z=.07}})
  // Bintang yang sudah diantar pulang, berkelip di atas cakrawala.
  const pulang=[],langitKe=n=>new Vector3(-7.5+n*4.6,13+(n%2)*2.6+(n%3),-62)

  const L={
    kamera:{angkat:16,fov:50,angkatRebah:14,fovRebah:36},
    rona:'pagi',pasca:{pajanan:1.06},suasana:'teluk',bidang:{lantai:0},susut:.3,
    sorot:()=>[0,0,-5,15],
    hadap:{kapal:-.3,mercusuar:0,bintang:0,batu:.1},
    besar:{kapal:1.2,mercusuar:1.32,batu:1.02,bintang:1.02},
    rupa:{kapal,bintang:bintangApung,mercusuar:mercusuarKecil,batu:batuLaut},
    tata(){
      const kiri=5-P.lebar/2,kanan=5+P.lebar/2,y=P.tegak?7.6:6.9
      for(const [i,g] of depan.entries()){
        const s=P.tegak?.95:.8
        P.lantai(i?kanan-.1:kiri+.75,y+(i?.35:0),0,0,g.position)
        g.scale.setScalar(s*P.skala(g.position))
      }
    },
    mulai(){L.sandar=null;suar.visible=false},
    tampil({items,view,awal,benda}){
      const {trail}=view.voyage,letak=i=>P.lantai(items[i].x,items[i].y,0,items[i].size*P.satuan*.3)
      const lama=new Map(apung.map(o=>[o.id,o])),baru=[]
      const taruh=(id,di,s,nyala)=>{
        const o=lama.get(id)||{id,f:hitung++*1.7,muncul:awal||M.diam?1:0}
        Object.assign(o,{x:di.x,z:di.z,s:s*P.skala(di),nyala})
        if(o.muncul<1)M.gerak.dari(.5,k=>{o.muncul=k},{ease:'lenting',atas:o,tunda:o.nyala?.35:0})
        baru.push(o)
      }
      items.forEach((it,i)=>{if(it.model==='kosong')taruh('p'+i,letak(i),1.45,it.visited)})
      for(const {from,to,visits} of trail){
        const a=letak(from),b=letak(to)
        for(let k=1;k<4;k++){
          const w=k/4,d=visits>1?.13:0
          const di=a.clone().lerp(b,w)
          if(d){const nx=-(b.z-a.z),nz=b.x-a.x,pj=hypot(nx,nz)||1;taruh(`j${from}-${to}-${k}b`,di.clone().add(new Vector3(-nx/pj*d*2,0,-nz/pj*d*2)),.8,true);di.add(new Vector3(nx/pj*d*2,0,nz/pj*d*2))}
          taruh(`j${from}-${to}-${k}`,di,.8,true)
        }
      }
      apung=baru
      if(M.diam||awal)gambarApung(M.waktu)
      // Kapal yang merapat menempati petak mercusuar. Menaranya tetap berdiri, hanya mundur setengah langkah.
      const menara=items.find(i=>i.model==='mercusuar')
      if(menara){L.sandar?.g.removeFromParent();L.sandar=null}
      else{
        const item={...items.find(i=>i.model==='kapal'),model:'mercusuar',label:''},baru=!L.sandar,t=P.letak(item),k=P.skala(t.di)
        const b=L.sandar??=P.pajang(item)
        t.di.x-=.5*k;t.di.z-=1.3*k
        if(baru||awal||M.diam)b.g.position.copy(t.di)
        else M.gerak.ke(b.g,{di:t.di},.5)
      }
      const b=L.sandar||benda(menara.id)
      L.dermaga=(L.sandar?P.letak({...items.find(i=>i.model==='kapal'),model:'mercusuar',label:''}).di:b.g.position).clone();L.tinggiSuar=2.2*b.g.scale.x
      if(awal){
        // Buih mengikuti batu dan menara misi ini, jadi peta kedalamannya diambil sesudah semua diletakkan.
        M.adegan.updateMatrixWorld()
        M.air.petakan()
        suar.visible=false
        for(const s of pulang.splice(0))s.g.removeFromParent()
        if(!menara&&items.every(i=>i.model!=='bintang'))L.menang({langsung:true})
      }
    },
    /** Kapal berlayar di muka air. Benda lain memakai gerakan bawaan. */
    pindah(b,t,{jauh,pulang:balik}){
      if(b.nama!=='kapal')return false
      const {g,badan}=b,asal=g.position.clone(),s0=g.scale.x,arah=t.di.clone().sub(asal),n=max(.45,min(.95,.35+jauh*.055))
      M.gerak.hentikan(g)
      if(M.diam||jauh<.05){g.position.copy(t.di);g.scale.setScalar(t.s);g.rotation.y=t.hadap;badan.rotation.set(0,0,0);return true}
      // Haluan ikut arah berlayar, tetapi tidak pernah membelakangi anak.
      const belok=arah.x<-.4?PI:0,serong=max(-.6,min(.6,-atan2(arah.z,abs(arah.x)+.001)*.5)),r0=g.rotation.y
      let langkah=0
      M.bunyi(balik?'cipratan':'layar',{kuat:balik?.3:.5})
      M.gerak.dari(balik?.35:n,(k,w)=>{
        g.position.lerpVectors(asal,t.di,k)
        g.scale.setScalar(s0+(t.s-s0)*k)
        g.rotation.y=r0+(t.hadap+(belok?.35:-.15)+serong-r0)*min(1,w*4)*(1-lembut(.72,1,w))+(t.hadap-r0)*lembut(.72,1,w)
        badan.rotation.z=.07*sin(w*PI*2)*(1-w)+(belok?1:-1)*.05*sin(w*PI)
        if(w>langkah){langkah+=.14;M.air.riak(g.position.x,g.position.z,.5)}
      },{ease:'sinus',atas:g}).then(ya=>{if(!ya)return;g.position.copy(t.di);g.scale.setScalar(t.s);badan.rotation.set(0,0,0);M.air.riak(t.di.x,t.di.z,.9);M.bunyi('cipratan',{kuat:.35})})
      return true
    },
    /** Selama dipegang, kapal tetap di air dan mengikuti jari di permukaannya. */
    bawa(b,{x:bx,y:by,lean},P){
      if(b.nama!=='kapal')return false
      const di=P.lantai(max(.3,min(9.7,bx)),max(1.2,min(6.6,by)),0,b.item.size*P.satuan*.3,v)
      u.copy(b.g.position)
      b.g.position.lerp(di,M.diam?1:.3)
      const s=b.tuju.s/P.skala(b.tuju.di)*P.skala(b.g.position)
      b.g.scale.setScalar(s)
      b.badan.rotation.z+=(-lean*.9-b.badan.rotation.z)*.2
      if((L.riakKe=(L.riakKe||0)+1)%7===0&&u.distanceTo(di)>.3)M.air.riak(b.g.position.x,b.g.position.z,.45)
      return true
    },
    /** Bintang yang diambil naik ke langit dan tinggal di sana. */
    hilang(b){
      if(b.nama==='mercusuar'){
        L.sandar=b
        return true
      }
      if(b.nama!=='bintang')return false
      const {g}=b,asal=g.position.clone(),n=pulang.length,tujuan=langitKe(n)
      const s=buatPendar(M,{jari:1.7,warna:'#ffe7a6',kuat:0,pola:'bintang'})
      s.position.copy(tujuan);M.adegan.add(s);pulang.push({g:s})
      if(M.diam){s.material.uniforms.uKuat.value=1.3;return false}
      const salin=g.clone(true),b0=salin.scale.x
      M.adegan.add(salin)
      M.percik(asal.clone().setY(1.2*b0),{jumlah:16})
      M.air.riak(asal.x,asal.z,1)
      M.bunyi('maju',{kuat:.6})
      M.gerak.dari(1.5,k=>{salin.position.set(asal.x+(tujuan.x-asal.x)*k*k,asal.y+(tujuan.y-asal.y)*k,asal.z+(tujuan.z-asal.z)*k*k);salin.rotation.y=k*9;salin.scale.setScalar(b0*(1-k*.4))},{ease:'masuk',atas:salin})
        .then(()=>{salin.removeFromParent();return M.gerak.dari(.8,k=>{s.material.uniforms.uKuat.value=1.3*k+1.6*sin(k*PI)},{atas:s})})
      return false
    },
    menang({langsung}={}){
      const d=L.dermaga
      if(!d)return
      const s=b=>b*P.skala(d)
      suar.position.set(d.x,d.y+L.tinggiSuar,d.z)
      suar.scale.setScalar(P.skala(d))
      suar.visible=true
      if(!langsung)M.bunyi('nyala')
      const n=berkas.material.uniforms.uKuat
      M.gerak.dari(M.diam||langsung?0:1.2,k=>{n.value=1.15*k},{atas:berkas})
      if(!M.diam&&!langsung)for(let i=0;i<5;i++)M.percik(new Vector3(d.x+(i-2)*1.4*P.skala(d),s(1.6),d.z),{jumlah:9,tunda:i*.16,naik:4,ukuran:1.5})
    },
    /** Benda di air selalu terayun pelan. Batu dan mercusuar diam. */
    ayun(b,t,pegang){
      if(b.nama==='kapal'){const f=t*1.25;b.badan.position.y=(pegang?.03:.02)+.026*sin(f);b.badan.rotation.x=.035*sin(f*.8+1);if(!pegang)b.g.position.y=0}
      else if(b.nama==='bintang'){const f=t*1.4+b.item.x*2.1+b.item.y;b.badan.position.y=.05+.045*sin(f);b.badan.rotation.y=.24*sin(f*.55);b.badan.rotation.z=.05*sin(f*.7)}
    }
  }
  return L
}
