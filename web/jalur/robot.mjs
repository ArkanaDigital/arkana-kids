// Robot mainan bersendi untuk memperagakan gerak dan sikap. Jelas mainan: badan kotak, wajah dari lampu.
// Tidak dipakai di kisah nabi (N) dan kisah sahabat (H). Wajahnya ikut hilang pada pengaturan tanpa wajah.
import {Group} from '../petualangan/mesin/tiga.mjs'
import {bola,cincin,kotak,tabung,tali} from '../petualangan/mesin/bentuk.mjs'
import {perakitBersih} from '../bonus/mainan.mjs'

const {PI,sin,cos,abs}=Math,rad=PI/180
// Sikap dalam derajat. badan: condong ke depan. kepala: [angguk, toleh]. bahu: [[ayun, buka]…] kiri lalu kanan. siku, paha, lutut, kangkang: [kiri, kanan].
// y dan z memindahkan pinggul dari tempat berdirinya.
export const sikap={
  berdiri:{},
  lambai:{bahu:[[0,0],[-10,150]],siku:[0,-30]},
  tunjuk:{bahu:[[0,0],[-88,6]]},
  angkat:{bahu:[[-165,8],[-165,8]]},
  duduk:{y:-.43,paha:[-88,-88],lutut:[88,88],bahu:[[-35,0],[-35,0]],siku:[-40,-40]}
}
const kosong={y:0,z:0,badan:0,kepala:[0,0],bahu:[[0,0],[0,0]],siku:[0,0],paha:[0,0],lutut:[0,0],kangkang:[0,0]}
const lengkap=s=>({...kosong,...(typeof s==='string'?sikap[s]:s)})
const campur=(a,b,k)=>Array.isArray(a)?a.map((x,i)=>campur(x,b[i],k)):a+(b-a)*k

/** Robot setinggi kira-kira 1,2. Mengembalikan Group dengan userData {atur(sikap), ke(sikap,detik), aturPolos(ya), aksi()}. */
export function buatRobot(M,{warna='#3f83cf',aksen='#f3b83a',polos=false,besar=1}={}){
  const akar=new Group(),pinggul=new Group(),badan=new Group(),kepala=new Group(),hitam='#22394a',abu='#c9d3da'
  const bagian=(induk,fn,x=0,y=0,z=0)=>{const g=new Group(),r=perakitBersih(M);fn(r);r.jadi(g,{diam:false,nama:'robot'});g.position.set(x,y,z);induk.add(g);return g}
  akar.add(pinggul);pinggul.add(badan)
  bagian(pinggul,r=>r.pasang('mainan',kotak(.34,.1,.22,{r:.04,ruas:2}),{y:-.06,warna:hitam}))
  bagian(badan,r=>r.pasang('mainan',kotak(.44,.4,.28,{r:.08,ruas:3}),{y:.04,warna}).pasang('mainan',kotak(.28,.17,.02,{r:.03,ruas:2}),{y:.17,z:.145,warna:'#fff6e4'})
    .pasang('lampu',bola(.028,{sisi:12}),{x:-.07,y:.225,z:.155,bahan:{terang:1.4}}).pasang('mainan',bola(.028,{sisi:12}),{x:0,y:.225,z:.155,warna:aksen}).pasang('mainan',bola(.028,{sisi:12}),{x:.07,y:.225,z:.155,warna:'#58ab62'})
    .pasang('karet',tabung(.07,.07,.07,{sisi:16}),{y:.43,warna:hitam}))
  kepala.position.set(0,.49,0);badan.add(kepala)
  bagian(kepala,r=>r.pasang('mainan',kotak(.4,.31,.3,{r:.09,ruas:3}),{warna}).pasang('polos',kotak(.31,.2,.02,{r:.05,ruas:2}),{y:.055,z:.145,warna:hitam,bahan:{kasar:.25}})
    .pasang('besi',tabung(.012,.012,.1,{sisi:8}),{y:.3}).pasang('mainan',bola(.035,{sisi:12}),{y:.38,warna:aksen})
    .pasang('mainan',tabung(.06,.06,.05,{sisi:18}).rotateZ(PI/2),{x:-.18,y:.15,warna:aksen}).pasang('mainan',tabung(.06,.06,.05,{sisi:18}).rotateZ(PI/2),{x:.23,y:.15,warna:aksen}))
  const wajah=bagian(kepala,r=>{for(const s of [-1,1])r.pasang('lampu',bola(.03,{sisi:14}),{x:s*.075,y:.145,z:.16,sz:.4,bahan:{terang:1.9,warna:'#bff3ff',pancar:'#7fe0ff'}})
    r.pasang('lampu',tali([[-.06,.105,.167],[-.03,.085,.167],[.03,.085,.167],[.06,.105,.167]],{r:.009,sisi:6,ruas:10}),{bahan:{terang:1.9,warna:'#bff3ff',pancar:'#7fe0ff'}})})
  const lengan=[],kaki=[]
  for(const s of [-1,1]){
    const atas=bagian(badan,r=>r.pasang('mainan',bola(.065,{sisi:14}),{y:-.065,warna:aksen}).pasang('mainan',tabung(.042,.046,.19,{sisi:14}),{y:-.2,warna:abu}),s*.265,.36,0)
    const bawah=bagian(atas,r=>r.pasang('karet',bola(.05,{sisi:12}),{y:-.05,warna:hitam}).pasang('mainan',tabung(.045,.05,.17,{sisi:14}),{y:-.18,warna}).pasang('mainan',bola(.055,{sisi:14}),{y:-.25,sx:.8,warna:aksen}),0,-.2,0)
    lengan.push([atas,bawah])
    const paha=bagian(pinggul,r=>r.pasang('mainan',bola(.06,{sisi:12}),{y:-.06,warna:aksen}).pasang('mainan',tabung(.055,.06,.22,{sisi:14}),{y:-.24,warna:abu}),s*.105,-.03,0)
    const betis=bagian(paha,r=>r.pasang('karet',bola(.058,{sisi:12}),{y:-.058,warna:hitam}).pasang('mainan',tabung(.062,.058,.2,{sisi:14}),{y:-.21,warna}).pasang('mainan',kotak(.13,.065,.21,{r:.03,ruas:2}),{y:-.255,z:.035,warna:hitam}),0,-.25,0)
    kaki.push([paha,betis])
  }
  const tinggi=.535
  let kini=lengkap('berdiri')
  const atur=s=>{
    kini=lengkap(s);const k=kini
    pinggul.position.set(0,tinggi+k.y,k.z);badan.rotation.x=k.badan*rad;kepala.rotation.set(k.kepala[0]*rad,k.kepala[1]*rad,0,'YXZ')
    lengan.forEach(([a,b],i)=>{const s=i?1:-1;a.rotation.set(k.bahu[i][0]*rad,0,s*k.bahu[i][1]*rad,'XYZ');b.rotation.x=k.siku[i]*rad})
    kaki.forEach(([a,b],i)=>{a.rotation.set(k.paha[i]*rad,0,(i?1:-1)*k.kangkang[i]*rad,'XYZ');b.rotation.x=k.lutut[i]*rad})
    M.bangun(1)
  }
  const ke=(s,detik=.6)=>{const a=kini,b=lengkap(s);return M.gerak.dari(detik,k=>atur(Object.fromEntries(Object.keys(kosong).map(n=>[n,campur(a[n],b[n],k)]))),{ease:'sinus',atas:akar,saat:'sikap'})}
  const aturPolos=ya=>{wajah.visible=!ya}
  atur('berdiri');aturPolos(polos);akar.scale.setScalar(besar)
  Object.assign(akar.userData,{besar,atur,ke,aturPolos,kepala,lengan,kaki,badan,pinggul,get sikap(){return kini},
    /** Melangkah di tempat sejauh k putaran langkah, untuk dipakai sambil posisinya dipindahkan. */
    langkah(k){const a=26*sin(k*PI*2);atur({paha:[a,-a],lutut:[a>0?a*.9:0,a<0?-a*.9:0],bahu:[[-a*.8,0],[a*.8,0]]})},
    async aksi(){await ke('lambai',.35);await ke({...sikap.lambai,bahu:[[0,0],[-10,120]]},.2);await ke(sikap.lambai,.2);await ke('berdiri',.35)}})
  return akar
}
