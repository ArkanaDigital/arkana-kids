// Pelabuhan seratus gulung di sore keemasan. Tiga lift kayu memanjat tebing es, dan katrol besar menunggu satu bal.
import {Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,papan,tabung,cincin,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,tabur} from '../../mesin/hias.mjs'
import {angka} from '../e11.mjs'
import {kerangka,bertiga,langitCincin,busurCincin,kejauhan,perakitBeku,bongkahan,kios,rusuk,gugusKristal,deretLampu,pasangPeluncur,iringan,
  papanAngka,kumpulan,urutJenis,rupaPelabuhan} from '../dunia.mjs'

const {PI,abs,max,min,floor,sin,cos}=Math,rad=PI/180
// V tempat merapikan, W ketiga lift, X katrol. LT tinggi lift untuk tiap gulung.
const YB=.5,LT=.042,PV=16,V=kerangka(PV,-6.6,1),PW=-14,W=kerangka(PW,6,-3.4),X=(r,d,y)=>W(r+6.8,d-.2,y)
const y0=b=>YB+.06+b*.42,dV=b=>-2.1+b*.5,dX=b=>-2.9+b*.5,poros=j=>(j-1)*1.55,Y0=YB+.04,YK=4.35
const TV=bertiga(V,PV,.3,-4.7,YB),TW=bertiga(W,PW,3.2,-4.6,YB),v3=a=>new Vector3(a[0],a[1],a[2])
const LIFT=['pendek','sedang','panjang'],BIRU=['#2f86f0','#57b4e8']

/** Gulung di undakan belakang, delapan sebaris. Ikat di undakan depan. */
function diMeja(i,r,id){
  const rol=k=>k<24?V((k%8-3.5)*.54,dV(3-floor(k/8)),y0(3-floor(k/8))):V((k%8-3.5)*.54,-2.7,YB+floor((k-24)/8)*.33)
  if(!id||!r?.isi)return [...rol(min(i,23)),PV]
  const k=urutJenis(r,'meja',id)
  if(r.benda(id)?.rupa==='gulung')return [...rol(k),PV]
  const sempit=r.isi('meja').filter(x=>r.benda(x).rupa==='gulung').length>16
  return [...(k<4?V((k-1.5)*1.13,dV(0),y0(0)):sempit?V((k-5.5)*1.13,-2.7,YB):V((k-5.5)*1.13,dV(1),y0(1))),PV]
}
const diSatuan=i=>[...(i<9?V(1.28+(i%3-1)*.5,.35,2.36+floor(i/3)*.5):V(.25+(i-9)%8*.32,-.05,2.12+floor((i-9)/8)*.3)),PV]
function diAlas(i,r,id){
  const b=n=>[dX(n),y0(n)],ikat=k=>X((k%5-2+(floor(k/5)%2)/2)*.94,...b(5-floor(k/5)%2)),rol=k=>X((k%8-3.5)*.56,...b(3-floor(k/8)%2))
  if(!id||!r?.isi)return [...(i<10?ikat(i):rol(i%16)),PW]
  const k=urutJenis(r,'alas',id),j=r.benda(id)?.rupa
  if(!j)return [...ikat(i%10),PW]
  if(j==='bal')return [...X(0,...b(2)),PW]
  if(j==='ikat'){const q=ikat(k);q[1]+=floor(k/10)*.3;return [...q,PW]}
  if(k>15&&k<20)return [...X([-2.35,-1.85,1.85,2.35][k-16],dX(1),YB),PW]
  const q=rol(k%16);q[1]+=k<16?0:.33;return [...q,PW]
}
function diKereta(i,r,id){
  const k=id&&r?.isi?urutJenis(r,'kereta',id):i
  if(id&&r?.isi&&r.benda(id)?.rupa!=='gulung')return [...X([0,-.94,.94][k%3],dX(1),y0(1)),PW]
  return [...X((k%5-2)*.54,dX(floor(k/5)%2),y0(floor(k/5)%2)+floor(k/10)*.3),PW]
}

export default function bangun(M,{selesai}){
  langitCincin(M,{zenit:'#33528f',tengah:'#c9a08f',ufuk:'#ffc27a',bawah:'#c9b3b0',lebarUfuk:.24,nebula:['#ffb58a','#b48ad0'],bintang:.25,awan:.85,
    matahari:{putar:226,angkat:24,warna:'#ffc685',kuat:5.2},cahayaLangit:1.05,pantulTanah:'#e2c3a4',
    kabut:{jauh:.005,rendah:.006,surut:.5,mulai:22,warna:'#e9c6ae',cahaya:'#ffd9a0'},planet:{putar:-34,angkat:15,jari:30,condong:.3}})
  busurCincin(M,{putar:-34,rebah:24,guling:14,jari:[205,268],kuat:.6})
  M.aturAir({jenis:'es',y:0,pusat:[0,0],petak:56,dangkal:'#e9d6cf',dalam:'#5c7fae'})
  rupaPelabuhan(M)
  const R=perakitBeku(M),pas=(K,putar)=>(b,g,r,d,y,o={})=>{const [x,h,z]=K(r,d,y);R.pasang(b,g,{x,y:h,z,ry:putar*rad,...o})},v=pas(V,PV),w=pas(W,PW),x=pas(X,PW)
  const kaki=(K,r,d)=>{const [a,,b]=K(r,d);return {x:a,z:b}}
  const tepi=[bongkahan(R,7,{...kaki(V,0,-2.6),y:YB,biji:4,dalam:2.2}),bongkahan(R,8.6,{...kaki(W,3,-.6),y:YB,biji:9,dalam:2.4})]
  const tanah=(a,b)=>max(0,...tepi.map(t=>t.di(a,b)))
  // Tebing es dengan gudang-gudang di puncaknya.
  bongkahan(R,6.3,{...kaki(W,3.2,8.2),y:6.3,biji:6,dalam:7.4});bongkahan(R,3.9,{...kaki(W,-5.6,7),y:3.6,biji:13,dalam:4.6})
  const lampuTebing=[]
  for(const [r,d,l,warna,isi,b] of [[.6,4.6,3,['#e2553d','#f9ead0'],'gulung',2],[5,4.9,3.4,['#2b9a9b','#f3f0e2'],'kain',5]])lampuTebing.push(...[kios(R,{...kaki(W,r,d),y:6.3,ry:PW*rad,l,d:1.9,t:2.2,tingkat:3,warna,isi,biji:b})].flat())

  // Undakan pajang: tiap baris satu undak supaya semua barang kelihatan ----------------------------------------------------
  for(let b=0;b<4;b++){v('kayu',kotak(4.75,y0(b)-YB+.02,.5,{r:.02}),0,dV(b),YB-.02,{warna:b%2?'#a9713f':'#b98350'});v('kain',kotak(4.6,.018,.46,{r:0}),0,dV(b),y0(b)-.012,{warna:b?'#f3e4c6':'#e8b04a'})}
  v('kayu',kotak(4.7,1.8,.95,{r:.04}),0,.62,YB-.04,{warna:'#8a5d39'})
  // Rak puluhan: satu lantai untuk satu ikat. Rak satuan: sembilan tempat kecil.
  v('cat',kotak(1.24,2.34,.08,{r:.03}),-1.3,.78,2.24,{warna:'#22757f'});for(const s of [-1,1])v('kayuGelap',kotak(.12,2.5,.62,{r:.03,serat:'y'}),-1.3+s*.62,.5,2.24)
  for(let i=0;i<8;i++)v('kayu',kotak(1.14,.035,.56,{r:.01}),-1.3,.46,2.3+i*.31,{warna:'#d3a067'})
  v('cat',kotak(1.62,1.66,.08,{r:.03}),1.28,.78,2.24,{warna:'#c9682f'});for(const s of [-1,1])v('kayuGelap',kotak(.12,1.76,.62,{r:.03,serat:'y'}),1.28+s*.82,.5,2.24)
  for(let i=0;i<4;i++)v('kayu',kotak(1.54,.035,.56,{r:.01}),1.28,.46,2.32+i*.5,{warna:'#d3a067'});for(const s of [-1,1])v('kayu',kotak(.03,1.5,.5,{r:.01}),1.28+s*.25,.48,2.32,{warna:'#d3a067'})

  // Rangka ketiga lift. Garis kuningan menandai lantai: satu lantai untuk satu ikat ------------------------------------------
  w('cat',kotak(4.95,5.9,.1,{r:.02}),0,1.02,YB-.1,{warna:'#24455f'})
  for(const r of [-2.36,-.775,.775,2.36]){w('kayuGelap',kotak(.2,6,.24,{r:.04,serat:'y'}),r,.8,YB-.1);w('kuningan',kotak(.28,.12,.32,{r:.03}),r,.8,YB+.1)}
  w('kayuGelap',kotak(5.3,.26,.9,{r:.05}),0,.6,YB+5.85);w('genteng',kotak(5.6,.09,1.5,{r:.03}),0,.6,YB+6.12,{rx:.12,warna:'#d9693c'})
  for(let j=0;j<3;j++){
    w('kuninganTempa',tabung(.24,.24,.12,{sisi:18}).rotateX(PI/2),poros(j),.12,YB+5.98)
    for(let f=1;f<=11;f++)w('kuningan',kotak(1.3,f%5?.02:.045,.04,{r:0}),poros(j),.95,Y0+.1+f*10*LT)
    for(const s of [-1,1])w('besi',tabung(.025,.025,5.7,{sisi:6}),poros(j)+s*.56,.66,YB)
  }
  // Undakan katrol dan kereta dorong.
  for(let b=2;b<6;b++){x('kayu',kotak(4.85,y0(b)-YB+.02,.5,{r:.02}),0,dX(b),YB-.02,{warna:b%2?'#a9713f':'#b98350'});x('kain',kotak(4.7,.018,.46,{r:0}),0,dX(b),y0(b)-.012,{warna:b>3?'#e8b04a':'#f3e4c6'})}
  for(let b=0;b<2;b++){x('cat',kotak(2.95,y0(b)-YB-.1,.5,{r:.03}),0,dX(b),YB+.1,{warna:'#2b7f8f'});x('kayu',kotak(2.85,.03,.46,{r:.01}),0,dX(b),y0(b)-.03,{warna:'#e2b57c'})}
  for(const s of [-1,1])x('kuninganTempa',tabung(.2,.2,.1,{sisi:18}).rotateX(PI/2),s*1.15,-3.25,YB+.19)
  const tiangK=[2.95,.75]
  x('kayuGelap',kotak(.36,7.1,.36,{r:.05,serat:'y'}),...tiangK,YB-.1);x('kuningan',kotak(.46,.16,.46,{r:.03}),...tiangK,YB+.2)
  rusuk(R,'kayuGelap',X(3.5,.85,7.2),X(-.6,.2,7.2),.26);rusuk(R,'kayuGelap',X(2.95,.75,5.4),X(1.1,.5,7.1),.17)
  x('kuninganTempa',tabung(.32,.32,.16,{sisi:20}).rotateX(PI/2),0,.24,7)

  // Peraga: satu ikat dan sepuluh gulung lepas mengangkat lift sama tinggi ------------------------------------------------------
  const YP=YB+1.5
  w('cat',kotak(3.3,3.1,.1,{r:.03}),-4.75,.9,YB-.05,{warna:'#2f5f78'});for(const r of [-6.45,-4.75,-3.05])w('kayuGelap',kotak(.16,3.2,.2,{r:.03,serat:'y'}),r,.8,YB-.05)
  w('kayuGelap',kotak(3.7,.2,.5,{r:.04}),-4.75,.65,YB+3.05)
  for(const r of [-5.6,-3.9]){
    w('kayu',kotak(1.44,.09,.8,{r:.02}),r,.3,YP-.09,{warna:'#d3a067'});for(const s of [-1,1])w('besi',tabung(.02,.02,1.6,{sisi:6}),r+s*.66,.3,YP)
    for(let i=0;i<10;i++){
      const lepas=r>-5,q=lepas?.27:.2,a=r+(i%5-2)*q,d=.3+(i<5?.13:-.13)*(lepas?1.15:.8)
      w('kain',tabung(.1,.1,.24,{sisi:12,r:.01}),a,d,YP,{warna:BIRU[lepas?i%2:0]});w('kayu',tabung(.115,.115,.025,{sisi:12}),a,d,YP+.24,{warna:'#e6bd86'})
    }
  }
  w('kuningan',kotak(1.08,.07,.5,{r:.02}),-5.6,.3,YP+.09);w('kain',tali([W(-6.3,-.16,YP-.02),W(-3.2,-.16,YP-.02)],{r:.02,sisi:6,ruas:3}).translate(-W(0,0)[0],0,-W(0,0)[2]),0,0,0,{ry:0,warna:'#ffd257'})
  for(const [K,r,d,s] of [[V,-3.5,.4,1],[V,3.4,.7,1],[V,3.6,-.4,.75],[W,3.3,.4,.9]])p.krat(R,{...kaki(K,r,d),y:YB,ry:r,s})
  p.tiangLentera(R,{...kaki(V,-4.3,-1),y:YB,tinggi:2.8,ry:PV*rad});p.tong(R,{...kaki(V,4.4,.6),y:YB});p.tiangLentera(R,{...kaki(W,3.6,-2.4),y:YB,tinggi:2.8,ry:PI})
  kios(R,{...kaki(V,-5.6,2.4),y:YB,ry:PV*rad,l:2.8,d:1.9,t:2.3,tingkat:2,warna:['#8d66cf','#f3f0e2'],isi:'buah',biji:7})
  gugusKristal(R,{...kaki(W,-8.6,3),y:0,jumlah:7,besar:1.8,sebar:1,biji:4});gugusKristal(R,{...kaki(V,6.4,-3),y:0,jumlah:5,besar:1.2,sebar:.7,biji:7})
  R.jadi(M.adegan,{nama:'pelabuhan'})
  kejauhan(M,{selesai,putar:-30,pusat:[0,0],jauh:1.2,biji:8})
  M.adegan.add(rumput(M,{jumlah:140,luas:[-14,-8,16,11],tinggi:()=>YB,boleh:(a,b)=>tepi[0].di(a,b)>.4&&tepi[1].di(a,b)<0&&Math.hypot(a+6.6,b-1.6)>4.3,warna:['#f7eee6','#e3d8d2','#efe4da'],besar:.6}))
  const serak=tabur(M,{geometri:tabung(.19,.19,.32,{sisi:14,r:.01}),bahan:M.bahan('kain',{warna:'#ffffff'}),jumlah:17,biji:5,bayang:true,nama:'gulung berserakan',
    letak:(rng,i)=>{const [a,,b]=V((rng()-.5)*6,-2.7-rng()*2.4);return {x:a,y:YB+(i%2?.19:0),z:b,ry:rng()*6,rz:i%2?PI/2:0,warna:BIRU[i%3?0:1]}}})
  M.adegan.add(serak)

  // Yang bergerak ------------------------------------------------------------------------------------------------------------
  const kelompok=isi=>{const g=new Group(),r=perakit(M,{ao:false});isi(r);r.jadi(g,{diam:false});M.adegan.add(g);return g}
  const kabin=LIFT.map((_,j)=>{const g=kelompok(r=>{
    r.pasang('kayu',kotak(1.3,.1,1.02,{r:.02}),{warna:'#d9a868'});for(const s of [-1,1]){r.pasang('kuningan',kotak(.07,1.2,.07,{r:.015}),{x:s*.62,y:.06,z:-.38});r.pasang('kuningan',tabung(.018,.018,1.2,{sisi:6}),{x:s*.62,y:.06,z:.4})}
    r.pasang('kuningan',kotak(1.32,.07,.07,{r:.015}),{y:1.24,z:-.38})
  });g.position.set(...W(poros(j),.25,Y0));g.rotation.y=PW*rad;return g})
  const pintu=kumpulan(M,kotak(.92,.8,.05,{r:.02}),M.bahan('polos',{warna:'#ffffff'}),3,{bayang:false,nama:'pintu lift'}),ambang=kumpulan(M,kotak(1.14,.1,.16,{r:.02}),M.bahan('kuningan'),6,{nama:'ambang'})
  const lampuPintu=deretLampu(M,{jumlah:3,pendar:.55,kuat:.7,warna:'#d8ffb8',pancar:'#8fe35a'}),lampu=deretLampu(M,{jumlah:14,pendar:.5,kuat:.55})
  for(let i=0;i<14;i++)lampu.letak(i,...(i<8?W(-2.45+i*.7,-.12,YB+5.78):X(3.3-(i-8)*.72,.05,6.95)))
  const pengait=kelompok(r=>{
    r.pasang('kain',tabung(.03,.03,6,{sisi:6}),{warna:'#e9d3a6'});r.pasang('kuninganTempa',cincin(.13,.04,{sisi:18,ruas:7}).rotateX(PI/2),{y:-.08})
    for(let i=0;i<3;i++){const a=i*TAU3+.5;r.pasang('besi',tali([[0,-.18,0],[.72*cos(a),-1.12,.5*sin(a)]],{r:.018,sisi:5,ruas:3}))}
    r.pasang('kuningan',tabung(.78,.74,.07,{sisi:30}),{y:-1.19,sz:.72})
  })
  pengait.rotation.y=PW*rad
  const tulis=(teks,di,l,o={})=>papanAngka(M,teks,{di,ry:PV,l,t:.46,tinggi:.29,...o})
  const papanP=tulis('0 ikat',V(-1.3,.12,4.95),1.3),papanS=tulis('0 gulung',V(1.28,.12,4.2),1.6),papanJ=tulis('0',V(.1,.05,5.75),3,{t:.66,tinggi:.42})
  const kertas=kelompok(r=>{r.pasang('kertas',papan(.5,.66,.012,{biji:2,lenting:.05,r:.004}),{warna:'#fff4d6'});for(let i=0;i<4;i++)r.pasang('kertas',kotak(.34,.004,.03,{r:0}),{y:.016,z:-.2+i*.12,warna:'#6b7f95'})})

  let data=angka[0]
  const pintuDi=()=>[...data.peti].sort((a,b)=>a-b)
  const bukaPintu=(j,ya,langsung)=>{pintu.taruh(j,W(poros(j),.9,Y0+.12+pintuDi()[j]*LT),{ry:PW,warna:ya?'#ffe6a8':'#4d7796'});lampuPintu.atur(j,ya?1:0,{langsung})}
  const jumlah=()=>{const n=data.ikat*10+data.gulung,s=n%10;return `${n-s} + ${s} = ${n}`}
  const letakPengait=naik=>pengait.position.set(...X(0,.2,YK+naik))
  const nyalakan=(a,b,ya,langsung)=>{for(let i=a;i<b;i++)lampu.atur(i,ya?1:0,{langsung})}

  return {
    rona:{angkat:[-.008,-.006,.014],tengah:[1.03,1,.97],terang:[1.07,1.01,.91],jenuh:1.14,kontras:1.1},pasca:{pajanan:1.04},suasana:'cincin',lantai:'es',
    tanah,teduh:{pusat:new Vector3(2,1.5,0),jari:19},
    titik:{
      pelabuhan:{di:V(-3.2,-1.5,YB),hadap:PV+16,nama:'pelabuhan gulung',tera:[...V(3.2,-1.4,YB),PV-16],lipat:[...V(-5.6,-.6,YB+.47),PV-16],lipatJauh:true,kamera:{putar:PV,angkat:11,rebah:{angkat:9}}},
      lift:{di:W(-3.15,-1.4,YB),hadap:PW+16,nama:'lift tebing',tera:[...W(3.3,-1.2,YB),PW-12],lipat:[...W(-9.4,-1.4,.47),PW-16],lipatJauh:true,kamera:{putar:PW,angkat:11,rebah:{angkat:9}},
        tanda:{titik:[W(-6.4,.2,YB+.9),W(-3.1,.2,YB+2.7)],putar:PW,angkat:7}}
    },
    jalan:[['pelabuhan','lift',[V(1.5,-3.6,YB),W(-4,-3.4,YB)]]],
    peran:{'E11/buka':TV,'E11/tutup':TW},
    siap({tokoh}){pasangPeluncur(M,tokoh.lipat)},
    tata({varian=0,langkah=0}){
      data=angka[((varian%3)+3)%3]
      const n=data.ikat*10+data.gulung
      serak.visible=langkah<1;papanP.ganti(langkah>1?floor(n/10)+' ikat':'0 ikat');papanS.ganti(langkah>1?n%10+' gulung':'0 gulung');papanJ.ganti(jumlah());papanJ.g.scale.setScalar(langkah>1?1:.001)
      pintuDi().forEach((t,j)=>{
        bukaPintu(j,langkah>3,true);kabin[j].position.y=Y0+(langkah>3?t*LT:0)
        ambang.taruh(j*2,W(poros(j),.86,Y0+.02+t*LT),{ry:PW});ambang.taruh(j*2+1,W(poros(j),.86,Y0+.92+t*LT),{ry:PW});lampuPintu.letak(j,...W(poros(j),.74,Y0+1.16+t*LT))
      })
      nyalakan(0,8,langkah>3,true);nyalakan(8,14,langkah>4,true);letakPengait(langkah>4?1.6:0);kertas.visible=false
    },
    babak:{
      'E11/rapikan':()=>({
        tinggal:true,
        kamera:{putar:PV,angkat:15,titik:[V(-2.35,-2.2,.45),V(2.35,-2.2,.45),V(-2,.3,5.25),V(2,.3,4.6)],rebah:{angkat:13}},
        wadah:{meja:{slot:diMeja,kolom:8,soket:false},puluhan:{slot:Array.from({length:10},(_,i)=>[...V(-1.3,.42,2.34+i*.31),PV]),soket:false,skala:.86},satuan:{slot:diSatuan,kolom:3,soket:false}},
        pasang(){
          serak.visible=false
          return {tampil(r,{awal,baca}){
            papanP.ganti(baca.label.puluhan);papanS.ganti(baca.label.satuan);papanS.h.aturWarna(baca.tumpah?'#c8321f':'#23303f')
            if(!awal&&baca.tumpah){M.bunyi?.('tolak');M.gerak.goyang(papanS.g,{kuat:.12,detik:.6});return .6}
          }}
        }
      }),
      'E11/antar':()=>({
        tinggal:true,
        kamera:{putar:PW,angkat:12,titik:[W(-2.5,-2.4,.4),W(2.5,-2.4,.4),W(-2.4,.3,6.4),W(2.4,.3,6.4)],rebah:{angkat:9}},
        wadah:{dermaga:{slot:[0,1,2].map(i=>[...W((i-1)*1.4,-2.5,YB),PW]),soket:false},...Object.fromEntries(LIFT.map((n,j)=>[n,{slot:[[...W(poros(j),.2,Y0+.1),PW]]}]))},
        pasang(P){
          LIFT.forEach((n,j)=>P.ikut(n,kabin[j]))
          return {tampil(r,{awal,baca}){
            let lama=0
            baca.lift.forEach((l,j)=>{
              const g=kabin[j],a=g.position.y-Y0,t=l.isi*LT,pas=l.selisih===0
              if(awal){g.position.y=Y0+t;bukaPintu(j,pas,true);return}
              if(!pas)bukaPintu(j,false)
              if(abs(a-t)<.004){if(pas)bukaPintu(j,true);return}
              const detik=.45+abs(t-a)*.3;lama=max(lama,detik+(t?.45:0));M.bunyi?.('rantai',{tunda:t?.45:0})
              M.gerak.dari(detik,k=>{g.position.y=Y0+a+(t-a)*k},{ease:'halus',tunda:t?.45:0,atas:g,saat:'naik'}).then(ya=>{
                if(!ya||!l.benda)return
                if(pas){bukaPintu(j,true);M.bunyi?.('ketuk',{bahan:'logam',nada:4+j*2})}else M.bunyi?.('tolak',{bahan:'logam',kuat:.6})
              })
            })
            return lama?lama+.15:0
          }}
        }
      }),
      'E11/angkat':()=>({
        kamera:{putar:PW,angkat:15,titik:[X(-2.45,-3,.45),X(2.45,-3,.45),X(0,.2,4.6)],rebah:{angkat:13}},
        wadah:{alas:{slot:diAlas,kolom:5,soket:false,skala:.85},kereta:{slot:diKereta,kolom:5,soket:false,skala:.85,kemas:.2},kait:{slot:[[...X(0,.2,YK-1.12),PW]],soket:false}},
        pasang(P){
          letakPengait(0);P.ikut('kait',pengait)
          return {tampil(r,{awal,baca}){
            if(awal||!r.banyak('kait')||!baca.tertinggal)return
            // Liftnya mencoba naik, lalu turun lagi karena masih ada yang tertinggal.
            M.bunyi?.('rantai');M.gerak.dari(1,k=>letakPengait(.3*sin(PI*k)),{ease:'halus',tunda:.4,atas:pengait,saat:'naik'})
            return 1.4
          }}
        }
      })
    },
    tuntas(k,{langsung}){
      if(!langsung)return
      if(k==='E11/rapikan'){const n=data.ikat*10+data.gulung;serak.visible=false;papanP.ganti(floor(n/10)+' ikat');papanS.ganti(n%10+' gulung');papanJ.g.scale.setScalar(1)}
      if(k==='E11/antar'){pintuDi().forEach((t,j)=>{bukaPintu(j,true,true);kabin[j].position.y=Y0+t*LT});nyalakan(0,8,true,true)}
      if(k==='E11/angkat'){letakPengait(1.6);nyalakan(8,14,true,true)}
    },
    adegan:{
      async 'E11/rapikan:beres'(){
        M.kam.bingkai([V(-2.3,-2,.6),V(2.3,-2,.6),V(-1.6,0,6.1),V(1.8,0,6.1)],{putar:PV-5,angkat:12,longgar:1.03})
        M.bunyi?.('penuh');for(const q of [papanP,papanS])M.gerak.goyang(q.g,{kuat:.06,detik:.6})
        await M.gerak.jeda(.35);M.percik(v3(V(.1,-.2,5.7)),{jumlah:14,sebar:2,naik:.9})
        await M.gerak.dari(.55,k=>papanJ.g.scale.setScalar(max(.001,k)),{ease:'lenting',atas:papanJ.g});await M.gerak.jeda(.7)
      },
      async 'E11/antar:beres'(){
        M.kam.bingkai([W(-2.7,0,.4),W(2.7,0,6.6)],{putar:PW+6,angkat:9,longgar:1.03})
        for(let j=0;j<3;j++){M.bunyi?.('ketuk',{bahan:'logam',nada:3+j*2});M.percik(v3(W(poros(j),-.3,Y0+.7+pintuDi()[j]*LT)),{jumlah:9,sebar:.9,naik:.8});await M.gerak.jeda(.28)}
        for(let i=0;i<8;i++){lampu.atur(i,1);await M.gerak.jeda(.06)}
        await M.gerak.jeda(.3)
      },
      async 'E11/angkat:beres'(){
        M.kam.bingkai([X(-2.4,-2,.6),X(3,0,7.3)],{putar:PW-5,angkat:9,longgar:1.03})
        await M.gerak.jeda(.35);M.bunyi?.('rantai')
        await M.gerak.dari(1.9,k=>letakPengait(1.6*k),{ease:'halus',atas:pengait,saat:'naik'})
        M.bunyi?.('letak',{bahan:'logam'});for(let i=8;i<14;i++){lampu.atur(i,1);M.bunyi?.('ketuk',{bahan:'kaca',nada:i-6,kuat:.4});await M.gerak.jeda(.07)}
        await M.gerak.jeda(.4)
      },
      async 'E11/tutup:0'(){
        const a=v3(W(1.55,-.5,Y0+.9+pintuDi()[2]*LT)),b=v3(W(1.75,-7.9,YB+.03))
        M.kam.bingkai([W(-.6,-7.6,.4),W(3.6,-7.4,.4),W(1.6,0,5.4)],{putar:PW,angkat:12,longgar:1.02});kertas.visible=true;M.bunyi?.('seret',{bahan:'kertas'})
        await M.gerak.dari(2.4,k=>{kertas.position.lerpVectors(a,b,k);kertas.position.x+=.7*sin(k*9)*(1-k);kertas.position.y+=.5*sin(k*PI)+.12*sin(k*15)*(1-k);kertas.rotation.set(.5*sin(k*11)*(1-k)+.5*(1-k),PW*rad+2*sin(k*5)*(1-k),.5*sin(k*8)*(1-k))},{ease:'rata',atas:kertas})
      },
      async 'E11/tutup:1'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)}
    },
    perjalanan:{
      'E11>lift':({tokoh})=>iringan(M,tokoh,{
        kila:[V(-1.6,-4.4,YB),V(3.4,-4.2,YB),W(-4.6,-4,YB),[...W(-3.15,-1.4,YB),PW+16]],tera:[V(3.8,-3.6,YB),W(-2.4,-4.6,YB),W(2.2,-4.2,YB),[...W(3.3,-1.2,YB),PW-12]],
        lipat:[V(-3.4,-5.4,YB+.4),V(4.4,-6,.5),V(7.6,-3.4,.47),[...W(-9.4,-1.4,.47),PW-16]]
      },{detik:5,dari:PV,ke:PW,angkat:18,jarak:9.5})
    },
    sentuhan:[{di:X(0,.24,7),jari:.7,bunyi:['rantai',{}],saat(){M.percik(v3(X(0,-.1,7)),{jumlah:6,sebar:1,naik:.7})}}],
    uji:{kabin,pengait}
  }
}
const TAU3=PI*2/3
