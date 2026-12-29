// Bukit Tenda pada awal malam yang berangin. Di puncak bukit berdiri tenda besar yang hanya diangkat lentera.
// Di balik bukit ada gerbang pawai dan jembatan gelap menuju dermaga kargo. Laut memantulkan barisan lampunya.
import {Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,tabung,bola,batu,cincin,papan,pahat,titikBintang,lembut} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,bunga,tabur} from '../../mesin/hias.mjs'
import {buatSuluh,buatPendar} from '../../mesin/lampu.mjs'
import {langitTeluk,kejauhan} from '../dunia.mjs'
import {rad,balok,deretLampu,buatJalur,daftarkanRupa,buatPajangan,kacaLentera} from '../perabot.mjs'
import {tendaBesar,gerbangTanda,tandaKayu,daunTerbang,jembatanGantungan,buatTali} from '../tenda.mjs'

const {PI,sin,cos,hypot,atan2,max,min,abs,floor}=Math
const YB=2.2,YJ=1.05,PUSAT=[0,-3],TENDA=[0,-.4],H=3.3,UKUR=1.2
// Puncak bukit diputar sedikit: di belakang tenda hanya ada laut, cakrawala dan mercusuar yang masih gelap.
const PA=28*rad,A=(x,z)=>[x*cos(PA)+z*sin(PA),z*cos(PA)-x*sin(PA)],aA=(x,z,y=YB)=>{const [a,b]=A(x,z);return [a,y,b]}
// Kawasan jembatan punya sumbu sendiri: r ke kanan layar, f menjauh dari kamera.
const PHI=40*rad,GX=1.6,GZ=-8.6,B=(r,f)=>[GX+r*cos(PHI)-f*sin(PHI),GZ-r*sin(PHI)-f*cos(PHI)],bB=(r,f,y=0)=>{const [x,z]=B(r,f);return [x,y,z]}
const semua=Array.from({length:10},(_,i)=>'lentera'+(i+1)),warna=['kuning','jingga','merah','hijau','biru','ungu','putih']
const angka=[{awal:3,tegak:6,jembatan:4},{awal:8,tegak:5,jembatan:7},{awal:5,tegak:7,jembatan:4}]
const kelompok=i=>[(i%5-2)*.76,.42+floor(i/5)*.92-.085*(i%5-2)**2,.3]
const diRak=i=>[...aA((i%5-2)*.76,i<5?5.45:4.78,YB+(i<5?.3:.92)),28]

export default function bangun(M,{selesai}){
  langitTeluk(M,{zenit:'#0a1240',tengah:'#2c3c8c',ufuk:'#f28d86',bawah:'#223a63',lebarUfuk:.12,nebula:['#7a56d8','#3f78c8'],awan:.7,
    matahari:{putar:-105,angkat:15,warna:'#ff9f8c',kuat:2.3},cahayaLangit:1.35,
    planet:[{putar:-52,angkat:15,jari:27,jenis:'gas',warna:['#b98292','#ecd0c8','#77628f'],udara:'#ffc0c0',redup:.85,cincin:{dalam:1.35,luar:2.1,warna:'#e0ccd0',miring:.36,guling:-.35},bulan:[{jari:3.4,orbit:2.7,fase:2.4,warna:'#dfe6f2'}]}],
    kabut:{jauh:.0062,rendah:.012,surut:.5,mulai:18,warna:'#8d7ba6',cahaya:'#f0a9a8'}})
  M.aturAir({y:0,pusat:[0,-10],petak:54,dangkal:'#3c8fa8',dalam:'#101f4e'})
  daftarkanRupa(M)
  const sudah=selesai('E03'),R=perakit(M)

  // Bukit: puncak rata untuk tenda, teras rendah di belakang untuk gerbang pawai ----------------------------------
  const tepiAir=-130*rad,bukit=pulau(10.6,{biji:17,dalam:6,tepi:.07,gelombang:.1,cincinan:30,
    bentuk:a=>{const d=cos(a-tepiAir);return d>.2?min(1,.5/d):1},
    tinggi:(x,z)=>YJ+(YB-YJ)*lembut(-5.3,-3.4,z+PUSAT[1]+.05*x)+.7*lembut(5.4,9,hypot(x*1.05,z-3))*lembut(-1,3,z)*lembut(8,3,z)})
  const dermaga=pulau(4.4,{biji:8,dalam:4,tepi:.12,tinggi:()=>YJ+.05}),[DX,DZ]=B(6.7,10.9)
  R.pasang('rumput',bukit.atas,{x:PUSAT[0],z:PUSAT[1],warna:'#6d9150'});R.pasang('batuKarang',bukit.tebing,{x:PUSAT[0],z:PUSAT[1]})
  R.pasang('pasir',dermaga.atas,{x:DX,z:DZ,warna:'#b79f86'});R.pasang('batuKarang',dermaga.tebing,{x:DX,z:DZ})
  const T=(x,z)=>bukit.tinggi(x-PUSAT[0],z-PUSAT[1])
  const jembatan=(()=>{const a=B(-2.9,1.7),b=B(-1.9,6.4),c=B(4.1,8.4);return buatJalur(Array.from({length:31},(_,i)=>{const t=i/30,u=1-t;return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],1.16+.55*sin(PI*t)+.08*t,u*u*a[1]+2*u*t*b[1]+t*t*c[1]]}))})()
  const titikJ=Array.from({length:40},(_,i)=>jembatan.di(jembatan.panjang*i/39))
  const diBukit=(x,z)=>hypot(x-PUSAT[0],z-PUSAT[1])<bukit.batas(atan2(z-PUSAT[1],x-PUSAT[0]))*.97
  const tanah=(x,z)=>{
    let y=-9
    if(diBukit(x,z))y=T(x,z)
    if(hypot(x-DX,z-DZ)<dermaga.batas(atan2(z-DZ,x-DX))*.97)y=max(y,YJ+.05)
    for(const q of titikJ)if(hypot(q.x-x,q.z-z)<.6)y=max(y,q.y)
    return y
  }

  // Bangku bertingkat untuk lentera yang menunggu ------------------------------------------------------------------
  R.di({x:A(0,5.45)[0],z:A(0,5.45)[1],y:YB-.03,ry:PA},r=>{r.pasang('kayu',papan(4.05,.62,.08,{biji:61}),{y:.24});for(const x of [-1.6,0,1.6])r.pasang('kayuGelap',kotak(.12,.26,.5,{r:.02}),{x})})
  R.di({x:A(0,4.76)[0],z:A(0,4.76)[1],y:YB-.03,ry:PA},r=>{r.pasang('kayu',papan(4.05,.6,.08,{biji:62}),{y:.86});for(const x of [-1.6,0,1.6])r.pasang('kayuGelap',kotak(.12,.88,.46,{r:.02}),{x})})
  // Panggung kecil tempat Kila berdiri supaya bisa melihat ke atas bangku.
  R.di({x:A(-2.1,3.0)[0],z:A(-2.1,3.0)[1],y:YB-.04,ry:PA},r=>{r.pasang('kayu',kotak(1.15,.66,1.05,{r:.05}),{warna:'#a9714a'});r.pasang('kayuGelap',kotak(1.25,.09,1.15,{r:.03}),{y:.64});r.pasang('mainan',pahat(titikBintang(.2,8),.03,{r:.006}),{y:.34,z:.54,warna:'#ffd070'})})
  // Jalan batu dari depan tenda, menembus tenda, turun tangga, sampai ke gerbang dan jembatan.
  p.tangga(R,{x:-.9,z:-5.42,y:YJ-.06,ry:PI,anak:7,lebar:1.7,tinggi:.17,dalam:.3,bahan:'batu',warna:'#a99f97'})
  const lintas=buatJalur([aA(-1.2,3.2,0),aA(0,2.6,0),aA(0,0,0),[-1.05,0,-2.6],[-.9,0,-3.4],[-.9,0,-5.6],[.9,0,-6.4],bB(0,-1.6),bB(0,0),bB(-1.6,1.1),bB(-2.9,1.9)])
  for(let i=0;i<30;i++){const q=lintas.di((i+.5)*lintas.panjang/30);if(q.z<-3&&q.z>-5.6||q.z<2&&q.z>-2.6)continue;const g=i*2.3;R.pasang('batu',batu(.36,{biji:i%6+2,rincian:1,pipih:.24}),{x:q.x+.16*sin(g),z:q.z+.12*cos(g*1.7),y:T(q.x,q.z)-.035,ry:g,warna:['#b7aba2','#a2968f','#c4b6a6'][i%3]})}

  // Gerbang pawai --------------------------------------------------------------------------------------------------
  const gerbang={x:GX,z:GZ,y:T(GX,GZ)-.03,ry:PHI}
  R.di(gerbang,r=>{
    for(const s of [-1,1]){r.pasang('batu',tabung(.26,.22,.26,{sisi:12}),{x:s*1.05});r.pasang('kayuGelap',tabung(.1,.085,2.35,{sisi:10}),{x:s*1.05});r.pasang('kuningan',bola(.12,{sisi:12}),{x:s*1.05,y:3.15});r.pasang('kayu',balok(.6,.09,.09),{x:s*.83,y:1.88,rz:s*.75})}
    r.pasang('kayuGelap',balok(2.6,.16,.18),{y:2.2});r.pasang('kayu',papan(2.2,.92,.1,{biji:77}).rotateX(PI/2),{y:2.8,z:-.05});for(const y of [2.3,3.2])r.pasang('kuningan',balok(2.26,.05,.1),{y})
    r.pasang('mainan',kotak(.98,.74,.06,{r:.05}),{x:.5,y:2.39,z:.07,warna:'#fff3d9'})
  })
  // Dermaga kargo di ujung jembatan, dengan derek dan peti.
  R.di({x:DX,z:DZ,y:YJ+.05,ry:PHI},r=>{
    for(let i=0;i<9;i++)r.pasang('kayuTua',papan(3.6,.42,.09,{biji:i+410}),{x:-1.2+i*.45,z:.2,ry:PI/2})
    p.krat(r,{x:-.6,z:-1.9,s:1.1});p.krat(r,{x:.5,z:-2.1,s:1.0,ry:.2});p.krat(r,{x:-.1,z:-1.95,y:.86,s:.85,ry:-.2});p.tong(r,{x:1.6,z:-1.8});p.tong(r,{x:2.1,z:-1.2,s:.9})
    r.pasang('besi',balok(.3,4.2,.3),{x:2.6,z:-.2});r.pasang('besi',balok(4.0,.22,.24),{x:1.1,z:-.2,y:4.15,warna:'#b8573c'});r.pasang('besi',tabung(.03,.03,2.2,{sisi:6,r:0}),{x:-.6,z:-.2,y:1.95});r.pasang('kuningan',cincin(.14,.04,{sisi:14,ruas:6}).rotateX(PI/2),{x:-.6,z:-.2,y:1.86})
  })
  p.pohon(R,{x:-6.4,z:-3.8,y:T(-6.4,-3.8),s:1.7,biji:4,jenis:'cemara'});p.pohon(R,{x:-7.6,z:-2.2,y:T(-7.6,-2.2),s:1.25,biji:7,jenis:'cemara'});p.pohon(R,{x:6.9,z:1.2,y:T(6.9,1.2),s:1.35,biji:3})
  p.batuan(R,{x:-4.6,z:-3.9,y:T(-4.6,-3.9),jumlah:4,besar:.7,biji:8});p.batuan(R,{x:B(3.9,1.2)[0],z:B(3.9,1.2)[1],y:YJ,jumlah:4,besar:.75,biji:14});p.batuan(R,{x:-3.4,z:8.4,jumlah:6,besar:1,biji:25})
  {const [a,b]=A(3.9,1.4),[c,d]=A(4.5,2.1);p.krat(R,{x:a,z:b,y:T(a,b),ry:.9,s:.85});p.tong(R,{x:c,z:d,y:T(c,d),s:.85})}
  const jalurGantung=jembatanGantungan(R,jembatan)
  const tiang=[p.tiangLentera(R,{x:B(-3.9,.5)[0],z:B(-3.9,.5)[1],y:YJ-.02,ry:PHI,tinggi:2.6,nyala:null}),p.tiangLentera(R,{x:B(5.4,8.0)[0],z:B(5.4,8.0)[1],y:YJ,ry:PHI+PI,tinggi:2.6,nyala:null})]
  R.jadi(M.adegan,{nama:'bukit'})
  kejauhan(M,{selesai,tanpa:['bukit'],letak:{mercusuar:[-25,-32],stasiun:[15,-38,2.2],harta:[-40,-6,1.5],kota:[40,4,1.8]},bayang:false})
  // Kapal kargo gelap menunggu di balik dermaga.
  const L=perakit(M,{ao:false}),[SX,SZ]=B(12,17)
  L.di({x:SX,z:SZ,y:-.4,ry:PHI+.25},r=>{
    r.pasang('cat',pahat([[-5.6,2.6],[-4.8,0],[4.6,0],[6.4,3.2],[4.9,2.7]],3.4,{r:.12}),{warna:'#7c3f3a'});r.pasang('cat',balok(9.6,.18,3.5),{y:2.5,x:-.3,warna:'#d8c9ac'})
    r.pasang('cat',balok(2.4,1.7,2.4),{x:-3.6,y:2.6,warna:'#e6d8bd'});r.pasang('cat',balok(2.8,.2,2.8),{x:-3.6,y:4.3,warna:'#3b7f86'});r.pasang('cat',tabung(.5,.42,1.7,{sisi:14}),{x:-4.3,y:4.4,warna:'#c9593c'})
    for(let i=0;i<3;i++)r.pasang('mainan',balok(1.3,1.0,1.9),{x:-1.0+i*1.5,y:2.65,warna:['#3f8f95','#d99a3a','#b9523c'][i]})
    for(const x of [-.4,3.4])r.pasang('besi',tabung(.1,.07,4.2,{sisi:7,r:0}),{x,y:2.6})
  })
  L.jadi(M.adegan,{nama:'kapal kargo',bayang:false})

  // Tenda besar, tali lentera, dan tenda kecil yang ikut bergoyang ---------------------------------------------------
  const tenda=tendaBesar(M,{H})
  tenda.g.rotation.order='YXZ';tenda.g.rotation.y=PA;tenda.g.position.set(TENDA[0],YB,TENDA[1]);M.adegan.add(tenda.g)
  const alas=perakit(M,{ao:false})
  alas.pasang('kain',pahat(titikBintang(1.5,8),.03,{r:.008,rebah:true}),{y:.01,warna:'#b8452f'});alas.pasang('kain',pahat(titikBintang(.9,8),.03,{r:.008,rebah:true}),{y:.03,warna:'#f0cf8a'})
  alas.jadi(tenda.g,{nama:'alas tenda'})
  const hangat=buatPendar(M,{jari:2.1,warna:'#ff9d45',kuat:0,pola:'bulat'});hangat.rotation.x=-PI/2;hangat.position.set(0,.09,0);tenda.g.add(hangat)
  const kecil=[[...A(-5.2,-.6),1.75,'#3f9aa0',.5],[...A(-6.3,2.0),1.45,'#d9a64a',1.4],[...A(5.7,3.2),1.5,'#c95540',2.3]].map(([x,z,s,w,ry])=>{const g=new Group(),r=perakit(M,{ao:false});r.pasang('kain',p.tendaKecil(),{s,ry,warna:w});r.pasang('kayuTua',tabung(.05,.035,1.5*s,{sisi:6,r:0}));r.pasang('mainan',pahat([[0,0],[.42,.09],[0,.2]],.015,{r:0}),{y:1.28*s,warna:'#f4dca8'});r.jadi(g,{nama:'tenda kecil',diam:false});g.position.set(x,T(x,z)-.05,z);M.adegan.add(g);return g})
  const talinya=buatTali(M,10,{r:.013,warna:'#ffe9c0',nama:'tali lentera'}),kait=[],daun=daunTerbang(M)
  const suluhTenda=buatSuluh(M,{induk:tenda.puncak,di:[0,.5,1.5],warna:'#ffb469',kuat:26,jarak:9.5,nyala:.3}),[LX,LZ]=B(.6,4.6),suluhLaut=buatSuluh(M,{di:[LX,2.7,LZ],warna:'#ffb469',kuat:26,jarak:10,nyala:0})
  const [PX,PZ]=A(2.78,4.5),[MX,MZ]=A(-2.78,4.5),gTambah=gerbangTanda(M,{x:PX,y:T(PX,PZ)-.04,z:PZ,ry:PA-.12,plus:true}),gKurang=gerbangTanda(M,{x:MX,y:T(MX,MZ)-.04,z:MZ,ry:PA+.12,plus:false})

  // Papan di gerbang pawai: tanda yang berbalik, angka, dan titik lampu sebanyak angkanya ------------------------------
  const cakram=new Group(),C1=perakit(M,{ao:false}),poros=new Group()
  tandaKayu(C1,{plus:true,r:.33});tandaKayu(C1,{plus:false,r:.33,ry:PI,z:-.02});C1.jadi(cakram,{nama:'papan tanda',diam:false})
  poros.position.set(gerbang.x,gerbang.y,gerbang.z);poros.rotation.y=PHI;M.adegan.add(poros)
  cakram.position.set(-.55,2.78,.16);poros.add(cakram)
  const bilangan=M.angka.tulisan('1',{tinggi:.56,warna:'#20384a'});bilangan.position.set(.32,2.76,.14);poros.add(bilangan)
  const biji=deretLampu(M,{geometri:bola(.075,{sisi:10}),letak:[0,1,2].map(i=>({x:.74,y:2.97-i*.21,z:.16})),halo:.2,kuat:.35,terang:2.2,induk:poros,nama:'biji angka'})
  const palang=new Group(),PL=perakit(M,{ao:false});PL.pasang('mainan',kotak(1.95,.11,.07,{r:.02}).translate(.93,-.055,0),{warna:'#f4ead2'});for(let i=0;i<3;i++)PL.pasang('mainan',kotak(.24,.115,.075,{r:.01}).translate(.45+i*.55,-.0575,0),{warna:'#d8553c'});PL.jadi(palang,{nama:'palang',diam:false});palang.position.set(-.98,.78,.14);poros.add(palang)
  const bendera=new Group(),BD=perakit(M,{ao:false});BD.pasang('kayu',tabung(.05,.04,1.75,{sisi:8,r:0}));BD.pasang('kuningan',bola(.07,{sisi:10}),{y:1.74});BD.pasang('mainan',pahat([[0,0],[.86,.3],[0,.6]],.035,{r:.01}),{x:.05,y:1.08,warna:'#2f9a78'});BD.pasang('mainan',pahat(titikBintang(.11,8),.05,{r:0}),{x:.3,y:1.38,warna:'#fff3d9'});BD.pasang('batu',tabung(.2,.17,.14,{sisi:10}))
  BD.jadi(bendera,{nama:'bendera jalan',diam:false});const [BX,BZ]=B(-2.55,-.75);bendera.position.set(BX,T(BX,BZ)-.03,BZ);bendera.rotation.y=PHI;M.adegan.add(bendera)

  // Gantungan jembatan: gelang kuningan yang kosong dan gelap sampai lentera datang. Satu susunan untuk tiap jumlah.
  const gantungan={}
  for(const m of [4,7]){
    const letak=Array.from({length:m},(_,i)=>{const q=jalurGantung.gantung(i,m);return {x:q.x,y:q.y-.5,z:q.z,ry:PHI}}),K=perakit(M,{ao:false}),g=new Group()
    for(const l of letak){K.pasang('kuningan',cincin(.5,.03,{sisi:24,ruas:5}).rotateX(PI/2),l);K.pasang('kuningan',tabung(.013,.013,.1,{sisi:5,r:0}),{...l,y:l.y+.48})}
    K.jadi(g,{nama:'gelang gantungan',diam:false});M.adegan.add(g)
    gantungan[m]={g,letak,sinar:deretLampu(M,{geometri:cincin(.5,.036,{sisi:24,ruas:5}).rotateX(PI/2),letak,halo:0,terang:1.7,induk:g,nama:'gelang menyala'})}
  }
  const tampilGantungan=m=>{for(const [k,v] of Object.entries(gantungan))v.g.visible=+k===m;return gantungan[m]}
  const slotJembatan=(i,m)=>{
    if(i<m){const q=gantungan[m].letak[i];return [q.x,q.y-.41,q.z,40]}
    // Yang tidak kebagian gantungan menunggu di papan jembatan, dekat pangkalnya.
    const j=i-m,q=jembatan.arah(jembatan.panjang*(.07+.075*floor(j/2))),v=new Vector3(0,0,(j%2?1:-1)*.3).applyAxisAngle(new Vector3(0,1,0),q.ry);return [q.p.x+v.x,q.p.y,q.p.z+v.z,40]
  }
  const slotBarisan=i=>{const [x,z]=B((i%2-.5)*.7,-.95-floor(i/2)*.68);return [x,T(x,z)-.01,z,40]}
  const slotGerbang=i=>{const [x,z]=B(2.5+(i%2)*.68,.75-floor(i/2)*.64);return [x,T(x,z)-.01,z,40]}

  // Pajangan antar babak ------------------------------------------------------------------------------------------
  const pajangan=buatPajangan(M),benda=id=>({rupa:'lentera',id,warna:warna[semua.indexOf(id)%7]})
  let varian=0,sekarang=-.5,hembus=1
  const angkatDari=(n,t)=>n<t?(n-t)/t:.36*(n-t)
  function lampuTenda(n,detik=0){tenda.nyala(n/10);const k=.12+.88*n/10;detik?suluhTenda.atur(k,{detik}):suluhTenda.pasang(k)}
  function tampilTenda(diTenda,diBangku){
    pajangan.isi('tenda',diTenda.map((id,i)=>[benda(id),[...kelompok(i),0,UKUR]]),tenda.puncak)
    pajangan.isi('rak',diBangku.map((id,i)=>[benda(id),[...diRak(i),UKUR]]))
    kait.length=0;pajangan.ambil('tenda').forEach((g,i)=>{kait[i]=g})
    lampuTenda(diTenda.length)
  }
  function tampilPawai(baris,sisa,jemb,m){
    pajangan.isi('pawai',[...baris.map((id,i)=>[benda(id),[...slotBarisan(i),1.35]]),...sisa.map((id,i)=>[benda(id),[...slotGerbang(i),1.35]]),...jemb.map((id,i)=>[benda(id),[...slotJembatan(i,m),1.35]])])
    pajangan.kosongkan('tenda','rak');kait.length=0
  }
  const isiDari=(b,w)=>Object.entries(b||{}).filter(([,[x]])=>x===w).sort((a,c)=>a[1][1]-c[1][1]).map(([id])=>id)
  function angkat(u,awal){
    const a=sekarang
    if(awal||abs(a-u)<1e-4){M.gerak.hentikan(tenda.g);sekarang=u;tenda.atur(u);return 0}
    M.gerak.dari(1.05,k=>{sekarang=a+(u-a)*k;tenda.atur(max(-1,sekarang))},{ease:'lenting',atas:tenda.g})
    return .95
  }
  const aturPapan=(tanda,n,awal)=>{
    bilangan.ganti(String(n));for(let i=0;i<3;i++)biji.atur(i,i<n?1:0,{detik:awal?0:.3})
    const ke=tanda==='−'?PI:0,a=cakram.rotation.y
    if(awal){M.gerak.hentikan(cakram);cakram.rotation.y=ke}
    else if(abs(ke-a)>.01)M.gerak.dari(.5,k=>{cakram.rotation.y=a+(ke-a)*k},{ease:'lenting',atas:cakram})
  }
  const bukaPalang=(n,detik)=>{const a=palang.rotation.z,b=1.35*n;if(!detik){palang.rotation.z=b;return}M.gerak.dari(detik,k=>{palang.rotation.z=a+(b-a)*k},{ease:'pantul',atas:palang})}
  const lampuTiang=deretLampu(M,{geometri:kacaLentera(),letak:tiang.map(q=>({x:q.x,y:q.y-.2,z:q.z})),halo:1.1,kuat:.5,terang:2.6,lantai:[0,-2.0,2.2],nama:'lampu dermaga'})
  const dekatGerbang=new Vector3(...bB(.4,-1.5,YJ+2.1)),diJembatan=new Vector3(LX,2.7,LZ)
  const cahayaJembatan=(n,m,detik)=>{
    for(let i=0;i<m;i++)gantungan[m].sinar.atur(i,i<n?1:0,{detik,tunda:detik?i*.06:0})
    // Suluh ini menemani rombongan: di dekat gerbang selama menunggu, lalu ikut sampai ke jembatan.
    const c=suluhLaut.cahaya,ke=n?diJembatan:dekatGerbang,k=n?min(1,.35+n/8):.6
    if(!detik){c?.position.copy(ke);suluhLaut.pasang(k);return}
    suluhLaut.atur(k,{detik:.6});if(c){const a=c.position.clone();M.gerak.dari(.7,q=>c.position.lerpVectors(a,ke,q),{atas:c.position})}
  }

  // Hiasan ----------------------------------------------------------------------------------------------------------
  const rel=Array.from({length:60},(_,i)=>lintas.di(lintas.panjang*i/59)),dekatJalan=(x,z)=>rel.reduce((d,q)=>min(d,hypot(q.x-x,q.z-z)),9)
  const boleh=(x,z)=>{const a=x*cos(PA)-z*sin(PA),b=x*sin(PA)+z*cos(PA);return diBukit(x,z)&&hypot(x-TENDA[0],z-TENDA[1])>2.5&&dekatJalan(x,z)>.62&&!(abs(a)<2.3&&b>4.3&&b<5.9)&&!(abs(abs(a)-2.78)<.7&&b>4.1&&b<5.8)&&!(abs(a+2.1)<.75&&abs(b-3)<.7)}
  M.adegan.add(rumput(M,{jumlah:1150,luas:[-10,-13,10,7.5],tinggi:tanah,boleh,besar:.95,warna:['#7f9f4a','#93b055','#a9b565','#86a552']}),bunga(M,{jumlah:52,luas:[-8,-3,8,7],tinggi:tanah,boleh}),
    tabur(M,{geometri:batu(.1,{biji:2,rincian:0,pipih:.6,datar:true}),bahan:M.bahan('batu',{warna:'#ffffff'}),jumlah:110,biji:2,bayang:false,nama:'kerikil',letak(r){const x=r.antara(-9,9),z=r.antara(-12,7);return diBukit(x,z)&&dekatJalan(x,z)<.8?{x,z,y:T(x,z)-.01,s:r.antara(.4,1.2),ry:r.antara(0,6),warna:r.pilih(['#8d8078','#a79683','#766d6c'])}:null}}))
  const pA=new Vector3(),pB=new Vector3()
  M.ambien(t=>{
    const m=(sekarang>0?.045:.014)*hembus
    tenda.g.rotation.z=m*(sin(t*1.3)+.35*sin(t*2.9));tenda.g.rotation.x=m*.7*sin(t*1.05+1)
    tenda.g.position.y=YB+(sekarang>0?.05*sin(t*1.8):0)
    kecil.forEach((g,i)=>{g.rotation.z=.04*hembus*sin(t*1.7+i*1.4)+.02*sin(t*3.9+i);g.rotation.x=.03*hembus*sin(t*2+i*2)})
    // Tali hanya terpasang selama lenteranya masih di tempatnya di atas tenda.
    for(let i=0;i<10;i++){
      const g=kait[i]
      if(!g){talinya.atur(i);continue}
      const [x,y,z]=kelompok(i);tenda.puncak.localToWorld(pA.set(x,y,z));g.getWorldPosition(pB)
      if(pA.distanceTo(pB)>.5){talinya.atur(i);continue}
      tenda.g.localToWorld(tenda.titikAtap(PI/2-(i%5-2)*.36,i<5?.66:.4,pA));pB.y+=.02;talinya.atur(i,pB,pA)
    }
  })

  /** Tenda sudah ditopang tiang, pintunya terbuka. Lenteranya boleh pergi. */
  function tendaBerdiri(detik){
    if(!detik){tenda.tiang(1);tenda.pintu(1);hangat.material.uniforms.uKuat.value=.9;return}
    M.gerak.dari(.6,k=>tenda.tiang(k),{ease:'lenting',atas:tenda.puncak})
  }
  function tata({varian:v}){
    varian=((v%3)+3)%3
    const {awal:n,tegak:t,jembatan:m}=angka[varian]
    tenda.pintu(0);tenda.tiang(0);hangat.material.uniforms.uKuat.value=0
    tampilTenda(semua.slice(0,n),semua.slice(n));angkat(angkatDari(n,t),true)
    pajangan.kosongkan('pawai');tampilGantungan(m);cahayaJembatan(0,m,0);bukaPalang(0);aturPapan('+',1,true)
    lampuTiang.pasang(0,1);lampuTiang.pasang(1,sudah?1:0)
    hembus=1;daun.kuat(1)
  }
  tata({varian:0})
  return {
    rona:'malam',pasca:{pajanan:1.12,mekar:.24},suasana:'teluk',lantai:'kain',tanah,
    teduh:{pusat:new Vector3(0,2,-2),jari:12},
    titik:{
      bukit:{di:aA(-4.3,3.9),hadap:50,nama:'tenda besar',tera:[...aA(-5.35,3.2),52],
        kamera:{putar:30,angkat:8,dekat:6.5,titik:[aA(.4,0,YB+3.6),aA(1.2,2.2)],tegak:{putar:22,angkat:9},rebah:{putar:26,angkat:8}}},
      jalan:{di:bB(-2.1,-2.3,YJ),hadap:20,nama:'gerbang pawai',tera:[...bB(-3.1,-1.9,YJ),24],lantai:'batu',
        kamera:{putar:40,angkat:20,dekat:8,titik:[bB(0,0,3.6),bB(1.6,4,1.4)],jelajah:{tegak:{putar:28,angkat:36},rebah:{putar:18,angkat:32}}},
        ikut:{putar:62,angkat:26,jarak:8.5},
        tanda:{titik:[[-22,.6,-14],[-22,15,-14],[-22,6,-9]],putar:78,angkat:5}}
    },
    jalan:[['bukit','jalan',[aA(-3.4,3.0),aA(-.7,2.7),aA(0,1.6),[-1.05,YB,-2.5],[-.9,YB,-3.3],[-.9,YJ+.05,-5.6],[.4,YJ,-6.1]]]],
    tata,
    peran:{
      'E03/tenda':{kila:[...aA(-2.1,3.0,YB+.7),46],tera:false},
      'E03/tenda:tutup':{kila:[...aA(-1.25,6.25),96],tera:[...aA(-2.25,6.0),88]},
      'E03/2':{kila:[...aA(-1.0,3.3),150],tera:[...aA(-2.2,3.6),150]},
      'E03/pawai':{kila:[...bB(-2.0,-2.6,YJ),30],tera:[...bB(-2.95,-2.2,YJ),34]},
      'E03/pawai:tutup':{kila:[...bB(-2.4,.35,YJ),-150],tera:[...bB(-3.25,-.1,YJ),-150]}
    },
    babak:{
      'E03/tenda'({varian:v}){
        const t=angka[((v%3)+3)%3].tegak
        pajangan.kosongkan('tenda','rak');kait.length=0
        M.gerak.hentikan(tenda.g);tenda.g.rotation.set(0,PA,0);tenda.g.position.y=YB;tenda.atur(0);sekarang=0;tenda.g.updateMatrixWorld(true)
        const dunia=i=>{const [x,y,z]=kelompok(i);const [a,b]=A(x,z);return [TENDA[0]+a,YB+H+y,TENDA[1]+b,28]}
        return {
          kamera:{putar:32,angkat:14,wadah:['rak','tambah','kurang','pintu'],titik:[aA(-3.25,4.8),aA(3.25,4.8),aA(0,0,YB+H+2.1),aA(0,5.7)],tegak:{putar:31,angkat:15},rebah:{putar:35,angkat:12}},
          wadah:{rak:{slot:i=>diRak(i),soket:false,skala:UKUR},tenda:{slot:dunia,soket:false,skala:UKUR}},
          alat:{tambah:{di:aA(2.78,5.15,YB-.02),ry:28,skala:1.25,warna:'#1f8f86'},kurang:{di:aA(-2.78,5.15,YB-.02),ry:28,skala:1.25,warna:'#d8613c'},pintu:{di:aA(1.85,2.6,YB-.02),ry:12,skala:1.75}},
          pasang(P){
            P.ikut('tenda',tenda.puncak)
            return {
              tampil(r,{awal,baca,kejadian,s}){
                kait.length=0;for(const id of r.isi('tenda')){const g=P.benda(id);if(g)kait[s.b[id][1]]=g.g||g}
                lampuTenda(baca.lentera,awal?0:.6)
                if(!awal)for(const k of kejadian||[])if(k.alat==='tambah')gTambah.lonjak();else if(k.alat==='kurang')gKurang.lonjak()
                if(baca.pintu){
                  if(awal){tendaBerdiri(0);return 0}
                  M.bunyi?.('layar',{kuat:.8});M.gerak.dari(1.0,k=>{tenda.pintu(k);hangat.material.uniforms.uKuat.value=.9*k},{ease:'keluar',atas:hangat})
                  return 1.1
                }
                const u=angkatDari(baca.lentera,t)
                if(!awal&&u!==sekarang)M.bunyi?.('layar',{kuat:.5})
                return angkat(u,awal)
              },
              async beres(){tendaBerdiri(1);M.bunyi?.('letak',{bahan:'kayu'});await M.gerak.jeda(.55);M.percik(new Vector3(TENDA[0],YB+H+.9,TENDA[1]),{jenis:'bintang',jumlah:14})}
            }
          }
        }
      },
      'E03/pawai'({varian:v}){
        const m=angka[((v%3)+3)%3].jembatan
        pajangan.kosongkan('pawai','tenda','rak');kait.length=0;tampilGantungan(m);tendaBerdiri(0);angkat(0,true)
        const [tx,tz]=B(-1.55,-1.0),[rx,rz]=B(1.7,-1.0)
        return {
          kamera:{putar:38,angkat:42,wadah:['tanda','banyak','jalan'],titik:[bB(-3.0,-2.0,YJ),bB(3.1,-1.4,YJ),bB(0,-3.1,YJ),bB(0,0,YJ+3.3),bB(3.4,8.0,3.7)],tegak:{putar:38,angkat:43},rebah:{putar:30,angkat:34}},
          wadah:{tenda:{slot:slotBarisan,soket:false,skala:1.35},gerbang:{slot:slotGerbang,soket:false,skala:1.35},jembatan:{slot:i=>slotJembatan(i,m),soket:false,skala:1.35}},
          alat:{tanda:{di:[tx,T(tx,tz)-.02,tz],ry:40,skala:1.6},banyak:{di:[rx,T(rx,rz)-.02,rz],ry:40,skala:1.15,tombol:false},jalan:{di:[BX,T(BX,BZ)+.55,BZ],sembunyi:true,skala:1.7}},
          pasang(P){
            let lalu=0
            return {
              tampil(r,{awal,baca}){
                const datang=baca.datang
                aturPapan(baca.tanda,baca.banyak,awal);cahayaJembatan(min(datang,m),m,awal?0:.4);bukaPalang(datang?1:0,awal?0:.5)
                if(!datang&&!awal)for(const id of baca.siap||[]){const g=P.benda(id);if(g)M.gerak.goyang(g.g||g,{kuat:.16,kali:3,detik:.7})}
                if(!awal&&datang!==lalu)M.bunyi?.(datang?'nyala':'padam')
                lalu=datang
                return awal?0:datang?.9:.45
              },
              async beres(){for(let i=0;i<m;i++)M.gerak.jeda(i*.09).then(()=>gantungan[m].sinar.denyut(i));lampuTiang.atur(1,1,{detik:.5,tunda:.4});await M.gerak.jeda(.7)}
            }
          }
        }
      }
    },
    tuntas(k,{langsung,varian:v=0,keadaan}){
      varian=((v%3)+3)%3
      const nama=k.split('/')[1],b=keadaan?.b,{tegak:n,jembatan:m}=angka[varian]
      if(nama==='tenda'){
        const a=b?isiDari(b,'tenda'):semua.slice(0,n),c=b?isiDari(b,'rak'):semua.slice(n)
        angkat(0,true);tendaBerdiri(0)
        if(langsung){tampilPawai(a,c,[],m);lampuTenda(4)}else tampilTenda(a,c)
      }
      if(nama==='pawai'){
        const a=b?isiDari(b,'jembatan'):semua.slice(0,m),c=b?isiDari(b,'gerbang'):semua.slice(m)
        tampilPawai([],c,a,m);cahayaJembatan(m,m,0);bukaPalang(1);lampuTiang.pasang(0,1);lampuTiang.pasang(1,1);lampuTenda(4)
        if(langsung)aturPapan(m<n?'−':'+',abs(m-n),true)
      }
    },
    adegan:{
      async 'E03/buka:0'(){
        hembus=3.2;daun.kuat(2.6)
        M.kam.bingkai([aA(-5.6,3.2),aA(2.9,4),aA(0,0,YB+5.2),aA(0,5.6,YB-1)],{putar:40,angkat:7,longgar:1.03,tegak:{putar:40,angkat:7},rebah:{putar:36,angkat:7}},true)
        M.bunyi?.('layar');await M.gerak.jeda(1.1)
      },
      async 'E03/buka:1'({tokoh}){
        M.kam.bingkai([aA(-6.0,3.2),aA(-3.3,4),aA(-4.6,3.6,YB+2.3)],{putar:46,angkat:6,longgar:1.15,tegak:{putar:48,angkat:6},rebah:{putar:44,angkat:6}})
        tokoh.kila.aturCahaya(.55);tokoh.kila.kedipkan(3)
        await M.gerak.jeda(.7)
      },
      async 'E03/buka:2'({tokoh}){
        // Tera berdiri di sisi datangnya angin. Nyala Kila tenang lagi.
        tokoh.tera.jalan([new Vector3(...aA(-5.25,4.0))],{cepat:1.8}).then(()=>{tokoh.kila.aturCahaya(1.15);tokoh.tera.aturHadap(PA+1.0)})
        hembus=1.8;daun.kuat(1.6)
        await M.gerak.jeda(1.2)
      },
      async 'E03/buka:3'(){
        M.kam.bingkai([aA(-3.0,4.6),aA(3.0,4.6),aA(0,0,YB+4.7)],{putar:26,angkat:9,longgar:1.04,tegak:{putar:26,angkat:10},rebah:{putar:22,angkat:8}})
        for(const g of pajangan.ambil('tenda'))M.gerak.goyang(g,{kuat:.22,kali:4,detik:1.6,sumbu:'z'})
        hembus=1.2;daun.kuat(1)
        await M.gerak.jeda(.8)
      },
      async 'E03/tenda:tutup:0'({tokoh}){
        // Tiang sudah menopang tenda, jadi para lentera terbang beriringan ke balik bukit.
        M.kam.bingkai([aA(-2.9,6),aA(2.4,1.4),aA(0,0,YB+5.7)],{putar:28,angkat:6,longgar:1.03,tegak:{putar:28,angkat:6},rebah:{putar:24,angkat:5}})
        const a=pajangan.ambil('tenda').slice(),c=pajangan.ambil('rak').slice()
        for(const t of [tokoh.kila,tokoh.tera])t.lihat(new Vector3(0,YB+4,-.4))
        await M.gerak.jeda(.7)
        kait.length=0
        const terbang=(g,[x,y,z],i)=>{M.adegan.attach(g);return M.gerak.lompat(g,new Vector3(x,y,z),{tinggi:2.6,detik:2.2,tunda:i*.16})}
        Promise.all([...a.map((g,i)=>terbang(g,slotBarisan(i),i)),...c.map((g,i)=>terbang(g,slotGerbang(i),a.length+i))]).then(()=>{lampuTenda(4,.6)})
        await M.gerak.jeda(1.2)
      },
      async 'E03/pawai:tutup:0'(){
        // Dari sisi laut: barisan lampu dan bayangannya di air, tenda menyala di puncak bukit.
        const q=gantungan[angka[varian].jembatan].letak
        M.kam.bingkai([...q.map(l=>[l.x,l.y+.4,l.z]),[q[0].x,-1.6,q[0].z],[0,YB+3.6,-.4]],{putar:-138,angkat:7,longgar:1.2,tegak:{putar:-141,angkat:7},rebah:{putar:-136,angkat:6,longgar:1.1}})
        await M.gerak.jeda(1.1)
      },
      async 'E03/tutup:0'({tokoh}){
        // Kila berjalan di bawah barisan lentera, tidak menoleh ke belakang.
        const J=f=>jembatan.di(jembatan.panjang*f),{kila,tera}=tokoh
        kila.taruh(J(.05),PHI+PI);tera.taruh(new Vector3(...bB(-3.0,1.2,YJ)),PHI+PI)
        kila.aturCahaya(1.35);daun.kuat(1.8)
        M.kam.ikuti(kila,{putar:-120,angkat:9,jarak:8.5,naik:1.2,tegak:{putar:-126,angkat:9,jarak:10},rebah:{putar:-116,angkat:8,jarak:8}},true)
        kila.jalan([.2,.35,.5,.65,.8,.94].map(J),{cepat:1.9});M.gerak.jeda(.7).then(()=>tera.jalan([.08,.22,.38,.55,.7,.84].map(J),{cepat:1.9}))
        await M.gerak.jeda(1.6)
      },
      async 'E03/tutup:1'({tokoh}){
        const J=f=>jembatan.di(jembatan.panjang*f),[a,b]=B(6.6,10.4)
        tokoh.kila.hentikanJalan?.();tokoh.tera.hentikanJalan?.()
        tokoh.kila.taruh(J(.97),PHI-1.2);tokoh.tera.taruh(new Vector3(...bB(5.2,9.3,YJ+.05)),PHI-.9)
        M.kam.bingkai([[a-2,YJ,b+1.4],[a+2.4,YJ,b-1],[a,YJ+4.4,b],[a,-.4,b+2]],{putar:20,angkat:9,longgar:1.05,tegak:{putar:14,angkat:10},rebah:{putar:20,angkat:8}},true)
        for(let i=0;i<3;i++)M.gerak.jeda(.25+i*.5).then(()=>{M.kam.hentak(.05);M.bunyi?.('ketuk',{bahan:'logam',kuat:.7});M.percik(new Vector3(a,YJ+.15,b+.6),{jenis:'debu',jumlah:8,sebar:1.2})})
        await M.gerak.jeda(.9)
      },
      async 'E03/tutup:3'({tokoh}){
        const [a,b]=B(4.5,8.9)
        M.kam.bingkai([[a-1.2,YJ,b+.6],[a+1.4,YJ,b-.6],[a,YJ+2.5,b]],{putar:36,angkat:9,longgar:1.25,tegak:{putar:34,angkat:9},rebah:{putar:32,angkat:8}})
        tokoh.kila.aturCahaya(1.5)
        await M.gerak.jeda(.5)
      }
    },
    sentuhan:[
      ...kecil.map(g=>({di:[g.position.x,g.position.y+.9,g.position.z],jari:1,bunyi:'layar',saat:()=>M.gerak.goyang(g,{kuat:.16,kali:4,detik:1.2,sumbu:'z'})})),
      ...tiang.map((q,i)=>({di:q,jari:.5,bunyi:'ketuk',saat:()=>lampuTiang.denyut(i)}))
    ],
    uji:{tenda,angkat,tampilPawai}
  }
}
