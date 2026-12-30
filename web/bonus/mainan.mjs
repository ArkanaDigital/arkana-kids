// Model 48 mainan koleksi beserta geraknya, dan beberapa benda untuk pelajaran Bahasa. Semua dirakit di sini, tanpa berkas model.
// Tiap mainan berdiri di y=0, menghadap +z atau +x, dan muat dalam petak kira-kira 1,2 x 1,2.
import {Group,Mesh,PlaneGeometry} from '../petualangan/mesin/tiga.mjs'
import {TAU,bintang,bola,bubut,cincin,kotak,kubah,lengkungProfil,lingkaran,pahat,perakit,tabung,tali,batu} from '../petualangan/mesin/bentuk.mjs'
import {warnaBenda} from '../petualangan/mesin/benda.mjs'
import {lentera} from '../petualangan/mesin/perabot.mjs'

const {PI,sin,cos,abs,min,max}=Math
const palet=[['#e2553d','#f3b83a','#3f83cf','#58ab62'],['#3f83cf','#f3ecdd','#ef8b3b','#2b9a9b'],['#58ab62','#ee8f98','#8d66cf','#f3b83a']]
const putih='#fbf4e6',gelap='#2f4152',cokelat='#8a5a34'
const pulang=k=>sin(PI*k),bidang=new PlaneGeometry(2,2).rotateX(-PI/2),bidangTegak=new PlaneGeometry(2,2)

/** Benda mainan bersih dari debu dan lumut. Kayu tetap berserat. */
export function perakitBersih(M){
  const r=perakit(M,{ao:false}),asli=r.pasang
  r.pasang=(b,g,l={})=>asli(b,g,b.startsWith('kayu')?l:{...l,bahan:{lapuk:[0,0,0,0],...l.bahan}})
  return r
}
const belang=(p,n,w)=>r=>{for(let i=0;i<n;i++)r.pasang('mainan',bubut(p,{sisi:4,mulai:TAU*i/n,busur:TAU/n}),{warna:w[i%w.length]})}
const roda=(r,j=.13,t=.1,w='#d8dde2')=>{r.pasang('karet',tabung(j,j,t,{sisi:18}).rotateX(PI/2),{z:-t/2,warna:'#333b46'}).pasang('polos',tabung(j*.55,j*.55,t+.03,{sisi:12}).rotateX(PI/2),{z:-t/2-.015,warna:w})}
const putarRoda=(q,a)=>{for(const g of q)g.rotation.z=-a}

const model={
  mobil(T){
    T.p('mainan',kotak(1,.25,.52,{r:.1,ruas:3}),{y:.13,warna:T.u}).p('polos',kotak(.5,.2,.46,{r:.07,ruas:2}),{x:-.05,y:.34,warna:'#35566f',bahan:{kasar:.2}})
      .p('mainan',kotak(.46,.07,.48,{r:.03,ruas:2}),{x:-.05,y:.5,warna:T.u}).p('mainan',kotak(.06,.1,.5,{r:.03}),{x:.49,y:.15,warna:'#d8dde2'}).p('mainan',kotak(.06,.1,.5,{r:.03}),{x:-.49,y:.15,warna:'#d8dde2'})
    for(const s of [-1,1])T.p('lampu',bola(.05,{sisi:10}),{x:.47,y:.24,z:s*.17,bahan:{terang:1.4}}).p('polos',bola(.035,{sisi:8}),{x:-.49,y:.25,z:s*.17,warna:'#d43d2f'}).p('mainan',kotak(.03,.22,.03,{r:.005}),{x:-.05,y:.32,z:s*.225,warna:T.u})
    const q=[[.3,.27],[.3,-.27],[-.3,.27],[-.3,-.27]].map(([x,z])=>T.b(r=>roda(r),{x,y:.13,z}))
    return ()=>T.m(1.9,k=>{const x=.75*pulang(k);T.isi.position.x=x;T.isi.position.y=abs(sin(k*PI*5))*.025;putarRoda(q,x*7)},{ease:'halus'})
  },
  truk(T){
    T.p('polos',kotak(1.15,.08,.42,{r:.02}),{y:.2,warna:gelap}).p('mainan',kotak(.34,.44,.52,{r:.07,ruas:2}),{x:.4,y:.24,warna:T.k}).p('polos',kotak(.2,.17,.54,{r:.03}),{x:.46,y:.45,warna:'#35566f',bahan:{kasar:.2}})
      .p('mainan',kotak(.08,.12,.5,{r:.02}),{x:.58,y:.2,warna:'#d8dde2'})
    for(const s of [-1,1])T.p('lampu',bola(.045,{sisi:10}),{x:.6,y:.3,z:s*.17,bahan:{terang:1.4}})
    const bak=T.b(r=>{r.pasang('mainan',kotak(.74,.06,.56,{r:.02}),{x:.37,warna:T.u});for(const s of [-1,1])r.pasang('mainan',kotak(.74,.28,.05,{r:.02}),{x:.37,z:s*.265,warna:T.u});r.pasang('mainan',kotak(.05,.34,.56,{r:.02}),{x:.73,warna:T.u})
      r.pasang('pasir',bola(.27,{sisi:14,pipih:.62}),{x:.38,y:.02,sx:1.2,sz:.86,warna:'#e6bd77'})},{x:-.58,y:.29})
    const q=[[.38,.25],[.38,-.25],[-.18,.25],[-.18,-.25],[-.44,.25],[-.44,-.25]].map(([x,z])=>T.b(r=>roda(r,.14),{x,y:.14,z}))
    return async()=>{await T.m(.8,k=>{T.isi.position.x=.25*k;putarRoda(q,k*2)});await T.m(1.5,k=>{bak.rotation.z=.62*pulang(k)});await T.m(.7,k=>{T.isi.position.x=.25*(1-k);putarRoda(q,(1-k)*2)})}
  },
  kereta(T){
    for(let i=0;i<9;i++)T.d('kayuTua',kotak(.08,.03,.5,{r:.01}),{x:-.8+i*.2})
    for(const s of [-1,1])T.d('besi',kotak(1.8,.035,.035,{r:.005}),{y:.03,z:s*.16})
    T.p('polos',kotak(.74,.09,.34,{r:.02}),{x:.38,y:.15,warna:gelap}).p('mainan',tabung(.16,.16,.46,{sisi:20}).rotateZ(-PI/2),{x:.26,y:.4,warna:T.u}).p('mainan',kotak(.28,.4,.38,{r:.04}),{x:.12,y:.22,warna:T.c}).p('mainan',kotak(.36,.06,.46,{r:.03}),{x:.12,y:.62,warna:T.k})
      .p('kuningan',tabung(.17,.17,.03,{sisi:20}).rotateZ(-PI/2),{x:.7,y:.4}).p('mainan',tabung(.05,.09,.2,{sisi:14}),{x:.58,y:.53,warna:gelap}).p('lampu',bola(.045,{sisi:10}),{x:.74,y:.36,bahan:{terang:1.6}})
      .p('polos',kotak(.62,.08,.34,{r:.02}),{x:-.45,y:.15,warna:gelap}).p('mainan',kotak(.6,.22,.38,{r:.03}),{x:-.45,y:.2,warna:T.h}).p('kuningan',kotak(.2,.03,.06,{r:.01}),{x:-.08,y:.18})
    for(let i=0;i<4;i++)T.p('mainan',bola(.09,{sisi:12}),{x:-.63+i*.12,y:.36,z:i%2?.05:-.05,warna:[T.k,T.u,T.c,T.k][i]})
    const q=[.6,.38,.12,-.28,-.62].flatMap(x=>[.17,-.17].map(z=>T.b(r=>roda(r,.1,.06,T.k),{x,y:.13,z})))
    const asap=[0,1,2].map(()=>T.b(r=>r.pasang('polos',bola(.09,{sisi:10}),{warna:'#ffffff'}),{x:.58,y:.7,s:.001}))
    return ()=>T.m(2.4,k=>{const x=.34*sin(k*TAU);T.isi.position.x=x;putarRoda(q,x*9);asap.forEach((a,i)=>{const u=(k*3+i/3)%1;a.position.set(.58-u*.25,.72+u*.55,0);a.scale.setScalar(k>.97?.001:.3+sin(u*PI))})},{ease:'rata'})
  },
  perahu(T){
    const bentuk=[[-.5,-.18],[-.2,-.24],[.2,-.22],[.58,0],[.2,.22],[-.2,.24],[-.5,.18]]
    T.p('mainan',pahat(bentuk,.2,{rebah:true,r:.05}),{y:.04,warna:T.u}).p('mainan',pahat(bentuk.map(([x,y])=>[x*1.06,y*1.1]),.05,{rebah:true,r:.02}),{y:.22,warna:putih}).p('kayu',pahat(bentuk.map(([x,y])=>[x*.88,y*.82]),.03,{rebah:true,r:.01}),{y:.25})
      .p('kayu',tabung(.026,.02,1.02,{sisi:8}),{x:.03,y:.24}).p('mainan',kotak(.2,.12,.18,{r:.03}),{x:-.3,y:.27,warna:T.c})
    const layar=T.b(r=>{r.pasang('kain',pahat([[.03,.02],[.44,.06],[.04,.74]],.025,{r:.008}),{warna:putih}).pasang('kain',pahat([[-.03,.02],[-.4,.02],[-.03,.86]],.025,{r:.008}),{warna:T.k})},{x:.03,y:.34})
    T.p('kain',pahat([[0,0],[-.18,.06],[0,.12]],.02,{r:.005}),{x:.03,y:1.14,warna:T.u})
    return ()=>T.m(2.2,k=>{const a=(1-k)*sin(k*TAU*2.5);T.isi.rotation.x=.16*a;T.isi.position.x=.3*pulang(k);layar.rotation.y=.35*a})
  },
  pesawat(T){
    T.p('mainan',bola(.19,{sisi:20}),{y:.21,sx:2.75,warna:T.u}).p('mainan',kotak(.3,.045,1.25,{r:.02}),{x:.06,y:.4,warna:T.k}).p('mainan',kotak(.17,.035,.5,{r:.015}),{x:-.45,y:.46,warna:T.k}).p('mainan',pahat([[-.1,0],[.1,0],[-.02,.26],[-.12,.26]],.04,{r:.01}),{x:-.45,y:.47,warna:T.c})
      .p('polos',bola(.11,{sisi:14}),{x:.2,y:.43,sx:1.4,warna:'#35566f',bahan:{kasar:.15}})
    for(const s of [-1,1])T.p('besi',tabung(.014,.014,.2,{sisi:6}),{x:.1,y:.08,z:s*.16}).b(r=>roda(r,.07,.05),{x:.1,y:.07,z:s*.18})
    T.p('besi',tabung(.012,.012,.15,{sisi:6}),{x:-.42,y:.1})
    const b=T.b(r=>{r.pasang('mainan',kotak(.03,.52,.07,{r:.012}),{y:-.26,warna:gelap}).pasang('kuningan',bola(.05,{sisi:10}),{y:-.05})},{x:.54,y:.4})
    return ()=>T.m(3,k=>{const a=k*TAU,n=min(1,min(k,1-k)*5);T.isi.position.set(sin(a)*.55,n*.75+.12*n*sin(a*2),(cos(a)-1)*.4);T.isi.rotation.set(n*.35,-a*n+(k>.8?TAU*0:0),0);if(k>=1)T.isi.rotation.set(0,0,0);b.rotation.x=k*60},{ease:'rata'})
  },
  roket(T){
    T.p('mainan',bubut(lengkungProfil([[.16,0],[.24,.28],[.22,.62],[.1,.98],[.09,1]],20),{sisi:24}),{y:.16,warna:putih}).p('mainan',bubut(lengkungProfil([[.155,0],[.11,.16],[0,.3]],12),{sisi:22}),{y:.99,warna:T.u}).p('mainan',tabung(.245,.245,.06,{sisi:24}),{y:.42,warna:T.c}).p('polos',tabung(.12,.16,.08,{sisi:16}),{y:.1,warna:gelap})
      .p('kuningan',cincin(.095,.025,{sisi:18,ruas:8}).rotateX(PI/2),{y:.78,z:.2}).p('polos',bola(.09,{sisi:14}),{y:.69,z:.155,sz:.5,warna:'#7fc6e6',bahan:{kasar:.1}})
    for(let i=0;i<3;i++)T.p('mainan',pahat([[.12,.3],[.42,0],[.42,-.12],[.14,.02]],.05,{r:.015}),{y:.14,ry:TAU*i/3+PI/2,warna:T.u})
    const api=T.b(r=>r.pasang('lampu',bubut([[0,-.42],[.08,-.2],[.12,0],[0,.02]],{sisi:12}),{bahan:{terang:2.4,warna:'#ffb43d',pancar:'#ff8a2a'}}),{y:.12,s:.001})
    return async()=>{await T.m(.5,k=>{T.isi.position.x=.015*sin(k*60)});await T.m(2.6,k=>{const n=pulang(k)**.8;T.isi.position.set(0,1.9*n,0);api.scale.set(1,.6+.3*sin(k*90),1);T.isi.rotation.y=k*TAU});api.scale.setScalar(.001);T.isi.rotation.y=0}
  },
  balon(T){
    const p=lengkungProfil([[.1,0],[.33,.24],[.46,.55],[.34,.86],[0,1]],14)
    const b=T.b(r=>{r.di({y:.46},belang(p,8,[T.u,putih,T.k,putih]));r.pasang('kayu',kotak(.24,.18,.24,{r:.03}),{warna:'#b98349'}).pasang('kain',kotak(.27,.04,.27,{r:.015}),{y:.16,warna:T.c})
      for(const x of [-1,1])for(const z of [-1,1])r.pasang('kain',tali([[x*.11,.18,z*.11],[x*.1,.48,z*.1]],{r:.009,sisi:4,ruas:2}),{warna:'#c9ae7c'})
      r.pasang('kuningan',tabung(.05,.04,.08,{sisi:10}),{y:.36})},{y:.06})
    const api=T.b(r=>r.pasang('lampu',bola(.05,{sisi:8}),{bahan:{terang:2.5,pancar:'#ff9a2e'}}),{y:.5,s:.001})
    b.add(api);api.position.y=.42
    T.d('batu',bola(.07,{sisi:8,pipih:.7}),{x:.3,z:.1}).d('kain',tali([[.3,.05,.1],[.12,.1,.05]],{r:.01,sisi:4,ruas:4}),{warna:'#c9ae7c'})
    return ()=>T.m(3.2,k=>{const n=pulang(k);b.position.y=.06+1.05*n;b.rotation.z=.1*sin(k*TAU);b.position.x=.18*sin(k*TAU);api.scale.setScalar(k<.45&&sin(k*50)>-.3?1.2:.001)})
  },
  heli(T){
    T.p('mainan',bola(.24,{sisi:20}),{y:.14,x:.08,sx:1.35,warna:T.u}).p('polos',bola(.19,{sisi:16}),{x:.24,y:.22,sx:1.15,warna:'#7fc6e6',bahan:{kasar:.12}}).p('mainan',tabung(.07,.035,.62,{sisi:12}).rotateZ(PI/2),{x:-.12,y:.42,warna:T.u}).p('mainan',pahat([[-.05,-.08],[.07,-.02],[-.02,.2],[-.1,.2]],.03,{r:.01}),{x:-.72,y:.42,warna:T.k})
      .p('besi',tabung(.025,.025,.14,{sisi:8}),{x:.08,y:.6})
    for(const s of [-1,1])T.p('besi',tali([[-.2,.03,s*.2],[.34,.03,s*.2],[.42,.07,s*.2]],{r:.016,sisi:6,ruas:10})).p('besi',tali([[0,.03,s*.2],[.02,.2,s*.12]],{r:.013,sisi:5,ruas:4})).p('besi',tali([[.2,.03,s*.2],[.18,.2,s*.12]],{r:.013,sisi:5,ruas:4}))
    const b=T.b(r=>{for(const a of [0,PI/2])r.pasang('mainan',kotak(1.24,.02,.08,{r:.008}),{ry:a,warna:gelap});r.pasang('kuningan',bola(.05,{sisi:10}),{y:-.02})},{x:.08,y:.73}),e=T.b(r=>r.pasang('mainan',kotak(.025,.26,.03,{r:.005}),{y:-.13,warna:gelap}),{x:-.73,y:.5,z:.05})
    return ()=>T.m(3,k=>{const n=min(1,min(k,1-k)*4);b.rotation.y=k*70;e.rotation.z=k*60;T.isi.position.y=.8*n*n*(3-2*n);T.isi.rotation.y=.5*sin(k*TAU)*n;T.isi.rotation.z=-.08*n},{ease:'rata'})
  },
  pohon(T){
    T.p('kayuTua',bubut([[.16,0],[.1,.1],[.085,.4],[.1,.66],[0,.7]],{sisi:12})).p('kayuTua',tali([[0,.4,0],[.2,.62,.06]],{r:.035,sisi:6,ruas:6}))
    const d=T.b(r=>{for(const [x,y,z,s,w] of [[0,.1,0,.36,'#57a24d'],[-.27,.02,.05,.25,'#4c9447'],[.27,.05,-.04,.27,'#66b055'],[.02,.4,.02,.27,'#70b95c'],[.05,.02,.24,.23,'#5ea852'],[-.05,.04,-.24,.24,'#4c9447']])r.pasang('mainan',bola(s,{sisi:16}),{x,y,z,warna:w})
      for(const [x,y,z] of [[-.2,.16,.27],[.22,.14,.27],[.02,.33,.33],[-.36,.3,.12],[.38,.33,.12],[.1,.6,.22]])r.pasang('mainan',bola(.06,{sisi:10}),{x,y,z,warna:T.v===2?'#f3b83a':'#dc3f33'})},{y:.52})
    const a=[0,1].map(i=>T.b(r=>r.pasang('mainan',bola(.06,{sisi:10}),{warna:T.v===2?'#f3b83a':'#dc3f33'}),{x:i?.28:-.24,y:.62,z:.3}))
    return async()=>{await T.m(1.1,k=>{d.rotation.z=.09*(1-k)*sin(k*30);a.forEach((g,i)=>{const u=max(0,k-.25*i)/(1-.25*i);g.position.y=u<.6?.62-.62*(u/.6)**2:.12*pulang((u-.6)/.4)})},{ease:'rata'});await T.t(.5);await T.m(.5,k=>a.forEach(g=>g.scale.setScalar(max(.001,k<.5?1-2*k:2*k-1)))&0||(k>.5&&a.forEach(g=>{g.position.y=.62})))}
  },
  bunga(T){
    T.d('kayuTua',bola(.24,{sisi:16,pipih:.35}),{warna:'#7a5233'}).p('mainan',tali([[0,.05,0],[.05,.4,0],[0,.82,.04]],{r:.032,sisi:8,ruas:12}),{warna:'#5b9a48'})
    for(const s of [-1,1])T.p('mainan',bola(.15,{sisi:12,pipih:.22}),{x:s*.18,y:.3+.07*s,rz:s*.5,sz:.55,warna:'#6aae53'})
    const k=T.b(r=>{for(let j=0;j<2;j++)for(let i=0;i<13;i++)r.pasang('mainan',bola(.12,{sisi:9,pipih:.3}).translate(0,0,.27-j*.03),{ry:TAU*(i+j*.5)/13,y:-j*.03,rx:0,sx:1,warna:j?'#e79a21':T.v===2?'#ee8f98':'#f6c12f'})
      r.pasang('mainan',bola(.19,{sisi:16,pipih:.45}),{y:-.01,warna:'#6b4226'})
      for(let i=0;i<24;i++){const a=i*2.4,q=.035*Math.sqrt(i);r.pasang('polos',bola(.014,{sisi:5}),{x:q*cos(a),z:q*sin(a),y:.15-.25*q*q*4,warna:'#e8b45a'})}},{y:.86,z:.04,rx:1.05})
    return ()=>T.m(2.4,q=>{T.isi.rotation.z=.16*sin(q*TAU)*(1-.3*q);k.rotation.y=.5*sin(q*TAU);k.scale.setScalar(1+.12*pulang(q))})
  },
  mancur(T){
    T.p('marmer',bubut([[.52,0],[.56,.04],[.5,.1],[.56,.22],[.6,.24],[.6,.28],[.52,.28],[.5,.12],[0,.12]],{sisi:32})).p('marmer',bubut([[.12,.12],[.07,.2],[.06,.46],[.1,.5],[.25,.58],[.27,.62],[.23,.62],[.05,.56],[0,.56]],{sisi:22})).p('ubin',tabung(.565,.565,.07,{sisi:32,r:0}),{y:.1,bahan:{skala:.5}})
      .p('kaca',tabung(.5,.5,.02,{sisi:30,r:0}),{y:.2,warna:'#49b7e8',bahan:{kaca:[.72,.95],kasar:.08}}).p('kaca',tabung(.22,.22,.02,{sisi:20,r:0}),{y:.585,warna:'#49b7e8',bahan:{kaca:[.72,.95],kasar:.08}})
    const n=14,t=Array.from({length:n},(_,i)=>T.b(r=>r.pasang('polos',bola(.035,{sisi:7}),{sy:1.4,warna:'#8fd8f6',bahan:{kasar:.15}}),{y:.6,s:.001}))
    const alir=(w,h)=>t.forEach((g,i)=>{const u=(w+i/n)%1,a=i*2.4;g.position.set(cos(a)*.4*u,.6+h*4*u*(1-u)-.36*u*u,sin(a)*.4*u);g.scale.setScalar(.6+.7*pulang(u))})
    alir(.3,.32);T.tiap(w=>alir((w*.55)%1,.32))
    return ()=>T.m(2.6,k=>alir((k*2.2)%1,.32+.75*pulang(k)),{ease:'rata',utama:true})
  },
  kincir(T){
    T.p('batu',tabung(.4,.38,.08,{sisi:18})).p('mainan',bubut([[.3,.06],[.26,.4],[.2,.86],[0,.86]],{sisi:22}),{warna:putih}).p('mainan',bubut([[.27,.84],[.25,.9],[.12,1.08],[0,1.14]],{sisi:20}),{warna:T.u}).p('mainan',kotak(.15,.26,.05,{r:.03}),{y:.08,z:.28,warna:T.c})
    for(const [y,z] of [[.48,.235]])T.p('lampu',tabung(.05,.05,.03,{sisi:12}).rotateX(PI/2),{y,z,bahan:{terang:1.1}})
    T.p('kayuGelap',tabung(.035,.035,.16,{sisi:10}).rotateX(PI/2),{y:.86,z:.17})
    const b=T.b(r=>{for(let i=0;i<4;i++)r.di({rz:i*PI/2+.4},q=>{q.pasang('kayu',kotak(.035,.56,.03,{r:.008}));q.pasang('kain',kotak(.15,.4,.014,{r:.004}),{x:.085,y:.14,warna:i%2?T.k:putih});for(let j=0;j<4;j++)q.pasang('kayu',kotak(.17,.014,.022,{r:0}),{x:.085,y:.15+j*.12})});r.pasang('kuningan',bola(.055,{sisi:10}),{y:-.055,z:.02})},{y:.86,z:.34})
    T.tiap(w=>{b.rotation.z=-w*.35})
    return ()=>T.m(3,k=>{b.rotation.z-=.32*pulang(k)},{ease:'rata',utama:true})
  },
  ayunan(T){
    for(const s of [-1,1])for(const z of [-1,1])T.p('mainan',tali([[s*.5,0,z*.32],[s*.44,1.1,0]],{r:.035,sisi:8,ruas:3}),{warna:T.u})
    T.p('mainan',tabung(.035,.035,1.02,{sisi:10}).rotateZ(PI/2),{x:.51,y:1.1,warna:T.k})
    const a=T.b(r=>{for(const s of [-1,1])r.pasang('kain',tabung(.011,.011,.76,{sisi:5,r:0}),{x:s*.2,y:-.78,warna:'#c9ae7c'});r.pasang('kayu',kotak(.5,.05,.22,{r:.02}),{y:-.82});r.pasang('mainan',bola(.12,{sisi:14}),{y:-.77,warna:T.c})},{y:1.1})
    return ()=>T.m(3.2,k=>{a.rotation.x=.85*sin(k*TAU*2)*(1-k)},{ease:'rata'})
  },
  perosotan(T){
    const jalur=[[-.2,.86],[0,.84],[.25,.52],[.45,.2],[.72,.1]]
    for(const z of [-1,1]){T.p('mainan',tabung(.03,.03,1.12,{sisi:8}),{x:-.5,z:z*.2,warna:T.c}).p('mainan',tabung(.03,.03,1.12,{sisi:8}),{x:-.2,z:z*.2,warna:T.c}).p('mainan',tali(jalur.map(([x,y])=>[x,y+.06,z*.2]),{r:.032,sisi:8,ruas:18}),{warna:T.u})}
    for(let i=0;i<5;i++)T.p('kayu',kotak(.05,.035,.4,{r:.01}),{x:-.5,y:.14+i*.16})
    T.p('kayu',kotak(.38,.05,.42,{r:.015}),{x:-.35,y:.84}).p('mainan',pahat([...jalur,...jalur.map(([x,y])=>[x,y-.035]).reverse()],.38,{r:.008}),{warna:T.k}).p('mainan',kotak(.06,.09,.36,{r:.02}),{x:.68,warna:T.c})
    const b=T.b(r=>belang(lengkungProfil([[0,-.1],[.1,0],[0,.1]],10),6,[T.u,putih])(r),{x:-.35,y:.99})
    return async()=>{await T.m(1.5,k=>{const s=[[-.35,.99],...jalur.slice(1).map(([x,y])=>[x,y+.11]),[1,.1]],u=k*k*(s.length-1.001),i=u|0,f=u-i;b.position.set(s[i][0]+(s[i+1][0]-s[i][0])*f,s[i][1]+(s[i+1][1]-s[i][1])*f,0);b.rotation.z=-k*9},{ease:'rata'});await T.t(.3);await T.m(.8,k=>{b.position.set(1-1.35*k,.1+.89*k+.55*pulang(k),0)})}
  },
  jungkit(T){
    T.p('mainan',pahat([[-.2,0],[.2,0],[.06,.3],[-.06,.3]],.3,{r:.03}),{warna:T.c}).p('besi',tabung(.04,.04,.42,{sisi:10}).rotateX(PI/2),{y:.3,z:-.21})
    const p=T.b(r=>{r.pasang('mainan',kotak(1.5,.06,.24,{r:.025}),{warna:T.k});for(const s of [-1,1])r.pasang('mainan',kotak(.24,.05,.28,{r:.02}),{x:s*.6,y:.05,warna:T.u}).pasang('kuningan',cincin(.08,.016,{sisi:14,ruas:6,busur:PI}).rotateX(PI/2).rotateY(PI/2),{x:s*.42,y:.05})},{y:.31,rz:.2})
    const a=T.b(r=>r.pasang('mainan',bola(.14,{sisi:14}),{warna:T.h}),{}),b=T.b(r=>r.pasang('mainan',bola(.11,{sisi:14}),{warna:T.u}),{})
    p.add(a,b);a.position.set(-.6,.09,0);b.position.set(.6,.09,0)
    return ()=>T.m(3,k=>{p.rotation.z=.2*cos(k*TAU*2);a.position.y=.09+.08*max(0,-sin(k*TAU*2));b.position.y=.09+.12*max(0,sin(k*TAU*2))},{ease:'rata'})
  },
  layangan(T){
    T.d('kayuTua',tabung(.05,.04,.34,{sisi:8})).d('batu',batu(.12,{biji:4}),{x:.02})
    const g=T.b(r=>{r.pasang('kain',pahat([[0,-.42],[.32,.08],[0,.36],[0,.36]],.02,{r:.005}),{warna:T.u}).pasang('kain',pahat([[0,-.42],[0,.36],[-.32,.08]],.02,{r:.005}),{warna:T.k}).pasang('kayu',kotak(.025,.78,.02,{r:.004}),{y:-.42,z:-.02}).pasang('kayu',kotak(.62,.022,.02,{r:.004}),{y:.07,z:-.02})
      r.pasang('kain',tali([[0,-.42,0],[.08,-.56,.02],[-.06,-.7,0],[.06,-.84,0]],{r:.01,sisi:4,ruas:14}),{warna:putih});for(let i=0;i<3;i++)r.pasang('kain',pahat([[-.07,-.035],[.07,.035],[.07,-.035],[-.07,.035]],.015,{r:.003}),{x:[.07,-.05,.05][i],y:-.55-i*.13,warna:[T.c,T.h,T.u][i]})},{x:.12,y:.98,rz:-.18})
    const l=T.b(r=>r.pasang('kain',tabung(.007,.007,1,{sisi:4,r:0}),{warna:'#fff'}),{y:.33})
    const ulur=()=>{const {x,y}=g.position,d=Math.hypot(x,y-.33);l.scale.y=d;l.rotation.z=-Math.atan2(x,y-.33)};ulur()
    T.tiap(w=>{g.rotation.z=-.18+.08*sin(w*1.3)})
    return ()=>T.m(3.2,k=>{const n=pulang(k);g.position.set(.12+.5*sin(k*TAU)*n,.98+.85*n,0);g.rotation.z=-.18-.5*cos(k*TAU)*n;ulur()},{ease:'rata',utama:true})
  },
  rumah(T){
    T.p('batu',kotak(1.02,.07,.84,{r:.02})).p('mainan',kotak(.86,.52,.68,{r:.03}),{y:.05,warna:putih}).p('mainan',pahat([[-.42,0],[.42,0],[0,.34]],.66,{r:.01}),{y:.56,warna:putih})
    for(const s of [-1,1])T.p('mainan',kotak(.62,.07,.86,{r:.025}),{x:s*.235,y:.68,rz:-s*.68,warna:T.u})
    T.p('bata',kotak(.12,.3,.12,{r:.01}),{x:.25,y:.78,z:-.15}).p('kayuGelap',kotak(.22,.34,.02,{r:.01}),{x:-.14,y:.07,z:.335})
    const j=T.b(r=>{r.pasang('lampu',kotak(.18,.18,.02,{r:.01}),{bahan:{terang:.75}});r.pasang('kayu',kotak(.2,.02,.03,{r:0}),{y:.08}).pasang('kayu',kotak(.02,.2,.03,{r:0}),{y:-.01})},{x:.22,y:.24,z:.342})
    const p=T.b(r=>{r.pasang('mainan',kotak(.2,.32,.035,{r:.015}),{x:.1,warna:T.c}).pasang('kuningan',bola(.018,{sisi:8}),{x:.165,y:.14,z:.02})},{x:-.24,y:.08,z:.35})
    const asap=[0,1,2].map(()=>T.b(r=>r.pasang('polos',bola(.08,{sisi:9}),{warna:'#fff'}),{x:.25,y:1.1,z:-.15,s:.001}))
    return ()=>T.m(2.6,k=>{p.rotation.y=-1.7*min(1,2.2*pulang(k));j.scale.setScalar(1+.12*pulang(k));asap.forEach((a,i)=>{const u=(k*2+i/3)%1;a.position.set(.25+.12*u,1.08+.5*u,-.15);a.scale.setScalar(k>.98?.001:.4+.9*pulang(u))})})
  },
  masjid(T){
    T.p('batu',kotak(1.16,.07,.96,{r:.02})).p('marmer',kotak(.8,.46,.7,{r:.02}),{x:-.12,y:.05}).p('ubin',kotak(.83,.08,.73,{r:.01}),{x:-.12,y:.4,bahan:{skala:.4}}).p('marmer',kotak(.86,.05,.76,{r:.015}),{x:-.12,y:.49}).p('marmer',tabung(.28,.27,.1,{sisi:24}),{x:-.12,y:.53})
      .p('mainan',kubah(.27,.33,{gembung:.5,sisi:26}),{x:-.12,y:.62,warna:T.v?T.u:'#2b9a9b'}).p('kuningan',tabung(.01,.008,.12,{sisi:6}),{x:-.12,y:.96}).p('kuningan',bintang(.055,.02,{r:.004}),{x:-.12,y:1.12})
      .p('marmer',tabung(.1,.085,.96,{sisi:12}),{x:.44,y:.05}).p('marmer',tabung(.13,.13,.05,{sisi:12}),{x:.44,y:.78}).p('mainan',kubah(.09,.14,{gembung:.5,sisi:14}),{x:.44,y:1.01,warna:T.v?T.u:'#2b9a9b'}).p('kuningan',bintang(.04,.018,{r:.004}),{x:.44,y:1.22})
    for(const x of [-.38,-.12,.14])T.p('marmer',pahat([...lengkung(.2,.32),...lengkung(.14,.27).reverse()],.05,{r:.008}),{x,y:.07,z:.36})
    const l=T.b(r=>{for(const x of [-.38,-.12,.14])r.pasang('lampu',pahat(lengkung(.14,.27),.02,{r:0}),{x,y:.07,z:.345,bahan:{terang:.8}});r.pasang('lampu',tabung(.06,.06,.07,{sisi:10}),{x:.44,y:.86,bahan:{terang:.9}})},{})
    const c=T.pendar(-.12,.42,.42,.62,{kuat:0,tegak:true})
    return ()=>T.m(2.6,k=>{c.visible=true;c.scale.setScalar(.2+.9*pulang(k));l.position.z=.004*pulang(k);if(k>=1)c.visible=false})
  },
  mercusuar(T){
    T.p('batuKarang',batu(.42,{biji:3,pipih:.42})).p('mainan',bubut([[.26,.12],[.22,.42]],{sisi:22}),{warna:putih}).p('mainan',bubut([[.22,.42],[.19,.68]],{sisi:22}),{warna:T.u}).p('mainan',bubut([[.19,.68],[.165,.92],[0,.92]],{sisi:22}),{warna:putih}).p('kayuGelap',tabung(.23,.23,.04,{sisi:18}),{y:.92})
      .p('kaca',tabung(.12,.12,.18,{sisi:14,r:0}),{y:.96,bahan:{kaca:[.35,.7]}}).p('mainan',bubut([[.17,0],[.15,.03],[.05,.14],[0,.16]],{sisi:18}),{y:1.14,warna:T.u}).p('kuningan',bola(.03,{sisi:8}),{y:1.28}).p('mainan',kotak(.12,.2,.04,{r:.03}),{y:.14,z:.245,warna:T.c})
    const l=T.b(r=>{r.pasang('lampu',bola(.075,{sisi:12}),{y:-.07,bahan:{terang:2}});for(const s of [0,PI])r.pasang('kaca',bubut([[.05,.05],[.22,1.15]],{sisi:14}).rotateX(PI/2),{ry:s,warna:'#ffe7a0',bahan:{kaca:[.2,.12],pancar:'#ffd776',terang:.5}})},{y:1.05})
    T.tiap(w=>{l.rotation.y=w*.5})
    return ()=>T.m(3,k=>{l.rotation.y+=.09*pulang(k)},{ease:'rata',utama:true})
  },
  jembatan(T){
    T.d('kaca',kotak(.5,.03,1.1,{r:.01}),{warna:'#49b7e8',bahan:{kaca:[.8,.95],kasar:.08}})
    const y=x=>.12+.3*cos(x*1.45)
    const n=13
    for(let i=0;i<n;i++){const x=-.78+i*1.56/(n-1);T.p('kayu',kotak(.115,.04,.46,{r:.01}),{x,y:y(x),rz:-.43*sin(x*1.45)})
      if(i%3===0)for(const z of [-1,1])T.p('mainan',tabung(.022,.018,.26,{sisi:8}),{x,y:y(x),z:z*.22,warna:T.u})}
    for(const z of [-1,1])T.p('mainan',tali([-.78,-.4,0,.4,.78].map(x=>[x,y(x)+.24,z*.22]),{r:.024,sisi:7,ruas:18}),{warna:T.k})
    for(const s of [-1,1])T.p('batu',kotak(.2,.2,.52,{r:.03}),{x:s*.74})
    const b=T.b(r=>belang(lengkungProfil([[0,-.09],[.09,0],[0,.09]],10),6,[T.c,putih])(r),{x:-.66,y:y(-.66)+.13})
    return async()=>{const w=k=>{const x=-.66+1.32*k;b.position.set(x,y(x)+.13,0);b.rotation.z=-x*11};await T.m(1.4,w);await T.t(.3);await T.m(1.4,k=>w(1-k))}
  },
  tenda(T){
    T.p('kain',pahat([[-.52,0],[-.4,0],[0,.72],[.4,0],[.52,0],[0,.88]],.9,{r:.01}),{warna:T.u}).p('kain',pahat([[-.42,0],[.42,0],[0,.74]],.03,{r:.005}),{z:-.42,warna:T.k}).p('kain',kotak(.9,.02,.86,{r:.005}),{warna:T.c}).p('kayu',tabung(.02,.02,.96,{sisi:7}),{z:.47}).p('kain',pahat([[0,0],[.2,.05],[0,.11]],.015,{r:.004}),{y:.86,z:.47,warna:T.k})
    for(const s of [-1,1])for(const z of [-.4,.4])T.p('kain',tali([[s*.4,.24,z],[s*.68,.02,z]],{r:.008,sisi:4,ruas:2}),{warna:'#c9ae7c'}).p('kayu',tabung(.018,.012,.09,{sisi:6}),{x:s*.68,z})
    const f=[-1,1].map(s=>T.b(r=>r.pasang('kain',pahat(s<0?[[.02,0],[.4,0],[.4,.7]]:[[-.02,0],[-.4,0],[-.4,.7]],.015,{r:.004}),{warna:'#fff0cf'}),{x:s*.4,z:.44}))
    const l=T.b(r=>r.pasang('lampu',bola(.08,{sisi:10}),{bahan:{terang:1.8}}),{y:.24,z:.05}),c=T.pendar(0,.3,.2,.5,{kuat:.7,tegak:true})
    c.visible=false
    return ()=>T.m(2.8,k=>{const n=min(1,2.2*pulang(k));f[0].rotation.y=-1.9*n;f[1].rotation.y=1.9*n;l.scale.setScalar(1+.5*n);c.visible=k<1;c.scale.setScalar(.01+.55*n)})
  },
  jam(T){
    T.p('batu',kotak(.62,.09,.62,{r:.02})).p('bata',kotak(.46,.74,.46,{r:.02}),{y:.08}).p('marmer',kotak(.56,.05,.56,{r:.015}),{y:.8}).p('mainan',pahat([[-.32,0],[.32,0],[0,.34]],.1,{r:.01}),{y:.85,z:.2,warna:T.u}).p('mainan',bubut([[.4,0],[.36,.05],[0,.46]],{sisi:4,mulai:PI/4}),{y:.84,warna:T.u}).p('kuningan',bola(.045,{sisi:10}),{y:1.27})
      .p('kuningan',tabung(.2,.2,.05,{sisi:26}).rotateX(PI/2),{y:.56,z:.21}).p('polos',tabung(.175,.175,.03,{sisi:26,r:0}).rotateX(PI/2),{y:.56,z:.245,warna:'#fff8e6'}).p('mainan',kotak(.15,.24,.03,{r:.03}),{y:.08,z:.225,warna:T.c})
    for(let i=0;i<12;i++)T.p('polos',kotak(.014,.034,.01,{r:0}),{x:.145*sin(TAU*i/12),y:.56+.145*cos(TAU*i/12)-.017,z:.275,warna:gelap})
    const a=T.b(r=>r.pasang('polos',kotak(.022,.1,.012,{r:.003}),{y:-.01,warna:gelap}),{y:.56,z:.285,rz:-1}),b=T.b(r=>r.pasang('polos',kotak(.016,.15,.012,{r:.003}),{y:-.01,warna:'#c94b36'}),{y:.56,z:.3})
    T.tiap(w=>{b.rotation.z=-w*.12;a.rotation.z=-1-w*.01})
    return ()=>T.m(2.8,k=>{b.rotation.z=-TAU*2*k;a.rotation.z=-1-TAU*k/6;T.isi.rotation.z=.03*sin(k*28)*(k>.75?1-k:0)*4},{utama:true})
  },
  sumur(T){
    T.p('batu',bubut([[.38,0],[.4,.02],[.4,.36],[.42,.38],[.42,.42],[.31,.42],[.31,.05],[0,.05]],{sisi:20})).p('kaca',tabung(.31,.31,.02,{sisi:20,r:0}),{y:.14,warna:'#2f9fd6',bahan:{kaca:[.85,.95],kasar:.08}})
    for(const s of [-1,1])T.p('kayuTua',kotak(.06,.82,.06,{r:.01}),{x:s*.35,y:.34}).p('genteng',kotak(.46,.05,.72,{r:.015}),{x:s*.19,y:1.14,rz:-s*.6,warna:T.u})
    const g=T.b(r=>{r.pasang('kayu',tabung(.05,.05,.7,{sisi:10}).rotateZ(PI/2),{x:.35});r.pasang('kain',tabung(.064,.064,.22,{sisi:10}).rotateZ(PI/2),{x:.11,warna:'#d9bd86'});r.pasang('besi',tali([[.35,0,0],[.46,0,0],[.46,.13,0],[.56,.13,0]],{r:.016,sisi:6,ruas:12}))},{y:.9})
    const e=T.b(r=>{r.pasang('kayu',bubut([[.07,0],[.1,.15],[.085,.15],[.06,.02],[0,.02]],{sisi:12})).pasang('besi',tabung(.09,.093,.02,{sisi:12,r:0}),{y:.09}).pasang('besi',cincin(.085,.008,{busur:PI,sisi:12,ruas:5}).rotateX(PI/2),{y:.14})},{y:.5}),l=T.b(r=>r.pasang('kain',tabung(.01,.01,1,{sisi:4,r:0}),{y:-1,warna:'#d9bd86'}),{y:.88})
    const turun=y=>{e.position.y=y;l.scale.y=max(.01,.88-y-.22)};turun(.5)
    return ()=>T.m(3.2,k=>{const n=pulang(k);turun(.5-.42*n);g.rotation.x=n*12})
  },
  kastel(T){
    const bagian=[]
    const k=(isi,x,y,z)=>bagian.push(T.b(isi,{x,y,z}))
    const menara=(w,a)=>r=>{r.pasang('mainan',tabung(.15,.14,.5,{sisi:16}),{warna:w});r.pasang('mainan',tabung(.17,.17,.07,{sisi:16}),{y:.48,warna:putih});r.pasang('mainan',bubut([[.18,.54],[0,.86]],{sisi:16}),{warna:a});r.pasang('polos',kotak(.05,.1,.02,{r:.02}),{y:.28,z:.14,warna:gelap})}
    k(r=>{r.pasang('mainan',kotak(.8,.36,.56,{r:.02}),{warna:T.k});for(const x of [-.3,-.1,.1,.3])for(const z of [-.25,.25])r.pasang('mainan',kotak(.1,.08,.06,{r:.01}),{x,z,y:.36,warna:T.k});r.pasang('kayuGelap',pahat(lengkung(.22,.27),.03,{r:.005}),{z:.285})},0,0,0)
    for(const x of [-.42,.42])for(const z of [-.27,.27])k(menara(z<0?T.c:T.h,T.u),x,0,z)
    k(menara(putih,T.u),0,.36,0)
    k(r=>{r.pasang('kayu',tabung(.012,.012,.24,{sisi:6})).pasang('kain',pahat([[0,.1],[.18,.16],[0,.23]],.012,{r:.003}),{warna:T.u})},0,1.18,0)
    return ()=>T.m(2.6,q=>bagian.forEach((g,i)=>{const y=[0,0,0,0,0,.36,1.18][i],u=min(1,max(0,q*1.9-i*.13)),v=1-u;g.position.y=y+v*v*1.1*min(1,q*9);g.scale.setScalar(q>=1?1:.7+.3*u)}),{ease:'rata'})
  },
  balok(T){
    const s=[[-.27,0,.36,T.u],[.27,0,.36,T.c],[0,.36,.34,T.k],[-.02,.7,.28,T.h],[.01,.98,.2,T.u]],q=s.map(([x,y,l,w],i)=>T.b(r=>{r.pasang('mainan',kotak(l,l,l,{r:.03,ruas:2}),{y:-l/2,warna:w});for(const [dx,dz,ry] of [[0,l/2,0],[l/2,0,PI/2],[-l/2,0,-PI/2],[0,-l/2,PI]])r.pasang('mainan',bintang(l*.22,.012,{r:.003}),{x:dx,z:dz,ry,warna:'#fff3d6'})},{x,y:y+l/2,ry:[.1,-.12,.25,-.2,.4][i]}))
    return async()=>{const a=q.map(g=>({p:g.position.clone(),r:g.rotation.y})),j=[[-.7,.18,.1],[.66,.18,.25],[-.25,.17,.62],[.4,.14,.62],[.05,.1,.95]]
      await T.m(.75,k=>q.forEach((g,i)=>{const [x,y,z]=j[i];g.position.set(a[i].p.x+(x-a[i].p.x)*k,a[i].p.y+(y-a[i].p.y)*k*k+.2*pulang(k),z*k);g.rotation.z=-k*PI/2*(i%2?1:-1)*(i>1?2:1)}),{ease:'rata'});await T.t(.45)
      await T.m(1.6,k=>q.forEach((g,i)=>{const [x,y,z]=j[i],u=min(1,max(0,k*2.2-i*.3)),h=u*u*(3-2*u);g.position.set(x+(a[i].p.x-x)*h,y+(a[i].p.y-y)*h+.35*pulang(h),z*(1-h));g.rotation.z=(1-h)*-PI/2*(i%2?1:-1)*(i>1?2:1)}),{ease:'rata'})}
  },
  gasing(T){
    const b=T.b(r=>{r.pasang('mainan',bubut(lengkungProfil([[.02,0],[.14,.13],[.36,.3],[.36,.36]],14),{sisi:26}),{warna:T.u}).pasang('mainan',bubut([[.36,.36],[.37,.41],[.34,.45]],{sisi:26}),{warna:T.k}).pasang('mainan',bubut(lengkungProfil([[.34,.45],[.2,.52],[.05,.56],[0,.56]],10),{sisi:26}),{warna:T.c}).pasang('kayu',tabung(.035,.03,.24,{sisi:10}),{y:.54}).pasang('besi',bola(.025,{sisi:8}),{y:-.02})
      for(let i=0;i<6;i++)r.pasang('mainan',bola(.045,{sisi:8,pipih:.5}),{x:.27*cos(TAU*i/6),z:.27*sin(TAU*i/6),y:.47,warna:putih})},{y:.03,rz:.42,x:-.12})
    return ()=>T.m(3.2,k=>{const n=min(1,k*6),s=1-k;b.rotation.set(0,0,0);b.rotation.order='YZX';const a=.42*(1-n)+(k>.7?(k-.7)/.3*.42:.05*n);b.rotation.y=k*70*(.4+.6*s)*n;b.rotation.z=a;b.position.set(-.12*(1-n)+.25*sin(k*9)*n*s,.03,.2*cos(k*9)*n*s-(k>=1?0:0));if(k>=1){b.rotation.set(0,0,.42);b.position.set(-.12,.03,0)}},{ease:'rata'})
  },
  bola(T){
    const b=T.b(r=>{belang(lengkungProfil([[0,-.36],[.255,-.255],[.36,0],[.255,.255],[0,.36]],18),6,[T.u,putih,T.c,putih,T.k,putih])(r);for(const s of [-1,1])r.pasang('mainan',bola(.07,{sisi:12,pipih:.3}),{y:s>0?.335:-.38,warna:putih})},{y:.36,rz:.4})
    return ()=>T.m(2,k=>{const f=[0,.42,.74,.93,1.001],i=f.findIndex(v=>k<v),u=(k-f[i-1])/(f[i]-f[i-1]),t=i<1?0:pulang(u);b.position.y=.36+[0,1,.5,.18,.05][max(0,i)]*t;const q=t<.12&&k<.95?1-.14*(1-t/.12):1;b.scale.set(1+(1-q)*.6,q,1+(1-q)*.6);b.rotation.x=k*TAU},{ease:'rata'})
  },
  kejutan(T){
    T.p('mainan',kotak(.6,.06,.6,{r:.02}),{warna:T.u})
    for(const [x,z,l,d] of [[0,.28,.6,.05],[0,-.28,.6,.05],[.28,0,.05,.6],[-.28,0,.05,.6]])T.p('mainan',kotak(l,.52,d,{r:.015}),{x,z,warna:T.u})
    for(const [x,z,ry] of [[0,.31,0],[.31,0,PI/2],[-.31,0,-PI/2]])T.p('mainan',bintang(.15,.02,{r:.005}),{x,y:.27,z,ry,warna:T.k})
    T.p('kuningan',tali([[.31,.3,.12],[.42,.3,.12],[.42,.18,.12],[.5,.18,.12]],{r:.018,sisi:6,ruas:12}))
    const t=T.b(r=>r.pasang('mainan',kotak(.64,.07,.64,{r:.025}),{z:.31,warna:T.c}),{y:.52,z:-.31})
    const p=T.b(r=>r.pasang('besi',tali(Array.from({length:41},(_,i)=>[.13*cos(i*.9),i/40,.13*sin(i*.9)]),{r:.02,sisi:5,ruas:110}),{warna:'#dfe5ea'}),{y:.06,s:1}),b=T.b(r=>{r.pasang('mainan',bintang(.24,.13,{r:.03,n:5,dalam:.12}),{warna:'#f6c12f'})},{y:.35})
    const naik=h=>{p.scale.y=h;b.position.y=.1+h+.16;p.visible=b.visible=h>.16};naik(.15)
    return async()=>{await T.m(.5,k=>{T.isi.position.x=.018*sin(k*70);T.isi.rotation.z=.02*sin(k*50)},{ease:'rata'});T.isi.position.x=0;T.isi.rotation.z=0;T.percik(0,.8,0)
      await T.m(1.3,k=>{t.rotation.x=-2*min(1,k*6);naik(.15+(.75+.4*Math.exp(-4*k)*cos(k*26))*min(1,k*9));b.rotation.y=k*TAU},{ease:'rata'});await T.t(.5);await T.m(.6,k=>{naik(.9-.75*k);t.rotation.x=-2*(1-k*k)})}
  },
  cincin(T){
    T.p('kayu',tabung(.4,.38,.08,{sisi:26})).p('kayu',tabung(.045,.04,.92,{sisi:12}),{y:.06}).p('mainan',bola(.075,{sisi:12}),{y:.93,warna:T.u})
    const w=[T.u,'#ef8b3b',T.k,T.h,T.c],q=w.map((c,i)=>T.b(r=>r.pasang('mainan',cincin(.27-i*.038,.082-i*.003,{sisi:26,ruas:12}),{warna:c}),{y:.09+i*.155}))
    return ()=>T.m(2.8,k=>q.forEach((g,i)=>{const n=4-i,u=min(1,max(0,k*2.6-n*.12)),d=min(1,max(0,k*2.6-1.1-i*.2)),h=u*(1-d);g.position.y=.09+i*.155+h*(.75+i*.12);g.rotation.y=h*3;g.rotation.x=.4*sin(h*PI)*(i%2?1:-1)}),{ease:'rata'})
  },
  kitiran(T){
    T.d('kayuTua',bola(.16,{sisi:14,pipih:.4}),{warna:'#7a5233'}).p('kayu',tabung(.022,.02,.86,{sisi:8}),{y:.02})
    const b=T.b(r=>{for(let i=0;i<4;i++)r.di({rz:i*PI/2},q=>{q.pasang('kain',pahat([[0,0],[.34,.34],[0,.4]],.016,{r:.004}),{ry:-.22,warna:[T.u,T.k,T.c,T.h][i]}).pasang('kain',pahat([[0,0],[.0,.4],[-.05,.18]],.016,{r:.004}),{ry:.5,z:.02,warna:putih})});r.pasang('kuningan',bola(.045,{sisi:10}),{y:-.045,z:.03})},{y:.84,z:.05})
    T.tiap(w=>{b.rotation.z=w*.5})
    return ()=>T.m(2.8,k=>{b.rotation.z+=.45*pulang(k)},{ease:'rata',utama:true})
  },
  yoyo(T){
    T.p('kayu',kotak(.6,.07,.44,{r:.02})).p('kayu',tabung(.03,.026,1.24,{sisi:9}),{x:-.24,y:.05}).p('kayu',tali([[-.24,1.27,0],[-.1,1.33,0],[.08,1.32,0]],{r:.026,sisi:7,ruas:10})).p('kuningan',cincin(.035,.01,{sisi:12,ruas:6}).rotateX(PI/2),{x:.08,y:1.26})
    const y=T.b(r=>{for(const s of [-1,1])r.pasang('mainan',bubut([[0,0],[.19,0],[.22,.03],[.2,.09],[.06,.11],[0,.11]],{sisi:26}).rotateX(s*PI/2),{z:s*.018,warna:T.u}).pasang('mainan',bintang(.1,.02,{r:.004}),{z:s*.13,warna:T.k})},{x:.08,y:.9}),l=T.b(r=>r.pasang('kain',tabung(.009,.009,1,{sisi:4,r:0}),{y:-1,warna:'#fff'}),{x:.08,y:1.29})
    const t=h=>{y.position.y=h;l.scale.y=1.29-h};t(.9)
    return ()=>T.m(2.8,k=>{const n=abs(sin(k*PI*2));t(.9-.56*n);y.rotation.z=n*22},{ease:'rata'})
  },
  cangkir(T){
    T.p('mainan',tabung(.7,.68,.09,{sisi:36}),{warna:T.k})
    const p=T.b(r=>{r.pasang('mainan',tabung(.62,.62,.04,{sisi:34}),{warna:putih}).pasang('kuningan',tabung(.05,.04,.42,{sisi:12}),{y:.03}).pasang('mainan',bola(.09,{sisi:14}),{y:.42,warna:T.u})},{y:.08}),c=[T.u,T.c,T.h].map((w,i)=>{const g=T.b(r=>{r.pasang('mainan',bubut(lengkungProfil([[.1,0],[.17,.08],[.2,.22],[.21,.24]],8).concat([[.18,.24],[.15,.09],[0,.06]]),{sisi:20}),{warna:w}).pasang('mainan',cincin(.07,.02,{busur:PI*1.2,sisi:12,ruas:7}).rotateX(PI/2).rotateZ(-PI*.6),{x:.21,y:.08,warna:w}).pasang('kuningan',tabung(.07,.07,.02,{sisi:12}),{y:.17})},{});p.add(g);g.position.set(.36*cos(TAU*i/3),.04,.36*sin(TAU*i/3));return g})
    return ()=>T.m(3.6,k=>{p.rotation.y=TAU*2*k;c.forEach((g,i)=>{g.rotation.y=-k*TAU*3*(i%2?1:-1)})})
  },
  kue(T){
    T.p('marmer',bubut([[.16,0],[.05,.05],[.05,.12],[.5,.15],[.52,.19],[0,.19]],{sisi:30}))
    const sepotong=(r,a,b)=>{r.pasang('mainan',bubut([[0,.19],[.4,.19],[.4,.31],[0,.31]],{sisi:22,mulai:a,busur:b}),{warna:'#e8b878'}).pasang('mainan',bubut([[0,.31],[.405,.31],[.405,.37],[0,.37]],{sisi:22,mulai:a,busur:b}),{warna:'#e4574f'}).pasang('mainan',bubut([[0,.37],[.4,.37],[.4,.49],[0,.49]],{sisi:22,mulai:a,busur:b}),{warna:'#e8b878'}).pasang('mainan',bubut([[0,.49],[.42,.49],[.42,.54],[.38,.57],[0,.57]],{sisi:22,mulai:a,busur:b}),{warna:putih})
      for(const q of [a,a+b]){const s=q===a?1:-1;r.pasang('mainan',pahat([[0,.19],[.4,.19],[.4,.55],[0,.55]],.012,{r:0}),{ry:q-PI/2,warna:'#efc58b'})}}
    const buahS=(r,a)=>r.pasang('mainan',bubut(lengkungProfil([[0,0],[.055,.03],[.06,.07],[.02,.14],[0,.145]],8),{sisi:10}),{x:.29*sin(a),y:.56,z:.29*cos(a),warna:'#dc3f33'}).pasang('mainan',bintang(.045,.012,{n:5,dalam:.018,r:0,rebah:true}),{x:.29*sin(a),y:.69,z:.29*cos(a),warna:'#5b9a48'})
    T.s(r=>{sepotong(r,PI/8+.0,TAU-PI/4);for(let i=1;i<8;i++)buahS(r,TAU*i/8)})
    const p=T.b(r=>{sepotong(r,-PI/8,PI/4);buahS(r,0)},{})
    return ()=>T.m(2.6,k=>{const n=min(1,2*pulang(k));p.position.set(0,.16*n,.4*n);p.rotation.x=0})
  },
  teko(T){
    const w=T.u,t=T.b(r=>{r.pasang('mainan',bubut(lengkungProfil([[.14,0],[.3,.12],[.33,.27],[.2,.45],[.15,.47]],16),{sisi:28}),{warna:w}).pasang('mainan',tali([[.27,.17,0],[.43,.24,0],[.5,.42,0],[.58,.45,0]],{r:.045,sisi:10,ruas:14}),{warna:w}).pasang('mainan',tali([[-.27,.36,0],[-.46,.4,0],[-.48,.18,0],[-.29,.13,0]],{r:.032,sisi:8,ruas:16}),{warna:T.k}).pasang('mainan',bola(.16,{sisi:20,pipih:.4}),{y:.43,warna:T.k}).pasang('mainan',bola(.045,{sisi:10}),{y:.54,warna:w}).pasang('mainan',tabung(.332,.332,.03,{sisi:28,r:0}),{y:.25,warna:putih})},{x:-.2,y:.03})
    T.p('kayu',tabung(.66,.64,.04,{sisi:30})).p('mainan',bubut(lengkungProfil([[.07,0],[.13,.05],[.15,.16]],8).concat([[.13,.16],[.1,.05],[0,.03]]),{sisi:18}),{x:.42,y:.04,warna:putih})
    const a=T.b(r=>r.pasang('kaca',tabung(.016,.012,.4,{sisi:8,r:0}),{y:-.4,warna:'#c8792e',bahan:{kaca:[.85,.9],kasar:.1}}),{x:.41,y:.56,s:.001}),i=T.b(r=>r.pasang('polos',tabung(.12,.12,.012,{sisi:16,r:0}),{warna:'#b8691f'}),{x:.42,y:.09,s:.001})
    return ()=>T.m(3.2,k=>{const n=min(1,2.6*pulang(k)),m=n*n*(3-2*n);t.position.set(-.2+.02*m,.03+.34*m,0);t.rotation.z=-.72*m;const tuang=n>=.98;a.scale.setScalar(tuang?1:.001);a.position.set(.36,.56,0);i.scale.setScalar(k<.2||k>.96?.001:min(1,(k-.18)*2.2)+.001);i.position.y=.075+.09*min(1,max(0,(k-.2)*1.7))})
  },
  semangka(T){
    const p=lengkungProfil([[0,-.36],[.27,-.26],[.38,0],[.27,.26],[0,.36]],16),q=[0,1].map(i=>T.b(r=>{r.di({rx:0},s=>{for(let j=0;j<7;j++)s.pasang('mainan',bubut(p,{sisi:3,mulai:i*PI+PI*j/7,busur:PI/7}),{warna:j%2?'#2f7a43':'#5fb25b'})})
      const m=i?-1:1;r.pasang('mainan',pahat(p.concat(p.slice(1,-1).map(([x,y])=>[-x,y]).reverse()),.012,{r:0}),{z:0,ry:PI/2,warna:'#eaf3cf'}).pasang('mainan',pahat(p.map(([x,y])=>[x*.88,y*.88]).concat(p.slice(1,-1).map(([x,y])=>[-x*.88,y*.88]).reverse()),.02,{r:0}),{ry:PI/2,warna:'#e5484d'})
      for(let j=0;j<9;j++)r.pasang('polos',bola(.02,{sisi:6}),{x:-m*.012,y:.2*sin(j*2.4)*(.4+.07*j)-.02,z:.26*cos(j*2.4)*(.4+.07*j),sx:.6,sy:1.4,warna:'#2a2320'})},{y:.37}))
    T.p('kayu',tabung(.52,.5,.035,{sisi:26})).p('mainan',tali([[0,.72,0],[.02,.8,0],[.09,.84,.02]],{r:.018,sisi:6,ruas:8}),{warna:'#4d8a3f'})
    return ()=>T.m(2.8,k=>{const n=min(1,2.4*pulang(k));q[0].position.x=.24*n;q[1].position.x=-.24*n;q[0].rotation.z=-.5*n;q[1].rotation.z=.5*n})
  },
  eskrim(T){
    T.p('kayu',tabung(.26,.24,.06,{sisi:20})).p('kuningan',cincin(.13,.02,{sisi:18,ruas:7}),{y:.34}).p('kuningan',tabung(.012,.012,.3,{sisi:6}),{x:-.13,y:.05}).p('kuningan',tabung(.012,.012,.3,{sisi:6}),{x:.13,y:.05}).p('mainan',bubut([[.01,.06],[.19,.58],[.2,.6],[0,.6]],{sisi:18}),{warna:'#d99a55'})
    for(let i=0;i<5;i++)T.p('mainan',cincin(.05+.03*i,.009,{sisi:16,ruas:5}),{y:.16+i*.085,warna:'#b97838'})
    const b=T.b(r=>{for(const [x,y,z,s,w] of [[-.1,0,.02,.18,'#f3a6b2'],[.12,.01,-.02,.17,'#fff3dc'],[0,.2,.02,.17,'#7a4b30']])r.pasang('mainan',bola(s,{sisi:18}),{x,y,z,warna:w});r.pasang('mainan',bola(.055,{sisi:10}),{y:.51,x:.01,z:.02,warna:'#dc3f33'});for(let i=0;i<9;i++)r.pasang('polos',kotak(.014,.045,.014,{r:.004}),{x:.13*cos(i*2.1),y:.42+.03*(i%3),z:.02+.13*sin(i*2.1),rz:i,warna:[T.c,T.k,T.h][i%3]})},{y:.55})
    return ()=>T.m(1.8,k=>{const a=(1-k)*sin(k*34);b.scale.set(1+.13*a,1-.16*a,1+.13*a);b.rotation.z=.1*(1-k)*sin(k*21)},{ease:'rata'})
  },
  kurma(T){
    T.p('marmer',bubut([[.2,0],[.24,.03],[.5,.1],[.54,.15],[.5,.15],[.2,.06],[0,.06]],{sisi:30})).p('ubin',cincin(.505,.018,{sisi:30,ruas:6}),{y:.125,bahan:{skala:.4}})
    const q=[[0,0,0],[-.2,.02,.12],[.2,.02,.1],[-.02,.02,.24],[-.18,.02,-.14],[.19,.02,-.15],[.02,.13,.06],[-.05,.13,-.1]].map(([x,y,z],i)=>T.b(r=>{r.pasang('mainan',bola(.1,{sisi:14}),{sx:1.55,warna:i%3?'#7b3f22':'#94512a',bahan:{kasar:.4}}).pasang('kayu',tabung(.022,.012,.05,{sisi:7}).rotateZ(-PI/2),{x:.14,y:.1})},{x,y:.07+y,z,ry:i*1.1}))
    return ()=>T.m(2,k=>q.forEach((g,i)=>{const u=min(1,max(0,k*2.2-i*.14));g.position.y=.07+(i>5?.13:i?.02:0)+.34*pulang(u);g.rotation.x=u*TAU}),{ease:'rata'})
  },
  buah(T){
    T.p('kayu',bubut([[.26,0],[.3,.02],[.42,.26],[.44,.28],[.4,.28],[.28,.05],[0,.05]],{sisi:24}),{warna:'#c08a4c'})
    for(let i=0;i<3;i++)T.p('kayu',cincin(.33+.045*i,.016,{sisi:26,ruas:6}),{y:.06+i*.075,warna:'#9a6a35'})
    T.p('kayu',tali([[-.41,.26,0],[-.3,.7,0],[0,.86,0],[.3,.7,0],[.41,.26,0]],{r:.026,sisi:7,ruas:20}),{warna:'#9a6a35'})
    const q=[[-.17,.24,.12,.13,'#dc3f33'],[.15,.24,.14,.14,'#ef8b3b'],[.02,.22,-.16,.14,'#7dbb4f'],[-.02,.36,.02,.13,'#ef8b3b']].map(([x,y,z,s,w])=>T.b(r=>r.pasang('mainan',bola(s,{sisi:16}),{warna:w}).pasang('kayu',tabung(.01,.008,.05,{sisi:5}),{y:2*s-.01}),{x,y,z}))
    q.push(T.b(r=>r.pasang('mainan',tali([[-.2,.06,0],[-.08,.0,0],[.08,.0,0],[.2,.08,0]],{r:.05,sisi:9,ruas:14}),{y:.05,warna:'#f6c93b'}),{x:.05,y:.37,z:.2,ry:.3}))
    return ()=>T.m(2,k=>q.forEach((g,i)=>{const y=[.24,.24,.22,.36,.37][i],u=min(1,max(0,k*1.9-i*.18));g.position.y=y+.5*pulang(u);g.rotation.y=(i===4?.3:0)+u*TAU}),{ease:'rata'})
  },
  jus(T){
    T.p('mainan',bubut([[.27,0],[.27,.05],[.2,.24],[0,.24]],{sisi:22}),{warna:T.u}).p('kuningan',tabung(.05,.05,.03,{sisi:14}).rotateX(PI/2),{y:.1,z:.245})
    const c=T.b(r=>r.pasang('polos',bubut([[.13,0],[.185,.36],[0,.36]],{sisi:20}),{warna:'#f59a35',bahan:{kasar:.2}}),{y:.27}),b=[0,1,2].map(i=>T.b(r=>r.pasang('mainan',bola(.07,{sisi:12}),{warna:['#ef8b3b','#dc3f33','#f6c93b'][i]}),{x:.08*cos(i*2.1),y:.6,z:.08*sin(i*2.1)}))
    T.p('kaca',bubut([[.15,.25],[.215,.76],[.225,.78],[.2,.78],[.14,.27]],{sisi:22}),{warna:'#e6f6fb',bahan:{kaca:[.22,.8],kasar:.05}}).p('mainan',bubut([[.225,.77],[.22,.83],[.08,.86],[0,.86]],{sisi:20}),{warna:T.k}).p('mainan',tali([[.2,.7,0],[.36,.66,0],[.34,.4,0],[.17,.36,0]],{r:.026,sisi:8,ruas:14}),{warna:T.u})
    return ()=>T.m(2.6,k=>{const n=pulang(k)>.25?1:pulang(k)*4;T.isi.position.x=.008*sin(k*190)*n;b.forEach((g,i)=>{const a=i*2.1+k*40*n;g.position.set(.09*cos(a),.6-.18*n+.05*sin(a*2),.09*sin(a))});c.scale.y=1+.14*n*(1+.2*sin(k*60));c.rotation.y=k*50},{ease:'rata'})
  },
  pemanggang(T){
    T.p('mainan',kotak(.84,.5,.5,{r:.12,ruas:3}),{y:.05,warna:T.u}).p('besi',kotak(.6,.02,.3,{r:.005}),{y:.545,warna:'#dfe5ea'}).p('polos',kotak(.54,.02,.07,{r:.005}),{y:.555,z:.08,warna:gelap}).p('polos',kotak(.54,.02,.07,{r:.005}),{y:.555,z:-.08,warna:gelap}).p('kuningan',tabung(.045,.045,.04,{sisi:12}).rotateX(PI/2),{x:.24,y:.18,z:.24}).p('mainan',bintang(.09,.02,{r:.005}),{x:-.1,y:.3,z:.255,warna:T.k})
    for(const x of [-.3,.3])for(const z of [-.16,.16])T.p('karet',tabung(.04,.04,.06,{sisi:9}),{x,z})
    const t=T.b(r=>r.pasang('mainan',kotak(.06,.05,.14,{r:.02}),{warna:gelap}),{x:.44,y:.4}),bentuk=[[-.2,0],[.2,0],[.2,.24],[.24,.32],[.17,.4],[-.17,.4],[-.24,.32],[-.2,.24]]
    const q=[-.08,.08].map(z=>T.b(r=>{r.pasang('mainan',pahat(bentuk,.055,{r:.015}),{warna:'#a86a32'}).pasang('mainan',pahat(bentuk.map(([x,y])=>[x*.84,.03+y*.86]),.062,{r:.004}),{warna:'#f0cf95'})},{y:.26,z}))
    return async()=>{await T.m(.5,k=>{t.position.y=.4-.22*k;q.forEach(g=>{g.position.y=.26-.16*k})});await T.t(.6);await T.m(.9,k=>{t.position.y=.18+.22*min(1,k*5);q.forEach((g,i)=>{g.position.y=.1+(k<.7?1.05*pulang(k/.7)+.16*k/.7:.16);g.rotation.x=(i?-1:1)*.25*pulang(min(1,k/.7))})},{ease:'rata'})}
  },
  teropong(T){
    for(let i=0;i<3;i++)T.p('kayu',tali([[0,.66,0],[.34*cos(TAU*i/3+.5),0,.34*sin(TAU*i/3+.5)]],{r:.026,sisi:7,ruas:2}))
    T.p('kuningan',bola(.07,{sisi:12}),{y:.62})
    const t=T.b(r=>{r.pasang('mainan',tabung(.075,.105,.62,{sisi:20}).rotateZ(-PI/2),{x:-.24,warna:T.c}).pasang('kuningan',tabung(.12,.12,.06,{sisi:20}).rotateZ(-PI/2),{x:.36}).pasang('kuningan',tabung(.082,.082,.04,{sisi:18}).rotateZ(-PI/2),{x:.02}).pasang('mainan',tabung(.05,.055,.16,{sisi:16}).rotateZ(-PI/2),{x:-.38,warna:gelap}).pasang('polos',bola(.095,{sisi:14}),{x:.4,y:-.095,sx:.35,warna:'#9fdcf2',bahan:{kasar:.08}})},{y:.78,rz:.42})
    const s=T.b(r=>r.pasang('lampu',bintang(.12,.04,{r:.01,n:5,dalam:.055}),{bahan:{terang:1.9}}),{x:.68,y:1.12,s:.001})
    return ()=>T.m(2.8,k=>{const n=pulang(k);t.rotation.z=.42+.22*n;t.rotation.y=.35*sin(k*TAU);s.scale.setScalar(max(.001,min(1,n*1.6)));s.rotation.y=k*TAU;s.position.set(.66+.1*sin(k*TAU),1.12+.12*n,0)})
  },
  bulan(T){
    T.p('kayu',tabung(.26,.24,.06,{sisi:20})).p('kuningan',tabung(.016,.016,.34,{sisi:8}),{y:.05})
    const sabit=[];for(let i=0;i<=20;i++){const a=-1.95+3.9*i/20;sabit.push([.42*cos(a+PI),.42*sin(a+PI)])}for(let i=20;i>=0;i--){const a=-1.72+3.44*i/20;sabit.push([.13+.36*cos(a+PI)*.98,.36*sin(a+PI)*1.08])}
    const b=T.b(r=>{r.pasang('mainan',pahat(sabit,.13,{r:.035}),{warna:'#ffe39a',bahan:{pancar:'#ffc95a',terang:.42}});for(const [x,y,s] of [[-.34,.1,.03],[-.28,-.17,.04],[-.36,-.03,.022]])r.pasang('mainan',bola(s,{sisi:8,pipih:.4}).rotateX(PI/2),{x,y,z:.06,warna:'#f0c469'})},{x:.06,y:.8,rz:-.25}),c=T.pendar(0,.8,-.09,.75,{kuat:.5,warna:'#ffe3a0',tegak:true})
    const s=[[.3,.98,.07],[.16,.74,.05]].map(([x,y,j],i)=>T.b(r=>r.pasang('lampu',bintang(j,.025,{r:.006,n:5,dalam:j*.45}),{bahan:{terang:1.4}}),{x,y}))
    return ()=>T.m(2.6,k=>{b.rotation.z=-.25+.3*sin(k*TAU);c.scale.setScalar(.75+.45*pulang(k));s.forEach((g,i)=>{g.rotation.y=k*TAU*(i+1);g.scale.setScalar(1+.5*pulang(k))})})
  },
  pelangi(T){
    const w=['#e2553d','#ef8b3b','#f6c93b','#58ab62','#3f83cf','#8d66cf'],q=w.map((c,i)=>T.b(r=>r.pasang('mainan',cincin(.68-i*.075,.038,{busur:PI,sisi:30,ruas:9}).translate(0,-.038,0).rotateX(PI/2),{warna:c}),{y:.08}))
    for(const s of [-1,1])for(const [x,y,z,j] of [[0,0,0,.15],[-.13,0,.04,.11],[.13,0,.03,.12],[0,.02,.13,.1]])T.p('polos',bola(j,{sisi:12}),{x:s*.5+x,y,z,warna:'#ffffff'})
    q.forEach(g=>g.rotation.x=0)
    return ()=>T.m(2.4,k=>q.forEach((g,i)=>{const u=min(1,max(0,k*2.1-i*.17)),v=1-(1-u)**3;g.scale.setScalar(k>=1?1:.02+.98*v+.08*pulang(u))}),{ease:'rata'})
  },
  awan(T){
    T.p('kayu',tabung(.3,.28,.05,{sisi:20}))
    const a=T.b(r=>{for(const [x,y,z,s] of [[0,0,0,.25],[-.28,-.02,0,.18],[.28,-.01,0,.19],[-.12,.13,.05,.19],[.14,.14,.02,.17],[0,-.02,.16,.17]])r.pasang('polos',bola(s,{sisi:16}),{x,y,z,warna:T.v===1?'#cfd9e6':'#eef4fb'})},{y:.68})
    const n=12,t=Array.from({length:n},()=>T.b(r=>r.pasang('polos',bola(.028,{sisi:7}),{sy:1.6,warna:'#4fb4ea',bahan:{kasar:.15}}),{s:.001})),jatuh=(w,ada)=>t.forEach((g,i)=>{const u=(w+i*.37)%1;g.position.set(-.3+.6*((i*.618)%1),.68-.62*u*u,-.12+.26*((i*.381)%1));g.scale.setScalar(ada&&u>.05?1:.001)})
    T.p('kuningan',tabung(.014,.014,.68,{sisi:7}),{y:.03,z:-.14})
    jatuh(.2,true);T.tiap(w=>jatuh((w*.5)%1,true))
    return ()=>T.m(2.6,k=>{jatuh((k*3.4)%1,true);a.scale.set(1+.08*sin(k*30)*pulang(k),1-.08*sin(k*30)*pulang(k),1)},{ease:'rata',utama:true})
  },
  saturnus(T){
    T.p('kayu',tabung(.28,.26,.06,{sisi:20})).p('kuningan',tabung(.016,.016,.4,{sisi:8}),{y:.05})
    const p=T.b(r=>{r.pasang('mainan',bola(.32,{sisi:26}),{y:-.32,warna:'#e9bf7c'});for(const [y,w,t] of [[-.12,'#d79d57',.05],[.03,'#f4d8a4',.045],[.14,'#cf9450',.035]])r.pasang('mainan',tabung(Math.sqrt(.1035-y*y),Math.sqrt(.1035-(y+t)**2),t,{sisi:26,r:0}),{y,warna:w})
      r.pasang('mainan',bubut([[.42,-.008],[.53,-.008],[.53,.008],[.42,.008]],{sisi:40}),{warna:'#d9c39a'}).pasang('mainan',bubut([[.55,-.007],[.66,-.007],[.66,.007],[.55,.007]],{sisi:40}),{warna:'#b99867'})},{y:.74,rx:.32,rz:.2})
    const b=T.b(r=>r.pasang('mainan',bola(.05,{sisi:10}),{warna:'#dfe5ea'}),{x:.75,y:.74})
    T.tiap(w=>{p.rotation.y=w*.3})
    return ()=>T.m(3,k=>{p.rotation.y+=.12*pulang(k);const a=k*TAU;b.position.set(.78*cos(a),.74+.18*sin(a),.78*sin(a))},{ease:'halus',utama:true})
  },
  lentera(T){
    T.s(r=>lentera(r,{s:1.15,nyala:false}))
    const l=T.b(r=>r.pasang('lampu',bubut(lengkungProfil([[.05,0],[.11,.09],[.1,.2],[.0,.33]],10),{sisi:12}),{bahan:{terang:1.7}}),{y:.22}),c=T.pendar(0,.02,0,1,{kuat:.75}),d=T.pendar(0,.42,.2,.42,{kuat:.6,tegak:true})
    T.nyala=ya=>{l.visible=c.visible=d.visible=ya}
    return async()=>{T.nyala(false);await T.t(.45);T.nyala(true);await T.m(1.6,k=>{const n=1+.35*pulang(k);c.scale.setScalar(n);d.scale.setScalar(.42*n);l.scale.setScalar(n**.5)})}
  },
  satelit(T){
    T.p('kayu',tabung(.28,.26,.06,{sisi:20})).p('kuningan',tabung(.016,.016,.52,{sisi:8}),{y:.05})
    const s=T.b(r=>{r.pasang('kuninganTempa',kotak(.26,.3,.26,{r:.03}),{y:-.15}).pasang('besi',tabung(.02,.02,1.2,{sisi:8}).rotateZ(PI/2),{x:.6});for(const k of [-1,1])for(let i=0;i<2;i++)r.pasang('polos',kotak(.19,.32,.02,{r:.005}),{x:k*(.27+i*.21),y:-.16,warna:'#24508f',bahan:{kasar:.2}}).pasang('besi',kotak(.19,.012,.026,{r:0}),{x:k*(.27+i*.21),y:-.005})
      r.pasang('mainan',bubut([[0,0],[.1,.03],[.17,.1],[.155,.1],[.09,.045],[0,.02]],{sisi:20}).rotateX(PI/2),{z:.13,warna:putih}).pasang('besi',tabung(.008,.008,.12,{sisi:5}).rotateX(PI/2),{z:.14}).pasang('lampu',bola(.022,{sisi:8}),{y:.16,bahan:{terang:1.6,pancar:'#ff6a4a',warna:'#ff8a6a'}})},{y:.8,rx:.12,rz:.12})
    const g=[0,1,2].map(()=>T.b(r=>r.pasang('lampu',cincin(.12,.008,{sisi:20,ruas:5}).rotateX(PI/2),{bahan:{terang:1.2,pancar:'#7fd6ff',warna:'#bdeaff'}}),{y:.8,z:.3,s:.001}))
    T.tiap(w=>{s.rotation.y=.4*sin(w*.4)})
    return ()=>T.m(2.8,k=>{s.rotation.y=k*TAU;g.forEach((q,i)=>{const u=(k*3+i/3)%1;q.position.z=.25+.6*u;q.scale.setScalar(k>.97?.001:.4+1.6*u)})},{utama:true})
  },
  tatasurya(T){
    T.p('kayuGelap',tabung(.74,.72,.06,{sisi:40})).p('kuningan',tabung(.02,.02,.34,{sisi:8}),{y:.05})
    for(const j of [.3,.45,.6])T.p('kuningan',cincin(j,.007,{sisi:44,ruas:5}),{y:.06})
    const m=T.b(r=>{r.pasang('lampu',bola(.15,{sisi:20}),{y:-.15,bahan:{terang:1.5,pancar:'#ffab2e'}});for(let i=0;i<10;i++)r.pasang('lampu',pahat([[-.02,.15],[.02,.15],[0,.23]],.02,{r:0}),{rz:TAU*i/10,bahan:{terang:1.3,pancar:'#ffab2e'}})},{y:.52})
    const q=[[.3,.05,'#c9a27c',3.2],[.45,.075,'#3f83cf',2],[.6,.09,'#d98b52',1]].map(([j,s,w,v],i)=>{const g=T.b(r=>{r.pasang('kuningan',tabung(.009,.009,.36,{sisi:5}),{x:j,y:.02}).pasang('mainan',bola(s,{sisi:14}),{x:j,y:.38,warna:w});if(i===1)r.pasang('mainan',bola(.02,{sisi:7}),{x:j+.12,y:.44,warna:'#dfe5ea'}).pasang('mainan',bola(s*1.01,{sisi:10}),{x:j,y:.38,sx:.7,warna:'#58ab62'});if(i===2)r.pasang('mainan',cincin(.14,.008,{sisi:20,ruas:5}),{x:j,y:.46,warna:'#f1d9ae'})},{y:.05,ry:i*2});g.v=v;return g})
    T.tiap(w=>q.forEach((g,i)=>{g.rotation.y=i*2-w*g.v*.12}))
    return ()=>T.m(3.6,k=>{m.rotation.y=k*TAU;q.forEach(g=>{g.rotation.y-=.035*g.v*pulang(k)})},{ease:'rata',utama:true})
  },

  // Benda pelajaran Bahasa dan alat main.
  apel(T){T.p('mainan',bubut(lengkungProfil([[0,.03],[.12,0],[.25,.16],[.22,.36],[.08,.4],[0,.36]],16),{sisi:22}),{warna:T.u}).p('kayu',tali([[0,.36,0],[.02,.46,0]],{r:.016,sisi:6,ruas:3})).p('mainan',bola(.09,{sisi:10,pipih:.2}),{x:.09,y:.43,rz:.4,sz:.6,warna:'#5b9a48'});return ()=>T.lompat()},
  buku(T){
    T.p('mainan',kotak(.62,.03,.46,{r:.01}),{warna:T.u}).p('polos',kotak(.57,.09,.42,{r:.006}),{x:.015,y:.03,warna:'#fff8e6'}).p('mainan',kotak(.04,.14,.46,{r:.015}),{x:-.3,warna:T.u})
    const s=T.b(r=>r.pasang('mainan',kotak(.62,.03,.46,{r:.01}),{x:.31,warna:T.u}).pasang('mainan',bintang(.1,.014,{r:.003,rebah:true}),{x:.33,y:.028,warna:'#fff3d6'}).pasang('mainan',kotak(.3,.012,.03,{r:0}),{x:.33,y:.026,z:.17,warna:'#fff3d6'}),{x:-.31,y:.12})
    return ()=>T.m(1.8,k=>{s.rotation.z=2.5*min(1,2*pulang(k))})
  },
  topi(T){T.p('kain',bubut([[0,.02],[.25,.02],[.46,.0],[.48,.03],[.27,.06],[.25,.1],[.23,.27],[.16,.34],[0,.35]],{sisi:30}),{warna:T.u}).p('kain',bubut([[.258,.06],[.25,.13]],{sisi:26}),{warna:T.u==='#f3ecdd'?'#e2553d':putih});return ()=>T.lompat()},
  dadu(T){
    const s=.4,t=.105,m=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,1],[-1,1],[1,-1]],[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]],w=T.u===warnaBenda.putih?gelap:'#ffffff'
    const b=T.b(r=>{r.pasang('mainan',kotak(s,s,s,{r:.05,ruas:3}),{y:-s/2,warna:T.u});[[0,0],[0,PI/2],[-PI/2,0],[PI/2,0],[0,-PI/2],[0,PI]].forEach(([rx,ry],i)=>r.di({rx,ry},q=>{for(const [x,y] of m[i])q.pasang('polos',tabung(i?.034:.05,i?.034:.05,.012,{sisi:12,r:0}).rotateX(PI/2),{x:x*t,y:y*t,z:s/2-.004,warna:w})}))},{y:s/2})
    return ()=>T.m(1.2,k=>{b.position.y=s/2+.7*pulang(k);b.rotation.x=k*TAU;b.rotation.y=k*TAU},{ease:'rata'})
  },
  roda(T){const b=T.b(r=>{r.pasang('karet',cincin(.24,.075,{sisi:28,ruas:12}).translate(0,-.075,0).rotateX(PI/2),{warna:'#333b46'}).pasang('mainan',tabung(.2,.2,.08,{sisi:24}).rotateX(PI/2),{z:-.04,warna:T.u}).pasang('mainan',bintang(.13,.12,{r:.008,n:5,dalam:.06}),{warna:'#f4ead2'}).pasang('kuningan',bola(.04,{sisi:8}),{y:-.04,z:.045})},{y:.315});return ()=>T.m(1.6,k=>{const x=.45*sin(k*TAU);b.position.x=x;b.rotation.z=-x*3.2})},
  kado(T){
    const w=T.u,s=.52
    T.p('mainan',kotak(s,s*.74,s,{r:.025}),{warna:w}).p('kain',kotak(s+.012,s*.75,.1,{r:.006}),{warna:T.k}).p('kain',kotak(.1,s*.75,s+.012,{r:.006}),{warna:T.k})
    const t=T.b(r=>{r.pasang('mainan',kotak(s+.07,.12,s+.07,{r:.025}),{warna:w}).pasang('kain',kotak(s+.082,.123,.1,{r:.006}),{warna:T.k}).pasang('kain',kotak(.1,.123,s+.082,{r:.006}),{warna:T.k})
      for(const k of [-1,1])r.pasang('kain',cincin(.1,.03,{sisi:18,ruas:8}).rotateX(PI/2),{x:k*.1,y:.17,rz:k*.5,sy:.75,sz:1.5,warna:T.k}).pasang('kain',tali([[0,.13,0],[k*.12,.13,.12],[k*.2,.125,.2]],{r:.024,sisi:5,ruas:6}),{warna:T.k});r.pasang('kain',bola(.045,{sisi:10}),{y:.13,warna:T.k})},{y:s*.72})
    T.tutup=t
    return ()=>T.lompat()
  },
  kunci(T){
    T.p('kuningan',cincin(.13,.036,{sisi:24,ruas:10}).translate(0,-.036,0).rotateX(PI/2),{x:-.27,y:.17}).p('kuningan',tabung(.034,.034,.5,{sisi:12}).rotateZ(-PI/2),{x:-.15,y:.17}).p('kuningan',kotak(.06,.13,.05,{r:.01}),{x:.31,y:.05}).p('kuningan',kotak(.05,.1,.05,{r:.01}),{x:.2,y:.08}).p('kuningan',bola(.05,{sisi:10}),{x:-.13,y:.12})
    return ()=>T.m(1.4,k=>{T.isi.rotation.y=k*TAU;T.isi.position.y=.3*pulang(k)})
  },
  keranjang(T){
    T.p('kayu',bubut([[.42,0],[.46,.03],[.62,.42],[.65,.45],[.6,.45],[.43,.07],[0,.06]],{sisi:28}),{warna:'#c9935a'})
    for(let i=0;i<5;i++)T.p('kayu',cincin(.475+.036*i,.02,{sisi:32,ruas:6}),{y:.04+i*.085,warna:i%2?'#a8733b':'#d7a566'})
    for(const s of [-1,1])T.p('kayu',cincin(.12,.026,{busur:PI,sisi:16,ruas:7}).translate(0,-.026,0).rotateX(PI/2),{x:s*.62,y:.42,ry:PI/2,warna:'#a8733b'})
    return ()=>T.lompat()
  },
  kotak(T){
    T.p('kayu',kotak(.92,.05,.72,{r:.01}))
    for(const s of [-1,1])T.p('kayu',kotak(.92,.46,.05,{r:.012}),{z:s*.335,warna:s>0?T.u:undefined}).p('kayu',kotak(.05,.46,.62,{r:.012}),{x:s*.435})
    for(const x of [-1,1])for(const z of [-1,1])T.p('kuningan',kotak(.09,.09,.09,{r:.015}),{x:x*.43,z:z*.33,y:.39})
    T.p('mainan',bintang(.13,.02,{r:.005}),{y:.23,z:.37,warna:'#fff3d6'})
    return ()=>T.lompat()
  },
  meja(T){
    T.p('kayu',tabung(.78,.76,.08,{sisi:34}),{y:.74}).p('kain',tabung(.6,.6,.015,{sisi:30,r:0}),{y:.82,warna:T.u})
    for(let i=0;i<4;i++)T.p('kayuGelap',tabung(.05,.065,.75,{sisi:10}),{x:.52*cos(TAU*(i+.5)/4),z:.52*sin(TAU*(i+.5)/4)})
    return ()=>T.lompat()
  }
}
function lengkung(l,t){const s=[[-l/2,0]],k=t-l*.72;for(let i=0;i<=8;i++){const f=i/8;s.push([-l/2+l/2*(1-cos(f*PI/2)),k+(t-k)*sin(f*PI/2)**.88])}for(let i=s.length-2;i>=0;i--)s.push([-s[i][0],s[i][1]]);return s}

export const bunyiMainan={mobil:'klakson',truk:'mesin',kereta:'kereta',perahu:'perahu',pesawat:'pesawat',roket:'roket',balon:'balon',heli:'heli',pohon:'daun',bunga:'daun',mancur:'mancur',kincir:'derit',ayunan:'derit',perosotan:'luncur',jungkit:'jungkit',layangan:'kepak',
  rumah:'pintu',masjid:'klik',mercusuar:'klik',jembatan:'kelereng',tenda:'kepak',jam:'jam',sumur:'timba',kastel:'taruh',balok:'balok',gasing:'gasing',bola:'pantul',kejutan:'pegas',cincin:'taruh',kitiran:'kepak',yoyo:'gasing',cangkir:'gelas',
  kue:'taruh',teko:'tuang',semangka:'krak',eskrim:'plup',kurma:'plup',buah:'gerus',jus:'jus',pemanggang:'roti',teropong:'klik',bulan:'gelas',pelangi:'gelas',awan:'hujan',saturnus:'gasing',lentera:'klik',satelit:'bip',tatasurya:'jam',
  apel:'gerus',buku:'kepak',topi:'taruh',dadu:'balok',roda:'kelereng',kado:'pita',kunci:'kunci',keranjang:'taruh',kotak:'taruh',meja:'taruh'}
export const punyaModel=id=>!!model[id]

/**
 * Buat satu mainan. warna: 0-2 untuk variasi koleksi, atau nama warna ('merah', 'biru', …).
 * Mengembalikan Group dengan userData {id, aksi(), nyala(ya)?, tutup?, selesai()}.
 */
export const buatMainan=(M,id,o)=>rakitMainan(M,id,model[id],o)
/** Rakit benda dari model(T) milik modul lain dengan alat dan gerak yang sama. */
export function rakitMainan(M,id,model,{warna=0,besar=1}={}){
  const g=new Group(),isi=new Group(),v=typeof warna==='number'?warna%3:0,S=perakitBersih(M),D=perakitBersih(M),hidup=[],lepas=[]
  g.add(isi)
  let main=null
  const T={M,g,isi,v,S,p(...a){S.pasang(...a);return T},d(...a){D.pasang(...a);return T},s(f){f(S);return T},
    b(f,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1}={}){const q=new Group(),r=perakitBersih(M);f(r,q);r.jadi(q,{diam:false,nama:id});q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.scale.setScalar(s);isi.add(q);return q},
    m(detik,fn,{utama,...o}={}){const h=M.gerak.dari(detik,fn,{ease:'halus',...o});hidup.push(h);return h},
    t:detik=>{const h=M.gerak.dari(detik,()=>{});hidup.push(h);return h},
    /** Gerak suasana yang pelan. Berhenti sebentar selama gerak ketukan. */
    tiap(fn){lepas.push(M.ambien(w=>{if(!main&&g.parent)fn(w)}))},
    pendar(x,y,z,r,{warna:w='#ffcf7a',kuat=.9,tegak=false}={}){const m=new Mesh(tegak?bidangTegak:bidang,M.pendar({warna:w,kuat}));m.position.set(x,y,z);m.scale.setScalar(r);m.userData.tanpaPeta=true;m.renderOrder=tegak?6:3;isi.add(m);return m},
    percik(x,y,z,o){M.percik?.(g.localToWorld(isi.position.clone().set(x,y,z)),{jumlah:12,...o})},
    lompat:()=>T.m(.7,k=>{isi.position.y=.4*pulang(k);isi.rotation.y=k*TAU})}
  const [a,b,c,h]=palet[v]
  Object.assign(T,{u:a,k:b,c,h})
  if(typeof warna==='string'){T.u=warnaBenda[warna]||warna;T.k=warna==='kuning'?'#e2553d':'#f3b83a'}
  const aksi=model(T)
  S.jadi(isi,{diam:false,nama:id});D.jadi(g,{diam:false,nama:id})
  g.traverse(x=>{if(x.isMesh&&x.material.transparent&&!x.renderOrder)x.renderOrder=4})
  g.scale.setScalar(besar)
  Object.assign(g.userData,{id,besar,tutup:T.tutup,nyala:T.nyala,atur:T.atur,slot:T.slot,
    aksi(){if(main)return main;main=Promise.resolve(aksi()).catch(()=>{}).then(()=>{main=null;isi.position.set(0,0,0);isi.rotation.set(0,0,0)});return main},
    selesai(){for(const x of hidup)x.stop?.();for(const x of lepas)x()}})
  return g
}
/** 'bola:merah:besar' menjadi mainan. Ukuran benda pelajaran disesuaikan supaya enak digeser bersama. */
const skala={mobil:.62,roket:.55,bola:.75,apel:.8,buku:.8,topi:.72,dadu:.9,roda:.9,kado:.75,kunci:.85}
export function buatBendaBahasa(M,kode,tambah=1){
  const [id,warna,ukuran]=kode.split(':'),n=(skala[id]||.7)*({besar:1.4,kecil:.62}[ukuran]||1)*tambah
  return buatMainan(M,id,{warna:warna||0,besar:n})
}
export {bidang,bidangTegak,lingkaran}
