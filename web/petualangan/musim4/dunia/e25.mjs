// E25 · Lift sepuluh ribu. Dermaga batu di bawah awan, menara yang menembusnya, dan cincin orbit di atasnya.
// Lantai liftnya sendiri tidak pernah bergerak. Saat lift naik, menara, teras dan cincinlah yang bergeser turun.
import {Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,pulau,kotak,tabung,bubut,bola,cincin,tali,pahat,lingkaran,lengkungan,lembut,campur,bintang} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import {gumpalAwan,serbukBintang} from '../../mesin/cuaca.mjs'
import {rad,tajam,diBusur,pelat,ubinLangit,ubinMalam,ronaAwan,pascaAwan,langitAwan,jembatanTipis,lautMusim,kejauhan,lantaiBusur,pagarBatu,pagarTipis,tamanGantung,kubahTeleskop,rodaAngka,modul,warnaNilai} from '../dunia.mjs'
import naskah from '../e25.mjs'

const {PI,sin,cos,min,max,abs,exp,sign,sqrt,asin,floor,hypot}=Math
// YD lantai dermaga, YA permukaan awan, YL lantai lift. Menara berpusat di z=TZ, Lipat bersandar di z=LZ.
const YD=4.6,YA=23.2,YL=35,TZ=-5.2,LZ=4.15,PER_METER=.012,PUNCAK=10000,KIRI=3.2,KANAN=3.75,BELAKANG=-2.2
const nilai=[1000,100,10,1],roda=['ribuan','ratusan','puluhan','satuan']
const ribu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
const soal=n=>naskah.alur.find(l=>l.id===n).soal

// Susunan modul. Yang bernilai sama bertumpuk di satu tabung, sepuluh setinggi tabungnya.
const TX={1000:-2.4,100:-1.35,10:-.3,1:.75},TB=-1.05,TR=1.05,ALAS=.36,TEBAL=.295,TENGAH=-.825
const letakModul={
  lift:(n,k)=>n===PUNCAK?[TENGAH,4.72,TB]:[TX[n],ALAS+k%10*TEBAL,TB+(k<10?0:.2+.36*floor(k/10))],
  rak:(n,k)=>n===PUNCAK?[TENGAH,.06,1.6]:[TX[n]+(floor(k/3)%2?.265:-.265),.1+(k%3+3*floor(k/12))*TEBAL,TR+.54*(floor(k/6)%2)]
}

/** Gerak yang boleh diganti tujuannya kapan saja. Mempercepat, melaju, mengerem, lalu berhenti tepat di tujuan. */
const penuntun=(cepat,rem)=>{
  const o={x:0,v:0,tuju:0,loncat(n){o.x=o.tuju=n;o.v=0},get diam(){return o.x===o.tuju&&!o.v},
    maju(dt){
      const n=max(1,Math.ceil(dt*120)),h=dt/n
      for(let i=0;i<n;i++){
        const d=o.tuju-o.x,v=sign(d)*min(cepat,sqrt(2*rem*abs(d)))
        o.v+=max(-rem*h*1.6,min(rem*h*1.6,v-o.v))
        if(abs(d)<=abs(o.v*h)*1.01||abs(d)<rem*h*h)return o.loncat(o.tuju)
        o.x+=o.v*h
      }
    },
    get lama(){const d=abs(o.tuju-o.x),k=cepat*cepat/rem;return d<k?2*sqrt(d/rem):d/cepat+cepat/rem}}
  return o
}

/** Lantai bundar yang memeluk menara dan terbuka di depan, supaya lift bisa lewat. */
const lantaiJalur=(r,t)=>{
  const a=asin(KANAN/r),z=TAU-asin(KIRI/r),b=[]
  for(let i=0;i<=64;i++){const s=a+(z-a)*i/64;b.push([r*sin(s),-TZ-r*cos(s)])}
  return pahat([...b,[-KIRI,-BELAKANG],[KANAN,-BELAKANG]],t,{lubang:[lingkaran(2,28,0,-TZ).reverse()],rebah:true,r:.03})
}

export default function bangun(M,{selesai}){
  const langit=langitAwan(M,{zenit:'#17114f',tengah:'#5b4bb8',ufuk:'#ffb974',lebarUfuk:.17,nebula:['#8b5ad6','#d97fa6'],cahayaLangit:1.12,matahari:{putar:-98,angkat:25,warna:'#ffd8a4',kuat:3.9},planet:[],kabut:{jauh:.005,rendah:0,surut:.2,mulai:18,warna:'#d9a9b4',cahaya:'#ffd9a4'}})
  const besar=langit.planet({putar:51,angkat:11.6,jari:22.5,jenis:'gas',warna:['#c07f7c','#f3d5b8','#8e62ab'],udara:'#ffd9c4',cincin:{dalam:1.36,luar:2.1,warna:'#f6e2c6',miring:.36,guling:-.3},biji:4,bulan:[{jari:2.6,orbit:2.7,fase:1.1,laju:.05,miring:.16},{jari:1.7,orbit:3.3,fase:3.6,laju:.032,warna:'#cbb7e6',miring:.1}]})
  for(const o of [{putar:42,angkat:4.6,jari:6,jenis:'es',warna:['#cfe4f4','#9cc0e0','#ffffff'],udara:'#e6f4ff',biji:5},
      {putar:71,angkat:8,jari:13,jenis:'samudra',warna:['#2f6fae','#7fb58a','#f4f8ff'],udara:'#bfe4ff',biji:7},
      {putar:21,angkat:10,jari:12,jenis:'batu',warna:['#b0705a','#e0ad8a','#7a4a52'],udara:'#ffc9a8',biji:9}])langit.planet(o)
  M.aturAir({y:0,pusat:[0,0],petak:48,dangkal:'#7fb2bf',dalam:'#2b3a72',buih:'#ffeedd',ombak:.8,kilap:.06})
  const awan=lautMusim(M,{y:YA,tinggi:3.1})

  // `atas` memuat semua yang bergeser melewati lift, dengan y=0 di lantai cincin orbit.
  const bawah=new Group(),atas=new Group(),lift=new Group(),grupTeras=new Group()
  M.adegan.add(bawah,atas,lift);atas.add(grupTeras);lift.position.y=YL

  // Dermaga --------------------------------------------------------------------------------------------
  const B=perakit(M),RD=8.5
  B.di({z:TZ},r=>{
    lantaiBusur(r,{r0:1.9,r1:RD,y:YD,dari:-104,ke:104,t:.34,sabuk:[5.6,6.5]})
    r.pasang('bata',pelat(7.5,8.2,.42,{dari:-104,ke:104}),{y:YD-.74})
    for(let i=0;i<=8;i++){
      const a=-100+25*i,[x,,z]=diBusur(7.86,a),[u,,v]=diBusur(7.68,a+12.5)
      r.di({x,z,ry:a*rad},q=>{q.pasang('bata',kotak(.95,YD+1.2,.95,{r:.05}),{y:-1.8});q.pasang('marmer',kotak(1.16,.2,1.16,{r:.04}),{y:YD-.9});q.pasang('batu',kotak(1.3,1,1.3,{r:.1}),{y:-.9})})
      if(i<8)r.di({x:u,z:v,ry:(a+12.5)*rad},q=>q.pasang('bata',pahat([[-1.25,-1.5],...Array.from({length:13},(_,k)=>[-1.25*cos(PI*k/12),1.3+1.75*sin(PI*k/12)]),[1.25,-1.5],[1.75,-1.5],[1.75,3.72],[-1.75,3.72],[-1.75,-1.5]],.5,{r:.03})))
    }
    pagarBatu(r,{r:8.2,dari:-103,ke:-27,y:YD});pagarBatu(r,{r:8.2,dari:27,ke:103,y:YD})
  })
  // Alas lift di dermaga: di sinilah lift biasanya menunggu.
  B.pasang('ubin',pelat(0,2.5,.04),{y:YD,bahan:ubinLangit});B.pasang('kuningan',pelat(2.44,2.58,.06),{y:YD})
  p.krat(B,{x:-3.5,z:1.1,y:YD,ry:.4});p.krat(B,{x:-4.3,z:.6,y:YD,ry:-.2,s:.8});p.krat(B,{x:-3.7,z:1,y:YD+.72,ry:-.35,s:.62});p.tong(B,{x:-4.9,z:-.6,y:YD});p.tong(B,{x:4.6,z:.3,y:YD});p.tong(B,{x:5.2,z:-.3,y:YD,s:.85})
  for(const [x,z,b,s] of [[-6,-2.6,3,1.5],[5.9,-2.2,5,1.7],[6.6,-4.4,8,1.2]]){B.pasang('marmer',bubut([[.42,0],[.5,.1],[.44,.5],[.56,.62],[.46,.62],[.4,.5]],{sisi:16}),{x,z,y:YD});p.pohon(B,{x,z,y:YD+.4,s,biji:b,jenis:'cemara'})}
  p.dermaga(B,{dari:[.62,3.1],ke:[.62,3.72],y:YD+.05,dasar:YD-.2,lebar:1.5,rangka:false,bahan:'kayu',papanan:.2})
  const tiangDermaga=[[-2.5,2.35,PI],[3.1,2.2,0]].map(([x,z,ry])=>p.tiangLentera(B,{x,z,y:YD,ry,tinggi:2.3,nyala:null}))
  B.jadi(bawah,{nama:'dermaga'})
  const lampuDermaga=tiangDermaga.map(t=>buatLampu(M,{di:t,s:.78,nyala:1,induk:bawah,pendar:1,tanah:[t.x,YD,t.z,1.7]}))
  tamanGantung(M,{jumlah:80,biji:3,besar:1.7,induk:bawah,titik:r=>{const a=r.antara(-100,100);if(abs(a)<24)return null;const [x,,z]=diBusur(RD+.03,a);return [x,YD-.1,z+TZ]}})
  const I1=pulau(6.5,{biji:14,tinggi:(x,z)=>1.5*exp(-(x*x+z*z)/26),landai:.7,dalam:4,sisi:48,cincinan:12}),I2=pulau(5,{biji:23,tinggi:()=>1.1,landai:.4,dalam:4,sisi:48,cincinan:12}),J=perakit(M,{ao:false})
  for(const [I,x,z,s,m] of [[I1,20,-34,1.3,1],[I2,-30,-46,1.5,0],[I1,48,-70,1.8,0],[I2,7,-62,1.2,1],[I1,-62,-20,1.6,1]])J.di({x,z,y:-.5,s},r=>{
    r.pasang('rumput',I.atas,{warna:'#7f9a6a'});r.pasang('batuKarang',I.tebing)
    if(m)p.mercusuar(r,{tinggi:4.4,r:.7,y:1.1,x:.4,nyala:true})
    p.pohon(r,{x:-2.2,z:1.4,y:.8,s:1.5,biji:2});p.pohon(r,{x:2.6,z:-.6,y:.8,s:1.7,biji:4,jenis:'cemara'})
  })
  J.jadi(bawah,{nama:'pulau jauh',bayang:false})
  // Penunjuk di kaki menara: di mana lift berhenti sekarang.
  const papanLift=M.angka.papanTulis('Lift 9.480 m',{l:2.3,t:.62,tinggi:.36,bahan:'cat',warna:'#4b4894',tinta:'#ffeec4'})
  papanLift.position.set(0,YD+2.3,-2.3);bawah.add(papanLift)

  // Menara ---------------------------------------------------------------------------------------------
  const A=perakit(M),kaki=-YL-7
  A.pasang('bata',bubut([[2.7,kaki],[2.45,kaki+5],[2.16,-24],[2.02,-8],[2,3.6]],{sisi:36}),{z:TZ,warna:'#efe7da',bahan:{timbul:.4}})
  for(let y=-34;y<3;y+=4.2)A.pasang('kuningan',bubut(tajam([[1.9,0],[2.2-y*.005,0],[2.2-y*.005,.13],[1.9,.13]]),{sisi:36}),{y,z:TZ})
  for(let y=-31.5,i=0;y<2;y+=4.2,i++)for(const a of i%2?[40,-58,-140]:[62,-36,150]){const [x,,z]=diBusur(2.13-y*.004,a);p.bukaan(A,{jenis:'jendela',l:.58,t:1.25,tebal:.16,x,z:z+TZ,y,ry:a*rad,nyala:true})}
  // Dua rel tegak dengan palang. Palang yang lewat memperlihatkan laju lift.
  for(const x of [-1.25,1.25]){A.pasang('kuninganTempa',kotak(.2,41.4,.24,{r:.03,serat:'y'}),{x,y:-38.6,z:-2.62});A.pasang('besi',kotak(.07,41.4,.1,{r:0,serat:'y'}),{x,y:-38.6,z:-2.47})}
  for(let i=0;i<34;i++){const y=-37.8+i*1.2;A.pasang('besi',kotak(2.4,.07,.07,{r:0}),{y,z:-2.62});if(i%2)for(const x of [-1.25,1.25])A.pasang('besi',kotak(.09,.09,.75,{r:0}),{x,y,z:-3.05})}

  // Cincin orbit di 10.000 meter -----------------------------------------------------------------------
  const RC=6.6,ac=asin(KANAN/RC)/rad,AJ=[11.4,-1.2],MARMER='#d8cddc'
  A.pasang('marmer',lantaiJalur(RC,.34),{y:-.34,warna:MARMER})
  A.di({z:TZ},r=>{
    r.pasang('ubin',pelat(3.7,5.7,.02,{dari:46,ke:314}),{y:-.006,bahan:ubinLangit})
    for(const j of [3.68,5.72,2.35])r.pasang('kuningan',pelat(j-.03,j+.03,.02,{dari:j<3?0:46,ke:j<3?360:314}),{y:-.003})
    r.pasang('kuninganTempa',pelat(RC-.04,RC+.12,.26,{dari:ac,ke:360-asin(KIRI/RC)/rad}),{y:-.3})
    pagarTipis(r,{r:RC-.14,dari:46,ke:62,t:.86});pagarTipis(r,{r:RC-.14,dari:80,ke:360-ac-7,t:.86})
    for(let i=0;i<9;i++)r.pasang('marmer',pahat([[1.9,-2.1],[2.2,-2.1],[3.1,-1],[RC-.4,-.34],[1.9,-.34]],.26,{r:.03}),{ry:(48+33*i)*rad-PI/2})
  })
  for(const x of [-KIRI,KANAN])A.pasang('kuningan',kotak(.12,.14,2.2,{r:.03,serat:'z'}),{x,y:-.02,z:BELAKANG+1.05})
  // Anjungan pandang di ujung jembatan batu tipis, jauh dari menara supaya langitnya utuh.
  jembatanTipis(A,{dari:[6.1,0,-3.06],ke:[9.72,0,-1.79],naik:.3,lebar:1.3})
  A.di({x:AJ[0],z:AJ[1]},r=>{
    r.pasang('marmer',pelat(0,1.95,.3),{y:-.3,warna:MARMER});r.pasang('ubin',pelat(0,1.72,.02),{y:-.006,bahan:ubinMalam})
    for(const j of [1.72,1.05])r.pasang('kuningan',pelat(j-.025,j+.025,.02),{y:-.002})
    r.pasang('kuningan',bintang(.78,.02,{rebah:true,r:.004}),{y:-.012})
    r.pasang('kuninganTempa',pelat(1.92,2.05,.24),{y:-.27})
    r.pasang('marmer',bubut([[.1,-2.5],[.24,-2.3],[.34,-1.7],[.9,-.9],[1.7,-.3]],{sisi:26}),{warna:MARMER});r.pasang('kuningan',bola(.17,{sisi:14}),{y:-2.8})
    pagarTipis(r,{r:1.86,dari:10,ke:228,t:.8,jarak:.8})
    r.pasang('cat',pelat(1.78,1.98,.36,{dari:-88,ke:10}),{warna:'#2b2759'});r.pasang('kuningan',pelat(1.74,2.02,.06,{dari:-88,ke:10}),{y:.36});for(const a of [-88,10])r.pasang('cat',kotak(.3,.62,.3,{r:.05}),{x:1.88*sin(a*rad),z:1.88*cos(a*rad),ry:a*rad,warna:'#2b2759'})
    // Gapura gelap di mulut jembatan membingkai langit.
    r.di({x:-1.78,z:-.62,ry:70.7*rad},q=>{q.pasang('cat',lengkungan(1.36,2.75,.3,{bingkai:.2}),{warna:'#2b2759'});q.pasang('kuningan',lengkungan(1.36,2.75,.08,{bingkai:.05}),{z:.16});q.pasang('kuningan',bola(.13,{sisi:12}),{y:3.02})})
  })
  // Puncak menara: selasar, lalu bola lingkar yang berputar.
  A.pasang('marmer',bubut(tajam([[1.8,0],[2.5,.3],[2.6,.34],[2.6,.5],[0,.5]]),{sisi:36}),{y:3.45,z:TZ})
  A.pasang('ubin',tabung(2.03,2.03,.5,{sisi:36,r:0}),{y:2.8,z:TZ,bahan:ubinLangit})
  A.pasang('marmer',bubut([[1.2,0],[.8,.16],[.42,.5],[.34,1],[.5,1.3],[0,1.34]],{sisi:22}),{y:3.94,z:TZ})
  for(let i=0;i<10;i++){const a=TAU*i/10;A.pasang('kuningan',bola(.11,{sisi:9}),{x:2.4*sin(a),z:TZ+2.4*cos(a),y:3.94})}
  const tiangCincin=[98,130,162,198,230,262,300].map(a=>{const [x,,z]=diBusur(6.05,a);A.pasang('kuninganTempa',tabung(.13,.09,.9,{sisi:10}),{x,z:z+TZ});return p.lentera(A,{x,z:z+TZ,y:.88,s:.95,nyala:null})})
  A.jadi(atas,{nama:'menara'})
  const lampuCincin=tiangCincin.map(t=>buatLampu(M,{di:t,s:.95,nyala:0,induk:atas,pendar:.85}))

  // Teras perawatan, tingginya berbeda tiap varian ------------------------------------------------------
  const T=perakit(M),RT=10.8,at=asin(KANAN/RT)/rad,KX=11.4,KZ=-9.6
  T.pasang('marmer',lantaiJalur(RT,.4),{y:-.4,warna:MARMER})
  T.di({z:TZ},r=>{
    r.pasang('ubin',pelat(6.9,9.6,.02,{dari:30,ke:330}),{y:-.006,bahan:ubinLangit})
    for(const j of [6.88,9.62])r.pasang('kuningan',pelat(j-.03,j+.03,.02,{dari:30,ke:330}),{y:-.003})
    r.pasang('kuninganTempa',pelat(RT-.04,RT+.12,.3,{dari:at,ke:360-asin(KIRI/RT)/rad}),{y:-.36})
    pagarBatu(r,{r:RT-.25,dari:at+3,ke:88});pagarBatu(r,{r:RT-.25,dari:142,ke:360-at-3,jarak:.5})
    for(let i=0;i<11;i++)r.pasang('marmer',pahat([[1.9,-3.4],[2.3,-3.4],[4.4,-1.6],[RT-.5,-.4],[1.9,-.4]],.34,{r:.04}),{ry:(34+29.2*i)*rad-PI/2})
  })
  // Anjungan kubah teleskop.
  T.pasang('marmer',tabung(5,5.4,.42,{sisi:44}),{x:KX,z:KZ,y:-.44,warna:MARMER});T.pasang('batuKarang',bubut([[.4,-5],[1.6,-3.4],[3.4,-1.6],[4.8,-.4]],{sisi:26}),{x:KX,z:KZ,warna:'#c9bcc4'})
  T.di({x:KX,z:KZ},r=>{r.pasang('kuninganTempa',pelat(5.02,5.18,.26),{y:-.36});pagarBatu(r,{r:5,dari:-4,ke:226,jarak:.5})})
  for(const [x,z,b,s] of [[4.9,-13.4,3,1.5],[-7.4,-2.6,6,1.5],[-8.6,-5.4,9,1.8],[-7.9,.6,4,1]]){T.pasang('marmer',bubut([[.42,0],[.52,.1],[.46,.5],[.58,.62],[.48,.62],[.42,.5]],{sisi:16}),{x,z});p.pohon(T,{x,z,y:.42,s,biji:b,jenis:b%2?'cemara':'bundar'})}
  const lampuTeras=[[5.6,-10.2],[11.6,-4.7],[-6.2,-.9]].map(([x,z],i)=>p.tiangLentera(T,{x,z,ry:i?PI:0,tinggi:2.1,nyala:null}))
  // Mesin pembuka kubah.
  T.di({x:KX-2.9,z:KZ+3.35,ry:-.62},r=>{
    r.pasang('marmer',kotak(3.1,.4,1.2,{r:.05}))
    r.pasang('kayuGelap',kotak(2.7,1.2,.6,{r:.06}),{y:.4,z:-.1});r.pasang('kuningan',kotak(2.84,.1,.74,{r:.03}),{y:1.56,z:-.1})
    p.rodaGigi(r,{r:.52,gigi:14,x:-.72,y:1,z:.3});p.rodaGigi(r,{r:.34,gigi:10,x:.12,y:.88,z:.3,warna:'#d9824f'});p.rodaGigi(r,{r:.24,gigi:8,x:.62,y:1.12,z:.3})
    p.pipa(r,[[1.3,.9,-.1],[1.9,.9,-.1],[2.1,1.5,-.3],[2.1,2.2,-1.3]],{r:.1});p.pipa(r,[[-1.3,.9,-.1],[-1.8,.9,-.1],[-1.9,.3,-.1]],{r:.1,logam:'kuningan'})
    r.pasang('lampu',bola(.09,{sisi:10}),{x:1.05,y:1.24,z:.22,bahan:{pancar:'#ff8a5c',terang:2.4,tanpaBayang:true}})
  })
  T.jadi(grupTeras,{nama:'teras'})
  const kubah=kubahTeleskop(M,{r:3.1,buka:0})
  kubah.g.position.set(KX+.6,0,KZ-.5);kubah.g.rotation.y=-.5;grupTeras.add(kubah.g)
  for(const t of lampuTeras)buatLampu(M,{di:t,s:.78,nyala:1,induk:grupTeras,pendar:.9})
  tamanGantung(M,{jumlah:150,biji:7,besar:2,induk:grupTeras,titik:r=>{const [x,,z]=diBusur(RT+.1,r.antara(at+2,360-at-2));return [x,-.05,z+TZ]}})
  tamanGantung(M,{jumlah:80,biji:9,besar:1.6,induk:atas,titik:r=>{const [x,,z]=diBusur(RC+.1,r.antara(96,360-ac-2));return [x,-.05,z+TZ]}})
  const papanTeras=M.angka.papanTulis('9.750 m',{l:1.7,t:.62,tinggi:.42,bahan:'cat',warna:'#3f7f8a',tinta:'#fff1cf',kaki:.5}),papanCincin=M.angka.papanTulis('10.000 m',{l:1.8,t:.62,tinggi:.42,bahan:'cat',warna:'#5b4aa8',tinta:'#ffeec4',kaki:.5})
  papanTeras.position.set(-4.15,0,-.5);papanTeras.rotation.y=.12;grupTeras.add(papanTeras)
  papanCincin.position.set(-4.1,0,-1.75);papanCincin.rotation.y=.12;atas.add(papanCincin)

  // Bola lingkar di puncak menara. Berputar pelan sesudah lift terkunci di cincin.
  const lingkar=new Group(),gelang=[3.1,2.72,2.34].map((R,i)=>{
    const g=new Group(),r=perakit(M,{ao:false}),n=i?4:8
    r.pasang(i===1?'kuninganTempa':'kuningan',cincin(R,.075-.01*i,{sisi:72,ruas:7}),{y:-.06})
    for(let k=0;k<n;k++){const a=TAU*k/n;r.pasang(i?'mainan':'lampu',bola(i?.14:.09,{sisi:12}),{x:R*cos(a),z:R*sin(a),y:i?-.14:-.09,warna:i?['#7cc4e8','#f0a35c','#e8dcff'][(k+i)%3]:undefined,bahan:i?{}:{terang:2.4,tanpaBayang:true}})}
    r.jadi(g,{nama:'gelang',diam:false})
    g.rotation.set([.35,1.1,.72][i],0,[.2,-.35,.95][i]);lingkar.add(g)
    return g
  })
  {const r=perakit(M,{ao:false});r.pasang('mainan',bola(.8,{sisi:26}),{y:-.8,warna:'#3f4fa6'});for(const a of [.3,1.3,2.4])r.pasang('kuningan',cincin(.815,.02,{sisi:36,ruas:5}),{rx:a,ry:a*2});r.jadi(lingkar,{nama:'bola langit',diam:false})}
  lingkar.position.set(0,7.2,TZ);atas.add(lingkar)

  // Mistar tinggi di sisi rel: seratus meter setinggi 1,2 satuan ---------------------------------------
  const mistar=new Group(),TUNJUK=2.25,yMeter=n=>(n-PUNCAK)*PER_METER+TUNJUK
  {
    const r=perakit(M,{ao:false}),y0=yMeter(8850),t=yMeter(10480)-y0
    r.pasang('marmer',kotak(.94,t,.08,{r:.02}),{y:y0,warna:'#fbf5e6'})
    for(const s of [-1,1])r.pasang('kuningan',kotak(.07,t+.1,.14,{r:.02,serat:'y'}),{x:s*.48,y:y0-.05})
    for(let n=8850;n<=10480;n+=10){const l=n%100?n%50?.1:.2:.3,b=l===.3;r.pasang('polos',kotak(l,b?.03:.016,.012,{r:0}),{x:-.44+l/2,y:yMeter(n)-.008,z:.045,warna:b?'#2a3566':'#8287ab'})}
    r.pasang('kuningan',bintang(.2,.05,{r:.01}),{x:.62,y:yMeter(PUNCAK),z:.02})
    r.jadi(mistar,{nama:'mistar',bayang:false})
    for(let n=8900;n<=10400;n+=100){const h=M.angka.tulisan(ribu(n),{tinggi:n===PUNCAK?.27:.225,warna:n===PUNCAK?'#8a4a12':'#2a3566'});h.position.set(.14,yMeter(n),.06);mistar.add(h)}
  }
  mistar.position.set(2.2,0,-2.52);atas.add(mistar)
  const benderaTeras=new Mesh(pahat([[0,0],[.42,.14],[0,.28]],.03,{r:.006}),M.bahan('mainan',{warna:'#3f9aa8'}))
  benderaTeras.position.set(.5,0,.05);mistar.add(benderaTeras)
  // Tanda tiap seribu meter sepanjang penerbangan Lipat.
  const tanda=Array.from({length:9},(_,i)=>{const g=M.angka.papanTulis(ribu((i+1)*1000),{l:1.5,t:.56,tinggi:.4,bahan:'cat',warna:'#4b4894',tinta:'#ffeec4'});g.position.set(-1.05,0,TZ+2.2);atas.add(g);return g})

  // Lift -----------------------------------------------------------------------------------------------
  const L=perakit(M,{ao:false}),depan=Array.from({length:14},(_,i)=>{const x=3.5-.5*i;return [x,-1.72-.42*(1-((x-.25)/3.25)**2)]}),ATAP=ALAS+TEBAL*10
  L.pasang('marmer',pahat([[-3,2.02],[3.5,2.02],...depan],.26,{r:.05,rebah:true}),{y:-.26})
  L.pasang('kuninganTempa',pahat([[-3.06,2.08],[3.56,2.08],...depan.map(([x,y])=>[.25+(x-.25)*1.02,y-.06])],.16,{r:.03,rebah:true}),{y:-.38})
  L.pasang('ubin',pahat([[-2.85,1.9],[3.35,1.9],...depan.map(([x,y])=>[.25+(x-.25)*.954,y+.13])],.02,{r:0,rebah:true}),{y:-.004,bahan:{...ubinLangit,skala:.6,b:[.62,.6,.82]}})
  for(const x of [-2.95,3.45]){L.pasang('kuningan',tali([[x,.72,-1.95],[x,.72,-1.2]],{r:.035,sisi:7,ruas:2}));for(const z of [-1.95,-1.2])L.pasang('kuningan',tabung(.04,.03,.74,{sisi:7,r:0}),{x,z})}
  L.pasang('kuningan',tali([[-2.95,.72,-1.95],[1.3,.72,-1.95]],{r:.035,sisi:7,ruas:4}))
  // Sepatu lift yang memeluk rel.
  for(const x of [-1.25,1.25])for(const y of [-.2,1.5])L.pasang('besi',kotak(.42,.34,.5,{r:.06}),{x,y,z:-2.3})
  const kacaLift=perakit(M,{ao:false})
  for(const n of nilai){
    const x=TX[n],w=warnaNilai[n]
    L.pasang('marmer',bubut(tajam([[0,0],[.47,0],[.47,.08],[.41,.12],[.41,.26],[.44,.3],[.44,.35],[0,.35]]),{sisi:28}),{x,z:TB})
    L.pasang('mainan',tabung(.425,.425,.1,{sisi:28,r:0}),{x,z:TB,y:.14,warna:w})
    kacaLift.pasang('kaca',tabung(.36,.36,TEBAL*10+.12,{sisi:26,r:0}),{x,z:TB,y:ALAS-.02})
    for(let k=0;k<3;k++){const a=TAU*k/3+.5;L.pasang('kuningan',tabung(.02,.02,TEBAL*10+.2,{sisi:5,r:0}),{x:x+.4*sin(a),z:TB+.4*cos(a),y:.3})}
    L.pasang('kuningan',tabung(.43,.45,.16,{sisi:28}),{x,z:TB,y:ATAP+.1})
    L.pasang('mainan',kotak(.94,.36,.07,{r:.05}),{x,z:TB+.46,y:ATAP+.05,warna:w})
    // Dua lekuk tempat modul beristirahat.
    L.pasang('marmer',kotak(1,.07,.62,{r:.03}),{x,z:TR,y:.01});L.pasang('mainan',kotak(.96,.02,.07,{r:0}),{x,z:TR+.33,y:.05,warna:w})
    for(const s of [-1,1])L.pasang('kuningan',cincin(.27,.018,{sisi:20,ruas:4}),{x:x+s*.265,z:TR,y:.072})
  }
  L.pasang('kuninganTempa',kotak(4.3,.16,.56,{r:.05}),{x:TENGAH,y:3.62,z:TB})
  // Kotak penunjuk tinggi dan soket mahkota.
  const digitX=i=>TENGAH-.82+i*.46
  L.pasang('cat',kotak(3.05,.74,.62,{r:.08}),{x:TENGAH,y:3.78,z:TB,warna:'#4b4894'})
  for(const y of [3.76,4.48])L.pasang('kuningan',kotak(3.15,.07,.7,{r:.03}),{x:TENGAH,y,z:TB})
  for(let i=0;i<5;i++)L.pasang('marmer',tabung(.33,.33,.4,{sisi:26,r:.02}).rotateZ(PI/2),{x:digitX(i)+.2,y:4.15,z:TB+.16,warna:'#fdf6e4'})
  L.pasang('kuningan',cincin(.6,.06,{sisi:36,ruas:8}),{x:TENGAH,y:4.56,z:TB})
  // Penunjuk pada mistar.
  L.pasang('kuningan',tabung(.05,.04,TUNJUK+.1,{sisi:8}),{x:1.42,z:-1.9});L.pasang('mainan',pahat([[0,-.13],[.34,0],[0,.13]],.07,{r:.012}),{x:1.42,y:TUNJUK,z:-1.95,warna:'#e4573f'})
  L.jadi(lift,{nama:'lift'});kacaLift.jadi(lift,{nama:'tabung kaca',bayang:false})
  for(const n of nilai){const h=M.angka.tulisan(ribu(n),{tinggi:.3,warna:'#fffaf0'});h.position.set(TX[n],ATAP+.23,TB+.51);lift.add(h)}
  const digitLift=Array.from({length:5},(_,i)=>{const d=rodaAngka(M,{r:.335,l:.42,tinggi:.44,langkah:86,tinta:'#24305e'});d.position.set(digitX(i),4.15,TB+.16);lift.add(d);return d})
  {const h=M.angka.tulisan('m',{tinggi:.34,warna:'#ffeec4'});h.position.set(digitX(4)+.44,4.13,TB+.33);lift.add(h)}
  const nyalaTabung=nilai.map(n=>{const o=buatPendar(M,{jari:.95,warna:warnaNilai[n],kuat:.95});o.position.set(TX[n],ATAP+.25,TB);o.visible=false;lift.add(o);return o})
  // Empat lengan mahkota. Merentang saat menunggu, memeluk saat modulnya terkunci.
  const mahkota=new Group()
  {const r=perakit(M,{ao:false});for(let i=0;i<4;i++){const a=TAU*(i+.5)/4,q=(j,y)=>[j*sin(a),y,j*cos(a)];r.pasang('kuningan',tali([q(.5,0),q(.64,.3),q(.61,.72),q(.44,.98)],{r:.05,sisi:7,ruas:12}));r.pasang('lampu',bola(.07,{sisi:10}),{x:.44*sin(a),z:.44*cos(a),y:.92,bahan:{terang:2.2,tanpaBayang:true}})}r.jadi(mahkota,{nama:'mahkota',diam:false})}
  mahkota.position.set(TENGAH,4.62,TB);lift.add(mahkota)
  const aturMahkota=(n,detik=0)=>{const a=mahkota.scale.x,b=n?1.12:1.42;if(!detik)return mahkota.scale.set(b,1,b);return M.gerak.dari(detik,k=>{const x=a+(b-a)*k;mahkota.scale.set(x,1,x)},{ease:n?'pantul':'halus',atas:mahkota})}
  const titian=new Group()
  {const r=perakit(M,{ao:false});r.pasang('kuningan',kotak(1.5,.07,2,{r:.02,serat:'z'}),{z:1});for(let i=0;i<7;i++)r.pasang('kayu',kotak(1.36,.05,.24,{r:.015}),{z:.16+i*.28,y:.045});r.jadi(titian,{nama:'titian',diam:false})}
  titian.position.set(.6,-.06,1.98);lift.add(titian)

  // Modul yang tetap terlihat di luar babak.
  const salinan=new Group();lift.add(salinan)
  function susunSalinan(keadaan){
    for(const m of [...salinan.children]){m.geometry.dispose();salinan.remove(m)}
    const jumlah={},kerja=perakit(M,{ao:false}),lepas=perakit(M,{ao:false})
    for(const [id,[w]] of Object.entries(keadaan.b)){
      if(!letakModul[w])continue
      const n=keadaan.k[id]?.nilai??(id==='puncak'?PUNCAK:Number(id.match(/\d+/)[0])),k=jumlah[w+n]=(jumlah[w+n]??-1)+1,[x,y,z]=letakModul[w](n,k)
      ;(w==='lift'?kerja:lepas).di({x,y,z},r=>modul(r,n))
    }
    for(const m of kerja.jadi(salinan,{nama:'modul bekerja'}))m.material=M.bahan('mainan',{warna:'#ffffff',vertex:true,pancar:'#ffb65c',terang:.1})
    lepas.jadi(salinan,{nama:'modul istirahat'})
    salinan.visible=true
  }

  // Papan roda yang menggantung di bawah Lipat ---------------------------------------------------------
  const papan=new Group(),PZ=.62,PX=i=>-1.5+i,PY=-2.05,titikRoda=roda.map(()=>({pusat:new Vector3(),tambah:new Vector3(),kurang:new Vector3()}))
  {
    const r=perakit(M,{ao:false})
    r.pasang('kayuGelap',kotak(4.3,2.5,.34,{r:.08}),{y:PY-1.3,z:PZ-.42})
    for(const y of [1.16,-1.4])r.pasang('kuninganTempa',kotak(4.46,.16,.5,{r:.05}),{y:PY+y,z:PZ-.42})
    for(const s of [-1,1]){r.pasang('kuningan',kotak(.14,2.6,.46,{r:.04,serat:'y'}),{x:s*2.16,y:PY-1.35,z:PZ-.42});r.pasang('besi',tali([[s*1.75,PY+1.2,PZ-.4],[s*1.62,-.5,.3]],{r:.035,sisi:6,ruas:4}))}
    r.pasang('cat',kotak(3.1,.62,.2,{r:.05}),{y:PY+1.28,z:PZ-.34,warna:'#4b4894'});r.pasang('kuningan',kotak(3.24,.74,.14,{r:.05}),{y:PY+1.22,z:PZ-.38})
    for(const [i,n] of nilai.entries()){
      const x=PX(i),w=warnaNilai[n]
      r.pasang('marmer',tabung(.45,.45,.74,{sisi:34,r:.02}).rotateZ(PI/2),{x:x+.37,y:PY,z:PZ-.16,warna:'#fdf6e4'})
      for(const s of [-1,1])r.pasang('mainan',tabung(.47,.47,.07,{sisi:34,r:.02}).rotateZ(PI/2),{x:x+.035+s*.4,y:PY,z:PZ-.16,warna:w})
      for(const y of [.82,-.82]){
        r.pasang('mainan',tabung(.25,.23,.12,{sisi:24,r:.03}).rotateX(PI/2),{x,y:PY+y,z:PZ-.24,warna:w})
        r.pasang('polos',kotak(.25,.06,.02,{r:0}),{x,y:PY+y-.03,z:PZ-.115,warna:'#fffaf0'});if(y>0)r.pasang('polos',kotak(.06,.25,.02,{r:0}),{x,y:PY+y-.125,z:PZ-.115,warna:'#fffaf0'})
      }
    }
    r.jadi(papan,{nama:'papan roda',diam:false})
  }
  const digit=nilai.map((n,i)=>{const d=rodaAngka(M,{r:.455,l:.7,tinggi:.62,langkah:84,tinta:'#24305e'});d.position.set(PX(i),PY,PZ-.16);papan.add(d);return d})
  const judul=M.angka.tulisan('Lift 9.480 m',{tinggi:.42,warna:'#ffeec4',maks:2.9});judul.position.set(0,PY+1.6,PZ-.225);papan.add(judul)
  for(const [i,n] of roda.entries()){const h=M.angka.tulisan(n,{tinggi:.2,warna:'#ffe9bd',maks:.94});h.position.set(PX(i),PY-1.18,PZ-.235);papan.add(h)}
  M.adegan.add(papan)

  // Awan dan puncak lain ---------------------------------------------------------------------------------
  const puncak=kejauhan(M,{selesai,tanpa:['kubah'],y:YA-3})
  gumpalAwan(M,{jumlah:16,biji:3,warna:'#fff1e2',teduh:'#9a92d0',pekat:.92,laju:.1,letak:r=>{const a=r.antara(-130,130)*rad,j=r.antara(13,30);return [j*sin(a),YA+r.antara(-2.4,1.5),-4-j*cos(a)*.9,r.antara(2.6,5)]}})
  gumpalAwan(M,{letak:Array.from({length:9},(_,i)=>{const a=(i*47+12)*rad,j=3.1+(i%3)*.5;return [j*sin(a),YA-1.7+(i%4)*.5,TZ+j*cos(a),2.1+(i%3)*.5]}),biji:5,warna:'#f0d6c6',teduh:'#7d76c0',pekat:.95,laju:0})
  gumpalAwan(M,{jumlah:9,biji:8,warna:'#ffe9d6',teduh:'#8f88c4',pekat:.8,laju:.16,letak:(r,i)=>[(i%2?1:-1)*r.antara(6,15),9+i*1.15,r.antara(-20,-7),r.antara(1,2)]})
  const serbuk=serbukBintang(M,{jumlah:110,luas:[-12,YL-3,-15,12,YL+10,8]})

  // Suasana mengikuti tinggi kamera terhadap awan ------------------------------------------------------
  const kabur={bawah:['#a98fae','#ffc48c'],atas:['#d9a9b4','#ffd9a4'],dalam:['#f1dcd6','#ffeccf']},w=langit.cahaya.color.clone()
  const warnai=(u,i,t,d)=>u.set(kabur.bawah[i]).lerp(w.set(kabur.atas[i]),t).lerp(w.set(kabur.dalam[i]),min(1,d*1.1))
  let lalu=99,tirai=false,YK=YA
  M.sebelumGambar(k=>{
    const h=k.position.y-YK
    if(abs(h-lalu)<.003)return
    lalu=h
    const t=lembut(-2.4,2.2,h),d=exp(-((h/2)**2)),diBawah=h<1.2,diAtas=h>-1.2,j=M.U.uKabut.value
    langit.terang(campur(.5,1,t)*(1-.25*d))
    j.set(campur(.011,.0048,t)+.15*d,campur(.012,0,t),.2,campur(campur(8,20,t),14,min(1,d*1.6)))
    warnai(M.U.uKabutWarna.value,0,t,d);warnai(M.U.uKabutCahaya.value,1,t,d)
    const pudar=.42*exp(-((h/.9)**2))
    if(pudar>.01){M.pasca.u.uPudar.value.set('#f0dcd8');M.pasca.u.uTutup.value=pudar;tirai=true}
    else if(tirai){tirai=false;M.pasca.u.uTutup.value=0;M.pasca.u.uPudar.value.set('#0b1d2c')}
    bawah.visible=M.air.muka.visible=diBawah;besar.visible=diAtas;for(const m of puncak)m.visible=diAtas;serbuk.t.visible=grupTeras.visible=h>-16
    if(M.mutu.cermin>0)M.air.aturPantulan(diBawah?1:0)
    // Hamparan awan menyingkir ke atas tiang layar, lalu ke bawah papan roda, jadi rodanya selalu terbaca.
    // Dari bawah, hamparannya dipersempit supaya ufuk emas tetap terlihat.
    awan.mesh.position.y=YK+(h<0?max(0,3.6+h):-max(0,5.8-h))
    awan.mesh.scale.x=awan.mesh.scale.z=h<0?.34:1;awan.mesh.updateMatrix()
  })

  // Keadaan dunia --------------------------------------------------------------------------------------
  let tokohM=null,LIFT=9480,TERAS=9750,terkunci=false,putaran=0
  const yLipat=n=>YD-.15+n/LIFT*(YL-YD)
  const geseran=n=>{const d=(n-PUNCAK)*PER_METER;return d>4.5?4.5+2*(1-exp(-(d-4.5)/3)):d<-13?-13-3*(1-exp((d+13)/6)):d}
  /** Tinggi lift dalam meter. Seluruh menara bergeser, awan ikut sedikit. */
  function aturLift(n){
    const d=geseran(n),m=max(0,n)
    atas.position.y=YL-d
    YK=YA-.35*(d-geseran(LIFT))
    digitLift.forEach((o,i)=>{const u=10**(4-i);o.atur(floor(m/u)%10+(u===1?m%1:max(0,m%u-u+1)))})
    lalu=99
  }
  const titikTerbang=Array.from({length:6},()=>new Vector3())
  function aturLipat(n,ikut=true){
    const y=yLipat(n)
    papan.position.set(0,y,LZ)
    titikRoda.forEach((q,i)=>{q.pusat.set(PX(i),y+PY,LZ+PZ+.2);q.tambah.set(PX(i),y+PY+.82,LZ+PZ);q.kurang.set(PX(i),y+PY-.82,LZ+PZ)})
    ;[[-2.32,-3.5,.8],[2.32,-3.5,.8],[-2.2,3,0],[2.2,3,0],[-2.3,0,.6],[2.3,0,.6]].forEach(([a,b,c],i)=>titikTerbang[i].set(a,y+b,LZ+c))
    if(!ikut||!tokohM)return
    tokohM.lipat.akar.position.y=y
    for(const [t,x] of [[tokohM.kila,.25],[tokohM.tera,1.05]]){const q=t.akar.position;if(t.berjalan||hypot(q.x-x,q.z-LZ)>.3)t.taruh([x,y+.15,LZ],0);q.y=y+.15}
  }
  const nyalakanCincin=(n,langsung)=>{terkunci=!!n;lampuCincin.forEach((l,i)=>l.atur(n,{detik:langsung?0:.5,tunda:langsung?0:.15+i*.16}))}
  M.ambien((t,dt)=>{
    putaran+=((terkunci?1:0)-putaran)*(1-exp(-dt*.7))
    if(putaran>.002)[.16,-.11,.23].forEach((k,i)=>{gelang[i].rotation.y+=dt*k*putaran})
  })

  // Tumpukan modul --------------------------------------------------------------------------------------
  /** Urutan tumpukan yang tenang: modul baru datang ke atas, dan yang dipilih naskah selalu di puncak. */
  function penumpuk(){
    const urut={lift:{},rak:{}},akhir=new Map(),harga=new Map()
    let r0=null
    const segarkan=r=>{
      if(r===r0)return
      r0=r
      for(const w of ['lift','rak']){
        const isi={}
        for(const id of r.isi(w)){const n=r.benda(id).nilai;harga.set(id,n);(isi[n]??=[]).push(id)}
        for(const n of [PUNCAK,...nilai]){
          const ada=isi[n]||[],l=(urut[w][n]||[]).filter(id=>ada.includes(id))
          for(const id of ada)if(!l.includes(id))l.push(id)
          if(ada.length){l.splice(l.indexOf(ada.at(-1)),1);l.push(ada.at(-1))}
          urut[w][n]=l
          l.forEach((id,k)=>akhir.set(w+id,letakModul[w](n,k)))
        }
      }
    }
    return {urut,segarkan,puncak:(w,n)=>urut[w][n]?.at(-1),
      slot:(w,banyak)=>(i,r,id)=>{
        segarkan(r)
        if(id===undefined){
          // Dua titik ujung menentukan letak tombol "Kemas 10".
          if(i===0||i===banyak-1)return [i?TX[1]:TX[1000],w==='lift'?4.4:-.75,w==='lift'?TB:TR]
          return letakModul[w](nilai[i%4],urut[w][nilai[i%4]].length)
        }
        // Modul yang baru dibuka sudah tidak ada di susunan, tetapi letak terakhirnya masih diingat.
        const n=harga.get(id),d=harga.has(id)&&r.luar().includes(id)?r.di(id):null
        return d===w?letakModul[w](n,urut[w][n].indexOf(id)):letakModul[d]?letakModul[w](n,urut[w][n].length):akhir.get(w+id)||letakModul[w](n,0)
      }}
  }
  const redup=M.bahan('mainan',{warna:'#ffffff',vertex:true}),menyala=n=>M.bahan('mainan',{warna:'#ffffff',vertex:true,pancar:warnaNilai[n],terang:.34})

  /** Babak di lift: `naik` dan `turun` memakai tabung, lantai istirahat dan cara geser yang sama. */
  function pasangLift(P,U,mula){
    const S=M.sentuh,gerak=penuntun(8.5/PER_METER,14/PER_METER),v=new Vector3()
    let berhenti=true
    salinan.visible=false
    gerak.loncat(mula)
    const dipilih=()=>P.r.luar().some(id=>S.ambil('b:'+id)?.el.getAttribute('aria-label').endsWith('dipilih'))
    // Satu tumpukan satu sasaran: menyentuh modul mana pun mengangkat yang paling atas.
    for(const [w,di,jari] of [['lift',[TENGAH,YL+2.1,TB],2.5],['rak',[TENGAH,YL+.55,TR+.1],2.1]]){
      const t=S.ambil('w:'+w),asli=t.ketuk,q=new Vector3(...di)
      let tarik=null
      const cari=(x,y)=>{
        let b=null,m=44
        for(const n of [PUNCAK,...nilai])(U.urut[w][n]||[]).forEach((_,k)=>{const [a,c,d]=letakModul[w](n,k),e=S.layar(v.set(a,YL+c+.14,d)),j=hypot(e.x-x,e.y-y);if(j<m){m=j;b=U.puncak(w,n)}})
        return b&&S.ambil('b:'+b)
      }
      Object.assign(t,{titik:()=>q,jari,
        ketuk(cara,k){if(cara==='kunci'||dipilih())return asli(cara,k);cari(k.x,k.y)?.ketuk(cara,k)},
        tarik:{mulai(g){tarik=cari(g.x0,g.y0);return tarik?tarik.tarik.mulai(g):false},gerak:k=>tarik?.tarik.gerak(k),lepas:k=>tarik?.tarik.lepas(k),batal:()=>tarik?.tarik.batal()}})
    }
    P.tiap(dt=>{
      if(gerak.diam){if(!berhenti){berhenti=true;M.kam.hentak(.028);M.bunyi?.('letak',{bahan:'logam',kuat:.7})}return}
      berhenti=false;gerak.maju(dt);aturLift(gerak.x);M.bangun(.3)
    })
    return {
      tampil(r,{awal,baca}){
        U.segarkan(r)
        for(const id of r.luar()){
          const w=r.di(id),n=r.benda(id).nilai,t=S.ambil('b:'+id)
          if(t){t.asli??=t.aktif;const ya=U.puncak(w,n)===id;t.aktif=()=>ya&&t.asli();t.jari=n===PUNCAK?.5:.4}
          P.benda(id)?.traverse(m=>{if(m.isMesh)m.material=w==='lift'?menyala(n):redup})
        }
        nilai.forEach((n,i)=>{nyalaTabung[i].visible=baca.penuh.includes(n)})
        S.segarkan()
        if(awal||M.diam){gerak.loncat(baca.tinggi);aturLift(baca.tinggi);return}
        if(gerak.tuju===baca.tinggi)return
        gerak.tuju=baca.tinggi
        M.bunyi?.('mesin',{kuat:.55})
        return gerak.lama
      },
      lepas(){for(const o of nyalaTabung)o.visible=false}
    }
  }
  const babakLift=(kunci,ubah={})=>({keadaan})=>{
    const U=penumpuk(),banyak=max(8,Object.values(keadaan.b).filter(([w])=>w==='rak').length)
    return {
      kamera:{putar:-12,angkat:24,wadah:[],titik:[[-3.05,YL-.05,1.9],[3.3,YL-.05,1.2],[-2.9,YL+5.35,TB],[2.9,YL+3.2,-1]],...ubah},
      wadah:{lift:{di:[0,YL,0],slot:U.slot('lift',40),kolom:40,soket:false},rak:{di:[0,YL,0],slot:U.slot('rak',banyak),soket:false}},
      pasang:P=>pasangLift(P,U,soal(kunci).baca(keadaan).tinggi)
    }
  }

  // Babak terbang ---------------------------------------------------------------------------------------
  function pasangTerbang(P){
    const S=M.sentuh,naik=penuntun(15*LIFT/(YL-YD),16*LIFT/(YL-YD)),lama=roda.map(()=>0),asli=[]
    let ribuan=0,siap=false
    const ubah=(n,k)=>P.coba({jenis:'putar',alat:n,nilai:P.s.a[n]+k})
    roda.forEach((n,i)=>{
      const t=S.ambil('a:'+n),q=titikRoda[i]
      asli.push(t.titik())
      Object.assign(t,{titik:()=>q.pusat,jari:.44,ketuk:(cara,k)=>ubah(n,cara==='kunci'||k.y<=S.layar(q.pusat).y+4?1:-1)})
      for(const [tanda,nama,k] of [['tambah','Tambah',1],['kurang','Kurangi',-1]])S.daftar({id:tanda+':'+n,jenis:'alat',nama:`${nama} roda ${n}`,titik:()=>q[tanda],jari:.3,utama:1,aktif:()=>t.aktif(),ketuk:()=>ubah(n,k)})
    })
    const pasangTinggi=(n,ikut)=>{aturLipat(n,ikut);asli.forEach((q,i)=>q.copy(titikRoda[i].pusat))}
    P.tiap(dt=>{
      if(naik.diam)return
      naik.maju(dt);pasangTinggi(naik.x);M.kam.ulang(true);M.bangun(.3)
      const k=floor(naik.x/1000+.02)
      if(k!==ribuan){ribuan=k;M.bunyi?.('dekat',{kuat:.35,nada:k-4})}
    })
    return {
      tampil(r,{awal,baca}){
        const langsung=awal||M.diam
        roda.forEach((n,i)=>{
          const a=lama[i],b=baca.roda[i]
          if(langsung){lama[i]=b;digit[i].atur(b)}
          else if(a!==b)M.gerak.dari(.34,k=>{lama[i]=a+(b-a)*k;digit[i].atur(lama[i])},{ease:'lenting',atas:digit[i]})
        })
        if(langsung){naik.loncat(baca.tinggi);pasangTinggi(baca.tinggi,siap||baca.tinggi>0);if(siap)M.kam.ulang(true);siap=true;return}
        naik.tuju=baca.tinggi
        return naik.lama
      }
    }
  }

  const tunggu=[-7.6,YL-1,.4,18],naikKapal=(y,z=LZ)=>({kila:[.25,y,z,0],tera:[1.05,y,z,0],lipat:[0,y-.15,z,0]}),diLift={kila:[2.15,YL,1.15,0],tera:[3.02,YL,-.25,-14],lipat:tunggu}
  const D={
    rona:ronaAwan,pasca:pascaAwan,suasana:'awan',lantai:'batu',
    teduh:{pusat:new Vector3(0,YL,-3.4),jari:12},
    tanah:()=>-9,
    titik:{
      dermaga:{di:[-1.3,YD,.9],hadap:-34,nama:'dermaga bawah',tera:[.15,YD,.35,-42],lipat:[0,YD-.15,LZ,0],kamera:{putar:-46,angkat:9,rebah:{angkat:8}}},
      lift:{di:[2.15,YL,1.15],hadap:0,nama:'lantai lift',lantai:'logam',tera:diLift.tera,lipat:tunggu,lipatJauh:true,kamera:{putar:22,angkat:12,titik:[[.4,YL+3.4,TB]],jelajah:{tegak:{putar:24,angkat:24,dekat:9.5},rebah:{putar:26,angkat:22,dekat:9}}},ikut:{putar:26,angkat:22,jarak:8.4}},
      cincin:{di:[10.95,YL,-1.5],hadap:96,nama:'cincin orbit',tera:[11.95,YL,-.45,118],lipat:tunggu,lipatJauh:true,kamera:{putar:-50,angkat:6,dekat:6.4,titik:[[11.4,YL+4.6,-1.2]],rebah:{angkat:5},jelajah:{tegak:{putar:-14,angkat:30},rebah:{putar:-8,angkat:26}}},ikut:{putar:-68,angkat:16,jarak:9.4},
        tanda:{titik:[[13.4,YL-4.6,-3.4],[13.4,YL+4.4,-3.4],[11.4,YL-.6,-.4]],putar:-50,angkat:7,rebah:{angkat:7}}},
      teras:{di:[6,YL,-3.7],hadap:-20,nama:'teras perawatan',tera:[8.3,YL,-2.5,-50],lipat:tunggu,lipatJauh:true,kamera:{putar:-35,angkat:12,dekat:7,titik:[[8.6,YL+3.2,-6.3]],rebah:{putar:-13,angkat:10}},ikut:{putar:-34,angkat:18,jarak:9}}
    },
    jalan:[['lift','cincin',[[3,YL,.3],[3.9,YL,-.9],[5,YL,-2.3],[6.1,YL,-3.06],[7.9,YL+.3,-2.43],[9.7,YL,-1.79]]],['lift','teras',[[3.4,YL,1.3],[5.4,YL,.6],[6.9,YL,-1.4]]]],
    peran:{'E25/buka':{lipat:[0,YD-.15,LZ,0]},'E25/terbang':naikKapal(YD),'E25/terbang:tutup':naikKapal(YL),'E25/2':naikKapal(YL),'E25/turun':diLift,'E25/turun:tutup':diLift},
    babak:{
      'E25/terbang':()=>({kamera:{putar:-15,angkat:7,longgar:1.05,wadah:[],titik:titikTerbang},alat:Object.fromEntries(roda.map((n,i)=>[n,{di:[PX(i),YD-2,LZ+1],sembunyi:true,tombol:false}])),pasang:pasangTerbang}),
      'E25/naik':babakLift('naik'),
      'E25/turun':babakLift('turun')
    },
    /** Kembalikan semuanya ke awal: lift macet di atas awan, Lipat di dermaga. */
    tata({varian}){
      const s=soal('naik').awal(varian%soal('naik').varian)
      LIFT=soal('naik').baca(s).tinggi;TERAS=soal('turun').baca(soal('turun').awal(varian%soal('turun').varian)).sasaran
      grupTeras.position.y=(TERAS-PUNCAK)*PER_METER;papanTeras.ganti(ribu(TERAS)+' m');benderaTeras.position.y=yMeter(TERAS)-.14
      judul.ganti(`Lift ${ribu(LIFT)} m`);papanLift.ganti(`Lift ${ribu(LIFT)} m`)
      tanda.forEach((g,i)=>{g.position.y=yLipat((i+1)*1000)-YL+geseran(LIFT)+.4;g.visible=true})
      nyalakanCincin(0,true);aturMahkota(0);aturLift(LIFT);susunSalinan(s)
      papan.visible=true;papan.scale.setScalar(1);aturLipat(0,false);digit.forEach(d=>d.atur(0))
      titian.visible=mistar.visible=false
    },
    tuntas(k,{langsung,keadaan}){
      if(k==='E25/terbang'){
        aturLipat(LIFT,!langsung);roda.forEach((n,i)=>digit[i].atur(keadaan.a[n]))
        if(langsung){papan.visible=titian.visible=false;mistar.visible=true;for(const g of tanda)g.visible=false}
      }
      if(k==='E25/naik'){aturLift(PUNCAK);susunSalinan(keadaan);if(langsung){nyalakanCincin(1,true);aturMahkota(1)}}
      if(k==='E25/turun'){aturLift(TERAS);aturMahkota(0,langsung?0:.6);susunSalinan(keadaan)}
    },
    adegan:{
      async 'E25/buka:1'({cerita}){
        M.kam.bingkai(M.kamera.aspect>1.25?[[-5,5,TZ],[5,5,TZ],[0,16,TZ]]:[[-6,1.6,TZ],[6,1.6,TZ],[0,YA+3,TZ],[-4,YA,TZ]],{putar:-46,angkat:5,longgar:1.02})
        await M.gerak.jeda(2.6)
        cerita.bingkaiCerita()
      },
      async 'E25/terbang:beres'(){
        titian.visible=true;M.bunyi?.('jembatan')
        await M.gerak.dari(.8,k=>{titian.scale.z=max(.01,k)},{ease:'pantul',atas:titian})
      },
      'E25/langit:1':({tokoh:{kila,tera}})=>{kila.aturHadap(14*rad);tera.aturHadap(-82*rad)},
      async 'E25/naik:beres'(){
        M.bunyi?.('kemas');aturMahkota(1,.7).then(()=>M.kam.hentak(.04))
        M.percik(new Vector3(TENGAH,YL+5.2,TB),{jumlah:34,sebar:3,naik:3.4,umur:1.3})
        nyalakanCincin(1,false)
        await M.gerak.jeda(1.2)
      }
    },
    perjalanan:{
      async 'E25>lift'({tokoh:{kila,tera,lipat}}){
        const lewat=q=>q.map(t=>new Vector3(t[0],YL,t[1]))
        titian.visible=true;titian.scale.z=1
        M.kam.ikuti(kila,{putar:-24,angkat:18,jarak:9})
        tera.jalan(lewat([[.7,2.4],[2.2,1],[3.02,-.25]])).then(()=>tera.aturHadap(-14*rad))
        await M.gerak.jeda(.3)
        const jalan=kila.jalan(lewat([[.55,2.6],[1.3,1.6],[2.15,1.15]]))
        await M.gerak.jeda(1)
        for(const g of tanda)g.visible=false
        mistar.visible=true
        // Lipat memberi ruang: menyingkir pelan, lalu menunggu di sisi menara.
        const a=lipat.akar.position.clone(),b=new Vector3(...tunggu)
        await Promise.all([jalan,
          M.gerak.dari(.5,k=>{titian.scale.z=max(.01,1-k)},{atas:titian}).then(()=>{titian.visible=false}),
          M.gerak.dari(2.2,k=>{lipat.akar.position.lerpVectors(a,b,k).z+=sin(k*PI)*2.2;papan.position.copy(lipat.akar.position);papan.scale.setScalar(max(.01,1-k*1.7))},{ease:'sinus',atas:lipat})])
        papan.visible=false
        kila.aturHadap(0);lipat.aturHadap(tunggu[3]*rad)
      }
    },
    sentuhan:tiangDermaga.map((t,i)=>({di:t.clone().add(new Vector3(0,.2,0)),jari:.5,bunyi:['nyala',{kuat:.6}],saat:()=>lampuDermaga[i].denyut(2)})),
    siap({tokoh}){tokohM=tokoh},
    uji:{terbang(n){aturLipat(n);M.kam.ulang(true)},lift:aturLift}
  }
  D.tata({varian:0})
  return D
}
