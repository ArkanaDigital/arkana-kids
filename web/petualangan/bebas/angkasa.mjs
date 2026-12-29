// Roket Angka · Lintasan Komet. Jalur peluncuran kayu dan kuningan membentang di atas danau es sebuah bulan kecil.
// Tabung dorong terbang ke punggung roket, lalu roketnya meluncur persis sejauh tenaganya. Tabung cahaya di sisi
// jalur selalu terisi sampai tempat roket, dan ujung jalurnya menanjak ke arah komet.
import {AdditiveBlending,CatmullRomCurve3,Color,DoubleSide,Euler,Group,InstancedMesh,LatheGeometry,Matrix4,Mesh,PlaneGeometry,Quaternion,ShaderMaterial,Vector2,Vector3,
  BufferGeometry,Float32BufferAttribute} from '../mesin/tiga.mjs'
import {TAU,batu,bola,bubut,cincin,gunung,kotak,kristal,lembut,pahat,papan,perakit,tabung,tali,uvKotak} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur} from '../mesin/hias.mjs'
import {buatPendar} from '../mesin/lampu.mjs'
import {serbukBintang} from '../mesin/cuaca.mjs'
import {pegas} from '../mesin/gerak.mjs'
import {arah} from '../mesin/langit.mjs'

/** Rel, tabung cahaya dan benderanya digambar di sini. Angkanya tetap tulisan HTML. */
export const gaya=true

const {PI,sin,cos,abs,min,max,hypot,atan2,round,exp}=Math
// Muka danau es. Garis angkanya sama dengan tampilan 2D: nol di x 1,1 dan batasnya di x 8,9.
const ES=-1.15,NOL=-3.9,PANJANG=7.8,TERBANG=.3,LAJU=.78
const salju={lapuk:[0,1.25,0,.4],debu:'#f3f8ff'},cat={lapuk:[0,.1,0,1]}

/** Roket luncur: badan kaleng gading, hidung merah, corong tembaga, terikat di kereta luncur kayu. */
function roket(M){
  const g=new Group(),R=perakit(M,{ao:false}),Y=.5
  const rebah=(b,titik,x,o)=>R.pasang(b,bubut(titik,{sisi:26}),{x,y:Y,rz:-PI/2,...o})
  rebah('cat',[[0,0],[.19,0],[.19,0],[.25,.16],[.292,.5],[.3,.8],[.292,1.1],[.262,1.38]],-.86,{warna:'#f6ecd8',bahan:cat})
  rebah('cat',[[.262,0],[.264,.01],[.225,.16],[.152,.33],[.066,.46],[0,.5]],.52,{warna:'#d2452f',bahan:cat})
  rebah('cat',[[.27,0],[.297,0],[.303,.15],[.27,.15]],-.6,{warna:'#d2452f',bahan:cat})
  for(const [x,r] of [[.48,.27],[-.74,.25]])rebah('kuningan',[[r-.03,0],[r+.006,0],[r+.014,.02],[r+.014,.055],[r+.006,.075],[r-.03,.075]],x)
  for(let i=0;i<14;i++){const a=TAU*i/14;R.pasang('kuningan',bola(.013,{sisi:6}),{x:.43,y:Y+.281*cos(a)-.01,z:.281*sin(a)})}
  // Tiga sirip. Dua di bawah menyamping supaya siluetnya tetap roket dari segala arah.
  const sirip=pahat([[-.36,.25],[-.76,.6],[-1.03,.66],[-.99,.52],[-.84,.17]],.05,{r:.014}),tepi=pahat([[-.76,.6],[-1.03,.66],[-1.01,.6],[-.74,.545]],.06,{r:.01})
  for(const a of [0,2.25,-2.25]){R.pasang('cat',sirip,{y:Y,rx:a,warna:'#d2452f',bahan:cat});R.pasang('kuningan',tepi,{y:Y,rx:a})}
  rebah('tembaga',[[.1,.21],[.12,.2],[.125,.12],[.175,0],[.158,0],[.1,.09],[.05,.15],[0,.15]],-1.06)
  // Jendela berbingkai kuningan dengan lampu kabin yang hangat.
  R.pasang('kuningan',cincin(.1,.022,{sisi:26,ruas:8}),{x:-.3,y:Y,z:.272,rx:PI/2})
  R.pasang('lampu',bola(.092,{sisi:16,pipih:.3}),{x:-.3,y:Y,z:.262,rx:PI/2,warna:'#ffe0a6',bahan:{pancar:'#ffb458',terang:1.25,tanpaBayang:true}})
  R.pasang('kuningan',tabung(.011,.008,.24,{sisi:6,r:0}),{x:.24,y:Y+.27,rz:.3});R.pasang('cat',bola(.028,{sisi:10}),{x:.166,y:Y+.482,warna:'#d2452f',bahan:cat})
  // Kereta luncur: dua peluncur melengkung, palang, dudukan dan sabuk kulit.
  const luncur=pahat([[-.82,0],[.8,0],[.97,.09],[1.03,.2],[.97,.21],[.9,.12],[.77,.07],[-.82,.07]],.07,{r:.014})
  for(const z of [-.24,.24]){R.pasang('kayu',luncur,{z,warna:'#c98a4c'});R.pasang('kuningan',kotak(1.6,.022,.084,{r:.006}),{y:-.012,z})}
  for(const x of [-.56,-.04,.5])R.pasang('kayu',papan(.6,.15,.05,{biji:x*9+20}),{x,y:.068,ry:PI/2,warna:'#b57a42'})
  const dudukan=pahat([[-.27,0],[.27,0],[.27,.19],[.2,.11],[0,.075],[-.2,.11],[-.27,.19]],.1,{r:.012})
  for(const [x,r] of [[-.5,.29],[.36,.286]]){R.pasang('kayuGelap',dudukan,{x,y:.112,ry:PI/2});rebah('kain',[[r,0],[r+.013,.004],[r+.013,.076],[r,.08]],x-.04,{warna:'#7d4b2b'})}
  R.jadi(g,{nama:'roket',diam:false})
  g.userData.ukur=[2.1,1.2,.9]
  g.userData.wajah={x:.13,y:Y+.02,s:.0118,tangan:false}
  return g
}

/** Tabung dorong: kaca berisi cahaya dengan tutup kuningan. Corongnya di belakang, jadi arah dorongnya terbaca. */
function tabungDorong(M,{besar,rem}){
  const g=new Group(),R=perakit(M,{ao:false}),r=besar?.36:.215,l=besar?1.02:.5,Y=r+.14
  const [badan,isi,pancar]=rem?['#2b5fb8','#7fe4ff','#1a86ea']:['#d2452f','#ffc74f','#ff7a0c']
  R.di({sx:rem?-1:1,sy:1,sz:1},q=>{
    const rebah=(b,titik,x,o)=>q.pasang(b,bubut(titik,{sisi:besar?28:22}),{x,y:Y,rz:-PI/2,...o})
    rebah('lampu',[[0,0],[r*.6,0],[r*.66,l*.5],[r*.6,l],[0,l]],-l/2,{warna:isi,bahan:{unik:true,pancar:isi,terang:1.15,kasar:.4,tanpaBayang:true}})
    rebah('kaca',[[r*.97,0],[r*1.01,l*.5],[r*.97,l]],-l/2,{warna:pancar,bahan:{kaca:[.34,.97],kasar:.16,tanpaBayang:true}})
    // Tutup depan membulat, pelat belakang datar, dan bibir kuningan di kedua ujung kacanya.
    rebah('cat',[[r*1.02,0],[r*1.04,.03],[r,.1],[r*.82,.1+r*.44],[r*.45,.1+r*.68],[0,.1+r*.74]],l/2+.05,{warna:badan,bahan:cat})
    rebah('cat',[[0,-.1],[r*.7,-.1],[r*.98,-.06],[r*1.04,-.02],[r*1.02,0]],-l/2-.05,{warna:badan,bahan:cat})
    for(const x of [-l/2-.06,l/2-.02])rebah('kuningan',[[r*.9,0],[r*1.1,0],[r*1.13,.02],[r*1.13,.06],[r*1.1,.08],[r*.9,.08]],x)
    for(const a of [.62,PI-.62,PI+.62,-.62])q.pasang('kuningan',tabung(r*.075,r*.075,l,{sisi:7,r:0}),{x:-l/2,y:Y+r*1.04*cos(a),z:r*1.04*sin(a),rz:-PI/2})
    const c=besar?1:.68
    rebah('tembaga',[[.11*c,.24*c],[.125*c,.23*c],[.13*c,.13*c],[.21*c,0],[.19*c,0],[.11*c,.1*c],[.05*c,.17*c],[0,.17*c]],-l/2-.13-.22*c)
    // Alas kecil: dua dudukan kayu di atas sebilah papan.
    q.pasang('kayu',papan(l+.42,r*1.5,.055,{biji:besar?4:9}),{warna:'#b57a42'})
    const d=pahat([[-r*.78,0],[r*.78,0],[r*.78,r*.62],[r*.5,r*.32],[0,.085+r*.02],[-r*.5,r*.32],[-r*.78,r*.62]],.11,{r:.012})
    for(const x of [-l/2-.01,l/2+.01])q.pasang('kayuGelap',d,{x,y:.05,ry:PI/2})
  })
  R.jadi(g,{nama:'tabung',diam:false})
  g.userData.ukur=[2,1,.8]
  g.userData.wajah={x:0,y:Y+.01,z:r*.985,s:besar?.0132:.0086,tangan:false}
  g.userData.nyala=g.children.find(x=>x.material.emissiveIntensity>0&&!x.material.transparent)?.material
  g.userData.moncong=(rem?1:-1)*(l/2+.13+.22*(besar?1:.68));g.userData.tinggi=Y;g.userData.jari=.2*(besar?1:.68)
  return g
}

/** Puncak es bersisi tajam untuk cakrawala. */
function puncak(biji,sisi=13,lapis=7){
  const t=[],di=(i,j)=>{
    const a=TAU*(j%sisi)/sisi,f=i/lapis,n=gunung(cos(a)*1.9+biji*3.1,f*3,sin(a)*1.9,3)-.5,r=(1-f)**.9*(1+1.1*n*(1-f*.6))
    return [r*cos(a)+f*.16*sin(biji*7),f*1.2*(1+.35*n),r*sin(a)]
  }
  for(let i=0;i<lapis;i++)for(let j=0;j<sisi;j++){const a=di(i,j),b=di(i,j+1),c=di(i+1,j+1),d=di(i+1,j);t.push(...a,...d,...b);if(i<lapis-1)t.push(...b,...d,...c)}
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(t,3));g.computeVertexNormals()
  return uvKotak(g)
}

/** Tepi danau dan padang salju di sekelilingnya. */
function permukaan(x,z){
  const a=atan2(z+5,x),d=hypot(x/13,(z+5)/24)+.3*(gunung(cos(a)*1.8+4,sin(a)*1.8,2,3)-.5),jauh=lembut(1,2.6,d)
  return ES-1.9+2.06*lembut(.84,1.03,d)+jauh*(4.6*gunung(x*.05+9,1.7,z*.05,4)-1)+lembut(1,1.25,d)*.55*gunung(x*.23,4.1,z*.23,3)
}

/** Ekor komet: pita cahaya berserat yang mengalir menjauhi matahari. */
function bahanEkor(M,{warna,kuat,halus=1.5}){
  const m=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,toneMapped:false,
    uniforms:{uDerau:M.U.uDerau,uWaktu:M.U.uWaktu,uWarna:{value:new Color(warna)},uKuat:{value:kuat},uHalus:{value:halus}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;}`,
    fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D uDerau;uniform vec3 uWarna;uniform float uKuat,uWaktu,uHalus;
      void main(){float x=vUv.x,y=abs(vUv.y*2.-1.);
        float s=texture2D(uDerau,vec2(x*.3-uWaktu*.016,vUv.y*.8)).r*.6+texture2D(uDerau,vec2(x*.8-uWaktu*.04,vUv.y*2.1+.3)).g*.45;
        float a=pow(max(0.,1.-y),uHalus)*pow(max(0.,1.-x),1.5)*smoothstep(0.,.02,x)*mix(1.,.2+1.5*s*s*1.6,smoothstep(0.,.2,x));
        gl_FragColor=vec4(uWarna*uKuat*a,1.);}`})
  M.simpanBuang(()=>m.dispose())
  return m
}
const pitaEkor=(l,awal,akhir,lengkung=0,n=22)=>{
  const g=new PlaneGeometry(1,1,n,4),a=g.attributes.position
  for(let i=0;i<a.count;i++){const u=a.getX(i)+.5,v=a.getY(i)*2;a.setXYZ(i,u*l-awal*.8,v*(awal+(akhir-awal)*u**.8)+lengkung*u*u,0)}
  return g
}

/** Satu rakitan yang digambar berkali-kali. Tiap bahannya satu InstancedMesh. Dipakai juga oleh tempat lain. */
export function kembar(M,isi,n,{induk=M.adegan,bayang=true}={}){
  const R=perakit(M,{ao:false}),sementara=new Group(),x=new Matrix4(),q=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3()
  isi(R);R.jadi(sementara,{diam:false})
  const daftar=sementara.children.map(c=>{const m=new InstancedMesh(c.geometry,c.material,n);m.count=0;m.frustumCulled=false;m.castShadow=bayang&&c.castShadow;m.receiveShadow=true;induk.add(m);return m})
  const atur=(i,x)=>{for(const m of daftar)m.setMatrixAt(i,x)}
  return {daftar,atur,taruh(i,{x:a=0,y=0,z=0,s=1,sy=s,ry=0,rx=0}){atur(i,x.compose(v.set(a,y,z),q.setFromEuler(e.set(rx,ry,0)),u.set(s,sy,s)))},
    jadi(k){for(const m of daftar){m.count=k;m.visible=k>0;m.instanceMatrix.needsUpdate=true}}}
}

export default function bangun(M,P){
  M.aturLangit({zenit:'#050a26',tengah:'#12327e',ufuk:'#8fd4e6',bawah:'#2f6b98',lebarUfuk:.075,nebula:['#3f5fe0','#1fa9c4'],awan:.5,bintang:3.4,biji:8,pantulTanah:'#b9cfe6',
    matahari:{putar:118,angkat:17,warna:'#ffe2bc',kuat:4.6},cahayaLangit:1.3,
    kabut:{jauh:.0042,rendah:.005,surut:.5,mulai:28,warna:'#86bfe0',cahaya:'#e6f4ff'}})
  const planet=M.langit.planet({jari:26,jenis:'samudra',warna:['#1c62b4','#3aa88a','#f6fcff'],udara:'#a8e2ff',biji:6,condong:.42,bulan:[{jari:3,orbit:1.75,fase:2.5,miring:.55,laju:.02,warna:'#f0dcc4'}]})
  M.aturAir({jenis:'es',y:ES,pusat:[0,-3],petak:46,dangkal:'#a5d8ea',dalam:'#1d5088',buih:'#f4faff',kilap:.26,ombak:.12})

  // Padang salju, puncak es di cakrawala, dan bongkah di tepi danau.
  const S=perakit(M,{ao:false}),alas=new PlaneGeometry(190,150,110,96).rotateX(-PI/2).translate(0,0,-48),q=alas.attributes.position
  for(let i=0;i<q.count;i++)q.setY(i,permukaan(q.getX(i),q.getZ(i)))
  alas.computeVertexNormals()
  S.pasang('pasir',uvKotak(alas),{warna:'#e6effb',bahan:{lapuk:[0,0,0,0],skala:.16,timbul:.8}})
  for(const [x,z,s,b] of [[-11.5,-9,1.7,1],[-13.5,-3,2.2,2],[12.8,-13,2.3,3],[10.8,-19,1.5,4],[-7.5,-25,1.5,5],[3.4,-27.5,1.3,6],[14.4,-3,1.7,7],[-1.8,-31,1.9,8]])
    S.pasang('batuKarang',batu(s,{biji:30+b,rincian:3,pipih:.72,kasar:.55}),{x,z,y:permukaan(x,z)-.15*s,ry:b,warna:'#6f7c9c',bahan:salju})
  S.jadi(M.adegan,{nama:'salju'})
  // Tiap puncak: arah dari kamera, jarak, dan tingginya dalam derajat pandang.
  const deret=[[-11.6,78,4.9],[-7.4,96,3.9],[-3.4,110,3.4],[.8,118,3],[4.4,124,2.7],[-15.5,98,4.2],[-20.5,104,4.8],[-25.5,92,3.9],[-31,86,5.6],[-37,90,5],[11,120,3.1],[15,112,3.5],[19.5,118,3.3],[30.5,96,5.2],[35,88,6.6],[41,92,5.4]]
  for(const biji of [1,2])M.adegan.add(tabur(M,{geometri:puncak(biji),bahan:M.bahan('batu',{warna:'#ffffff',skala:.05,timbul:.9,...salju}),jumlah:10,biji,cermin:true,nama:'puncak',
    letak:(r,i)=>{const [d,j,t]=deret[i*2+biji-1]||[0,0,0];return t?{x:sin(d*PI/180)*j,z:14-cos(d*PI/180)*j,y:-.8,s:j*Math.tan(t*PI/180)*.98+1.6,warna:r.pilih(['#7f8fb8','#93a4c8','#6d7ca6'])}:null}}))
  const langitRendah=serbukBintang(M,{jumlah:230,luas:[-95,5,-158,95,56,-132],besar:8,kuat:1.5,warna:['#fff3d6','#cfe6ff','#ffffff'],biji:9})
  langitRendah.t.renderOrder=-50

  // Komet. Ekornya selalu menjauhi matahari, ke mana pun kometnya bergerak di langit.
  const komet=new Group(),kc=new Vector3(),kx=new Vector3(),ky=new Vector3(),km=new Matrix4(),inti=buatPendar(M,{jari:9,warna:'#d8f6ff',kuat:1.7})
  const ekor=[[pitaEkor(74,1,11,-16),{warna:'#ffe3b8',kuat:.75,halus:1.3}],[pitaEkor(104,.9,3.4),{warna:'#6fd0ff',kuat:1.35,halus:1.6}],[pitaEkor(30,1.7,3.6,-1),{warna:'#f2fdff',kuat:1.1,halus:2.2}]]
    .map(([g,o])=>{const m=new Mesh(g,bahanEkor(M,o));m.renderOrder=4;m.frustumCulled=false;m.userData.kuat=o.kuat;komet.add(m);return m})
  inti.material.uniforms.uKabut={value:M.U.uKabut.value.clone().multiplyScalar(0)};inti.renderOrder=5
  komet.add(inti);komet.userData.asal=new Vector3()
  M.langit.grup.add(komet)
  /** Sumbu benda langit di arah kc: x menjauhi matahari, z ke arah kita. */
  const sumbuLangit=q=>{
    kx.copy(M.langit.sinar).negate().addScaledVector(kc,M.langit.sinar.dot(kc)).normalize()
    ky.crossVectors(kx,kc).normalize()
    return q.setFromRotationMatrix(km.makeBasis(kx,ky,kc.clone().negate()))
  }
  let dekat=0,rumahKomet=[8.5,10.4]
  /** Letakkan komet di langit. k 0 jauh seperti biasa, 1 paling dekat saat roketnya berhasil. */
  const aturKomet=(k,t=0)=>{
    dekat=k
    kc.copy(arah(rumahKomet[0]-2.4*k+.4*sin(t*.05),rumahKomet[1]+.25*sin(t*.037)))
    sumbuLangit(komet.quaternion)
    komet.userData.asal.copy(kc).multiplyScalar(250)
    komet.scale.setScalar(1+.8*k)
    for(const m of ekor)m.material.uniforms.uKuat.value=m.userData.kuat*(1+.6*k)
  }
  M.ambien(t=>aturKomet(dekat,t))

  // Jalur angka. y 0 adalah muka relnya, x 0 tengah papan.
  const jalur=new Group(),J=perakit(M)
  M.adegan.add(jalur)
  const KIRI=-10.4,KANAN=5.6,bentang=KANAN-KIRI
  for(const z of [-.24,.24])J.pasang('besi',kotak(bentang,.075,.07,{r:.02}),{x:(KIRI+KANAN)/2,y:-.075,z,warna:'#b9c4d2',bahan:{kasar:.8}})
  for(let i=0,n=round(bentang/.39);i<n;i++)J.pasang('kayuTua',papan(1.02,.22,.085,{biji:i+3}),{x:KIRI+(i+.5)*bentang/n,y:-.16,ry:PI/2,warna:i%3?'#9c7650':'#8a6644',bahan:salju})
  for(const z of [-.33,.33])for(let i=0;i<6;i++){const l=bentang/6;J.pasang('kayuTua',kotak(l-.02,.46,.13,{r:.025}),{x:KIRI+(i+.5)*l,y:-.62,z,warna:i%2?'#a57747':'#99703f',bahan:salju})}
  for(const x of [NOL-.42,-NOL+.42]){for(const z of [-.4,.4])J.pasang('kuningan',kotak(.1,.54,.05,{r:.015}),{x,y:-.66,z});J.pasang('kuningan',kotak(.1,.05,.84,{r:.015}),{x,y:-.67})}
  // Lengkung kayu di antara tiangnya, seperti jembatan air tua. Pantulannya di es menutup lingkarannya.
  const RUANG=1.95,TIANG=9,busur=cincin(.88,.07,{sisi:22,ruas:7,busur:PI})
  for(let i=0;i<TIANG;i++){
    const x=KANAN+.25-i*RUANG
    for(const z of [-.36,.36]){
      J.pasang('kayuTua',tabung(.115,.095,5.2,{sisi:9,r:.02}),{x,y:-5.82,z,rx:z>0?-.045:.045,warna:'#8f6a45',bahan:salju})
      J.pasang('kuningan',tabung(.125,.125,.075,{sisi:12,r:.012}),{x,y:-1.62,z:z*1.03})
      if(i<TIANG-1)J.pasang('kayuTua',busur,{x:x-RUANG/2,y:-1.54,z:z-.07,rx:PI/2,warna:'#a57747',bahan:salju})
    }
    J.pasang('kayuTua',kotak(.09,.12,.86,{r:.02}),{x,y:-1.62,bahan:salju})
  }
  for(const x of [NOL-.42,-NOL+.42])p.lentera(J,{x,y:-.11,z:.42,s:.42})
  // Rumah roket di pangkal jalur: dinding papan, atap tembaga melengkung, dan pintu yang selalu terbuka.
  J.di({x:-9.75},R=>{
    const l=3.1,r=1.16,setengah=(a,b,t)=>bubut([[a,0],[b,0],[b,t],[a,t],[a,0]],{sisi:26,mulai:PI,busur:PI})
    for(let i=0;i<10;i++)R.pasang('kayuTua',papan(2.62,.3,.09,{biji:i+40}),{x:.15+i*.31,y:-.17,ry:PI/2,warna:i%2?'#9c7650':'#8d6946',bahan:salju})
    for(const z of [-r+.04,r-.04]){
      for(let i=0;i<4;i++)R.pasang('kayuTua',papan(l,.21,.07,{biji:i+52}),{x:l/2,y:.03+i*.2,z,rx:PI/2,warna:i%2?'#b07c49':'#a3713f',bahan:salju})
      for(const x of [.04,l/2,l-.04])R.pasang('kuningan',kotak(.09,.82,.05,{r:.014}),{x,y:-.1,z:z*1.045})
    }
    R.pasang('genteng',setengah(r-.02,r+.07,l+.3),{x:-.12,y:.7,rz:-PI/2,warna:'#3f8f93',bahan:salju})
    for(const x of [-.15,l*.5-.05,l+.12])R.pasang('kuningan',setengah(r-.03,r+.12,.1),{x,y:.7,rz:-PI/2})
    R.pasang('kayuTua',setengah(0,r,.08),{x:.02,y:.7,rz:-PI/2,warna:'#8d6340',bahan:salju})
    for(const x of [l*.25,l*.75]){R.pasang('kuningan',cincin(.21,.034,{sisi:24,ruas:7}),{x,y:.36,z:r+.045,rx:PI/2});R.pasang('lampu',tabung(.2,.2,.03,{sisi:20}),{x,y:.36,z:r+.02,rx:PI/2,warna:'#ffd894',bahan:{pancar:'#ff9f3c',terang:1.2,tanpaBayang:true}})}
    p.lentera(R,{x:l+.22,y:1.42,z:0,s:.6,gantung:true})
  })
  // Es yang menggantung di bawah balok.
  for(let i=0;i<34;i++){const x=KIRI+.3+(i+.5*sin(i*7.3)**2)*(bentang-.4)/34,t=.12+.26*abs(sin(i*2.7));J.pasang('es',tabung(.004,.028+t*.06,t,{sisi:6}),{x,y:-.6-t,z:.36,warna:'#d4f1ff',bahan:{kasar:.5,tanpaBayang:true}})}
  J.jadi(jalur,{nama:'jalur'})

  // Tabung cahaya: terisi sampai tempat roket, lebihnya sesudah bendera berwarna jingga.
  const TY=-.4,TZ=.5,pipa=()=>tabung(.066,.066,1,{sisi:14,r:0}).rotateZ(-PI/2)
  const cahaya=(w,pancar,terang)=>{const m=new Mesh(pipa(),M.bahan('lampu',{unik:true,warna:w,pancar,terang}));m.position.set(NOL,TY,TZ);m.userData.tanpaPeta=true;jalur.add(m);return m}
  const TOSKA=new Color('#0fd9c4'),EMAS=new Color('#ffa92e'),isi=cahaya('#1fbfae','#0fd9c4',1.25),lebih=cahaya('#e8662a','#ff5a1f',1.7),T=perakit(M,{ao:false})
  T.pasang('kaca',tabung(.112,.112,PANJANG,{sisi:18,r:0}),{x:NOL,y:TY,z:TZ,rz:-PI/2,bahan:{kaca:[.02,.55],tanpaBayang:true}})
  T.pasang('karet',tabung(.052,.052,PANJANG,{sisi:8,r:0}),{x:NOL,y:TY,z:TZ-.03,rz:-PI/2,warna:'#14283e'})
  for(const x of [NOL-.07,-NOL])T.pasang('kuningan',tabung(.15,.15,.1,{sisi:18,r:.02}),{x,y:TY,z:TZ,rz:-PI/2})
  T.jadi(jalur,{nama:'pipa'})

  const x4=new Matrix4(),tak=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),w=new Vector3()
  const siap=(geo,b,n,induk=jalur)=>{const m=new InstancedMesh(geo,b,n);m.count=0;m.frustumCulled=false;m.userData.tanpaPeta=true;induk.add(m);return m}
  const sel=kembar(M,R=>{R.pasang('kuningan',tabung(.13,.13,.04,{sisi:16,r:.012}),{x:-.02,rz:-PI/2});R.pasang('kuningan',kotak(.028,.13,.03,{r:.008}),{y:.1})},24,{induk:jalur,bayang:false})
  // Kaki batu bersalju di muka es, satu untuk tiap tiang.
  const kaki=kembar(M,R=>{R.pasang('batuKarang',batu(.3,{biji:5,rincian:2,pipih:.5}),{y:-.1,warna:'#76839f',bahan:salju});R.pasang('pasir',batu(.46,{biji:8,rincian:2,pipih:.3,kasar:.3}),{x:.08,y:-.09,z:.06,warna:'#eef4fc',bahan:{lapuk:[0,0,0,0]}})},TIANG*2,{bayang:false})

  // Bendera tujuan: kainnya direntang kawat, karena di bulan tidak ada angin. Kerahnya melingkari tabung cahaya tepat di angkanya.
  const penanda=new Group(),kibar=new Group(),kerah=new Group(),B=perakit(M,{ao:false}),K=perakit(M,{ao:false}),H=perakit(M,{ao:false}),ayun=pegas(0,{kaku:7,redam:.16})
  B.pasang('kayuMuda',tabung(.036,.026,2.36,{sisi:10}),{y:-.62,warna:'#fbf1dc'})
  B.pasang('kuningan',bola(.052,{sisi:12}),{y:1.72});B.pasang('kuningan',tabung(.075,.06,.16,{sisi:12}),{y:-.1})
  B.jadi(penanda,{nama:'tiang bendera',diam:false})
  const kain=new PlaneGeometry(.8,.52,16,6).translate(.41,0,0),ka=kain.attributes.position
  for(let i=0;i<ka.count;i++){const x=ka.getX(i),y=ka.getY(i),b=.26-y;ka.setZ(i,b*(.075*sin(x*12)+.04*sin(x*6+2)));ka.setY(i,y-.05*b*(1+cos(x*12)))}
  kain.computeVertexNormals()
  K.pasang('kain',uvKotak(kain),{y:1.4,warna:'#ffc42e',bahan:{tembus:'#8a5a14'}});K.pasang('kuningan',tabung(.012,.012,.82,{sisi:6,r:0}),{y:1.665,rz:-PI/2})
  K.jadi(kibar,{nama:'kain bendera',diam:false})
  penanda.add(kibar);penanda.position.z=-.36
  H.pasang('lampu',cincin(.155,.034,{sisi:26,ruas:9}),{x:.034,rz:PI/2,warna:'#ffc93a',bahan:{pancar:'#ffa51e',terang:.75,tanpaBayang:true}})
  H.pasang('lampu',pahat([[-.13,0],[.13,0],[0,-.17]],.05,{r:.016}),{y:-.2,z:.02,warna:'#ffc93a',bahan:{pancar:'#ffa51e',terang:.75,tanpaBayang:true}})
  H.jadi(kerah,{nama:'kerah',diam:false})
  const kilauTujuan=buatPendar(M,{jari:.5,warna:'#ffc84a',kuat:.5})
  kilauTujuan.position.z=.2
  kerah.add(kilauTujuan);kerah.position.set(0,TY,TZ)
  jalur.add(penanda,kerah)
  // Pos yang sudah dicapai: tiang pendek dengan lentera yang tetap menyala.
  const pos=kembar(M,R=>{R.pasang('kayuMuda',tabung(.03,.024,1.18,{sisi:8}),{y:-.4,warna:'#fbf1dc'});R.pasang('kain',pahat([[0,0],[.34,-.11],[0,-.22]],.012,{r:0}),{y:.74,warna:'#38b48b'});p.lentera(R,{y:.76,s:.36})},5,{induk:jalur,bayang:false})
  const sinarPos=siap(new PlaneGeometry(1.3,1.3),M.pendar({warna:'#ffc067',kuat:.55}),5)

  // Lintasan perkiraan selama tabung dipegang.
  const dugaMaju=siap(new PlaneGeometry(.3,.3),M.pendar({warna:'#ffd05e',kuat:1.5}),64),dugaMundur=siap(new PlaneGeometry(.3,.3),M.pendar({warna:'#7fdcff',kuat:1.5}),64)
  const ujung=buatPendar(M,{jari:.86,warna:'#ffd05e',kuat:1.1,pola:'cincin'}),duga={ke:0,dari:0,ada:false}
  ujung.visible=false;jalur.add(ujung)
  for(const m of [dugaMaju,dugaMundur,sinarPos])m.renderOrder=6
  const gambarDuga=t=>{
    const {dari,ke,ada}=duga,l=abs(ke-dari),n=min(60,max(ada?1:0,round(l/.17))),m=ke<dari?dugaMundur:dugaMaju
    dugaMaju.count=dugaMundur.count=0
    if(!ada)return
    for(let i=0;i<n;i++){const k=(i+1)/n,s=.62+.5*max(0,cos((k*l*2.2-t*5)))**3;m.setMatrixAt(i,x4.makeScale(s,s,1).setPosition(dari+(ke-dari)*k,.03,.62))}
    m.count=n;m.instanceMatrix.needsUpdate=true
  }

  // Api roket: selubung yang melebar di corong dan meruncing di ujungnya, inti terang di dalam.
  const bentukApi=new LatheGeometry([[.12,0],[.17,.08],[.165,.24],[.12,.55],[.055,.85],[0,1]].map(([r,y])=>new Vector2(r,y)),18).rotateZ(PI/2)
  const buatApi=(luar,dalam)=>{
    const g=new Group(),a=new Mesh(bentukApi,M.pendar({warna:luar,kuat:2.6,pola:'kerucut'})),b=new Mesh(bentukApi,M.pendar({warna:dalam,kuat:4,pola:'kerucut'})),c=buatPendar(M,{jari:1,warna:luar,kuat:1.1})
    for(const m of [a,b]){m.userData.tanpaPeta=true;m.renderOrder=8;m.frustumCulled=false}
    g.add(a,b,c);g.visible=false
    const A={g,n:0,kelip(t){if(A.n<.01){g.visible=false;return}g.visible=true;const k=1+.1*sin(t*47)+.07*sin(t*71+1);a.scale.set(A.n*3.6*k,.6+1.5*A.n,.6+1.5*A.n);b.scale.set(A.n*2.1*k,.35+.85*A.n,.35+.85*A.n);c.scale.setScalar((.25+.95*A.n)*k)}}
    return A
  }
  const apiUtama=buatApi('#ff7a22','#ffe9a6'),apiMaju=buatApi('#ff7a22','#ffe9a6'),apiMundur=buatApi('#3fb8ff','#e9fbff'),semuaApi=[apiUtama,apiMaju,apiMundur]
  apiUtama.g.position.set(-1.05,.5,0);apiMundur.g.rotation.y=PI

  // Bantalan tabung di atas es, dan bingkai depan di dua sudut layar.
  const TB=.1,alasTabung=kembar(M,R=>{
    R.pasang('pasir',batu(1.32,{biji:12,rincian:3,pipih:.12,kasar:.3,datar:.4}),{y:-.09,warna:'#eef4fc',bahan:{lapuk:[0,0,0,0]}})
    R.pasang('batu',tabung(1.02,.98,TB,{sisi:30,r:.03}),{warna:'#8f9bb4',bahan:{lapuk:[0,.55,0,.4],debu:'#f3f8ff'}})
    R.pasang('kuningan',cincin(.86,.022,{sisi:36,ruas:6}),{y:TB-.022})
  },4,{bayang:false})
  const depan=[new Group(),new Group()]
  depan.forEach((g,i)=>{
    const R=perakit(M),s=i?-1:1
    R.pasang('batuKarang',batu(1.35,{biji:81+i,rincian:3,pipih:.5,kasar:.5}),{y:-.2,warna:'#6f7c9c',bahan:salju})
    R.pasang('pasir',batu(1.75,{biji:91+i,rincian:3,pipih:.24,kasar:.3}),{x:s*.85,y:-.14,z:.45,warna:'#eef4fc',bahan:{lapuk:[0,0,0,0]}})
    if(i)for(const [x,z,r,t,a,b,c] of [[.1,.1,.34,1.9,.1,1,'#a9dcf2'],[-.55,.3,.24,1.25,.42,2,'#c4ecfa'],[.62,.25,.26,1.4,-.36,3,'#8fc9ea'],[-.2,.75,.17,.8,.25,4,'#d8f4ff'],[.35,.8,.15,.62,-.3,5,'#bfe6f7']])
      R.pasang('es',kristal(r,t,{biji:b}),{x,z,y:.18,rz:a,warna:c,bahan:{kasar:.32,lapuk:[0,.3,0,.6],debu:'#ffffff'}})
    else{
      // Pompa tempat tabung dorong diisi: tangki tembaga, penunjuk isi, dan selang ke bawah salju.
      p.tiangLentera(R,{x:-.35,z:-.25,y:.42,tinggi:2,lengan:.5,ry:.1,s:.95})
      R.di({x:.72,y:.2,z:.35},q=>{
        q.pasang('tembaga',bubut([[0,0],[.36,0],[.385,.05],[.385,.74],[.33,.9],[.17,1],[0,1.03]],{sisi:28}))
        for(const y of [.1,.62])q.pasang('kuningan',bubut([[.37,0],[.4,0],[.41,.02],[.41,.06],[.4,.08],[.37,.08]],{sisi:28}),{y})
        q.pasang('kuningan',tabung(.075,.06,.16,{sisi:14}),{y:1});q.pasang('kuningan',cincin(.13,.024,{sisi:18,ruas:6}),{y:1.14})
        q.pasang('kuningan',tabung(.012,.012,.24,{sisi:6,r:0}),{x:-.12,y:1.165,rz:-PI/2});q.pasang('kuningan',tabung(.012,.012,.24,{sisi:6,r:0}),{y:1.165,z:-.12,rx:PI/2})
        q.pasang('kuningan',cincin(.15,.026,{sisi:22,ruas:7}),{y:.4,z:.385,rx:PI/2});q.pasang('kertas',tabung(.145,.145,.02,{sisi:20}),{y:.4,z:.375,rx:PI/2,warna:'#fff3d8'})
        q.pasang('karet',kotak(.02,.11,.012,{r:.003}),{y:.4,z:.4,rz:-.7,warna:'#c8452f'})
      })
      p.pipa(R,[[.72,1.24,.35],[.74,1.42,.36],[.98,1.5,.42],[1.34,1.3,.5],[1.45,.2,.55]],{r:.05})
    }
    R.jadi(g,{nama:'depan'});M.adegan.add(g)
  })

  // Tanjakan di ujung jalur: menikung ke belakang lalu naik ke langit di atas kuda-kuda yang makin tinggi.
  // Di layar lebar tanjakannya digeser miring ke kanan supaya tidak tertutup kartu petunjuk.
  const lereng=new Group(),asalNaik=[[5.4,0,0],[7.6,0,-.7],[9.7,.05,-3.2],[10.9,.35,-8],[11.1,1.1,-16],[10.6,2.5,-26],[9.8,5,-37],[9.2,8.6,-47],[9,11.4,-53]]
  const naik=new CatmullRomCurve3(asalNaik.map(a=>new Vector3(...a)),false,'catmullrom',.5)
  const N=perakit(M,{ao:false}),titik=naik.getSpacedPoints(64),sisi=o=>titik.map((a,i)=>{const b=titik[min(64,i+1)],c=titik[max(0,i-1)],dx=b.x-c.x,dz=b.z-c.z,j=hypot(dx,dz)||1;return new Vector3(a.x-dz/j*o,a.y-.04,a.z+dx/j*o)})
  for(const o of [-.24,.24])N.pasang('besi',tali(sisi(o),{r:.05,sisi:5,ruas:120}),{warna:'#b9c4d2'})
  for(const o of [-.34,.34])N.pasang('kayuTua',tali(sisi(o),{r:.13,sisi:5,ruas:120}),{y:-.32,warna:'#a57747',bahan:salju})
  lereng.matrixAutoUpdate=false;jalur.add(lereng)
  N.jadi(lereng,{nama:'tanjakan'})
  const kayuNaik=M.bahan('kayuTua',{warna:'#94704b',...salju}),JARAK=17
  const palang=siap(papan(1.02,.24,.09,{biji:5}),kayuNaik,130),kuda=siap(tabung(.12,.09,1,{sisi:7,r:0}),kayuNaik,JARAK*2),palangKuda=siap(kotak(1,.16,.09,{r:.02}),kayuNaik,JARAK*3)
  const arahJ=new Vector3(),lampuJalan=siap(new PlaneGeometry(1,1),M.pendar({warna:'#ffc067',kuat:1.1}),96)
  lampuJalan.renderOrder=6
  /** Lampu landasan di kedua tepi tanjakan. Yang sudah dilewati roket menyala terang. */
  const nyalakanJalan=n=>{
    for(let i=0;i<48;i++){
      const k=(i+.5)/48;naik.getPointAt(k,w);naik.getTangentAt(k,arahJ);const j=hypot(arahJ.x,arahJ.z)||1,s=(k<n?1.15:.34)*(1+k*.9)
      for(const o of [-1,1])lampuJalan.setMatrixAt(i*2+(o>0?1:0),x4.makeScale(s,s,1).setPosition(w.x-arahJ.z/j*.46*o,w.y+.05,w.z+arahJ.x/j*.46*o))
    }
    lampuJalan.count=96;lampuJalan.instanceMatrix.needsUpdate=true
  }
  const taruhTanjakan=(geser,tinggi)=>{
    lereng.matrix.set(1,0,-geser,0, 0,tinggi,0,0, 0,0,1,0, 0,0,0,1);lereng.matrixWorldNeedsUpdate=true
    naik.points.forEach((a,i)=>a.set(asalNaik[i][0]-geser*asalNaik[i][2],asalNaik[i][1]*tinggi,asalNaik[i][2]));naik.updateArcLengths()
    for(let i=0;i<130;i++){const k=(i+.5)/130;naik.getPointAt(k,w);naik.getTangentAt(k,arahJ);palang.setMatrixAt(i,x4.compose(w.setY(w.y-.13),tak.setFromEuler(e.set(0,-atan2(arahJ.z,arahJ.x)+PI/2,0)),u.set(1,1,1)))}
    palang.count=130;palang.instanceMatrix.needsUpdate=true
    const kakiKe=(i,o,ke)=>{
      const k=(i+.6)/JARAK;naik.getPointAt(k,ke);naik.getTangentAt(k,arahJ)
      const j=hypot(arahJ.x,arahJ.z)||1;ke.x+=-arahJ.z/j*.4*o;ke.z+=arahJ.x/j*.4*o
      return max(ES,permukaan(ke.x,ke.z+jalur.position.z))-jalur.position.y-.3
    }
    let n=0,m=0
    for(let i=0;i<JARAK;i++)for(const o of [-1,1]){
      const dasar=kakiKe(i,o,w),t=max(.1,w.y-.35-dasar)
      kuda.setMatrixAt(n++,x4.compose(v.set(w.x,dasar,w.z),tak.identity(),u.set(1+i*.04,t,1+i*.04)))
      if(o>0&&i<JARAK-1){
        const lanjut=new Vector3(),d2=kakiKe(i+1,o,lanjut)
        for(let y=1.7;y<t-.6&&m<JARAK*3;y+=2.9){
          const a=v.set(w.x,dasar+y,w.z).clone(),b=lanjut.clone().setY(min(lanjut.y-.6,d2+y)),l=a.distanceTo(b)
          palangKuda.setMatrixAt(m++,x4.compose(a.lerp(b,.5),tak.setFromUnitVectors(kx.set(1,0,0),b.sub(a).normalize()),u.set(l,1.2,1.2)))
        }
      }
    }
    kuda.count=n;palangKuda.count=m;kuda.instanceMatrix.needsUpdate=palangKuda.instanceMatrix.needsUpdate=true
  }

  // Hujan bintang jatuh yang semuanya searah, hanya saat perayaan.
  const jatuh=new InstancedMesh(pitaEkor(1,.012,.004,0,8),bahanEkor(M,{warna:'#dff4ff',kuat:1.5,halus:1}),9)
  jatuh.frustumCulled=false;jatuh.visible=false;jatuh.renderOrder=4;jatuh.userData.asal=new Vector3();M.langit.grup.add(jatuh)

  let ditata=0,jeda=TERBANG,posKini=0
  const meluncur={}
  const L={
    kamera:{angkat:5,fov:52,angkatRebah:8,fovRebah:36},
    rona:'dingin',pasca:{pajanan:1.08,vinyet:.34,mekar:.2},suasana:'cincin',
    teduh:{pusat:new Vector3(-1,0,2),jari:12},
    sorot:()=>[0,.6,3.4,9.5],
    bidang:i=>i.model==='roket'?'papan':{lantai:ES+TB},
    hadap:{roket:0,bintang:-.24,planet:-.24,bulan:.24,satelit:.24},
    besar:{roket:1.27,bintang:1.5,planet:1.5,bulan:1.5,satelit:1.5},
    rupa:{roket,bintang:M=>tabungDorong(M,{}),planet:M=>tabungDorong(M,{besar:true}),bulan:M=>tabungDorong(M,{rem:true}),satelit:M=>tabungDorong(M,{besar:true,rem:true})},
    tata(){
      const t=P.letak({x:5,y:1.26,size:2.13,model:'roket'}),kiri=5-P.lebar/2,y=P.tegak?7.75:6.95
      jalur.position.copy(t.di);jalur.position.x=0
      for(let i=0;i<TIANG*2;i++)kaki.taruh(i,{x:KANAN+.25-(i>>1)*RUANG,y:ES,z:jalur.position.z+(i%2?.5:-.5),ry:i*1.7,s:.86+.2*sin(i*2.3)})
      kaki.jadi(TIANG*2)
      const lebar=2.05*P.satuan
      for(let i=0;i<4;i++){P.lantai(1.25+2.5*i,5.34,ES,lebar*.27,w);const s=P.skala(w);alasTabung.taruh(i,{x:w.x,y:ES,z:w.z,s,sy:1,ry:i*1.9})}
      alasTabung.jadi(4)
      penanda.scale.y=pos.skala=P.tegak?1:.86
      taruhTanjakan(P.tegak?0:.2,P.tegak?1:.8)
      planet.userData.asal=arah(...(P.tegak?[-8.6,3.6]:[-16.5,8.6])).multiplyScalar(300)
      rumahKomet=P.tegak?[8.6,10.4]:[25,7.4]
      for(const [i,g] of depan.entries()){
        P.lantai(i?5+P.lebar/2-.35:kiri+.55,y,ES,0,g.position)
        g.scale.setScalar((P.tegak?1:.85)*P.skala(g.position))
      }
      if(ditata++)M.air.petakan()
    },
    mulai(){L.batal();M.gerak.hentikan(meluncur);L.jalan=false;tujuan.length=0;L.F=null;L.roket=null;jeda=TERBANG},
    /** Hentikan perayaan dan semua benda sementara. */
    batal(){
      M.gerak.hentikan(L);M.gerak.hentikan(penanda)
      for(const o of terbang.splice(0)){M.gerak.hentikan(o);o.removeFromParent()}
      for(const a of semuaApi)a.n=0
      jatuh.visible=false;duga.ada=ujung.visible=false;emasNyala=0
      nyalakanJalan(0);aturKomet(0,M.waktu)
    },
    tampil({items,view,tapped,awal,benda}){
      const F=view.fuel,b=benda(items[0].id),lama=L.F,i=typeof tapped==='string'&&tapped.startsWith('pick')?+tapped.at(-1):-1,delta=i<0||!lama?0:F.jets[i],selesai=F.pos>=F.length
      const langsung=awal||M.diam||!delta,sampai=delta&&F.pos>lama.pos
      // Kartu petunjuk yang berubah tinggi memasang ulang papan. Luncuran dan perayaannya tetap jalan.
      if(awal&&lama&&['pos','amount','limit','text'].every(k=>lama[k]===F[k])){L.F=F;L.roket=b;taruhPos(posKini);return}
      if(!selesai||langsung)L.batal()
      L.F=F;L.roket=b
      if(F.pos<F.length)tujuan[F.pos]=F.goal
      if(apiUtama.g.parent!==b.badan)b.badan.add(apiUtama.g)
      if(L.batas!==F.limit){
        const k=F.limit<=12?1:F.big,n=round(F.limit/k)
        L.batas=F.limit
        for(let j=1;j<n;j++)sel.taruh(j-1,{x:letakNilai(j*k),y:TY,z:TZ})
        sel.jadi(n-1)
      }
      // Tabung yang tidak bisa dipakai kehilangan cahayanya, sesudah tabung yang terbang selesai menyembur.
      const redup=()=>{for(const it of items)if(it.id.startsWith('pick')){const m=nyalaTabung.get(it.model);if(m)m.emissiveIntensity=it.state==='muted'?.05:1.15}}
      if(langsung)redup()
      else M.gerak.dari(jeda+LAJU,()=>{},{atas:penanda,saat:'redup'}).then(ya=>{if(ya)redup()})
      taruhPos(sampai?F.pos-1:F.pos)
      taruhTujuan(sampai?lama.goal:F.goal,langsung&&!awal&&lama&&lama.goal!==F.goal)
      if(!langsung){
        pasangTabung(b,benda(tapped),delta,L.lepas)
        if(sampai)M.gerak.dari(jeda+LAJU,()=>{},{atas:penanda,saat:'sampai'}).then(ya=>{
          if(!ya)return
          taruhPos(F.pos);M.bunyi('nyala',{kuat:.8});M.kam.hentak(.03)
          M.percik(w.set(letakNilai(lama.goal),1.1,-.36).add(jalur.position),{jumlah:14,naik:2.2,sebar:1.1,berat:1.6})
          if(!selesai)taruhTujuan(F.goal,true)
        })
        else if(F.amount>F.goal&&delta>0)M.gerak.dari(jeda+LAJU*.7,()=>{},{atas:penanda,saat:'lewat'}).then(ya=>{if(ya){ayun.v+=6;M.bunyi('tolak',{bahan:'kain',kuat:.45})}})
      }
      L.lepas=null
      if(selesai&&langsung)L.menang({langsung:true})
      gambarTabung()
    },
    pindah(b,t,{item,tapped,pulang}){
      const {g,badan}=b
      if(b.nama!=='roket'){
        duga.ada=ujung.visible=false
        if(pulang||item.id!==tapped||M.diam)return false
        // Tabung yang dipakai terbang dari sini. Gantinya muncul lagi di bantalannya.
        L.lepas={di:g.position.clone(),s:g.scale.x}
        M.gerak.hentikan(g)
        g.position.copy(t.di);g.rotation.set(0,t.hadap,0);g.scale.setScalar(.001);badan.rotation.z=0
        M.gerak.dari(.42,k=>g.scale.setScalar(t.s*max(.01,k)),{ease:'lenting',tunda:.5,atas:g})
        return true
      }
      const asal=g.position.clone(),r=g.quaternion.clone(),s=g.scale.x,dipakai=typeof tapped==='string'&&tapped.startsWith('pick')
      jeda=L.jalan?.12:TERBANG
      M.gerak.hentikan(g);M.gerak.hentikan(meluncur)
      if(M.diam){g.position.copy(t.di);g.rotation.set(0,t.hadap,0);g.scale.setScalar(t.s);return true}
      const tegak=new Quaternion().setFromEuler(e.set(0,t.hadap,0)),dx=t.di.x-asal.x
      L.jalan=true
      if(!dipakai){
        if(asal.distanceTo(t.di)>.05)M.bunyi('seret',{bahan:'logam',kuat:.4})
        M.gerak.dari(min(.9,.3+abs(dx)*.09),k=>{g.position.lerpVectors(asal,b.tuju.di,k);g.quaternion.copy(r).slerp(tegak,min(1,k*2));g.scale.setScalar(s+(b.tuju.s-s)*k)},{ease:'sinus',atas:meluncur}).then(ya=>{if(ya)L.jalan=false})
        return true
      }
      // Roket melesat begitu tabungnya terpasang, hidungnya terangkat, lalu mengangguk saat mengerem.
      M.gerak.dari(LAJU,(k,q)=>{
        g.position.lerpVectors(asal,b.tuju.di,k);g.quaternion.copy(r).slerp(tegak,min(1,q*3));g.scale.setScalar(s+(b.tuju.s-s)*k)
        badan.rotation.z=Math.sign(dx||1)*(.075*sin(min(1,q*1.5)*PI)-.05*sin(max(0,q-.72)/.28*PI))
      },{ease:'sinus',tunda:jeda,atas:meluncur}).then(ya=>{if(ya){L.jalan=false;badan.rotation.z=0}})
      return true
    },
    angkat(b){
      M.bunyi('angkat',{bahan:'logam',kuat:.5})
      const i=+b.item.id.at(-1),F=L.F
      if(b.nama==='roket'){M.gerak.hentikan(meluncur);L.jalan=false}
      if(b.nama==='roket'||!F)return
      duga.dari=letakNilai(F.amount);duga.ke=letakNilai(F.amount+F.jets[i]);duga.ada=true
      ujung.material.uniforms.uWarna.value.set(F.jets[i]<0?'#7fdcff':'#ffd05e')
      ujung.position.set(duga.ke,.5,.5);ujung.visible=true
      gambarDuga(M.waktu)
    },
    menang({langsung}={}){
      const b=L.roket
      if(langsung){emasNyala=1;nyalakanJalan(1);aturKomet(1,M.waktu);gambarTabung();return}
      const tiba=jeda+LAJU
      M.gerak.dari(1.7,k=>aturKomet(k,M.waktu),{ease:'sinus',tunda:tiba,atas:L,saat:'komet'})
      M.gerak.dari(.6,k=>{emasNyala=k},{ease:'sinus',tunda:tiba+.05,atas:L,saat:'emas'})
      // Bintang jatuh yang searah, satu per satu.
      jatuh.count=0;jatuh.visible=true
      kc.copy(arah(rumahKomet[0]-12,rumahKomet[1]+.5))
      const putar=sumbuLangit(new Quaternion()),geser=kx.clone().negate(),lurus=ky.clone(),pusat=kc.clone().multiplyScalar(240)
      M.gerak.dari(3.6,(_,k)=>{
        for(let i=0;i<9;i++){
          const q=(k*3.6-.25*i)/1.1,s=q>0&&q<1?34*sin(q*PI):0
          v.copy(pusat).addScaledVector(lurus,((i*37)%9-4)*7).addScaledVector(geser,-70+140*q+((i*23)%7)*9)
          jatuh.setMatrixAt(i,x4.compose(v,putar,u.set(s,s*1.4+.001,1)))
        }
        jatuh.count=9;jatuh.instanceMatrix.needsUpdate=true
      },{ease:'rata',tunda:tiba+.2,atas:L,saat:'jatuh'}).then(()=>{jatuh.visible=false})
      // Roketnya melaju di tanjakan, meloncat ke arah komet, lalu pulang lewat rumahnya di pangkal jalur.
      const {g}=b,asal=b.tuju.di.clone(),s=b.tuju.s,akhirNaik=naik.points.at(-1),x0=asal.x
      const lintas=new CatmullRomCurve3([[x0,0,0],[x0+(5.4-x0)*.35,0,0],[x0+(5.4-x0)*.7,0,0]].map(a=>new Vector3(...a)).concat(naik.points.map(a=>a.clone()),akhirNaik.clone().add(v.set(-.6,5.6,-9)),akhirNaik.clone().add(v.set(-2,15,-22))),false,'centripetal')
      lintas.arcLengthDivisions=400
      let mulai=0,lepas=0
      const total=lintas.getLength(),pangkal=(5.4-x0)/total,akhir=(5.4-x0+naik.getLength())/total
      M.gerak.dari(2.1,(k,q)=>{
        if(!mulai++){M.bunyi('mesin',{kuat:1.3,nada:-6});M.kam.hentak(.07);M.gerak.hentikan(b.badan);b.badan.position.y=0}
        apiUtama.n=.6+1.1*min(1,q*5)
        lintas.getPointAt(k,g.position);lintas.getTangentAt(k,arahJ)
        g.position.add(jalur.position)
        g.quaternion.setFromUnitVectors(kx.set(1,0,0),arahJ);g.scale.setScalar(s*(1+.5*lembut(pangkal,akhir,k)-1.3*lembut(akhir,1,k)))
        nyalakanJalan((k-pangkal)/(akhir-pangkal))
        if(k>akhir&&!lepas++){M.bunyi('berhasil',{kuat:.7});M.percik(g.position,{jumlah:24,sebar:7,naik:7,ukuran:5,umur:1.6,berat:2})}
      },{ease:t=>t**1.7,tunda:tiba+.2,atas:L,saat:'terbang'}).then(ya=>{
        if(!ya)return
        nyalakanJalan(1);apiUtama.n=0
        const dari=new Vector3(-8.2,asal.y,asal.z)
        g.quaternion.identity();g.scale.setScalar(s);g.position.copy(dari)
        return M.gerak.dari(1.8,(k,q)=>{if(q>0&&!apiUtama.n)M.bunyi('seret',{bahan:'logam',kuat:.6});g.position.lerpVectors(dari,b.tuju.di,k);apiUtama.n=.01+.3*(1-k)},{ease:'keluar',tunda:.5,atas:L,saat:'terbang'}).then(()=>{M.bunyi('letak',{kuat:.5,bahan:'logam'});apiUtama.n=0})
      })
    },
    ayun(b,t,dipegang){
      if(b.nama==='roket'||dipegang)return
      const m=nyalaTabung.get(b.nama)
      if(m&&m.emissiveIntensity>.1)m.emissiveIntensity=1.15+.14*sin(t*1.7+b.item.x)
    }
  }

  const tujuan=[],terbang=[],letakNilai=n=>NOL+PANJANG*n/(L.F?.limit||1),nyalaTabung=new Map()
  // Bahan nyala tiap tabung dicatat saat rupanya dibuat, supaya bisa diredupkan ketika tidak bisa dipakai.
  for(const [n,f] of Object.entries(L.rupa))if(n!=='roket')L.rupa[n]=M=>{const g=f(M);nyalaTabung.set(n,g.userData.nyala);return g}

  let tujuanKini=0,naikTiang=1,emasNyala=0
  /** Isi tabung mengikuti tempat roket yang sebenarnya, jadi selalu serempak dengan luncurannya. */
  function gambarTabung(){
    if(!L.F)return
    const selesai=L.F.pos>=L.F.length,x=selesai&&emasNyala?letakNilai(L.F.amount):min(-NOL,max(NOL,L.roket?.g.position.x??NOL)),batas=selesai?-NOL:tujuanKini
    const penuh=x+(-NOL-x)*emasNyala
    isi.scale.x=max(.001,min(penuh,max(NOL,batas))-NOL)
    lebih.visible=penuh>batas+.004
    lebih.position.x=max(NOL,batas);lebih.scale.x=max(.001,penuh-lebih.position.x)
    isi.material.emissive.copy(TOSKA).lerp(EMAS,emasNyala);isi.material.color.copy(TOSKA).lerp(EMAS,emasNyala).multiplyScalar(.8)
  }
  function taruhTujuan(nilai,muncul){
    tujuanKini=letakNilai(nilai)
    penanda.position.x=kerah.position.x=tujuanKini
    // Kainnya selalu menghadap ke dalam layar.
    kibar.userData.dasar=nilai/L.F.limit>.84?PI:0
    if(muncul&&!M.diam){
      naikTiang=0
      M.gerak.dari(.5,k=>{naikTiang=k},{ease:'lenting',atas:penanda,saat:'naik'})
      ayun.v+=3;M.bunyi('letak',{kuat:.45,nada:3})
    }else naikTiang=1
  }
  function taruhPos(n){
    let k=0
    posKini=n
    for(let i=0;i<n;i++){
      if(tujuan[i]===undefined||(tujuan[i]===L.F.goal&&L.F.pos<L.F.length))continue
      const x=letakNilai(tujuan[i]),s=pos.skala||1
      pos.taruh(k,{x,z:-.42,sy:s})
      sinarPos.setMatrixAt(k++,x4.makeScale(1,1,1).setPosition(x,.95*s,-.3))
    }
    pos.jadi(k);sinarPos.count=k;sinarPos.instanceMatrix.needsUpdate=true
  }

  /** Tabung terbang ke punggung roket, menyembur selama roket meluncur, lalu terlepas kosong ke atas es. */
  function pasangTabung(b,paket,delta,dari){
    if(!paket)return
    const rem=delta<0,besar=abs(delta)>1,o=new Group(),isiO=paket.badan.clone(true),d=paket.badan.userData,A=rem?apiMundur:apiMaju,f=besar?1:.36
    const asal=(dari?.di||paket.tuju.di).clone(),s0=dari?.s||paket.tuju.s,s1=.66,skalaRoket=b.tuju.s
    isiO.rotation.set(0,0,0);isiO.position.set(0,0,0);isiO.scale.setScalar(1)
    o.add(isiO);M.adegan.add(o);terbang.push(o)
    A.g.position.set(d.moncong??(rem?.9:-.9),d.tinggi??.5,0);isiO.add(A.g)
    const dok=new Vector3(rem?.02:-.22,.755,-.03),ke=new Vector3()
    M.bunyi('loncat',{kuat:.45})
    M.gerak.dari(jeda,(k,q)=>{
      ke.copy(dok);b.badan.updateWorldMatrix(true,false);b.badan.localToWorld(ke)
      o.position.lerpVectors(asal,ke,k);o.position.y+=1.1*sin(q*PI);o.position.z+=.8*sin(q*PI)
      o.scale.setScalar(s0+(s1*skalaRoket-s0)*k);o.rotation.set(0,(rem?.24:-.24)*(1-k),(rem?-1:1)*.35*sin(q*PI))
    },{ease:'sinus',atas:o}).then(ya=>{
      if(!ya)return
      b.badan.add(o);o.position.copy(dok);o.scale.setScalar(s1);o.rotation.set(0,0,0)
      M.bunyi('kemas',{bahan:'logam',kuat:.35});M.bunyi('mesin',{kuat:besar?1.15:.5,nada:besar?-4:5,bahan:rem?'es':'logam'})
      M.kam.hentak(besar?.05:.015)
      let kepul=0
      return M.gerak.dari(LAJU,(_,q)=>{
        const n=f*min(1,q*9)*(1-lembut(.66,.97,q))
        A.n=n;apiUtama.n=rem?0:n*.7
        if(q>kepul){
          kepul+=besar?.09:.2
          A.g.getWorldPosition(w)
          M.percik(w,{jumlah:besar?4:2,jenis:'debu',warna:rem?['#dff6ff','#bfe6fb','#ffffff']:['#f3ede4','#d9d6da','#ffe2b8'],sebar:besar?.9:.5,naik:besar?.8:.4,umur:besar?1:.6,ukuran:besar?2.1:1.2})
        }
      },{ease:'rata',atas:o})
    }).then(ya=>{
      A.n=0;if(!rem)apiUtama.n=0
      if(!ya)return
      // Tabung kosong terlempar, berputar pelan karena bobotnya ringan di bulan ini, lalu lenyap di atas es.
      M.adegan.attach(o)
      const di=o.position.clone(),s=o.scale.x,arahX=rem?1:-1
      return M.gerak.dari(1.1,(_,q)=>{
        const t=q*1.1
        o.position.set(di.x+arahX*1.1*t,di.y+1.9*t-2.9*t*t,di.z+1.3*t);o.rotation.z=-arahX*3.2*t;o.scale.setScalar(s*(1-lembut(.7,1,q)))
      },{ease:'rata',atas:o})
    }).then(()=>{const k=terbang.indexOf(o);if(k>=0)terbang.splice(k,1);o.removeFromParent()})
  }

  M.tiapTokoh((dt,t)=>{
    if(!L.F)return
    ayun.maju(min(dt,.05))
    kibar.rotation.y=(kibar.userData.dasar||0)+ayun.x*.5
    penanda.position.y=-1.5*(1-naikTiang)
    kerah.scale.setScalar(max(.01,naikTiang))
    kilauTujuan.scale.setScalar(M.diam?1:1+.16*sin(t*3))
    for(const a of semuaApi)a.kelip(t)
    if(duga.ada)gambarDuga(M.diam?0:t)
    else if(dugaMaju.count||dugaMundur.count)dugaMaju.count=dugaMundur.count=0
    gambarTabung()
  })
  return L
}
