// Studio Bunyi: panjang dan ayunan penggaris yang bergetar, gambar gelombangnya, lalu telepon tali.
import {bola,bubut,cincin,kotak,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {buatRobot} from '../robot.mjs'
import {loncat,papanGelap,papanNama,tarikan,tokohDi} from './alat.mjs'

const {PI,atan2,cos,exp,hypot,sin}=Math
export const panggung=({tegak})=>({suasana:'sore',bawah:150,angkat:tegak?18:15,titik:tegak?[[-1.55,0,1.1],[1.55,0,1.1],[-1.45,2.5,-.7],[1.45,2.5,-.7]]:[[-2.6,0,1],[2.6,0,1],[-2.5,2.4,-.7],[2.5,2.4,-.7]]})
const XJ=-.45,YM=.84,ZP=.25,skala=.055
/** Penggaris yang dijepit di tepi meja. Bagian bebasnya dua belas keping pendek supaya melengkung seperti balok terjepit. */
function penggaris(P){
  P.rakit(r=>{
    r.pasang('kayu',kotak(1.15,.1,1,{r:.035}),{y:YM-.1,warna:'#c98f52'});for(const x of [-.47,.47])for(const z of [-.38,.38])r.pasang('kayuTua',tabung(.05,.045,YM-.1,{sisi:12}),{x,z,warna:'#8a5f38'})
    r.pasang('mainan',kotak(.16,.16,.42,{r:.035}),{x:.42,y:YM+.035,warna:'#2b9a9b'}).pasang('besi',tabung(.035,.035,.26,{sisi:12}),{x:.42,y:YM+.15,warna:'#aebbc4'}).pasang('besi',tabung(.02,.02,.26,{sisi:10}).rotateZ(PI/2),{x:.55,y:YM+.38,warna:'#aebbc4'})
    r.pasang('mainan',kotak(.78,.035,.2,{r:.01}),{x:.1,y:YM,warna:'#f3b83a'})
  },{x:XJ-.57,z:ZP},{tetap:true})
  const ujung=P.rakit(r=>r.pasang('mainan',bola(.085,{sisi:18}).translate(0,-.085,0),{warna:'#e2553d'}),{},{tetap:true}),n=12
  const keping=Array.from({length:n},()=>P.rakit(r=>r.pasang('mainan',kotak(1,.035,.2,{r:0}),{warna:'#f3b83a'}),{z:ZP},{tetap:true}))
  const titik=(t,cm,lentur)=>{const l=cm*skala;return [XJ+l*t-.14*lentur*lentur/l*t,YM+.018-lentur*t*t*(3-t)/2]}
  let L=20
  const atur=(cm,lentur=0)=>{
    L=cm;ujung.position.set(...titik(1,cm,lentur),ZP)
    keping.forEach((g,i)=>{const [a,b]=titik(i/n,cm,lentur),[c,d]=titik((i+1)/n,cm,lentur);g.position.set((a+c)/2,(b+d)/2-.018,ZP);g.rotation.z=atan2(d-b,c-a);g.scale.x=hypot(c-a,d-b)*1.03})
  }
  /** Getarkan dan bunyikan. Panjang menentukan cepatnya, ayunan menentukan kuatnya. */
  const getar=(besar=.2,detik=1.5)=>{
    const f=4+190/(L*.5)**1.25
    P.bunyi.main('pegas',{laju:.5+10/L,kuat:.25+besar*2.2})
    P.M.gerak.dari(detik,(_,k)=>atur(L,besar*cos(k*detik*f*2)*exp(-k*3.2)),{atas:ujung,saat:'getar'})
  }
  atur(20)
  return {atur,getar,titik,get panjang(){return L}}
}
const svgGelombang=(n,a)=>{let d='';for(let i=0;i<=60;i++)d+=(i?'L':'M')+(4+i*1.4).toFixed(1)+' '+(26-a*6.6*sin(i/60*n*2*PI)).toFixed(1);return `<svg viewBox="0 0 92 52" width="92" height="52" aria-hidden="true"><rect width="92" height="52" rx="8" fill="#21436b"/><path d="${d}" fill="none" stroke="#ffd75e" stroke-width="3.5" stroke-linejoin="round"/></svg>`}

export const babak=P=>[async s=>{
  const {tegak}=P,S=P.isi.panjang,a=S[0],b=S.at(-1),X=cm=>XJ+cm*skala
  const T=P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.3,-.9,tegak);const g=penggaris(P)
    // Papan angka di bawah ujung penggaris: anak membaca panjang bagian yang bebas.
    P.rakit(r=>{r.pasang('mainan',kotak(X(b)-X(a)+.36,.3,.06,{r:.04,ruas:2}),{x:(X(a)+X(b))/2,warna:'#fff6e4'});for(const x of [X(a)-.05,X(b)+.05])r.pasang('kayuTua',tabung(.03,.03,.32,{sisi:10}),{x,y:-.3,warna:'#8a5f38'});for(const cm of S)r.pasang('mainan',kotak(.022,.09,.02,{r:0}),{x:X(cm),y:.21,z:.03,warna:'#e2553d'})},{y:.3,z:ZP+.3},{tetap:true})
    for(const cm of S)P.tulis(cm,[X(cm),.41,ZP+.335],{tetap:true,tinggi:.15,warna:'#12344a'})
    P.tulis('cm',[X(b)+.28,.41,ZP+.335],{tetap:true,tinggi:.13,warna:'#fff6e4'})
    return g
  })
  T.atur(s.mulai||T.panjang)
  if(s.tanya){
    P.rakit(r=>{
      r.pasang('kayu',kotak(1.5,.1,.5,{r:.03}),{x:-.72,warna:'#d9a566'})
      for(const [x,z,w] of [[-1.3,-.1,'#e2553d'],[-.14,-.1,'#e2553d'],[-1.3,.12,'#3f83cf'],[-.72,.12,'#3f83cf']])r.pasang('mainan',tabung(.035,.035,.2,{sisi:12}),{x,y:.1,z,warna:'#22394a'})
      r.pasang('mainan',tali([[-1.3,.27,-.1],[-.14,.27,-.1]],{r:.016,sisi:8,ruas:4}),{warna:'#e2553d'}).pasang('mainan',tali([[-1.3,.27,.12],[-.72,.27,.12]],{r:.016,sisi:8,ruas:4}),{warna:'#3f83cf'})
    },{x:.72,z:1.05})
  }else T.getar()
  P.kata(P.pembuka,s.kata)
  if(s.tanya)await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:s.salah})
  else{
    const k=cm=>(cm-a)/(b-a),p={dari:[X(a),YM,ZP],ke:[X(b),YM,ZP],k:k(s.mulai),ubah(v){T.atur(a+(b-a)*v)}},c=P.pendar(X(s.mulai),YM+.02,ZP+.12,.26,{tegak:true,pola:'cincin',kuat:1.7,warna:'#ffe08a'})
    await tarikan(P,{pegangan:[p],langkah:S.length-1,jangkau:130,tujuan:()=>[p,k(s.panjang)],keliru:()=>[p,k(15)],lepas(_,v){c();T.getar(.2);return Math.abs(v-k(s.panjang))<.01||s.salah}})
    if(P.mati)return
    await P.jeda(700);if(P.mati)return
    T.getar(.24,2)
  }
  P.hore([X(18),1.2,ZP]);await P.cerita(s.umpan)
},async s=>{
  const {M,tegak}=P,l=2.5,y0=1.72,zg=-.55,A=.115,n=2,Y=(t,a)=>y0+a*A*sin(t*n*2*PI)
  const T=P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.3,-.9,tegak);const g=penggaris(P);g.atur(25)
    papanGelap(P,l+.3,1.35,zg,{y:1.07})
    P.rakit(r=>{r.pasang('mainan',kotak(l,.012,.012,{r:0}),{y:y0,warna:'#5d8fc4'});for(const x of [-1,1])r.pasang('kayuTua',tabung(.05,.05,1.08,{sisi:12}),{x,y:-.02,z:-.1,warna:'#8a5f38'})},{z:zg-.04},{tetap:true})
    const garis=[0,1,2,3,4].map(a=>P.rakit(r=>r.pasang('mainan',tali(Array.from({length:41},(_,i)=>[-l/2+l*i/40,Y(i/40,a),0]),{r:.026,sisi:8,ruas:120}),{warna:'#ffd75e',bahan:{pancar:'#ffc93a',terang:.7}}),{z:zg+.02},{tetap:true}))
    const layar=a=>garis.forEach((g,i)=>{g.visible=i===a});layar(0)
    return {...g,g,layar}
  })
  T.atur(25);T.layar(0)
  if(s.tarik)P.rakit(r=>{for(let i=0;i<=46;i++)r.pasang('mainan',bola(.024,{sisi:8}).translate(0,-.024,0),{x:-l/2+l*i/46,y:Y(i/46,s.tarik),warna:'#ffffff',bahan:{pancar:'#ffffff',terang:.5}})},{z:zg-.01})
  P.kata(P.pembuka,s.kata)
  if(s.gelombang){
    const nama=([n,a])=>(n>3?'rapat':'jarang')+(a>2?', puncak besar':', puncak kecil')
    await P.pilih({opsi:s.gelombang.map(g=>({gambar:svgGelombang(...g),label:'Gelombang '+nama(g)})),benar:s.jawab,salah:s.salah});if(P.mati)return
    T.layar(4);T.g.getar(.44,2)
  }else{
    const [x,y]=T.titik(1,25,0),p={dari:[x,y,ZP],ke:[x-.05,y-.48,ZP],k:0,ubah(k){T.atur(25,.48*k);T.layar(Math.round(k*4))}},c=P.pendar(x,y,ZP+.12,.26,{tegak:true,pola:'cincin',kuat:1.7,warna:'#ffe08a'})
    const main=a=>{T.g.getar(.11*a,1.6);const d=P.rakit(r=>r.pasang('mainan',bola(.06,{sisi:14}).translate(0,-.06,0),{warna:'#ffffff',bahan:{pancar:'#ffffff',terang:1}}),{z:zg+.06});M.gerak.dari(1.5,(_,k)=>{d.position.x=-l/2+l*k;d.position.y=Y(k,a)},{atas:d}).then(()=>{d.visible=false})}
    await tarikan(P,{pegangan:[p],langkah:4,jangkau:110,tujuan:()=>[p,s.tarik/4],keliru:()=>[p,s.tarik===1?.75:.5],lepas(q,k){if(!k)return null;c();const a=Math.round(k*4);main(a);q.k=0;return a===s.tarik||'belumsama'}})
    if(P.mati)return
    await P.jeda(900);if(P.mati)return
  }
  P.hore([0,2,zg+.2]);await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,xk=tegak?-1.25:-1.9,xd=tegak?.35:1.35,xj=tegak?1.22:1.9,yt=1.04,z=0
  P.sekali(()=>{
    D.tokoh.tera.akar.visible=false;const a=D.tokoh.kila.akar;a.visible=!tegak;a.position.set(-2.6,0,-.5);P.sisaBabak(()=>{D.tokoh.tera.akar.visible=D.tokoh.kila.akar.visible=true})
    return {}
  })
  const kaleng=(r,l,arah,w)=>r.di(l,q=>q.pasang('mainan',bubut([[.02,0],[.15,0],[.16,.02],[.19,.32],[.165,.32],[.14,.04],[0,.04]],{sisi:28}).rotateZ(arah*PI/2),{warna:w}).pasang('mainan',cincin(.17,.018,{sisi:26}).rotateZ(PI/2),{x:-arah*.14,warna:'#fff6e4'}))
  if(s.jarak){
    const J=tegak?.82:1.25,x0=tegak?-1.3:-2.1,zs=.2
    const a=D.tokoh.kila.akar;a.visible=true;a.position.set(x0,0,zs)
    const robot=s.jarak.map((n,i)=>{const x=x0+.15+J*n,g=buatRobot(M,{polos:D.polos,warna:['#3f83cf','#e2553d','#58ab62'][i],besar:.8});P.pakai(g,[x,.02,zs]);papanNama(P,n+' m',[x,.02,zs+.48],{tinggi:tegak?.17:.2});return {g,n,goyang(){loncat(P,g,.1)}}})
    let t0=0;P.sisa(M.ambien(t=>{if(t-t0<1.5)return;t0=t;s.jarak.forEach((n,i)=>{const g=P.rakit(r=>r.pasang('mainan',cincin(1,.02/(J*n),{sisi:48,busur:PI*.5}).rotateY(PI/4),{warna:'#ffe08a',bahan:{pancar:'#ffd060',terang:[1.3,.6,.2][i]}}),{x:x0,y:.06,z:zs,s:.01});M.gerak.dari(.5,k=>g.scale.setScalar(.01+(J*n-.3)*k),{atas:g,jeda:i*.4});P.jeda(1000+i*120).then(()=>{g.visible=false})})}))
    P.kata(P.pembuka,s.kata)
    await P.ketuk({sasaran:robot,perlu:1,benar:b=>b.n===s.jawab,salah:s.salah,jangkau:80,kena:b=>P.hore(D.pusat(b.g))});if(P.mati)return
    await P.cerita(s.umpan);return
  }
  const kila=buatRobot(M,{polos:D.polos,warna:'#58ab62',besar:1.05}),robot=buatRobot(M,{polos:D.polos,warna:'#3f83cf',besar:1.05}),lg=[[0,0],[-95,-10]],rg=[[-95,-10],[0,0]]
  P.pakai(kila,[xk,0,z-.1]);P.pakai(robot,[s.tali?xd:xj,0,z-.1]);kila.rotation.y=.95;robot.rotation.y=-.6;kila.userData.atur({bahu:lg,siku:[0,-35]});robot.userData.atur({bahu:rg,siku:[-35,0]})
  P.rakit(r=>kaleng(r,{s:.74},1,'#f3b83a'),{x:xk+.42,y:yt,z:z+.06});const k2=P.rakit(r=>kaleng(r,{s:.74},-1,'#ef8b3b'),{x:xj-.42,y:yt,z:z+.06})
  let t=null,kini=1,pen=xj-xk-.84+.02
  const tarik=k=>{kini=k;const x=xd+(xj-xd)*k;robot.position.x=x;k2.position.x=x-.42;t?.removeFromParent();if(t)D.hapus(t);const a=xk+.42,b=x-.42,d=b-a,sag=Math.sqrt(Math.max(0,pen*pen-d*d))*.52;t=D.rakit(r=>r.pasang('mainan',tali(Array.from({length:17},(_,i)=>{const u=i/16;return [a+d*u,yt-4*sag*u*(1-u),z+.06]}),{r:.017,sisi:6,ruas:48}),{warna:'#fffaf0',bahan:{pancar:'#ffffff',terang:.35}}))}
  P.sisa(()=>t&&D.hapus(t));tarik(s.tali?0:1)
  /** Bunyi merambat di tali sebagai butir cahaya, sampai bagian tertentu saja bila dijepit. */
  const kirim=async(sampai=1)=>{
    P.bunyi.main('bip',{kuat:.45});const a=xk+.42,b=xj-.42
    for(let i=0;i<4&&!P.mati;i++){const g=P.rakit(r=>r.pasang('mainan',cincin(.085,.018,{sisi:22}).rotateZ(PI/2),{warna:'#ffe08a',bahan:{pancar:'#ffd060',terang:1}}),{x:a,y:yt,z:z+.06});M.gerak.dari(1.1*sampai,(_,k)=>{g.position.x=a+(b-a)*sampai*k},{atas:g}).then(()=>{g.visible=false});await P.jeda(170)}
    await P.jeda(900*sampai)
  }
  if(s.tali){
    P.kata(P.pembuka,s.kata)
    const p={dari:[xd,.6,z],ke:[xj,.6,z],k:0,ubah:tarik},c=P.pendar(xd,.06,z,.5,{pola:'cincin',kuat:1.8,warna:'#ffe08a'})
    await tarikan(P,{pegangan:[p],langkah:8,jangkau:120,tujuan:()=>[p,1],keliru:()=>[p,.5],lepas(_,k){c();return k===1||'tali'}});if(P.mati)return
    await kirim();if(P.mati)return
    loncat(P,robot,.16);P.hore([xj,1.5,z])
  }else{
    const xm=(xk+xj)/2
    P.rakit(r=>{
      r.pasang('mainan',tabung(.1,.11,.3,{sisi:20}),{y:-.5,warna:'#22394a'}).pasang('mainan',kotak(.26,.26,.16,{r:.06,ruas:2}),{y:-.26,warna:'#58ab62'})
      for(const s of [-1,1])r.pasang('mainan',tabung(.045,.04,.26,{sisi:14,r:.03}),{x:s*.07,y:-.04,rz:s*-.28,warna:'#58ab62'})
    },{x:xm,y:yt,z:z+.12})
    P.kata(P.pembuka,s.kata)
    await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:s.salah});if(P.mati)return
    await kirim(.47);if(P.mati)return
    P.hore([xm,1.4,z+.3])
  }
  await P.cerita(s.umpan)
}]
