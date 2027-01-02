// Roket Balon: pompa, lepas, lalu balon meluncur di tali. Geraknya dihitung dari dorongan udara, gesekan tali, hambatan udara, dan berat bawaannya.
import {Quaternion,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,lengkungProfil,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {banyak,campur,dekati,duduk,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {cos,sin,abs,max,min,hypot,PI,sqrt,cbrt,round}=Math
const PENUH=6,KUNING=.55
export const panggung=({tegak,rendah})=>meja('B',{titik:tegak?[[-1.12,0,1.1],[1.12,0,1.1],[-1.2,1.78,-.8],[1.2,1.78,-.8]]:[[-1.72,0,1.1],[1.72,0,1.1],[-1.9,rendah?1.68:1.8,-.9],[1.9,rendah?1.68:1.8,-.9]],angkat:tegak?19:15,pusat:[0,.95,0]})

/** Satu langkah luncuran. j dalam bagian panjang tali; muat menambah berat bawaan hampir dua kali. */
export function dorong(z,h,muat){
  const m=muat?1.9:1,F=z.sisa>0?2.37:0
  z.sisa=max(0,z.sisa-h/.2516);z.v=max(0,z.v+(F/m-.7257-4.337*z.v*z.v/m)*h);z.j+=z.v*h
  return z.v>0||z.sisa>0
}

export function bangun(P){
  const {D,M}=P,T=P.tegak
  duduk(P,{x:T?1.72:1.95,z:-1.36})
  const A=T?new Vector3(-1.02,.86,.5):new Vector3(-1.62,.84,.5),B=T?new Vector3(1.02,1.34,-.72):new Vector3(1.66,1.26,-.72),u=B.clone().sub(A),PJ=u.length();u.normalize()
  const arah=new Quaternion().setFromUnitVectors(new Vector3(1,0,0),u),ry=Math.atan2(-u.z,u.x),samping=new Vector3(-u.z,0,u.x).normalize(),AWAL=T?.17:.13,AKHIR=.95,LAJUR=AKHIR-AWAL
  /** Titik di tali untuk jarak j (0 = tempat lepas, 1 = ujung). */
  const diTali=(j,k=new Vector3())=>k.copy(A).addScaledVector(u,PJ*(AWAL+LAJUR*j)),diMeja=(j,s=0,y=.03)=>{const p=diTali(j);return new Vector3(p.x+samping.x*s,y,p.z+samping.z*s)}

  // --- Tiang, tali, penggaris di meja, dan papan catatan ---
  P.rakit(r=>{
    for(const p of [A,B])r.pasang('kayu',tabung(.17,.14,.07,{sisi:30}),{x:p.x,z:p.z,warna:'#b9793f'}).pasang('kayu',tabung(.04,.034,p.y+.05,{sisi:18}),{x:p.x,z:p.z,y:.05,warna:'#d09a5c'}).pasang('kuningan',bola(.055,{sisi:18}),{x:p.x,y:p.y+.07,z:p.z}).pasang('kuningan',cincin(.045,.012,{sisi:20,ruas:8}),{x:p.x,y:p.y-.02,z:p.z})
    r.pasang('mainan',tali([A,B],{r:.009,sisi:8,ruas:6}),{warna:'#fffaf0',bahan:{pancar:'#fffaf0',terang:.15}})
    const q=diMeja(.5,0,.0),l=PJ*LAJUR*hypot(u.x,u.z);r.di({x:q.x,z:q.z,ry},s=>{s.pasang('kayu',kotak(l+.12,.025,.2,{r:.008}),{warna:'#f0d3a0'});for(let i=0;i<=20;i++)s.pasang('mainan',kotak(.011,.006,i%5?.06:.12,{r:0}),{x:(i/20-.5)*l,y:.024,z:i%5?.05:.02,warna:'#6a4522'})})
  })
  const papan=P.rakit(r=>r.pasang('kayu',kotak(1.24,.7,.05,{r:.03}),{warna:'#b9793f'}).pasang('mainan',kotak(1.14,.6,.02,{r:.015}),{y:.05,z:.022,warna:'#245a4c'}).pasang('kayu',kotak(.05,.72,.05,{r:.012}),{x:-.45,y:-.66,z:-.02}).pasang('kayu',kotak(.05,.72,.05,{r:.012}),{x:.45,y:-.66,z:-.02}).pasang('mainan',kotak(.1,.03,.03,{r:.008}),{x:.4,y:.0,z:.05,warna:'#fff6e4'}),{x:T?-.44:-.62,y:.68,z:-.98,ry:.08})
  P.tulis('Catatan',[0,.55,.04],{induk:papan,tinggi:.1,warna:'#ffe9a8'})
  const baris=[0,1,2].map(i=>P.tulis('·',[0,.4-.145*i,.04],{induk:papan,tinggi:.115,warna:'#f4fbf6'}))
  const bendera=(warna,s)=>P.rakit(r=>r.pasang('kayu',tabung(.045,.035,.03,{sisi:18}),{warna:'#8a5a30'}).pasang('mainan',tabung(.011,.011,.46,{sisi:10}),{y:.02,warna:'#fff6e4'}).pasang('mainan',pahat([[0,0],[.24,.085],[0,.17]],.014,{r:.004}),{x:.012,y:.3,warna,bahan:{pancar:warna,terang:.25}}),{s})
  const kuning=bendera('#ffc928'),merah=bendera('#e5382c');kuning.position.copy(diMeja(KUNING,.17,0));merah.visible=false

  // --- Balon, sedotan, dan kotak muatan ---
  const roket=P.rakit(r=>r.pasang('mainan',tabung(.024,.024,.5,{sisi:16,r:.002}).rotateZ(-PI/2),{x:-.25,warna:'#ffffff',bahan:{pancar:'#ffffff',terang:.12}}).pasang('mainan',tabung(.0255,.0255,.05,{sisi:16,r:.002}).rotateZ(-PI/2),{x:-.13,warna:'#3f83cf'}).pasang('mainan',tabung(.0255,.0255,.05,{sisi:16,r:.002}).rotateZ(-PI/2),{x:.1,warna:'#3f83cf'}))
  roket.quaternion.copy(arah)
  // Titik asal karet di mulutnya; badannya memanjang ke depan.
  const karet=P.rakit(r=>{
    const o={warna:'#ef4434',bahan:{kasar:.16,pancar:'#d1281c',terang:.22}}
    r.pasang('polos',bubut(lengkungProfil([[.034,0],[.04,.012],[.022,.05],[.03,.1],[.1,.2],[.17,.36],[.165,.5],[.09,.61],[0,.64]],34),{sisi:36}).rotateZ(-PI/2),o).pasang('polos',cincin(.034,.01,{sisi:22,ruas:8}).translate(0,-.01,0).rotateZ(-PI/2),{warna:'#b9261b',bahan:{kasar:.3}})
  },{},roket)
  const pita=P.rakit(r=>{for(const x of [-.105,.125])r.pasang('mainan',cincin(.03,.006,{sisi:20,ruas:6}).rotateZ(PI/2),{x:x-.006,warna:'#fff1b8',sx:3})},{},roket)
  const ALAS=new Vector3(T?.62:1.05,.0,T?.72:.66),muatan=P.rakit(r=>{
    r.pasang('kayu',kotak(.22,.17,.17,{r:.02,ruas:2}),{warna:'#c98a4c'}).pasang('kuningan',kotak(.226,.022,.176,{r:.004}),{y:.03}).pasang('kuningan',kotak(.226,.022,.176,{r:.004}),{y:.118}).pasang('kuningan',cincin(.032,.008,{sisi:18,ruas:8}).rotateX(PI/2),{y:.175})
  },ALAS.clone()),benang=P.rakit(r=>r.pasang('mainan',tabung(.006,.006,1,{sisi:6,r:0}).translate(0,-1,0),{warna:'#4a3a2a'}));benang.visible=false

  // --- Pompa tangan, selang, dan kincir di belakang balon ---
  const px=T?-.34:-.82,pz=T?.93:.9,pompaG=P.rakit(r=>{
    r.pasang('mainan',kotak(.34,.05,.2,{r:.02,ruas:2}),{warna:'#22394a'}).pasang('mainan',tabung(.075,.075,.4,{sisi:28}),{y:.04,warna:'#2f8fc4'}).pasang('kuningan',tabung(.083,.083,.04,{sisi:28}),{y:.42}).pasang('kuningan',tabung(.083,.083,.035,{sisi:28}),{y:.045}).pasang('mainan',tabung(.0765,.0765,.05,{sisi:28,r:.002}),{y:.2,warna:'#fff6e4'})
  },{x:px,z:pz}),gagang=P.rakit(r=>r.pasang('besi',tabung(.02,.02,.36,{sisi:14}),{y:-.3}).pasang('kayu',tabung(.034,.034,.32,{sisi:18}).rotateZ(-PI/2).translate(0,.035,0),{x:-.16,y:.02,warna:'#d9573f'}),{x:px,y:.74,z:pz})
  const GA=.74,GB=.5,mulutAwal=new Vector3(),selangG=P.rakit(()=>{}),nosel=P.rakit(r=>r.pasang('kuningan',tabung(.02,.026,.08,{sisi:16}).rotateZ(-PI/2),{x:-.07}).pasang('mainan',kotak(.03,.12,.03,{r:.008}),{x:-.03,y:.0,warna:'#22394a'}));nosel.quaternion.copy(arah)
  const kx=diTali(-AWAL/LAJUR).addScaledVector(u,-.16);P.rakit(r=>r.pasang('kayu',tabung(.02,.018,A.y-.1,{sisi:12}),{warna:'#d09a5c'}),{x:kx.x,z:kx.z});const kincir=P.rakit(r=>{for(let i=0;i<4;i++)r.pasang('mainan',pahat([[0,0],[.15,0],[.11,.1]],.01,{r:.003}).translate(0,0,0),{rz:i*PI/2,ry:0,warna:['#ffc928','#2fa59a','#ef7a3a','#5a86d8'][i],bahan:{pancar:['#ffc928','#2fa59a','#ef7a3a','#5a86d8'][i],terang:.2}});r.pasang('kuningan',bola(.022,{sisi:12}).translate(0,-.022,0),{z:.015})},{x:kx.x,y:A.y-.11,z:kx.z+.03})
  kincir.rotation.y=.35

  const z={n:0,isi:0,j:0,v:0,sisa:0,terbang:false,pulang:0,rekor:0,hasil:null,catat:[],muat:false,pegal:0,pegang:false,tekan:0,ayun:0,va:0,kin:0,goyang:0,lalu:false,nomor:0,bawa:false}
  // Udara di dalam balon menentukan besarnya: jari-jari mengikuti akar pangkat tiga volumenya.
  const ukuran=()=>{const k=cbrt(z.isi/PENUH);return [campur(.55,1.18,k)*(1+.05*z.goyang),campur(.34,1.28,k)*(1-.03*z.goyang)]},tebal=()=>.17*ukuran()[1]
  const pos=new Vector3(),mulut=new Vector3(),bantu=new Vector3(),titikMuat=new Vector3()
  const diRumah=()=>!z.terbang&&!z.pulang&&z.j<.004
  const kendali=()=>{P.atur('pompa',{mati:z.terbang||z.n>=PENUH});P.atur('lepas',{mati:z.terbang||z.pulang>0||!z.n})}
  const pulang=()=>{
    if(diRumah()||z.terbang||z.pulang)return
    z.pulang=1;const a=z.j;kendali();P.main('luncur',{kuat:.3})
    M.gerak.dari(.35+.5*a,k=>{z.j=a*(1-k)},{ease:'halus',atas:roket}).then(()=>{z.j=0;z.pulang=0;kendali()})
  }
  const pompa=()=>{
    if(z.terbang)return
    if(z.n>=PENUH){z.goyang=1;return}
    pulang();z.n++;z.goyang=1;z.tekan=1;P.main('pompa',{kuat:.45,laju:.94+.05*z.n});kendali()
  }
  const lepas=()=>{if(!z.n||!diRumah())return;z.isi=z.n;z.sisa=z.n;z.v=0;z.terbang=true;z.lalu=false;P.main('balon',{kuat:.5});kendali();P.percik(mulut,{jumlah:8,sebar:.9,naik:.5,warna:['#ffffff','#cfeefa']})}
  const pasang=ya=>{
    if(z.muat===ya&&!z.bawa)return
    z.muat=ya;P.atur('muatan',{nilai:ya});const a=muatan.position.clone();z.bawa=true
    if(ya)pulang()
    M.gerak.dari(.5,(k,t)=>{muatan.position.lerpVectors(a,ya?titikMuat:ALAS,k);muatan.position.y+=.25*sin(t*PI);muatan.rotation.set(0,(ya?ry:0)*k,0)},{atas:muatan}).then(()=>{z.bawa=false;z.va=ya?1.4:0;P.main(ya?'klik':'taruh',{kuat:.4})})
  }
  const mendarat=()=>{
    z.terbang=false;z.isi=z.n=0;z.nomor++;z.hasil={n:z.dari,j:z.j,muat:z.muat,nomor:z.nomor}
    const cm=round(z.j*200);z.catat.unshift(`${z.dari} ${z.muat?'+ muatan':'pompa'}: ${cm} cm`);z.catat.length=min(3,z.catat.length);z.catat.forEach((t,i)=>baris[i].ganti(t))
    if(z.j>z.rekor){z.rekor=z.j;const t=diMeja(z.j,.17,0),a=merah.visible?merah.position.clone():t.clone().add(new Vector3(0,.5,0));merah.visible=true;P.main('pita',{kuat:.35});M.gerak.dari(.5,(k,s)=>{merah.position.lerpVectors(a,t,k);merah.position.y+=.12*sin(s*PI)},{atas:merah})}
    P.main('taruh',{kuat:.3});kendali()
  }
  P.seret(roket,{benda:'balon',bidang:'layar',jangkau:44,jika:()=>!z.terbang&&!z.pulang,mulai(){z.pegang=true},
    batas(p){bantu.copy(p).sub(A);const j=jepit((bantu.dot(u)/PJ-AWAL)/LAJUR);return diTali(j,p)},
    gerak(p){bantu.copy(p).sub(A);z.j=jepit((bantu.dot(u)/PJ-AWAL)/LAJUR)},lepas(){z.pegang=false;if(z.j<.12)pulang();else if(z.n)pulang()}})
  P.seret(muatan,{benda:'muatan',bidang:'layar',jangkau:40,jika:()=>!z.terbang&&!z.pulang,mulai(){z.bawa=true;benang.visible=false},batas(p){p.y=max(0,p.y);return p},lepas(p){const a=D.diLayar(p),b=D.diLayar(titikMuat);pasang(hypot(a[0]-b[0],a[1]-b[1])<90)}})
  // Gagang pompa bisa ditekan langsung dengan jari: turun penuh berarti satu kali pompa.
  P.seret(gagang,{benda:'pompa',bidang:'layar',jangkau:34,jika:()=>!z.terbang,mulai(){z.gp=true;z.siapPompa=true},batas(p){p.x=px;p.z=pz;p.y=jepit(p.y,GB,GA);return p},gerak(p){gagang.position.y=p.y;if(p.y<GB+.05&&z.siapPompa){z.siapPompa=false;pompa();z.tekan=0}if(p.y>GA-.08)z.siapPompa=true},lepas(){z.gp=false}})

  const semburan=kepulan(P,{n:44,warna:'#ffffff',teduh:'#bfe0ea',alfa:.62,tumbuh:3.2,lahir(b,a){const s=.9+.5*a();Object.assign(b,{x:mulut.x,y:mulut.y,z:mulut.z,vx:-u.x*s+(a()-.5)*.3,vy:-u.y*s+(a()-.5)*.3,vz:-u.z*s+(a()-.5)*.3,umur:.55+.3*a(),besar:.05+.03*a()})},hidup(b,dt){const k=1-dt*1.6;b.vx*=k;b.vy*=k;b.vz*=k}})
  const garis=banyak(P,{n:10,bentuk:kotak(.16,.008,.008,{r:0}),bahan:'lampu',pancar:'#dff6ff',terang:1.1})
  let panjangSelang=''
  const selang=()=>{
    // Selang tersambung selama balon di tempat lepas, lalu tergeletak setelah balonnya pergi.
    const sambung=diRumah(),k=sambung?'ya':'tidak';if(panjangSelang===k)return
    panjangSelang=k;for(const c of [...selangG.children]){c.traverse(x=>x.isMesh&&x.geometry.dispose());c.removeFromParent()}
    const a=new Vector3(px-.07,.1,pz),b=sambung?mulutAwal:new Vector3(px-.42,.05,pz+.05)
    P.rakit(r=>r.pasang('mainan',tali([[a.x,a.y,a.z],[a.x-.13,.05,a.z+.02],[campur(a.x,b.x,.62),sambung?.14:.04,campur(a.z,b.z,.5)+.06],[b.x-u.x*.14,b.y-(sambung?.1:0),b.z-u.z*.14],[b.x-u.x*.05,b.y,b.z-u.z*.05]],{r:.018,sisi:9,ruas:34}),{warna:'#2c3e4c'}),{},selangG)
    nosel.position.copy(b)
  }
  const langkah=(n,muat)=>()=>{
    if(z.terbang||z.pulang||z.bawa)return null
    if(z.muat!==muat)return muat&&z.n?{sakelar:'muatan'}:muat?{seret:[muatan.position.clone().add(new Vector3(0,.09,.05)),titikMuat.clone().add(new Vector3(0,.09,.05))]}:{sakelar:'muatan'}
    return z.n<n?{tekan:'pompa'}:{tekan:'lepas'}
  }
  const baru=()=>{z.hasil=null}
  const panah=(K,warna,x,arahnya,y)=>{const g=K.rakit(r=>r.pasang('mainan',kotak(.42,.11,.08,{r:.02}).translate(.21*arahnya,-.055,0),K.nyala(warna,.4)).pasang('mainan',bubut([[.14,0],[0,.24]],{sisi:20}).rotateZ(-PI/2*arahnya),{x:.42*arahnya,...K.nyala(warna,.4)}),{x,y,z:.25});return g}

  const S={
    bunyi:['pompa','balon','luncur','klik','taruh','pita'],
    kendali:[
      {kode:'pompa',jenis:'tekan',nama:'Pompa',ikon:'pompa',warna:'#2f8fc4',ubah:pompa},
      {kode:'lepas',jenis:'tekan',nama:'Lepas',ikon:'lepas',warna:'#e2553d',ubah:lepas},
      {kode:'muatan',jenis:'sakelar',nama:'Muatan',ikon:'beban',warna:'#c46a24',ubah:pasang}],
    benda:{
      balon:{g:null,seret:true,ikut:true,titik:()=>pos.clone().add(new Vector3(0,-tebal(),0)),r:.5,angkat:10,pin:()=>pos.clone().add(new Vector3(.1,T?.24:.28,0)),lensa(K){
        // Dinding karet: butir di dalam rapat dan memantul, di luar renggang.
        K.latar('#eaf7fb','#b5dfee');const R0=.66,dinding=K.rakit(r=>r.pasang('mainan',cincin(R0,.045,{sisi:60,ruas:10}).translate(0,-.045,0).rotateX(PI/2),K.nyala('#ef4434',.35)))
        const buat=(n,dalam)=>K.butir({n,r:.042,warna:dalam?'#2f8fd0':'#6fb6dc',terang:.3,mula(b,i,a){const t=a()*TAU,d=dalam?sqrt(a())*.58:.76+.2*a();b.x=d*cos(t);b.y=d*sin(t);b.z=.03;const w=a()*TAU,v=.5+.3*a();b.vx=cos(w)*v;b.vy=sin(w)*v},gerak(b,dt){b.x+=b.vx*dt;b.y+=b.vy*dt;const d=hypot(b.x,b.y),nx=b.x/d,ny=b.y/d,q=b.vx*nx+b.vy*ny,balik=()=>{b.vx-=2*q*nx;b.vy-=2*q*ny}
          if(dalam){if(d>R0-.08&&q>0){balik();b.x=nx*(R0-.08);b.y=ny*(R0-.08)}}else{if(d<R0+.09&&q<0){balik();b.x=nx*(R0+.09);b.y=ny*(R0+.09)}if(d>1.05&&q>0)balik()}}})
        buat(74,true);buat(20,false);K.tiap((dt,t)=>dinding.scale.setScalar(1+.006*sin(t*11)))}},
      mulut:{titik:()=>mulut.clone(),r:.24,angkat:8,ikut:true,pin:()=>mulut.clone().add(new Vector3(T?-.02:-.1,-.3,.12)),lensa(K){
        K.latar('#eef8fb','#bfe2ef');K.rakit(r=>{for(const s of [-1,1])r.pasang('mainan',tali([[-.1,s*.15,0],[-.05,s*.12,0],[.1,s*.115,0],[.22,s*.15,0],[.42,s*.36,0],[.62,s*.52,0],[1.1,s*.66,0]],{r:.04,sisi:12,ruas:40}),K.nyala('#ef4434',.35)).pasang('mainan',bola(.06,{sisi:16}).translate(0,-.06,0),{x:-.1,y:s*.15,...K.nyala('#b9261b',.3)})},{y:.16})
        K.butir({n:46,r:.036,warna:'#2f8fd0',terang:.4,mula(b,i,a){b.t=a();b.a=(a()-.5)*2;b.z=.12},gerak(b,dt){b.t+=dt*(.35+.9*b.t);if(b.t>1){b.t=0;b.a=(K.acak()-.5)*2}const x=.85-1.8*b.t,l=x>.5?.42:x>.05?campur(.07,.42,(x-.05)/.45):.07+.16*(.05-x);b.x=x;b.y=.16+b.a*l}})
        const a=panah(K,'#2f8fd0',-.12,-1,-.52),b=panah(K,'#e5382c',.12,1,-.52);K.tulis('udara',[-.42,-.34,.3],{tinggi:.13});K.tulis('balon',[.42,-.34,.3],{tinggi:.13});K.tiap((dt,t)=>{const s=1+.1*sin(t*5);a.scale.x=b.scale.x=s})}},
      tali:{titik:()=>diTali(.62),r:.34,angkat:12,pin:()=>diTali(T?.74:.72).add(new Vector3(0,.16,0)),lensa(K){
        // Dua tali: yang licin membiarkan sedotan meluncur jauh, yang kasar menahannya.
        K.latar('#f8f3e6','#e2d3b0');const acak=K.acak
        K.rakit(r=>{r.pasang('mainan',tabung(.045,.045,2,{sisi:14}).rotateZ(-PI/2),{x:-1,y:.36,...K.nyala('#fffdf5',.3)}).pasang('mainan',tabung(.04,.04,2,{sisi:14}).rotateZ(-PI/2),{x:-1,y:-.36,...K.nyala('#a87c4a',.2)});for(let i=0;i<70;i++){const a=acak()*TAU;r.pasang('mainan',tabung(.011,.004,.09,{sisi:5,r:0}),{x:-.98+i*.028,y:-.36+.03*sin(a),z:.03*cos(a),rx:cos(a)*1.2,rz:(acak()-.5)*1.3+(sin(a)<0?PI:0),...K.nyala('#8a6030',.2)})}})
        const s=[.36,-.36].map(y=>K.rakit(r=>r.pasang('kaca',tabung(.115,.115,.5,{sisi:26,r:.004}).rotateZ(-PI/2),{x:-.25,warna:'#9fd8ef'}).pasang('mainan',cincin(.115,.014,{sisi:26,ruas:8}).rotateZ(PI/2),{x:-.25,...K.nyala('#3f83cf',.3)}).pasang('mainan',cincin(.115,.014,{sisi:26,ruas:8}).rotateZ(PI/2),{x:.25,...K.nyala('#3f83cf',.3)}),{y,z:.05}))
        K.tulis('licin',[-.42,.62,.3],{tinggi:.13});K.tulis('kasar',[-.42,-.1,.3],{tinggi:.13})
        K.tiap((dt,t)=>{const q=t%3.4,f=(v,g)=>{const a=min(q,v/g);return v*a-g*a*a/2};s[0].position.x=-.78+f(1.25,.5);s[1].position.x=-.78+f(1.25,1.9)+.008*sin(t*60)*(q<.65?1:0)})}},
      muatan:{g:null,seret:true,ikut:true,titik:()=>muatan.position.clone().add(new Vector3(0,.1,0)),r:.32,angkat:12,pin:()=>muatan.position.clone().add(new Vector3(.3,.08,.1)),lensa(K){
        // Roket dibelah: hampir semuanya bahan bakar, muatannya hanya bagian kecil di ujung.
        K.latar('#1d2c5c','#0f1838');K.rakit(r=>{r.pasang('mainan',tali([[-.28,-.72,0],[-.29,-.3,0],[-.29,.25,0],[-.24,.54,0],[-.11,.78,0],[0,.86,0],[.11,.78,0],[.24,.54,0],[.29,.25,0],[.29,-.3,0],[.28,-.72,0]],{r:.032,sisi:12,ruas:90}),K.nyala('#e6edf2',.4)).pasang('mainan',kotak(.56,.05,.1,{r:.01}),{y:.3,...K.nyala('#e6edf2',.4)});for(const s of [-1,1])r.pasang('mainan',pahat([[0,0],[.24,-.16],[0,.3]],.05,{r:.01}),{x:s*.31,y:-.66,ry:s>0?0:PI,...K.nyala('#e5382c',.35)});r.pasang('mainan',kotak(.28,.19,.14,{r:.03}),{y:.36,z:.04,...K.nyala('#c98a4c',.35)})})
        const bb=K.rakit(r=>r.pasang('mainan',kotak(.48,1,.12,{r:.02}),K.nyala('#ff9a2e',.55)),{y:-.68,z:.04})
        K.tulis('muatan',[.56,.44,.3],{tinggi:.12,warna:'#ffe9c4'});K.tulis('bahan',[.62,-.06,.3],{tinggi:.12,warna:'#ffc98a'});K.tulis('bakar',[.62,-.22,.3],{tinggi:.12,warna:'#ffc98a'})
        K.butir({n:34,r:.07,warna:'#ffb84a',terang:1.2,mula(b,i,a){b.t=a();b.a=(a()-.5)*2},gerak(b,dt){b.t+=dt*1.7;if(b.t>1)b.t-=1;b.x=b.a*(.08+.16*b.t);b.y=-.74-.36*b.t;b.s=1-.7*b.t}})
        K.tiap((dt,t)=>{bb.scale.y=.96-.72*((t*.14)%1)})}},
      bendera:{g:[merah,kuning],titik:()=>(merah.visible?merah:kuning).position.clone().add(new Vector3(.08,.3,0)),r:.36,angkat:10,pin:()=>(merah.visible?merah:kuning).position.clone().add(new Vector3(.02,.02,.14)),lensa(K){
        // Hasil beberapa percobaan muncul satu per satu, lalu garis tengahnya.
        K.latar('#2a6b5a','#184438');const h=[.62,.74,.55,.7,.66],g=h.map((v,i)=>K.rakit(r=>r.pasang('mainan',kotak(.19,1,.1,{r:.02}),K.nyala(['#ffc928','#ef7a3a','#5fc0e8','#ffc928','#ef7a3a'][i],.45)),{x:(i-2)*.28,y:-.5,z:.02}))
        K.rakit(r=>r.pasang('mainan',kotak(1.52,.03,.06,{r:.006}),{y:-.53,...K.nyala('#fff6e4',.4)}));const rata=K.rakit(r=>r.pasang('mainan',kotak(1.6,.025,.05,{r:0}),K.nyala('#ffffff',.9)),{y:-.5+.654*1.25,z:.16});h.forEach((_,i)=>K.tulis(String(i+1),[(i-2)*.28,-.68,.2],{tinggi:.13,warna:'#fff6e4'}))
        K.tiap((dt,t)=>{const q=t%7;g.forEach((o,i)=>{o.scale.y=max(.001,1.25*h[i]*lunak(0,1,(q-.3-i*.7)/.45))});rata.visible=q>4.2;rata.scale.x=max(.01,lunak(0,1,(q-4.2)/.5))})}},
      pompa:{g:[pompaG,gagang],titik:new Vector3(px,.38,pz),r:.42,angkat:10,pin:()=>new Vector3(px+(T?.3:.32),.14,pz+.05),lensa(K){
        // Katup hanya membuka ke satu arah: turun mendorong udara keluar, naik mengisap udara baru.
        K.latar('#e9f5fb','#a9d4e8');K.rakit(r=>{for(const s of [-1,1])r.pasang('mainan',kotak(.07,1.5,.2,{r:.01}),{x:s*.42,y:-.5,...K.nyala('#2f8fc4',.25)});r.pasang('mainan',kotak(.3,.07,.2,{r:.01}),{x:-.27,y:-.55,...K.nyala('#2f8fc4',.25)}).pasang('mainan',kotak(.3,.07,.2,{r:.01}),{x:.27,y:-.55,...K.nyala('#2f8fc4',.25)})})
        const torak=K.rakit(r=>r.pasang('mainan',kotak(.74,.12,.2,{r:.03}),K.nyala('#33505f',.2)).pasang('mainan',kotak(.09,1.2,.1,{r:.02}),{y:.1,...K.nyala('#c9d3da',.2)}),{y:.4}),daun=K.rakit(r=>r.pasang('mainan',kotak(.26,.045,.16,{r:.01}).translate(.13,0,0),K.nyala('#ef7a3a',.5)),{x:-.13,y:-.6,z:.04});let turun=false,y=.4
        K.tiap((dt,t)=>{const q=(t*.55)%1;turun=q<.45;y=turun?.46-.72*lunak(0,.45,q):-.26+.72*lunak(.45,1,q);torak.position.y=y;daun.rotation.z=dekati(daun.rotation.z,turun&&q>.04?-1.05:0,12,dt)})
        K.butir({n:42,r:.04,warna:'#3fa0d8',terang:.35,mula(b,i,a){b.x=(a()-.5)*.66;b.y=-.42+a()*.8;b.z=.06;b.f=a()*9},gerak(b,dt,t,i){if(b.luar){b.y-=dt*.75;b.x+=dt*.35*b.sisi;if(b.y<-1.05){b.luar=false;b.x=(K.acak()-.5)*.66;b.y=min(y-.06,-.4+K.acak()*.7)}return}
          b.x=jepit(b.x+sin(t*5+b.f)*dt*.5,-.34,.34);b.y+=cos(t*4+b.f*2)*dt*.3;const atas=y-.06;if(b.y>atas){if(turun){b.y=atas;if(K.acak()<dt*5||atas<-.3){b.luar=true;b.x=(K.acak()-.5)*.2;b.y=-.6;b.sisi=K.acak()-.2}}else b.y=atas}b.y=max(-.44,b.y)}})}}},
    misi:[
      {cek:()=>z.hasil&&z.hasil.n>=3,siap(){baru();if(z.muat)pasang(false)},langkah:langkah(3,false),titik:()=>pos},
      {cek:()=>z.hasil&&z.hasil.j>KUNING+.02,siap(){baru();if(z.muat)pasang(false)},langkah:langkah(5,false),titik:()=>pos},
      {cek:()=>z.hasil&&z.hasil.muat&&z.hasil.n>=5,siap(){baru();if(z.muat)pasang(false);else pulang();if(!z.rekor){z.dari=5;z.j=.751;z.muat=false;mendarat();baru();pulang()}},langkah:langkah(5,true),titik:()=>pos}],
    tiap(dt,t){
      dt=min(dt,.05)
      if(z.terbang){
        z.dari=z.n;let h=dt*.85;while(h>0&&z.terbang){const s=min(h,.005);h-=s;if(!dorong(z,s,z.muat)){z.isi=0;mendarat()}}
        if(z.terbang)z.isi=max(0,z.sisa)
        if(z.j>KUNING&&!z.lalu){z.lalu=true;z.kibas=1;P.main('pita',{kuat:.3})}
      }else if(diRumah())z.isi=dekati(z.isi,z.n,9,dt)
      // Balon dan semburannya.
      z.goyang=dekati(z.goyang,0,5,dt);const sembur=z.terbang&&z.sisa>0,g=sembur&&!M.diam?1:0,[p,l]=ukuran()
      diTali(z.j,pos);roket.position.copy(pos);karet.scale.set(p,l,l);karet.position.set(-.3*p,-tebal()-.03,0);karet.rotation.set(0,g*.05*sin(t*41),g*.06*sin(t*47)+(z.isi<.15?-.12:0))
      karet.scale.y*=1+.05*z.goyang*sin(t*30);roket.updateMatrixWorld(true);karet.localToWorld(mulut.set(-.01,0,0))
      if(!mulutAwal.lengthSq()||z.isi<PENUH&&diRumah()&&mulutAwal.distanceTo(mulut)>.004){mulutAwal.copy(mulut);panjangSelang=''}
      selang();semburan.deras(sembur?46:0);P.dengung('angin',sembur,{kuat:.25,laju:1.6})
      for(let i=0;i<10;i++){const k=(t*2.4+i*.37)%1,a=i*2.4,d=.03+.1*k;garis.atur(i,{x:mulut.x-u.x*(.1+.55*k)+samping.x*d*cos(a),y:mulut.y-u.y*(.1+.55*k)+d*sin(a),z:mulut.z-u.z*(.1+.55*k)+samping.z*d*cos(a),ry,s:sembur?1-k:0})}garis.tuntas()
      z.kin=dekati(z.kin,sembur&&z.j<.5?17*(1-z.j):0,sembur?6:.7,dt);kincir.rotation.z+=z.kin*dt
      // Muatan berayun di bawah balon.
      z.va+=(-z.ayun*40-z.va*1.6-(z.terbang?(z.v-(z.vLalu||0))/max(dt,1e-3)*.5:0))*dt;z.vLalu=z.v;z.ayun=jepit(z.ayun+z.va*dt,-.7,.7)
      const bawah=2*tebal()+.1;titikMuat.copy(pos);titikMuat.y-=bawah+.24;if(z.muat&&!z.bawa){const s=sin(z.ayun)*.2;muatan.position.set(titikMuat.x+u.x*s,titikMuat.y+.2*(1-cos(z.ayun)),titikMuat.z+u.z*s);muatan.rotation.set(0,ry,z.ayun*.8)}
      benang.visible=z.muat&&!z.bawa;if(benang.visible){benang.position.copy(pos);benang.position.y-=.02;bantu.copy(muatan.position);bantu.y+=.23;bantu.sub(benang.position);benang.scale.y=bantu.length();benang.quaternion.setFromUnitVectors(ATAS,bantu.normalize().negate())}
      // Pompa dan bendera.
      z.tekan=max(0,z.tekan-dt*2.6);if(!z.gp)gagang.position.y=campur(GA,GB,z.tekan>0?sin(min(1,(1-z.tekan)*1.15)*PI):0)
      z.kibas=dekati(z.kibas||0,0,1.2,dt);kuning.rotation.y=.35+z.kibas*.5*sin(t*19);merah.rotation.y=.2+.06*sin(t*2)
      if(z.terbang&&(t%.5)<dt)toleh(P,pos)
    }}
  queueMicrotask(()=>P.mati||kendali())
  return S
}
const ATAS=new Vector3(0,1,0)
