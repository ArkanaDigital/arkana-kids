// Perabot khusus musim Kota Balok: deret lampu yang murah, jalur rel melengkung, kereta kayu, titian, dan
// salinan pajangan supaya benda anak tetap terlihat di antara dua percobaan.
import {AdditiveBlending,Color,DoubleSide,DynamicDrawUsage,Euler,Group,InstancedBufferAttribute,InstancedMesh,Matrix4,Mesh,
  PlaneGeometry,Quaternion,ShaderMaterial,Vector3} from '../mesin/tiga.mjs'
import {kabutGLSL} from '../mesin/bahan.mjs'
import {TAU,bintang,bola,bubut,cincin,kotak,lengkungan,lengkungProfil,pahat,papan,perakit,tabung,tali,titikBintang,uvKotak} from '../mesin/bentuk.mjs'
import {warnaBenda} from '../mesin/benda.mjs'

const {PI,sin,cos,abs,min,max,hypot,atan2,ceil}=Math
export const rad=PI/180
/** Balok bertepi serong yang ringan: 28 segitiga, sedangkan kotak bertepi bulat 108. Untuk benda yang jumlahnya banyak. */
export const balok=(l,t,d,{r=.02,serat='x'}={})=>uvKotak(pahat([[-l/2,-d/2],[l/2,-d/2],[l/2,d/2],[-l/2,d/2]],t,{r,ruas:1,rebah:true}),serat)
/** Kaca lentera yang pas dengan lentera(R,{nyala:null}). */
export const kacaLentera=()=>bubut(lengkungProfil([[.1,0],[.15,.1],[.15,.32],[.12,.43]],8),{sisi:10})

/**
 * Puluhan lampu dengan dua atau tiga panggilan gambar. Tiap lampu punya terang sendiri.
 * letak:[{x,y,z,rx,ry,rz,s,warna}] dalam koordinat `induk`. `halo` jari-jari pendar yang menghadap kamera,
 * `lantai:[geser z,y,jari]` jejak cahaya di tanah di depan tiap lampu.
 * -> {nilai,pasang(i,n),atur(i,n,{detik,tunda}),hingga(n,{detik,jeda}),denyut(i),titik(i)}
 */
export function deretLampu(M,{geometri,letak,warna='#ffedc4',pancar='#ffb052',terang=2.5,halo=.5,kuat=.5,lantai=null,induk=M.adegan,nama='deret lampu'}){
  const n=letak.length,q=new Quaternion(),e=new Euler(),nilai=new Float32Array(n),rona=new Float32Array(n*3),c=new Color(),w=x=>({value:new Color(x)})
  const matriks=letak.map((l,i)=>{c.set(l.warna||'#ffffff');rona.set([c.r,c.g,c.b],i*3);return new Matrix4().compose(new Vector3(l.x,l.y,l.z),q.setFromEuler(e.set(l.rx||0,l.ry||0,l.rz||0,'YXZ')).clone(),new Vector3().setScalar(l.s||1))})
  const atr=new InstancedBufferAttribute(nilai,1).setUsage(DynamicDrawUsage),warnai=new InstancedBufferAttribute(rona,3)
  const datar='vec4 d=modelMatrix*instanceMatrix*vec4(position,1.);vDunia=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;'
  function lapis(g,{u={},vs=datar,fs,urut,tambah=false,jari=0}){
    g=g.clone();g.setAttribute('nyala',atr);g.setAttribute('rona',warnai)
    const b=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,...(tambah?{blending:AdditiveBlending}:{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),uniforms:{...M.U,...u},
      vertexShader:`attribute float nyala;attribute vec3 rona;varying float vA;varying vec3 vDunia,vP,vR;varying vec2 vUv;uniform float uWaktu,uJari;uniform vec3 uTengah;
        void main(){vA=nyala*(1.+.035*sin(uWaktu*5.3+float(gl_InstanceID)*2.1));vR=rona;vP=position;vUv=uv;${vs}}`,
      fragmentShader:`precision highp float;varying float vA;varying vec3 vDunia,vP,vR;varying vec2 vUv;uniform vec3 uWarna,uPancar,uTengah,uBesar;uniform float uKuat;${kabutGLSL}
        void main(){if(vA<.004)discard;${fs}}`})
    const x=new InstancedMesh(g,b,n)
    matriks.forEach((k,i)=>x.setMatrixAt(i,k))
    x.computeBoundingSphere();x.boundingSphere.radius+=jari
    x.castShadow=x.receiveShadow=false;x.renderOrder=urut;x.userData.tanpaPeta=true;x.name=nama
    induk.add(x)
    M.simpanBuang(()=>{b.dispose();g.dispose()})
    return x
  }
  geometri.computeBoundingBox()
  const tengah=geometri.boundingBox.getCenter(new Vector3()),besar=geometri.boundingBox.getSize(new Vector3()).multiplyScalar(.5).max(new Vector3(.04,.04,.04))
  const u={uWarna:w(warna),uPancar:w(pancar),uTengah:{value:tengah},uBesar:{value:besar},uJari:{value:halo}}
  const isi=[lapis(geometri,{urut:4,u:{...u,uKuat:{value:terang}},
    fs:'vec3 p=(vP-uTengah)/uBesar;float k=exp(-dot(p,p)*1.1);vec4 f=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(mix(uPancar,uWarna,k)*vR*uKuat*(.5+.8*k)*vA,f.rgb,f.a),clamp(vA*2.,0.,1.));'})]
  if(halo)isi.push(lapis(new PlaneGeometry(2,2),{urut:7,tambah:true,jari:halo,u:{...u,uKuat:{value:kuat}},
    vs:'vec4 d=modelMatrix*instanceMatrix*vec4(uTengah,1.);vDunia=d.xyz;vec4 v=viewMatrix*d;v.xy+=position.xy*uJari*length(instanceMatrix[0].xyz);v.z+=.12;gl_Position=projectionMatrix*v;',
    fs:'float a=pow(max(0.,1.-length(vP.xy)),2.2);gl_FragColor=vec4(uPancar*vR*uKuat*a*vA*(1.-kabut(vDunia,cameraPosition).a),1.);'}))
  if(lantai)isi.push(lapis(new PlaneGeometry(2,2).rotateX(-PI/2).scale(lantai[2],1,lantai[2]*1.25).translate(0,lantai[1],lantai[0]),{urut:1,tambah:true,u:{...u,uKuat:{value:.34}},
    fs:'float a=pow(max(0.,1.-length(vUv*2.-1.)),1.8);gl_FragColor=vec4(uPancar*vR*uKuat*a*vA*(1.-kabut(vDunia,cameraPosition).a),1.);'}))
  const kunci=letak.map(()=>({})),tuju=new Float32Array(n)
  const L={jumlah:n,nilai,isi,
    pasang(i,v){nilai[i]=v;atr.needsUpdate=true;M.bangun(.2)},
    /** Lampu yang baru menyala berkedip sekali seperti sumbu yang baru dapat api. */
    atur(i,v,{detik=.45,tunda=0}={}){
      if(!detik){M.gerak.hentikan(kunci[i]);tuju[i]=v;L.pasang(i,v);return Promise.resolve(true)}
      if(tuju[i]===v)return Promise.resolve(true)
      tuju[i]=v
      let a=null
      return M.gerak.dari(detik,(_,t)=>{a??=nilai[i];L.pasang(i,v>a?a+(v-a)*min(1,t*1.5)*(t<.62?1-.45*sin(t*22)**2:1)+.35*v*sin(t*PI)*(t>.62?1:0):a+(v-a)*t)},{ease:'rata',tunda,atas:kunci[i]}).then(ya=>{if(ya)L.pasang(i,v);return ya})
    },
    /** Nyalakan n lampu pertama dan padamkan sisanya, berurutan dari yang terdekat dengan ujung nyala. */
    hingga(n1,{detik=.45,jeda=.08,tunda=0}={}){
      const kini=tuju.reduce((s,x)=>s+(x>0?1:0),0)
      for(let i=0;i<n;i++)L.atur(i,i<n1?1:0,{detik,tunda:detik?tunda+jeda*(n1>kini?max(0,i-kini):max(0,kini-1-i)):0})
      return M.gerak.jeda(detik?tunda+detik+jeda*abs(n1-kini):0)
    },
    denyut(i,kali=1){const a=tuju[i];return M.gerak.dari(.45*kali,(_,t)=>L.pasang(i,a*(1+.9*abs(sin(t*PI*kali)))),{ease:'rata',atas:kunci[i]}).then(()=>L.pasang(i,a))},
    titik:i=>tengah.clone().applyMatrix4(matriks[i]).applyMatrix4(induk.matrixWorld)}
  return L
}

/** Busur mendatar menjadi deretan titik. Sudut dalam radian, 0 ke +x, 90 derajat ke +z. */
export const busur=(x,z,r,a0,a1,y,n=ceil(abs(a1-a0)*r/.4))=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [x+r*cos(a),typeof y==='function'?y(i/n):y,z+r*sin(a)]})
/** Jalur dengan panjang busur yang diketahui. di(s) titiknya, taruh(objek,s,b) menaruh kendaraan pada dua asnya. */
export function buatJalur(titik){
  const p=titik.map(t=>new Vector3(...t)),s=[0],A=new Vector3(),B=new Vector3()
  for(let i=1;i<p.length;i++)s.push(s[i-1]+p[i].distanceTo(p[i-1]))
  const J={p,s,panjang:s.at(-1),
    di(x,ke=new Vector3()){let i=1;while(i<p.length-1&&s[i]<x)i++;return ke.copy(p[i-1]).addScaledVector(A.copy(p[i]).sub(p[i-1]),(x-s[i-1])/(s[i]-s[i-1]||1))},
    arah(x,b=.2){const a=J.di(x-b),c=J.di(x+b);return {p:J.di(x),ry:-atan2(c.z-a.z,c.x-a.x),rz:atan2(c.y-a.y,hypot(c.x-a.x,c.z-a.z))}},
    taruh(o,x,b=1){J.di(x-b,o.position);B.copy(o.position);J.di(x+b,o.position);const dx=o.position.x-B.x,dy=o.position.y-B.y,dz=o.position.z-B.z
      o.position.add(B).multiplyScalar(.5);o.rotation.set(0,-atan2(dz,dx),atan2(dy,hypot(dx,dz)),'YXZ');return o}}
  return J
}
/** Rel di atas bantalan, mengikuti jalur. Ketinggian jalur adalah muka atas relnya. */
export function relJalur(R,J,s0,s1,{lebar=.86,ruas=.62,jarak=.42,bahan='kayuTua',batang=true}={}){
  const n=max(1,Math.round((s1-s0)/jarak)),m=max(1,Math.round((s1-s0)/ruas))
  for(let i=0;i<n;i++){const {p,ry,rz}=J.arah(s0+(i+.5)*(s1-s0)/n);R.di({x:p.x,y:p.y,z:p.z,ry,rz},r=>r.pasang(bahan,balok(lebar+.36+.06*sin(i*2.4),.09,.17+.02*sin(i*1.7),{r:.014}),{y:-.16,ry:PI/2+.02*sin(i*3.1)}))}
  if(batang)for(let i=0;i<m;i++){
    const a=J.di(s0+i*(s1-s0)/m),b=J.di(s0+(i+1)*(s1-s0)/m),p=a.distanceTo(b),q=J.arah(s0+(i+.5)*(s1-s0)/m,p/2)
    R.di({x:q.p.x,y:q.p.y,z:q.p.z,ry:q.ry,rz:q.rz},r=>{for(const s of [-1,1])r.pasang('besi',balok(p*(1+.5*s*(q.ry-J.arah(s0+(i+.5)*(s1-s0)/m,.05).ry))+.05,.08,.06,{r:.012}),{y:-.08,z:s*lebar/2})})
  }
}
/** Titian kayu di atas air: kaki miring, palang silang dan balok memanjang di bawah rel. */
export function titian(R,J,s0,s1,{jarak=1.75,dasar=-1.3,lebar=.5,bahan='kayuTua'}={}){
  const n=max(1,Math.round((s1-s0)/jarak))
  for(let i=0;i<=n;i++){
    const {p,ry}=J.arah(s0+i*(s1-s0)/n),t=p.y-.36-dasar
    R.di({x:p.x,y:dasar,z:p.z,ry},r=>{
      for(const s of [-1,1])r.pasang(bahan,tali([[0,-.2,s*(lebar+.13*t)],[0,t,s*lebar]],{r:.095,sisi:7,ruas:1}))
      r.pasang(bahan,balok(.2,.17,lebar*2+.55,{serat:'z'}),{y:t-.02})
      for(const [a,b] of [[.24,.62],[.6,.98]])for(const s of [-1,1])r.pasang(bahan,tali([[.05*s,t*a,-s*(lebar+.13*t*(1-a))],[.05*s,t*b,s*(lebar+.13*t*(1-b))]],{r:.04,sisi:5,ruas:1}))
    })
    if(i===n)break
    const a=J.di(s0+i*(s1-s0)/n),b=J.di(s0+(i+1)*(s1-s0)/n),q=J.arah(s0+(i+.5)*(s1-s0)/n,a.distanceTo(b)/2)
    for(const s of [-1,1])R.di({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,ry:q.ry,rz:q.rz},r=>r.pasang(bahan,balok(a.distanceTo(b)+.12,.19,.14),{y:-.35,z:s*lebar*.78}))
  }
}

/** Banyak roda kereta yang berputar bersama. letak:[[x,y,z]…]. Sebatang jari-jarinya putih supaya putarannya terlihat. */
export function rodaKereta(M,{jari=.42,letak,induk,warna='#c9553b'}){
  const wadah=new Group(),R=perakit(M,{ao:false}),m=new Matrix4(),p=new Matrix4()
  R.pasang('besi',bubut([[jari-.05,-.05],[jari,-.05],[jari,.045],[jari+.035,.05],[jari+.035,.075],[jari-.05,.075]],{sisi:18}).rotateX(PI/2))
  R.pasang('mainan',cincin(jari-.075,.036,{sisi:18,ruas:5}).translate(0,-.036,0).rotateX(PI/2),{warna})
  for(let i=0;i<8;i++)R.pasang('mainan',kotak(.05,jari-.12,.05,{r:0}).translate(0,.05,0),{rz:TAU*i/8,warna:i?warna:'#fff3d6'})
  R.pasang('kuningan',bubut([[.085,-.05],[.085,.05],[.055,.08],[0,.085]],{sisi:10}).rotateX(PI/2))
  const isi=R.jadi(wadah,{nama:'roda',diam:false}).map(x=>{const t=new InstancedMesh(x.geometry,x.material,letak.length);t.castShadow=t.receiveShadow=true;t.name='roda kereta';induk.add(t);return t})
  const T={sudut:0,putar(a){T.sudut=a;m.makeRotationZ(-a);letak.forEach(([x,y,z],i)=>{p.makeTranslation(x,y,z).multiply(m);for(const t of isi)t.setMatrixAt(i,p)});for(const t of isi)t.instanceMatrix.needsUpdate=true}}
  T.putar(0)
  for(const t of isi)t.computeBoundingSphere()
  return T
}

/** Lokomotif kayu mainan. Maju ke +x, y=0 di muka rel. Panjangnya 3.3 dikali skala. */
export function lokomotif(M,{warna='#b8432f',skala=1.2,nyala=1}={}){
  const g=new Group(),R=perakit(M,{ao:false}),baring={rz:-PI/2}
  g.scale.setScalar(skala)
  R.pasang('kayuGelap',kotak(3.05,.17,.92,{r:.04}),{y:.52})
  R.pasang('cat',tabung(.43,.43,1.75,{sisi:26,r:.03}),{x:-.5,y:1.13,...baring,warna})
  for(const x of [-.12,.36,.84])R.pasang('kuningan',tabung(.445,.445,.055,{sisi:26,r:.012}),{x,y:1.13,...baring})
  R.pasang('besi',tabung(.46,.45,.3,{sisi:26,r:.05}),{x:1.14,y:1.13,...baring})
  R.pasang('kuningan',tabung(.33,.3,.06,{sisi:24}),{x:1.42,y:1.13,...baring})
  R.pasang('mainan',bintang(.17,.03,{r:.006}),{x:1.49,y:1.13,ry:PI/2,warna:'#fff3d6'})
  R.pasang('besi',bubut([[.13,0],[.115,.2],[.13,.34],[.21,.46],[.225,.53],[.2,.55],[.15,.53],[.12,.4]],{sisi:18}),{x:1.02,y:1.5})
  R.pasang('kuningan',cincin(.222,.018,{sisi:20,ruas:6}),{x:1.02,y:2.0})
  R.pasang('kuningan',bubut([[.2,0],[.17,.05],[.16,.2],[.1,.29],[.03,.32],[.03,.38],[0,.38]],{sisi:18}),{x:.3,y:1.52})
  // Kabin dengan jendela berpuncak dan atap melengkung.
  R.pasang('cat',kotak(1.0,1.22,1.08,{r:.03}),{x:-.98,y:.66,warna})
  for(const s of [-1,1]){
    R.pasang('mainan',lengkungan(.42,.62,.05,{bingkai:.055,r:.012}),{x:-.98,y:1.08,z:s*.55,ry:s>0?0:PI,warna:'#fff3d6'})
    R.pasang('kuningan',kotak(.92,.04,.03,{r:.01}),{x:-.98,y:.9,z:s*.55})
    R.pasang('kuningan',kotak(1.55,.05,.05,{r:.015}),{x:.35,y:1.62,z:s*.3})
    for(const x of [-.55,.35])R.pasang('besi',tabung(.075,.075,.08,{sisi:14}),{x:1.55,y:.58,z:s*.32,...baring})
  }
  R.pasang('cat',pahat(atapLengkung(.72,.3,.09),1.42,{r:.015}),{x:-1.0,y:1.84,ry:PI/2,warna:'#2f5d68'})
  R.pasang('kuningan',pahat([[-.44,0],[.44,0],[.3,.3],[-.3,.3]],.07,{r:.012}),{x:1.62,y:.14,ry:PI/2,rx:-.42})
  R.pasang('kuningan',bubut([[.05,0],[.15,.02],[.17,.12],[.17,.2],[.15,.2]],{sisi:18}),{x:1.24,y:1.72,...baring})
  R.jadi(g,{nama:'lokomotif',diam:false})
  const roda=rodaKereta(M,{jari:.44,induk:g,letak:[[-1,.44,.47],[-1,.44,-.47],[0,.44,.47],[0,.44,-.47]],warna:'#e0b04c'}),kecil=rodaKereta(M,{jari:.25,induk:g,letak:[[1,.25,.47],[1,.25,-.47]],warna:'#e0b04c'})
  const lampu=deretLampu(M,{geometri:bola(.14,{sisi:14}).translate(0,-.14,0),letak:[{x:1.45,y:1.72,z:0}],halo:.95,kuat:.75,terang:4.2,induk:g,nama:'lampu depan'})
  const kabin=deretLampu(M,{geometri:lengkungan(.4,.6,.02,{isi:true,r:0}),letak:[{x:-.98,y:1.09,z:.56},{x:-.98,y:1.09,z:-.56,ry:PI}],halo:.5,kuat:.3,induk:g,nama:'jendela kabin'})
  // Jalur terang di tanah di depan lampunya.
  const jalan=new Mesh(new PlaneGeometry(1.7,4.8).translate(0,2.4,0).rotateX(-PI/2).rotateY(-PI/2),M.pendar({warna:'#ffcf80',kuat:0,pola:'sinar'}))
  jalan.position.set(1.7,.02,0);jalan.userData.tanpaPeta=true;jalan.renderOrder=1
  g.add(jalan)
  const L={g,roda,cerobong:()=>g.localToWorld(new Vector3(1.02,2.1,0)),
    putar(a){roda.putar(a/(.44*skala));kecil.putar(a/(.25*skala))},
    sorot(n){lampu.pasang(0,n);jalan.material.uniforms.uKuat.value=.5*n;jalan.visible=n>.01;for(const i of [0,1])kabin.pasang(i,n*.85)},
    asap(n=4){M.percik(L.cerobong(),{jenis:'debu',jumlah:n,sebar:.35,naik:1.5,umur:1.5,ukuran:3.2,berat:-.25,hambat:.9,warna:['#f1ebe6','#ddd6d6','#cfc6cc']})}}
  L.sorot(nyala)
  return L
}
/** Penampang atap melengkung: setengah lebar, tinggi lengkung, tebal. */
const atapLengkung=(l,t,tebal,n=12)=>{const y=f=>t*(1-f*f)**.8,a=[];for(let i=0;i<=n;i++){const f=i/n*2-1;a.push([f*l,y(f)])}for(let i=n;i>=0;i--){const f=i/n*2-1;a.push([f*(l-.03),y(f)-tebal])}return a}

export const PETAK=.565
/**
 * Gerbong kayu dengan sepuluh petak baterai dan sepuluh jendela. Maju ke +x, y=0 di muka rel, panjang 6.5.
 * Petak ke-i (0..) berpusat di sel(i). Bak baterainya terbuka di ujung depan, tempat pintu kecilnya menutup.
 */
export function gerbongKayu(M,{warna='#2c7a80',atap='#a9492f'}={}){
  const g=new Group(),R=perakit(M,{ao:false}),X=i=>(i-4.5)*PETAK,P=10*PETAK,krem='#fff0cf'
  R.pasang('kayuGelap',kotak(6.35,.16,1.24,{r:.03}),{y:.5})
  R.pasang('cat',kotak(6.2,1.74,1.2,{r:.04}),{y:.64,warna})
  // Bak baterai: lantai, bibir kuningan, dan sepuluh lempeng sambungan.
  R.pasang('kayuGelap',kotak(P+.12,.07,.56,{r:.015}),{y:.8,z:.88});R.pasang('kayuGelap',kotak(P+.1,.64,.03,{r:.006}),{y:.84,z:.61})
  R.pasang('kuningan',kotak(P+.14,.11,.04,{r:.014}),{y:.79,z:1.17});R.pasang('kayu',kotak(P+.3,.07,.3,{r:.022}),{y:1.48,z:.72})
  R.pasang('kuningan',kotak(.05,.7,.52,{r:.014}),{x:-P/2-.06,y:.8,z:.89})
  for(let i=0;i<10;i++){
    R.pasang('kuningan',tabung(.11,.11,.03,{sisi:12,r:.008}),{x:X(i),y:1.12,z:.618,rx:PI/2})
    if(i)R.pasang('kuningan',kotak(.025,.04,.5,{r:.006}),{x:X(i)-PETAK/2,y:.86,z:.88})
    for(const s of [1,-1]){
      R.pasang('mainan',lengkungan(.36,.52,.05,{bingkai:.048,r:.01}),{x:X(i),y:1.62,z:s*.605,ry:s>0?0:PI,warna:krem})
      R.pasang('lampuMati',lengkungan(.35,.52,.02,{isi:true,r:0}),{x:X(i),y:1.62,z:s*.6,ry:s>0?0:PI})
    }
  }
  for(const s of [1,-1]){
    R.pasang('mainan',kotak(6.24,.07,.03,{r:.01}),{y:2.27,z:s*.605,warna:krem});if(s<0)R.pasang('mainan',kotak(6.24,.06,.03,{r:.01}),{y:1.5,z:s*.605,warna:krem})
    R.pasang('mainan',lengkungan(.5,1.15,.05,{bingkai:.05,r:.01}),{x:s*3.1,y:.72,ry:s*PI/2,warna:krem});R.pasang('mainan',bintang(.17,.035,{r:.008}),{x:s*3.13,y:1.95,ry:s*PI/2,warna:krem})
    for(const x of [-3.24,3.24])R.pasang('besi',tabung(.085,.085,.09,{sisi:12}).translate(0,-.045,0),{x,y:.58,z:s*.4,rz:-PI/2})
  }
  R.pasang('cat',pahat(atapLengkung(.82,.34,.1),6.62,{r:.02}),{y:2.34,ry:PI/2,warna:atap})
  for(const x of [-2,0,2])R.pasang('kuningan',tabung(.12,.1,.12,{sisi:14}),{x,y:2.64})
  R.jadi(g,{nama:'gerbong',diam:false})
  const roda=rodaKereta(M,{jari:.38,induk:g,letak:[-2.35,-1.3,1.3,2.35].flatMap(x=>[[x,.38,.47],[x,.38,-.47]])})
  const batang=new Mesh(kotak(5.1,.06,.045,{r:.018}),M.bahan('kuningan'));batang.castShadow=true;g.add(batang)
  const jendela=deretLampu(M,{geometri:lengkungan(.335,.51,.02,{isi:true,r:0}),letak:Array.from({length:10},(_,i)=>({x:X(i),y:1.625,z:.63})),halo:.6,kuat:.32,lantai:[1.5,-1.62,.75],induk:g,nama:'jendela gerbong'})
  // Pintu bak di ujung depan. 0 terbuka ke arah laju, 1 menutup rapat.
  const pintu=new Group(),D=perakit(M,{ao:false})
  D.pasang('mainan',kotak(.52,.6,.045,{r:.018}),{x:.26,warna:'#e0523a'});for(const s of [1,-1])D.pasang('mainan',bintang(.13,.03,{r:.006}),{x:.27,y:.3,z:s*.035,ry:s>0?0:PI,warna:krem})
  for(const y of [.1,.46])D.pasang('kuningan',tabung(.03,.03,.08,{sisi:8}),{y})
  D.jadi(pintu,{nama:'pintu bak',diam:false});pintu.position.set(P/2+.09,.84,.64);g.add(pintu)
  const T={g,roda,jendela,pintu,sel:i=>[X(i),.88,.9],
    putar(a){roda.putar(a/.38);batang.position.set(.18*sin(a/.38),.35+.18*cos(a/.38),.6)},
    aturPintu(n){T.bukaan=n;pintu.rotation.y=-PI/2*n+.12*(1-n)}}
  T.putar(0);T.aturPintu(0)
  return T
}
/** Gerbong terbuka tempat penumpang duduk. Selalu ada tempat lebih. Panjang 2.9. */
export function gerbongBuka(M,{warna='#d08a3c'}={}){
  const g=new Group(),R=perakit(M,{ao:false})
  R.pasang('kayuGelap',kotak(2.75,.14,1.24,{r:.03}),{y:.5});for(let i=0;i<5;i++)R.pasang('kayu',papan(2.7,.22,.05,{biji:120+i}),{y:.63,z:(i-2)*.235})
  for(const z of [-.6,.6]){R.pasang('cat',kotak(2.75,.34,.06,{r:.02}),{y:.66,z,warna});R.pasang('kuningan',kotak(2.8,.05,.09,{r:.015}),{y:1.0,z})}
  for(const x of [-1.36,1.36]){R.pasang('cat',kotak(.06,.34,1.2,{r:.02}),{x,y:.66,warna});R.pasang('kuningan',kotak(.09,.05,1.24,{r:.015}),{x,y:1.0})
    for(const z of [-.4,.4])R.pasang('besi',tabung(.085,.085,.09,{sisi:12}).translate(0,-.045,0),{x:x*1.04,y:.58,z,rz:-PI/2})}
  R.pasang('kayu',kotak(.4,.24,1.0,{r:.04}),{x:-1.1,y:.66})
  R.jadi(g,{nama:'gerbong buka',diam:false})
  const roda=rodaKereta(M,{jari:.38,induk:g,letak:[-.8,.8].flatMap(x=>[[x,.38,.47],[x,.38,-.47]])})
  return {g,putar:a=>roda.putar(a/.38)}
}

/** Selubung gelap di mulut ruangan. atur(1) gelap, atur(0) terang. Bentuknya `geometri` datar menghadap +z. */
export function buatGelap(M,{geometri,warna='#0b1230',induk=M.adegan,...letak}){
  const b=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,uniforms:{...M.U,uWarna:{value:new Color(warna)},uKuat:{value:1}},toneMapped:false,
    vertexShader:'varying vec3 vDunia;void main(){vec4 d=modelMatrix*vec4(position,1.);vDunia=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}',
    fragmentShader:`precision highp float;varying vec3 vDunia;uniform vec3 uWarna;uniform float uKuat;${kabutGLSL}void main(){vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(uWarna,k.rgb,k.a),uKuat);}`})
  const m=new Mesh(geometri,b)
  m.position.set(letak.x||0,letak.y||0,letak.z||0);m.rotation.y=letak.ry||0
  m.userData.tanpaPeta=true;m.renderOrder=3
  induk.add(m)
  M.simpanBuang(()=>b.dispose())
  const G={m,pasang(n){G.nilai=n;b.uniforms.uKuat.value=n;m.visible=n>.005},atur:(n,detik=.8)=>{const a=G.nilai;if(!detik){G.pasang(n);return Promise.resolve(true)}return M.gerak.dari(detik,k=>G.pasang(a+(n-a)*k),{atas:m})}}
  G.pasang(1)
  return G
}

/** Tiang sinyal. atur(0) lengannya mendatar, atur(1) naik dan lampunya hijau. */
export function semafor(M,{x,y,z,ry=0,s=1}){
  const g=new Group(),lengan=new Group(),R=perakit(M,{ao:false}),L=perakit(M,{ao:false})
  R.pasang('batu',tabung(.24,.2,.2,{sisi:10}));R.pasang('kayuGelap',tabung(.075,.06,2.9,{sisi:9}));R.pasang('kuningan',bola(.09,{sisi:10}),{y:2.88});for(let i=0;i<7;i++)R.pasang('besi',kotak(.26,.025,.025,{r:0}),{y:.4+i*.3})
  R.jadi(g,{nama:'sinyal',diam:false})
  L.pasang('mainan',kotak(.96,.2,.045,{r:.016}).translate(.42,-.1,0),{warna:'#e0523a'});L.pasang('mainan',kotak(.13,.2,.05,{r:.01}).translate(.68,-.1,0),{warna:'#fff3d6'});L.pasang('kuningan',tabung(.07,.07,.12,{sisi:12}).translate(0,-.06,0),{rx:PI/2})
  L.jadi(lengan,{nama:'lengan sinyal',diam:false})
  lengan.position.set(0,2.55,.1);g.add(lengan);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);M.adegan.add(g)
  const lampu=deretLampu(M,{geometri:bola(.1,{sisi:12}).translate(0,-.1,0),letak:[{x:-.2,y:2.55,z:.1,warna:'#ff5a3c'},{x:-.2,y:2.28,z:.1,warna:'#66ff9a'}],warna:'#ffffff',pancar:'#ffffff',halo:.55,kuat:.55,terang:2.6,induk:g,nama:'lampu sinyal'})
  const S={g,nilai:0,pasang(n){S.nilai=n;lengan.rotation.z=.8*n;lampu.pasang(0,n<.5?1:0);lampu.pasang(1,n<.5?0:1)},
    atur(n,detik=.7){const a=S.nilai;if(!detik)return S.pasang(n);return M.gerak.dari(detik,k=>S.pasang(a+(n-a)*k),{ease:'pantul',atas:g})},titik:()=>g.localToWorld(new Vector3(0,2.5,.1))}
  S.pasang(0)
  return S
}

/** Rupa benda khusus musim ini: baterai yang petaknya bisa dihitung, dan lentera kecil bertali. */
export function daftarkanRupa(M){
  M.benda.daftarkan('baterai',(R,b)=>{
    const n=b.panjang||1,warna=warnaBenda[b.warna]||b.warna||'#2b9a9b'
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*PETAK
      R.pasang('mainan',bubut([[.205,0],[.215,.02],[.215,.41],[.202,.438],[.172,.45],[0,.45]],{sisi:16}),{x,warna})
      R.pasang('kuningan',bubut([[.1,0],[.1,.06],[.082,.085],[0,.085]],{sisi:10}),{x,y:.44})
      R.pasang('mainan',pahat(titikBintang(.1,8),.02,{r:0}),{x,y:.225,z:.212,warna:'#fff3d6'})
    }
    if(n>1)for(const y of [.05,.33])R.pasang('mainan',balok((n-1)*PETAK+.34,.065,.47),{y,warna:'#fff3d6'})
    return [0,.225,.225,0,0,.16,.3]
  })
  // Lentera kertas berwarna. Alasnya di y=0, gantungannya di y=.6.
  M.benda.daftarkan('lentera',(R,b)=>{
    const c=warnaBenda[b.warna]||b.warna||'#f0b63a'
    R.pasang('lampu',bubut(lengkungProfil([[.09,.06],[.185,.17],[.205,.28],[.185,.39],[.09,.5]],10),{sisi:14}),{warna:c,bahan:{warna:c,pancar:c,terang:b.warna==='putih'?1.5:2.1}})
    R.pasang('kuningan',bubut([[0,0],[.1,0],[.125,.03],[.09,.075]],{sisi:12}));R.pasang('kuningan',bubut([[.1,.485],[.125,.52],[.07,.56],[0,.575]],{sisi:12}))
    for(const [y,r] of [[.17,.19],[.28,.21],[.39,.19]])R.pasang('kuningan',cincin(r,.009,{sisi:14,ruas:3}),{y})
    R.pasang('kuningan',cincin(.045,.012,{sisi:10,ruas:4}).rotateX(PI/2),{y:.605})
    return [0,.28,.22,0,0,.14,.26]
  })
}

/**
 * Salinan benda untuk dipajang di dunia di luar percobaan. isi(kelompok,[[benda,[x,y,z,ry]],…],induk).
 * Bendanya sama persis dengan yang dipakai pajangan babak, jadi pergantiannya tidak terlihat.
 */
export function buatPajangan(M){
  const semua=new Map()
  const P={kosongkan(...n){for(const k of n.length?n:[...semua.keys()]){for(const g of semua.get(k)||[])g.removeFromParent();semua.delete(k)}},
    isi(k,daftar,induk=M.adegan){
      P.kosongkan(k)
      semua.set(k,daftar.map(([b,[x,y,z,ry=0,s=1]])=>{const g=M.benda.benda(b);g.position.set(x,y,z);g.rotation.y=ry*rad;g.scale.setScalar(s);induk.add(g);return g}))
      return semua.get(k)
    },ambil:k=>semua.get(k)||[]}
  return P
}
