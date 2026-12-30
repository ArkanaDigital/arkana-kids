// Perabot Bukit Tenda: tenda kain yang rebah, tegak atau melayang, tali, gerbang bertanda, jembatan gantungan,
// dan potongan kertas yang memperlihatkan angin.
import {BufferGeometry,Color,CylinderGeometry,DynamicDrawUsage,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,lembut,lengkungan,pahat,papan,perakit,tabung,tali,titikBintang} from '../mesin/bentuk.mjs'
import {pengacak} from '../logika.mjs'
import {balok} from './perabot.mjs'

const {PI,sin,cos,abs,min,max,sqrt}=Math

/** Banyak tali lurus dengan satu panggilan gambar. atur(i,A,B) memasangnya, atur(i) menyembunyikannya. */
export function buatTali(M,jumlah,{r=.016,warna='#f3e2bd',induk=M.adegan,nama='tali'}={}){
  const t=new InstancedMesh(new CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0),M.bahan('kain',{warna}),jumlah),m=new Matrix4(),q=new Quaternion(),s=new Vector3(),d=new Vector3(),Yp=new Vector3(0,1,0),nol=new Matrix4().makeScale(0,0,0)
  t.instanceMatrix.setUsage(DynamicDrawUsage);t.frustumCulled=false;t.name=nama;t.castShadow=true
  for(let i=0;i<jumlah;i++)t.setMatrixAt(i,nol)
  induk.add(t)
  return {t,atur(i,A,B,tebal=r){if(!A)t.setMatrixAt(i,nol);else{d.copy(B).sub(A);const l=d.length();t.setMatrixAt(i,m.compose(A,q.setFromUnitVectors(Yp,d.multiplyScalar(1/(l||1))),s.set(tebal,l,tebal)))}t.instanceMatrix.needsUpdate=true}}
}

/**
 * Tenda besar yang hanya diangkat lentera. Kainnya satu jala: tiap titik punya sudut dan jarak dari puncak,
 * lalu tempatnya dihitung ulang dari `angkat`: -1 rebah, 0 tegak, 1 dan seterusnya melayang.
 * Pintu di +z, jalan tembus di -z. -> {g,puncak(u),atur(u),angkat,pintu(n),bukaan,titikAtap(a,t),nyala(n)}
 */
export function tendaBesar(M,{H=3.3,He=1.72,Re=2.1,Rw=1.93,Rh=2.2,warna=['#f7e6c4','#e0704a'],tepi='#1f8088',emas='#ffd070'}={}){
  const g=new Group(),titik=[],idx=[],uv=[],w=[],V=new Vector3(),lebar=.4
  g.name='tenda besar'
  const lengkung=s=>.08+.36*abs(2*s-1)**2.3
  // Tempat satu titik kain. k: kadar tegak 0..1. jenis 0 atap, 1 dinding, 2 rumbai di tepi atap, 3 daun pintu.
  let k=1,naik=0,buka=0
  function tempat(p,ke=V){
    let {a,t,j,n=0}=p,r,y
    if(j===3){
      // Daun pintu tersibak ke samping dan melipat.
      const d=a-PI/2,arahnya=p.sisi,tepiPintu=arahnya*lebar,s=(tepiPintu-d)/tepiPintu
      a=PI/2+tepiPintu-arahnya*lebar*s*(1-.8*buka);n+=.05+.06*buka*(1+sin(s*20))
      j=1
    }
    const sl=sin(5*a+1.2),atap=j!==1,tt=j===2?1:t
    const kk=atap?k**(.72+.53*tt):k**1.25
    let r0,y0,r1,y1
    if(atap){
      r1=Re*tt;y1=He+(H-He)*(1-tt)**1.55
      r0=1.95*tt**.85;y0=.98*(1-tt)**1.15+.17*(1+.4*sin(6*a)*tt)+.13*sl*sin(PI*tt)
    }else{
      r1=Rw+(Rh-Rw)*t+.045*cos(10*a)*t;y1=(He-.03)*(1-t)
      r0=1.95+.72*t+.09*sin(7*a)*t;y0=.17*(1-t)*(1+.4*sin(6*a))+.02
    }
    r=r0+(r1-r0)*kk;y=y0+(y1-y0)*kk
    if(!atap)r+=.24*sin(PI*k)*sin(PI*t)*(1+.45*sl)
    if(j===2){r+=.03+.05*t;y-=.25*t*(.35+.65*kk)}
    r+=n*(atap?.6:1);y+=atap?n*.8:0
    return ke.set(r*cos(a),y+naik,r*sin(a))
  }
  const cat=c=>new Color(c)
  const jala=(na,nt,f,c)=>{const b=titik.length,C=cat(c);for(let i=0;i<=nt;i++)for(let j=0;j<=na;j++){const p=f(j/na,i/nt);titik.push(p);uv.push(p.a*2.2,p.t*1.6+p.j*.7);w.push(C.r,C.g,C.b)}
    for(let i=0;i<nt;i++)for(let j=0;j<na;j++){const a=b+i*(na+1)+j;idx.push(a,a+1,a+na+1,a+1,a+na+2,a+na+1)}}
  const kipas=(pusat,tepian,c)=>{const b=titik.length,C=cat(c);for(const p of [pusat,...tepian]){titik.push(p);uv.push(p.a*2.2,p.t*1.6);w.push(C.r,C.g,C.b)}for(let i=0;i<tepian.length;i++)idx.push(b,b+1+i,b+1+(i+1)%tepian.length)}
  const bintangKain=(a,t,j,R,c,n=.018,sisi)=>{const r=j===1?Rh:Re*t,l=j===1?He:2.65;kipas({a,t,j,n,sisi},titikBintang(R,8).map(([x,y])=>({a:a+x/r,t:t-y/l,j,n,sisi})),c)}
  for(let i=0;i<12;i++){const a0=PI/2+TAU*(i-.5)/12;jala(4,12,(s,t)=>({a:a0+TAU/12*s,t:t||.004,j:0}),warna[i%2]);bintangKain(a0+TAU/24,.7,0,.17,i%2?'#fff3d9':tepi)}
  jala(60,1,(s,t)=>({a:TAU*s,t:.9+.1*t,j:0,n:.02}),tepi)
  for(let i=0;i<24;i++){const a=TAU*i/24,b=TAU/48;kipas({a,t:.2,j:2},[...Array.from({length:7},(_,n)=>{const q=PI*n/6;return {a:a+b*cos(q),t:sin(q),j:2}})],i%2?emas:tepi)}
  // Dinding dengan dua bukaan berlengkung.
  for(const s of [0,1]){
    const p=PI/2+s*PI
    for(let i=0;i<5;i++){const a0=p+lebar+(PI-2*lebar)*i/5;jala(4,9,(x,t)=>({a:a0+(PI-2*lebar)/5*x,t,j:1}),warna[(i+1)%2]);bintangKain(a0+(PI-2*lebar)/10,.5,1,.19,(i+1)%2?'#fff3d9':tepi)}
    jala(12,3,(x,t)=>({a:p-lebar+2*lebar*x,t:lengkung(x)*t,j:1}),warna[1])
    jala(16,1,(x,t)=>({a:p-lebar*1.07+2.14*lebar*x,t:max(.0,lengkung(x)-.045+.075*t),j:1,n:.03}),emas)
    for(const q of [-1,1])jala(1,8,(x,t)=>({a:p+q*lebar+.045*(x-.5),t:.42+.58*t,j:1,n:.032}),emas)
  }
  for(const sisi of [-1,1]){jala(9,8,(x,t)=>{const q=(1+sisi*x)/2,d=lengkung(q);return {a:PI/2+sisi*lebar*x,t:d+(1-d)*t,j:3,sisi}},tepi);bintangKain(PI/2+sisi*lebar*.52,.58,3,.13,emas,.02,sisi)}
  const geo=new BufferGeometry(),pos=new Float32BufferAttribute(new Float32Array(titik.length*3),3)
  pos.setUsage(DynamicDrawUsage)
  geo.setAttribute('position',pos);geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setAttribute('color',new Float32BufferAttribute(w,3));geo.setIndex(idx)
  const bahan=M.bahan('kain',{warna:'#ffffff',vertex:true,unik:true,pancar:'#ff8a3c',terang:.05,tembus:'#a06038'}),kain=new Mesh(geo,bahan)
  kain.castShadow=kain.receiveShadow=true;kain.frustumCulled=false;kain.name='kain tenda'
  g.add(kain)
  // Puncak: bola kuningan, dan tiang berbendera yang muncul ketika tenda sudah boleh berdiri sendiri.
  const puncak=new Group(),P=perakit(M,{ao:false}),tiang=new Group(),Q=perakit(M,{ao:false})
  P.pasang('kuningan',bubut([[.13,0],[.15,.05],[.07,.1],[.05,.16],[.09,.22],[.06,.3],[0,.33]],{sisi:14}));P.jadi(puncak,{nama:'puncak tenda',diam:false})
  Q.pasang('kayuGelap',tabung(.045,.035,1.0,{sisi:8,r:0}));Q.pasang('mainan',pahat([[0,0],[.62,.14],[0,.3]],.02,{r:0}),{y:.66,x:.03,warna:'#e0523a'});Q.pasang('kuningan',bola(.055,{sisi:10}),{y:1.02});Q.jadi(tiang,{nama:'tiang tenda',diam:false})
  tiang.position.y=-1.1;puncak.add(tiang);g.add(puncak)
  // Enam tali pasak di tanah: kendur waktu tegak, tegang waktu melayang.
  const pasak=[.12,.3,.7,.88,1.17,1.83].map(x=>x*PI),talinya=buatTali(M,6,{r:.02,induk:g,nama:'tali pasak',warna:'#caa877'}),K=perakit(M),A=new Vector3(),B=new Vector3()
  for(const a of pasak)K.pasang('kayuTua',tabung(.05,.035,.3,{sisi:7,r:0}),{x:3.0*cos(a),z:3.0*sin(a),y:-.06,rz:-.35*cos(a),rx:.35*sin(a)})
  K.jadi(g,{nama:'pasak'})
  const apex=()=>tempat({a:0,t:0,j:0},A).y
  const N={g,puncak,kain,angkat:0,bukaan:0,
    get tinggi(){return apex()},
    titikAtap:(a,t,ke=new Vector3())=>tempat({a,t,j:0},ke),
    atur(u){
      N.angkat=u;k=u<0?max(0,1+u):1;naik=u>0?u:0
      for(let i=0;i<titik.length;i++){tempat(titik[i]);pos.setXYZ(i,V.x,V.y,V.z)}
      pos.needsUpdate=true;geo.computeVertexNormals()
      puncak.position.y=apex()
      pasak.forEach((a,i)=>{tempat({a,t:.97,j:1},B);talinya.atur(i,A.set(3.0*cos(a),.12,3.0*sin(a)),B)})
      M.bayangKotor=true
    },
    pintu(n){N.bukaan=buka=n;N.atur(N.angkat)},
    tiang(n){tiang.position.y=-1.1+1.35*n},
    nyala(n){bahan.emissiveIntensity=.03+.3*n}}
  N.atur(0)
  return N
}

/** Tanda + atau - dari kayu, dibentuk supaya terbaca tanpa huruf. Berdiri di tengah, menghadap +z. */
export function tandaKayu(R,{plus=true,r=.36,x=0,y=0,z=0,ry=0}={}){
  R.di({x,y,z,ry},b=>{
    b.pasang('kuningan',tabung(r+.045,r+.045,.07,{sisi:32}).rotateX(PI/2),{z:-.06})
    b.pasang('mainan',tabung(r,r,.1,{sisi:32}).rotateX(PI/2),{z:-.055,warna:plus?'#1f8f86':'#d8613c'})
    b.pasang('mainan',kotak(r*1.24,r*.36,.05,{r:.02}),{y:-r*.18,z:.055,warna:'#fff6df'})
    if(plus)b.pasang('mainan',kotak(r*.36,r*1.24,.05,{r:.02}),{y:-r*.62,z:.055,warna:'#fff6df'})
  })
}

/** Gerbang kecil bertanda untuk satu tombol. -> {g,lonjak()} */
export function gerbangTanda(M,{x,y,z,ry=0,plus=true,s=1}){
  const g=new Group(),R=perakit(M,{ao:false}),w=plus?'#1f8f86':'#d8613c'
  for(const q of [-1,1]){R.pasang('kayu',tabung(.075,.06,1.35,{sisi:9,r:.015}),{x:q*.46});R.pasang('batu',tabung(.14,.12,.12,{sisi:10}),{x:q*.46});R.pasang('kuningan',bola(.07,{sisi:10}),{x:q*.46,y:1.33})}
  R.pasang('cat',lengkungan(.84,1.42,.12,{bingkai:.11}),{warna:w,y:.03})
  tandaKayu(R,{plus,y:1.72,r:.33})
  R.jadi(g,{nama:'gerbang',diam:false})
  g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);M.adegan.add(g)
  return {g,lonjak(){M.gerak.dari(.5,(_,t)=>{const q=sin(t*PI)*(1-t);g.scale.set(s*(1+.1*q),s*(1-.14*q+.1*sin(t*PI*2)*(1-t)),s*(1+.1*q))},{ease:'rata',atas:g})}}
}

/** Potongan kertas warna-warni yang terbawa angin. kuat(n) mengubah banyak dan lajunya. */
export function daunTerbang(M,{jumlah=26,luas=[-9,-10,9,8],tinggi=[2.3,6.5],arah=[1,.12],warna=['#d9a441','#c96a3f','#9db35a','#f0dcae'],biji=5}={}){
  const g=new BufferGeometry().setFromPoints([[-.09,0,-.04],[-.09,0,.04],[.09,0,.04],[.09,0,-.04]].map(p=>new Vector3(...p)))
  g.setIndex([0,1,2,0,2,3]);g.setAttribute('uv',new Float32BufferAttribute([0,0,0,1,1,1,1,0],2));g.computeVertexNormals()
  const t=new InstancedMesh(g,M.bahan('kain',{warna:'#ffffff'}),jumlah),rng=pengacak(biji),m=new Matrix4(),q=new Quaternion(),e=new Vector3(),p=new Vector3(),s=new Vector3()
  const [x0,z0,x1,z1]=luas,D=Array.from({length:jumlah},()=>({x:rng(),z:z0+(z1-z0)*rng(),y:tinggi[0]+(tinggi[1]-tinggi[0])*rng()**1.6,f:rng()*6,l:.75+.6*rng(),s:.7+.7*rng()}))
  D.forEach((_,i)=>t.setColorAt(i,new Color(warna[i%warna.length])))
  t.frustumCulled=false;t.name='kertas terbang';t.castShadow=false
  M.adegan.add(t)
  const A={laju:1,t,kuat(n){A.laju=n}}
  let j=0
  M.ambien((w,dt)=>{
    j+=dt*A.laju*.16
    D.forEach((d,i)=>{
      const f=(d.x+j*d.l)%1,u=f*(x1-x0)
      p.set(x0+u*arah[0],d.y+.45*sin(f*9+d.f)+.2*sin(w*2+d.f),d.z+u*arah[1]+.3*sin(f*7+d.f*2))
      q.setFromAxisAngle(e.set(sin(d.f),1,cos(d.f)).normalize(),w*2.4*d.l+d.f)
      const u2=d.s*lembut(0,.08,f)*lembut(1,.92,f);t.setMatrixAt(i,m.compose(p,q,s.setScalar(u2)))
    })
    t.instanceMatrix.needsUpdate=true
  })
  return A
}

/** Jembatan kayu melengkung mengikuti jalur, dengan gawang tinggi dan seutas tali untuk menggantung lentera. */
export function jembatanGantungan(R,J,{lebar=1.25,gawang=[.02,.34,.67,.98],tinggi=2.75,lendut=.28}={}){
  const n=Math.round(J.panjang/.3)
  for(let i=0;i<n;i++){const {p,ry,rz}=J.arah((i+.5)*J.panjang/n);R.di({x:p.x,y:p.y,z:p.z,ry,rz},r=>r.pasang('kayu',papan(lebar,.26,.07,{biji:i%7+30}),{y:-.07,ry:PI/2}))}
  for(let i=0;i<8;i++){const a=J.di(J.panjang*i/8),b=J.di(J.panjang*(i+1)/8),q=J.arah(J.panjang*(i+.5)/8,a.distanceTo(b)/2);for(const s of [-1,1])R.di({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,ry:q.ry,rz:q.rz},r=>r.pasang('kayuGelap',balok(a.distanceTo(b)+.08,.16,.12),{y:-.22,z:s*lebar*.4}))}
  const sisi=(f,s,y)=>{const q=J.arah(J.panjang*f),v=new Vector3(0,y,s*lebar/2).applyAxisAngle(new Vector3(0,1,0),q.ry);return v.add(q.p)}
  // Tiang rendah dan tali pegangan di kedua sisi.
  for(const s of [-1,1]){
    const t=[];for(let i=0;i<=8;i++){const p=sisi(i/8,s,0);R.pasang('kayuTua',tabung(.05,.045,.72,{sisi:7,r:.01}),{x:p.x,y:p.y-.05,z:p.z});t.push([p.x,p.y+.6,p.z])}
    R.pasang('kain',tali(t,{r:.024,sisi:5,ruas:3,kendur:.1}),{warna:'#c9a878'})
  }
  // Gawang dan kaki sampai ke dasar air.
  for(const f of gawang){
    const a=sisi(f,-1,0),b=sisi(f,1,0),q=J.arah(J.panjang*f)
    for(const p of [a,b]){R.pasang('kayuTua',tabung(.075,.06,tinggi+2.6,{sisi:9,r:.02}),{x:p.x,y:p.y-2.5,z:p.z});R.pasang('kuningan',bola(.075,{sisi:10}),{x:p.x,y:p.y+tinggi+.1,z:p.z})}
    R.pasang('kayuGelap',balok(.1,.13,lebar+.3,{serat:'z'}),{x:q.p.x,y:q.p.y+tinggi-.12,z:q.p.z,ry:q.ry})
  }
  // Tinggi tali di atas geladak jembatan pada bagian f dari jalurnya.
  const talinya=f=>{let i=0;while(i<gawang.length-2&&f>gawang[i+1])i++;const u=min(1,max(0,(f-gawang[i])/(gawang[i+1]-gawang[i])));return tinggi-.1-lendut*4*u*(1-u)}
  const t=[];for(let i=0;i<=36;i++){const f=gawang[0]+(gawang.at(-1)-gawang[0])*i/36,p=J.di(J.panjang*f);t.push([p.x,p.y+talinya(f),p.z])}
  R.pasang('kain',tali(t,{r:.022,sisi:5,ruas:1}),{warna:'#e6cfa0'})
  /** Titik gantungan ke-i dari m di talinya. */
  return {gantung(i,m){const f=.02+.96*(i+.62)/(m+.24),p=J.di(J.panjang*f);p.y+=talinya(f);return p},arah:f=>J.arah(J.panjang*f)}
}
