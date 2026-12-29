// E19 · Rak seribu prisma. Lorong kaca di bawah malam berbintang. Satu dinding memuat seribu prisma: sepuluh petak,
// tiap petak sepuluh lajur, tiap lajur sepuluh prisma. Prisma menyala sampai nomor tempat lengan penjepit berdiri,
// jadi 760 terlihat sebagai tujuh petak dan enam lajur. Di ujung lorong kereta pegas melompat ke pintu beriris.
import {Color,Group,InstancedBufferAttribute,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,ShaderMaterial,Vector3,mergeGeometries} from '../../mesin/tiga.mjs'
import {TAU,bintang,bola,bubut,campur,cincin,gerigi,kotak,lingkaran,pahat,papan,perakit,tabung,tali} from '../../mesin/bentuk.mjs'
import {kabutGLSL} from '../../mesin/bahan.mjs'
import * as p from '../../mesin/perabot.mjs'
import {kerikil} from '../../mesin/hias.mjs'
import {buatLampu,buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import naskah from '../e19.mjs'
import {PLAT,asteroid,cetak,dari,deretTulisan,gugusKristal,jurang,kejauhan,kembar,kristalan,langitSafir,planetEs,rusuk,sabukBatu} from '../dunia.mjs'

const {PI,sin,cos,abs,min,max,floor}=Math,rad=PI/180
// Dinding prisma: muka di x=XR menghadap -x, nomor 1 di ujung jauh dan 1.000 di ujung dekat.
const XR=3.2,Z0=-15,PETAK=2.2,LEBAR=.2,TINGGI=.29,DASAR=.52,ATAS=DASAR+TINGGI*10
const zLajur=(b,k)=>Z0+b*PETAK+.1+LEBAR*(k+.5)
const sel=n=>{const i=max(0,min(999,n-1));return [n?zLajur(floor(i/100),floor(i/10)%10):Z0-.05,DASAR+TINGGI*(n?i%10+.5:.5)]}
const warnaNilai=['#e2553d','#f3b83a','#4a8fe0']
// Troli dan meja roda hitung, keduanya miring ke arah kamera.
const T=dari(.5,3.7,-35),K=dari(.35,7.7,-35),RODA=[[-1.35,1.12,-.75],[0,.56,0],[1.35,.06,.75]],JEPIT=[-1.72,.1,1.12],KATA=[-.5,-.5,-.2]
const LAJU=.95,XT=i=>(i-1)*LAJU,KY=i=>3.17-i*.42
// Rel kereta pegas di sisi kiri lorong, menuju pintu beriris.
const RX=-2.6,RZ=-6,PZ=-14,GZ=-15.65,PINTU=[.9,1.72],JP=1.55
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))

/** Seribu prisma dan sepuluh bintang petak dalam satu panggilan gambar. Yang nomornya sudah terlewati menyala. */
function dindingPrisma(M){
  const n=1010,g=new PlaneGeometry(1,1),no=new Float32Array(n*2),x=new Matrix4(),q=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),-PI/2),a=new Vector3(),s=new Vector3()
  const u={...M.U,uPosisi:{value:0},uAmbil:{value:new Vector3(-9,-9,-9)},uHangat:{value:new Color('#ffb257')}}
  const m=new InstancedMesh(g,new ShaderMaterial({toneMapped:false,uniforms:u,
    vertexShader:'attribute vec2 nomor;varying vec2 vUv,vNo;varying vec3 vDunia,vN;void main(){vUv=uv;vNo=nomor;vec4 d=modelMatrix*instanceMatrix*vec4(position,1.);vDunia=d.xyz;vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*d;}',
    fragmentShader:`precision highp float;varying vec2 vUv,vNo;varying vec3 vDunia,vN;uniform float uPosisi;uniform vec3 uAmbil,uHangat;${kabutGLSL}
      float acak(float n){return fract(sin(n*12.9898)*43758.5453);}
      void main(){
        vec2 p=vUv;float n=vNo.x,h=acak(n),s=.34+1.1*max(0.,dot(normalize(vN),uMatahari)),nyala=smoothstep(n-1.,n,uPosisi);vec3 c;
        if(vNo.y>.5){
          vec2 q=abs(p*2.-1.);float d=min(max(q.x,q.y),(q.x+q.y)*.70710678)-.62;if(d>.0)discard;
          c=mix(vec3(.13,.15,.2)*s,uHangat*(3.4-2.*smoothstep(-.5,0.,d)),step(n,uPosisi+.01));
        }else{
          // Prisma tegak: muka kiri terang, muka kanan teduh, rusuknya berkilau.
          float y=(p.y-.17)/.68,x=abs(p.x-.5)/.42,d=min(y,(1.-y-x)*.6),isi=smoothstep(0.,.06,d);
          float muka=mix(1.,.5,smoothstep(-.04,.04,p.x-.5-.12*(1.-y))),rusuk=isi*smoothstep(.12,.02,d);
          for(int i=0;i<3;i++)isi*=step(.1,abs(n-uAmbil[i]));
          vec3 ceruk=vec3(.018,.026,.07)*s+uHangat*.26*nyala*exp(-2.6*length((p-vec2(.5,.4))*vec2(.7,1.)));
          vec3 dingin=(mix(vec3(.05,.1,.26),vec3(.2,.34,.7),muka)+rusuk*vec3(.16,.24,.4))*s;
          vec3 terang=uHangat*(.55+1.25*muka+1.5*rusuk)*(.78+.44*h);
          c=mix(ceruk,mix(dingin,terang,nyala),isi);
          float papan=smoothstep(.12,.09,p.y),sisi=smoothstep(.05,.03,min(p.x,1.-p.x));
          c=mix(c,vec3(.3,.2,.09)*(s*.8+.5*nyala),max(papan*.9,sisi*.7));
          // Dari jauh sel lebih kecil dari satu piksel, jadi pakai rata-ratanya supaya tidak berkedip.
          float jauh=smoothstep(.22,.6,max(fwidth(p.x),fwidth(p.y)));
          c=mix(c,mix(vec3(.05,.075,.17)*s,uHangat*.62,nyala),jauh);
        }
        vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(c,k.rgb,k.a),1.);
      }`}),n)
  for(let i=0;i<1000;i++){const [z,y]=sel(i+1);m.setMatrixAt(i,x.compose(a.set(XR-.01,y,z),q,s.set(LEBAR,TINGGI,1)));no.set([i+1,0],i*2)}
  for(let b=0;b<10;b++){m.setMatrixAt(1000+b,x.compose(a.set(XR-.21,ATAS+.27,Z0+(b+.5)*PETAK),q,s.set(.42,.42,1)));no.set([(b+1)*100,1],(1000+b)*2)}
  g.setAttribute('nomor',new InstancedBufferAttribute(no,2))
  m.computeBoundingSphere();m.matrixAutoUpdate=false;m.name='seribu prisma'
  M.adegan.add(m)
  M.simpanBuang(()=>m.material.dispose())
  return u
}

export default function bangun(M,{selesai}){
  const {gerak,adegan}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.25
  langitSafir(M,{zenit:'#060a26',tengah:'#1a2a6c',ufuk:'#6a64a6',bawah:'#141d49',awan:.95,bintang:1.6,cahayaLangit:.8,pantulTanah:'#33488a',
    matahari:{putar:-78,angkat:27,warna:'#b4caff',kuat:1.9},kabut:{jauh:.009,rendah:.003,mulai:18,warna:'#2b3778',cahaya:'#8fb0ff'},
    planet:[planetEs({putar:19,angkat:22,jari:46}),{putar:58,angkat:15,jari:22,jenis:'gas',warna:['#c98a6a','#f0cfa5','#8a5c66'],udara:'#ffcf9f',biji:4}]})
  jurang(M,{nebula:['#3552c8','#7d3a8c'],kuat:.62})
  M.aturAir({jenis:'lantai',y:.02,luas:1,kilap:.26})
  M.air.muka.scale.set(7.85,27,1);M.air.muka.position.set(-.7,.02,-1.9)
  const R=perakit(M)

  // Batu safir dan lantai kaca ------------------------------------------------------------------------
  const I=asteroid(M,R,{x:-.4,z:-3.4,jari:13.4,biji:3,tinggi:()=>-.24,tepi:.12,bentuk:a=>1+.42*sin(a)**2,dalam:9})
  for(let i=0;i<4;i++)for(let j=0;j<12;j++)R.pasang('marmer',kotak(1.93,.3,2.18,{r:.02}),{x:-3.63+i*1.95,z:Z0+1.1+j*PETAK,y:-.3,warna:['#2c3f7c','#273972','#304585','#2a3c78'][(i*7+j*3)%4],bahan:{lapuk:[0,.1,0,.4],kasar:.55}})
  R.pasang('marmer',kotak(8.9,.3,4.2,{r:.03}),{x:-.2,z:-17.1,y:-.3,warna:'#2a3c78',bahan:{lapuk:[0,.1,0,.4],kasar:.55}})
  for(const x of [-4.62,3.12])R.pasang('kuningan',kotak(.07,.05,26.4,{r:.01}),{x,z:Z0+13.2,y:-.02})
  for(let j=0;j<=12;j++)R.pasang('kuningan',kotak(7.7,.012,.045,{r:0}),{x:-.75,z:Z0+j*PETAK,y:-.002})
  // Pagar kuningan rendah di tepi kiri.
  for(let j=0;j<=12;j++)if(j<9||j>10){const z=Z0+j*PETAK;R.pasang('kuningan',tabung(.035,.03,.62,{sisi:7}),{x:-4.62,z});R.pasang('kuninganTempa',bola(.055,{sisi:8}),{x:-4.62,z,y:.6})}
  for(const [a,b] of [[0,8],[11,12]])for(const y of [.3,.56])R.pasang('kuningan',tabung(.016,.016,(b-a)*PETAK,{sisi:5,r:0}),{x:-4.62,z:Z0+a*PETAK,y,rx:PI/2})

  // Rak seribu prisma ---------------------------------------------------------------------------------
  R.pasang('batu',kotak(1.3,.2,22.7,{r:.03}),{x:XR+.52,z:Z0+11.1,y:0,warna:'#4d66a6',bahan:{lapuk:[0,.2,0,.6],debu:'#9db7e2'}})
  R.pasang('kayuGelap',kotak(.98,ATAS+.05,22.4,{r:.02,serat:'z'}),{x:XR+.52,z:Z0+11.1,y:.02,warna:'#4a3348'})
  R.pasang('kayu',kotak(.14,.3,22.5,{r:.03,serat:'z'}),{x:XR-.03,z:Z0+11.1,y:.19,warna:'#8b5a3c'})
  R.pasang('kayu',kotak(1.2,.16,22.8,{r:.04,serat:'z'}),{x:XR+.44,z:Z0+11.1,y:ATAS+.02,warna:'#8b5a3c'})
  R.pasang('kayuGelap',kotak(1.0,.3,22.6,{r:.02,serat:'z'}),{x:XR+.36,z:Z0+11.1,y:ATAS+.14,warna:'#4a3348'})
  R.pasang('kuninganTempa',kotak(1.34,.1,22.9,{r:.03,serat:'z'}),{x:XR+.38,z:Z0+11.1,y:ATAS+.42})
  for(let b=0;b<=10;b++){
    const z=Z0+b*PETAK
    R.pasang('kuningan',kotak(.1,ATAS-.2,.17,{r:.025,serat:'y'}),{x:XR-.03,z,y:.26});R.pasang('kuninganTempa',kotak(.2,.14,.24,{r:.03}),{x:XR-.05,z,y:ATAS-.02});R.pasang('kuninganTempa',kotak(.18,.12,.22,{r:.03}),{x:XR-.04,z,y:.2})
  }
  // Ujung rak yang menghadap ke peron.
  R.pasang('cat',kotak(.86,2.7,.06,{r:.02,serat:'y'}),{x:XR+.52,z:Z0+22.32,y:.5,warna:'#2f6a94'});R.pasang('kuningan',bintang(.27,.05,{r:.012}),{x:XR+.52,y:2.3,z:Z0+22.36})
  // Nomor petak di atas tiangnya, dimiringkan ke arah kamera.
  for(let b=1;b<=10;b++)R.di({x:XR-.28,z:Z0+b*PETAK-.02,y:ATAS+.52,ry:-38*rad},r=>{r.pasang('marmer',kotak(.74,.36,.05,{r:.02}),PLAT);r.pasang('kuningan',kotak(.82,.44,.035,{r:.02}),{y:-.04,z:-.02})})
  adegan.add(deretTulisan(M,Array.from({length:10},(_,b)=>b===9?'1.000':String((b+1)*100)),Array.from({length:10},(_,b)=>[XR-.28+.034*sin(-38*rad),ATAS+.7,Z0+(b+1)*PETAK-.02+.034*cos(38*rad),-38]),{tinggi:.27,warna:'#23303f'}))
  const cahaya=dindingPrisma(M)

  // Atap kaca yang terpotong: rusuk kuningan dari atas rak, melengkung ke tengah lorong.
  for(let b=0;b<=10;b+=2){const z=Z0+b*PETAK;rusuk(R,[[XR+.85,ATAS+.5,0],[XR+.55,ATAS+1.5,0],[XR-.6,ATAS+2.35,0],[XR-2.1,ATAS+2.6,0]],{z,r:.055});if(b<6)p.lentera(R,{x:XR-2.1,y:ATAS+2.55,z,gantung:true,s:.62})}
  for(const [x,y] of [[XR+.72,ATAS+1.1],[XR+.1,ATAS+2.0],[XR-1.2,ATAS+2.52]])R.pasang('kuningan',tabung(.028,.028,22,{sisi:5,r:0}),{x,y,z:Z0,rx:PI/2})
  for(let b=0;b<10;b++)if(b%4!==1){R.pasang('kaca',kotak(.02,1.1,2.1,{r:0}),{x:XR+.4,y:ATAS+1.08,z:Z0+(b+.5)*PETAK,rz:.62,bahan:{tanpaBayang:true}});if(b%3)R.pasang('kaca',kotak(.02,1.35,2.1,{r:0}),{x:XR+.02,y:ATAS+2.0,z:Z0+(b+.5)*PETAK,rz:1.18,bahan:{tanpaBayang:true}})}

  // Troli kode ----------------------------------------------------------------------------------------
  const tegakT=-35*rad
  R.di({x:.5,z:3.7,ry:tegakT},r=>{
    r.pasang('kayu',kotak(3.1,.1,1.02,{r:.03}),{y:.4,warna:'#9a6440'});r.pasang('kuninganTempa',kotak(3.2,.12,1.12,{r:.04}),{y:.3})
    for(const x of [-1.2,1.2])for(const z of [-.42,.42]){r.pasang('kuningan',tabung(.24,.24,.09,{sisi:18}),{x,y:.24,z:z+.045*Math.sign(z),rx:PI/2});r.pasang('besi',tabung(.07,.07,.13,{sisi:10}),{x,y:.24,z:z+.02*Math.sign(z),rx:PI/2})}
    for(const x of [-1.52,-.475,.475,1.52])r.pasang('kuningan',tabung(.034,.034,1.62,{sisi:8,r:0}),{x,y:.45,z:-.4})
    r.pasang('kuninganTempa',kotak(3.2,.09,.16,{r:.03}),{y:2.0,z:-.4})
    for(let i=0;i<3;i++){r.pasang('kuningan',tabung(.2,.17,.08,{sisi:18}),{x:XT(i),y:.48,z:-.36});r.pasang('kuningan',tabung(.17,.2,.08,{sisi:18}),{x:XT(i),y:1.93,z:-.36});r.pasang('kaca',tabung(.155,.155,1.4,{sisi:18,r:0}),{x:XT(i),y:.55,z:-.36,bahan:{tanpaBayang:true}})}
    // Tiga kartu kode di papan atas.
    r.pasang('kayuGelap',kotak(3.24,1.34,.07,{r:.03}),{y:2.1,z:-.42,warna:'#5a3d52'});r.pasang('kuningan',kotak(3.34,1.44,.04,{r:.03}),{y:2.05,z:-.45})
    for(let i=0;i<3;i++)r.pasang('kertas',papan(2.66,.36,.02,{biji:i+4,r:.004}),{x:.2,y:KY(i),z:-.37,rx:PI/2,warna:'#fff3da',bahan:{pancar:'#ffe6b8',terang:.4}})
    for(let i=0;i<3;i++)r.pasang('marmer',kotak(.72,.25,.04,{r:.015}),{x:XT(i),y:.33,z:.57,...PLAT})
    r.pasang('besi',tali([[1.6,.45,0],[1.95,.8,0],[2.05,1.0,.1]],{r:.03,sisi:6,ruas:8}));r.pasang('kayu',tabung(.045,.045,.6,{sisi:8}),{x:2.05,y:1.0,z:-.2,rx:PI/2})
  })
  p.rel(R,[[T(-3.1,0,0)[0],-.06,T(-3.1,0,0)[2]],[T(1.75,0,0)[0],-.06,T(1.75,0,0)[2]]],{lebar:.84})
  const kartu=[0,1,2].map(i=>{const h=M.angka.tulisan('',{tinggi:.27,warna:'#2a2140',maks:2.5});h.position.set(...T(.2,KY(i),-.345));h.rotation.y=tegakT;adegan.add(h);return h})
  const centang=[0,1,2].map(i=>buatLampu(M,{di:T(-1.36,KY(i),-.34),bentuk:bintang(.12,.05,{r:.012}).rotateY(tegakT),pendar:.34,terang:3.4,padam:'#8a7466'}))
  // Tinggi cahaya di tiap tabung mengikuti nomor petinya.
  const kolom=[0,1,2].map(i=>{const m=new Mesh(tabung(.105,.105,1,{sisi:14,r:0}),M.bahan('lampu',{warna:'#ffd79a',pancar:'#ffa94a',terang:2.5})),q=T(XT(i),.58,-.36);m.position.set(...q);m.scale.y=.001;m.visible=false;m.userData.tanpaPeta=true;adegan.add(m);return m})
  const ujungKolom=[0,1,2].map(i=>{const m=buatPendar(M,{jari:.42,warna:'#ffc46e',kuat:0});m.visible=false;adegan.add(m);return m})
  const plat=[0,1,2].map(i=>{const h=M.angka.tulisan('',{tinggi:.22,warna:'#23303f'});h.position.set(...T(XT(i),.455,.6));h.rotation.y=tegakT;adegan.add(h);return h})
  const anakTangga=[0,1].map(()=>{const m=new Mesh(kotak(.07,1,.07,{r:0}),M.bahan('lampu',{warna:'#c8f6ff',pancar:'#5fd6ff',terang:2.4}));m.visible=false;m.userData.tanpaPeta=true;m.rotation.y=tegakT;adegan.add(m);return m})
  let nomorKartu=[0,0,0],isiTroli=[null,null,null]
  const tinggiKolom=n=>{const a=min(...nomorKartu),b=max(...nomorKartu);return .42+.86*(n-a)/(b-a||1)}
  function aturTroli(isi,terambil,langsung){
    isiTroli=isi
    isi.forEach((n,i)=>{
      const m=kolom[i],a=m.scale.y,b=n?tinggiKolom(n):.001,f=k=>{const t=campur(a,b,k);m.scale.y=t;m.visible=t>.01;const q=T(XT(i),.58+t,-.36);ujungKolom[i].position.set(...q);ujungKolom[i].visible=t>.05;ujungKolom[i].material.uniforms.uKuat.value=.75*min(1,t*2)}
      if(langsung){gerak.hentikan(m);f(1)}else if(abs(a-b)>.002)gerak.dari(.7,f,{ease:'lenting',atas:m})
      plat[i].ganti(n?String(n):'')
    })
    centang.forEach((l,i)=>l.atur(terambil[i]?1:0,langsung?{detik:0}:{}))
  }

  // Meja roda hitung ----------------------------------------------------------------------------------
  R.di({x:.35,z:7.7,ry:tegakT},r=>{
    r.pasang('kayuGelap',kotak(1.75,1.08,1.0,{r:.04}),{x:-1.55,z:-.75,warna:'#553a50'});r.pasang('kayu',kotak(1.85,.07,1.1,{r:.03}),{x:-1.55,z:-.75,y:1.06})
    r.pasang('kayuGelap',kotak(1.75,.52,1.0,{r:.04}),{x:-.2,warna:'#553a50'});r.pasang('kayu',kotak(1.85,.07,1.1,{r:.03}),{x:-.2,y:.5})
    r.pasang('kayu',kotak(1.44,.07,1.1,{r:.03}),{x:1.35,z:.75})
    r.pasang('kayu',kotak(.92,.07,.92,{r:.03}),{x:JEPIT[0],z:JEPIT[2]});r.pasang('kayuGelap',kotak(.7,.13,.7,{r:.05}),{x:JEPIT[0],z:JEPIT[2],y:.05});r.pasang('kuningan',cincin(.27,.03,{sisi:26,ruas:7}),{x:JEPIT[0],z:JEPIT[2],y:.16})
    RODA.forEach(([x,y,z],i)=>{
      r.pasang('kayuTua',kotak(.13,.54,.12,{r:.025}),{x,y,z:z-.13});r.pasang('kuninganTempa',kotak(.46,.08,.34,{r:.03}),{x,y,z:z-.08})
      r.pasang('marmer',tabung(.215,.215,.05,{sisi:26,r:.012}).rotateX(PI/2),{x,y:y+.5,z:z+.05,...PLAT});r.pasang('kuningan',cincin(.215,.024,{sisi:26,ruas:6}).rotateX(PI/2).translate(0,0,0),{x,y:y+.5,z:z+.095})
      r.pasang('marmer',kotak(.98,.26,.04,{r:.015}),{x:x+KATA[i],y:y-(i===2?.03:.32),z:z+(i===2?.56:.52),...PLAT})
    })
  })
  adegan.add(deretTulisan(M,['ratusan','puluhan','satuan'],RODA.map(([x,y,z],i)=>[...K(x+KATA[i],y-(i===2?-.1:.19),z+(i===2?.585:.545)),-35]),{tinggi:.2,warna:'#23303f'}))
  const roda=kembar(M,cetak(M,r=>r.pasang('kuningan',gerigi(16,.43,.1,{jari:5}))),3,{nama:'roda hitung'}),kenop=kembar(M,cetak(M,r=>r.pasang('mainan',bola(.06,{sisi:10}).translate(0,-.06,0))),3,{warna:warnaNilai,nama:'kenop'})
  const angkaRoda=RODA.map(([x,y,z])=>{const h=M.angka.tulisan('0',{tinggi:.3,warna:'#23303f'});h.position.set(...K(x,y+.5,z+.11));h.rotation.y=tegakT;adegan.add(h);return h})
  const putaran=[0,0,0]
  const aturRoda=(i,a)=>{putaran[i]=a;const [x,y,z]=RODA[i];const q=K(x,y+.5,z);roda.letak(i,{x:q[0],y:q[1],z:q[2],ry:tegakT,rz:-a});const s=K(x+.31*sin(a),y+.5+.31*cos(a),z+.07);kenop.letak(i,{x:s[0],y:s[1],z:s[2]})}
  RODA.forEach((_,i)=>aturRoda(i,0))
  const tombol=new Mesh(...cetak(M,r=>r.pasang('mainan',tabung(.23,.21,.12,{sisi:24,r:.04}),{warna:'#e2553d'}).pasang('mainan',bintang(.11,.02,{r:.005,rebah:true}),{y:.115,warna:'#fff3d6'})))
  tombol.position.set(...K(JEPIT[0],.17,JEPIT[2]));tombol.rotation.y=tegakT;tombol.castShadow=true;adegan.add(tombol)

  // Lengan penjepit di rel atas rak ---------------------------------------------------------------------
  for(const x of [XR-.42,XR+.86])R.pasang('besi',kotak(.07,.08,23,{r:.015,serat:'z'}),{x,z:Z0+11.1,y:ATAS+.52})
  R.pasang('besi',kotak(.06,.06,22.6,{r:.012,serat:'z'}),{x:XR-.42,z:Z0+11.1,y:.1})
  const lengan=new Group(),rahang=new Group(),L=perakit(M,{ao:false}),J=perakit(M,{ao:false})
  L.pasang('kuninganTempa',kotak(1.5,.2,.62,{r:.05}),{x:XR+.22,y:ATAS+.68});L.pasang('kuningan',kotak(.5,.42,.5,{r:.06}),{x:XR+.3,y:ATAS+.86})
  for(const x of [XR-.42,XR+.86])for(const z of [-.2,.2])L.pasang('besi',tabung(.11,.11,.09,{sisi:14}).rotateZ(PI/2),{x:x+.045,y:ATAS+.7,z})
  for(const z of [-.1,.1])L.pasang('kuningan',tabung(.028,.028,ATAS+.6,{sisi:7,r:0}),{x:XR-.42,y:.14,z})
  L.pasang('kuninganTempa',kotak(.2,.16,.34,{r:.03}),{x:XR-.42,y:.1})
  // Papan tiga jendela: ratusan, puluhan, satuan dari tempat lengan berdiri.
  L.di({x:XR-.3,y:ATAS+1.32,ry:-34*rad},r=>{r.pasang('kayuGelap',kotak(1.66,.74,.1,{r:.04}),{warna:'#553a50'});r.pasang('kuningan',kotak(1.76,.84,.06,{r:.04}),{y:-.05,z:-.03});for(let i=0;i<3;i++)r.pasang('marmer',kotak(.46,.58,.05,{r:.02}),{x:(i-1)*.52,y:.08,z:.05,...PLAT});r.pasang('kuningan',tabung(.04,.04,.5,{sisi:7}),{y:-.45,z:-.02})})
  L.jadi(lengan,{nama:'lengan',diam:false})
  J.pasang('kuninganTempa',kotak(.16,.2,.4,{r:.04}),{x:XR-.42,y:-.1});J.pasang('kuningan',cincin(.17,.026,{sisi:22,ruas:7}).rotateX(PI/2).translate(0,0,0).rotateY(PI/2),{x:XR-.2,y:-.17})
  J.jadi(rahang,{nama:'rahang',diam:false})
  const jari=[-1,1].map(s=>{const m=new Mesh(kotak(.3,.05,.04,{r:.012}).translate(.15,-.025,0),M.bahan('kuningan'));m.position.set(XR-.38,0,s*.12);m.castShadow=true;rahang.add(m);return m})
  const kilau=buatPendar(M,{jari:.62,warna:'#ffd391',kuat:.8});kilau.position.set(XR-.14,0,0);rahang.add(kilau)
  const jendela=[0,1,2].map(i=>{const h=M.angka.tulisan('0',{tinggi:.46,warna:'#23303f',maks:.42}),a=-34*rad,x=(i-1)*.52;h.position.set(XR-.3+x*cos(a)+.082*sin(a),ATAS+1.69,-x*sin(a)+.082*cos(a));h.rotation.y=a;lengan.add(h);return h})
  lengan.add(rahang);adegan.add(lengan)
  const panah=new Mesh(pahat([[-.16,.2],[.02,.2],[.2,0],[.02,-.2],[-.16,-.2],[.02,0]],.05,{r:.01}).rotateY(-PI/2),M.bahan('lampu',{warna:'#c8f6ff',pancar:'#5fd6ff',terang:2.6}));panah.visible=false;panah.userData.tanpaPeta=true;adegan.add(panah)
  let posisi=0
  function geserLengan(n,langsung){
    const [z,y]=sel(n),z0=lengan.position.z,y0=rahang.position.y,a=cahaya.uPosisi.value,f=k=>{lengan.position.z=campur(z0,z,k);rahang.position.y=campur(y0,y,k);cahaya.uPosisi.value=campur(a,n,k)}
    const angka=[floor(n/100),floor(n/10)%10,n%10],putar=[n/100,n/10,n].map(x=>x*TAU/10),b=[...putaran]
    posisi=n
    jendela.forEach((h,i)=>h.ganti(angka[i]));angkaRoda.forEach((h,i)=>h.ganti(angka[i]))
    if(langsung){gerak.hentikan(lengan);f(1);putar.forEach((x,i)=>aturRoda(i,x));return}
    gerak.dari(.34+min(.5,abs(n-a)*.004),(k)=>{f(k);putar.forEach((x,i)=>aturRoda(i,b[i]+(x-b[i])*k))},{ease:'keluar',atas:lengan})
  }
  const jepitkan=()=>gerak.dari(.42,(_,k)=>{const t=sin(k*PI);jari.forEach((m,i)=>{m.rotation.y=(i?1:-1)*.45*t});rahang.children[0].position.x=0;for(const m of [...jari,kilau])m.userData.x??=m.position.x;for(const m of jari)m.position.x=m.userData.x+.12*t;tombol.position.y=.17-.07*t},{ease:'rata',atas:rahang,saat:'jepit'})
  function tunjuk(arah){
    const [z]=sel(posisi)
    panah.rotation.set(0,arah>0?0:PI,0);panah.visible=true
    return gerak.dari(1.6,(_,k)=>{const t=(k*2)%1;panah.position.set(XR-.5,ATAS+1.7,z+arah*(1.1+1.7*t));panah.scale.setScalar(max(.01,sin(t*PI)*2.1))},{ease:'rata',atas:panah}).then(ya=>{if(ya)panah.visible=false})
  }

  // Pintu beriris, terowongan rel, dan ruang di baliknya -----------------------------------------------------
  const lubang=lingkaran(JP+.02,40,PINTU[0],PINTU[1]).reverse()
  R.pasang('bata',pahat([[-4.7,-.1],[-3.22,-.1],[-3.22,.95],[-3.05,1.28],[-2.6,1.42],[-2.15,1.28],[-1.98,.95],[-1.98,-.1],[4.3,-.1],[4.3,4.3],[3.1,4.3],[3.1,4.75],[2.5,4.75],[2.5,5.2],[-.7,5.2],[-.7,4.75],[-1.3,4.75],[-1.3,4.3],[-4.7,4.3]],.5,{lubang:[lubang],r:.03}),{z:GZ,warna:'#7d92d0',bahan:{lapuk:[0,.12,0,.6],debu:'#a9c0ea',skala:.34}})
  R.pasang('marmer',kotak(9.2,.14,.72,{r:.03}),{x:-.2,y:4.3,z:GZ,warna:'#c7d5f2'});R.pasang('marmer',kotak(3.5,.14,.72,{r:.03}),{x:.9,y:5.2,z:GZ,warna:'#c7d5f2'})
  R.pasang('marmer',bubut([[JP-.04,0],[JP+.42,0],[JP+.42,.12],[JP+.2,.2],[JP-.04,.2]],{sisi:48}).rotateX(PI/2),{x:PINTU[0],y:PINTU[1],z:GZ+.24,warna:'#c7d5f2'})
  R.pasang('kuninganTempa',cincin(JP+.06,.09,{sisi:48,ruas:9}).rotateX(PI/2).translate(0,0,0),{x:PINTU[0],y:PINTU[1],z:GZ+.38})
  for(const x of [-3.22,-1.98])R.pasang('marmer',kotak(.16,1.0,.62,{r:.03}),{x,z:GZ+.02,warna:'#c7d5f2'})
  R.pasang('marmer',tali([[-3.22,.98,0],[-3.05,1.3,0],[-2.6,1.46,0],[-2.15,1.3,0],[-1.98,.98,0]],{r:.1,sisi:8,ruas:18}),{z:GZ+.24,warna:'#c7d5f2'})
  R.pasang('batuKarang',kotak(1.4,1.6,.1,{r:0}),{x:-2.6,z:GZ-1.6,warna:'#0d1330',bahan:{lapuk:[0,0,0,0]}});for(const x of [-3.3,-1.9])R.pasang('batuKarang',kotak(.1,1.6,1.6,{r:0}),{x,z:GZ-.9,warna:'#161f45',bahan:{lapuk:[0,0,0,0]}})
  const bilah=[];for(let i=0;i<=12;i++){const a=62*rad*i/12;bilah.push([(JP+.08)*(cos(a)-1),(JP+.08)*sin(a)])}
  const iris=kembar(M,cetak(M,r=>r.pasang('perak',pahat([...bilah,[-(JP+.08)-.03,.05],[-(JP+.08)-.02,-.05]],.035,{r:.008}),{warna:'#a9bfee'})),8,{nama:'iris'})
  let bukaIris=0
  const aturIris=n=>{bukaIris=n;for(let i=0;i<8;i++){const a=TAU*i/8;iris.letak(i,{x:PINTU[0]+(JP+.08)*cos(a),y:PINTU[1]+(JP+.08)*sin(a),z:GZ+.05+.016*(i%4),rz:a-n*82*rad})}}
  aturIris(0)
  const lampuPintu=buatLampu(M,{di:[PINTU[0],PINTU[1],GZ+.46],bentuk:mergeGeometries(Array.from({length:8},(_,i)=>{const a=TAU*(i+.5)/8;return bintang(.1,.04,{r:.01}).translate((JP+.3)*cos(a),(JP+.3)*sin(a),0)})),pendar:0,terang:3.2,padam:'#6c6a78'})
  const sinarPintu=new Mesh(new PlaneGeometry(4.4,6).rotateX(-PI/2),M.pendar({warna:'#ffc27a',kuat:0}));sinarPintu.position.set(PINTU[0]-.3,.035,GZ+2.2);sinarPintu.userData.tanpaPeta=true;sinarPintu.renderOrder=3;adegan.add(sinarPintu)
  const cahayaDalam=buatPendar(M,{jari:2.6,warna:'#ffb866',kuat:0});cahayaDalam.position.set(PINTU[0],2,GZ-2.9);adegan.add(cahayaDalam)
  const suluh=buatSuluh(M,{di:[PINTU[0]-.2,2.6,GZ-1.6],warna:'#ffc27a',kuat:16,jarak:9,nyala:0})
  // Ruang bundar: rak kosong tiga dudukan, kuitansi yang terjepit, dan bekas roda troli.
  R.pasang('bata',bubut([[2.6,0],[2.6,4.2],[2.8,4.2],[2.8,0]],{sisi:26,mulai:PI*.42,busur:PI*1.16}),{x:PINTU[0],z:GZ-.6,warna:'#7d92d0',bahan:{lapuk:[0,.12,0,.6],debu:'#a9c0ea',skala:.34,sisi:2}})
  R.di({x:PINTU[0]+.35,z:GZ-2.55,ry:-.12},r=>{
    for(const x of [-.95,.95])r.pasang('kayu',kotak(.12,2.3,.5,{r:.03,serat:'y'}),{x})
    for(const y of [.35,1.25,2.2])r.pasang('kayu',kotak(2,.09,.52,{r:.03}),{y})
    r.pasang('kayuGelap',kotak(1.9,2.2,.05,{r:0}),{z:-.24,warna:'#4a3348'})
    for(let i=0;i<3;i++){r.pasang('kuninganTempa',tabung(.19,.15,.1,{sisi:16}),{x:(i-1)*.58,y:1.34});r.pasang('kain',tabung(.13,.13,.02,{sisi:14,r:0}),{x:(i-1)*.58,y:1.44,warna:'#7a3f58'})}
    for(let i=0;i<3;i++)r.pasang('kain',kotak(.5,.05,.36,{r:.02}),{x:(i-1)*.58,y:.45,warna:['#3c6f92','#b7603f','#7a6aa8'][i]})
  })
  const kuitansi=new Group(),Q=perakit(M,{ao:false})
  Q.pasang('kertas',papan(.62,.86,.012,{r:0,biji:7}),{rx:PI/2,y:.43,warna:'#fff3da',bahan:{pancar:'#ffe0a6',terang:.18}});Q.pasang('kuningan',kotak(.24,.08,.05,{r:.015}),{y:.82,z:.01})
  for(let i=0;i<4;i++)Q.pasang('kertas',kotak(i%2?.3:.42,.018,.006,{r:0}),{x:i%2?-.06:0,y:.62-i*.1,z:.012,warna:'#6d6480'})
  Q.pasang('kertas',bintang(.075,.008,{r:0}),{x:.16,y:.16,z:.014,warna:'#c94b36'})
  Q.jadi(kuitansi,{nama:'kuitansi',diam:false});kuitansi.position.set(PINTU[0]+.35,1.42,GZ-2.27);kuitansi.rotation.y=-.12;adegan.add(kuitansi)
  // Bekas roda: dua garis serbuk kaca dari rak ke luar pintu lalu ke tepi kiri.
  const jejakRoda=new Group(),W=perakit(M,{ao:false})
  for(const s of [-.24,.24])W.pasang('lampu',tali([[1.3+s,.012,GZ-1.9],[.95+s,.012,GZ+.4],[.6+s,.012,-12.6+s*.4],[-1.2,.012,-10.9+s],[-3.4,.012,-10.2+s],[-4.5,.012,-10.1+s]],{r:.014,sisi:4,ruas:46}),{bahan:{warna:'#d6f0ff',pancar:'#8fd4ff',terang:.7,tanpaBayang:true}})
  W.jadi(jejakRoda,{nama:'bekas roda',diam:false,bayang:false});jejakRoda.visible=false;adegan.add(jejakRoda)
  function aturPintu(n,langsung){
    const a=bukaIris,f=k=>{const t=campur(a,n,k);aturIris(t);sinarPintu.material.uniforms.uKuat.value=.7*t;sinarPintu.visible=t>.01;cahayaDalam.material.uniforms.uKuat.value=.5*t;cahayaDalam.visible=t>.01}
    lampuPintu.atur(n,langsung?{detik:0}:{});suluh.atur(n,langsung?{detik:0}:{detik:1.2})
    jejakRoda.visible=n>.5
    if(langsung){gerak.hentikan(iris);f(1);return Promise.resolve(true)}
    return gerak.dari(1.5,f,{ease:'halus',atas:iris})
  }

  // Rel dan kereta pegas ------------------------------------------------------------------------------------
  p.rel(R,[[RX,-.02,RZ+1.5],[RX,-.02,GZ-1.4]],{lebar:.56,bahan:'kayuGelap'})
  R.pasang('kuninganTempa',kotak(1.0,.34,.16,{r:.04}),{x:RX,z:RZ+1.62});for(const s of [-1,1])R.pasang('kayuTua',tabung(.07,.06,.6,{sisi:8}),{x:RX+s*.36,z:RZ+1.62})
  const kereta=new Group(),badan=new Group(),pegas=new Group(),C=perakit(M,{ao:false}),G=perakit(M,{ao:false})
  C.pasang('kuninganTempa',kotak(.72,.09,.8,{r:.03}));C.pasang('cat',kotak(.6,.26,.68,{r:.07}),{y:.08,warna:'#c9503c'});C.pasang('kuningan',cincin(.2,.035,{sisi:22,ruas:7}),{y:.32})
  C.pasang('lampu',bola(.17,{sisi:14}),{y:.3,bahan:{terang:2.2}});C.pasang('kuningan',bintang(.12,.03,{r:.008}),{y:.2,z:.345})
  C.jadi(badan,{nama:'kereta',diam:false})
  G.pasang('besi',tali(Array.from({length:33},(_,i)=>[.2*cos(i*TAU/8),i/32,.2*sin(i*TAU/8)]),{r:.034,sisi:6,ruas:64}))
  G.jadi(pegas,{nama:'pegas',diam:false})
  const tapak=new Mesh(...cetak(M,r=>{r.pasang('kuninganTempa',kotak(.66,.08,.66,{r:.03}),{y:.1})}));tapak.castShadow=true
  pegas.position.y=.18;kereta.add(badan,pegas,tapak);adegan.add(kereta)
  let tekan=.25
  const aturTekan=n=>{tekan=n;const t=.52-.36*n;pegas.scale.y=t;badan.position.y=.18+t}
  // Rak lensa di tepi rel. Tiga yang pertama dikenal dari kartu, sisanya gelap sampai keretanya singgah.
  const bentukLensa=mergeGeometries([0,1].flatMap(b=>[-1,0,1].map(k=>pahat([[-.13,0],[.13,0],[0,.25]],.3,{r:.012}).translate(k*.3,.3+b*.46,0))))
  const rakLensa=[0,1,2,3].map(()=>{
    const g=new Group(),r=perakit(M,{ao:false})
    for(const x of [-.52,.52])r.pasang('kayu',kotak(.09,1.26,.42,{r:.025,serat:'y'}),{x,warna:'#8b5a3c'})
    for(const y of [.2,.66,1.16])r.pasang('kayu',kotak(1.02,.08,.44,{r:.025}),{y,warna:'#8b5a3c'})
    r.pasang('kuningan',kotak(1.0,.46,.05,{r:.03}),{y:1.3});r.pasang('marmer',kotak(.88,.36,.05,{r:.02}),{y:1.35,z:.02,...PLAT})
    r.jadi(g,{nama:'rak lensa',diam:false})
    const h=M.angka.tulisan('?',{tinggi:.32,warna:'#23303f',maks:.8});h.position.set(0,1.53,.052);g.add(h)
    const l=buatLampu(M,{di:[0,0,0],bentuk:bentukLensa.clone(),induk:g,pendar:1.15,terang:2.4,warna:'#ffe0a8',padam:'#33456f',tanah:[-.6,0,.4,1.5]})
    g.rotation.y=-16*rad;adegan.add(g)
    return {g,h,l}
  })
  const papanPintu=M.angka.tulisan('?',{tinggi:.4,warna:'#23303f',maks:1.2});papanPintu.position.set(PINTU[0],3.99,GZ+.47);adegan.add(papanPintu)
  R.pasang('kuningan',kotak(1.4,.58,.06,{r:.03}),{x:PINTU[0],y:3.7,z:GZ+.37});R.pasang('marmer',kotak(1.26,.46,.06,{r:.02}),{x:PINTU[0],y:3.76,z:GZ+.41,...PLAT})
  const palang=new Mesh(...cetak(M,r=>{r.pasang('mainan',kotak(1.1,.2,.1,{r:.03}),{y:.42,warna:'#e2553d'});for(const x of [-.36,0,.36])r.pasang('mainan',kotak(.14,.205,.105,{r:.01}),{x,y:.418,warna:'#fff3d6'});for(const x of [-.5,.5])r.pasang('mainan',kotak(.09,.56,.09,{r:.02}),{x,warna:'#3a3550'})}));palang.castShadow=true;palang.position.set(RX,0,PZ-.95);adegan.add(palang)
  const bekas=[0,1,2,3].map(()=>{const m=new Mesh(new PlaneGeometry(1.25,1.25).rotateX(-PI/2),M.pendar({warna:'#9fe6ff',kuat:.9,pola:'cincin'})),h=M.angka.tulisan('',{tinggi:.25,warna:'#d8f4ff'});m.renderOrder=3;m.userData.tanpaPeta=true;m.position.y=.13;h.position.set(-.86,.3,0);h.rotation.set(-.5,-14*rad,0,'YXZ');const g=new Group();g.add(m,h);g.visible=false;adegan.add(g);return {g,m,h}})
  let P0={mulai:760,pintu:1000,m:4,rak:[]},larian=0
  const zRel=n=>RZ+(PZ-RZ)*(n-P0.mulai)/(P0.pintu-P0.mulai)
  function susunRel(v){
    const b=baca('lompat',v)
    P0={mulai:b.rak[0].nomor,pintu:b.pintu,m:b.rak.length-1,rak:b.rak}
    rakLensa.forEach((o,i)=>{o.g.visible=i<P0.m;o.g.position.set(-1.32,0,zRel(b.rak[min(i,P0.m)].nomor)-.1);o.h.ganti(b.rak[i]?.dikenal&&i<P0.m?b.rak[i].nomor:'?')})
    palang.visible=b.pintu===1000
  }
  const aturRak=(menyala,langsung)=>rakLensa.forEach((o,i)=>{if(i<P0.m){o.l.atur(menyala[i]?1:0,langsung?{detik:0}:{});if(!P0.rak[i].dikenal)o.h.ganti(menyala[i]?P0.rak[i].nomor:'?')}})
  const pulangkan=()=>{larian++;gerak.hentikan(kereta);kereta.visible=true;kereta.position.set(RX,0,RZ);kereta.rotation.set(0,0,0)}
  const tampilBekas=j=>bekas.forEach((o,i)=>{const n=j[i],z=n===undefined?0:zRel(n);o.g.visible=n!==undefined&&z>GZ+.6;if(o.g.visible){o.g.position.set(RX,0,z);o.h.ganti(n)}})
  /** Kereta melompat sebanyak kejadiannya, lalu menggelinding pulang bila pintunya belum terbuka. */
  async function lompatkan(lompatan,mentok,beres){
    const ini=++larian,masih=()=>ini===larian
    gerak.hentikan(kereta);kereta.visible=true;kereta.position.set(RX,0,RZ);tampilBekas([])
    const a=tekan
    await gerak.dari(.16,k=>aturTekan(campur(a,1,k)),{atas:badan});if(!masih())return
    const hop=async(z0,z1,h)=>{
      aturTekan(-.35);M.bunyi?.('loncat',{kuat:.7,bahan:'logam'})
      await gerak.dari(.4,(_,k)=>{kereta.position.set(RX,h*4*k*(1-k),campur(z0,z1,k));kereta.rotation.x=.22*sin(k*TAU);if(kereta.position.z<GZ-.4)kereta.visible=false},{ease:'rata',atas:kereta})
      if(!masih())return
      gerak.dari(.22,(_,k)=>aturTekan(.9*sin(k*PI)),{ease:'rata',atas:badan})
      M.kam.hentak(.02)
    }
    let z=RZ
    for(const [i,l] of lompatan.entries()){
      const z1=zRel(l.ke);await hop(z,z1,.55+.16*abs(z1-z));if(!masih())return
      z=z1
      if(z>GZ+.6){bekas[i].g.position.set(RX,0,z);bekas[i].h.ganti(l.ke);bekas[i].g.visible=true;M.percik(new Vector3(RX,.15,z),{jenis:'debu',jumlah:4,sebar:.6,naik:.3,umur:.4})}
      const n=P0.rak.findIndex(x=>x.nomor===l.ke)
      if(l.menyala&&n>=0){M.bunyi?.('nyala',{kuat:.8,nada:n*2});if(n<P0.m){rakLensa[n].l.nyala>.5?rakLensa[n].l.denyut(1):rakLensa[n].l.atur(1);rakLensa[n].h.ganti(l.ke)}else papanPintu.ganti(l.ke);M.percik(new Vector3(n<P0.m?-1.4:RX,1.1,z),{jumlah:10,sebar:1.1,naik:1.6})}
      else M.bunyi?.('ketuk',{bahan:'besi',kuat:.5})
      await gerak.jeda(.1);if(!masih())return
    }
    if(mentok){
      await gerak.dari(.3,(_,k)=>{kereta.position.set(RX,.3*4*k*(1-k),campur(z,PZ-.5,k))},{ease:'rata',atas:kereta});if(!masih())return
      M.bunyi?.('tolak',{bahan:'logam'});M.kam.hentak(.06);gerak.goyang(palang,{kuat:.16,detik:.5,sumbu:'x'});M.percik(new Vector3(RX,.4,PZ-.8),{jenis:'debu',jumlah:8,sebar:1,naik:.7})
    }
    if(beres)return
    await gerak.jeda(.5);if(!masih())return
    kereta.visible=true;const z2=max(kereta.position.z,GZ-.3)
    aturTekan(a)
    await gerak.dari(.9,k=>{kereta.position.set(RX,0,campur(z2,RZ,k));kereta.rotation.x=0},{ease:'halus',atas:kereta})
  }

  // Meja pegas: penggeser dan tuas. ------------------------------------------------------------------------
  const N=dari(-2.35,-2.75,-15)
  R.di({x:-2.35,z:-2.75,ry:-15*rad},r=>{
    r.pasang('kayuGelap',kotak(3.8,.34,1.0,{r:.05}),{x:.42,warna:'#553a50'});r.pasang('kayu',kotak(3.9,.07,1.1,{r:.03}),{x:.42,y:.31})
    r.pasang('kayuTua',kotak(.09,.62,.09,{r:.02}),{x:-1.15,z:-.36,y:.36});r.pasang('kayuTua',kotak(.09,.62,.09,{r:.02}),{x:-.05,z:-.36,y:.36})
    r.pasang('kuningan',kotak(1.5,.56,.06,{r:.03}),{x:-.6,y:.8,z:-.36});r.pasang('marmer',kotak(1.38,.44,.06,{r:.02}),{x:-.6,y:.86,z:-.34,...PLAT})
  })
  const angkaPegas=M.angka.tulisan('30 rak',{tinggi:.34,warna:'#23303f',maks:1.3});angkaPegas.position.set(...N(-.6,1.08,-.29));angkaPegas.rotation.y=-15*rad;adegan.add(angkaPegas)

  // Peron, papan nama, dan perabot ---------------------------------------------------------------------------
  p.dermaga(R,{dari:[-4.55,9.3],ke:[-6.6,9.3],y:0,lebar:1.5,dasar:-.9,tiang:1.6})
  for(const [x,y] of [[-1.42,3.1],[2.95,2.9]])p.lentera(R,{x,y,z:GZ+.52,gantung:true,s:.7})
  for(const [x,y] of [[-1.42,3.12],[2.95,2.92]])R.pasang('kuninganTempa',kotak(.07,.07,.34,{r:.02}),{x,y,z:GZ+.36})
  const lampuPeron=[[-6.35,8.75,.3],[2.75,10.6,PI*.75],[-4.3,2.2,-.2]].map(([x,z,ry])=>{const d=p.tiangLentera(R,{x,z,ry,tinggi:2.2,nyala:null});return buatLampu(M,{di:d,s:.78,pendar:.95,nyala:1,tanah:[d.x,0,d.z,1.7]})})
  R.di({x:PINTU[0],y:4.4,z:GZ+.3},r=>{
    r.pasang('kayu',kotak(4.1,.7,.09,{r:.04}),{warna:'#8b5a3c'});r.pasang('kuningan',kotak(4.24,.84,.05,{r:.04}),{y:-.07,z:-.03})
    for(const s of [-1,1])r.pasang('es',pahat([[-.16,0],[.16,0],[0,.29]],.12,{r:.012}),{x:s*1.78,y:.2,z:.08,warna:'#bfe4ff',bahan:{kasar:.5,pancar:'#5fb6ff',terang:.6}})
  })
  const nama=M.angka.tulisan('Bengkel Prisma',{tinggi:.5,warna:'#fff1cf',terang:1.4,maks:3.1});nama.position.set(PINTU[0],4.76,GZ+.36);adegan.add(nama)
  p.krat(R,{x:-3.9,z:7.0,ry:.3,s:.9});p.krat(R,{x:-3.75,z:7.05,y:.64,ry:-.2,s:.6});p.krat(R,{x:2.45,z:-3.6,ry:-.2,s:.85});p.tong(R,{x:2.5,z:-5.0,s:.85})
  // Tangga geser di depan rak.
  R.di({x:XR-.42,z:Z0+4.6,ry:-PI/2},r=>{for(const x of [-.32,.32])r.pasang('kayu',kotak(.08,3.9,.09,{r:.02,serat:'y'}),{x,z:.24,rx:-.17});for(let i=0;i<9;i++)r.pasang('kayu',tabung(.03,.03,.64,{sisi:6,r:0}),{x:-.32,y:.3+i*.4,z:.2-.068*i,rz:-PI/2})})
  // Kristal di tepi batu dan di sela lantai.
  for(const [x,z,s,b] of [[-6.6,3.2,1.5,2],[-7.6,-4.4,2.1,5],[-6.2,-12.4,1.5,7],[6.4,8.6,1.9,3],[6.7,-1.5,2.2,9],[6.2,-11,1.8,4],[-5.7,13.2,1.0,6]])gugusKristal(R,{x,z,y:-.28,tinggi:s,biji:b})
  R.jadi(adegan,{nama:'lorong'})
  const boleh=(x,z)=>x<-4.9||x>4.5||z>11.7||z<-19.4
  adegan.add(kristalan(M,{jumlah:150,luas:[-13,-21,12,17],tinggi:I.di,boleh}),kerikil(M,{jumlah:170,luas:[-13,-21,12,17],tinggi:I.di,boleh:(x,z)=>I.di(x,z)>-8&&boleh(x,z),warna:['#4a68ab','#5d7cc0','#3b5596']}))
  sabukBatu(M,{pusat:[0,-3],boleh:(x,z,y)=>!(z>12&&y>-6)})
  serbukBintang(M,{jumlah:70,luas:[-7,.4,-16,4,6,11],warna:['#ffe2a8','#bfe9ff','#ffc9a0'],besar:.7})
  kejauhan(M,{selesai,letak:{E24:[7,-2.6,-44,1.9],E21:[36,-6,-34,1.7],E20:[-21,-5,-38,1.6,30],E22:[46,-3,-10,1.6,-40],E23:[-30,-7,-16,1.6]}})

  // Susunan tiap varian --------------------------------------------------------------------------------------
  function susun(v){
    const b=baca('lengan',v)
    nomorKartu=b.peti.map(x=>x.nomor)
    b.peti.forEach((x,i)=>kartu[i].ganti(x.kemasan.map((n,j)=>n&&`${n} ${['ratusan','puluhan','satuan'][j]}`).filter(Boolean).join(' ')))
    cahaya.uAmbil.value.set(-9,-9,-9)
    aturTroli([null,null,null],[],true);anakTangga.forEach(m=>{m.visible=false});panah.visible=false
    geserLengan(b.posisi,true)
    susunRel(v);aturRak([],true);tampilBekas([]);pulangkan();aturTekan(.25);aturPintu(0,true);papanPintu.ganti('?')
  }
  const isiDari=b=>{const r=[null,null,null],t=[];Object.entries(b||{}).forEach(([id,[w,i]])=>{const k=Number(id.slice(4))-1;t[k]=w==='troli';if(w==='troli')r[i]=nomorKartu[k]});return [r,t]}
  const ambilkan=t=>cahaya.uAmbil.value.set(...nomorKartu.map((n,i)=>t[i]?n:-9))
  function aturTangga(ya){
    const [a,b,c]=isiTroli,naik=b>a,h=isiTroli.map(n=>n?tinggiKolom(n):0)
    anakTangga.forEach((m,i)=>{m.visible=ya;const y0=min(h[i],h[i+1]),q=T(XT(i)+LAJU/2,.58+y0,-.3);m.position.set(...q);m.scale.y=abs(h[i+1]-h[i])})
    return naik&&c
  }
  susun(0)

  return {
    rona:'malam',pasca:{pajanan:1.22,mekar:.2,vinyet:.34},suasana:'prisma',lantai:'kaca',tanah:()=>9,
    teduh:{pusat:new Vector3(-.4,1.2,-2),jari:19},
    titik:{
      peron:{di:[-2.35,0,9.6],hadap:-18,nama:'peron',lipatJauh:true,lipat:[-.75,1.15,-3.2,-19],kamera:{putar:-17,angkat:12,dekat:7,titik:[[1.0,3.4,8]],tegak:{putar:-19,angkat:11},rebah:{putar:-27,angkat:9}}},
      rak:{di:[-1.7,0,5.7],hadap:-10,nama:'rak seribu prisma',lipatJauh:true,lipat:[-3.2,1.3,1.2,-24],tera:[-.55,0,6.0,-24],kamera:{putar:-20,angkat:13,dekat:7,titik:[[1.4,3.6,3.7]],rebah:{putar:-34,angkat:11}}},
      rel:{di:[-.35,0,-4.3],hadap:-14,nama:'kereta pegas',lipatJauh:true,lipat:[-6.9,.4,-8.4,-30],tera:[.8,0,-4.4,-20],kamera:{putar:-14,angkat:13,dekat:7,rebah:{putar:-30,angkat:11}}},
      pintu:{di:[.75,0,-12.5],hadap:4,nama:'pintu beriris',lipatJauh:true,lipat:[-2.7,3.4,-13.4,8],tera:[1.95,0,-12.4,-6],kamera:{putar:4,angkat:12,dekat:7,titik:[[-2.6,.6,-13.4],[-2.2,5.6,-13.4]],rebah:{putar:6,angkat:8}},
        tanda:{get titik(){return rebah()?[[XR,2.2,-7]]:[[XR,.4,6.8],[XR,4.4,6.8],[XR,.4,-6],[-1.9,0,-7]]},putar:205,angkat:15,rebah:{putar:238,angkat:11,dekat:12,jauh:12}}}
    },
    jalan:[['peron','rak',[[-2.4,0,7.4]]],['rak','rel',[[-1.5,0,2],[-.4,0,-1.6]]],{dari:'rel',ke:'pintu',lewat:[[.2,0,-7.5]],pintu:'E19/lompat'}],
    tata({varian}){susun(varian)},
    peran:{
      'E19/buka':{lipat:[-.75,1.15,-3.2,-19]},'E19/6':{lipat:false},
      'E19/lengan':{get kila(){return rebah()?[-1.9,0,4.5,-20]:[1.95,0,5.3,-26]},get tera(){return rebah()?[-2.72,0,3.9,-22]:[2.72,0,6.9,-34]},lipat:[-7.2,.3,-3.2,-30]},
      'E19/lompat':{kila:[.55,0,-4.9,-40],tera:[.42,0,-3.5,-30],lipat:[-7.8,.2,-10.6,-30]}
    },
    babak:{
      'E19/lengan':{
        kamera:{putar:-20,angkat:23,wadah:['troli','ratusan','puluhan','satuan','jepit'],get titik(){return rebah()?[[XR,ATAS-.5,2.4],[XR,.8,6]]:[[XR-.4,ATAS+1.9,.2],[XR,.6,5.6],[XR-1,ATAS+2,-3.2],K(2.55,.5,.75)]},rebah:{putar:-40,angkat:19}},
        wadah:{
          rak:{slot:(i,r,id)=>{const [z,y]=sel(id?nomorKartu[Number(id.slice(4))-1]:500);return [XR-.25,y-.2,z,-90]},soket:false,skala:.45},
          troli:{di:T(0,.5,.2),ry:-35,kolom:3,jarak:[LAJU,.7],alas:false}
        },
        alat:{
          ...Object.fromEntries(['ratusan','puluhan','satuan'].map((n,i)=>[n,{di:K(...RODA[i]),ry:-35,skala:.8,sembunyi:true}])),
          jepit:{di:K(...JEPIT),ry:-35,skala:.9,sembunyi:true}
        },
        tinggal:true,
        pasang(P){
          P.tiap(()=>{for(const [id,l] of Object.entries(P.s.b)){const g=P.benda(id);if(g)g.visible=l[0]!=='rak'}})
          return {tampil(r,{kejadian,awal,s,baca:b}){
            const [isi,t]=isiDari(s.b),jepit=kejadian.find(k=>k.jenis==='jepit'),gabung=kejadian.find(k=>k.jenis==='gabung')
            if(b.posisi!==posisi||awal)geserLengan(b.posisi,awal)
            ambilkan(t);aturTroli(isi,t,awal);aturTangga(false)
            if(jepit){
              jepitkan();const [z,y]=sel(posisi),q=new Vector3(XR-.3,y,z)
              if(jepit.kosong){M.bunyi?.('tolak',{bahan:'logam',kuat:.7});M.percik(q,{jenis:'debu',jumlah:5,sebar:.5,naik:.4});if(jepit.arah){P.tokoh.tera?.aturJarum(jepit.arah*PI/2);tunjuk(jepit.arah)}}
              else{M.bunyi?.('letak',{bahan:'logam'});M.percik(q,{jumlah:14,sebar:1,naik:1.4});P.tokoh.tera?.aturJarum(null)}
            }
            // Sepuluh lajur penuh menjadi satu petak: bintang di kepala petak itu yang menyala.
            if(gabung){const b=floor((gabung.naik?posisi:posisi+99)/100)-(gabung.naik?1:0);M.bunyi?.(gabung.naik?'berhasil':'padam',{kuat:.35});M.percik(new Vector3(XR-.3,ATAS+.3,Z0+(max(0,min(9,b))+.5)*PETAK),{jumlah:gabung.naik?12:5,sebar:1.1,naik:1.1})}
          },async beres(){aturTangga(true);P.tokoh.tera?.aturJarum(null);for(const [i,l] of centang.entries()){M.bunyi?.('ketuk',{bahan:'kaca',nada:i*3,kuat:.6});l.denyut(1);await gerak.jeda(.14)}}}
        }
      },
      'E19/lompat':{
        kamera:{putar:-15,angkat:25,titik:[[RX-1.1,0,PZ],[PINTU[0]+1.3,3.9,GZ],[RX-.7,.2,RZ],[-.9,1.6,RZ]],rebah:{putar:-47,angkat:19}},
        alat:{pegas:{di:N(-.6,.38,.12),ry:-15,panjang:1.1},lepas:{di:N(1.9,.38,.1),ry:-15,skala:1.25}},
        pasang(P){
          pulangkan()
          return {tampil(r,{kejadian,awal,baca:b}){
            angkaPegas.ganti(`${b.pegas} rak`)
            const lompat=kejadian.filter(k=>k.jenis==='lompat'),ditekan=kejadian.some(k=>k.jenis==='tekan')
            if(ditekan){aturRak(b.rak.map(x=>x.dikenal),false);papanPintu.ganti('?');lompatkan(lompat,b.mentok&&palang.visible,b.terbuka);return .2+lompat.length*.52+(b.mentok?.35:0)}
            if(awal||!kejadian.length)pulangkan()
            const a=tekan,t=.05+.8*(b.pegas-5)/115
            awal?aturTekan(t):gerak.dari(.25,k=>aturTekan(campur(a,t,k)),{atas:badan})
            aturRak(b.rak.map(x=>x.menyala),awal);tampilBekas(b.jejak)
          },lepas(){larian++}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const n=k.split('/')[1]
      if(n==='lengan'){const [isi,t]=isiDari(keadaan?.b);ambilkan(t);aturTroli(isi,t,langsung);aturTangga(!langsung);aturRak([1,1,1,0],langsung);if(langsung)geserLengan(max(...nomorKartu),true)}
      if(n==='lompat'){
        aturRak([1,1,1,1],langsung);papanPintu.ganti(P0.pintu);aturTangga(false)
        if(langsung){larian++;gerak.hentikan(kereta);kereta.position.set(RX,0,PZ);aturTekan(.25);aturPintu(1,true);cahaya.uPosisi.value=1000;geserLengan(1000,true)}
      }
    },
    adegan:{
      'E19/buka:0':async({tokoh:{lipat}})=>{
        // Lipat datang melewati atap ujung lorong lalu turun mengapung di atas lantai kaca.
        const o=lipat.akar,di=o.position.clone(),h=o.rotation.y
        await gerak.dari(2.1,k=>{o.position.set(campur(-3.4,di.x,k),campur(7.4,di.y,k*k),campur(-21,di.z,k));o.rotation.y=h+.9*(1-k);o.rotation.z=.12*sin(k*PI)},{ease:'halus',atas:o})
      },
      'E19/buka:2':async()=>{M.kam.bingkai([[.5,.6,3.7],[-.6,3.9,3.2],[1.8,3.9,4.4],[.4,.4,6]],{putar:-22,angkat:12,longgar:1.2,rebah:{putar:-30,angkat:10}});await gerak.jeda(1)},
      'E19/buka:3':async({tokoh,cerita})=>{cerita.bingkaiCerita();await tokoh.kila.kedipkan(2)},
      'E19/lengan:buka:0':async()=>{for(const [i,l] of centang.entries()){l.atur(1,{detik:.3});M.bunyi?.('ketuk',{bahan:'kaca',nada:i*2,kuat:.5});await gerak.jeda(.3)}for(const l of centang)l.atur(0,{detik:.3})},
      'E19/lengan:tutup:0':async()=>{
        M.kam.bingkai([T(-1.5,.4,.3),T(1.5,.4,.3),T(1.5,2.6,-.4),T(-1.5,2.6,-.4)],{putar:-30,angkat:9,longgar:1.18})
        await gerak.jeda(.7)
        for(const [i,m] of anakTangga.entries()){const s=m.scale.y;M.bunyi?.('ketuk',{bahan:'kaca',nada:i*4});M.percik(m.position,{jumlah:8,sebar:.7,naik:1});await gerak.dari(.4,(_,k)=>{m.scale.x=m.scale.z=1+1.4*sin(k*PI)},{ease:'rata',atas:m});m.scale.set(1,s,1)}
      },
      'E19/lengan:tutup:1':async()=>{M.kam.bingkai([[-3,0,-6],[-1,1.8,-6],[2.4,3.8,-15],[-3,0,-14]],{putar:-14,angkat:14,longgar:1.12});await gerak.jeda(1.1)},
      'E19/lompat:beres':async()=>{
        // Seribu prisma menyala petak demi petak, lalu irisnya membuka.
        M.kam.bingkai([[-3.2,0,-8],[3,4.6,-15],[-1,3.4,-15],[2.6,0,-9]],{putar:-18,angkat:12,longgar:1.06,rebah:{putar:-24,angkat:10}})
        M.bunyi?.('mesin',{kuat:.6})
        const a=cahaya.uPosisi.value
        gerak.dari(1.9,k=>{cahaya.uPosisi.value=campur(a,1000,k)},{ease:'sinus',atas:cahaya})
        await gerak.jeda(.5)
        M.bunyi?.('pintu',{bahan:'logam'})
        await aturPintu(1)
        M.percik(new Vector3(PINTU[0],PINTU[1],GZ+.6),{jumlah:26,sebar:2.6,naik:2})
      },
      'E19/tutup:0':async()=>{M.kam.bingkai([[PINTU[0]-.5,.3,GZ-2.4],[PINTU[0]+1.2,2.4,GZ-2.4]],{putar:-7,angkat:8,longgar:1.25,dekat:4.6});await gerak.jeda(.8);M.bunyi?.('surat',{kuat:.6});await gerak.goyang(kuitansi,{kuat:.16,detik:1,kali:2})},
      'E19/tutup:1':async({cerita})=>{cerita.bingkaiCerita();await gerak.jeda(.5);M.kam.bingkai([[1.2,0,GZ+.4],[-4.4,0,-10.2],[.2,1.4,-12.6]],{putar:-10,angkat:24,longgar:1.12});await gerak.jeda(.8)},
      'E19/tutup:2':async({cerita})=>{cerita.bingkaiCerita();await gerak.jeda(.4)}
    },
    sentuhan:[
      ...lampuPeron.map((l,i)=>({di:l.titik,jari:.5,saat(){l.atur(l.nyala>.5?0:1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      ...[[-6.6,.6,3.2],[6.4,.8,8.6],[-7.6,.9,-4.4]].map((di,i)=>({di,jari:.8,bunyi:['ketuk',{bahan:'kaca',nada:i*4}],saat(){M.percik(new Vector3(...di),{jumlah:9,sebar:1,naik:1.2,warna:['#bfe4ff','#8fc4ff']})}}))
    ],
    uji:{cahaya,geserLengan,aturPintu,aturTroli,susun,lompatkan}
  }
}
