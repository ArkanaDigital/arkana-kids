// Es, Air, Uap: satu panci kaca di atas kompor. Panas mengalir ke air; suhunya berhenti di 0 dan 100 derajat selagi wujudnya berubah.
import {Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,lengkungProfil,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {banyak,cahaya,cairan,campur,dekati,duduk,gelembung,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {cos,sin,abs,max,min,hypot,sqrt}=Math
export const panggung=({tegak,rendah})=>meja('K',{titik:tegak?[[-1.1,.0,1.3],[1.1,.0,1.3],[-1.15,1.95,0],[1.15,1.95,0]]:[[-1.9,0,.9],[1.9,0,.9],[-2.1,rendah?1.75:1.95,-.9],[2.1,rendah?1.75:1.95,-.9]],angkat:tegak?20:16,pusat:[0,1,0]})
const R=.56,DASAR=.46,PENUH=.62,biru='#39a8d8'

/** Molekul air di dalam kaca: rapi bergetar, berdesakan sambil menggeser, atau terbang berjauhan. */
const molekul=(wujud,K,{n=wujud==='uap'?16:44,y0=-1,y1=1}={})=>{
  const S=.27,baris=[]
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const x=(i+(j&1)*.5)*S,y=j*S*.87;if(hypot(x,y)<.96&&y>=y0&&y<=y1)baris.push([x,y])}
  const jml=wujud==='es'?baris.length:n
  return K.butir({n:jml,r:wujud==='uap'?.085:.115,sisi:14,warna:wujud==='es'?'#8fd6ef':wujud==='air'?'#3fa9dc':'#5bbbe6',terang:.25,
    mula(b,i,a){const s=baris[i%baris.length];b.x=b.x0=wujud==='es'?s[0]:(a()-.5)*1.7;b.y=b.y0=wujud==='es'?s[1]:campur(y0,y1,a())*.9;b.z=(a()-.5)*(wujud==='es'?.1:.5);const t=a()*TAU,v=wujud==='uap'?1.5:.34;b.vx=cos(t)*v;b.vy=sin(t)*v;b.f=a()*9},
    gerak(b,dt,t){
      if(wujud==='es'){b.x=b.x0+.014*sin(t*19+b.f);b.y=b.y0+.014*cos(t*17+b.f*2);return}
      b.x+=b.vx*dt;b.y+=b.vy*dt
      const d=hypot(b.x,b.y);if(d>.93){const nx=b.x/d,ny=b.y/d,k=b.vx*nx+b.vy*ny;if(k>0){b.vx-=2*k*nx;b.vy-=2*k*ny}b.x=nx*.93;b.y=ny*.93}
      if(b.y<y0&&b.vy<0||b.y>y1&&b.vy>0)b.vy*=-1
      if(wujud==='air'){const a=t*1.3+b.f;b.vx+=cos(a*1.7)*dt*.9;b.vy+=sin(a*1.3)*dt*.9;const v=hypot(b.vx,b.vy);if(v>.5){b.vx*=.5/v;b.vy*=.5/v}}
    }})
}

export function bangun(P){
  const {D,M}=P
  duduk(P)
  // Kompor dengan empat kaki dan cincin api, talenan, lalu penyangga termometer.
  const kompor=P.rakit(r=>{
    r.pasang('mainan',kotak(1.5,.2,1.3,{r:.07,ruas:3}),{y:.05,warna:'#2f6f78'}).pasang('mainan',kotak(1.54,.05,1.34,{r:.02}),{y:.23,warna:'#3f8b93'}).pasang('besi',tabung(.5,.46,.07,{sisi:36}),{y:.27,warna:'#39434c'})
    for(let i=0;i<4;i++)r.pasang('besi',kotak(.62,.05,.06,{r:.015}),{x:.36*cos(TAU*(i+.5)/4),z:.36*sin(TAU*(i+.5)/4),y:.4,ry:-TAU*(i+.5)/4,warna:'#4b565f'}).pasang('besi',kotak(.06,.15,.06,{r:.015}),{x:.62*cos(TAU*(i+.5)/4),z:.62*sin(TAU*(i+.5)/4),y:.28,warna:'#4b565f'})
    r.pasang('mainan',tabung(.11,.11,.06,{sisi:24}).rotateX(Math.PI/2),{x:.5,y:.14,z:.65,warna:'#fff6e4'}).pasang('mainan',kotak(.03,.15,.05,{r:.01}),{x:.5,y:.07,z:.72,warna:'#e2553d'})
    for(const x of [-.55,.55])for(const z of [-.45,.45])r.pasang('karet',tabung(.08,.07,.06,{sisi:12}),{x,z})
  })
  // Lidah api kecil mengelilingi pembakar; tingginya mengikuti panas.
  const lidah=(r,t)=>bubut(lengkungProfil([[0,0],[r,t*.15],[r*1.1,t*.4],[r*.4,t*.85],[0,t]],10),{sisi:9}),api=[banyak(P,{n:12,bentuk:lidah(.05,.2),bahan:'lampu',pancar:'#2f8fff',terang:1.7}),banyak(P,{n:12,bentuk:lidah(.024,.11),bahan:'lampu',pancar:'#ffb84a',terang:2})]
  const nyala=cahaya(P,[0,.36,.1],.9,{warna:'#5fb4ff',kuat:0})
  const wadah=P.rakit(()=>{},{y:DASAR})
  const isi=cairan(P,{r:R-.045,tinggi:.001,warna:'#1f8fc4',muka:'#a5e6f6',alfa:.55,induk:wadah})
  const didih=gelembung(P,{r:R-.1,tinggi:PENUH,induk:wadah,n:34})
  // Es awal: enam kubus dengan sudut bulat. Setelah dibekukan lagi: satu lempeng yang menebal dari atas.
  const letak=[[-.2,.02,.16,.3],[.2,.02,.1,-.2],[0,.02,-.22,.5],[-.17,.3,-.08,-.4],[.19,.31,-.06,.9],[.01,.3,.24,.1]]
  const kubus=letak.map(([x,y,z,ry],i)=>P.rakit(r=>r.pasang('es',kotak(.27,.27,.27,{r:.05,ruas:3}).translate(0,-.135,0),{warna:'#d6f1fb',bahan:{pancar:'#9fdcf5',terang:.16}}),{x,y:y+.14,z,ry,rz:i%2?.12:-.08},wadah))
  const lempeng=P.rakit(r=>r.pasang('es',tabung(R-.05,R-.05,1,{sisi:40,r:.02}),{warna:'#d6f1fb',bahan:{pancar:'#9fdcf5',terang:.16}}),{},wadah)
  P.rakit(r=>{
    r.pasang('kaca',bubut([[0,.0],[R-.02,0],[R,.03],[R,.98],[R+.035,1.0],[R+.035,1.03],[R-.02,1.03],[R-.03,.98],[R-.03,.05],[0,.04]],{sisi:48}),{bahan:{kaca:[.08,.8]}}).pasang('kuningan',cincin(R+.02,.026,{sisi:48}),{y:.985})
    for(const s of [-1,1])r.pasang('kayu',tali([[s*(R+.01),.72,0],[s*(R+.2),.74,0],[s*(R+.2),.56,0],[s*(R+.01),.55,0]],{r:.035,sisi:10,ruas:18}),{warna:'#a8612f'})
  },{y:DASAR})
  // Uap di atas air, embun di bawah tutup, dan tetes yang jatuh lagi.
  const uap=kepulan(P,{n:46,warna:'#ffffff',teduh:'#c3d3dc',alfa:.5,tumbuh:2.6,lahir(b,a){const t=a()*TAU,j=.34*sqrt(a());Object.assign(b,{x:j*cos(t),z:j*sin(t),y:DASAR+PENUH*.95,vy:.5+.3*a(),vx:(a()-.5)*.12,vz:(a()-.5)*.1,umur:tutup.pasang?1.1:2.3,besar:.13+.08*a()})},hidup(b){if(tutup.pasang&&b.y>DASAR+.9){b.y=DASAR+.9;b.vx*=1.06;b.vz*=1.06}b.vx+=.004*sin(b.t*5)}})
  // Tutupnya bisa digeser tangan dari meja ke panci.
  const RUMAH=new Vector3(P.tegak?.72:1.25,.03,P.tegak?.85:.6),ATAS=new Vector3(0,DASAR+1.03,0)
  const tutup={k:0,pasang:false,embun:0,g:P.rakit(r=>{
    r.pasang('kaca',bubut(lengkungProfil([[R-.02,0],[R-.04,.06],[R*.62,.17],[.1,.215],[0,.22]],18),{sisi:44}),{bahan:{kaca:[.16,.9]}}).pasang('kuningan',cincin(R-.01,.03,{sisi:44}),{y:-.03}).pasang('kayu',bola(.085,{sisi:18}),{y:.2,warna:'#a8612f'})
    for(let i=0;i<5;i++)r.pasang('es',bola(.05,{sisi:8,pipih:.7}),{x:.3*cos(i*1.26),z:.3*sin(i*1.26),y:.15,warna:'#e6f7fd'})
  },RUMAH)}
  const embun=banyak(P,{n:22,bentuk:bola(.032,{sisi:9,pipih:1.25}),bahan:'polos',warna:'#7fd0ee',kasar:.08,pancar:'#6ec6ea',terang:.25,induk:tutup.g})
  const tetes=P.rakit(r=>r.pasang('polos',bola(.035,{sisi:10}),{warna:'#7fd0ee',bahan:{kasar:.08,pancar:'#6ec6ea',terang:.3}}),{y:DASAR+.9});tetes.visible=false
  // Termometer besar di kiri, skalanya dari minus dua puluh sampai seratus dua puluh.
  const TX=P.tegak?-.98:-1.3,T0=.42,TT=1.22,yT=s=>T0+TT*(s+20)/140
  const termo=P.rakit(r=>{
    r.pasang('kayu',kotak(.5,1.72,.09,{r:.06,ruas:3}),{y:.12,z:-.06,warna:'#d9a566'}).pasang('mainan',kotak(.4,1.6,.03,{r:.05,ruas:2}),{y:.18,z:0,warna:'#fff6e4',bahan:{pancar:'#ffeecb',terang:.25}}).pasang('kayuGelap',kotak(.7,.12,.4,{r:.04}),{y:0,z:-.04})
    r.pasang('kaca',tabung(.05,.05,1.34,{sisi:16}),{x:-.06,y:.34,z:.05}).pasang('polos',bola(.095,{sisi:20}),{x:-.06,y:.24,z:.05,warna:'#e2453a',bahan:{kasar:.2,pancar:'#c42a20',terang:.3}})
    for(let s=-20;s<=120;s+=10)r.pasang('mainan',kotak(s%50?.05:.09,.008,.01,{r:0}),{x:.03+(s%50?0:.02),y:yT(s)-.004,z:.02,warna:'#33505f'})
  },{x:TX,z:.1,ry:.24})
  for(const [s,w] of [[0,'#2674b8'],[50,'#33505f'],[100,'#c23a22']])P.tulis(s+'°',[.125,yT(s),.024],{induk:termo,tinggi:.105,warna:w})
  const raksa=P.rakit(r=>r.pasang('polos',tabung(.03,.03,1,{sisi:12,r:0}),{warna:'#e2453a',bahan:{kasar:.25,pancar:'#c42a20',terang:.35}}),{x:-.06,y:.3,z:.05},termo)

  // Keadaan: es 0..1, suhu, air yang tersisa. Satu satuan panas mencairkan semua es dalam lima detik.
  const z={es:1,suhu:-10,air:1,uap:0,balok:true,tuas:0,mendidih:0,lama:0}
  const aturTutup=ya=>{if(tutup.pasang===ya)return;tutup.pasang=ya;P.atur('tutup',{nilai:ya});const a=tutup.g.position.clone(),b=ya?ATAS:RUMAH;P.main('gelas',{kuat:.5});return M.gerak.dari(.5,(k,t)=>{tutup.g.position.lerpVectors(a,b,k);tutup.g.position.y+=.35*sin(t*Math.PI)},{atas:tutup.g}).then(()=>P.main('taruh',{kuat:.35}))}
  P.seret(tutup.g,{benda:'tutup',bidang:'layar',batas:p=>{p.y=max(.03,p.y);p.z=jepit((1-(p.y-.03)/1.4)*.55);return p},lepas(p){const dekat=hypot(p.x,(p.y-ATAS.y)*.7)<.75;tutup.pasang=!dekat;aturTutup(dekat)}})

  let jeda=0
  const S={
    bunyi:['didih','tuang','gelas'],
    kendali:[
      {kode:'tuas',jenis:'geser',nama:'Dingin atau panas',kiri:'dingin',kanan:'api',tengah:true,min:-100,maks:100,nilai:0,warna:'#e2553d',baca:n=>n<-9?'dingin':n>9?'panas':'mati',ubah:n=>{z.tuas=abs(n)<10?0:n/100}},
      {kode:'tutup',jenis:'sakelar',nama:'Tutup',ikon:'tutup',warna:'#2f8fc4',ubah:aturTutup}],
    benda:{
      es:{g:[...kubus,lempeng],titik:()=>new Vector3(0,DASAR+(z.balok?.3:PENUH*z.air*.7),0),r:.42,pin:()=>new Vector3(-.28,DASAR+.3,.3),jika:()=>z.es>.03,lensa(K){K.latar('#f3fbff','#a9dcf0');molekul('es',K)}},
      air:{titik:()=>new Vector3(0,DASAR+PENUH*z.air*.5,0),r:.46,pin:()=>new Vector3(.3,DASAR+.2,.35),jika:()=>z.es<.92,lensa(K){K.latar('#dff5fd','#5cb9de');molekul('air',K)}},
      uap:{titik:new Vector3(0,DASAR+1.2,0),r:.55,pin:()=>new Vector3(.12,DASAR+1.32,.1),jika:()=>z.uap>.15&&!tutup.pasang,lensa(K){K.latar('#f4f8fa','#c9dde7');molekul('uap',K)}},
      termometer:{g:termo,titik:()=>new Vector3(TX,yT(50),.1),pin:()=>new Vector3(TX-.05,1.72,.1),r:.72,putar:-4,angkat:8,
        // Cairan merah memuai dan naik saat butirnya bergerak lebih cepat.
        lensa(K){K.latar('#fffaf0','#f0dcc0')
          K.rakit(r=>r.pasang('kaca',tabung(.27,.27,1.9,{sisi:30,r:0}),{y:-.45}).pasang('kaca',bola(.4,{sisi:28}),{y:-1.08}),{z:.1})
          const b=K.butir({n:64,r:.07,warna:'#e2453a',terang:.35,mula(b,i,a){b.a=i/64;b.b=a()*TAU;b.c=sqrt(a());b.f=a()*9},gerak(b,dt,t){
            const h=campur(.3,1.25,jepit((z.suhu+20)/140)),g=.008+.028*jepit(z.suhu/100),bawah=b.a<.4,v=bawah?b.a/.4:(b.a-.4)/.6,l=(bawah?sin(campur(.5,2.5,v))*.31:.19)*b.c
            b.y=(bawah?-.98+.58*v:-.4+v*h)+g*sin(t*14+b.f);b.x=l*cos(b.b)+g*cos(t*13+b.f*2);b.z=l*sin(b.b)}})
          const s=K.tulis('0°',[.56,.35,.2],{tinggi:.2,warna:'#c23a22'});K.tiap(()=>s.ganti(Math.round(z.suhu)+'°'));return b}},
      tutup:{g:null,seret:true,titik:()=>tutup.g.position.clone().add(new Vector3(0,.05,0)),r:.5,angkat:4,pin:()=>tutup.g.position.clone().add(new Vector3(.32,.12,.3)),
        // Uap yang menyentuh kaca dingin melambat, berkumpul, lalu menjadi tetes.
        lensa(K){K.latar('#e2f3fa','#9cc9dc')
          K.rakit(r=>r.pasang('es',kotak(2,.34,.6,{r:.04}),{y:.52,warna:'#d6f1fb',bahan:{pancar:'#9fdcf5',terang:.2}}))
          K.butir({n:34,r:.065,warna:'#5bbbe6',mula(b,i,a){b.x=(a()-.5)*1.7;b.y=-1+a()*1.5;b.z=(a()-.3)*.3;b.v=.5+a()*.5;b.g=a()},gerak(b,dt,t,i){if(b.y<.42){b.y+=b.v*dt;b.x+=.12*sin(t*3+b.g*9)*dt}else{const tuju=Math.round(b.x/.45)*.45;b.x+=(tuju+.1*(b.g-.5)-b.x)*dt*1.6;b.y=.42;if(abs(b.x-tuju)<.07){b.y=-1;b.x=(K.acak()-.5)*1.7}}}})
          K.butir({n:5,r:.13,warna:'#3fa9dc',mula(b,i){b.x=(i-2)*.45;b.y=.4;b.s=.2+.15*i},gerak(b,dt){if(b.s<1.05)b.s+=dt*.32;else{b.v=(b.v||0)+dt*2;b.y-=b.v*dt;if(b.y<-1.1){b.y=.4;b.s=.1;b.v=0}}}})}},
      kompor:{g:[kompor],titik:new Vector3(0,.3,.2),r:.62,angkat:8,pin:()=>new Vector3(-.3,.12,.72),
        // Panas merambat: butir logam bergetar lebih dulu, lalu menyenggol butir air di atasnya.
        lensa(K){K.latar('#fff3dc','#ffcf9a')
          for(let i=-3;i<=3;i++)K.pendar(i*.26,-.95,.1,.34,{warna:'#ff9a3c',kuat:.9})
          const panas=y=>.5+.5*sin(M.waktu*2.2-y*3)
          K.butir({n:39,r:.1,warna:'#8b98a3',mula(b,i){b.x0=(i%13-6)*.155;b.y0=-.55+((i/13)|0)*.19},gerak(b,dt,t,i){const g=.012+.03*panas(b.y0+.55);b.x=b.x0+g*sin(t*23+i*3);b.y=b.y0+g*cos(t*21+i*5)}})
          K.butir({n:34,r:.1,warna:'#3fa9dc',mula(b,i,a){b.x=(a()-.5)*1.7;b.y=.02+a()*.85;b.z=(a()-.5)*.3;b.f=a()*TAU},gerak(b,dt,t,i){const v=.16+.5*lunak(1,0,b.y);b.f+=dt*(sin(t+i)*3);b.x+=cos(b.f)*v*dt;b.y+=sin(b.f)*v*dt;if(b.y<.02)b.f=abs(b.f%TAU)%3.1;if(b.y>.9)b.y=.9;b.x=jepit(b.x,-.9,.9)}})}}},
    misi:[
      {cek:()=>z.es<=.001,siap(){if(z.es<.3)ulangi()},langkah:()=>z.tuas<.5?{geser:'tuas',ke:100}:null,titik:[0,1.2,0]},
      {cek:()=>z.mendidih>1.2,siap(){if(z.es>.2){z.es=0;z.suhu=40}},langkah:()=>z.tuas<.5?{geser:'tuas',ke:100}:null,titik:[0,1.5,0]},
      {cek:()=>tutup.pasang&&tutup.embun>.75,siap(){if(z.es>.2)z.es=0;if(z.suhu<80)z.suhu=80;if(tutup.pasang)aturTutup(false);tutup.embun=0},langkah:()=>!tutup.pasang?{seret:[tutup.g.position.clone().add(new Vector3(0,.12,.2)),ATAS]}:z.tuas<.5?{geser:'tuas',ke:100}:null,titik:[0,1.7,0]},
      {cek:()=>z.es>=.999,siap(){},langkah:()=>z.tuas>-.5?{geser:'tuas',ke:-100}:null,titik:[0,1.2,0]}],
    tiap(dt,t){
      const p=z.tuas
      z.mendidih=0+(z.didih||0)
      if(z.es>0&&p>0&&z.suhu<0)z.suhu=min(0,z.suhu+p*dt*14)
      else if(z.es>0&&p>0){z.suhu=0;z.es=max(0,z.es-p*dt/4.6);if(!z.es)z.balok=false}
      else if(z.es<1&&p<0&&z.suhu>0)z.suhu=max(0,z.suhu+p*dt*26)
      else if(z.es<1&&p<0){z.suhu=0;z.balok=false;z.es=min(1,z.es-p*dt/4)}
      else if(p<0)z.suhu=max(-18,z.suhu+p*dt*9)
      else if(p>0)z.suhu=min(100,z.suhu+p*dt*19)
      const mendidih=z.suhu>=100&&p>0
      z.didih=mendidih?(z.didih||0)+dt:0
      z.uap=dekati(z.uap,mendidih?1:z.suhu>60?(z.suhu-60)/90:0,2,dt)
      if(mendidih&&!tutup.pasang)z.air=max(.62,z.air-dt*.012);else z.air=min(1,z.air+dt*.03)
      // Gambar.
      const cair=1-z.es,penuh=PENUH*z.air
      if(z.balok){
        kubus.forEach((g,i)=>{const k=sqrt(z.es),[x,y,zz]=letak[i],muka=penuh*cair-.05;g.visible=k>.05;g.scale.setScalar(max(.001,.35+.65*k));g.position.y=max(y*k+.14*(.35+.65*k),min(muka,y+.14))+(cair>.1?.012*sin(t*2.2+i*1.7):0);g.rotation.z=(i%2?.12:-.08)+(cair>.1?.06*sin(t*1.6+i):0)})
        lempeng.visible=false
      }else{
        for(const g of kubus)g.visible=false
        lempeng.visible=z.es>.01;const h=penuh*(.06+.94*z.es);lempeng.scale.set(1,h,1);lempeng.position.y=penuh-h*(.9+.1*z.es)+(z.es<.98?.006*sin(t*2):0)
      }
      isi.atur({tinggi:penuh*(z.balok?cair:1),gelora:mendidih?1:.12+.2*z.uap})
      if(!z.balok&&z.es>.97)isi.mesh.visible=false
      didih.atur({deras:mendidih?1:z.suhu>70&&p>0?(z.suhu-70)/60:0,tinggi:penuh})
      uap.deras(z.uap>.05?z.uap*(tutup.pasang?9:17):0)
      tutup.embun=dekati(tutup.embun,tutup.pasang&&z.uap>.4?1:0,tutup.pasang?.45:.12,dt)
      for(let i=0;i<22;i++){const a=i*2.4,j=.08+.4*sqrt(i/22);embun.atur(i,{x:j*cos(a),z:j*sin(a),y:.14-.33*j*j,s:jepit(tutup.embun*1.6-i*.025)*(1+.15*sin(t*2+i))})}
      embun.tuntas()
      tutup.g.rotation.z=tutup.pasang&&mendidih?.012*sin(t*31):0
      if(tutup.embun>.5&&tutup.pasang){jeda-=dt;if(jeda<0){jeda=.9;tetes.visible=true;tetes.position.set(.3*sin(t*7),DASAR+.95,.3*cos(t*5));tetes.userData.v=0}}
      if(tetes.visible){tetes.userData.v+=dt*3;tetes.position.y-=tetes.userData.v*dt*2;if(tetes.position.y<DASAR+penuh)tetes.visible=false}
      raksa.scale.y=max(.02,yT(z.suhu)-.3)
      for(const [j,l] of api.entries()){l.mesh.visible=p>.05;for(let i=0;i<12;i++){const a=TAU*i/12,h=max(0,p)*(.75+.25*sin(t*13+i*2.1));l.atur(i,{x:(.34+j*.02)*cos(a),z:(.34+j*.02)*sin(a),y:.32+j*.01,s:.7+.3*h,sy:h})}l.tuntas()}
      nyala.atur({kuat:max(0,p)*.9})
      P.dengung('didih',mendidih,{kuat:.35})
      if(mendidih&&(t%4)<dt)toleh(P,new Vector3(0,1.2,0))
    }}
  function ulangi(){Object.assign(z,{es:1,suhu:-10,air:1,uap:0,balok:true,didih:0});if(tutup.pasang)aturTutup(false)}
  return S
}
