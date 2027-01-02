// Derek Magnet: elektromagnet yang digantung di derek. Kuatnya mengikuti arus dan jumlah lilitan; hanya paku besi yang tertarik.
import {Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,lengkungProfil,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {alir,banyak,cahaya,campur,dekati,duduk,jepit,lunak,meja,toleh} from './alat.mjs'

const {cos,sin,abs,max,min,hypot,PI,floor}=Math
const lebar=tegak=>tegak?1.22:1.72,Z=.08,PANJANG=.36,JUMLAH=12,SK=1.25,atap=tegak=>tegak?2.3:2.04
export const panggung=({tegak,rendah})=>{const l=lebar(tegak),ATAP=atap(tegak);return meja('F',{titik:[[-l-.02,0,.62],[l+.02,0,.62],[-l-.08,ATAP+(rendah?.06:.14),0],[l+.08,ATAP+(rendah?.06:.14),0]],angkat:tegak?17:14,pusat:[0,1,0]})}

/** Muat dan jangkauan magnet untuk 5, 10, dan 15 lilitan. */
const MUAT=[5,8,JUMLAH],JANGKAU=[.38,.48,.76],TINGKAT=3
const tembaga='#e88a3e'

export function bangun(P){
  const {D,M}=P,T=P.tegak,L=lebar(T),ATAP=atap(T),X=T?{kaleng:-.92,paku:-.33,botol:.24,kotak:.85}:{kaleng:-1.28,paku:-.5,botol:.3,kotak:1.16}
  duduk(P,{x:T?1.72:1.95,z:-1.34})
  const acak=(i,k=0)=>{const s=sin(i*127.1+k*311.7)*43758.5453;return s-floor(s)}

  // --- Derek: dua tiang, balok, dua rel listrik, dan kereta yang menggantung magnetnya ---
  P.rakit(r=>{
    for(const s of [-1,1]){
      r.pasang('mainan',kotak(.34,.1,.62,{r:.04,ruas:2}),{x:s*L,z:Z,warna:'#22394a'})
      for(const d of [-1,1])r.pasang('mainan',kotak(.075,ATAP-.06,.075,{r:.02}),{x:s*L,z:Z+d*.17,y:.06,warna:'#f3b02c'})
      for(let i=0;i<(T?6:5);i++)r.pasang('mainan',kotak(.045,.045,.42,{r:.012}),{x:s*L,z:Z,y:.28+i*.36,rx:(i%2?1:-1)*.62,warna:'#e2553d'})
    }
    for(const d of [-1,1])r.pasang('mainan',kotak(2*L+.3,.11,.07,{r:.02}),{y:ATAP,z:Z+d*.11,warna:'#f3b02c'})
    for(const s of [-1,1])r.pasang('mainan',kotak(.08,.15,.32,{r:.02}),{x:s*(L+.12),y:ATAP-.02,z:Z,warna:'#22394a'})
    r.pasang('kuningan',tabung(.014,.014,2*L+.16,{sisi:10}).rotateZ(-PI/2).translate(-L-.08,0,0),{y:ATAP-.035,z:Z+.15}).pasang('kuningan',tabung(.014,.014,2*L+.16,{sisi:10}).rotateZ(-PI/2).translate(-L-.08,0,0),{y:ATAP-.035,z:Z-.15})
  })
  const kereta=P.rakit(r=>{
    r.pasang('mainan',kotak(.34,.13,.2,{r:.035,ruas:2}),{y:-.16,warna:'#2f7f8c'}).pasang('mainan',tabung(.07,.07,.24,{sisi:20}).rotateX(PI/2).translate(0,0,-.12),{y:-.2,warna:'#fff6e4'})
    for(const s of [-1,1])for(const d of [-1,1])r.pasang('karet',tabung(.05,.05,.035,{sisi:16}).rotateX(PI/2),{x:s*.11,y:.13,z:d*.11-.017})
    r.pasang('mainan',kotak(.26,.1,.1,{r:.02}),{y:.02,warna:'#2f7f8c'})
  },{y:ATAP,z:Z})
  const roda=P.rakit(r=>{r.pasang('kuningan',tabung(.062,.062,.05,{sisi:20}).rotateX(PI/2).translate(0,0,.12));for(let i=0;i<3;i++)r.pasang('mainan',kotak(.1,.014,.012,{r:0}).translate(0,-.007,.172),{rz:i*PI/3,warna:'#22394a'})},{y:-.2},kereta)
  const untai=[[0,.014,'#3b4650'],[-.055,.009,'#e2453a'],[.055,.009,'#2c69c9']].map(([x,r,warna])=>[x,P.rakit(q=>q.pasang('mainan',tabung(r,r,1,{sisi:8,r:0}).translate(0,-1,0),{warna}),{x,y:-.2},kereta)])

  // --- Magnet: inti besi, kepala lebar, dan tiga undak lilitan tembaga ---
  const magnet=P.rakit(()=>{},{x:X.paku,y:1,z:Z}),ayun=P.rakit(r=>{
    r.pasang('besi',tabung(.085,.085,.6,{sisi:24}),{y:.04,warna:'#8a959f'}).pasang('besi',tabung(.205,.19,.075,{sisi:36,r:.02}),{warna:'#9aa5ae'}).pasang('besi',tabung(.12,.11,.05,{sisi:24}),{y:.6,warna:'#8a959f'})
      .pasang('kuningan',cincin(.05,.015,{sisi:20,ruas:8}).translate(0,-.015,0).rotateX(PI/2),{y:.69}).pasang('mainan',kotak(.2,.045,.1,{r:.012}),{y:.645,warna:'#22394a'})
  },{},magnet)
  magnet.scale.setScalar(SK)
  const undak=[0,1,2].map(k=>{
    const titik=[],n=5*14;for(let i=0;i<=n;i++){const a=TAU*i/14;titik.push([.128*cos(a),.03*i/14,.128*sin(a)])}
    const g=P.rakit(r=>r.pasang('tembaga',tali(titik,{r:.0172,sisi:7,ruas:n}),{warna:tembaga,bahan:{pancar:'#ff8a3a',terang:.12}}),{y:.095+.15*k},ayun);g.visible=!k;return g
  })
  const pijar=cahaya(P,[0,.02,.12],.5,{warna:'#7fd0ff',kuat:0,induk:ayun}),pijarBaterai=cahaya(P,[0,.5,.1],.3,{warna:'#ffe08a',kuat:0})
  const arusLilit=undak.map(g=>alir(P,{titik:Array.from({length:46},(_,i)=>[.15*cos(TAU*i/9),.15*i/45,.15*sin(TAU*i/9)]),n:6,r:.017,warna:'#fff0a8',terang:1.8,laju:.9,induk:g}));arusLilit.forEach(a=>{a.mesh.visible=false})

  // --- Baterai dengan sakelar, dan kabel ke rel ---
  const bx=T?-.62:-1.05,bz=-.62,baterai=P.rakit(r=>{
    r.pasang('kayu',kotak(.74,.06,.44,{r:.02}),{warna:'#c98a4c'})
    r.pasang('mainan',tabung(.145,.145,.5,{sisi:30}),{x:-.16,y:.06,warna:'#3f83cf'}).pasang('mainan',tabung(.1465,.1465,.16,{sisi:30,r:.02}),{x:-.16,y:.42,warna:'#f3b83a'}).pasang('besi',tabung(.05,.05,.05,{sisi:18}),{x:-.16,y:.575,warna:'#dfe7ec'})
    r.pasang('mainan',kotak(.1,.024,.012,{r:0}),{x:-.16,y:.485,z:.143,warna:'#ffffff'}).pasang('mainan',kotak(.024,.1,.012,{r:0}),{x:-.16,y:.447,z:.143,warna:'#ffffff'}).pasang('mainan',kotak(.1,.024,.012,{r:0}),{x:-.16,y:.19,z:.141,warna:'#ffffff'})
    for(const x of [.06,.3])r.pasang('kuningan',tabung(.035,.035,.07,{sisi:16}),{x,y:.05,z:.06})
  },{x:bx,z:bz}),tuas=P.rakit(r=>r.pasang('kuningan',kotak(.27,.022,.045,{r:.006}).translate(.12,0,0)).pasang('mainan',bola(.045,{sisi:14}).translate(0,-.045,0),{x:.27,y:.02,warna:'#e2453a'}),{x:.06,y:.11,z:.06},baterai)
  pijarBaterai.mesh.position.set(bx-.16,.62,bz+.1)
  const naik=[[bx-.16,.62,bz],[bx-.16,.78,bz],[bx-.5,.8,bz+.1],[-L,1.0,Z-.2],[-L,1.5,Z-.2],[-L,ATAP-.05,Z-.15]],pulang=[[-L,ATAP-.05,Z+.15],[-L+.02,1.45,Z+.22],[-L+.03,.5,Z+.24],[-L+.2,.07,Z-.1],[bx-.1,.07,bz+.34],[bx+.28,.07,bz+.28],[bx+.3,.11,bz+.07]]
  P.rakit(r=>{for(const [t,w] of [[naik,'#e2453a'],[pulang,'#2c69c9']])r.pasang('mainan',tali(t,{r:.014,sisi:8,ruas:46}),{warna:w});r.pasang('kuningan',tali([[bx-.16,.05,bz+.14],[bx-.05,.065,bz+.14],[bx+.06,.09,bz+.07]],{r:.012,sisi:6,ruas:8}))})
  const arus=[naik,[...pulang]].map(t=>alir(P,{titik:t,n:12,r:.026,warna:'#ffe27a',terang:1.8,laju:.9}));arus.forEach(a=>{a.mesh.visible=false})

  // --- Kaleng, botol, dan kotak bening ---
  const kaleng=P.rakit(r=>{
    r.pasang('besi',bubut(lengkungProfil([[0,.012],[.09,.012],[.1,0],[.128,.04],[.13,.07],[.13,.3],[.112,.345],[.114,.36],[.1,.36],[.097,.345],[0,.345]],34),{sisi:36}),{warna:'#dfe6ea'}).pasang('mainan',tabung(.1325,.1325,.2,{sisi:36,r:.004}),{y:.078,warna:'#2fa59a'})
      .pasang('mainan',tabung(.1335,.1335,.05,{sisi:36,r:.004}),{y:.15,warna:'#fff6e4'}).pasang('besi',cincin(.03,.008,{sisi:18,ruas:6}),{x:.02,y:.347,warna:'#c3ccd2'})
  },{x:X.kaleng,z:.1})
  const botol=P.rakit(r=>{
    r.pasang('kaca',bubut(lengkungProfil([[0,.01],[.1,.0],[.115,.03],[.115,.1],[.103,.13],[.115,.16],[.115,.27],[.05,.4],[.042,.44],[.04,.46]],44),{sisi:32}),{warna:'#bfe9f5',bahan:{kaca:[.16,.85]}}).pasang('mainan',tabung(.05,.05,.055,{sisi:20}),{y:.45,warna:'#e2553d'}).pasang('mainan',tabung(.1165,.1165,.075,{sisi:32,r:.004}),{y:.18,warna:'#f3b83a'})
  },{x:X.botol,z:.1})
  const KL=.27,KD=.25,KT=.3
  P.rakit(r=>{
    const merah={warna:'#d9573f'};r.pasang('kayu',kotak(KL*2+.06,.045,KD*2+.06,{r:.015}),{warna:'#b9793f'}).pasang('mainan',kotak(KL*2,KT,.03,{r:.01}),{y:.03,z:-KD,...merah}).pasang('kaca',kotak(KL*2,KT,.018,{r:.004}),{y:.03,z:KD,bahan:{kaca:[.2,.8]}}).pasang('mainan',kotak(KL*2,.07,.03,{r:.01}),{y:.03,z:KD,...merah})
    for(const s of [-1,1]){r.pasang('mainan',kotak(.03,KT,KD*2,{r:.01}),{x:s*KL,y:.03,...merah});for(const d of [-1,1])r.pasang('kayu',kotak(.05,KT+.06,.05,{r:.012}),{x:s*KL,z:d*KD,warna:'#e0a765'})}
  },{x:X.kotak,z:.1})

  // --- Paku. Titik asalnya di kepala paku, ujungnya ke bawah ---
  const paku=banyak(P,{n:JUMLAH,bentuk:bubut([[0,-PANJANG],[.022,-PANJANG+.065],[.022,-.024],[.054,-.022],[.054,0],[0,.005]],{sisi:14}),bahan:'besi',warna:['#aeb8c0','#98a4ad','#bcc5cb'],bayang:true})
  const slot=Array.from({length:JUMLAH},(_,i)=>i<7?{a:i?TAU*(i-1)/6+.3:0,r:i?.135:0,m:i?.24:.03}:{dari:i-6,a:TAU*(i-7)/6+.55,m:.2})
  const rebah=(i,x,z)=>({x,z,y:.05,ry:acak(i,1)*TAU,rz:PI/2-.1})
  const isi=Array.from({length:JUMLAH},(_,i)=>{const a=i*2.4,j=.055+.21*Math.sqrt(i/JUMLAH);return {i,...rebah(i,X.paku+j*cos(a)-.02,Z+j*.8*sin(a)+.03),cara:'meja',t:0,slot:-1,kotak:false,vy:0,v0:null,g:0}})
  const BAWAH=.15,ATAS=ATAP-.2-.7*SK-.06,ANGKAT=ATAS-.28
  const z={x:X.paku,y:ATAS,tx:X.paku,ty:ATAS,on:false,k:0,lilit:0,sudut:0,v:0,ax:0,pegang:false,sentak:0,bunyi:0,lantai:0}
  const kepala=new Vector3(),bantu=new Vector3()
  const didekat=(x,o,r)=>abs(x-o.position.x)<r
  /** Paling rendah yang boleh, supaya magnet tidak menembus benda di bawahnya. */
  const dasar=x=>didekat(x,kaleng,.38)&&abs(kaleng.position.z-Z)<.36?.38:didekat(x,botol,.36)&&abs(botol.position.z-Z)<.36?.53:abs(x-X.kotak)<KL+.26?.38:BAWAH
  const nempel=()=>isi.filter(b=>b.cara==='nempel').length,diKotak=()=>isi.filter(b=>b.kotak&&b.cara==='meja').length,muat=()=>MUAT[z.lilit]
  /** Kemiringan paku di slot s: makin sempit ruang di bawahnya, makin rebah. */
  const miring=(s,y)=>max(slot[s].m,Math.acos(jepit((y-z.lantai-.03)/PANJANG,.05,1)))
  /** Letak kepala paku di slot s, ikut ayunan magnet. Paku lapis kedua menempel di ujung paku lapis pertama. */
  const keSlot=(s,k)=>{
    const o=slot[s]
    if(o.dari===undefined)return ayun.localToWorld(k.set(o.r*cos(o.a),-.002,o.r*sin(o.a)))
    const q=slot[o.dari],l=PANJANG*.93,m=miring(o.dari,keSlot(o.dari,k).y);k.x+=l*sin(m)*cos(q.a);k.y-=l*cos(m);k.z+=l*sin(m)*sin(q.a);return k
  }
  const jatuhkan=b=>{
    b.cara='jatuh';b.slot=-1;b.vy=0;b.t=0
    b.kotak=abs(b.x-X.kotak)<KL+.02
    if(b.kotak)b.tuju={x:X.kotak+(acak(b.i,3)-.5)*(KL*2-.24),z:.1+(acak(b.i,4)-.5)*(KD*2-.22),y:.085+.03*(b.i%4),ry:floor(acak(b.i,5)*2)*PI+(acak(b.i,6)-.5)*.5}
    else{
      let x=jepit(b.x+(acak(b.i,z.lilit+7)-.5)*.34,-L+.3,X.kotak-KL-.2);const zz=Z+.02+(acak(b.i,9)-.5)*.5
      for(const o of [kaleng,botol]){const d=x-o.position.x;if(abs(d)<.2&&abs(zz-o.position.z)<.2)x=o.position.x+(d<0?-.24:.24)}
      b.tuju={x,z:zz,y:.05,ry:acak(b.i,z.lilit+2)*TAU}
    }
  }
  const nyalakan=ya=>{if(z.on===ya)return;z.on=ya;P.atur('arus',{nilai:ya});P.main(ya?'zap':'klik',{kuat:ya?.28:.4});M.bangun(4);if(!ya)for(const b of isi)if(b.cara==='nempel'||b.cara==='tarik')jatuhkan(b)}
  const aturLilit=(n,diam)=>{
    if(n===z.lilit)return
    z.lilit=n;P.atur('lilit',{nama:5*(n+1)+' lilitan'})
    undak.forEach((g,k)=>{const ya=k<=n;if(ya&&!g.visible){g.visible=true;if(!diam)M.gerak.dari(.55,(q,t)=>{g.rotation.y=(1-q)*-7;g.scale.set(1+.9*(1-q),1,1+.9*(1-q));g.position.y=.095+.15*k+.3*(1-q)},{atas:g})}else if(!ya)g.visible=false})
    // Lilitan berkurang: paku yang tidak kuat ditahan lagi berjatuhan dari yang paling ujung.
    for(const b of isi)if(b.slot>=muat())jatuhkan(b)
  }
  const keX=x=>{z.tx=jepit(x,-L+.38,X.kotak+.06)},keY=(y,diam)=>{z.ty=jepit(y,BAWAH,ATAS);if(!diam)P.atur('tinggi',{nilai:Math.round(z.ty*100)})}
  P.seret(magnet,{benda:'kumparan',bidang:'layar',jangkau:46,mulai(){z.pegang=true},batas(p){p.z=Z;return p},gerak(p){keX(p.x);keY(p.y)},lepas(){z.pegang=false}})
  for(const [n,o,a] of [['kaleng',kaleng,.06],['botol',botol,.06]])P.seret(o,{benda:n,angkat:a,jangkau:34,batas(p){p.x=jepit(p.x,-L+.34,X.kotak-KL-.2);p.z=jepit(p.z,-.22,.5);return p},lepas(p,x){x.turun();P.main('gelas',{kuat:.25})}})

  const rata=new Vector3(),pusatPaku=()=>{rata.set(0,0,0);const ada=isi.filter(b=>!b.kotak),l=ada.length?ada:isi;for(const b of l)rata.add(bantu.set(b.x,b.y,b.z));return rata.multiplyScalar(1/l.length).clone().add(new Vector3(0,.02,.06))}
  const jalanKe=x=>({seret:[magnet.position.clone().add(new Vector3(0,.5,.16)),new Vector3(x,magnet.position.y+.5,Z+.16)]})
  /** Petunjuk untuk mengangkat semua paku yang masih tertinggal. */
  const angkat=()=>{
    const sisa=isi.filter(b=>b.cara!=='nempel')
    if(!z.on)return z.ty>.3&&!nempel()&&abs(z.tx-X.paku)<.3?{geser:'tinggi',ke:BAWAH*100}:{sakelar:'arus'}
    if(nempel()>=muat()||!sisa.length)return z.ty<ANGKAT?{geser:'tinggi',ke:ATAS*100}:null
    const x=sisa.reduce((a,b)=>a+b.x,0)/sisa.length
    if(abs(x-z.tx)>.22)return z.ty<.5?{geser:'tinggi',ke:80}:jalanKe(x)
    return z.ty>dasar(z.tx)+.06?{geser:'tinggi',ke:BAWAH*100}:null
  }
  const S={
    bunyi:['zap','klik','derit','kelereng','gelas','mesin'],
    kendali:[
      {kode:'tinggi',jenis:'geser',nama:'Turun naik',min:Math.round(BAWAH*100),maks:Math.round(ATAS*100),langkah:1,nilai:Math.round(ATAS*100),warna:'#f3a52c',baca:n=>n<40?'rendah':n>90?'tinggi':'sedang',ubah:n=>keY(n/100,true)},
      {kode:'arus',jenis:'sakelar',nama:'Arus',ikon:'petir',warna:'#2f8fc4',ubah:nyalakan},
      {kode:'lilit',jenis:'tekan',nama:'5 lilitan',ikon:'lilit',warna:'#c46a24',ubah:()=>{aturLilit((z.lilit+1)%TINGKAT);P.main('derit',{kuat:.3,laju:1.3})}}],
    benda:{
      kumparan:{g:null,seret:true,ikut:true,titik:()=>ayun.localToWorld(new Vector3(0,.3,0)),r:.42,angkat:8,pin:()=>ayun.localToWorld(new Vector3(.4,.4,.1)),lensa(K){
        // Potongan kumparan dengan garis medan yang keluar dari satu ujung dan masuk lagi di ujung lain.
        K.latar('#e8f6fc','#8fc6de')
        K.rakit(r=>{r.pasang('mainan',tabung(.13,.13,1.24,{sisi:24}),{y:-.62,...K.nyala('#8a959f',.1)});const t=[];for(let i=0;i<=7*14;i++){const a=TAU*i/14;t.push([.235*cos(a),-.49+.14*i/14,.235*sin(a)])}r.pasang('mainan',tali(t,{r:.036,sisi:8,ruas:98}),K.nyala(tembaga,.25))})
        K.butir({n:96,r:.03,bentuk:bubut([[0,0],[.034,.01],[0,.11]],{sisi:8}).translate(0,-.05,0),warna:'#2c69c9',terang:.5,mula(b,i){b.s0=i%2?1:-1;b.j=floor(i/2)%3;b.t=floor(i/6)/16*TAU+b.j*.2},gerak(b,dt){
          b.t+=dt*(1.5-.25*b.j);const A=.24+.13*b.j,B=.72+.12*b.j,cx=A+.03+.02*b.j;b.x=b.s0*(cx-A*cos(b.t));b.y=B*sin(b.t);b.z=.02;b.rz=Math.atan2(-b.s0*A*sin(b.t),B*cos(b.t))}})
        K.tulis('U',[0,.66,.3],{tinggi:.17,warna:'#c23a22'});K.tulis('S',[0,-.8,.3],{tinggi:.17,warna:'#2c69c9'})}},
      inti:{g:null,ikut:true,titik:()=>ayun.localToWorld(new Vector3(0,.12,0)),r:.34,angkat:-4,pin:()=>ayun.localToWorld(new Vector3(-.42,.3,.1)),lensa(K){
        K.latar('#dfe5ea','#a3afb8');jarum(K,{m:5,y0:.14});const s=K.tulis('arus mati',[0,-.72,.4],{tinggi:.15});let n=0
        K.tiap((dt,t)=>{const on=t%5>2;n=dekati(n,on?1:0,3.4,dt);K.searah=n;s.ganti(on?'arus menyala':'arus mati')})}},
      baterai:{g:[baterai],titik:new Vector3(bx,.34,bz),r:.46,angkat:12,pin:()=>new Vector3(bx-.43,.56,bz),lensa(K){
        // Satu putaran kawat. Saat sakelarnya terbuka, semua butir berhenti serempak.
        K.latar('#fdf3dc','#eccf93');const A=.62,B=.44,l=[2*A,2*B,2*A,2*B],K0=2*(2*A+2*B),di=d=>{d=((d%K0)+K0)%K0;if(d<l[0])return [-A+d,B];d-=l[0];if(d<l[1])return [A,B-d];d-=l[1];if(d<l[2])return [A-d,-B];d-=l[2];return [-A,-B+d]}
        K.rakit(r=>{const w=K.nyala(tembaga,.2),t=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1];r.pasang('mainan',tabung(.035,.035,hypot(x,y),{sisi:12}),{x:a[0],y:a[1],rz:Math.atan2(-x,y),...w})};t([-A,B],[-.2,B]);t([.2,B],[A,B]);t([A,B],[A,-B]);t([A,-B],[-A,-B]);t([-A,-B],[-A,B])
          r.pasang('mainan',tabung(.15,.15,.34,{sisi:28}).rotateZ(-PI/2),{x:-.26,y:-B,...K.nyala('#3f83cf',.2)}).pasang('mainan',tabung(.152,.152,.14,{sisi:28}).rotateZ(-PI/2),{x:.08,y:-B,...K.nyala('#f3b83a',.25)}).pasang('mainan',tabung(.06,.06,.06,{sisi:18}).rotateZ(-PI/2),{x:.21,y:-B,...K.nyala('#dfe7ec',.2)})
          for(const x of [-.2,.2])r.pasang('mainan',bola(.06,{sisi:14}),{x,y:B-.06,...K.nyala('#e6b354',.3)})})
        const s=K.rakit(r=>r.pasang('mainan',kotak(.42,.05,.06,{r:.012}).translate(.2,-.025,0),K.nyala('#e6b354',.3)).pasang('mainan',bola(.07,{sisi:14}).translate(0,-.07,0),{x:.42,...K.nyala('#e2453a',.3)}),{x:-.2,y:B,z:.06});let n=0,v=1
        K.tiap((dt,t)=>{const on=t%5<2.8;n=dekati(n,on?0:.75,9,dt);s.rotation.z=n;v=on&&n<.08?dekati(v,1,6,dt):0})
        K.butir({n:22,r:.045,warna:'#ffd23f',terang:.9,mula(b,i){b.d=i/22*K0;[b.x,b.y]=di(b.d);b.z=.06},gerak(b,dt){b.d+=dt*.5*v;[b.x,b.y]=di(b.d)}})}},
      paku:{ikut:true,titik:pusatPaku,r:.42,angkat:16,pin:()=>pusatPaku().add(nempel()>2?new Vector3(.34,-.2,.1):new Vector3(.02,-.02,.24)),lensa(K){
        // Magnet mendekat: isi paku pertama menjadi searah, lalu paku kedua ikut tergantung.
        K.latar('#eef2f5','#b4c1ca');const batang=(r,y)=>r.pasang('mainan',kotak(.56,.07,.3,{r:.02}),{y:y+.3,...K.nyala('#b9c3cb',.15)}).pasang('mainan',kotak(.3,.62,.2,{r:.03}),{y:y-.34,...K.nyala('#aab5be',.12)}),m=K.rakit(r=>r.pasang('mainan',tabung(.34,.34,.3,{sisi:30}),K.nyala('#77818c',.15)).pasang('mainan',tabung(.345,.345,.07,{sisi:30}),{y:.1,...K.nyala(tembaga,.3)}),{y:.62})
        K.rakit(r=>batang(r,.3));const dua=K.rakit(r=>batang(r,-.42),{});jarum(K,{n:1,m:3,s:.17,y0:.27,l:.2,z:.2});jarum(K,{n:1,m:3,s:.17,y0:-.45,l:.2,z:.2,ikut:dua,kunci:'dua'});let a=0,b=0
        K.tiap((dt,t)=>{const q=t%6,on=q>1.2&&q<5.2;a=dekati(a,on?1:0,4,dt);b=dekati(b,q>2.6&&q<5.2?1:0,4,dt);m.position.y=.62+.34*(1-a);K.searah=a;K.dua=b;dua.position.y=-.36*(1-b);dua.rotation.z=.12*(1-b)})}},
      kaleng:{g:null,seret:true,ikut:true,titik:()=>kaleng.position.clone().add(new Vector3(0,.18,0)),r:.3,angkat:14,pin:()=>kaleng.position.clone().add(new Vector3(-.02,.06,.2)),lensa(K){
        K.latar('#f3f6f8','#c3ced6');const w=['#8d979f','#c8c3ae','#7f93b5','#e6ecef'],nama=['besi','nikel','kobalt','aluminium'],x0=[-.64,-.29,.07,.53]
        K.rakit(r=>r.pasang('mainan',kotak(.94,.2,.3,{r:.03}).translate(-.47,0,0),K.nyala('#e2453a',.25)).pasang('mainan',kotak(.94,.2,.3,{r:.03}).translate(.47,0,0),K.nyala('#2c69c9',.25)).pasang('mainan',kotak(2,.24,.3,{r:0}),{y:-1.17,...K.nyala('#d9a566',.2)}),{y:.5})
        const g=w.map((c,i)=>K.rakit(r=>r.pasang('mainan',kotak(.25,.25,.25,{r:.04,ruas:2}),K.nyala(c,.22)),{x:x0[i],y:-.43}));nama.forEach((n,i)=>K.tulis(n,[x0[i],-.55,.3],{tinggi:.115}))
        K.tiap((dt,t)=>{const q=t%4.6;g.forEach((o,i)=>{const naik=i<3&&q>1+i*.25&&q<3.7;o.userData.v=naik?(o.userData.v||0)+dt*5:(o.userData.v||0)-dt*5;const y=o.position.y+o.userData.v*dt,a=.24,b=-.43;if(y>=a){o.position.y=a;o.userData.v=0}else if(y<=b){o.position.y=b;o.userData.v=0}else o.position.y=y})})}},
      botol:{g:null,seret:true,ikut:true,titik:()=>botol.position.clone().add(new Vector3(0,.25,0)),r:.33,angkat:12,pin:()=>botol.position.clone().add(new Vector3(.02,.06,.2)),lensa(K){
        // Kabel dibelah: butir arus bergerak di tembaga dan tertahan di dinding plastik.
        K.latar('#fdf1df','#eccfa4');K.rakit(r=>{r.pasang('mainan',kotak(2.1,.62,.1,{r:0}),{y:-.31,z:-.1,...K.nyala('#e39a5c',.22)});for(const s of [-1,1])r.pasang('mainan',kotak(2.1,.26,.34,{r:.02}),{y:s*.44-.13,...K.nyala('#e2453a',.28)})})
        K.butir({n:36,r:.06,warna:'#c97a3a',terang:.15,mula(b,i){b.x0=(i%12-5.5)*.17+(floor(i/12)%2)*.08;b.y0=(floor(i/12)-1)*.2;b.z=-.03},gerak(b,dt,t,i){b.x=b.x0+.008*sin(t*17+i);b.y=b.y0+.008*cos(t*15+i*2)}})
        K.butir({n:26,r:.042,warna:'#ffd23f',terang:1,mula(b,i,a){b.x=(a()-.5)*2;b.y=(a()-.5)*.5;b.vy=(a()-.5)*.9;b.z=.12},gerak(b,dt){b.x+=dt*.42;b.y+=b.vy*dt;if(abs(b.y)>.25){b.vy=-Math.sign(b.y)*abs(b.vy);b.y=Math.sign(b.y)*.25}if(b.x>1)b.x=-1}})
        K.tulis('plastik',[0,.44,.3],{tinggi:.13,warna:'#fff6e4'})}}},
    misi:[
      {cek:()=>z.on&&nempel()>=3&&z.y>ANGKAT,siap(){nyalakan(false);aturLilit(0)},langkah:angkat,titik:[X.paku,.5,0]},
      {cek:()=>nempel()>=JUMLAH&&z.y>ANGKAT,siap(){
        aturLilit(0);if(nempel()<3){nyalakan(true);keY(ATAS);let n=0;for(const b of isi)if(!b.kotak&&b.cara!=='nempel'&&n<MUAT[0])tarikPaku(b,n++)}
      },langkah:()=>z.lilit<2?{tekan:'lilit'}:angkat(),titik:[X.paku,.5,0]},
      {cek:()=>!z.on&&diKotak()>=9,siap(){
        aturLilit(2);nyalakan(true);if(abs(z.tx-X.kotak)<.5)keX(X.paku);keY(ATAS);const pakai=new Set(isi.map(b=>b.slot));let n=0
        for(const b of isi)if(b.slot<0){while(pakai.has(n))n++;pakai.add(n);tarikPaku(b,n)}
      },langkah(){
        if(!nempel()&&diKotak()>=9)return z.on?{sakelar:'arus'}:null
        if(nempel()>=min(9,JUMLAH-diKotak())){if(z.ty<ANGKAT)return {geser:'tinggi',ke:ATAS*100};if(abs(z.tx-X.kotak)>.08)return jalanKe(X.kotak);return abs(z.x-X.kotak)<.1&&abs(z.sudut)<.1?{sakelar:'arus'}:null}
        return angkat()
      },titik:[X.kotak,.5,0]}],
    tiap(dt,t){
      dt=min(dt,.05)
      // Kereta mengikuti jari dengan sedikit tertinggal, dan magnetnya berayun karena itu.
      const x0=z.x,v0=z.ax,bawah=dasar(z.x),tuju=max(z.ty,max(bawah,dasar(z.tx)))
      z.x=dekati(z.x,z.tx,z.pegang?11:3.6,dt);z.y=dekati(z.y,tuju,z.pegang?11:4.2,dt);if(z.y<bawah)z.y=dekati(z.y,bawah+.01,16,dt)
      z.ax=(z.x-x0)/max(dt,1e-3);const tali0=ATAP-.2-z.y-.7*SK
      z.v+=(-(z.ax-v0)/max(dt,1e-3)*.5-z.sudut*13-z.v*1.5)*dt;z.sudut=jepit(z.sudut+z.v*dt,-.34,.34);if(M.diam)z.sudut=0
      kereta.position.x=z.x;roda.rotation.z=-z.y*9;magnet.position.set(z.x,z.y,Z)
      const H=tali0/SK+.7;ayun.position.set(H*sin(z.sudut),H*(1-cos(z.sudut)),0);ayun.rotation.z=z.sudut;z.sentak=dekati(z.sentak,0,9,dt);ayun.position.y+=z.sentak*sin(t*60)
      for(const [,g] of untai){g.scale.y=max(.02,tali0);g.rotation.z=z.sudut}
      P.dengung('mesin',abs(z.ax)>.12||abs(z.y-tuju)>.05,{kuat:.16,laju:1.3});P.dengung('dengung',z.on,{kuat:.08})
      magnet.updateMatrixWorld(true);z.lantai=dasar(z.x)-BAWAH
      // Arus dan cahayanya.
      z.k=dekati(z.k,z.on?1:0,8,dt);tuas.rotation.z=.75*(1-z.k);pijar.atur({kuat:z.k*(.3+.16*z.lilit)*(1+.08*sin(t*21)),r:.42+.07*z.lilit});pijarBaterai.atur({kuat:z.k*.5})
      for(const a of [...arus,...arusLilit]){const s=z.k>.05;if(a.mesh.visible!==s||s&&z.k<.97)a.atur({nyala:z.k})}
      // Paku.
      ayun.localToWorld(kepala.set(0,0,0));const kuat=z.on?JANGKAU[z.lilit]:0,pakai=new Set(isi.map(b=>b.slot))
      for(const b of isi){
        if(b.cara==='meja'&&z.on){
          const d=hypot(b.x-kepala.x,(b.y-kepala.y)*1.05,(b.z-kepala.z)*.8)
          b.g=d<kuat*1.7?jepit((kuat*1.7-d)/kuat):0
          if(d<kuat&&z.k>.5){let s=0;while(s<muat()&&(pakai.has(s)||slot[s].dari!==undefined&&!isi.some(q=>q.slot===slot[s].dari&&q.cara==='nempel')))s++;if(s<muat()){pakai.add(s);tarikPaku(b,s)}}
        }else if(b.cara==='meja')b.g=0
        if(b.cara==='tarik'){
          b.t+=dt/(M.diam?.01:.26);const k=jepit(b.t)**2;keSlot(b.slot,bantu);const s=slot[b.slot],m=miring(b.slot,bantu.y)
          b.x=campur(b.v0.x,bantu.x,k);b.y=campur(b.v0.y,bantu.y,k)+.06*sin(k*PI);b.z=campur(b.v0.z,bantu.z,k);b.rz=campur(b.v0.rz,m,k);b.ry=campur(b.v0.ry,-s.a,k)
          if(b.t>=1){b.cara='nempel';b.kotak=false;b.goyang=1;z.sentak=.012;if(t-z.bunyi>.05){z.bunyi=t;P.main('klik',{kuat:.28,laju:1.5+.4*acak(b.i,8)})}}
        }else if(b.cara==='nempel'){
          const s=slot[b.slot];keSlot(b.slot,bantu);b.x=bantu.x;b.y=bantu.y;b.z=bantu.z;b.goyang=dekati(b.goyang,0,3,dt);b.ry=-s.a;b.rz=miring(b.slot,bantu.y)+z.sudut*cos(s.a)+.12*b.goyang*sin(t*26+b.i)
        }else if(b.cara==='jatuh'){
          b.vy-=dt*6.5;b.y+=b.vy*dt;b.t=min(1,b.t+dt*2.6);const k=min(1,dt*7);b.x+=(b.tuju.x-b.x)*k;b.z+=(b.tuju.z-b.z)*k;b.rz+=(PI/2-.1-b.rz)*min(1,dt*9);b.ry+=(b.tuju.ry-b.ry)*min(1,dt*6)
          if(b.y<b.tuju.y){
            if(b.vy<-.9){if(t-z.bunyi>.04){z.bunyi=t;P.main('klik',{kuat:.3,laju:1.1+.5*acak(b.i,5)})}b.vy*=-.3;b.y=b.tuju.y;if(!b.kotak)P.percik([b.x,.04,b.z],{jumlah:3,sebar:.5,naik:.7,warna:['#e8d2a8']})}
            else Object.assign(b,b.tuju,{cara:'meja',rz:PI/2-.1})
          }
        }
        const g=b.cara==='meja'?b.g:0;paku.atur(b.i,{x:b.x,y:b.y+g*.02*abs(sin(t*23+b.i*2)),z:b.z,ry:b.ry,rz:b.rz+g*.16*abs(sin(t*19+b.i))})
      }
      paku.tuntas()
      if(z.on&&(t%3)<dt)toleh(P,magnet.position)
    }}
  function tarikPaku(b,s){b.cara='tarik';b.slot=s;b.t=0;b.v0={x:b.x,y:b.y,z:b.z,rz:b.rz,ry:((b.ry+slot[s].a+PI)%TAU+TAU)%TAU-PI-slot[s].a};b.kotak=false}
  return S
}

/** Jarum magnet kecil di dalam besi: merah di satu ujung, biru di ujung lain. K.searah 0 berarti acak, 1 berarti semua ke arah yang sama. */
function jarum(K,{n=6,m=6,s=.27,y0=0,l=.2,z=.1,kunci='searah',ikut}){
  const letak=[],arah=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){letak.push([(i-(n-1)/2)*s,(j-(m-1)/2)*s+y0]);arah.push((K.acak()-.5)*PI*1.9)}
  for(const [warna,k] of [['#ef4a3c',1],['#2c69c9',-1]])K.butir({n:letak.length,r:.03,warna,terang:.4,bentuk:kotak(l/2,l*.36,.06,{r:.014}).translate(k*l/4,-l*.18,0),
    mula(b,i){[b.x,b.y]=letak[i];b.y0=b.y;b.z=z},gerak(b,dt,t,i){const w=lunak(0,1,K[kunci]||0);if(ikut)b.y=b.y0+ikut.position.y;b.rz=PI/2+arah[i]*(1-w)+(.16*(1-w)+.03)*sin(t*(3+6*w)+i*2.3)}})
}
