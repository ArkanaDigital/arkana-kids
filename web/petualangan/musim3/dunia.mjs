// Musim 3 · Bengkel Prisma. Bengkel kaca di atas asteroid safir yang melayang di antara nebula jingga dan toska.
// Tiap episode memakai jam, warna dan bentuk ruangnya sendiri. Di sini hanya yang dipakai bersama: langit, batu
// safir berurat terang, kristal, tulisan berderet, dan siluet kawasan lain yang menyala sesudah episodenya selesai.
import {AdditiveBlending,BackSide,BufferGeometry,Color,Euler,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,Quaternion,ShaderMaterial,SphereGeometry,Vector3,mergeGeometries,PlaneGeometry} from '../mesin/tiga.mjs'
import {TAU,batu,bola,bubut,cincin,kotak,kristal,kubah,pahat,perakit,pulau,tabung,tali} from '../mesin/bentuk.mjs'
import {kabutGLSL} from '../mesin/bahan.mjs'
import {tabur,kerikil} from '../mesin/hias.mjs'
import {pengacak} from '../logika.mjs'

const {PI,sin,cos,sqrt,hypot,atan2,min,floor}=Math

/** Planet es besar, penanda musim ini. Letaknya diatur tiap episode supaya terlihat dari kamera tegak. */
export const planetEs=(ubah={})=>({putar:20,angkat:17,jari:58,jenis:'es',warna:['#6fa9d2','#e2f3f8','#3a689c'],udara:'#bfe4ff',biji:2,condong:.35,
  cincin:{dalam:1.5,luar:1.95,warna:'#bcd6ee',miring:.3,guling:.34},...ubah})

export function langitSafir(M,ubah={}){
  return M.aturLangit({zenit:'#0c1138',tengah:'#2c4390',ufuk:'#e2916a',bawah:'#1d2756',lebarUfuk:.2,nebula:['#ff8b52','#27b3ac'],awan:.85,bintang:1.2,biji:4,
    cahayaLangit:1.15,pantulTanah:'#46619e',...ubah,
    matahari:{putar:-72,angkat:28,warna:'#ffe0bd',kuat:3.6,...ubah.matahari},
    kabut:{jauh:.007,rendah:.004,surut:.5,mulai:14,warna:'#4c5296',cahaya:'#ffc79e',...ubah.kabut},
    planet:ubah.planet||[planetEs()]})
}

/**
 * Langit di bawah cakrawala. Bengkel ini melayang, jadi di bawahnya pun ada nebula dan bintang.
 * Digambar tepat sesudah langit, di jarak tak hingga, dalam satu panggilan.
 */
export function jurang(M,{nebula=['#3a56c4','#8a3f86'],kuat=1,bintang=1}={}){
  const m=new ShaderMaterial({side:BackSide,depthTest:false,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
    uniforms:{...M.U,uN1:{value:new Color(nebula[0])},uN2:{value:new Color(nebula[1])},uKuat:{value:kuat},uBintang:{value:bintang}},
    vertexShader:'varying vec3 vA;void main(){vA=position;vec4 p=viewMatrix*vec4(position*380.,0.);gl_Position=projectionMatrix*vec4(p.xyz,1.);}',
    fragmentShader:`precision highp float;varying vec3 vA;uniform sampler2D uDerau;uniform vec3 uN1,uN2;uniform float uKuat,uBintang,uWaktu;
      float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float titik(vec3 d,float s,float batas){vec3 p=d*s,i=floor(p);float h=h3(i);if(h<batas)return 0.;
        float px=max(length(fwidth(d))*s,.001),r=length(fract(p)-.5-(vec3(h3(i+3.),h3(i+5.),h3(i+9.))-.5)*.5),k=(h-batas)/(1.-batas);
        return smoothstep(max(.09+.13*k,px*1.1),0.,r)*(.35+.9*k*k)*(.78+.22*sin(uWaktu*(1.+2.*h3(i+1.))+h*90.));}
      void main(){vec3 d=normalize(vA);float g=smoothstep(-.03,-.3,d.y);if(g<=0.)discard;
        vec2 u=d.xz/(1.-d.y);float a=texture2D(uDerau,u*.42+.13).r,b=texture2D(uDerau,u*.9+a*.35+.4).r,c=texture2D(uDerau,u*2.3-b*.2).g;
        float n=smoothstep(.42,.72,a*.45+b*.4+c*.15),t=smoothstep(.45,.75,b*.55+texture2D(uDerau,u*.6+.7).g*.45);
        vec3 w=(uN1*n+uN2*t*.8)*uKuat*g*(.75+.5*c);
        w+=(titik(d,90.,.974)*vec3(1.,.95,.86)*1.3+titik(d+3.,44.,.986)*vec3(.8,.9,1.)*2.)*g*uBintang;
        gl_FragColor=vec4(w,1.);}`})
  const b=new Mesh(new SphereGeometry(1,24,12,0,TAU,PI*.49,PI*.51),m)
  b.frustumCulled=false;b.renderOrder=-99;b.matrixAutoUpdate=false;b.userData.tanpaPeta=true;b.name='jurang'
  M.adegan.add(b);M.simpanBuang(()=>m.dispose())
  return m.uniforms
}

/** Bongkah safir yang melayang di sekeliling dan di bawah, supaya jarak terasa. Bagian tengah dibiarkan kosong. */
export function sabukBatu(M,{jumlah=44,pusat=[0,0],dalam=19,luar=54,y=[-15,-1],warna=['#3a5596','#2d4680','#4a69ab'],biji=1,boleh=()=>true}={}){
  return tabur(M,{geometri:batu(1,{biji,rincian:2,kasar:.34,datar:.1}),bahan:M.bahan('batuKarang',{warna:'#ffffff',lapuk:[0,.2,0,0],debu:'#9db7e2'}),jumlah,biji:biji+20,bayang:false,nama:'sabuk batu',letak(r){
    const a=r.antara(0,TAU),j=campurKuadrat(dalam,luar,r()),x=pusat[0]+j*sin(a),z=pusat[1]+j*cos(a),h=r.antara(...y)
    return boleh(x,z,h)?{x,y:h,z,s:r.antara(.35,1)*(.5+j*.045),sy:r.antara(.6,1),rx:r()*6,ry:r()*6,warna:r.pilih(warna)}:null
  }})
}
const campurKuadrat=(a,b,k)=>sqrt(a*a+(b*b-a*a)*k)

/** Papan angka yang tetap terbaca di malam hari: marmer yang sedikit bercahaya dari dalam. */
export const PLAT={warna:'#f6ecd6',bahan:{pancar:'#ffe9c4',terang:.42,lapuk:[0,0,0,0]}}

/** Rupa benda khusus musim ini. Dipanggil sekali sebelum kawasannya dibangun. */
export function daftarRupa(M){
  // Peti kode: peti logam biru dengan jendela prisma yang menyala.
  M.benda.daftarkan('petikode',R=>{
    R.pasang('cat',kotak(.58,.4,.44,{r:.05}),{warna:'#2f6fa8'})
    for(const y of [.03,.33])R.pasang('kuninganTempa',kotak(.62,.05,.48,{r:.018}),{y})
    for(const x of [-.235,.235])R.pasang('kuninganTempa',kotak(.06,.42,.47,{r:.018}),{x})
    R.pasang('kayuGelap',kotak(.3,.25,.03,{r:.02}),{y:.08,z:.215,warna:'#152040'})
    R.pasang('lampu',pahat([[-.105,0],[.105,0],[0,.18]],.03,{r:.006}),{y:.11,z:.232,bahan:{warna:'#ffdf9c',pancar:'#ffb04a',terang:2.4}})
    R.pasang('kuningan',tali([[-.13,.38,0],[-.1,.5,0],[.1,.5,0],[.13,.38,0]],{r:.02,sisi:6,ruas:12}))
    return null
  })
  // Kaca E20: sekeping, sepuluh keping yang bertumpuk, dan seratus keping berjajar sepuluh kali sepuluh.
  for(const n of Object.keys(kaca))M.benda.daftarkan(n,R=>{kaca[n](R);return null})
  // Baki memperlihatkan isinya sendiri. corak: jenis kaca dan banyaknya, misalnya 'batang4'.
  M.benda.daftarkan('baki',(R,b)=>{
    const [,isi,n]=/^(\D+)(\d+)$/.exec(b.corak)||[0,'sel',1],s={kubus:.62,batang:.5,sel:.62}[isi],j={kubus:.42,batang:.155,sel:.19}[isi],baris=isi==='sel'&&n>4?2:1,k=Math.ceil(n/baris)
    R.pasang('kayu',kotak(.9,.07,.56,{r:.02}),{warna:'#a8683c'})
    for(const x of [-1,1])R.pasang('kuningan',kotak(.05,.15,.58,{r:.015}),{x:x*.44})
    for(const z of [-1,1])R.pasang('kayu',kotak(.86,.12,.045,{r:.015}),{z:z*.265,warna:'#8b5230'})
    for(let i=0;i<n;i++)R.di({x:(i%k-(k-1)/2)*j,z:baris>1?(floor(i/k)-.5)*.24:0,y:.07,s},r=>kaca[isi](r))
    R.pasang('marmer',kotak(.86,.23,.02,{r:.008}),{z:.302,...PLAT});return [0,.115,.33,0,-.11,.19,.82]
  })
  // Peti kiriman di panel stok, dengan pelat angka yang lebar.
  M.benda.daftarkan('kiriman',R=>{
    R.pasang('cat',kotak(.8,.5,.46,{r:.05}),{warna:'#2f6a94'})
    for(const y of [.02,.42])R.pasang('kuninganTempa',kotak(.84,.06,.5,{r:.02}),{y})
    for(const x of [-.2,.2])R.di({x,y:.5,s:.42},r=>kaca.kubus(r))
    R.pasang('marmer',kotak(.76,.24,.02,{r:.008}),{y:.15,z:.244,...PLAT});return [0,.27,.272,0,-.11,.2,.72]
  })
  // Alat pemoles E22 dengan label harga di depan: bantalan bulat, kain lipat, sikat.
  M.benda.daftarkan('bantalan',R=>{
    R.pasang('kain',tabung(.28,.28,.15,{sisi:26,r:.05}).rotateX(PI/2),{y:.3,z:-.075,warna:'#fff0cf'});R.pasang('kuninganTempa',tabung(.1,.1,.21,{sisi:18}).rotateX(PI/2),{y:.36,z:-.1})
    return [0,.1,.17,0,0,.21,.86]
  })
  M.benda.daftarkan('kain',R=>{for(let i=0;i<4;i++)R.pasang('kain',kotak(.56-.02*i,.1,.36,{r:.045}),{y:i*.095,warna:i%2?'#8fd8e6':'#5fb4d6'});return [0,.14,.21,0,0,.21,.86]})
  M.benda.daftarkan('sikat',R=>{R.pasang('kayu',kotak(.58,.12,.24,{r:.05}),{y:.24,warna:'#b06a3c'});for(let i=0;i<7;i++)R.pasang('kain',kotak(.062,.25,.19,{r:.02}),{x:(i-3)*.074,warna:i%2?'#f3d9a0':'#e6c27c'});return [0,.14,.15,0,0,.21,.86]})
  // Cakram berpintu E23. Pintunya digambar dunia di atas muka cakram, karena jumlah yang terbuka berubah-ubah.
  M.benda.daftarkan('cakram',R=>{
    R.pasang('kuninganTempa',cincin(.8,.075,{sisi:52,ruas:10}).rotateX(PI/2),{y:.84});R.pasang('polos',tabung(.78,.78,.05,{sisi:44}).rotateX(PI/2),{y:.84,z:-.06,warna:'#1b2550'});R.pasang('kuningan',tabung(.13,.13,.14,{sisi:18}).rotateX(PI/2),{y:.84,z:.03})
    return [0,.02,.2,0,0,.23,.86]
  })
  // Potongan lensa: juring dengan titik berat di pusat bendanya, sudut tengahnya menghadap ke belakang.
  M.benda.daftarkan('potongan',(R,b)=>{
    const a=b.nilai/120*TAU,pusat=.667*sin(a/2)/(a/2),c=a<2?Math.max(pusat,.93):pusat,n=Math.max(3,Math.ceil(a/.12)),t=a<6.2?[[0,.02-c]]:[]
    for(let i=0;i<=n;i++){const q=PI/2-a/2+a*i/n;t.push([.97*cos(q),.97*sin(q)-c])}
    R.pasang('es',pahat(t,.09,{rebah:true,r:.02}),{warna:['#a9e6ff','#ffd9a0','#c9b8ff','#a8f0c8','#ffb9b0'][b.nilai%7%5],bahan:{...BENING,lapuk:[0,0,0,0]}})
    return [0,.105,c-pusat,0,-PI/2,.3,Math.min(.62,1.15*sin(Math.min(a,PI)/2))]
  })
  // Pita bingkai E24 berdiri di sisi panjangnya, jadi panjangnya terbaca dari depan. Satu satuan dunia berarti satu meter.
  M.benda.daftarkan('pita',(R,b)=>{
    const l=(b.panjang??b.nilai/50)*.5
    R.pasang('mainan',kotak(l-.012,.22,.08,{r:.012}),{warna:{merah:'#d9534a',biru:'#3f86d8',kuning:'#f0b63c',hijau:'#3fae78',jingga:'#ee8a3a',ungu:'#8d6bd0'}[b.warna]||'#2fa7b8'});for(const s of [-1,1])R.pasang('kuninganTempa',kotak(.026,.24,.095,{r:.006}),{x:s*(l/2-.014)})
    return [0,.11,.046,0,0,.18,Math.max(l-.06,.42)]
  })
}
/** Tiga bentuk kaca yang nilainya sepuluh kali lipat dari yang sebelumnya. Semuanya berdiri di y=0. */
const BENING={kasar:.24,pancar:'#2a9fd0',terang:.2,tembus:'#58c8e6',lapuk:[0,0,0,0]}
const kaca={
  sel(R){R.pasang('es',bubut([[0,0],[.17,0],[.19,.03],[.19,.1],[.17,.13],[0,.13]],{sisi:12}),{warna:'#c9f6f2',bahan:BENING})},
  batang(R){R.pasang('es',bubut([[0,0],...Array.from({length:10},(_,i)=>[[.12,i*.088],[.148,i*.088+.02],[.148,i*.088+.068],[.12,i*.088+.088]]).flat(),[0,.88]],{sisi:10}),{warna:'#86dcef',bahan:BENING})},
  kubus(R){
    R.pasang('es',kotak(.66,.66,.66,{r:.03}),{warna:'#4fa9e6',bahan:BENING})
    for(let i=1;i<10;i++)for(const [ry,rx] of [[0,0],[PI/2,0],[-PI/2,0],[0,-PI/2]])R.di({y:.33,ry,rx},r=>{
      r.pasang('es',kotak(.62,.011,.012,{r:0}),{y:(i-5)*.063-.0055,z:.328,warna:'#bdeefb',bahan:BENING});r.pasang('es',kotak(.011,.62,.012,{r:0}),{x:(i-5)*.063,y:-.31,z:.328,warna:'#bdeefb',bahan:BENING})
    })
  }
}
/** Tumpukan kaca hiasan di luar percobaan: tiga gambar saja, berapa pun banyaknya. letak: {kubus:[[x,y,z]…],…}. */
export function tumpukanKaca(M,{sel=40,batang=40,kubus=10,s=1}={}){
  const g=new Group(),m=Object.fromEntries(Object.entries({sel,batang,kubus}).map(([n,k])=>[n,kembar(M,cetak(M,kaca[n]),k,{induk:g,nama:'kaca '+n})]))
  M.adegan.add(g)
  return {g,isi(letak){for(const [n,k] of Object.entries(m)){const l=letak[n]||[];k.count=min(l.length,k.instanceMatrix.count);k.visible=k.count>0;l.slice(0,k.count).forEach(([x,y,z,t=s],i)=>k.letak(i,{x,y,z,s:t}))}}}
}

/** Urat terang di dalam batu safir: garis tipis yang bernapas pelan, digambar di atas permukaan yang sama. */
export function bahanUrat(M,{warna='#69c9ff',kuat=.9,skala=.075,tebal=.035}={}){
  const m=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-1.5,
    uniforms:{...M.U,uWarna:{value:new Color(warna)},uKuat:{value:kuat},uSkalaUrat:{value:skala},uTebal:{value:tebal}},
    vertexShader:'varying vec3 vDunia,vN;void main(){vec4 p=modelMatrix*vec4(position,1.);vDunia=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying vec3 vDunia,vN;uniform sampler2D uDerau;uniform vec3 uWarna;uniform float uKuat,uSkalaUrat,uTebal;${kabutGLSL}
      float urat(vec2 u){vec4 a=texture2D(uDerau,u),b=texture2D(uDerau,u*3.1+.3);float d=abs(a.r-.5+.14*(b.g-.5)),z=smoothstep(.42,.62,a.g);return (smoothstep(uTebal,0.,d)+.3*smoothstep(uTebal*5.,0.,d))*z;}
      void main(){vec3 n=abs(normalize(vN));n/=n.x+n.y+n.z;vec3 q=vDunia*uSkalaUrat;
        float a=urat(q.xz+q.y*.4)*n.y+urat(q.xy+.7)*n.z+urat(q.zy+.3)*n.x;vec4 k=kabut(vDunia,cameraPosition);
        gl_FragColor=vec4(uWarna*a*uKuat*(.8+.2*sin(uWaktu*.6+vDunia.x*.4+vDunia.z*.3))*(1.-k.a),1.);}`})
  M.simpanBuang(()=>m.dispose())
  return m
}

/** Daratan safir. Kembalikan pulau beserta `di(x,z)`: tinggi permukaan dalam koordinat dunia, -9 di luar tepinya. */
export function asteroid(M,R,{x=0,y=0,z=0,jari=12,biji=1,urat=.9,atas='#3d5d9f',tebing='#2d4786',...o}={}){
  const I=pulau(jari,{biji,dalam:jari*.75,tepi:.2,gelombang:.2,...o}),g=mergeGeometries([I.atas,I.tebing].map(q=>q.clone()))
  R.pasang('batu',I.atas,{x,y,z,warna:atas,bahan:{lapuk:[0,.45,0,.5],debu:'#9db7e2',skala:.2}})
  R.pasang('batuKarang',I.tebing,{x,y,z,warna:tebing,bahan:{lapuk:[0,.15,0,.7],debu:'#7f9fd6'}})
  if(urat){
    const m=new Mesh(g,bahanUrat(M,{kuat:urat}))
    m.position.set(x,y,z);m.userData.tanpaPeta=true;m.layers.set(1);m.renderOrder=1;m.updateMatrix();m.matrixAutoUpdate=false;m.name='urat safir'
    M.adegan.add(m)
  }
  I.di=(a,b)=>hypot(a-x,b-z)<I.batas(atan2(b-z,a-x))*.97?y+I.tinggi(a-x,b-z):-9
  return I
}

/** Serumpun kristal tegak dengan satu yang paling besar. Sudut puncaknya selalu sama, besarnya berbeda. */
export function gugusKristal(R,{jumlah=5,tinggi=1.3,biji=1,sebar=.36,warna=['#3f78e0','#69a4f2','#2f5cc0'],pancar='#2a5fd4',terang=.45,...letak}={}){
  const rng=pengacak(biji*37+9)
  R.di(letak,r=>{for(let i=0;i<jumlah;i++){
    const a=i*2.4+rng()*.5,j=i?tinggi*sebar*(.45+.55*sqrt(i/jumlah)):0,t=tinggi*(i?rng.antara(.34,.72):1)
    r.pasang('es',kristal(t*.19,t,{biji:biji*7+i}),{x:j*cos(a),z:j*sin(a),y:-.07,rz:i?-.42*cos(a):0,rx:i?.42*sin(a):0,warna:rng.pilih(warna),bahan:{pancar,terang,kasar:.5,lapuk:[0,0,0,0]}})
  }})
}

/** Kristal kecil bertaburan di permukaan batu, satu panggilan gambar. */
export function kristalan(M,{jumlah=120,luas,tinggi,boleh=()=>true,besar=1,biji=3,warna=['#4f86ea','#7fb6ff','#3568cc','#5fd0d8'],pancar='#2f6be0',terang=.55}){
  return tabur(M,{geometri:kristal(.085,.4,{biji}),bahan:M.bahan('es',{warna:'#ffffff',pancar,terang,kasar:.5,lapuk:[0,0,0,0]}),jumlah,biji,bayang:M.mutu.nama!=='hemat',nama:'kristal kecil',letak(r){
    const [x0,z0,x1,z1]=luas,x=r.antara(x0,x1),z=r.antara(z0,z1),y=tinggi(x,z)
    return y>-8&&boleh(x,z)?{x,y:y-.03,z,s:besar*r.antara(.5,1.5),sy:r.antara(.8,1.5),rx:r.antara(-.4,.4),rz:r.antara(-.4,.4),warna:r.pilih(warna)}:null
  }})
}

/** Rusuk kuningan dari titik ke titik pada bidang xy setempat, dengan simpul di kedua ujungnya. */
export function rusuk(R,titik,{r=.05,bahan='kuningan',ruas=20,simpul=true,...letak}={}){
  R.di(letak,q=>{
    q.pasang(bahan,tali(titik,{r,sisi:6,ruas}))
    if(simpul)for(const t of [titik[0],titik.at(-1)])q.pasang('kuninganTempa',bola(r*2,{sisi:8}),{x:t[0],y:t[1]-r*2,z:t[2]||0})
  })
}

/** Rakit satu benda berbahan tunggal lalu ambil geometri dan bahannya, untuk dipakai `kembar`. */
export const cetak=(M,isi)=>{const R=perakit(M,{ao:false});isi(R);const [m]=R.jadi(null);return [m.geometry,m.material]}

/** Beberapa benda kembar yang bergerak sendiri-sendiri dalam satu panggilan gambar: letak(i,{x,y,z,rx,ry,rz,s}). */
export function kembar(M,[geometri,bahan],n,{bayang=true,warna,induk=M.adegan,nama='kembar'}={}){
  const m=new InstancedMesh(geometri,bahan,n),x=new Matrix4(),q=new Quaternion(),e=new Euler(),p=new Vector3(),u=new Vector3()
  m.castShadow=bayang;m.receiveShadow=true;m.name=nama
  m.letak=(i,{x:a=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,sx=s,sy=s,sz=s,urut='YXZ'}={})=>{
    m.setMatrixAt(i,x.compose(p.set(a,y,z),q.setFromEuler(e.set(rx,ry,rz,urut)),u.set(sx,sy,sz)))
    m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()
  }
  for(let i=0;i<n;i++){m.letak(i);if(warna)m.setColorAt(i,new Color(warna[i%warna.length]))}
  induk.add(m)
  return m
}

/** Koordinat setempat ke dunia untuk benda yang berdiri di (cx,cz) dan diputar `ry` derajat. */
export const dari=(cx,cz,ry=0,cy=0)=>{const c=cos(ry*PI/180),s=sin(ry*PI/180);return (x,y,z)=>[cx+x*c+z*s,cy+y,cz-x*s+z*c]}

/**
 * Banyak tulisan pendek dalam satu gambar, misalnya nomor di sepanjang rel. letak: [[x,y,z,ry,rx],…] derajat.
 * Kembalikan mesh biasa. Isinya tetap, jadi pakai M.angka.tulisan untuk angka yang berubah.
 */
export function deretTulisan(M,teks,letak,{tinggi=.2,warna='#fff1cf',terang=1}={}){
  const m=M.angka.tulisan(teks.join('\n'),{tinggi,warna,terang}),c=m.material.uniforms.uT.value.image,T=96,l=c.width/T*tinggi/2,t=.59*tinggi,p=[],uv=[],idx=[]
  const e=new Euler(),q=new Quaternion(),v=new Vector3()
  letak.forEach(([x,y,z,ry=0,rx=0],i)=>{
    q.setFromEuler(e.set(rx*PI/180,ry*PI/180,0,'YXZ'))
    const a=1-(1.18*i+.09)*T/c.height,b=1-Math.min(1,(1.18*(i+1)+.09)*T/c.height)
    for(const [u,w,U,V] of [[-l,-t,0,b],[l,-t,1,b],[-l,t,0,a],[l,t,1,a]]){v.set(u,w,0).applyQuaternion(q);p.push(v.x+x,v.y+y,v.z+z);uv.push(U,V)}
    idx.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)
  })
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx)
  m.geometry=g;m.scale.set(1,1,1)
  return m
}

/**
 * Kawasan lain musim ini di kejauhan. letak: {E19:[x,y,z,s,ry],…}. Yang episodenya sudah selesai menyala.
 * Menara keempat (E24) selalu ada di suatu tempat: ke sanalah perjalanan musim ini menuju.
 */
export function kejauhan(M,{selesai,letak}){
  const S=perakit(M,{ao:false}),I=pulau(3.4,{biji:11,dalam:4.4,cincinan:7,sisi:26,tinggi:()=>.2})
  const nyala=(r,ya,g,o)=>r.pasang(ya?'lampu':'lampuMati',g,{...o,bahan:{terang:ya?2.4:0,tanpaBayang:true}})
  const bentuk={
    E19(r,ya){r.pasang('kayuGelap',kotak(5,1.7,.8),{y:.3});for(let i=0;i<5;i++)nyala(r,ya,kotak(.72,1.2,.05,{r:0}),{x:-1.9+i*.95,y:.5,z:.42});r.pasang('kuningan',kotak(5.3,.12,1),{y:2})},
    E20(r,ya){r.pasang('kaca',bubut([[1.5,0],[1.5,.4],[1.05,1.15],[0,1.5]],{sisi:18}),{y:.3,sz:.8,bahan:{tanpaBayang:true}});for(let i=0;i<4;i++)r.pasang('kuningan',cincin(1.5,.05,{sisi:18,ruas:5,busur:PI}).rotateX(PI/2),{x:-1.2+i*.8,y:.3,ry:PI/2});r.pasang('bata',tabung(.3,.22,2.4,{sisi:9}),{x:1.8,y:.2,warna:'#7f8fc4'});nyala(r,ya,tabung(.18,.14,.2,{sisi:8}),{x:1.8,y:2.55})},
    E21(r,ya){r.pasang('batu',tabung(1.7,1.6,1,{sisi:18}),{y:.2,warna:'#5570ae'});r.pasang('genteng',kubah(1.55,1.7,{sisi:18}),{y:1.2,warna:'#3f63b4'});nyala(r,ya,cincin(1.68,.07,{sisi:24,ruas:5}),{y:1.05})},
    E22(r,ya){r.pasang('marmer',kotak(3.4,.25,2.2),{y:.15});r.pasang('kain',kotak(2.6,.08,1.5),{y:1.75,rx:.2,warna:'#f0a45c'});for(const x of [-1.2,1.2])r.pasang('kuningan',tabung(.05,.05,1.6,{sisi:6}),{x,y:.3});nyala(r,ya,kotak(2,.5,.1),{y:.7,z:-.3})},
    E23(r,ya){gugusKristal(r,{y:.2,tinggi:2.9,jumlah:7,biji:5,terang:ya?1:.2});gugusKristal(r,{x:1.7,z:.5,y:.2,tinggi:1.6,jumlah:4,biji:8,terang:ya?1:.2})},
    E24(r,ya){
      r.pasang('batu',bubut([[1.1,0],[.8,1.4],[.56,4.6],[.52,5.2]],{sisi:16}),{y:.1,warna:'#6f8ac6'})
      for(const y of [1.6,3.4])r.pasang('kuningan',cincin(y<2?.8:.67,.06,{sisi:18,ruas:5}),{y})
      r.pasang('marmer',tabung(.95,1,.18,{sisi:18}),{y:5.2});r.pasang('kuningan',cincin(.62,.09,{sisi:24,ruas:6}).rotateX(PI/2),{y:5.5})
      nyala(r,ya,bola(.5,{sisi:16}).scale(1,1,.35),{y:5.62})
    }
  }
  for(const [id,[x,y,z,s=1,ry=0]] of Object.entries(letak))S.di({x,y,z,s,ry:ry*PI/180},r=>{
    r.pasang('batu',I.atas,{warna:'#3b5a9b',bahan:{lapuk:[0,.4,0,0],debu:'#9db7e2'}});r.pasang('batuKarang',I.tebing,{warna:'#2b4582',bahan:{lapuk:[0,0,0,0]}})
    bentuk[id](r,selesai(id))
  })
  return S.jadi(M.adegan,{nama:'kejauhan',bayang:false})
}
export {TAU}

/** Alam di sekeliling satu kawasan: langit, jurang bintang, asteroid, kristal liar, sabuk batu, dan siluet kawasan lain. */
export function alam(M,R,{selesai,langit,nebula,pulau,gugus=[],luas=[-16,-18,22,14],boleh=()=>true,kristal=120,warnaKristal,kerikilan=['#5a72b4','#6f86c8','#4d62a2'],sabuk={},jauh={}}){
  langitSafir(M,langit);jurang(M,nebula)
  const I=asteroid(M,R,pulau)
  for(const [x,z,s,b] of gugus)gugusKristal(R,{x,z,y:I.di(x,z)-.05,tinggi:s,biji:b})
  M.adegan.add(kristalan(M,{jumlah:kristal,luas,tinggi:I.di,boleh,...warnaKristal&&{warna:warnaKristal}}),kerikil(M,{jumlah:140,luas,tinggi:I.di,boleh:(x,z)=>I.di(x,z)>-8&&boleh(x,z),warna:kerikilan}))
  const batu=sabukBatu(M,sabuk);if(batu?.isObject3D&&!batu.parent)M.adegan.add(batu)
  kejauhan(M,{selesai,letak:jauh})
  return I
}

/** Pelataran bundar bertepi marmer dengan permukaan tepat di y. */
export function pelataran(R,x,z,r,{y=0,bahan='ubin',warna,opsi={},tebal=.7,tepi='#d3dcf2',alas='#4a63a6',sisi=48}={}){
  R.pasang('batu',tabung(r+.3,r+.12,tebal,{sisi,r:.04}),{x,z,y:y-tebal-.07,warna:alas,bahan:{lapuk:[0,.15,0,.7]}})
  R.pasang('marmer',cincin(r+.02,.1,{sisi:sisi+8,ruas:6}),{x,z,y:y-.07,warna:tepi})
  R.pasang(bahan,tabung(r,r,.07,{sisi,r:0}),{x,z,y:y-.07,...warna&&{warna},bahan:opsi})
}

/** Papan tulisan marmer berbingkai kuningan, terbaca juga di tempat gelap. `di` titik tengahnya. */
export function papanAngka(M,teks,{di,ry=0,rx=0,l=1.2,t=.42,tinggi=.26,tinta='#23303f',induk=M.adegan}){
  const g=new Group(),R=perakit(M,{ao:false})
  R.pasang('marmer',kotak(l,t,.05,{r:.018}),{y:-t/2,...PLAT});R.pasang('kuningan',kotak(l+.1,t+.1,.035,{r:.018}),{y:-t/2-.05,z:-.025})
  R.jadi(g,{nama:'papan angka',diam:false})
  const h=M.angka.tulisan(String(teks),{tinggi,warna:tinta,maks:l-.12});h.position.z=.04;g.add(h)
  g.position.set(...di);g.rotation.set(rx,ry,0,'YXZ');induk.add(g)
  return {g,ganti:x=>h.ganti(String(x)),warna:w=>h.aturWarna?.(w)}
}

/** Angka di poros roda putar. Ditempel pada babak, jadi hilang bersama alatnya. */
export function angkaRoda(M,P,di,ry=0){
  const g=new Group(),h=M.angka.tulisan('0',{tinggi:.34,warna:'#23303f',maks:.44})
  h.position.z=.07;g.add(new Mesh(...cetak(M,r=>r.pasang('marmer',tabung(.27,.27,.05,{sisi:28}).rotateX(PI/2),PLAT))),h);g.position.set(...di);g.rotation.y=ry;P.grup.add(g);return h
}

/** Berkas matahari yang masuk lewat bukaan: [x,y,z,panjang,lebar]. */
export function berkasMatahari(M,{putar,angkat},daftar,{warna='#ffc37a',kuat=.2}={}){
  const a=putar*PI/180,b=angkat*PI/180,arah=new Vector3(-sin(a)*cos(b),-sin(b),cos(a)*cos(b))
  const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),arah),geo=mergeGeometries([new PlaneGeometry(1,1),new PlaneGeometry(1,1).rotateY(PI/2)]),bahan=M.pendar({warna,kuat,pola:'sinar'})
  for(const [x,y,z,panjang,lebar] of daftar){const m=new Mesh(geo,bahan);m.quaternion.copy(q);m.scale.set(lebar,panjang,lebar);m.position.set(x,y,z).addScaledVector(arah,panjang/2);m.renderOrder=6;m.userData.tanpaPeta=true;m.layers.set(1);M.adegan.add(m)}
  return arah
}

export default async function bangun(M,ctx){
  const nomor=ctx.episode.slice(1)
  daftarRupa(M)
  const kawasan=await import(`./dunia/e${nomor}.mjs`)
  return kawasan.default(M,ctx)
}
