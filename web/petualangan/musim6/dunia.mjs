// Musim 6 · Cahaya yang Pulang Terakhir. Samudra gelap di dekat Kota Balok, dari sisa senja sampai matahari terbit.
// Tiap episode punya jam sendiri. Yang selalu sama hanya enam mercusuar yang berbaris menuju rumah.
import {CircleGeometry,Color,CustomBlending,CylinderGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,PMREMGenerator,Scene,Vector3,InstancedMesh,Matrix4,Quaternion} from '../mesin/tiga.mjs'
import {perakit,kotak,tabung,bola,bubut,cincin,kristal,batu,bintang,gerigi,pahat,papan,tali,kubah,lengkungProfil} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {buatLampu,buatPendar} from '../mesin/lampu.mjs'
import {arah,buatLangit} from '../mesin/langit.mjs'
import {rona} from '../mesin/pasca.mjs'

const {PI,sin,cos,atan2,hypot,min,max,round}=Math,rad=PI/180

/** Emas, biru es, hijau nebula, ungu prisma, awan merah muda, toska hujan. Kila sendiri jingga hangat. */
export const warnaCahaya=['#ffd27a','#8fd0ff','#a4e59a','#c9a4ff','#ffc6d9','#6fe3d2']

/** Langit malam yang tidak pernah hitam: selalu ada sisa cahaya di ufuk atau nebula di atasnya. */
export function langitPulang(M,ubah={}){
  return M.aturLangit({zenit:'#0b1138',tengah:'#3b3f86',ufuk:'#e08f94',bawah:'#161d44',lebarUfuk:.12,nebula:['#8f62d6','#3f9fc6'],awan:.7,bintang:1.3,biji:11,
    matahari:{putar:-42,angkat:2.4,warna:'#ff9c6e',kuat:3},cahayaLangit:1.6,pantulTanah:'#5a5a96',
    ...ubah,kabut:{jauh:.0058,rendah:.01,surut:.5,mulai:18,warna:'#6a5c94',cahaya:'#ffab86',...ubah.kabut}})
}

// Enam mercusuar --------------------------------------------------------------------------------------
/** Siluet tiap menara berbeda supaya anak mengenali musim yang pernah dilaluinya. Lampunya di [0,t,0]. */
const menara=[
  r=>{p.mercusuar(r,{tinggi:6,r:1,nyala:null});return 6.7},
  r=>{r.pasang('bata',bubut([[1,0],[.7,3],[.62,5.6]],{sisi:14}));r.pasang('es',cincin(1.9,.16,{sisi:30,ruas:6}),{y:3.1,rz:.3});for(let i=0;i<5;i++)r.pasang('es',kristal(.4,1.6+.4*(i%3),{biji:i+2}),{x:1.7*cos(i*1.26),z:1.7*sin(i*1.26),rz:-.2*cos(i*1.26)});r.pasang('genteng',kubah(.62,.7,{sisi:14}),{y:6.9});return 6.2},
  r=>{for(const x of [-1,1])for(const z of [-1,1])r.pasang('besi',tabung(.12,.1,6.1,{sisi:6}),{x:x*.8,z:z*.8,rz:x*.09,rx:-z*.09});for(const y of [1.2,2.6,4])for(const a of [0,PI/2])r.pasang('besi',kotak(1.7-y*.2,.1,.1),{y,ry:a,z:.5*cos(a),x:.5*sin(a)});r.pasang('kayuTua',kotak(1.5,.14,1.5),{y:5.7});r.pasang('genteng',bubut([[.95,0],[.1,.7],[0,.7]],{sisi:4}),{y:6.9});return 6.3},
  r=>{r.pasang('es',kristal(1.15,6.4,{sisi:6,biji:4}),{warna:'#b9b4f2'});r.pasang('es',kristal(.6,3.6,{biji:9}),{x:1.1,z:.4,rz:-.2,warna:'#c9d6ff'});r.pasang('es',kristal(.5,2.8,{biji:13}),{x:-1,z:.5,rz:.24,warna:'#d6c4ff'});return 6.6},
  r=>{r.pasang('marmer',bubut([[1.05,0],[.6,.6],[.52,4.4],[.9,5]],{sisi:16}));r.pasang('marmer',kubah(1.35,1.5,{gembung:.2,sisi:22}),{y:5,warna:'#e8dfe8'});r.pasang('kuningan',tabung(.2,.26,1.9,{sisi:10}),{y:5.8,z:.3,rx:.9});for(let i=0;i<6;i++)r.pasang('kertas',bola(1,{sisi:12,pipih:.7}),{x:2*cos(i*1.05),z:2*sin(i*1.05),y:.1+.25*(i%2),s:.8+.25*(i%3),warna:'#c9bcd8'});return 7},
  r=>{r.pasang('bata',bubut([[.95,0],[.7,3],[.66,5.6]],{sisi:14}));r.pasang('kayuTua',gerigi(14,1.7,.4),{x:-1.2,y:1.9,ry:PI/2});r.pasang('kayuTua',kotak(2.4,.2,.5),{x:-.9,y:3.8});r.pasang('genteng',bubut([[1,0],[.12,1.1],[0,1.1]],{sisi:12}),{y:6.8});return 6.2}
]

/**
 * Enam cahaya di kejauhan. letak: enam [x,z,besar] dari yang pertama sampai yang terdekat ke Kota Balok.
 * Naskah sudah menyalakan semuanya, jadi tidak ada yang gelap. Yang episodenya sudah diselesaikan anak
 * bersinar penuh dan mengirim berkas ke laut. Kembalikan titik lampunya.
 */
export function enamCahaya(M,{letak,selesai,id,penuh=false,berkas=1}){
  const S=perakit(M,{ao:false}),K=perakit(M,{ao:false}),hasil=[]
  letak.forEach(([x,z,s=1],i)=>{
    const ya=penuh||selesai('E'+String(6*i+6).padStart(2,'0'))||selesai('E'+(37+i))&&'E'+(37+i)!==id,w=warnaCahaya[i]
    let titik
    S.di({x,z,s},r=>{
      r.pasang('batuKarang',batu(2.6,{biji:60+i,rincian:3,pipih:.55}),{y:-.6})
      let t
      r.di({y:1},q=>{t=menara[i](q)+1})
      titik=r.titik(0,t,0)
      K.di({x,y:0,z,s},k=>k.pasang('lampu',bola(.3,{sisi:12}),{y:t-.3,bahan:{pancar:w,warna:'#fff6e4',terang:ya?5:2.2,tanpaBayang:true}}))
    })
    const h=buatPendar(M,{jari:(ya?3.6:2)*s,warna:w,kuat:ya?1.35:.75});h.position.copy(titik);M.adegan.add(h)
    const o={titik,h,ya,warna:w,kuat:ya?1.35:.75,x,z,s}
    if(ya&&berkas){
      const b=new Mesh(new CylinderGeometry(1.5,.12,17,14,1,true).translate(0,8.5,0).rotateZ(-PI/2),M.pendar({warna:w,kuat:.55*berkas,pola:'kerucut'}))
      b.position.copy(titik);b.scale.setScalar(s);b.userData.tanpaPeta=true;b.renderOrder=7;b.rotation.y=.6+i
      M.adegan.add(b);o.b=b
    }
    hasil.push(o)
  })
  S.jadi(M.adegan,{nama:'enam mercusuar',bayang:false});K.jadi(M.adegan,{nama:'lampu mercusuar',bayang:false,terima:false})
  // Berkasnya berputar pelan dan pendarnya bernapas, tidak pernah berkedip cepat.
  M.ambien(t=>hasil.forEach((o,i)=>{o.h.material.uniforms.uKuat.value=o.kuat*(1+.14*sin(t*.8+i*1.7));if(o.b&&!o.diam)o.b.rotation.y=.6+i+t*.11}))
  return hasil
}

/** Cahaya kota yang menunggu di ujung barisan: tanjung gelap dengan jendela hangat. */
export function kotaDiUjung(M,{x,z,s=1,ry=0}){
  const S=perakit(M,{ao:false})
  S.di({x,z,s,ry},r=>{
    r.pasang('batuKarang',batu(7,{biji:71,rincian:3,pipih:.2}),{y:-.9})
    for(const [i,[a,b,l,t,atap]] of [[-3,0,2.2,1.5,'pelana'],[-.4,-.7,3,2.1,'kubah'],[2.7,.2,2,1.4,'pelana']].entries())p.rumah(r,{x:a,z:b,y:.6,l,t,d:1.7,atap,dinding:i===1?'bata':'cat',warna:['#d9774a',,'#4b93a3'][i],warnaAtap:['#3c6f92',,'#b7603f'][i],jendela:i===1?2:1,sabuk:i===1})
  })
  S.jadi(M.adegan,{nama:'kota di ujung',bayang:false})
  const h=buatPendar(M,{jari:9*s,warna:'#ffb56a',kuat:.42});h.position.set(x,2*s,z);M.adegan.add(h)
  return h
}

// Kapal -----------------------------------------------------------------------------------------------
/** Kapal pengangkut: lambung kayu lebar, muatan terikat, satu lentera di tiang. Haluan ke +x, panjang 3.4. */
export function kapalPengangkut(R,{warna='#b9573f',nyala=null,...letak}={}){
  let titik
  R.di(letak,r=>{
    r.pasang('cat',pahat([[-1.62,.78],[-1.5,.16],[-1.2,-.16],[1.0,-.16],[1.52,.3],[1.76,.98],[1.3,.84],[-1.1,.7]],1.16,{r:.17,ruas:3}),{warna})
    r.pasang('kayuMuda',pahat([[-1.66,.8],[-1.1,.72],[1.3,.86],[1.78,1.0],[1.74,1.08],[1.28,.95],[-1.1,.81],[-1.66,.9]],1.24,{r:.03}))
    r.pasang('kayu',papan(2.5,.96,.05,{biji:3}),{x:-.05,y:.7})
    r.pasang('kayu',kotak(.74,.66,.78,{r:.05}),{x:-.98,y:.72,warna:'#e6d2ae'});r.pasang('genteng',kotak(.9,.1,.94,{r:.04}),{x:-.98,y:1.38})
    for(const s of [-1,1])r.pasang('lampu',kotak(.26,.24,.02,{r:.008}),{x:-.98,y:.98,z:s*.4,bahan:{terang:2.6,tanpaBayang:true}})
    for(const [x,z,s,i] of [[-.18,.2,.95,0],[-.16,-.24,.86,1],[.5,.02,1.1,2],[.12,-.02,.7,3]])r.pasang('kayu',kotak(.44*s,.36*s,.4*s,{r:.03}),{x,z,y:i===3?1.07:.74,ry:i*.4-.3,warna:['#c9935a','#a9764a','#d8ab6d','#b98552'][i]})
    r.pasang('kain',tali([[-.5,.76,.5],[-.1,1.24,.3],[.2,1.45,0],[.6,1.2,-.25],[.85,.78,-.5]],{r:.022,sisi:5,ruas:22}),{warna:'#e5c98c'})
    r.pasang('kayuTua',tabung(.05,.035,1.7,{sisi:8}),{x:1.02,y:.76})
    r.pasang('kain',pahat([[0,0],[-.62,.1],[0,.36]],.012,{r:0}),{x:1.0,y:1.7,warna:'#f0c26a'})
    titik=p.lentera(r,{x:1.02,y:2.42,s:.72,nyala})
  })
  return titik
}
/** Lipat kecil untuk meja proyeksi dan gerakan di laut: sosok yang sama, potongannya lebih sedikit. Haluan ke +x. */
export function lipatKecil(R,{dudukan=true,bening=null,...letak}={}){
  R.di(letak,r=>{
    const b=bening?{...bening}:undefined,o=(n,g,l={})=>r.pasang(bening?'lampu':n,g,{...l,...(b?{warna:undefined,bahan:b}:{})})
    o('perak',pahat([[-1.05,.5],[-.72,.02],[.72,.02],[1.12,.62],[.55,.36],[-.55,.34]],.62,{r:.14,ruas:2}))
    o('kuningan',tali([[-1.04,.52,0],[-.55,.38,.3],[.55,.4,.3],[1.12,.64,0],[.55,.4,-.3],[-.55,.38,-.3],[-1.04,.52,0]],{r:.022,sisi:5,ruas:30}))
    o('kayu',tabung(.035,.024,1.3,{sisi:8}),{x:-.06,y:.3})
    o('kain',pahat([[0,0],[-.82,.02],[0,1]],.014,{r:0}),{x:-.1,y:.52,warna:'#f7ead0'})
    if(!bening)o('kain',bintang(.13,.01,{r:.002}),{x:-.36,y:.78,z:.014,warna:'#2f8f97'})
    if(dudukan)o('kuningan',tabung(.08,.1,.05,{sisi:14}),{x:1.08,y:.66})
  })
}
/** Kila kecil sebagai benda yang bisa diantar anak: lentera tembaga bercincin dengan kaca hangat. */
export function kilaKecil(R,{s=1,...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang('tembaga',bubut([[0,0],[.24,0],[.26,.05],[.2,.1],[.17,.16],[0,.16]],{sisi:20}))
    r.pasang('lampu',bubut(lengkungProfil([[.15,0],[.225,.14],[.225,.36],[.16,.5]],14),{sisi:20}),{y:.15,bahan:{warna:'#fff0cf',pancar:'#ffb04e',terang:3.2,tanpaBayang:true}})
    for(let i=0;i<6;i++){const a=PI*i/3;r.pasang('tembaga',tali([[.17,.14,0],[.245,.28,0],[.245,.48,0],[.165,.66,0]].map(([x,y])=>[x*cos(a),y,x*sin(a)]),{r:.016,sisi:5,ruas:9}))}
    r.pasang('tembaga',bubut([[.17,0],[.24,.0],[.25,.05],[.17,.14],[.07,.22],[.05,.28],[0,.28]],{sisi:20}),{y:.64})
    r.pasang('kuningan',cincin(.11,.022,{sisi:20,ruas:7}).rotateX(PI/2),{y:.9})
    for(const s of [-1,1])r.pasang('mainan',bola(.032,{sisi:9}),{x:s*.075,y:.42,z:.215,warna:'#4a2a1c'})
    r.pasang('mainan',tali([[-.04,.37,.228],[0,.35,.234],[.04,.37,.228]],{r:.009,sisi:5,ruas:6}),{warna:'#4a2a1c'})
  })
}

/** Benda kecil cukup digambar sekali: lapisan 1 dilihat kamera utama, tidak oleh cermin air. */
export const tanpaCermin=(...isi)=>isi.forEach(o=>o.traverse(x=>{if(x.isMesh)x.layers.set(1)}))

/** Jejak cahaya lurus di permukaan laut dari a ke b ([x,z]). Panjangnya diatur tanpa membuat bentuk baru. */
/** Bagian kecil tokoh yang tak berbayang juga tak perlu dicerminkan. */
export const ringankan=tokoh=>{for(const k of ['kila','tera','lipat'])tokoh[k].akar.traverse(x=>{if(x.isMesh&&!x.castShadow)x.layers.set(1)})}

export function ruasCahaya(M,{warna='#8fd0ff',tebal=.07,lebar=1.1,y=.07}={}){
  const g=new Group(),inti=new Mesh(M.tabungSatuan??=tabung(1,1,1,{sisi:7,r:0}).rotateZ(-PI/2),M.bahan('lampu',{unik:true,pancar:warna,warna,terang:3})),k=new Mesh(M.lembarSatuan??=new PlaneGeometry(1,1).rotateX(-PI/2),M.pendar({warna,kuat:.8}))
  inti.userData.tanpaPeta=k.userData.tanpaPeta=true;k.renderOrder=3;inti.castShadow=false;tanpaCermin(inti,k)
  g.add(inti,k);g.visible=false;M.adegan.add(g)
  const o={g,a:null,b:null,panjang:0,kuat:1,
    letakkan(a,b){o.a=a;o.b=b;o.panjang=Math.hypot(b[0]-a[0],b[1]-a[1]);g.position.set(a[0],y,a[1]);g.rotation.y=-atan2(b[1]-a[1],b[0]-a[0])},
    /** Tumbuh dari a menuju b, 0 sampai 1. */
    tumbuh(n){g.visible=n>.002&&o.kuat>.01;const l=Math.max(.001,o.panjang*n);inti.scale.set(l,tebal,tebal);k.scale.set(l+lebar*.8,1,lebar);k.position.x=l/2;o.n=n},
    aturKuat(n){o.kuat=n;inti.material.emissiveIntensity=3*n;k.material.uniforms.uKuat.value=.8*n;g.visible=n>.01&&(o.n??0)>.002}}
  return o
}
export {rad}

// Fajar -----------------------------------------------------------------------------------------------
/**
 * Malam yang pelan-pelan menjadi pagi. Dua langit dilukis sekali, lalu dicampur. Pada malam hari cahayanya bulan
 * purnama yang hampir terbenam. Matahari terbit di seberangnya, dan arah bayangan berpindah saat keduanya redup.
 * malam, pagi: pilihan aturLangit. surya:[putar, sudut di bawah ufuk, sudut sesudah terbit].
 * laut:{malam:[dangkal,dalam],pagi:[…]}. -> {atur(n,{detik}),n}
 */
export function langitFajar(M,{malam,pagi,surya:[putar,bawah,atas],bulan,laut,warna=['malam','pagi'],pajanan=[1.2,1.1],lingkung=[1.6,1.5],kuat=4.4}){
  const B=buatLangit(M,{...pagi,bintang:0,matahari:{...pagi.matahari,putar,angkat:atas}}),kB=B.kabut,U=M.U
  M.adegan.remove(B.cahaya,B.cahaya.target);M.adegan.environment.dispose()
  const L=M.aturLangit(malam),kA=L.kabut,surya=arah(putar,bawah),aSurya={value:surya}
  M.adegan.environment.dispose()
  if(bulan){const g=L.planet(bulan);g.children[0].material.uniforms.uMatahari={value:arah(putar,6)}}
  B.grup.traverse(o=>{if(o.isMesh&&o.material.uniforms)o.material.uniforms.uMatahari=aSurya})
  const kubahB=B.grup.children[0],m=kubahB.material,f={value:0}
  m.uniforms.uFajar=f;m.blending=CustomBlending;kubahB.renderOrder=-99;kubahB.userData.tanpaPeta=true
  m.fragmentShader=m.fragmentShader.replace('uniform float uBintang','uniform float uFajar,uBintang').replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(c,uFajar);')
  // Lima peta pantulan dari malam ke pagi, supaya warna bayangan ikut berubah tanpa loncatan.
  const kecil=new Scene(),alas=new Mesh(new CircleGeometry(600,40).rotateX(-PI/2),new MeshBasicMaterial({side:DoubleSide,toneMapped:false})),pm=new PMREMGenerator(M.renderer),tA=new Color(malam.pantulTanah||malam.bawah),tB=new Color(pagi.pantulTanah||pagi.bawah)
  alas.position.y=-40
  for(const o of [L.grup.children[0],kubahB]){const c=new Mesh(o.geometry,o.material);c.renderOrder=o.renderOrder;c.frustumCulled=false;kecil.add(c)}
  kecil.add(alas)
  const env=[0,.25,.5,.75,1].map(n=>{f.value=n;alas.material.color.copy(tA).lerp(tB,n);return pm.fromScene(kecil,0,.1,1000)})
  pm.dispose();f.value=0
  M.simpanBuang(()=>{for(const e of env)e.dispose()})
  const c=x=>new Color(x),A={kabut:c(kA.warna),sinar:c(kA.cahaya),dangkal:c(laut.malam[0]),dalam:c(laut.malam[1]),cahaya:c(malam.matahari.warna)},Z={kabut:c(kB.warna),sinar:c(kB.cahaya),dangkal:c(laut.pagi[0]),dalam:c(laut.pagi[1]),cahaya:c(pagi.matahari.warna)}
  const rA=rona[warna[0]],rB=rona[warna[1]],r={angkat:[0,0,0],tengah:[1,1,1],terang:[1,1,1],jenuh:1,kontras:1},aBulan=L.sinar.clone(),aPagi=arah(putar,max(5,atas)),q=new Vector3(),campur=(a,b,n)=>a+(b-a)*n,tahap=x=>{const t=min(1,max(0,x));return t*t*(3-2*t)}
  const F={n:0,langit:L,
    pasang(n){
      F.n=n
      const s=tahap(n*1.08)
      f.value=s
      M.adegan.environment=env[round(s*4)].texture
      M.adegan.environmentIntensity=campur(lingkung[0],lingkung[1],s)
      // Bulan meredup sampai pertengahan, sesudah itu matahari yang menerangi dari seberang.
      const siang=n>.5,k=siang?tahap((n-.5)*2.2):1-tahap(n*2.1)
      L.sinar.copy(siang?aPagi:aBulan);U.uMatahari.value.copy(L.sinar)
      L.cahaya.color.copy(siang?Z.cahaya:A.cahaya);L.cahaya.intensity=(siang?kuat:malam.matahari.kuat)*k
      q.copy(arah(putar,campur(bawah,atas,tahap((n-.45)/.55))));surya.copy(q)
      U.uKabutWarna.value.copy(A.kabut).lerp(Z.kabut,s);U.uKabutCahaya.value.copy(A.sinar).lerp(Z.sinar,s)
      if(M.air){M.air.u.uDangkal.value.copy(A.dangkal).lerp(Z.dangkal,s);M.air.u.uDalam.value.copy(A.dalam).lerp(Z.dalam,s)}
      for(const j of ['angkat','tengah','terang'])for(let i=0;i<3;i++)r[j][i]=campur(rA[j][i],rB[j][i],s)
      r.jenuh=campur(rA.jenuh,rB.jenuh,s);r.kontras=campur(rA.kontras,rB.kontras,s)
      M.pasca.warna(r,{pajanan:campur(pajanan[0],pajanan[1],s),vinyet:campur(.34,.22,s),mekar:campur(.2,.17,s)})
      M.bangun(1)
    },
    atur(n,{detik=2.4,tunda=0}={}){
      const a=F.n
      if(!detik){M.gerak.hentikan(F);F.pasang(n);return Promise.resolve(true)}
      if(Math.abs(a-n)<.004)return Promise.resolve(true)
      return M.gerak.dari(detik,k=>F.pasang(a+(n-a)*k),{ease:'sinus',tunda,atas:F})
    }}
  return F
}

// Pelayaran -------------------------------------------------------------------------------------------
/**
 * Kapal yang meluncur di air menuju sasarannya: haluan mengikuti arah jalannya, lalu kembali ke arah sandarnya.
 * Sasaran boleh berubah kapan saja, juga saat anak masih menyeretnya. pose(x,z,h) memindahkan objek dunia.
 */
export function pelaut(M,{pose,kaku=20,laju=12,ambang=1.5,jejak=true}){
  const o={x:0,z:0,h:0,vx:0,vz:0,vh:0,tx:0,tz:0,th:0,aktif:true,riak:0,
    taruh(x,z,h){Object.assign(o,{x,z,h,tx:x,tz:z,th:h,vx:0,vz:0,vh:0});pose(x,z,h)},
    ke(x,z,h=o.th){o.tx=x;o.tz=z;o.th=h},
    get cepat(){return hypot(o.vx,o.vz)}}
  const c=2*Math.sqrt(kaku)
  M.simpanBuang(M.tiapTokoh(dt=>{
    if(!o.aktif)return
    if(M.diam){if(o.x!==o.tx||o.z!==o.tz||o.h!==o.th)o.taruh(o.tx,o.tz,o.th);return}
    for(let i=0;i<2;i++){
      const n=min(dt,.07)/2
      o.vx+=((o.tx-o.x)*kaku-o.vx*c)*n;o.vz+=((o.tz-o.z)*kaku-o.vz*c)*n
      const v=o.cepat,k=v>laju?laju/v:1
      o.vx*=k;o.vz*=k;o.x+=o.vx*n;o.z+=o.vz*n
      let d=(v>ambang?atan2(-o.vz,o.vx):o.th)-o.h
      d-=2*PI*round(d/(2*PI))
      o.vh+=(d*34-o.vh*11.6)*n;o.h+=o.vh*n
    }
    if(jejak&&o.cepat>2.4&&(o.riak-=dt)<0){o.riak=.26;M.air.riak(o.x,o.z,.55)}
    if(o.cepat>.02||Math.abs(o.vh)>.01)M.bangun(.4)
    pose(o.x,o.z,o.h)
  }))
  return o
}
/** Benda pajangan yang wujudnya digantikan objek dunia. Bayangan petunjuk tetap terlihat, karena memakai bahannya sendiri. */
export function samarkan(M,g){
  M.takTampak??=new MeshBasicMaterial({colorWrite:false,depthWrite:false})
  g?.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;if(o.userData.tanpaPeta)o.visible=false;else o.material=M.takTampak}})
}

// Enam pembawa cahaya ---------------------------------------------------------------------------------
/** Badan mainan dari enam bentuk dasar: kubus, tabung, bola, prisma, kubah, kerucut. [bentuk, warna, muka y, muka z, tinggi]. */
const badanMainan=[
  ()=>[kotak(.5,.52,.44,{r:.07}),'#d9674a',.3,.225,.6],
  ()=>[tabung(.27,.27,.56,{sisi:26,r:.05}),'#6f9fc8',.32,.268,.64],
  ()=>[bola(.3,{sisi:22}),'#69a873',.3,.296,.66],
  ()=>[pahat([[-.31,0],[.31,0],[0,.68]],.4,{r:.045}),'#9a80cf',.2,.205,.74],
  ()=>[bubut(lengkungProfil([[0,0],[.29,0],[.3,.2],[.22,.44],[0,.56]],16),{sisi:24}),'#d58fa6',.26,.295,.62],
  ()=>[bubut([[0,0],[.29,0],[.3,.04],[.17,.6],[.13,.64],[0,.64]],{sisi:22}),'#4c9d94',.25,.245,.7]
]
/** Teman dari musim ke-i: mainan balok berwajah kecil, tanda musimnya di atas, dan lentera di ujung tongkat. Menghadap +z. */
export function pembawaCahaya(M,i){
  const g=new Group(),badan=new Group(),R=perakit(M,{ao:false}),w=warnaCahaya[i],[bentuk,warna,my,mz,t]=badanMainan[i](),K=.1,gelap='#2b211d'
  for(const s of [-1,1])R.pasang('mainan',bola(.085,{sisi:10,pipih:.7}),{x:s*.12,z:.05,warna:'#5a4334'})
  R.pasang('mainan',bentuk,{y:K,warna})
  for(const s of [-1,1]){R.pasang('mainan',bola(.036,{sisi:9,pipih:1.25}),{x:s*.085,y:K+my+.03,z:mz-.012,warna:gelap});R.pasang('mainan',bola(.03,{sisi:8,pipih:.6}),{x:s*.15,y:K+my-.035,z:mz-.03,warna:'#ff9d86'})}
  R.pasang('mainan',tali([[-.05,K+my-.02,mz+.006],[0,K+my-.05,mz+.012],[.05,K+my-.02,mz+.006]],{r:.011,sisi:5,ruas:7}),{warna:gelap})
  const a=K+t
  ;[()=>{for(const [x,z] of [[-.12,-.1],[.12,-.1],[-.12,.1],[.12,.1]])R.pasang('mainan',tabung(.065,.065,.06,{sisi:12}),{x,z,y:a-.09,warna})},
    ()=>{R.pasang('kuningan',gerigi(10,.24,.08),{y:a+.2,z:-.02});R.pasang('kuningan',tabung(.05,.05,.1,{sisi:10}),{y:a-.09})},
    ()=>{R.pasang('kuningan',cincin(.17,.034,{sisi:22,ruas:7}).rotateX(PI/2),{y:a+.17});R.pasang('es',bola(.15,{sisi:14}).scale(1,1,.3),{y:a+.02,warna:'#c5f0d0'})},
    ()=>R.pasang('es',kristal(.09,.3,{sisi:6,biji:4}),{y:a-.08,warna:'#d9c9ff'}),
    ()=>{R.pasang('kuningan',cincin(.13,.022,{sisi:18,ruas:6}),{y:a-.07});R.pasang('kuningan',tabung(.04,.055,.26,{sisi:9}),{y:a-.06,z:.02,rx:.75})},
    ()=>{for(let k=0;k<4;k++)R.pasang('kayuMuda',kotak(.09,.3,.03,{r:.01}).translate(0,.03,0),{y:a-.02,z:.2,rz:k*PI/2+.5});R.pasang('kuningan',tabung(.035,.035,.34,{sisi:8}).rotateX(PI/2),{y:a-.02,z:-.1})}][i]()
  // Tongkat lentera bersandar di sisi badan, dipegang satu tali tangan.
  R.pasang('mainan',tali([[.22,K+.24,.06],[.33,K+.2,.14],[.38,K+.3,.2]],{r:.034,sisi:7,ruas:9}),{warna:'#5a4334'})
  R.pasang('kayu',tabung(.026,.021,1.32,{sisi:7}),{x:.39,z:.2});R.pasang('kuningan',tabung(.09,.1,.04,{sisi:12}),{x:.39,z:.2,y:1.31});R.pasang('kuningan',bubut([[.12,0],[.02,.13],[0,.13]],{sisi:12}),{x:.39,z:.2,y:1.62})
  R.jadi(badan,{nama:'pembawa cahaya',diam:false});g.add(badan)
  const lampu=buatLampu(M,{di:[.39,1.25,.2],induk:badan,warna:'#fffaf0',pancar:w,terang:4.2,pendar:1.15,nyala:1,s:.78})
  M.adegan.add(g)
  M.ambien(t=>{if(g.visible){badan.rotation.z=.035*sin(t*1.5+i*1.3);badan.position.y=.014*Math.abs(sin(t*1.5+i*1.3))}})
  return {g,badan,lampu,warna:w,taruh(x,y,z,h=0){g.position.set(x,y,z);g.rotation.y=h*rad},
    lonjak(tunda=0){return M.gerak.dari(.42,(_,k)=>{badan.position.y=.26*sin(k*PI)},{ease:'rata',tunda,atas:badan})}}
}

/**
 * Sayap surya Lipat, berengsel di bibir lambung. robek:true untuk malam sesudah badai, sesudah E38 sayapnya bertambal.
 * Dipasang di badan Lipat, jadi ikut terayun bersamanya. -> {g,buka(n)}: 0 terlipat tegak, 1 terbentang di atas air.
 */
export function sayapLipat(M,lipat,{robek=false,buka=0}={}){
  const g=new Group(),kain=(q,p,w,o={})=>q.pasang('kain',pahat(p,.018,{r:0}),{warna:w,bahan:{tembus:'#7a4a18',sisi:2},...o})
  const sisi=[-1,1].map(s=>{
    const h=new Group(),R=perakit(M,{ao:false})
    R.di({y:-.5},q=>{
      q.pasang('kayu',tali([[-.02,.98,0],[-1,1.2,.02],[-2.05,1.3,0]],{r:.04,sisi:8,ruas:14}));q.pasang('kayu',tali([[-.02,.5,0],[-1,.52,.02],[-1.95,.66,0]],{r:.028,sisi:7,ruas:14}))
      q.pasang('kuningan',bola(.075,{sisi:10}),{x:-.02,y:.98});q.pasang('kuningan',bola(.055,{sisi:10}),{x:-2.05,y:1.3})
      for(const [x,a,b] of [[-.36,.51,1.06],[-1.12,.54,1.21],[-1.86,.65,1.29]])q.pasang('kuningan',tabung(.016,.016,b-a,{sisi:6}),{x,y:a,z:.01})
      if(robek){
        kain(q,[[-.12,1.0],[-.62,1.12],[-.7,.86],[-.52,.93],[-.44,.6],[-.33,.82],[-.2,.52]],'#eebf6a')
        kain(q,[[-.95,1.18],[-1.5,1.25],[-1.42,.98],[-1.3,1.06],[-1.22,.72],[-1.1,1.0]],'#e3ad58')
        kain(q,[[-1.72,1.27],[-1.98,1.29],[-1.94,.34],[-1.86,.5],[-1.82,.18],[-1.76,.72]],'#eebf6a',{rx:s*.12})
      }else for(let i=0;i<6;i++){const a=-.12-i*.31,b=a-.3,ya=.99+.13*min(1,-a),yb=.99+.13*min(1,-b)+.05*max(0,-b-1);kain(q,[[a,ya],[b,yb],[b,.52+.02*i],[a,.51+.02*i]],['#eebf6a','#d99a4a','#f3d391','#e3ad58','#c98f52','#f0c878'][i])}
    })
    R.jadi(h,{nama:'sayap surya',diam:false});h.position.set(0,.5,s*(robek?1.02:.9));g.add(h)
    return h
  })
  const o={g,n:0,buka(n){o.n=n;sisi.forEach((h,i)=>{h.rotation.x=(i?1:-1)*(.1+1.55*n)})}}
  o.buka(buka)
  lipat.badan.add(g)
  return o
}

export default async function bangun(M,ctx){
  M.benda.daftarkan('kapal',(R,b)=>{kapalPengangkut(R,{s:.4,y:.07,nyala:true,warna:b.corak==='2'?'#3f7f8c':'#b9573f'});return null})
  M.benda.daftarkan('lipat',R=>{lipatKecil(R,{s:.62});return null})
  M.benda.daftarkan('bayangan',R=>{lipatKecil(R,{s:.62,dudukan:false,bening:{pancar:'#7fd6ff',warna:'#9adfff',terang:.9}});return null})
  M.benda.daftarkan('kila',R=>{kilaKecil(R,{s:.8});return null})
  const kawasan=await import(`./dunia/${ctx.episode.toLowerCase()}.mjs`)
  return kawasan.default(M,ctx)
}

/**
 * Isi wadah yang bergoyang atau berayun tetap tepat di tempatnya. Tanpa ini ia bergeser sedikit selama melompat,
 * lalu melompat sendiri ke tempat yang sudah ditinggalkan begitu keadaan berubah.
 */
export function menempel(P,ids){
  const lalu={},lama={}
  P.tiap(dt=>{
    for(const id of ids){
      const q=P.s.b[id],g=P.benda(id)
      if(!q||!g)continue
      const kini=q.join()
      lama[id]=lalu[id]===kini?(lama[id]||0)+(dt||.016):0;lalu[id]=kini
      if(lama[id]<.75)continue
      const p=P.slot(q[0],q[1])
      if(p&&g.position.distanceTo(p)<.22)g.position.copy(p)
    }
  })
}

/** Sumbu setempat: (a,y,b[,hadap]) dihitung dari (x0,z0) yang diputar sekian derajat. `balik` membawa titik dunia kembali ke sana. */
export const sumbu=(x0,z0,putar=0)=>{
  const s=sin(putar*rad),c=cos(putar*rad),f=(a,y,b,h)=>{const q=[x0+a*c+b*s,y,z0-a*s+b*c];if(h!==undefined)q.push(h+putar);return q}
  f.balik=(x,z)=>[(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]
  f.letak={x:x0,z:z0,ry:putar*rad}
  f.kelompok=M=>{const g=new Group();g.position.set(x0,0,z0);g.rotation.y=putar*rad;M.adegan.add(g);return g}
  return f
}

/** Pelat krem bertulisan gelap, dengan atau tanpa tiang. Isi kosong berarti pelatnya disimpan. */
export function pelat(M,{l=.9,t=.42,tinggi=.26,warna='#ffd27a',tiang=0,terang=.2,di,ry=0,rx=0,induk=M.adegan,isi=''}={}){
  const g=new Group(),k=new Group(),a=new Mesh(kotak(l,t,.06,{r:.045,ruas:2}),M.bahan('marmer',{unik:true,warna:'#fff4de',lapuk:[0,0,0,0],pancar:warna,terang})),n=M.angka.tulisan('',{tinggi,warna:'#1e2f42',maks:l*.88})
  a.castShadow=true;n.position.set(0,t/2,.036);k.add(a,n);k.position.y=tiang;k.rotation.x=rx;g.add(k)
  if(tiang)g.add(new Mesh(tabung(.035,.045,tiang+.05,{sisi:8}),M.bahan('kuninganTempa')))
  if(di)g.position.set(di[0],di[1],di[2])
  g.rotation.y=ry*rad;g.visible=false;induk.add(g)
  let kini=''
  const o={g,ganti(x){x=String(x);if(x!==kini){kini=x;if(x)n.ganti(x);g.visible=!!x;M.bangun(1)}return o},warnai(w){a.material.emissive.set(w);return o}}
  return o.ganti(isi)
}

/** Potong kamera ke sudut baru, lalu biarkan ia bergeser sangat pelan. geser: [putar, angkat, longgar]. */
export function pembidik(M){
  const milikku={},pada=(x,g,k)=>({...x,...(x.putar===undefined?{}:{putar:x.putar+g[0]*k}),...(x.angkat===undefined?{}:{angkat:x.angkat+(g[1]||0)*k}),...(x.longgar===undefined?{}:{longgar:x.longgar+(g[2]||0)*k})})
  function bidik(titik,o={},geser=null,waktu=9){
    M.gerak.hentikan(milikku)
    const dasar={longgar:1.1,dekat:3.6,putar:0,angkat:12,...o}
    M.kam.setel(true);M.kam.bingkai(titik,dasar,true)
    if(!geser||M.diam)return
    let milik=M.kam.ulang
    M.gerak.dari(waktu,k=>{if(M.kam.ulang!==milik)return;M.kam.bingkai(titik,{...pada(dasar,geser,k),tegak:pada(dasar.tegak||{},geser,k),rebah:pada(dasar.rebah||{},geser,k)},true);milik=M.kam.ulang},{ease:'sinus',atas:milikku})
  }
  bidik.berhenti=()=>M.gerak.hentikan(milikku)
  bidik.pada=(o,l=.9,t=1.8,geser=[-6,0],lain={})=>{const q=o.akar.position;bidik([[q.x-l,q.y-.05,q.z],[q.x+l,q.y+t,q.z]],{angkat:7,...lain},geser)}
  return bidik
}

/** Deretan benda kembar yang banyaknya berubah: bilah, pelampung, garis ukur. Isi: [x,y,z,ry derajat,besar atau [sx,sy,sz]]. */
export function deret(M,geometri,bahan,maks,induk=M.adegan){
  const m=new InstancedMesh(geometri,bahan,maks),A=new Matrix4(),Q=new Quaternion(),P=new Vector3(),S=new Vector3(),Y=new Vector3(0,1,0)
  let lalu=0
  m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;induk.add(m)
  const tulis=(isi,k)=>{
    m.count=min(maks,isi.length)
    for(let i=0;i<m.count;i++){const q=isi[i],n=max(.001,k?k(i):1),b=q[4]??1;S.set(b[0]??b,b[1]??b,b[2]??b).multiplyScalar(n);m.setMatrixAt(i,A.compose(P.set(q[0],q[1],q[2]),Q.setFromAxisAngle(Y,(q[3]||0)*rad),S))}
    m.instanceMatrix.needsUpdate=true;M.bangun(1)
  }
  const o={m,atur(isi){M.gerak.hentikan(o);lalu=isi.length;tulis(isi)},
    /** Yang baru tumbuh bergiliran. Kembalikan lamanya. */
    ganti(isi,{detik=.5,langsung=false}={}){
      const n=lalu,b=isi.length-n
      if(langsung||M.diam||b<=0){o.atur(isi);return 0}
      M.gerak.hentikan(o);lalu=isi.length
      M.gerak.dari(detik,k=>tulis(isi,i=>i<n?1:min(1,max(0,k*(b+1.5)-(i-n))/1.5)),{ease:'rata',atas:o})
      return detik
    }}
  return o
}

/** Tiang lentera yang menyala dan menerangi lantainya. */
export function lampuTiang(M,R,{x,y,z,s=.74,ry=0,nyala=1}){
  const q=p.tiangLentera(R,{x,y,z,s,ry,nyala:null})
  return buatLampu(M,{di:q,s,pendar:1.15,nyala,tanah:[q.x,y,q.z,1.7]})
}

/** Stasiun daya: bola kaca raksasa di atas kaki tembaga, dan menara suar di sampingnya. Kembalikan titik lampu suarnya. */
export function tandon(R,letak={}){
  let suar
  R.di(letak,r=>{
    r.pasang('batuKarang',batu(6,{biji:401,rincian:3,pipih:.34}),{x:1.6,y:-2.6,warna:'#6f7f94'})
    for(let i=0;i<6;i++){const a=i*PI/3;r.pasang('tembaga',tali([[4.1*cos(a),-.4,4.1*sin(a)],[3.6*cos(a),1.9,3.6*sin(a)],[2.4*cos(a),4.3,2.4*sin(a)]],{r:.2,sisi:9,ruas:14}))}
    r.pasang('lampu',bubut([[0,0],[1.7,.4],[2.65,1.35],[3.05,2.6],[3.08,3.3],[0,3.3]],{sisi:36}),{y:3.55,bahan:{pancar:'#2fc9bd',warna:'#8ff3ea',terang:.8,tanpaBayang:true}})
    r.pasang('kaca',bola(3.4,{sisi:36}),{y:3.4,warna:'#a9ece6'})
    r.pasang('tembaga',cincin(3.44,.13,{sisi:56,ruas:8}),{y:6.8});for(const ry of [0,PI/2])r.pasang('tembaga',cincin(3.44,.1,{sisi:56,ruas:8}).rotateX(PI/2),{y:6.8,ry})
    r.pasang('tembaga',bubut([[.9,0],[.9,.3],[.4,.7],[.14,1.5],[0,1.5]],{sisi:20}),{y:10})
    r.di({x:5.8},q=>{
      q.pasang('bata',bubut([[1,-.5],[.72,.4],[.55,7.4],[.8,7.8]],{sisi:18}),{warna:'#8fa3b0'});q.pasang('kuninganTempa',cincin(.86,.06,{sisi:26,ruas:6}),{y:8.2});for(let i=0;i<8;i++)q.pasang('kuninganTempa',tabung(.03,.03,.45,{sisi:6}),{x:.86*cos(i*PI/4),z:.86*sin(i*PI/4),y:7.78})
      q.pasang('kaca',tabung(.44,.44,.95,{sisi:16}),{y:7.85});q.pasang('tembaga',bubut([[.66,0],[.12,.75],[0,.75]],{sisi:18}),{y:8.8});suar=q.titik(0,8.3,0)
    })
    r.pasang('tembaga',tali([[3.2,5.2,0],[4.4,5.0,0],[5.3,4.2,0]],{r:.16,sisi:9,ruas:16}))
  })
  return suar
}
