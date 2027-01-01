// Rangka dan Engsel: merakit rangka, menarik otot yang bekerja bergantian, lalu membedakan sendi engsel dan sendi bola.
import {bola,bubut,cincin,kotak,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {buatRobot} from '../robot.mjs'
import {loncat,papanGelap,papanNama,tarikan,tokohDi} from './alat.mjs'

const {PI,cos,sin,hypot,atan2}=Math,rad=PI/180
export const panggung=({tegak})=>({bawah:150,angkat:tegak?16:12,titik:tegak?[[-1.55,0,1.1],[1.55,0,1.1],[-1.3,2.55,-.6],[1.3,2.55,-.6]]:[[-2.6,0,1],[2.6,0,1],[-2.5,2.8,-.6],[2.5,2.8,-.6]]})
const putihTulang='#f7ecd2'
const ruas=(r,x,y,t,R,w,o)=>r.pasang('mainan',tabung(R,R,t,{sisi:14}),{x,y,warna:w,bahan:o}).pasang('mainan',bola(R*1.6,{sisi:14}).translate(0,-R*1.6,0),{x,y,warna:w,bahan:o}).pasang('mainan',bola(R*1.6,{sisi:14}).translate(0,-R*1.6,0),{x,y:y+t,warna:w,bahan:o})
// Tiap bagian berdiri di y=0. o: bahan tambahan, dipakai bayangannya.
const tulang={
  tengkorak(r,w,o){r.pasang('mainan',bola(.24,{sisi:28}),{y:.1,sy:.95,warna:w,bahan:o}).pasang('mainan',kotak(.26,.16,.26,{r:.06,ruas:2}),{y:0,z:.03,warna:w,bahan:o});if(!o)r.pasang('mainan',kotak(.3,.07,.04,{r:.03,ruas:2}),{y:.24,z:.2,warna:'#6b7f8c'})},
  rusuk(r,w,o){for(const [y,R] of [[.03,.22],[.15,.27],[.27,.29],[.39,.26]])r.pasang('mainan',cincin(R,.03,{sisi:30}),{y:y+.03,sz:.5,warna:w,bahan:o});r.pasang('mainan',kotak(.07,.4,.05,{r:.02}),{y:.06,z:.14,warna:w,bahan:o})},
  punggung(r,w,o){for(let i=0;i<10;i++)r.pasang('mainan',kotak(.12,.072,.11,{r:.03,ruas:2}),{y:.16+i*.088,warna:w,bahan:o});for(const s of [-1,1])r.pasang('mainan',bola(.13,{sisi:18}),{x:s*.11,sx:1.05,sy:.85,sz:.6,warna:w,bahan:o})},
  lengan(r,w,o){for(const s of [-1,1]){ruas(r,s*.44,.5,.36,.034,w,o);ruas(r,s*.46,.13,.31,.03,w,o);r.pasang('mainan',kotak(.09,.13,.05,{r:.025,ruas:2}),{x:s*.47,y:-.02,warna:w,bahan:o})}},
  kaki(r,w,o){for(const s of [-1,1]){ruas(r,s*.15,.46,.34,.042,w,o);ruas(r,s*.15,.08,.32,.036,w,o);r.pasang('mainan',kotak(.1,.06,.2,{r:.025,ruas:2}),{x:s*.15,z:.05,y:-.01,warna:w,bahan:o})}}
}
const letak={tengkorak:[0,1.98],rusuk:[0,1.42],punggung:[0,.94],lengan:[0,.88],kaki:[0,.12]},z0=-.5
const tuju={tengkorak:[[0,2.2]],rusuk:[[0,1.64]],punggung:[[0,1.06]],lengan:[[-.45,1.3],[.45,1.3]],kaki:[[0,.5]]}

export const babak=P=>[async s=>{
  const {D,M,tegak}=P,nama=Object.keys(letak)
  const T=P.sekali(mulai=>{
    tokohDi(P,tegak?1.3:2.3,-.7,tegak);papanGelap(P,1.75,2.62,z0-.05)
    for(const n of nama)P.rakit(r=>tulang[n](r,'#3f6f9f',{pancar:'#3f6f9f',terang:.25}),{x:letak[n][0],y:letak[n][1],z:z0,sz:1},{tetap:true}).scale.z=.12
    const g={}
    if(mulai)for(const n of nama)g[n]=P.rakit(r=>tulang[n](r,putihTulang),{x:letak[n][0],y:letak[n][1],z:z0+.06},{tetap:true})
    return {g}
  })
  P.kata(P.pembuka,s.kata)
  if(s.rakit){
    const J=tegak?.62:.85,acak=[3,0,4,2,1].map(i=>s.rakit[i]),x=[-1.18,-.52,-.06,.42,1.02].map(v=>tegak?v:v*1.5)
    P.rakit(r=>r.pasang('kayu',kotak(tegak?3:4.2,.05,.5,{r:.02}),{warna:'#d9a566'}),{z:.85})
    const barang=acak.map((n,i)=>{const g=P.rakit(r=>tulang[n](r,putihTulang),{x:x[i],y:.07,z:.85,s:.56},{tetap:true});D.muncul(g,{tunda:i*.06});T.g[n]=g;return {g,n}})
    await P.seret({barang,bidang:'layar',tujuan:s.rakit.flatMap(n=>tuju[n].map(([x,y])=>({n,di:[x,y,z0]}))),cocok:(b,t)=>b.n===t.n||'salahtulang',async taruh(b){
      const [x,y]=letak[b.n],s0=b.g.scale.x
      M.gerak.dari(.45,k=>b.g.scale.setScalar(s0+(1-s0)*k),{atas:b.g,saat:'ukuran'});await D.ke(b.g,[x,y,z0+.06],.45);P.bunyi.main('balok',{kuat:.45})}})
    if(P.mati)return
    P.hore([0,1.6,z0]);await P.jeda(300)
  }else{
    const isi=s.jaga==='otak'?[[0,2.24,.16,'#f2a0b8']]:[[.05,1.68,.1,'#e2553d']]
    await P.ketuk({sasaran:nama.map(n=>({g:T.g[n],n,goyang(){loncat(P,T.g[n],.05)}})),perlu:1,benar:b=>b.n===s.jawab,salah:'salahjaga',jangkau:60,kena(){
      for(const [x,y,R,w] of isi){const g=P.rakit(r=>r.pasang('mainan',bola(R,{sisi:20}).translate(0,-R,0),{warna:w,bahan:{pancar:w,terang:.5}}),{x,y,z:z0+.34});M.gerak.dari(2.4,(_,k)=>g.scale.setScalar(1+.16*sin(k*PI*8)),{atas:g});P.pendar(x,y,z0+.3,R*4,{tegak:true,kuat:.9,warna:w});P.hore([x,y,z0+.4])}}})
    if(P.mati)return
  }
  await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,B=[-.25,2.25],E=[-.25,1.22],L=.92,z=-.25
  const T=P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.3,-.7,tegak)
    P.rakit(r=>{
      r.pasang('mainan',kotak(.5,.1,.6,{r:.04}),{x:B[0]-.75,warna:'#2b9a9b'}).pasang('mainan',kotak(.14,2.35,.14,{r:.04}),{x:B[0]-.75,y:.06,warna:'#2b9a9b'}).pasang('mainan',kotak(.9,.13,.14,{r:.04}),{x:B[0]-.38,y:B[1]+.03,warna:'#2b9a9b'}).pasang('mainan',bola(.12,{sisi:20}).translate(0,-.12,0),{x:B[0],y:B[1],warna:'#f3b83a'})
      ruas(r,B[0],E[1],B[1]-E[1],.055,putihTulang);r.pasang('mainan',tabung(.09,.09,.2,{sisi:22}).rotateX(PI/2),{x:E[0],y:E[1],z:-.1,warna:'#6b7f8c'})
    },{z},{tetap:true})
    const bawah=P.rakit(r=>{
      r.pasang('mainan',tabung(.05,.045,L,{sisi:14}).rotateX(PI),{warna:putihTulang}).pasang('mainan',kotak(.16,.14,.1,{r:.04,ruas:2}),{y:-L-.1,warna:putihTulang}).pasang('mainan',bola(.19,{sisi:24}).translate(0,-.19,0),{y:-L-.1,x:.2,warna:'#e2553d'}).pasang('mainan',cincin(.188,.016,{sisi:30}),{y:-L-.1,x:.2,warna:'#fff6e4'})
    },{x:E[0],y:E[1],z},{tetap:true})
    const otot=(w)=>{const g=P.rakit(r=>r.pasang('mainan',bola(1,{sisi:22}).translate(0,-1,0),{sx:.1,sy:.4,sz:.1,warna:w,bahan:{kasar:.5}}).pasang('mainan',tabung(.022,.022,1,{sisi:8}).translate(0,-.5,0),{warna:'#fff1d0'}),{z:z+.02},{tetap:true});return (a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),t=.66/l;g.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,z+.04);g.rotation.z=atan2(b[1]-a[1],b[0]-a[0])+PI/2;g.scale.set(t*t*1.25,l,t*t*1.25)}}
    const depan=otot('#d9534a'),belakang=otot('#e0846a')
    const atur=f=>{
      const u=[sin(f*rad),-cos(f*rad)];bawah.rotation.z=f*rad;T0.f=f
      depan([B[0]+.13,B[1]-.1],[E[0]+.26*u[0]+.04,E[1]+.26*u[1]]);belakang([B[0]-.13,B[1]-.1],[E[0]-.14*u[0]-.05,E[1]-.14*u[1]])
    }
    const gagang=x=>P.rakit(r=>r.pasang('mainan',cincin(.12,.032,{sisi:28}).rotateX(PI/2),{warna:'#f3b83a'}).pasang('mainan',tabung(.016,.016,.24,{sisi:8}).rotateZ(x>0?PI/2:-PI/2),{x:x>0?-.11:.11,warna:'#fff1d0'}),{z:z+.2},{tetap:true})
    papanNama(P,'depan',[B[0]+.62,.9,z+.1],{tetap:true,tinggi:.15,rx:-.1});papanNama(P,'belakang',[B[0]-.68,.9,z+.25],{tetap:true,tinggi:.15,rx:-.1})
    const T0={atur,f:10,g:{depan:gagang(1),belakang:gagang(-1)}};atur(10)
    return T0
  })
  T.atur(s.dari??110)
  const x={depan:B[0]+.52,belakang:B[0]-.5},y0=1.42,y1=2.08,taruh=(n,k)=>T.g[n].position.set(x[n],y0+(y1-y0)*k,z+.2)
  taruh('depan',0);taruh('belakang',0);P.kata(P.pembuka,s.kata)
  if(s.otot){
    const buat=n=>({n,k:0,dari:[x[n],y0,z+.2],ke:[x[n],y1,z+.2],ubah(k){taruh(n,n===s.otot?k:k*.25);if(n===s.otot)T.atur(s.dari+(s.ke-s.dari)*k)}}),p=[buat('depan'),buat('belakang')],yang=p.find(q=>q.n===s.otot),lain=p.find(q=>q.n!==s.otot)
    await tarikan(P,{pegangan:p,jangkau:64,tujuan:()=>[yang,1],keliru:()=>[lain,1],lepas(q,k){
      if(q===lain){q.k=0;q.ubah(0);return 'salahotot'}
      if(k<.86)return 'kurangtarik'
      q.k=1;q.ubah(1);return true}})
  }else await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:'salahpendek'})
  if(P.mati)return
  P.hore([.4,1.6,z]);await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,J=tegak?.78:1.15
  const T=P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.3,-.7,tegak)
    const robot=buatRobot(M,{polos:D.polos,besar:1.5});P.pakai(robot,[0,.1,-.55],null,{tetap:true})
    P.rakit(r=>r.pasang('mainan',tabung(.75,.7,.1,{sisi:44}),{warna:'#8fc7f2'}),{z:-.55},{tetap:true})
    const alas=(x,w)=>P.rakit(r=>r.pasang('mainan',tabung(.52,.48,.08,{sisi:40}),{warna:w}),{x,z:.72},{tetap:true})
    alas(-J,'#fff1d0');alas(J,'#fff1d0')
    const engsel=P.rakit(r=>r.pasang('besi',kotak(.3,.34,.05,{r:.015}).translate(-.17,0,0),{y:.14,warna:'#aebbc4'}).pasang('kuningan',tabung(.045,.045,.42,{sisi:16}),{y:.1}),{x:-J,z:.72},{tetap:true})
    const daunPintu=P.rakit(r=>r.pasang('besi',kotak(.3,.34,.05,{r:.015}).translate(.17,0,0),{warna:'#dfe7ec'}),{x:-J,y:.14,z:.72},{tetap:true})
    const mangkuk=P.rakit(r=>r.pasang('mainan',bubut([[.12,0],[.16,.02],[.21,.13],[.215,.2],[.18,.2],[.15,.1],[0,.06]],{sisi:30}),{warna:'#3f83cf'}),{x:J,y:.08,z:.72},{tetap:true})
    const tongkat=P.rakit(r=>r.pasang('mainan',bola(.15,{sisi:24}).translate(0,-.15,0),{warna:putihTulang}).pasang('mainan',tabung(.05,.045,.42,{sisi:14}),{warna:putihTulang}).pasang('mainan',bola(.065,{sisi:14}),{y:.38,warna:'#f3b83a'}),{x:J,y:.3,z:.72},{tetap:true})
    papanNama(P,'engsel',[-J,.02,1.12],{tetap:true,tinggi:tegak?.17:.2});papanNama(P,'bola',[J,.02,1.12],{tetap:true,tinggi:tegak?.17:.2})
    P.sisaBabak(M.ambien(t=>{daunPintu.rotation.y=-.75-.7*sin(t*1.8);tongkat.rotation.set(.5*sin(t*1.3),0,.5*cos(t*1.7))}))
    return {robot,g:{engsel,bola:mangkuk}}
  })
  const gerak={siku:t=>({bahu:[[0,0],[-25,8]],siku:[0,-60-50*sin(t*2)]}),bahu:t=>({bahu:[[0,0],[-70*sin(t*1.3),55+50*cos(t*1.7)]]}),lutut:t=>({paha:[0,-45],lutut:[0,55+45*sin(t*2)]}),panggul:t=>({paha:[0,-35*sin(t*1.5)],kangkang:[0,18+18*cos(t*1.5)]})}[s.sendi]
  P.sisa(M.ambien(t=>T.robot.userData.atur(gerak(t))));P.sisa(()=>T.robot.userData.atur('berdiri'))
  const {lengan,kaki}=T.robot.userData,sendi={siku:lengan[1][1],bahu:lengan[1][0],lutut:kaki[1][1],panggul:kaki[1][0]}[s.sendi]
  T.robot.userData.atur(gerak(0));T.robot.updateMatrixWorld(true);const q=sendi.getWorldPosition(new P.Vector3())
  P.pendar(q.x,q.y,q.z+.25,.34,{tegak:true,pola:'cincin',kuat:2,warna:'#ffe08a'});P.pendar(q.x,q.y,q.z+.24,.5,{tegak:true,kuat:.5})
  P.kata(P.pembuka,s.kata)
  await P.ketuk({sasaran:['engsel','bola'].map(n=>({g:T.g[n],n,titik:[n==='bola'?J:-J,.24,.72]})),perlu:1,benar:b=>b.n===s.jawab,salah:'salahsendi',jangkau:110,kena:b=>P.hore([b.n==='bola'?J:-J,.7,.8])})
  if(P.mati)return
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1300)
}]
