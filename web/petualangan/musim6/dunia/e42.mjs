// E42 · Dari meja proyeksi di balik asteroid, lewat celah-celah batu, sampai Kota Balok yang sama seperti di awal cerita.
// Malam bulan purnama yang pelan-pelan menjadi pagi. Kila menjadi cahaya yang ikut berjalan, dan pulang paling akhir.
import {CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,bola,tabung,bubut,lembut,papan,bintang,tali,cincin,pahat,kristal,batu,gerigi,lengkungan,titikBintang} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,kerikil,bunga} from '../../mesin/hias.mjs'
import {buatLampu,buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {warnaCahaya,langitFajar,enamCahaya,kapalPengangkut,lipatKecil,ruasCahaya,sayapLipat,pelaut,samarkan,pembawaCahaya,menempel,tanpaCermin,ringankan} from '../dunia.mjs'
import naskah,{surat} from '../e42.mjs'

const {PI,sin,cos,hypot,atan2,max,min,sqrt,abs,floor,round}=Math,rad=PI/180
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v,s)=>soal(id).baca(s||soal(id).awal(v%soal(id).varian))
const jepit=x=>min(1,max(0,x))
const JALUR=[0,1,2].map(n=>soal('rute').param({v:n}).jalur),DAYA0=[0,1,2].map(n=>soal('rute').param({v:n}).daya)
const tugu=(r,pipih,biji,rincian=3)=>{const g=batu(r,{biji,pipih,rincian,kasar:.5});g.computeBoundingBox();return g.translate(0,-g.boundingBox.min.y,0)}
// Kota Balok memakai angka yang sama dengan E01, diputar supaya dermaga kecilnya menghadap mulut teluk.
const TK={x:2.2,z:-92,ry:-40*rad},cK=cos(TK.ry),sK=sin(TK.ry)
const K=(a,y,b,h)=>[TK.x+a*cK+b*sK,y,TK.z-a*sK+b*cK,...(h===undefined?[]:[h-40])],diKota=(x,z)=>[(x-TK.x)*cK-(z-TK.z)*sK,(x-TK.x)*sK+(z-TK.z)*cK]
const YD=1.12,ZJ=.35,RAK=[-1.75,YD+.06,2.2]
// Letak setempat di badan Lipat. Haluannya ke +x, dan WAJAH adalah tempat anak memegangnya.
const PALKA=[-1.32,.88,0],MESIN=[-1.32,.5,0],GELADAK=[.88,.16,.16],HALUAN=[2.134,1.26,0],WAJAH=[.5,.85],SKALA=1.85,NAIK={kila:GELADAK,tera:[.14,.16,.24]}
const diLipat=([a,y,b],[x,z,h=0],hadap)=>{const c=cos(h*rad),s=sin(h*rad);return [x+a*c+b*s,y,z-a*s+b*c,...(hadap===undefined?[]:[hadap])]}
const mukaDi=q=>diLipat([WAJAH[0],.04,WAJAH[1]],q,q[2])
// Letak di depan pintu bengkel: a ke kanan, d menjauh dari pintu.
const depanPintu=(a,d)=>[-2.73+.962*a-.274*d,-98.95+.274*a+.962*d]
const SANDAR=[-1.6,-89.65,0],TAMBAT=[[2.86,-88.1,140],[5.2,-85.3,140]]
// Meja proyeksi yang dimiringkan. u ke kanan, v menjauh, n tegak lurus kaca.
const MIRING=28*rad,YM=1.58,YP=.3,meja=(u,v,n=0)=>[u,YM+v*sin(MIRING)+n*cos(MIRING),-v*cos(MIRING)+n*sin(MIRING)]
const PETIK=.832,PUSAT=.2,TEGAK=1.35

/** Setengah elips di kaca meja yang panjangnya sebanding dengan kilometernya. di(f) memberi titik pada bagian f dari panjangnya. */
function busur(sisi,km){
  const panjang=b=>{let s=0,x=0,y=-TEGAK;for(let i=1;i<=60;i++){const a=PI*i/60,X=b*sin(a),Y=-TEGAK*cos(a);s+=hypot(X-x,Y-y);x=X;y=Y}return s}
  let a=.3,b=3
  for(let i=0;i<30;i++){const c=(a+b)/2;if(panjang(c)<km*PETIK)a=c;else b=c}
  const t=[[0,PUSAT-TEGAK]],s=[0]
  for(let i=1;i<=80;i++){const n=PI*i/80;t.push([sisi*b*sin(n),PUSAT-TEGAK*cos(n)]);s.push(s[i-1]+hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1]))}
  return {km,b,di(f,ke=[0,0,0]){const d=jepit(f)*s[80];let i=1;while(i<80&&s[i]<d)i++;const k=(d-s[i-1])/(s[i]-s[i-1]||1),A=t[i-1],B=t[i];ke[0]=A[0]+(B[0]-A[0])*k;ke[1]=A[1]+(B[1]-A[1])*k;ke[2]=atan2(B[1]-A[1],B[0]-A[0]);return ke}}
}

// Layar tegak yang pendek: benda dan tombolnya direnggangkan supaya tetap bisa disentuh satu per satu.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai,episode}){
  const fajar=langitFajar(M,{
    malam:{zenit:'#0a1440',tengah:'#2c448c',ufuk:'#8d9ed2',bawah:'#121c42',lebarUfuk:.15,nebula:['#6a5ad0','#3f9fc6'],awan:.75,bintang:1.35,biji:19,cahayaLangit:1.6,pantulTanah:'#4a558f',
      matahari:{putar:-9,angkat:13,warna:'#c3d4ff',kuat:1.9},kabut:{jauh:.0056,rendah:.008,surut:.5,mulai:20,warna:'#475a98',cahaya:'#a9bde8'}},
    pagi:{zenit:'#4a72bd',tengah:'#d99fb4',ufuk:'#ffc793',bawah:'#7a6a92',lebarUfuk:.17,nebula:['#ff9d7a','#ffd2a4'],awan:.7,biji:7,cahayaLangit:1.5,pantulTanah:'#c9a08a',
      matahari:{warna:'#ffb27a',kuat:4.4},kabut:{jauh:.0056,rendah:.009,surut:.5,mulai:20,warna:'#e9b3a4',cahaya:'#ffdcae'},
      planet:[{putar:84,angkat:12,jari:52,jenis:'gas',warna:['#d79a7a','#f8e2c0','#a06f6d'],cincin:{dalam:1.32,luar:2.15,warna:'#f4dfc2',miring:.3,guling:.22},bulan:[{jari:5,orbit:2.5,fase:2.6,warna:'#dfe6f2'}]}]},
    bulan:{putar:-9,angkat:13,jari:13,jenis:'batu',warna:['#cfd6e6','#f6f4ee','#a9b2c8'],laju:.0004,udara:'#cfdcff'},
    surya:[168,-4,3.2],laut:{malam:['#3d62a8','#0c1a48'],pagi:['#7fb6bd','#2f5a86']},pajanan:[1.24,1.1],lingkung:[1.7,1.35]})
  const patok=[0,-14]
  M.aturAir({y:0,pusat:patok,petak:48,dangkal:'#3d62a8',dalam:'#0c1a48',buih:'#dfe9ff',ombak:.85})
  const gRute=new Group(),gTeluk=new Group(),gKota=new Group(),gHias=new Group(),gKabin=new Group(),sementara=new Vector3()
  gKota.add(gHias);M.adegan.add(gRute,gTeluk,gKota,gKabin);gRute.name='gRute';gTeluk.name='gTeluk';gKota.name='gKota';gHias.name='gHias';gKabin.name='gKabin';const kotaKeras=[],pendarJalan=[]
  let v=0,celah=2,G=[-58,-71,-71],ZL=-50.5,lipat=null,tokoh=null

  // Kota Balok --------------------------------------------------------------------------------------------
  const R=perakit(M),jendela=perakit(M,{ao:false})
  const A=pulau(7.6,{biji:3,tinggi:(x,z)=>.95+.3*lembut(-1,-6,z),dalam:4.4,tepi:.14}),B=pulau(1.75,{biji:5,tinggi:()=>.93,dalam:2.4,tepi:.1,cincinan:12,sisi:44,gelombang:.08}),C=pulau(3.5,{biji:8,tinggi:(x,z)=>.95+.2*lembut(-.5,-2.6,z),dalam:3.2,tepi:.16})
  const daratan=[[A,-7,-1.2],[B,6,-.15],[C,13.2,-.5]]
  const tanah=(x,z)=>{const [a,b]=diKota(x,z);let y=-9;for(const [I,p,q] of daratan)if(hypot(a-p,b-q)<I.batas(atan2(b-q,a-p))*.96)y=max(y,I.tinggi(a-p,b-q));return a>-2.8&&a<4.8&&b>-.6&&b<1.3?YD:y}
  const BK={x:-8.8,z:-3.4,y:1.08,ry:.42},rumah=[
    {x:-4.7,z:-5.3,y:1.16,ry:-.12,l:2.1,t:1.7,d:1.9,atap:'pelana',dinding:'cat',warna:'#d9774a',warnaAtap:'#3c6f92',jendela:1,cerobong:true},
    {x:-12.4,z:.4,y:.98,ry:1.05,l:2.2,t:1.6,d:1.9,atap:'pelana',dinding:'cat',warna:'#4b93a3',warnaAtap:'#b7603f',jendela:1}]
  let pintuDi,tengahPintu
  const lampuJalan=[]
  R.di(TK,r=>{
    for(const [I,x,z] of daratan){r.pasang('rumput',I.atas,{x,z});r.pasang('batuKarang',I.tebing,{x,z})}
    for(let i=0;i<6;i++)r.pasang('ubin',tabung(.62,.62,.09,{sisi:8}),{x:-8.1+i,z:.55+.3*sin(i*1.1),y:.955,ry:.39+i*.7,bahan:{skala:.7}})
    r.pasang('ubin',tabung(.62,.62,.09,{sisi:8}),{x:-7.95,z:-.55,y:.965,ry:.2,bahan:{skala:.7}})
    for(const h of rumah)p.rumah(r,{...h,nyala:false})
    p.pohon(r,{x:-11.2,z:-2.4,y:1.05,s:1.6,biji:4});p.pohon(r,{x:-6.7,z:-6.1,y:1.1,s:1.7,jenis:'cemara'});p.pohon(r,{x:-2.7,z:-4.6,y:1.02,s:1.15,biji:9});p.pohon(r,{x:-10.3,z:2.6,y:.94,s:1.05,biji:12})
    p.pohon(r,{x:14.9,z:-2,y:1.02,s:1.2,jenis:'kurma',biji:3});p.pohon(r,{x:15.4,z:.9,y:.92,s:.95,biji:15});p.gapura(r,{x:13.2,z:-2.7,y:1.02,l:1.4,t:2,ry:-.35})
    p.tong(r,{x:-2.9,z:-2.6,y:.98});p.tong(r,{x:-3.5,z:-2.9,y:.98,s:.85});p.krat(r,{x:-2.6,z:-3.4,y:1,ry:.4})
    p.batuan(r,{x:2.4,z:-2.6,jumlah:5,besar:.8,biji:7});p.batuan(r,{x:9.1,z:3,jumlah:6,besar:.7,biji:5});p.batuan(r,{x:-6.8,z:7,jumlah:6,besar:.8,biji:2})
    // Dermaga, dermaga kecil yang miring, dan jembatan empat ruas yang dulu diperbaiki anak.
    p.dermaga(r,{dari:[-2.8,ZJ],ke:[0,ZJ],y:YD,lebar:1.7});p.pagarTali(r,[[-2.7,YD,-.46],[-1.45,YD,-.46],[-.2,YD,-.46]])
    r.di({x:RAK[0],z:RAK[2],ry:PI/4},q=>p.dermaga(q,{dari:[-1.75,0],ke:[1.75,0],y:YD,lebar:1.15,biji:5,tiang:3}))
    r.pasang('kayuTua',kotak(1.5,.1,.9,{r:.02,serat:'x'}),{x:-2.1,z:1.35,y:YD-.12,ry:PI/4})
    p.dermaga(r,{dari:[.03,ZJ],ke:[4.83,ZJ],y:YD,lebar:1.42,bahan:'kayu',biji:9,tiang:1.2})
    for(const s of [-1,1]){r.pasang('kuningan',kotak(4.8,.035,.05,{r:.012}),{x:2.42,z:ZJ+s*.69,y:YD-.015});for(let i=0;i<4;i++)r.pasang('kuninganTempa',tabung(.2,.33,.1,{sisi:16}),{x:.62+i*1.2,z:1.44,y:YD-.16})}
    for(let i=0;i<4;i++)r.pasang('kayuTua',tabung(.15,.12,YD+1.2,{sisi:9}),{x:.62+i*1.2,z:1.44,y:-1.4})
    p.rel(r,[[6.1,1.0,ZJ],[6.98,1.05,ZJ],[8.6,1.1,ZJ],[10.5,1.05,ZJ],[11.1,1.0,ZJ]],{lebar:.6})
    for(let k=0;k<=3;k++)for(const s of [-1,1])r.pasang('kayuTua',tabung(.11,.1,YD+1.2,{sisi:8}),{x:7.05+k*1.15,z:ZJ+s*.5,y:-1.4})
    r.di({x:11.75,y:1,z:.2,ry:-.2},q=>{p.krat(q,{l:1.5,t:1.05,d:1.15,tutup:false});q.di({y:1.06,z:-.58,rx:-1.9},w=>{for(let i=0;i<4;i++)w.pasang('kayu',papan(1.56,.29,.07,{biji:90+i}),{y:-.02,z:.15+i*.3})})})
    // Lentera kota dan lentera jembatan menyala semalaman.
    for(const [x,z,y,ry] of [[-3.15,-1.15,.98,-.3],[-9.6,-.7,1,-.2],[-4.6,-1.2,.98,-.4],[14.4,-1.35,1,PI*.92]])lampuJalan.push([p.tiangLentera(r,{x,z,y,ry,nyala:true}),y])
    for(let i=0;i<4;i++){r.pasang('kayuTua',tabung(.075,.06,YD+1.85,{sisi:8}),{x:.62+i*1.2,z:ZJ-.98,y:-1.4});lampuJalan.push([p.lentera(r,{x:.62+i*1.2,z:ZJ-.98,y:YD+.45,s:.82,nyala:true}),YD])}
    // Bengkel. Dindingnya berongga supaya ruang terang di balik pintunya sungguh terlihat.
    r.di(BK,q=>{
      const lubang=(w,h)=>{const s=[[-w/2,.0]],k=h-w*.72;s.push([-w/2,k]);for(let i=1;i<9;i++){const f=i/9;s.push([-w/2+w/2*(1-cos(f*PI/2)),k+(h-k)*sin(f*PI/2)**.88])}s.push([0,h+w*.05]);for(let i=s.length-2;i>=0;i--)s.push([-s[i][0],s[i][1]]);return s}
      p.rumah(p.saring(q,b=>b!=='bata'),{l:3.4,t:2.3,d:2.6,jendela:2,pintu:false,nyala:false})
      q.pasang('bata',kotak(3.4,2.3,.14,{r:.03}),{z:-1.23});for(const s of [-1,1])q.pasang('bata',kotak(.14,2.3,2.6,{r:.03}),{x:s*1.63})
      q.pasang('bata',pahat([[-1.7,0],[1.7,0],[1.7,2.3],[-1.7,2.3]],.14,{lubang:[lubang(.92,1.4)],r:0}),{z:1.23})
      q.pasang('marmer',lengkungan(.92,1.4,.18,{bingkai:.12}),{z:1.34});q.pasang('kuningan',bintang(.15,.04,{r:.01}),{y:1.86,z:1.34})
      q.pasang('kayu',kotak(3.1,.05,2.4),{y:.12});q.pasang('kayuGelap',kotak(1.5,.08,.5),{x:.35,y:.72,z:-.75});for(const x of [-.3,1])q.pasang('kayuGelap',kotak(.09,.6,.4),{x,y:.14,z:-.75})
      q.pasang('kuningan',gerigi(12,.24,.06),{x:-.42,y:1.25,z:-1.12});q.pasang('kuningan',gerigi(9,.15,.06),{x:-.06,y:1.5,z:-1.12});q.pasang('kain',pahat([[-.3,0],[.3,0],[.3,.44],[-.3,.44]],.02,{r:0}),{x:.62,y:1.18,z:-1.13,warna:'#e9d3a0'})
      q.pasang('batu',kotak(1.3,.14,.5,{r:.04}),{y:-.08,z:1.66});q.pasang('batu',kotak(1.6,.08,.5,{r:.03}),{y:-.08,z:2.0})
      pintuDi=q.titik(-.45,0,1.33);tengahPintu=q.titik(0,.75,1.36)
    })
  })
  jendela.di(TK,r=>{const s=p.saring(r,b=>b==='lampu',{lapis:3,terang:1.9});for(const h of [...rumah,{...BK,l:3.4,t:2.3,d:2.6,jendela:2,pintu:false}])p.rumah(s,h)})
  p.batuan(R,{x:-6.6,z:-88.2,jumlah:6,besar:.9,biji:22});p.batuan(R,{x:7.2,z:-84.2,jumlah:5,besar:.8,biji:27})
  // Meja kecil di dermaga, tempat surat menunggu.
  const SR=[-.5,YD,-91.62]
  R.di({x:SR[0],y:SR[1],z:SR[2]},r=>{r.pasang('kayuGelap',tabung(.2,.16,.08,{sisi:14}));r.pasang('kayu',tabung(.06,.05,.62,{sisi:10}),{y:.06});r.pasang('kuningan',cincin(.075,.02,{sisi:14,ruas:6}),{y:.4});r.pasang('kayu',kotak(.92,.05,.6,{r:.02}),{y:.66,rx:.72,z:.02});r.pasang('kuningan',kotak(.94,.05,.04,{r:.01}),{y:.44,z:.25})})
  R.jadi(gKota,{nama:'kota'});jendela.jadi(gKota,{nama:'jendela kota',bayang:false,terima:false})
  {
    const m=new InstancedMesh(new PlaneGeometry(1,1).rotateX(-PI/2),M.pendar({warna:'#ffb65c',kuat:.42}),lampuJalan.length),x=new Matrix4()
    lampuJalan.forEach(([d,y],i)=>{m.setMatrixAt(i,x.makeScale(3.2,1,3.2).setPosition(d.x,y+.03,d.z));const h=buatPendar(M,{jari:.72,warna:'#ffb65c',kuat:.5});h.position.copy(d);h.position.y+=.18;gKota.add(h);pendarJalan.push(h)})
    m.userData.tanpaPeta=true;m.renderOrder=1;m.computeBoundingSphere();gKota.add(m)
  }
  // Daun pintu bengkel dan cahaya yang menunggu di baliknya.
  const pintu=new Group(),PD=perakit(M,{ao:false}),hP=TK.ry+BK.ry
  PD.pasang('cat',lengkungan(.9,1.4,.07,{isi:true,r:.012}).translate(.45,0,0),{warna:'#2f7f86'});for(const x of [-1,1])PD.pasang('kuningan',bintang(.12,.03,{r:.008}),{x:.45+x*.21,y:.7,z:.045});PD.pasang('kayuGelap',kotak(.025,1.2,.09,{r:.005}),{x:.45});PD.pasang('kuningan',cincin(.06,.016,{sisi:14,ruas:6}).rotateX(PI/2),{x:.76,y:.62,z:.07})
  PD.jadi(pintu,{nama:'pintu bengkel',diam:false});pintu.position.copy(pintuDi);pintu.rotation.y=hP;gKota.add(pintu)
  const dalam=new Mesh(kotak(2.9,1.95,.03,{r:0}),M.bahan('lampu',{unik:true,warna:'#ffe7bd',pancar:'#ffb765',terang:.5}));dalam.position.set(...K(-8.8,1.24,-3.4).map((n,i)=>i===0?n-1.1*sin(hP):i===2?n-1.1*cos(hP):n));dalam.rotation.y=hP;dalam.userData.tanpaPeta=true;gKota.add(dalam)
  const celahPintu=buatPendar(M,{jari:1.35,warna:'#ffc27a',kuat:0});celahPintu.position.copy(tengahPintu).addScaledVector(new Vector3(sin(hP),0,cos(hP)),.16);gKota.add(celahPintu)
  const hamparan=new Mesh(new PlaneGeometry(2.6,4.4).rotateX(-PI/2).rotateY(PI).translate(0,0,2.1),M.pendar({warna:'#ffbf74',kuat:0,pola:'sinar'}));hamparan.position.set(tengahPintu.x,1.13,tengahPintu.z);hamparan.rotation.y=hP;hamparan.userData.tanpaPeta=true;hamparan.renderOrder=1;gKota.add(hamparan)
  let bukaPintu=0
  function aturPintu(n,detik=0){
    const a=bukaPintu,pasang=k=>{bukaPintu=k;pintu.rotation.y=hP-1.95*k;dalam.material.emissiveIntensity=.5+2.4*k;hamparan.material.uniforms.uKuat.value=.95*k;hamparan.visible=k>.01;celahPintu.material.uniforms.uKuat.value=.55*k;celahPintu.visible=k>.01}
    if(!detik){M.gerak.hentikan(pintu);pasang(n);return Promise.resolve(true)}
    return M.gerak.dari(detik,k=>pasang(a+(n-a)*k),{ease:'halus',atas:pintu})
  }
  aturPintu(0)
  /** Tiga ketukan yang sama dengan ketukan dari peti di awal cerita. */
  async function ketukan(kuat=1){
    M.bunyi?.('tigaKetuk',{bahan:'kayu',kuat})
    for(let i=0;i<3;i++){
      M.gerak.dari(.26,(_,k)=>{const s=sin(k*PI);pintu.rotation.y=hP-.1*s*kuat;celahPintu.visible=true;celahPintu.material.uniforms.uKuat.value=1.3*s;dalam.material.emissiveIntensity=.5+1.6*s},{ease:'rata',atas:pintu})
      M.percik(tengahPintu,{jenis:'debu',jumlah:4,sebar:.6,naik:.5,umur:.5})
      await M.gerak.jeda(.34)
    }
    aturPintu(0)
  }

  // Enam pembawa cahaya: menunggu di dermaga, lalu bersembunyi di bengkel dan keluar saat pintunya terbuka.
  const teman=warnaCahaya.map((_,i)=>{const t=pembawaCahaya(M,i);gKota.add(t.g);return t})
  const DERET=[[-4.3,-92.25,16],[-3.1,-92.95,10],[-1.85,-93.35,4],[.45,-93.1,-6],[1.55,-92.35,-12],[2.65,-91.3,-20]],LUAR=[[-4.55,-98.3,26],[-5.3,-97.4,40],[-1.35,-98.35,-14],[-.55,-97.5,-28],[-5.0,-96.3,52],[.1,-96.5,-38]]
  const pijak=(x,z)=>max(.96,tanah(x,z))
  function taruhTeman(daftar){teman.forEach((t,i)=>{const d=daftar?.[i];t.g.visible=!!d;if(d)t.taruh(d[0],pijak(d[0],d[1]),d[1],d[2])})}
  async function temanKeluar(){
    teman.forEach((t,i)=>{
      const [x,z,h]=LUAR[i],a=new Vector3(tengahPintu.x,1.24,tengahPintu.z),b=new Vector3(x,pijak(x,z),z)
      t.g.visible=true;t.taruh(a.x,a.y,a.z,h);t.g.scale.setScalar(.01)
      M.gerak.jeda(.35+i*.2).then(()=>{M.bunyi?.('dekat',{nada:i*2,kuat:.6});M.gerak.lompat(t.g,b,{tinggi:.7,detik:.62,ukuran:1})})
    })
    await M.gerak.jeda(1.9)
  }

  // Surat ---------------------------------------------------------------------------------------------------
  const amplop=new Group(),SA=perakit(M,{ao:false}),lilin=[-1,1].map(s=>new Mesh(pahat(Array.from({length:11},(_,i)=>{const a=(-90+18*i)*rad,r=.13+.014*(i%2);return [s*r*cos(a),r*sin(a)]}),.05,{r:.01}),M.bahan('mainan',{warna:'#c8402e',kasar:.35})))
  SA.pasang('kertas',papan(.84,.54,.03,{r:.004}),{rx:PI/2,y:.27,warna:'#fff3da',bahan:{pancar:'#ffe0a6',terang:.35}});SA.pasang('kertas',pahat([[-.42,0],[0,-.3],[.42,0]],.014,{r:0}),{y:.535,z:.022,warna:'#ffe9c2',bahan:{pancar:'#ffe0a6',terang:.35}});SA.pasang('kain',tali([[-.42,.27,.028],[0,.262,.034],[.42,.27,.028]],{r:.011,sisi:5,ruas:8}),{warna:'#2f6f92'})
  SA.jadi(amplop,{nama:'amplop',diam:false});for(const m of lilin){m.position.set(0,.26,.05);amplop.add(m)}
  amplop.position.set(SR[0],SR[1]+.52,SR[2]+.2);amplop.rotation.x=-.5;gKota.add(amplop)
  const pendarSurat=buatPendar(M,{jari:1.5,warna:'#ffb27a',kuat:.9});pendarSurat.position.set(SR[0],SR[1]+.8,SR[2]+.3);gKota.add(pendarSurat)
  // Lembar yang terbuka: tulisan, enam segel lilin sewarna para pembawa cahaya, dan satu bintang yang bercahaya.
  const lembar=new Group(),L=perakit(M,{ao:false}),bagi=(t,n)=>t.split(' ').reduce((b,k)=>{if((b.at(-1)+' '+k).length>n)b.push(k);else b[b.length-1]=(b.at(-1)+' '+k).trim();return b},['']).join('\n')
  L.pasang('kertas',papan(1.78,1.5,.02,{r:0}),{rx:PI/2,warna:'#efdcb4',bahan:{pancar:'#ffe0a6',terang:.04}});for(const x of [-.91,.91]){L.pasang('kayuGelap',tabung(.035,.035,1.62,{sisi:10}),{x,y:-.81});for(const y of [-.84,.8])L.pasang('kuningan',bola(.05,{sisi:10}),{x,y})}
  L.pasang('kain',tali([[-.66,-.56,.025],[-.3,-.47,.025],[.1,-.6,.025],[.5,-.48,.025],[.72,-.5,.025]],{r:.007,sisi:5,ruas:30}),{warna:'#2f6f92'})
  warnaCahaya.forEach((w,i)=>L.pasang('mainan',pahat(titikBintang(.07,8),.03,{r:.008}),{x:-.68+i*.225,y:-.52+.04*sin(i*2),z:.03,warna:w}))
  L.pasang('lampu',pahat(titikBintang(.1,8),.03,{r:.006}),{x:.7,y:-.5,z:.035,bahan:{terang:3,pancar:'#ffb65c',warna:'#fff0cf',tanpaBayang:true}})
  L.jadi(lembar,{nama:'surat',diam:false})
  const baris=[[bagi(surat[0],26),.42,.125],[surat[1],.1,.19],[bagi(surat[2],32),-.21,.105]].map(([t,y,tinggi])=>{const m=M.angka.tulisan(t,{tinggi,warna:'#2b170c',maks:1.62});m.position.set(0,y,.03);lembar.add(m);return m})
  lembar.position.set(-.45,3.35,-91.4);gKota.add(lembar)
  let bukaan=0
  function aturSurat(n,detik=0){
    const a=bukaan,pasang=k=>{bukaan=k;lembar.visible=k>.02;lembar.scale.set(max(.001,k)*1.35,max(.001,.25+.75*k)*1.35,1.35);amplop.visible=k<.4;pendarSurat.material.uniforms.uKuat.value=.8-.68*k}
    lilin.forEach((m,i)=>{const s=i?1:-1;m.position.x=s*.1*n;m.rotation.z=-s*.5*n;m.position.y=.26-.05*n})
    if(!detik){M.gerak.hentikan(lembar);pasang(n);return Promise.resolve(true)}
    return M.gerak.dari(detik,k=>pasang(a+(n-a)*k),{ease:'lenting',tunda:.35,atas:lembar})
  }
  const tulis=n=>baris.forEach((m,i)=>{m.visible=i<n})
  aturSurat(0);tulis(0)

  // Perahu merah berlayar krem, rumput, kerikil dan bunga.
  const perahu=new Group(),O=perakit(M,{ao:false})
  O.pasang('cat',pahat([[-.7,.3],[-.5,-.05],[.45,-.05],[.8,.34],[.4,.26],[-.4,.24]],.5,{r:.05}),{warna:'#d9694a'});O.pasang('kayu',tabung(.03,.025,1.1,{sisi:7}),{x:.05,y:.1});O.pasang('kain',pahat([[0,0],[.55,.08],[0,.85]],.012,{r:0}),{x:.08,y:.25,warna:'#f7ead0'})
  O.jadi(perahu,{nama:'perahu',diam:false});{const [x,,z]=K(-4.6,0,6.9);perahu.position.set(x,0,z)}perahu.rotation.y=.5;gKota.add(perahu)
  M.ambien(t=>{perahu.position.y=.06+.05*sin(t*1.1);perahu.rotation.z=.05*sin(t*.9);perahu.rotation.x=.06*sin(t*1.3+1);pendarSurat.scale.setScalar(1+.08*sin(t*1.6))})
  const boleh=(x,z)=>{
    const y=tanah(x,z),[a,b]=diKota(x,z)
    if(y<.75||y===YD)return false
    if(b>-.2&&b<1.3&&a>-9&&a<-2.5)return false
    if(hypot(a-6,b)<2)return b<-.7&&a<6.2
    if(a>9.9&&a<12.7&&b>-.8&&b<2.3)return false
    if(hypot(a+7.9,b+1.1)<1.5||hypot(a-RAK[0],b-RAK[2])<1.5)return false
    return [...rumah,{...BK,l:3.4}].every(h=>hypot(a-h.x,b-h.z)>h.l*.66)
  }
  gHias.add(rumput(M,{jumlah:1500,luas:[-14,-106,14,-84],tinggi:tanah,boleh}),kerikil(M,{jumlah:200,luas:[-14,-106,14,-84],tinggi:tanah,boleh}),bunga(M,{jumlah:140,luas:[-14,-106,14,-84],tinggi:tanah,boleh}))
  // Buih ombak datang ke tepian, surut, lalu datang lagi.
  const ombak=[0,1,2].map(i=>{const m=new Mesh(new PlaneGeometry(11,.9,1,1).rotateX(-PI/2),M.pendar({warna:'#eaf3ff',kuat:.5}));m.userData.tanpaPeta=true;m.renderOrder=3;gKota.add(m);return m})
  M.ambien(t=>ombak.forEach((m,i)=>{const f=(t*.1+i/3)%1,maju=.5-.5*cos(f*2*PI);m.position.set(-1.4+2.6*(i-1),.05,-73.5-13*maju);m.material.uniforms.uKuat.value=.55+.75*abs(sin(f*2*PI));m.scale.set(.7+.6*maju,1,.8+1.3*abs(sin(f*2*PI)))}))

  // Mulut teluk ----------------------------------------------------------------------------------------------
  // Batu besar di kiri dan kanan tetap di tempatnya. Batu kecil hanyut di jalurnya, dan menepi begitu jalurnya terang.
  const batuTeluk='#625f90'
  const celahan=[0,1,2].map(i=>{
    const g=new Group(),r=perakit(M,{ao:false}),b=(x,z,s,t,k)=>r.pasang('batuKarang',tugu(s,t*.8,k+i*13),{x,z,y:-s*.6,ry:k,warna:batuTeluk})
    b(-6.9,0,2.5,1.5+.35*(i%2),3);b(7.1,-.5,2.6,1.75-.35*(i%2),7);b(-9.9,1.8,2.2,1,11);b(10.1,1.4,2.1,1.1,17);b(-4.9,2.4,.8,.8,23);b(5.2,1.9,.8,.9,29)
    for(const [x,z,y,s,t] of [[-5.4,1.4,1.1,.17,.8],[-5.9,1.9,.7,.13,.55],[5.6,1.5,1.0,.16,.75],[6.0,2.0,.6,.12,.5]])r.pasang('es',kristal(s,t,{biji:i*7+round(x)+9}),{x,y,z,rz:x>0?.4:-.4,rx:.3,warna:'#b9c4ff'})
    r.jadi(g,{nama:'celah batu'})
    const kolam=new Mesh(new PlaneGeometry(12,10).rotateX(-PI/2),M.pendar({warna:'#ffb560',kuat:0}));kolam.position.set(.4,.06,-.6);kolam.userData.tanpaPeta=true;kolam.renderOrder=3;kolam.visible=false
    g.add(kolam);gTeluk.add(g)
    return {g,kolam,nyala:0}
  })
  const hanyut=new InstancedMesh(tugu(.66,.85,5,2),M.bahan('batuKarang',{warna:batuTeluk}),12),mh=new Matrix4(),qh=new Quaternion(),ph=new Vector3(),sh=new Vector3(),YH=new Vector3(0,1,0)
  hanyut.castShadow=hanyut.receiveShadow=true;hanyut.frustumCulled=false;hanyut.name='batu hanyut';gTeluk.add(hanyut)
  function geserBatu(t){
    for(let i=0;i<12;i++){
      const g=i/4|0,k=i%4,c=celahan[g],x=[-2.5,-.7,1.1,2.9][k]+1.1*sin(t*.42+i*1.9),tepi=(k<2?-1:1)*(3.7+.55*(k%2)),n=c.nyala
      ph.set(x+(tepi-x)*n,-.42+.07*sin(t*.9+i),(c.g.visible?G[g]:-300)-2.6-.9*(k%3)+.3*sin(t*.3+i))
      hanyut.setMatrixAt(i,mh.compose(ph,qh.setFromAxisAngle(YH,t*.12*(k%2?1:-1)+i),sh.setScalar(.75+.32*(i%3))))
    }
    hanyut.instanceMatrix.needsUpdate=true
  }
  geserBatu(0);M.ambien(t=>{if(gTeluk.visible)geserBatu(t)})
  function terangCelah(i,n,langsung){
    const c=celahan[i],a=c.nyala,pasang=k=>{c.nyala=k;c.kolam.visible=k>.01;c.kolam.material.uniforms.uKuat.value=.85*k;if(M.diam||langsung)geserBatu(M.waktu)}
    if(langsung){M.gerak.hentikan(c);pasang(n);return}
    if(abs(a-n)>.01)M.gerak.dari(n?.9:.6,k=>pasang(a+(n-a)*k),{ease:'halus',atas:c})
  }
  // Enam mercusuar di kiri dan kanan jalan pulang. Di akhir cerita berkasnya berhenti berputar dan menunjuk dermaga.
  const LETAK=[[19,-12,1.15],[-18.5,-21,1.15],[16.8,-31,1.1],[-15.8,-40,1.1],[13.8,-49.5,1.05],[-13,-60.5,1.05]],TUJU=[-.4,-86.5]
  const menara=enamCahaya(M,{selesai,id:episode,penuh:true,letak:LETAK,berkas:.8}),garis=menara.map(o=>{const g=ruasCahaya(M,{warna:o.warna,tebal:.07,lebar:1.5});g.letakkan([o.x*.9,o.z-2.4],[TUJU[0]+o.x*.05,TUJU[1]]);return g})
  function tunjukJalan(n,detik=0){
    const pasang=k=>menara.forEach((o,i)=>{
      const a=atan2(-(TUJU[1]-o.z),TUJU[0]-o.x),d=hypot(TUJU[0]-o.x,TUJU[1]-o.z)
      garis[i].tumbuh(jepit(k*1.9-i*.18))
      o.diam=k>0
      if(k>0){o.awal??=o.b.rotation.y%(2*PI);let e=a-o.awal;e-=2*PI*round(e/(2*PI));o.b.rotation.y=o.awal+e*min(1,k*1.5);o.b.rotation.z=-atan2(o.titik.y-2,d)*k;o.b.scale.set(o.s*(1+(d/(17*o.s)-1)*k),o.s,o.s)}
      else{o.awal=undefined;o.b.rotation.z=0;o.b.scale.setScalar(o.s)}
    })
    if(!detik){pasang(n);return}
    M.gerak.dari(detik,k=>pasang(n*k),{ease:'sinus',atas:garis})
  }
  // Jejak Lipat sendiri: satu garis hangat yang bertambah panjang setiap kali ia berpindah.
  const jejak=[0,1,2,3,4].map(()=>ruasCahaya(M,{warna:'#ffb45e',tebal:.055,lebar:1.3,y:.09})),kelip=buatPendar(M,{jari:1,warna:'#ffcf86',kuat:1.3})
  M.adegan.add(kelip);kelip.visible=false
  let jejakIsi=[],aliran=0,jejakSegar=false
  function aturJejak(isi,langsung){
    const lama=jejakIsi.length;jejakIsi=isi
    jejak.forEach((r,i)=>{
      if(i>=isi.length-1){M.gerak.hentikan(r);r.tumbuh(0);return}
      r.letakkan(isi[i],isi[i+1])
      if(i<lama-1||langsung){M.gerak.hentikan(r);r.tumbuh(1)}
      else M.gerak.dari(1.25,k=>r.tumbuh(k),{ease:'sinus',atas:r})
    })
  }
  M.ambien((_,dt)=>{
    const m=jejakIsi.length-1
    kelip.visible=jejakSegar&&m>0
    if(!kelip.visible)return
    aliran=(aliran+dt*.16)%1
    const f=aliran*m,i=min(m-1,f|0),a=jejakIsi[i],b=jejakIsi[i+1];kelip.position.set(a[0]+(b[0]-a[0])*(f-i),.35,a[1]+(b[1]-a[1])*(f-i))
  })

  // Meja proyeksi di atas rakit -------------------------------------------------------------------------------
  const W={A:'#6fe6d4',B:'#ffc873'},gMeja=new Group(),Q=perakit(M),T=perakit(M,{ao:false})
  gMeja.position.set(0,YM,0);gMeja.rotation.x=MIRING;gRute.add(gMeja)
  for(let i=0;i<21;i++)Q.pasang('kayuTua',papan(6.6+.2*sin(i*2.1),.36,.1,{biji:200+i}),{z:-3.0+i*.372,y:YP-.1})
  Q.pasang('kayuGelap',kotak(2.1,.12,.62,{r:.03}),{x:-.84,z:3.95,y:YP});Q.pasang('kayuGelap',kotak(1.1,.12,.62,{r:.03}),{x:1.05,z:3.95,y:YP})
  for(const s of [-1,1]){Q.pasang('kayuGelap',kotak(.2,.2,7.4,{r:.03,serat:'z'}),{x:s*2.6,z:.4,y:YP-.3});for(const z of [-2.2,.4,3])Q.pasang('kayuTua',tabung(.42,.42,1.5,{sisi:14,r:.08}).rotateX(PI/2).translate(0,0,-.75),{x:s*2.7,z,y:-.02})}
  p.pagarTali(Q,[[-3.15,YP,3.6],[-3.15,YP,1.6],[-3.15,YP,-.6],[-3.15,YP,-2.8],[-1.2,YP,-2.95],[1.2,YP,-2.95],[3.15,YP,-2.8],[3.15,YP,-.6],[3.15,YP,1.6],[3.15,YP,3.6]],{tinggi:.6})
  const lampuRakit=[[-3.0,-2.6,-.5],[3.0,-2.6,PI+.5]].map(([x,z,ry])=>p.tiangLentera(Q,{x,z,y:YP,ry,nyala:true,s:.95}))
  Q.pasang('batu',tabung(.75,.6,.2,{sisi:18}),{y:YP,z:.25,warna:'#7f7aa0'});Q.pasang('kuninganTempa',tabung(.3,.24,1.05,{sisi:16}),{y:YP+.18,z:.1});for(const s of [-1,1])Q.pasang('kuningan',tali([[s*.2,YP+.3,.6],[s*1.2,YP+.42,.9],[s*1.7,YP+.62,.85]],{r:.07,sisi:9,ruas:16}))
  Q.jadi(gRute,{nama:'rakit'})
  const sudut=(l,t,r)=>{const s=[];for(const [x,y,a] of [[l-r,t-r,0],[r-l,t-r,90],[r-l,r-t,180],[l-r,r-t,270]])for(let i=0;i<=6;i++){const n=(a+i*15)*rad;s.push([x+r*cos(n),y+r*sin(n)])}return s}
  T.pasang('kayuGelap',pahat(sudut(2.42,2.06,.5),.16,{rebah:true,r:.03}),{y:-.2});T.pasang('polos',pahat(sudut(2.3,1.94,.42),.04,{rebah:true,r:0}),{y:-.045,warna:'#101d45',bahan:{kasar:.18}});T.pasang('kuningan',pahat(sudut(2.46,2.1,.52),.09,{rebah:true,r:.02,lubang:[sudut(2.28,1.92,.42).reverse()]}),{y:-.06})
  for(let i=-3;i<=3;i++)T.pasang('lampu',kotak(.01,.004,3.7,{r:0}),{x:i*.62,bahan:{pancar:'#3f7fd0',warna:'#2c4f8c',terang:.5,tanpaBayang:true}});for(let i=-2;i<=2;i++)T.pasang('lampu',kotak(4.4,.004,.01,{r:0}),{z:i*.62,bahan:{pancar:'#3f7fd0',warna:'#2c4f8c',terang:.5,tanpaBayang:true}})
  T.pasang('batuKarang',tugu(.43,.62,77),{y:-.1,z:-PUSAT,warna:'#8f89ac'})
  T.pasang('kuningan',tabung(.2,.18,.05,{sisi:18}),{z:-(PUSAT-TEGAK)});for(const s of [-1,1])T.pasang('kuninganTempa',tabung(.3,.28,.04,{sisi:20}),{x:s*.58,z:1.66})
  // Ujung jalur: dua batu kecil dan kubah kota yang menunggu.
  for(const s of [-1,1])T.pasang('batuKarang',batu(.13,{biji:s+5,rincian:2,pipih:1.2}),{x:s*.26,z:-1.66,y:-.05,warna:'#8f89ac'});T.pasang('bata',kotak(.2,.13,.16,{r:.02}),{z:-1.8});T.pasang('genteng',bola(.1,{sisi:12,pipih:1.1}),{z:-1.8,y:.06});T.pasang('lampu',bola(.05,{sisi:10}),{z:-1.71,y:.03,bahan:{terang:4,tanpaBayang:true}})
  // Bak daya di bibir depan meja: garis cadangan, takik tiap 10 unit, dan isi yang menyusut.
  const LD=3.5,DAYA=110,xDaya=n=>-1.95+LD*n/DAYA,ZD=2.36
  T.pasang('kayuGelap',kotak(4.5,.14,.42,{r:.04}),{x:0,z:ZD,y:-.17});T.pasang('polos',kotak(LD+.1,.05,.26,{r:.02}),{x:-1.95+LD/2,z:ZD,y:-.06,warna:'#0c1534',bahan:{kasar:.3}})
  T.pasang('lampu',kotak(LD*15/DAYA,.012,.24,{r:0}),{x:xDaya(7.5),z:ZD,y:-.01,bahan:{pancar:'#ff5a3c',warna:'#ff8a6a',terang:.5,tanpaBayang:true}})
  for(let i=1;i<=11;i++)T.pasang('kuningan',kotak(.014,.02,.27,{r:0}),{x:xDaya(i*10),z:ZD,y:.05})
  T.jadi(gMeja,{nama:'meja proyeksi',diam:false})
  const tulisMeja=(t,x,z,o={})=>{const m=M.angka.tulisan(t,{tinggi:.23,warna:'#fff3d6',terang:1.15,...o});m.rotation.x=-PI/2;m.position.set(x,.014,z);gMeja.add(m);return m}
  const pelat=(warna,l=.74,t=.34)=>{const g=new Group(),a=new Mesh(kotak(l,t,.05,{r:.05,ruas:2}),M.bahan('marmer',{unik:true,warna:'#fff4de',lapuk:[0,0,0,0],pancar:warna,terang:.3})),n=M.angka.tulisan('',{tinggi:t*.72,warna:'#1e2f42',maks:l*.86});n.position.set(0,t/2,.03);a.castShadow=false;a.userData.tanpaPeta=true;g.add(a,n);g.visible=false;let isi='';return {g,warnai(w){a.material.emissive.set(w)},ganti(x){if(x===isi)return;isi=x;if(x!=='')n.ganti(x);g.visible=x!==''}}}
  const isiDaya=new Mesh(kotak(1,.07,.17,{r:.02}).translate(.5,0,0),M.bahan('lampu',{unik:true,warna:'#d6ffe6',pancar:'#53e08c',terang:2})),pakaiDaya=new Mesh(isiDaya.geometry,M.bahan('lampu',{unik:true,warna:'#8a6a3c',pancar:'#ffb04e',terang:.5}))
  for(const m of [pakaiDaya,isiDaya]){m.position.set(xDaya(0),-.015,ZD);m.userData.tanpaPeta=true;gMeja.add(m)}
  pakaiDaya.scale.set(1,.7,.8)
  const batas=pelat('#ff8a6a',.4,.24),angkaDaya=pelat('#8affb4',.62,.34);batas.g.position.set(xDaya(15),.02,ZD-.2);batas.ganti('15');angkaDaya.g.position.set(1.95,.0,ZD);for(const o of [batas,angkaDaya]){o.g.rotation.x=-.88;gMeja.add(o.g)}
  let dayaMeja=0
  function aturDaya(n,{penuh=n,aman=true}={}){dayaMeja=n;isiDaya.scale.x=max(.001,LD*n/DAYA);isiDaya.visible=n>.2;pakaiDaya.scale.x=max(.001,LD*penuh/DAYA);const b=isiDaya.material;b.color.set(aman?'#d6ffe6':'#ffe0d0');b.emissive.set(aman?'#46d982':'#ff5a3c');angkaDaya.ganti(String(max(0,round(n))));M.bangun(1)}
  // Dua jalur bercahaya. Panjangnya di meja sebanding dengan kilometernya.
  const jalurMeja={}
  for(const L of ['A','B'])for(const km of L==='A'?[4]:[5,6]){
    const o=busur(L==='A'?-1:1,km),g=new Group(),q=perakit(M,{ao:false}),t=Array.from({length:25},(_,i)=>{const [u,w]=o.di(i/24);return [u,.03,-w]})
    q.pasang('lampu',tali(t,{r:.032,sisi:7,ruas:56}),{bahan:{pancar:W[L],warna:W[L],terang:.75,tanpaBayang:true}})
    for(let i=1;i<km;i++){const [u,w]=o.di(i/km);q.pasang('lampu',bola(.06,{sisi:10}),{x:u,z:-w,y:-.02,bahan:{pancar:'#ffe9bd',warna:'#ffffff',terang:1.6,tanpaBayang:true}})}
    q.jadi(g,{nama:'jalur '+L,diam:false,bayang:false});gMeja.add(g);g.visible=false
    jalurMeja[L+km]={...o,g}
  }
  const tikMeja=[0,1,2,3].map(i=>{const g=new Group(),q=perakit(M,{ao:false});q.pasang('kuningan',tabung(.23,.2,.07,{sisi:20}));q.jadi(g,{nama:'dudukan suar',diam:false});if(i===3){const w=perakit(M,{ao:false});p.mercusuar(w,{s:.17,tinggi:2.4,r:.8,nyala:true});w.jadi(g,{nama:'menara kecil',diam:false})}gMeja.add(g);return g})
  const label={A:tulisMeja('A',-2.0,-1.52,{tinggi:.46,warna:W.A}),B:tulisMeja('B',2.0,-1.52,{tinggi:.46,warna:W.B}),hA:tulisMeja('',-1.62,1.42,{tinggi:.3,warna:W.A}),hB:tulisMeja('',1.62,1.42,{tinggi:.3,warna:W.B}),ruas:[0,1,2,3,4,5].map(()=>tulisMeja('',0,0,{tinggi:.3}))}
  const papanBayang=pelat('#9adfff',.6,.36),catat={A:pelat(W.A,.78,.36),B:pelat(W.B,.78,.36)}
  gRute.add(papanBayang.g)
  for(const L of ['A','B']){const g=catat[L].g;g.position.set(L==='A'?-1.0:1.0,.0,-2.02);g.rotation.x=-.86;gMeja.add(g)}
  papanBayang.g.rotation.x=-.42
  let jalurKini={},busurKini={}
  const tMeja=[0,0,0],qMeja=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),MIRING),qPutar=new Quaternion()
  /** Titik dunia di jalur meja, km dari pangkal, dan arah hadapnya untuk benda yang haluannya ke +x. */
  const diJalur=(L,km,ke)=>{const o=busurKini[L];o.di(km/o.km,tMeja);const q=meja(tMeja[0],tMeja[1],.05);ke.position.set(q[0],q[1],q[2]);ke.quaternion.copy(qMeja).multiply(qPutar.setFromAxisAngle(YH,tMeja[2]));return ke}
  function susunMeja(){
    jalurKini=JALUR[v]
    for(const k in jalurMeja)jalurMeja[k].g.visible=false
    let n=0
    for(const L of ['A','B']){
      const {ruas,perKm}=jalurKini[L],km=ruas.reduce((a,b)=>a+b,0),o=busurKini[L]=jalurMeja[L+km],s=L==='A'?-1:1
      o.g.visible=true
      label['h'+L].ganti(perKm+' / km')
      let k=0
      ruas.forEach((r,i)=>{
        const [u,w,a]=o.di((k+r/2)/km),luar=i===2?.34:.5,m=label.ruas[n++];k+=r
        // Tulisan di sisi luar lengkung, kecuali bila sisi itu sudah di tepi meja.
        const keluar=abs(u)+luar>2.0?-1:1;if(L==='B'&&i===2)m.position.set(u-.36,.014,-(w-.24));else m.position.set(u+s*keluar*luar*abs(sin(a))+(i===2?s*.16:0),.014,-(w+(i===2?.24:-.02)+(i===0?-.12:0)));m.ganti(r+' km')
        if(i<2){const [x,y]=o.di(k/km);tikMeja[(L==='A'?0:2)+i].position.set(x,-.01,-y)}
      })
    }
  }

  // Laut di sekitar asteroid ----------------------------------------------------------------------------------
  const Z=perakit(M,{ao:false}),AS=[0,-30]
  Z.pasang('batuKarang',tugu(5.6,.62,88,4),{x:AS[0],z:AS[1],y:-3.1,warna:'#7f79a6'})
  for(const [x,z,r,t] of [[-3.6,-27.2,1.5,.7],[3.9,-28,1.7,.8],[.8,-25.6,1.2,.6],[-1.6,-33.6,2.1,1.1]])Z.pasang('batuKarang',tugu(r,t,round(x*7)+40),{x,z,y:-.5,warna:'#958fb8'})
  for(let i=0;i<9;i++){const a=i*2.4,t=.2+.09*i;Z.pasang('es',kristal(.16+.05*(i%3),.9+.35*(i%2),{biji:i+3}),{x:AS[0]+4.9*sin(a)*cos(t),z:AS[1]+4.9*cos(a)*cos(t),y:.1+2.6*sin(t),ry:a,rx:.8,warna:'#a9b6ff',bahan:{pancar:'#6f7cff',terang:.5}})}
  p.batuan(Z,{x:-3.4,z:-23.6,jumlah:5,besar:.8,sebar:2,biji:41,bahan:'batuKarang',warna:'#7f79a6'});p.batuan(Z,{x:3.9,z:-25.4,jumlah:5,besar:.9,sebar:1.8,biji:43,bahan:'batuKarang',warna:'#7f79a6'})
  // Letak Lipat di laut: [x,z,arah]. Tiap tikungan punya tiang, gelap atau sudah menyala.
  const POSE={pangkal:[.2,-7.8,0],lautA1:[-4.3,-17.5,34],lautA2:[-7.8,-31,30],lautA3:[-2.0,-43.5,16],lautB1:[4.9,-18.5,30],lautB2:[8.4,-32,38],lautB3:[2.2,-43.5,16]}
  const lampuTik={}
  for(const [L,i,x,z] of [['A',1,-7.9,-19.6],['A',2,-11.2,-33.0],['B',1,8.8,-21.2],['B',2,12.4,-34.4]]){
    Z.pasang('batuKarang',tugu(.95,.7,i*7+(L==='A'?1:3)),{x,z,y:-.6,warna:'#8a84ad'})
    const terang=L==='B'&&i===2
    if(terang)p.mercusuar(Z,{x,z,y:.55,tinggi:2.6,r:.5,nyala:true})
    else{Z.pasang('kayuTua',tabung(.09,.07,1.6,{sisi:8}),{x,z,y:.5});Z.pasang('kuningan',tabung(.2,.16,.08,{sisi:12}),{x,z,y:2.06})}
    const di=[x,terang?3.6:2.12,z]
    lampuTik[L+i]=terang?{atur(){},pasang(){},tetap:true}:buatLampu(M,{di,s:1.25,pendar:1.9,warna:'#fff4d8',pancar:'#ffc873',nyala:0,induk:gRute})
    if(terang){const h=buatPendar(M,{jari:2.2,warna:'#ffc873',kuat:.8});h.position.set(...di);gRute.add(h)}
  }
  Z.jadi(gRute,{nama:'asteroid'})
  // Pelampung kecil menandai kedua jalur dengan warna yang sama seperti di meja.
  for(const L of ['A','B']){
    const t=[[L==='A'?-1.6:1.8,-10],...[1,2,3].map(i=>POSE[`laut${L}${i}`]),[0,-52]],isi=[]
    for(let i=1;i<t.length;i++){const n=floor(hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1])/1.7);for(let k=0;k<n;k++){const f=(k+.5)/n;isi.push([t[i-1][0]+(t[i][0]-t[i-1][0])*f,t[i-1][1]+(t[i][1]-t[i-1][1])*f])}}
    const m=new InstancedMesh(bola(.13,{sisi:10}),M.bahan('lampu',{pancar:W[L],warna:'#f4fbff',terang:2.2}),isi.length),k=new InstancedMesh(new PlaneGeometry(1.7,1.7).rotateX(-PI/2),M.pendar({warna:W[L],kuat:.5}),isi.length)
    isi.forEach(([x,z],i)=>{m.setMatrixAt(i,mh.makeTranslation(x,-.04,z));k.setMatrixAt(i,mh.makeTranslation(x,.05,z))})
    for(const o of [m,k]){o.userData.tanpaPeta=true;o.computeBoundingSphere();gRute.add(o)}
    k.renderOrder=3
  }

  // Kapal yang sungguh berlayar, dan siapa yang menumpang di Lipat ------------------------------------------------
  M.benda.daftarkan('lipat',r=>{r.pasang('perak',pahat([[-1.19,.6],[-.85,.1],[.85,.1],[1.19,.6],[.6,.32],[-.6,.3]],.8,{r:.12,ruas:2}),{x:-WAJAH[0]/SKALA,z:-WAJAH[1]/SKALA});return null})
  M.benda.daftarkan('bayangan',r=>{lipatKecil(r,{s:.3,dudukan:false,bening:{pancar:'#7fd6ff',warna:'#9adfff',terang:1.1}});return null})
  const kapal=['#b9573f','#3f7f8c'].map((warna,i)=>{
    const g=new Group(),badan=new Group(),r=perakit(M,{ao:false}),puncak=kapalPengangkut(r,{y:.1,warna,nyala:true}),h=buatPendar(M,{jari:1.15,warna:'#ffcf86',kuat:.85})
    r.jadi(badan,{nama:'kapal pengangkut',diam:false});h.position.copy(puncak);badan.add(h);g.add(badan);M.adegan.add(g);g.visible=false
    M.ambien(t=>{if(g.visible){badan.position.y=.045*sin(t*.9+i*2);badan.rotation.z=.028*sin(t*.7+i);badan.rotation.x=.02*sin(t*1.1+i)}})
    const o=pelaut(M,{laju:13,pose:(x,z,a)=>{g.position.set(x,0,z);g.rotation.y=a}})
    o.g=g
    return o
  })
  const gHaluan=new Group(),gSuluh=new Group(),papanLipat=pelat('#8affb4',.95,.52)
  M.adegan.add(gHaluan,gSuluh,papanLipat.g);papanLipat.g.rotation.x=-.4
  const suluhHaluan=buatSuluh(M,{induk:gHaluan,warna:'#ffc07a',kuat:19,jarak:15,nyala:0}),suluhKota=buatSuluh(M,{induk:gSuluh,warna:'#ffbe7e',kuat:13,jarak:11})
  // Makin terang fajarnya, makin redup suluhnya, supaya wajah dan tulisan tidak silau.
  let fajarLalu=-1,haluanNyala=0
  M.ambien(()=>{if(abs(fajar.n-fajarLalu)<.012)return;fajarLalu=fajar.n;suluhKota.pasang(1-.82*fajar.n);if(haluanNyala)suluhHaluan.pasang(1-.8*fajar.n)})
  const tumpang={kila:null,tera:null},taruhDi=(o,q)=>o.taruh(q[0],q[1],(q[2]||0)*rad),keDi=(o,q)=>o.ke(q[0],q[1],(q[2]||0)*rad),lama=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])/12.5+.7
  let laut=null,sayap=null,ikutHaluan=false,panggung='',jalurPulang='B',langkahKini=0
  const mulut=()=>POSE['laut'+jalurPulang+'3'],poseCelah=w=>w==='sandar'?SANDAR:[-2.3,G[+w[5]-1],0]
  const poseKapal=(w,i=0)=>w==='dermaga'?TAMBAT[i]:[[1.5,4.1][i],(w==='luar'?ZL:(G[+w[5]-1]+G[+w[5]])/2)+i*.7,84]
  /** Tempat kapal pengangkut di belakang Lipat pada tahap ke-n. */
  function ikutan(n,L){
    if(!n)return [-6.2,-9,0]
    const a=n===1?POSE.pangkal:POSE['laut'+L+(n-1)],b=POSE['laut'+L+n],f=.6
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,atan2(a[1]-b[1],b[0]-a[0])/rad]
  }
  function susunTeluk(){
    celah=soal('pulang').param({v}).celah;G=celah===3?[-56,-65.5,-75]:[-58,-71,-300];ZL=celah===3?-48.5:-50.5
    celahan.forEach((c,i)=>{c.g.visible=i<celah;c.g.position.z=G[i];c.g.scale.x=i%2?-1:1})
    geserBatu(M.waktu||0)
  }
  function patokke(z){if(patok[1]===z)return;patok[1]=z;M.air.u.uBatas.value.set(patok[0]-24,z-24,48,0);M.air.petakan();M.bangun(1)}
  /** rute: meja dan asteroid · teluk: celah batu · kota: dermaga · kabin: ruang mesin. */
  function tampilkan(t){
    panggung=t
    gRute.visible=t==='rute';gTeluk.visible=t!=='kabin'&&t!=='rute';gKota.visible=t!=='kabin';for(const o of kotaKeras)o.layers.set(t==='rute'?1:0);for(const o of pendarJalan)o.visible=t!=='rute';gHias.visible=t==='teluk'||t==='kota';gKabin.visible=t==='kabin'
    gSuluh.position.set(...({rute:[-.3,3.7,1.4],teluk:[-.3,2.5,-89.1],kota:[-.3,2.5,-89.1],kabin:[KB[0]+.7,KB[1]+3.1,KB[2]+.5]}[t]))
    patokke({rute:-14,teluk:-64,kota:-82,kabin:-30}[t])
    M.bangun(1)
  }
  const tirai={}
  function gelapkan(n,detik=.35){
    const u=M.pasca.u.uTutup,a=u.value
    if(!detik||M.diam){M.gerak.hentikan(tirai);u.value=n;M.bangun(1);return Promise.resolve(true)}
    return M.gerak.dari(detik,k=>{u.value=a+(n-a)*k},{ease:'halus',atas:tirai})
  }

  // Ruang mesin Lipat -----------------------------------------------------------------------------------------------
  // Dibangun terpisah dari laut cerita. Jendela bundarnya sungguh berlubang dan menghadap mercusuar terdekat ke rumah.
  const KB=[-6.9,1,-11.8],kb=(x,y,z,h)=>[KB[0]+x,KB[1]+y,KB[2]+z,...(h===undefined?[]:[h])],N=perakit(M,{ao:false})
  N.di({x:KB[0],y:KB[1],z:KB[2]},r=>{
    for(let i=0;i<11;i++)r.pasang('kayuGelap',papan(14,.44,.1,{biji:300+i}),{z:-2.1+i*.45,y:-.1})
    const bulat=Array.from({length:28},(_,i)=>[-1+.8*cos(2*PI*i/28),2.5+.8*sin(2*PI*i/28)])
    r.pasang('tembaga',pahat([[-7,0],[7,0],[7,5.6],[-7,5.6]],.14,{lubang:[bulat],r:0}),{z:-2.35,warna:'#a97556',bahan:{kasar:1.4}})
    for(const x of [-6.2,-4.2,-2.3,2.0,4.2,6.2])r.pasang('kuninganTempa',kotak(.2,5.6,.2,{r:.03}),{x,z:-2.2});for(const y of [.55,3.75])r.pasang('kuninganTempa',kotak(14,.14,.1,{r:.02}),{y,z:-2.24})
    for(let i=0;i<27;i++)for(const y of [.62,3.82])r.pasang('kuningan',bola(.045,{sisi:7}),{x:-6.76+i*.52,y,z:-2.18})
    r.pasang('kuningan',cincin(.86,.1,{sisi:44,ruas:9}).rotateX(PI/2),{x:-1,y:2.5,z:-2.24});for(let i=0;i<8;i++)r.pasang('kuninganTempa',bola(.055,{sisi:8}),{x:-1+.87*cos(i*PI/4),y:2.45+.87*sin(i*PI/4),z:-2.13})
    // Peta Tera di dinding: enam titik yang diam, dan titik ketujuh yang ikut Lipat.
    r.pasang('kayuGelap',kotak(1.9,1.34,.07,{r:.02}),{x:.9,y:1.75,z:-2.22});r.pasang('kertas',kotak(1.74,1.18,.03,{r:0}),{x:.9,y:1.83,z:-2.17,warna:'#f3e2bd',bahan:{pancar:'#ffd9a0',terang:.22}})
    r.pasang('kain',tali([[.1,2.02,-2.14],[.4,2.2,-2.14],[.7,2.12,-2.14],[1.0,2.32,-2.14],[1.3,2.3,-2.14],[1.68,2.52,-2.14]],{r:.012,sisi:5,ruas:34}),{warna:'#6f93a6'})
    warnaCahaya.forEach((w,i)=>r.pasang('mainan',bola(.05,{sisi:10}),{x:.2+i*.27,y:2.62+.16*sin(i*.62),z:-2.13,warna:w}))
    r.pasang('bata',kotak(.12,.09,.03),{x:1.62,y:2.66,z:-2.14});r.pasang('genteng',bola(.06,{sisi:8}),{x:1.62,y:2.72,z:-2.14})
    r.di({x:2.9,z:-1.25},q=>{
      q.pasang('tembaga',tabung(.74,.74,1.75,{sisi:30,r:.14}),{y:.22});for(const y of [.44,1.05,1.72])q.pasang('kuningan',cincin(.75,.045,{sisi:34,ruas:7}),{y});q.pasang('besi',tabung(.17,.17,3.4,{sisi:14}),{y:1.9})
      q.pasang('kuningan',cincin(.27,.055,{sisi:26,ruas:8}).rotateX(PI/2),{x:-.3,y:1.32,z:.68,ry:-.4});q.pasang('lampu',bola(.25,{sisi:14}).scale(1,1,.3),{x:-.3,y:1.07,z:.66,ry:-.4,bahan:{pancar:'#ff8a3c',warna:'#ffd9a0',terang:3.4,tanpaBayang:true}})
      for(const a of [.6,2.5,4.2])q.pasang('besi',tabung(.07,.07,.3,{sisi:8}),{x:.55*cos(a),z:.55*sin(a)})
    })
    r.pasang('tembaga',tali([[2.3,1.9,-1.7],[2.25,3.2,-1.98],[.2,3.38,-2.05],[-2.6,3.34,-2.05],[-3.2,2.7,-2.02],[-3.2,0,-2.02]],{r:.085,sisi:10,ruas:64}));r.pasang('kuningan',tali([[-6.8,3.1,-2.05],[-4.6,3.1,-2.05],[-4.2,1.2,-2.05],[-4.2,0,-2.05]],{r:.07,sisi:9,ruas:40}))
    for(const s of [-1,1])r.pasang('kayu',tabung(.055,.055,5.4,{sisi:9}),{x:-2.75+s*.32,z:-1.55,rx:-.1});for(let i=0;i<11;i++)r.pasang('kayuMuda',kotak(.66,.06,.12,{r:.02}),{x:-2.75,y:.35+i*.44,z:-1.55-.044*i-.03})
    p.tong(r,{x:4.7,z:-1.2});p.krat(r,{x:-4.9,z:-1.2,ry:.3});p.tong(r,{x:-5.9,z:-1.0,s:.9});p.krat(r,{x:5.9,z:-1.3,ry:-.2,l:1,t:.8,d:.8})
    p.lentera(r,{x:.0,y:3.0,z:-1.1,s:.95,nyala:true});r.pasang('besi',tabung(.02,.02,2.2,{sisi:6}),{x:0,y:3.45,z:-1.1})
  })
  N.jadi(gKabin,{nama:'ruang mesin'})
  const giri=[[2.35,3.0,.46,14,1],[2.95,3.52,.32,10,-1.4]].map(([x,y,j,n,s])=>{const m=new Mesh(gerigi(n,j,.1),M.bahan('kuningan'));m.position.set(...kb(x,y,-2.02));m.castShadow=true;gKabin.add(m);M.ambien(t=>{m.rotation.z=t*.35*s});return m})
  const sinarPalka=new Mesh(new CylinderGeometry(.5,1.2,5,22,1,true),M.pendar({warna:'#bcd0ff',kuat:.45,pola:'kerucut'}));sinarPalka.position.set(...kb(-2.75,2.5,-1.3));sinarPalka.userData.tanpaPeta=true;sinarPalka.renderOrder=7
  const titikTujuh=new Mesh(bola(.06,{sisi:12}),M.bahan('lampu',{pancar:'#ffab45',warna:'#fff3d6',terang:4})),pendarTujuh=buatPendar(M,{jari:.42,warna:'#ffb65c',kuat:.9})
  titikTujuh.userData.tanpaPeta=true;gKabin.add(sinarPalka,titikTujuh,pendarTujuh);let denyutTujuh=0
  M.ambien(t=>{if(!gKabin.visible)return;const q=kb(.55+.1*t%1*.9,2.16+.05*sin(t*.8),-2.1);titikTujuh.position.set(...q);pendarTujuh.position.set(q[0],q[1]+.06,q[2]+.05);pendarTujuh.material.uniforms.uKuat.value=.9+denyutTujuh*(1.2+.8*sin(t*3.2))})
  pendarTujuh.position.set(...kb(.7,2.22,-2.05));titikTujuh.position.set(...kb(.7,2.16,-2.1))

  // Babak rute: meja dulu, lalu laut ---------------------------------------------------------------------------------
  /** Lipat mengejar benda yang dipegang anak. `pose` memberi [x,z,arah] dari nama wadahnya. */
  const kendali=(P,pose)=>{const g=P.benda('lipat'),q=pose(P.s.b.lipat[0]),m=mukaDi(q);laut.ke(g.position.x-m[0]+q[0],g.position.z-m[2]+q[1],q[2]*rad)}
  const kRute={putar:0,longgar:1.05},kPulang={putar:0,longgar:1.06}
  function bingkaiRute(n,L,langsung){
    if(!n)Object.assign(kRute,{tegak:{angkat:27},rebah:{angkat:24},wadah:['rak','meja','jalurA','jalurB'],titik:[[0,0,pendek()?7.2:5.4],[-2.5,.2,2.3],[2.5,.2,2.3],[-2.4,2.3,-1.8],[2.4,2.3,-1.8],[-2.0,0,-7.8],[2.6,2.4,-7.8],[0,3.4,-30]]})
    else{
      const t=[],f=ikutan(n,L)
      for(const i of new Set([n,min(3,n+1)])){const q=POSE['laut'+L+i];t.push([q[0]-2.5,0,q[1]+1.4],[q[0]+2.6,0,q[1]+1.4],[q[0],3.4,q[1]])}
      t.push([f[0],.2,f[1]])
      Object.assign(kRute,{tegak:{angkat:n<3?31:36},rebah:{angkat:n<3?25:30},wadah:n<3?['laut'+L+n,'laut'+L+(n+1)]:['laut'+L+n],titik:t})
    }
    M.kam.bingkai(kRute.titik,kRute,langsung)
  }
  const konfigRute=({varian,keadaan})=>{
    v=varian;susunMeja()
    const J=JALUR[v],YR=YP+.13,w={rak:{slot:[0,1,2].map(i=>[pendek()||innerHeight<450?-2.1+i*1.03:-1.5+i*.66,YR,3.95]),jarak:[.66,.66],skala:1.1},meja:{slot:[[1.05,YR,3.95]],jarak:[.9,.9],skala:1.3},pangkal:{slot:[mukaDi(POSE.pangkal)],jarak:[2.4,2.4],skala:SKALA}}
    for(const L of ['A','B']){
      const s=L==='A'?-1:1
      let km=0
      w['jalur'+L]={slot:[[...meja(s*.58,-1.66,.05),0,28]],jarak:[.8,.8]}
      J[L].ruas.forEach((r,i)=>{
        km+=r
        w['laut'+L+(i+1)]={slot:[mukaDi(POSE['laut'+L+(i+1)])],jarak:[2.4,2.4],skala:SKALA}
        if(i<2){const [u,y]=busurKini[L].di(km/busurKini[L].km);w['soket'+L+(i+1)]={slot:[[...meja(J[L].terang[i]?u+s*.38:u,y,.06),0,28]],jarak:[.76,.76],skala:.76}}
      })
    }
    return {kamera:kRute,wadah:w,pasang(P){
      const bay=P.benda('bayangan'),penuh=DAYA0[v]
      let lalu=-1
      M.gerak.hentikan(layarGerak);samarkan(M,P.benda('lipat'))
      for(const t of P.grup.children)if(t.geometry===M.cincinTanah&&abs(t.position.z)<2.2)t.rotation.x=MIRING
      taruhDi(laut,POSE[keadaan.b.lipat[0]])
      P.tiap(()=>kendali(P,n=>POSE[n]))
      return {tampil(r,{awal,baca:b}){
        const n=b.tahap,L=b.jalurLipat,B=b.jalurBayangan,mulai=penuh-b.terpasang*b.hargaSuar,dari=lalu
        lalu=n
        for(const x of ['A','B']){const c=b.catatan[x];catat[x].ganti(c?String(c.sisa):'');if(c)catat[x].warnai(c.aman?'#5fe39a':'#ff7a5c')}
        if(n!==dari||awal){
          const f=ikutan(n,L)
          for(const x of ['A','B'])for(const i of [1,2])lampuTik[x+i].atur(n&&x===L&&b.menyala[L][i-1]==='suar'?1:0,{detik:awal?0:.8,tunda:awal?0:.25*i})
          aturJejak(n?[POSE.pangkal,...[1,2,3].slice(0,n).map(i=>POSE['laut'+L+i])]:[],awal)
          if(awal)taruhDi(kapal[0],f);else keDi(kapal[0],f)
          papanLipat.ganti(n?String(b.dayaKini):'')
          patokke(n?n<2?-24:-38:-14)
          bingkaiRute(n,L,awal)
        }
        if(!B||n){papanBayang.ganti('');aturDaya(n?b.dayaKini:mulai,{penuh,aman:(n?b.dayaKini:mulai)>=b.cadangan});return n&&!awal?lama(POSE[n>1?'laut'+L+(n-1):'pangkal'],POSE['laut'+L+n]):0}
        // Kapal bayangan menempuh jalurnya di meja. Bak daya turun sebanyak yang akan dipakai Lipat.
        const q=b.proyeksi,pk=JALUR[v][B].perKm,akhir=q.titik.at(-1),ujung=q.sebab==='habis'?min(busurKini[B].km,akhir.km+akhir.sisa/pk):akhir.km
        const di=km=>{diJalur(B,km,bay);const s=max(0,mulai-km*pk);aturDaya(s,{penuh,aman:s>=b.cadangan});papanBayang.g.position.copy(bay.position).add(sementara.set(0,.56,.06));papanBayang.ganti(String(round(s)))}
        if(awal){di(ujung);return 0}
        const t=.34*ujung+.2
        M.gerak.dari(t,k=>di(ujung*k),{ease:'sinus',atas:bay}).then(ya=>{if(!ya)return;if(q.sebab)M.gerak.goyang(bay,{kuat:.16,detik:.5});else{M.percik(bay.position.clone(),{jumlah:12});M.bunyi?.('dekat',{nada:4})}})
        return t+.15
      }}
    }}
  }

  // Babak pulang: Kila menjadi cahaya yang ikut berjalan ----------------------------------------------------------------
  function bingkaiPulang(P,b,langsung){
    const di=P.s.b.lipat[0],q=poseCelah(di)
    if(!b.terpasang)Object.assign(kPulang,{tegak:{angkat:15},rebah:{angkat:12},wadah:['mesin','geladak','dudukan'],titik:[diLipat([-2.3,0,.9],q),diLipat([2.7,0,.9],q),diLipat([-2.2,3.1,0],q),diLipat([2.6,3.1,0],q)]})
    else if(b.semuaPulang)Object.assign(kPulang,{tegak:{angkat:14},rebah:{angkat:11},wadah:['dudukan'],titik:[[-2.6,.5,-89.6],[1.6,.5,-89.6],[-2.2,3.3,-91.5],[1.3,3.3,-91.5]]})
    else{
      const a=soal('pulang').langkah(P.s),ws=[...new Set([P.s.b[a.benda]?.[0],a.ke,di].filter(Boolean))],z=ws.map(w=>/^(celah|sandar)/.test(w)?poseCelah(w)[1]:poseKapal(w)[1]),dekat=max(...z)+1.8,jauh=min(...z)-1.2,kanan=b.tahapKapal.length>1?5.3:jauh<-84?4.2:3.1
      Object.assign(kPulang,{tegak:{angkat:27},rebah:{angkat:20},wadah:ws,titik:[[-4.8,0,dekat],[kanan,0,dekat],[-4.6,2.6,jauh],[kanan,2.6,jauh]]})
      patokke(jauh<-80?-78:-64)
    }
    M.kam.bingkai(kPulang.titik,kPulang,langsung)
  }
  const konfigPulang=({varian,keadaan})=>{
    v=varian;susunTeluk()
    const {celah:nc,kapal:nk}=soal('pulang').param({v})
    taruhDi(laut,poseCelah(keadaan.b.lipat[0]));lipat.akar.updateWorldMatrix(true,true)
    const di=(l,h)=>{const q=lipat.badan.localToWorld(new Vector3(...l));return {slot:[[q.x,q.y,q.z,h]],jarak:[.66,.66],skala:1.45}},kap=x=>({slot:Array.from({length:nk},(_,i)=>{const q=poseKapal(x,i);return [q[0],.04,q[1],q[2]]}),jarak:[1.4,1.4],skala:2.5}),lip=x=>({slot:[mukaDi(poseCelah(x))],jarak:[2.4,2.4],skala:SKALA})
    const w={mesin:di(MESIN,20),geladak:di(GELADAK,20),dudukan:di(HALUAN,35),sandar:lip('sandar'),luar:kap('luar'),dermaga:kap('dermaga')}
    for(let i=1;i<=nc;i++){w['celah'+i]=lip('celah'+i);if(i<nc)w['kolam'+i]=kap('kolam'+i)}
    return {kamera:kPulang,wadah:w,alat:{segel:{di:[SR[0],1.42,-91.35],sembunyi:true,skala:1.6}},pasang(P){
      const dariKabin=panggung==='kabin',k=tokoh.kila
      let lipatDi=keadaan.b.lipat[0]
      M.gerak.hentikan(layarGerak);tampilkan('teluk');sayap.buka(1);aturJejak([],true);papanLipat.ganti('')
      taruhTeman(DERET);aturSurat(0);tulis(0);aturPintu(0)
      for(const id of ['kila','lipat',...kapal.slice(0,nk).map((_,i)=>'kapal'+(i+1))])samarkan(M,P.benda(id))
      kapal.forEach((o,i)=>{o.g.visible=i<nk;if(i<nk){const [x,s]=keadaan.b['kapal'+(i+1)];taruhDi(o,poseKapal(x,s))}})
      for(const x of ['mesin','geladak','dudukan'])P.ikut(x,lipat.badan)
      menempel(P,['kila'])
      tumpang.kila=null;tumpang.tera=NAIK.tera
      if(dariKabin){gelapkan(1,0);gelapkan(0,.8)}
      P.tiap(()=>{
        k.akar.position.copy(P.benda('kila').position);k.aturHadap(laut.h+(P.s.b.kila[0]==='dudukan'?.62:.3))
        kendali(P,poseCelah)
        for(let i=0;i<nk;i++){
          const id='kapal'+(i+1),q=P.benda(id).position,o=kapal[i],s=P.s.b[id][0],h=(s==='dermaga'?140:84)*rad
          // Celah dilewati lewat tengahnya. Selama belum boleh lewat, kapal berhenti di depannya walau terus ditarik.
          const g=G.slice(0,nc).find(g=>o.z>g-1.2&&q.z<g-2)
          if(g===undefined)o.ke(q.x,q.z,h);else o.ke(1.5,poseKapal(s)[1]>g?g+2.6:g-2.8,h)
        }
      })
      return {tampil(r,{awal,baca:b,kejadian}){
        const maju=b.tahapKapal.reduce((a,x)=>a+x,0)/(b.tahapKapal.length*b.celah),baru=P.s.b.lipat[0],pindah=kejadian.filter(e=>e.jenis==='pindah')
        haluanNyala=b.terpasang?1:0;suluhHaluan.atur(haluanNyala*(1-.8*fajar.n),{detik:awal?0:.7});k.aturCahaya(b.terpasang?1.55:1)
        for(let i=0;i<3;i++)terangCelah(i,b.terang===i+1?1:0,awal)
        const n=.05+.3*maju+(b.semuaPulang?.06:0)
        if(awal)fajar.pasang(n);else fajar.atur(n,{detik:2.6})
        if(b.surat&&!awal){M.bunyi?.('surat');tulis(1);aturSurat(1,.9);teman.forEach((t,i)=>t.lonjak(.2+i*.08));return 1.5}
        bingkaiPulang(P,b,awal)
        let t=0
        if(pindah.some(e=>e.benda==='kila')&&b.terpasang){M.bunyi?.('letak');M.percik(new Vector3().copy(k.akar.position).add(sementara.set(0,.5,0)),{jumlah:16,naik:1.4});t=.5}
        if(baru!==lipatDi){t=lama(poseCelah(lipatDi),poseCelah(baru));lipatDi=baru}
        if(pindah.some(e=>e.benda.startsWith('kapal'))){t=max(t,1.9);if(b.tahapKapal.some(x=>x===b.celah))teman.forEach((t,i)=>t.lonjak(1.6+i*.07))}
        return awal?0:t
      }}
    }}
  }

  // Letak tiap langkah ---------------------------------------------------------------------------------------------------
  const DEKAT=[.35,1.12,-91.05],TERA=[-1.6,1.12,-91.1],pintuKila=depanPintu(-.95,1.5),pintuTera=depanPintu(.95,1.6),diTanah=([x,z],h)=>[x,pijak(x,z)+.03,z,h]
  const KELUAR=[[-1.55,.75,20],[-2.5,1.25,35],[1.55,.75,-30],[2.45,1.15,-45],[-2.45,2.4,55],[1.95,2.6,-60]].map(([a,d,h])=>[...depanPintu(a,d),h-16])
  const titik={
    tikungan:{di:diLipat(GELADAK,POSE.pangkal),hadap:20,nama:'geladak Lipat',lantai:'kayu',lipatJauh:true,kamera:{putar:0,angkat:16}},
    mesin:{di:diLipat(PALKA,mulut()),nama:'ruang mesin',lantai:'logam',lipatJauh:true,kamera:{putar:0,angkat:10,jelajah:{tegak:{putar:12,angkat:20},rebah:{putar:12,angkat:16}}}},
    haluan:{di:diLipat(GELADAK,[-2.3,-58,0]),nama:'haluan',lantai:'kayu',kamera:{putar:0,angkat:15}},
    dermaga:{di:DEKAT,hadap:-8,tera:[...TERA,12],nama:'dermaga',lantai:'kayu',lipatJauh:true,kamera:{putar:-8,angkat:16},
      get tanda(){masukBengkel();return {titik:[[-2.8,0,-83],[2.8,0,-83],[-1,4.2,-83]],putar:188,angkat:8,rebah:{putar:186,angkat:7}}}},
    bengkel:{di:diTanah(pintuKila).slice(0,3),hadap:70,nama:'pintu bengkel',lantai:'batu',lipatJauh:true,kamera:{putar:-16,angkat:14}}
  }
  const peran={}
  function aturPeran(){
    const m=mulut(),dek=(q,h)=>({kila:diLipat(NAIK.kila,q,h+18),tera:diLipat(NAIK.tera,q,h-4),lipat:[q[0],0,q[1],q[2]]}),kapalLipat=[SANDAR[0],0,SANDAR[1],0],c=poseCelah('celah1')
    titik.mesin.di.splice(0,3,...diLipat(PALKA,m))
    peran['E42/buka']=peran['E42/rute']=dek(POSE.pangkal,8);peran['E42/rute:tutup']=peran['E42/2']=dek(m,6)
    peran['E42/mengerti']={kila:kb(-.6,0,.35,22),tera:kb(.66,0,.2,-16),lipat:[c[0],0,c[1],0]}
    peran['E42/pulang']={...dek(c,8),kila:diLipat(MESIN,c,20)}
    peran['E42/pulang:tutup']={kila:diLipat(HALUAN,SANDAR,35),tera:diLipat(NAIK.tera,SANDAR,5),lipat:kapalLipat}
    peran['E42/surat']=peran['E42/ditunggu']=peran['E42/7']={kila:[...DEKAT,-14],tera:[...TERA,14],lipat:kapalLipat}
    peran['E42/8']={kila:[...DEKAT,-14],lipat:kapalLipat}
    peran['E42/ketukan']={kila:diTanah(pintuKila,66),tera:diTanah(pintuTera,-92),lipat:kapalLipat}
    peran['E42/lengkap']={kila:diTanah(pintuKila,4),tera:diTanah(pintuTera,-36),lipat:kapalLipat}
    peran['E42/tamat']={kila:[...DEKAT,0],tera:[-.75,1.12,-91.1,6],lipat:kapalLipat}
  }
  function masukBengkel(){
    if(M.diam)return taruhTeman(null)
    teman.forEach((t,i)=>{if(t.g.visible)M.gerak.lompat(t.g,t.g.position.clone().add(new Vector3(-.8,0,-2.2)),{tinggi:.5,detik:.5,tunda:i*.05}).then(()=>{t.g.visible=false})})
  }
  const FAJAR=[0,0,.02,.04,.05,.44,.5,.58,.64,.68,.84,.92]
  /** Seluruh dunia langsung pada keadaan awal langkah ke-n, juga sesudah permainan dilanjutkan. */
  function letakkan(n){
    langkahKini=n
    susunMeja();susunTeluk();aturPeran()
    tampilkan(n<2?'rute':n===2?'teluk':n===3?'kabin':n===4?'teluk':'kota')
    taruhDi(laut,n<2?POSE.pangkal:n===2?mulut():n<5?poseCelah('celah1'):SANDAR)
    kapal[0].g.visible=true;kapal[1].g.visible=v===2&&n>3
    taruhDi(kapal[0],n<2?ikutan(0):n<4?ikutan(3,jalurPulang):n===4?poseKapal('luar'):TAMBAT[0]);if(v===2)taruhDi(kapal[1],n===4?poseKapal('luar',1):TAMBAT[1])
    sayap.buka(n<5?1:0)
    tumpang.kila=n<3?NAIK.kila:null;tumpang.tera=n<3||n===4?NAIK.tera:null
    papanBayang.ganti('');papanLipat.ganti('');for(const x of ['A','B'])catat[x].ganti('')
    if(n<2)aturDaya(DAYA0[v])
    for(const x of ['A1','A2','B1','B2'])lampuTik[x].pasang(0)
    for(let i=0;i<3;i++)terangCelah(i,0,true)
    haluanNyala=0;suluhHaluan.pasang(0);tokoh.kila.aturCahaya(n>4?1.2:1)
    taruhTeman(n<4||n>6&&n<10?null:n===10?KELUAR:DERET)
    aturSurat(n===5?1:0);tulis(n===5?0:3);aturPintu(n>=10?1:0)
    jejakSegar=n===11;aturJejak(n===11?JEJAK():[],true);tunjukJalan(n===11?1:0)
    if(n>7&&n<11)gSuluh.position.set(...depanPintu(0,2.2).flatMap((x,i)=>i?[3.1,x]:[x]))
    fajar.pasang(FAJAR[n]??1)
  }
  const JEJAK=()=>[mulut(),...G.slice(0,celah).map(z=>[-.4,z]),[-1.2,-87.4]]

  // Sorotan kamera dan adegan -----------------------------------------------------------------------------------------------
  const layarGerak={},sekitar=(n,l=.85,t=1.8)=>()=>{const q=tokoh[n].akar.position;return [[q.x-l,q.y-.05,q.z],[q.x+l,q.y+t,q.z]]},setempat=(...d)=>()=>d.map(q=>diLipat(q,[laut.x,laut.z,laut.h/rad]))
  /** Potong ke sudut baru, lalu biarkan kamera bergeser sangat pelan. geser: [putar, angkat, longgar]. */
  function bidik(titik,o={},geser=null,waktu=9){
    M.gerak.hentikan(layarGerak)
    const dasar={longgar:1.1,dekat:3.6,putar:0,angkat:12,...o},pada=(x,k)=>({...x,...(x.putar===undefined?{}:{putar:x.putar+geser[0]*k}),...(x.angkat===undefined?{}:{angkat:x.angkat+(geser[1]||0)*k}),...(x.longgar===undefined?{}:{longgar:x.longgar+(geser[2]||0)*k})})
    M.kam.setel(true);M.kam.bingkai(titik,dasar,true)
    if(!geser||M.diam)return
    let milik=M.kam.ulang
    M.gerak.dari(waktu,k=>{if(M.kam.ulang!==milik)return;M.kam.bingkai(titik,{...pada(dasar,k),tegak:pada(dasar.tegak||{},k),rebah:pada(dasar.rebah||{},k)},true);milik=M.kam.ulang},{ease:'sinus',atas:layarGerak})
  }
  const bidikKabin=()=>bidik([kb(-1.45,-.05,0),kb(1.45,-.05,0),kb(-1.3,3.0,-1.4),kb(1.3,3.0,-1.4)],{angkat:7},[-5,1])
  const suratBuka=[[-2.1,1.0,-91.2],[1.35,1.0,-91.2],[-.4,4.5,-91.4]],pintuLebar=(a,t=3.4)=>{const [x,z]=depanPintu(-a,1.4),[u,w]=depanPintu(a,1.4),[s,d]=depanPintu(0,0);return [[x,.95,z],[u,.95,w],[s,t,d]]}
  const adegan={
    'E42/buka:0'(){bidik([[-5.2,0,-8],[5.2,0,-8],[-6,0,-20],[6,0,-20],[0,6,-30]],{tegak:{angkat:22},rebah:{angkat:14}},[7,-2])},
    'E42/buka:1'(){bidik(setempat([-.5,0,.3],[2.7,2.3,.3]),{putar:60,angkat:9},[-6,0])},
    'E42/buka:2'(){bidik([[2.3,0,-7.5],[1.1,2.4,-7.6],[-7.4,0,-9],[-6,3.2,-9]],{putar:50,angkat:11},[-5,1])},
    'E42/rute:buka:2':()=>M.gerak.dari(1.3,(_,k)=>batas.g.scale.setScalar(1+.8*abs(sin(k*2*PI))),{ease:'rata',atas:batas.g}),
    'E42/rute:tutup:0'(){bidik([...setempat([-2.4,0,1],[2.8,0,1],[0,3.2,0])(),[0,4,-58]],{putar:0,angkat:13},[6,-2])},
    'E42/rute:tutup:1'(){bidik([[-4.6,0,-58],[4.6,0,-58],[0,4.2,-62]],{angkat:9},[-7,0])},
    'E42/rute:tutup:2'(){bidik(sekitar('kila',1,1.9),{putar:14,angkat:7},[-6,0])},
    'E42/mengerti'(){bidikKabin()},
    'E42/mengerti:1'(){denyutTujuh=1;tokoh.kila.aturHadap(140*rad);bidik([kb(-1.2,.2,.2),kb(1.7,.2,-1.6),kb(.9,3.1,-2.1)],{putar:-22,angkat:8},[6,0])},
    'E42/mengerti:2'(){denyutTujuh=0;tokoh.kila.aturHadap(12*rad);bidik(sekitar('kila',.8,1.7),{putar:10,angkat:5},[-8,0])},
    'E42/mengerti:3'(){tokoh.kila.aturCahaya(1.3);bidikKabin()},
    'E42/pulang:buka:0'(){bidik(setempat([-.4,0,.5],[2.9,0,.5],[2.1,2.3,0]),{putar:24,angkat:8},[-8,0])},
    'E42/pulang:buka:1'(){bidik([[-5,0,ZL],[4.4,0,ZL],[-4,3.4,G[0]-3],[4,3.4,G[0]-3]],{tegak:{angkat:20},rebah:{angkat:14}},[0,-3])},
    async 'E42/pulang:tutup:0'(){
      bidik([[-2.7,.7,-90.4],[1.7,.7,-90.4],[-.5,3.3,-91.4]],{putar:12,angkat:12},[-9,0])
      tumpang.kila=tumpang.tera=null
      const k=tokoh.kila,t=tokoh.tera
      M.gerak.lompat(t.akar,new Vector3(...TERA),{tinggi:.7,detik:.6});t.aturHadap(14*rad)
      await M.gerak.jeda(.3)
      M.bunyi?.('loncat');await M.gerak.lompat(k.akar,new Vector3(...DEKAT),{tinggi:.6,detik:.6});k.aturHadap(-14*rad)
      haluanNyala=0;suluhHaluan.atur(0);sayap.buka(0)
    },
    'E42/surat'(){if(!bukaan)aturSurat(1);fajar.atur(.46);bidik(suratBuka,{angkat:9},[-5,0])},
    'E42/surat:0'(){tulis(1);M.bunyi?.('surat')},
    'E42/surat:1'(){tulis(2);lembar.visible=false;teman.forEach((t,i)=>{t.lonjak(.3+i*.1);t.lampu.denyut(1)});bidik([[-4.7,.8,-92.2],[3.1,.8,-92.2],[-.6,3.6,-93]],{angkat:9},[6,-1])},
    'E42/surat:2'(){tulis(3);lembar.visible=true;bidik(suratBuka,{angkat:9},[5,0])},
    'E42/surat:3'(){bidik([[-1.75,2.3,-91.35],[.85,2.3,-91.35],[-.4,3.3,-91.35]],{angkat:5},[4,0])},
    'E42/ditunggu:0'(){aturSurat(0,.5);fajar.atur(.5);bidik([[-2.3,.1,-88.9],[1.2,.1,-88.9],[-.5,2.6,-91]],{putar:20,angkat:9},[-6,0])},
    'E42/ditunggu:1'(){bidik([[-4.8,.8,-92],[3.2,.8,-92],[-.6,3.7,-93]],{putar:-13,angkat:12},[16,0],12)},
    async 'E42/ketukan:0'(){fajar.atur(.7);bidik(pintuLebar(1.75),{putar:-16,angkat:9},[6,0]);await M.gerak.jeda(.6);await ketukan()},
    'E42/ketukan:1'(){bidik(sekitar('tera',.95,1.9),{putar:-40,angkat:7},[6,0])},
    async 'E42/ketukan:2'(){
      const k=tokoh.kila
      let kali=0,usai
      const selesaiKedip=new Promise(r=>{usai=r})
      bidik(sekitar('kila',.9,1.8),{putar:30,angkat:6},[-5,0])
      // Anak boleh menjawab sendiri dengan mengetuk Kila tiga kali. Kalau tidak, Kila yang berkedip.
      M.sentuh.daftar({id:'x:kedip',jenis:'dunia',nama:'Kila, ketuk tiga kali',titik:()=>k.kepala,jari:.8,utama:2,aktif:()=>true,ketuk(){if(++kali<4){M.bunyi?.('dekat',{nada:kali*3});k.kedipkan(1)}if(kali===3)M.gerak.jeda(.5).then(usai)}})
      M.gerak.jeda(1.8).then(async()=>{if(kali)return void M.gerak.jeda(2).then(usai);kali=9;M.bunyi?.('tigaKedip');await k.kedipkan(3);usai()})
      await selesaiKedip
      M.sentuh.hapus('x:kedip')
    },
    async 'E42/ketukan:3'(){tokoh.kila.lengan(2.2,2.2);bidik(pintuLebar(2.7,3.8),{putar:-16,angkat:12},[-7,0]);M.bunyi?.('pintu');fajar.atur(.8,{detik:3});aturPintu(1,1.1);await temanKeluar()},
    'E42/lengkap'(){fajar.atur(.84);bidik(pintuLebar(2.5,3.5),{putar:-10,angkat:12},[-9,0])},
    'E42/lengkap:1'(){bidik(setempat([-.4,0,.5],[2.9,0,.5],[2.1,2.5,0]),{putar:28,angkat:8},[-10,0])},
    'E42/lengkap:2'(){bidik(sekitar('kila',.95,1.9),{putar:-2,angkat:6},[-7,0])},
    'E42/lengkap:3'(){fajar.atur(.9,{detik:4});bidik(pintuLebar(2.2,3.6),{putar:-24,angkat:10},[12,0],11)},
    'E42/tamat'(){
      tokoh.kila.taruh(DEKAT,0);tokoh.tera.taruh([-.75,1.12,-91.1],.1)
      taruhTeman(DERET);aturPintu(1);gSuluh.position.set(-.3,2.5,-89.1);tokoh.kila.aturCahaya(1.4)
      jejakSegar=true;aturJejak(JEJAK());tunjukJalan(1,3.4);fajar.atur(1,{detik:7})
      bidik([[-9.5,0,-70],[9.5,0,-70],[0,9,-62]],{putar:187,angkat:15,jauh:60,rebah:{putar:184,angkat:12}},[-8,-1],12)
    },
    'E42/tamat:1'(){teman.forEach((t,i)=>{t.lonjak(.3+i*.12);t.lampu.denyut(1)});bidik([[-4.8,.6,-92],[3.2,.6,-92],[-.6,3.9,-93]],{putar:4,angkat:9},[-10,1],12)},
    'E42/tamat:2'(){tokoh.kila.lengan(2,2);bidik([[-1.9,.2,-89.4],[1.4,.2,-89.4],[-.2,2.9,-91]],{putar:14,angkat:9},[-9,0])},
    'E42/tamat:3'(){
      // Sudut yang sama dengan adegan pertama cerita ini, sekarang pada pagi hari dan tidak sendirian.
      const kering=(x,z)=>{for(let i=0;i<10;i++){const y=pijak(x+i*.2,z);if(y>.4)return [x+i*.2,y+.03,z]}return [x,1,z]}
      tokoh.kila.taruh(kering(-.84,-93.83),-78*rad);tokoh.tera.taruh(kering(-.8,-95.05),-92*rad)
      taruhTeman([[-.7,-96.6,-108],[.2,-95.9,-100],[.5,-94.4,-88],[-.1,-92.75,-76],[.3,-91.95,-68],[1.4,-92.3,-72]].map(([x,z,h])=>{const q=kering(x,z);return [q[0],q[2],h]}))
      bidik([[-.8,.9,-96.9],[-.4,.9,-91.6],[-.7,3.3,-94.4]],{putar:-80,angkat:10,tegak:{putar:-86,angkat:11},longgar:1.02},[4,3,.4],16)
    }
  }
  const perjalanan={async 'E42>mesin'(){
    const k=tokoh.kila,m=mulut(),b=new Vector3(...diLipat(MESIN,m))
    tumpang.kila=null
    await k.jalan([new Vector3(...diLipat([-.6,.16,.36],m))])
    M.bunyi?.('loncat');await M.gerak.lompat(k.akar,b,{tinggi:.6,detik:.55})
    await M.gerak.ke(k.akar,{di:b.clone().add(new Vector3(0,-.9,0))},.35,{ease:'masuk'})
    await gelapkan(1,.3)
    letakkan(3);taruhPeran('E42/mengerti');bidikKabin()
    await gelapkan(0,.5)
  }}
  const taruhPeran=n=>{for(const x of ['kila','tera','lipat']){const q=peran[n]?.[x];if(q)tokoh[x].taruh(q,(q[3]||0)*rad)}}

  const serbuk=serbukBintang(M,{jumlah:120,luas:[-13,.6,-100,13,8,4],warna:['#ffe0ac','#cfdcff','#ffd0b8'],besar:.8,kuat:.8})
  void serbuk
  gRute.traverse(o=>{if(o.isMesh&&!/^(rakit|asteroid)/.test(o.name))o.layers.set(1)});teman.forEach(o=>{tanpaCermin(o.g);o.g.traverse(x=>{x.castShadow=false})});gRute.traverse(o=>{if(/^(menara kecil|dudukan suar)/.test(o.name))o.castShadow=false})
  gKota.traverse(o=>{if(o.isMesh&&o.layers.mask===1)if(o.material.transparent)o.layers.set(1);else kotaKeras.push(o)})
  return {
    rona:'malam',pasca:{pajanan:1.24,vinyet:.34,mekar:.2},suasana:'teluk',lantai:'kayu',teduh:{pusat:new Vector3(-2,1,-95),jari:17},
    tanah,titik,peran,adegan,perjalanan,jalan:[['dermaga','bengkel',[[-.28,1.12,-92.3],[-.3,1.1,-93.3],[-1.11,1.05,-94.43],[-2.98,1.05,-95.6]]]],
    babak:{'E42/rute':konfigRute,'E42/pulang':konfigPulang},
    sentuhan:[...teman.map((t,i)=>({get di(){return t.g.visible?t.g.position.clone().add(new Vector3(0,.7,0)):[0,-90,0]},jari:.6,bunyi:['dekat',{nada:i*2}],saat(){t.lonjak();t.lampu.denyut(1)}})),
      {get di(){return perahu.position},jari:.8,bunyi:'cipratan',saat(){M.gerak.goyang(perahu,{kuat:.2,detik:.8,kali:2});M.air.riak(perahu.position.x,perahu.position.z,1)}}],
    siap(x){ringankan(x.tokoh);
      tokoh=x.tokoh;lipat=tokoh.lipat
      sayap=sayapLipat(M,lipat,{buka:1})
      // Layar digulung di gelagar, rumah mesin terbuka di buritan, dan cawan di haluan siap menerima Kila.
      const layar=lipat.badan.children.find(o=>o.isGroup&&abs(o.position.x+.16)<.01&&abs(o.position.y-.75)<.01),g=new Group(),r=perakit(M,{ao:false})
      if(layar)layar.visible=false
      r.pasang('kain',tabung(.11,.08,.7,{sisi:12,r:.03}).rotateZ(PI/2),{x:-.16,y:.84,warna:'#f7ead0'});for(const a of [-.34,-.66])r.pasang('kuningan',cincin(.105,.018,{sisi:14,ruas:5}).rotateZ(PI/2),{x:a,y:.84})
      r.pasang('tembaga',tabung(.45,.5,.72,{sisi:26,r:.05}),{x:PALKA[0],y:.1});for(const y of [.2,.8])r.pasang('kuningan',cincin(.47,.04,{sisi:28,ruas:7}),{x:PALKA[0],y});r.pasang('kayuGelap',tabung(.36,.36,.02,{sisi:22}),{x:PALKA[0],y:.815,warna:'#241a18'})
      r.pasang('tembaga',tabung(.42,.42,.06,{sisi:24}),{x:PALKA[0]-.62,y:.72,rz:1.15});r.pasang('lampu',bola(.1,{sisi:10}).scale(1,1,.4),{x:PALKA[0]+.1,y:.38,z:.47,bahan:{pancar:'#ff9a48',warna:'#ffd9a0',terang:3,tanpaBayang:true}})
      r.pasang('kuningan',bubut([[0,.03],[.22,.03],[.28,.15],[.315,.16],[.28,.01],[.17,-.04],[0,-.04]],{sisi:28}),{x:HALUAN[0],y:1.22})
      r.jadi(g,{nama:'perlengkapan Lipat',diam:false});lipat.badan.add(g)
      laut=pelaut(M,{laju:12.5,pose:(x,z,a)=>{lipat.akar.position.x=x;lipat.akar.position.z=z;lipat.aturHadap(a,true)}})
      M.simpanBuang(M.tiapTokoh(()=>{
        lipat.badan.updateWorldMatrix(true,false)
        const cepat=laut.cepat>1.2
        for(const n of ['kila','tera']){
          const q=tumpang[n],o=tokoh[n]
          if(!q||!o.akar.visible)continue
          o.akar.position.copy(lipat.badan.localToWorld(sementara.set(...q)))
          if(cepat)o.aturHadap(laut.h+PI/2);else if(ikutHaluan)o.aturHadap(n==='kila'?.35:.05)
        }
        ikutHaluan=cepat
        gHaluan.position.copy(lipat.badan.localToWorld(sementara.set(HALUAN[0],HALUAN[1]+.7,.1)))
        papanLipat.g.position.set(laut.x,3.15,laut.z)
      }))
      letakkan(0)
    },
    tata({varian,langkah}){v=varian%3;jalurPulang=['B','B','A'][v];letakkan(langkah)},
    tuntas(k,{langsung,keadaan}){
      if(k==='E42/rute'){
        jalurPulang=soal('rute').baca(keadaan).jalurLipat||jalurPulang
        aturPeran()
        if(!langsung){papanLipat.ganti('');tampilkan('teluk');fajar.atur(.02)}
      }
      if(k==='E42/pulang'&&!langsung){tumpang.kila=HALUAN;tumpang.tera=NAIK.tera}
      if(langsung)letakkan(langkahKini)
    }
  }
}
