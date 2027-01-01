// Katrol dan Roda Gigi: bagian tali menahan beban bersama-sama, lalu gigi yang saling mendorong.
import {bola,cincin,gerigi,kotak,pahat,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {buatRobot} from '../robot.mjs'
import {diagramBatang,juring,loncat,papanNama,tarikan,tokohDi} from './alat.mjs'

const {PI,abs,cos,max,round,sign,sin}=Math,rad=PI/180
export const panggung=({tegak})=>({bawah:150,angkat:tegak?14:11,titik:tegak?[[-1.55,0,1],[1.55,0,1],[-1.5,2.75,-.6],[1.5,2.75,-.6]]:[[-2.6,0,1],[2.6,0,1],[-2.5,2.9,-.6],[2.5,2.9,-.6]]})
const YB=2.62,Z=-.15,M1=.55
/**
 * Katrol dengan n bagian tali yang menahan peti. Jari-jari roda besar R; roda kecilnya R/2 supaya semua talinya tegak.
 * atur(k): peti naik k meter, ujung tali turun n kali lebih jauh.
 */
function katrol(P,n,x0,{s=1,o}={}){
  const R=.17*s,T=.26*s,atas=n===1?[[0,R]]:n===2?[[2*R,R]]:[[2*R,R],[-R/2,R/2]],yA=YB-.34*s,ujung=n===1?R:3*R,x1=n===1?-R:0,bebas=yA-.25*s
  const cakra=(r,q,w)=>r.pasang('mainan',tabung(q,q,.1*s,{sisi:30}).rotateX(PI/2),{z:-.05*s,warna:w}).pasang('mainan',cincin(q*.62,q*.08,{sisi:26}).rotateX(PI/2),{z:.055*s,warna:'#fff6e4'})
  const g=P.rakit(r=>{for(const [x,q] of atas)r.pasang('besi',kotak(.05*s,YB-yA+.03,.05*s,{r:.01}),{x,y:yA,z:-.07*s,warna:'#7f8f9a'}).pasang('mainan',bola(q*.22,{sisi:12}).translate(0,-q*.22,0),{x,y:yA,z:.07*s,warna:'#22394a'})},{x:x0,z:Z},o)
  const putar=atas.map(([x,q])=>P.rakit(r=>{cakra(r,q,'#e2a53d')},{x:x0+x,y:yA,z:Z},o))
  const beban=P.rakit(r=>{
    const t=T*1.5
    r.pasang('kayu',kotak(t*1.25,t,t,{r:.02}),{y:-t,warna:'#c98f52'});for(const y of [-t,-.07*s])r.pasang('kayuTua',kotak(t*1.3,.07*s,t*1.05,{r:.012}),{y,warna:'#8a5f38'})
    if(n>1)r.di({y:.36*s},q=>cakra(q,R,'#e2a53d')).pasang('besi',kotak(.05*s,.4*s,.04*s,{r:.01}),{y:.14*s,z:.08*s,warna:'#7f8f9a'})
    r.pasang('besi',cincin(.05*s,.014*s,{sisi:16}).rotateX(PI/2),{y:.06*s,warna:'#7f8f9a'})
  },{x:x0+(n===1?-R:0),z:Z},o)
  const label=P.tulis(P.isi.beban+' N',[0,-T*.78,T*.8],{induk:beban,tinggi:.17*s,warna:'#fff6e4',...o})
  const tali=(x)=>{const m=P.rakit(r=>r.pasang('mainan',tabung(.02*s,.02*s,1,{sisi:8}),{warna:'#7a4a24'}),{x:x0+x,z:Z},o);return (a,b)=>{m.position.y=a;m.scale.y=max(.001,b-a)}}
  const ganggang=P.rakit(r=>r.pasang('mainan',cincin(.1*s,.03*s,{sisi:24}).rotateX(PI/2).translate(0,-.03*s,0),{warna:'#e2553d'}),{x:x0+ujung,z:Z+.02},o)
  const naik=n===1?[tali(-R)]:n===2?[tali(-R),tali(R)]:[tali(-R),tali(R),tali(0)],lepas=tali(ujung)
  const y0=.56*s+.02,hTarik=bebas
  const atur=k=>{
    const y=y0+M1*k*s,p=y+.36*s;beban.position.y=y
    if(n===1)naik[0](y+.08*s,yA);else if(n===2){naik[0](p,YB);naik[1](p,yA)}else{naik[0](p,yA);naik[1](p,yA);naik[2](y+.54*s,yA)}
    const u=hTarik-M1*k*s*n;ganggang.position.y=u-.1*s;lepas(u,yA)
    putar.forEach((m,i)=>{m.rotation.z=-M1*k*s*n/atas[i][1]*(i?-.5:1)})
  }
  atur(0)
  return {g:beban,atur,ganggang,x:x0+ujung,x1:x0+x1,y:k=>hTarik-M1*k*s*n-.1*s,atas:y0,label,s}
}
const balok=(P,l)=>P.rakit(r=>{r.pasang('kayu',kotak(l+.3,.15,.26,{r:.03}),{y:YB,warna:'#c98f52'});for(const x of [-l/2,l/2])r.pasang('kayuTua',kotak(.13,YB+.02,.16,{r:.03}),{x,warna:'#8a5f38'}).pasang('mainan',kotak(.34,.08,.5,{r:.03}),{x,warna:'#2b9a9b'})},{z:Z-.05},{tetap:true})

const RG=n=>n*.0285,warnaGigi={10:'#58ab62',12:'#f3b83a',16:'#3f83cf',24:'#8a6fc4'}
/** Roda gigi di papan tegak. putar(d) dalam derajat; fasa membuat giginya pas dengan tetangga di kirinya. */
function roda(P,n,x,y,{z=.02,fasa=.51,o,tanda}={}){
  const R=RG(n),g=P.rakit(r=>{r.pasang('mainan',gerigi(n,R+.042,.13,{gigi:.092,poros:.05}),{warna:warnaGigi[n]}).pasang('mainan',tabung(.085,.085,.2,{sisi:18}).rotateX(PI/2).translate(0,0,-.07),{warna:'#fff6e4'});if(tanda)r.pasang('mainan',bola(.075,{sisi:14}).translate(0,-.075,0),{y:-R*.84,z:.07,sz:.6,warna:'#e2553d'})},{x,y,z},o)
  const dasar=-(fasa)*360/n
  const putar=d=>{g.rotation.z=(d+dasar)*rad};putar(0)
  return {g,n,x,y,R,putar}
}
/** Panah lengkung di depan roda. arah 1: ke kanan (searah jarum jam). */
const panahPutar=(P,w,arah,o)=>P.rakit(r=>{const R=w.R*.62,a=arah>0?40:140;r.pasang('mainan',juring(R+.04,40,100,.03,R-.04),{z:0,warna:'#ffffff',bahan:{pancar:'#ffffff',terang:.5}}).di({x:R*cos(a*rad),y:R*sin(a*rad),rz:(a-arah*90)*rad},q=>q.pasang('mainan',pahat([[.2,0],[0,.13],[0,-.13]],.03,{r:.005}),{warna:'#ffffff',bahan:{pancar:'#ffffff',terang:.5}}))},{x:w.x,y:w.y,z:.14},o)

export const babak=P=>[async s=>{
  const {D,M,tegak}=P
  P.sekali(()=>{tokohDi(P,tegak?1.3:2.4,-.9,tegak);balok(P,tegak?2.9:4.2)})
  P.kata(P.pembuka,s.kata)
  if(s.pilih){
    const J=tegak?.98:1.4,S=tegak?.82:.95,sis=s.pilih.map((n,i)=>({n,...katrol(P,n,(i-1)*J-(n===1?0:n===2?.12:.16)*S,{s:S})})),robot=buatRobot(M,{polos:D.polos,besar:.62})
    P.pakai(robot,[-J*.5,0,.45]);papanNama(P,s.kuat+' N',[-J*.5,.02,.95],{tinggi:.2})
    const c=await P.ketuk({sasaran:sis.map(k=>({...k,titik:[k.x1,k.atas+.1,Z+.2],goyang(){M.gerak.dari(.5,(_,q)=>k.atur(.12*sin(q*PI)),{atas:k.g})}})),perlu:1,benar:k=>k.n===s.jawab,salah:'salahkatrol',jangkau:105,kena(){}})
    if(P.mati)return
    const k=sis.find(k=>k.n===c.n);P.bunyi.main('derit',{kuat:.35});loncat(P,robot,.12)
    await M.gerak.dari(1.5,q=>k.atur(q*.9),{atas:k.g});if(P.mati)return
    sis.forEach(k=>papanNama(P,P.isi.beban/k.n+' N',[k.x1,.02,.42],{tinggi:tegak?.17:.2}))
    P.hore([k.x1,1.6,.2]);await P.cerita(s.umpan);return
  }
  const S=1.12,k=katrol(P,s.tali,s.tali===1?-.15:-.3,{s:S})
  // Tongkat ukur satu meter di samping peti.
  P.rakit(r=>{r.pasang('mainan',kotak(.1,M1*S,.04,{r:.01}),{warna:'#fff6e4'});for(const y of [0,M1*S-.02])r.pasang('mainan',kotak(.24,.025,.05,{r:0}),{y,warna:'#e2553d'})},{x:k.x1-.5,y:k.atas-.02,z:Z+.1});P.tulis('1 m',[k.x1-.78,k.atas+M1*S/2,Z+.12],{tinggi:.2,warna:'#12344a'})
  if(s.angkat){
    const p={dari:[k.x,k.y(0),Z],ke:[k.x,k.y(1),Z],k:0,ubah:k.atur},c=P.pendar(k.x,k.y(0),Z+.15,.26,{tegak:true,pola:'cincin',kuat:1.8,warna:'#ffe08a'})
    await tarikan(P,{pegangan:[p],jangkau:110,bunyi:'klik',tujuan:()=>[p,1],lepas(q,v){c();if(v<.86)return null;q.k=1;k.atur(1);return true}});if(P.mati)return
    P.bunyi.main('derit',{kuat:.3});papanNama(P,P.isi.beban/s.tali+' N',[k.x+.42,k.y(1)-.06,Z+.1],{tinggi:.22,rx:-.1});P.hore([k.x1,1.7,0])
  }else{
    await P.pilih({opsi:s.opsi.map(n=>({teks:n+' meter'})),benar:s.opsi.indexOf(s.jawab),salah:'salahmeter'});if(P.mati)return
    for(let i=1;i<=s.tali;i++)P.jeda(i*560).then(()=>{if(P.mati)return;P.tulis(i+' m',[k.x+.3,k.y(i/s.tali)+.1,Z+.1],{tinggi:.2,warna:'#12344a'});P.bunyi.main('klik',{kuat:.3,laju:.9+i*.1})})
    P.bunyi.main('derit',{kuat:.3});await M.gerak.dari(1.7,(_,q)=>k.atur(q),{atas:k.g});if(P.mati)return
    P.hore([k.x1,1.7,0])
  }
  await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,y=1.5
  P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.4,-.9,tegak)
    P.rakit(r=>{r.pasang('mainan',kotak(tegak?3:3.6,1.9,.1,{r:.06,ruas:2}),{y:y-.95,warna:'#fff1d0'});for(const x of [-1.1,1.1])r.pasang('kayuTua',kotak(.14,.62,.16,{r:.03}),{x,warna:'#8a5f38'})},{z:-.12},{tetap:true})
  })
  const [na,nb]=s.gigi,ra=RG(na),rb=RG(nb),sela=s.sela?2*RG(s.sela):0,x0=-(ra+rb+sela)/2-(s.sela?0:(rb-ra)/2),a=roda(P,na,x0,y),b=roda(P,nb,x0+ra+rb+sela,y,{fasa:s.sela?.51:.01,tanda:!!s.putar})
  // Pusat putaran roda kedua diputar setengah lingkaran supaya celah giginya bertemu gigi roda pertama.
  const d0=s.sela?0:180,rodaB=d=>b.putar(d0+d);rodaB(0);panahPutar(P,a,1)
  P.kata(P.pembuka,s.kata)
  const jalan=detik=>{P.bunyi.main('mesin',{kuat:.25});return M.gerak.dari(detik,(_,k)=>{const d=-k*detik*42;a.putar(d);rodaB(-d*na/nb*(s.sela?-1:1));tengah?.putar(180-d*na/tengah.n)},{atas:a.g})}
  let tengah=null
  if(s.sela){
    const xm=x0+ra+RG(s.sela),barang=s.pilihan.map((n,i)=>{const r=roda(P,n,(i-.5)*1.15,.5,{z:.62});D.muncul(r.g,{tunda:i*.1});return {...r}})
    P.pendar(xm,y,.06,RG(s.sela),{tegak:true,pola:'cincin',kuat:1.6,warna:'#2b9a9b'})
    await P.seret({barang,tujuan:[{di:[xm,y,.02]}],cukup:1,bidang:'layar',cocok:q=>q.n===s.sela||'salahgigi',async taruh(q){await D.ke(q.g,[xm,y,.02],.45);tengah={n:q.n,putar:d=>{q.g.rotation.z=(d-.01*360/q.n)*rad}};tengah.putar(180);P.bunyi.main('balok',{kuat:.45})}});if(P.mati)return
    panahPutar(P,{x:xm,y,R:RG(s.sela)},-1);panahPutar(P,b,1);jalan(6)
  }else if(s.putar){
    let d=0;const atur=v=>{d=v;a.putar(v);rodaB(-v*na/nb)},c=P.pendar(a.x,a.y,.17,a.R*1.15,{tegak:true,pola:'cincin',kuat:1.5,warna:'#ffe08a'})
    P.rakit(r=>r.pasang('mainan',pahat([[0,-.02],[-.08,.14],[.08,.14]],.04,{r:.008}),{warna:'#e2553d'}),{x:b.x,y:y+b.R+.06,z:.06})
    await P.putar({pusat:[a.x,a.y,.1],bidang:'tegak',sudut:()=>d,atur(v){c();atur(v)},langkah:90,batas:[-s.putar,s.putar],tombol:180,r:a.R*.7,jangkau:120,
      sasaran:()=>s.putar*(sign(d)||-1),benar:v=>abs(v)===s.putar,salah:v=>abs(v)===s.putar/2?'belumputar':null});if(P.mati)return
  }else{
    await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:'salaharah'});if(P.mati)return
    panahPutar(P,b,-1);jalan(6)
  }
  P.hore([0,2.1,.2]);await P.cerita(s.umpan)
},async s=>{
  const {tegak}=P,lebar=tegak?2.2:3.1,w=['#f3b83a','#3f83cf','#58ab62']
  const G=P.sekali(mulai=>{
    tokohDi(P,tegak?1.3:2.4,-.9,tegak)
    const g=diagramBatang(P,{kolom:s.data.map(([nama],i)=>({nama,warna:w[i]})),maks:s.maks,skala:s.skala,lebar,tinggi:1.95,z:-.6})
    s.data.forEach(([nama,n],i)=>{P.rakit(r=>r.pasang('mainan',kotak(.62,.5,.05,{r:.04,ruas:2}),{warna:'#fff6e4'}),{x:g.X(i),z:.25,rx:-.35},{tetap:true});P.tulis(nama,[g.X(i),.36,.16],{tetap:true,rx:-.35,tinggi:.17,warna:'#5a6b78'});P.tulis(n+' N',[g.X(i),.17,.23],{tetap:true,rx:-.35,tinggi:.22,warna:'#12344a'});if(mulai)g.atur(i,n)})
    return g
  })
  P.kata(P.pembuka,s.kata)
  if(s.opsi)await P.pilih({opsi:s.opsi.map(n=>({teks:n+' N'})),benar:s.opsi.indexOf(s.jawab),salah:'salahduga'})
  else await G.isi(s.data.map(d=>d[1]),{salah:'belumpas'})
  if(P.mati)return
  P.hore([0,1.6,-.3]);if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1100)
}]
