// Siang dan Malam: Bumi diputar dengan jari atau tombol. Sumbunya tegak lurus cahaya Matahari, jadi rumah robot mendapat siang dan malam yang sama panjang.
import {Group,Quaternion,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,cincin,kotak,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {banyak,cahaya,campur,dekati,jepit,lunak} from './alat.mjs'
import {antariksa,diPermukaan,tataLangit} from './planet.mjs'

const {cos,sin,abs,max,min,hypot,PI,sqrt,acos,asin,atan2}=Math
const R=1,Y=1.3
export const panggung=({tegak,rendah})=>{
  const m=tegak?.62:.41,d=new Vector3(-cos(m),sin(m),.42).normalize()
  return {...antariksa({putar:atan2(d.x,-d.z)*180/PI,angkat:asin(d.y)*180/PI}),angkat:tegak?10:9,pusat:[0,Y,1],
    titik:tegak?[[-1.6,Y-1.3,0],[1.42,Y-1.3,0],[-1.6,Y+1.9,0],[1.42,Y+1.9,0]]:[[-3.5,Y-1.28,0],[2.9,Y-1.28,0],[-3.5,Y+1.4,0],[2.9,Y+1.4,0]]}
}

export function bangun(P){
  const {D,M}=P,T=P.tegak?.62:.41,pusat=new Vector3(0,Y,0),surya=new Vector3()
  const arah=new Vector3(-cos(T),sin(T),.42).normalize()
  surya.copy(pusat).addScaledVector(arah,P.tegak?2.3:3.45)
  const L=tataLangit(P,surya,{rs:.3}),mentari=L.matahari(P.tegak?.5:.66,{pendar:2.9});mentari.mesh.position.copy(surya)
  // Sumbu rebah ke kanan; semua yang berputar ada di dalam kelompok putar.
  const sumbu=new Group();sumbu.position.copy(pusat);sumbu.rotation.z=-T;D.isi.add(sumbu)
  const putar=new Group();sumbu.add(putar)
  const bumi=L.planet('bumi',R,{induk:putar,udara:'#5db4ff',malam:.05});bumi.mesh.castShadow=true
  P.rakit(r=>{for(const s of [-1,1])r.pasang('kuningan',tabung(.022,.022,.3,{sisi:12}),{y:s>0?1:-1.3}).pasang('kuningan',bola(.05,{sisi:16}),{y:s>0?1.27:-1.34})},{},sumbu)
  // Dua puluh empat butir jam di khatulistiwa. Butirnya menyala satu per satu selama satu putaran.
  const jam=banyak(P,{n:24,bentuk:bola(.032,{sisi:12}).translate(0,-.032,0),bahan:'mainan',warna:'#ffffff',kasar:.5,pancar:'#ffffff',terang:.35,induk:sumbu})
  P.rakit(r=>r.pasang('mainan',cincin(1.3,.006,{sisi:90,ruas:6}),{y:-.006,warna:'#8fa6d8',bahan:{pancar:'#8fa6d8',terang:.5}}),{},sumbu)

  // Rumah robot di khatulistiwa, jauh lebih besar daripada sebenarnya.
  const arahRumah=diPermukaan(0,113),rumah=new Group();rumah.position.copy(arahRumah).multiplyScalar(R*.985);rumah.quaternion.setFromUnitVectors(new Vector3(0,1,0),arahRumah);putar.add(rumah)
  const hadap=new Group();hadap.rotation.y=.7;rumah.add(hadap)
  P.rakit(r=>{
    r.pasang('mainan',tabung(.3,.26,.05,{sisi:28,r:.015}),{warna:'#7fc15c'}).pasang('mainan',kotak(.27,.2,.22,{r:.02}),{y:.045,warna:'#fff3dc'}).pasang('mainan',kotak(.07,.12,.02,{r:.01}),{x:-.06,y:.045,z:.112,warna:'#2f7f8f'})
    r.pasang('mainan',pahat([[-.18,0],[.18,0],[.02,.15],[-.02,.15]],.29,{r:.012}),{y:.24,z:0,warna:'#e2653f'}).pasang('mainan',kotak(.045,.11,.045,{r:.008}),{x:.09,y:.3,z:-.05,warna:'#c98a55'})
    for(const [x,z,s] of [[-.2,-.08,1],[.2,.02,.8],[.17,-.14,1.1]])r.pasang('kayuTua',tabung(.014*s,.018*s,.07*s,{sisi:8}),{x,y:.04,z}).pasang('mainan',bola(.065*s,{sisi:12,pipih:1.15}),{x,y:.09,z,warna:'#4f9d4a'})
    // Robot kecil di halaman.
    r.di({x:-.14,y:.045,z:.17},q=>q.pasang('mainan',kotak(.06,.07,.045,{r:.014}),{y:.02,warna:'#ffc84a'}).pasang('mainan',kotak(.075,.055,.055,{r:.018}),{y:.095,warna:'#ffd978'}).pasang('mainan',tabung(.004,.004,.03,{sisi:6}),{y:.15,warna:'#33505f'}).pasang('mainan',bola(.011,{sisi:8}),{y:.172,warna:'#e2553d'}).pasang('lampu',bola(.009,{sisi:8}),{x:-.016,y:.115,z:.027,warna:'#1f4f5f',bahan:{terang:.1}}).pasang('lampu',bola(.009,{sisi:8}),{x:.016,y:.115,z:.027,warna:'#1f4f5f',bahan:{terang:.1}}))
  },{},hadap)
  const jendela=[1,0].map(ya=>P.rakit(r=>r.pasang(ya?'lampu':'mainan',kotak(.07,.065,.012,{r:.008}),{x:.065,y:.12,z:.112,warna:ya?'#ffdf8a':'#8fd0e6',bahan:ya?{pancar:'#ffc24a',terang:2.2}:{kasar:.3}}).pasang(ya?'lampu':'mainan',kotak(.012,.065,.07,{r:.008}),{x:.136,y:.12,z:.02,warna:ya?'#ffdf8a':'#8fd0e6',bahan:ya?{pancar:'#ffc24a',terang:2.2}:{kasar:.3}}),{},hadap))
  const lampu=cahaya(P,[.07,.14,.2],.42,{warna:'#ffc45a',kuat:0,induk:hadap})
  const bulan=L.planet('bulan',.2),tb=P.tegak?[1.02,Y+1.5,-.5]:[2.35,Y+.78,-.6];bulan.mesh.position.set(...tb);bulan.mesh.rotation.y=1.2

  // --- Putaran ---
  const z={a:PI*.5,v:0,tahan:false,jumlah:0,pegang:false,terang:0},v=new Vector3(),n=new Vector3()
  const normal=()=>arahRumah.clone().applyQuaternion(putar.getWorldQuaternion(new Quaternion()))
  /** Seberapa menghadap Matahari: 1 tengah hari, -1 tengah malam. */
  const hitung=()=>{n.copy(arahRumah).applyAxisAngle(v.set(0,1,0),z.a).applyAxisAngle(v.set(0,0,1),-T);return n.dot(arah)}
  // Sudut yang menempatkan rumah di sudut tertentu dari Matahari, dihitung di bidang khatulistiwa.
  const sudutSiang=(()=>{const l=arah.clone().applyAxisAngle(new Vector3(0,0,1),T);return atan2(-l.z,l.x)-113*PI/180})()
  const beda=(a,b)=>{const d=(a-b)%TAU;return d>PI?d-TAU:d<-PI?d+TAU:d}
  const jejari=()=>{const [x0,y0]=D.diLayar(pusat),[x1,y1]=D.diLayar(v.copy(pusat).add(new Vector3(sin(T),cos(T),0)));return hypot(x1-x0,y1-y0)}
  let layarLalu=null,lalu=-1,kini0=0
  P.seret(bumi.mesh,{benda:'bumi',bidang:'layar',jangkau:90,mulai(){z.pegang=true;z.v=0;layarLalu=null},
    gerak(p,e){const [x,y]=[e.clientX,e.clientY];if(layarLalu){const s=((x-layarLalu[0])*cos(T)+(y-layarLalu[1])*sin(T))/jejari();z.a+=s;z.jumlah+=s;z.v=campur(z.v,s*50,.4)}layarLalu=[x,y]},
    lepas(){z.pegang=false}})
  // Petunjuk: geser sepanjang khatulistiwa menuju sudut yang diminta.
  const geserKe=tuju=>{const d=jepit(beda(tuju,z.a),-1.2,1.2),s=new Vector3(cos(T),-sin(T),0),p=x=>pusat.clone().addScaledVector(s,sin(x)*R*.75).add(new Vector3(0,0,.55));return {seret:[p(-d/2),p(d/2)]}}
  const titikRumah=()=>rumah.getWorldPosition(new Vector3()).add(normal().multiplyScalar(.16))

  return {
    bunyi:['luncur','jam'],
    kendali:[{kode:'putar',jenis:'tahan',nama:'Putar Bumi',ikon:'putar',warna:'#2f8fc4',ubah:ya=>{z.tahan=ya}}],
    benda:{
      matahari:{g:mentari.mesh,titik:surya,r:.8,lensa(K){
        K.latar('#1b1436','#3c1f3d');K.rakit(r=>r.pasang('kaca',bola(.9,{sisi:40}),{y:-.9,bahan:{kaca:[.06,.55]}}))
        K.pendar(0,0,-.35,1.15,{warna:'#ff8a2c',kuat:.9})
        // Bola-bola Bumi berjatuhan mengisi Matahari yang dilubangi.
        K.butir({n:230,r:.062,warna:'#3f9fe0',terang:.4,mula(b,i,a){const t=a()*TAU,u=a()*2-1,j=.8*a()**(1/3),s=sqrt(1-u*u);b.xx=j*s*cos(t);b.yy=j*u;b.zz=j*s*sin(t);b.t0=(b.yy+1)*1.7+a()*.5;b.s=0;b.j=0;if(i%4===0)b.warna='#7ccf7a'},
          gerak(b,dt){b.j+=dt;const k=jepit((b.j-b.t0)*1.6);b.s=k>0?1:0;b.x=b.xx;b.z=b.zz;b.y=campur(1,b.yy,k*k)}})
        K.tulis('1.000.000 Bumi',[0,-.02,.62],{tinggi:.15,warna:'#fff6df'})}},
      bumi:{g:null,seret:true,titik:pusat,r:1.12,pin:()=>pusat.clone().add(new Vector3(-.62,-.62,.5)),lensa(K){
        K.latar('#101a3e','#1d2c5c');const b=L.planet('bumi',.62,{induk:K.wadah,lensa:true,udara:'#5db4ff',sinar:[-9,1,3]});b.mesh.position.y=.06;K.usai(b.hapus)
        K.rakit(r=>r.pasang('kuningan',tabung(.014,.014,1.62,{sisi:10}),{y:-.75}))
        // Panah ke timur mengikuti arah putaran.
        const p=K.rakit(r=>{const t=[];for(let i=0;i<=16;i++){const a=PI*(1.12-.9*i/16);t.push([.74*cos(a),0,.74*sin(a)])}r.pasang('mainan',tali(t,{r:.026,sisi:10,ruas:40}),K.nyala('#ffc84a',.7));const [x,,z0]=t.at(-1);r.pasang('mainan',tabung(.001,.085,.17,{sisi:16}),{x,z:z0,rx:PI/2,rz:-PI*.72,...K.nyala('#ffc84a',.7)})})
        p.position.y=-.1;p.rotation.x=.22;K.tulis('timur',[.52,-.56,.5],{tinggi:.15,warna:'#ffe29a'});K.pendar(-.95,.1,-.2,.5,{warna:'#ffcf7a',kuat:1})
        K.tiap(dt=>{b.mesh.rotation.y+=dt*.9})}},
      rumah:{g:rumah,titik:titikRumah,r:.42,ikut:true,pin:()=>titikRumah().add(normal().multiplyScalar(.28)),angkat:8,jangkau:50,lensa(K){
        // Dari halaman rumah: Matahari melintas, langit ikut berubah. Di bawah, Bumi kecil memperlihatkan sebabnya.
        const M2=K.butir({n:1,r:.15,warna:'#ffd25a',terang:1.4}),sinarnya=K.pendar(0,0,-.25,.55,{warna:'#ffb84a',kuat:1})
        K.butir({n:26,r:.014,warna:'#ffffff',terang:1.2,mula(b,i,a){b.x=(a()-.5)*1.8;b.y=-.1+a()*1.05;b.z=-.35;b.b=.6+a()*.6},gerak(b,dt,t){b.s=b.b*lunak(-.05,-.35,cos(u))}})
        K.rakit(r=>r.pasang('mainan',bola(1.5,{sisi:40,pipih:.5}),{y:-1.72,z:-.1,...K.nyala('#5fa34c',.12)}).pasang('mainan',kotak(.3,.22,.2,{r:.02}),{x:-.02,y:-.3,z:.1,...K.nyala('#fff3dc',.15)}).pasang('mainan',pahat([[-.2,0],[.2,0],[.02,.16],[-.02,.16]],.24,{r:.01}),{x:-.02,y:-.08,z:.1,...K.nyala('#e2653f',.15)}).pasang('lampu',kotak(.08,.08,.02,{r:.01}),{x:.05,y:-.22,z:.21,...K.nyala('#ffdf8a',.8)}))
        const b=L.planet('bumi',.27,{induk:K.wadah,lensa:true,sinar:[0,9,1.5]});b.mesh.position.set(.0,-.66,.45);b.mesh.rotation.order='ZXY';K.usai(b.hapus)
        const tanda=new Group();b.mesh.parent.add(tanda);tanda.position.copy(b.mesh.position);K.rakit(r=>r.pasang('mainan',kotak(.07,.07,.07,{r:.01}),{y:.25,...K.nyala('#e2653f',.5)}),{},tanda)
        const siang=new Vector3(.36,.66,.9),senja=new Vector3(.98,.55,.25),malam=new Vector3(.03,.05,.15),c=new Vector3();let u=-1.2
        K.tiap((dt)=>{u+=dt*.62;if(u>PI)u-=TAU;const h=cos(u),m=M2.isi[0];m.x=.86*sin(u);m.y=.95*h-.22;m.z=-.3;m.s=h>-.3?1:0;sinarnya.position.set(m.x,m.y,-.34);sinarnya.visible=h>-.3
          c.copy(malam).lerp(senja,lunak(-.3,.08,h)).lerp(siang,lunak(.05,.5,h));const k=x=>'rgb('+[x.x,x.y,x.z].map(q=>Math.round(255*jepit(q))).join()+')'
          K.latar(k(c),k(c.multiplyScalar(1.15)));b.mesh.rotation.y=u+PI/2;tanda.rotation.z=-u})}},
      senja:{titik:()=>pusat.clone().add(new Vector3(.3,.1,R*.9)),r:.62,pin:()=>pusat.clone().add(new Vector3(P.tegak?.62:.12,P.tegak?.42:.62,.72)),lensa(K){
        // Bumi dilihat dari atas kutub: satu sisi garis sedang bangun, sisi lainnya sedang petang.
        K.latar('#131c42','#1a2550');const b=L.planet('bumi',.56,{induk:K.wadah,lensa:true,sinar:[-9,0,1]}),s=new Group();K.wadah.add(s);s.rotation.x=PI/2;s.add(b.mesh);K.usai(b.hapus);K.pendar(-.98,0,-.2,.6,{warna:'#ffcf7a',kuat:1.1})
        K.tulis('petang',[0,-.74,.3],{tinggi:.15,warna:'#ffb27a'});K.tulis('pagi',[0,.74,.3],{tinggi:.15,warna:'#ffe29a'})
        K.butir({n:3,r:.05,warna:'#e2653f',terang:.7,mula(b2,i){b2.a=i*TAU/3},gerak(b2,dt){b2.a+=dt*.5;b2.x=.6*cos(b2.a);b2.y=.6*sin(b2.a);b2.z=.12}})
        K.tiap(dt=>{b.mesh.rotation.y+=dt*.5})}},
      bulan:{g:bulan.mesh,r:.27,jangkau:40,lensa(K){
        // Batu angkasa jatuh, debunya terlempar, dan tertinggallah kawah.
        K.latar('#0c1230','#1a2146');const b=L.planet('bulan',1.5,{induk:K.wadah,lensa:true,sinar:[-9,5,3]});b.mesh.position.set(0,-1.62,-.3);b.mesh.rotation.set(.6,2.2,0);K.usai(b.hapus)
        const Y0=-.14,w=K.butir({n:1,r:.085,warna:'#b98a5f',terang:.5}),api=K.pendar(0,0,.1,.3,{warna:'#ffb04a',kuat:1}),bibir=K.rakit(r=>r.pasang('mainan',cincin(.2,.035,{sisi:30,ruas:8}),K.nyala('#d6d2c8',.1)).pasang('mainan',tabung(.19,.16,.02,{sisi:26}),K.nyala('#77757a',.02)),{x:.06,y:Y0-.04,z:.2,rx:.5});let t=0
        const debu=K.butir({n:46,r:.028,warna:'#cfcac0',terang:.25,mula(b2,i,a){const u=a()*TAU,v=.35+a()*.7;b2.vx=cos(u)*v;b2.vz=sin(u)*v*.5;b2.vy=.7+a()*1.1;b2.s=0},gerak(b2){const s=t-1;if(s<0||s>1.9){b2.s=0;return}b2.s=lunak(1.9,1,s);b2.x=.06+b2.vx*s;b2.z=.2+b2.vz*s;b2.y=Y0+b2.vy*s-.75*s*s}})
        K.tiap(dt=>{t=(t+dt)%4.6;const k=jepit(t),j=w.isi[0];j.x=campur(-.9,.06,k);j.y=campur(1,Y0,k);j.z=.2;j.s=t<1?1:0;j.rz=t*6;api.visible=t<1.25;api.position.set(j.x,j.y,.12);api.scale.setScalar(t<1?.24:.24+2*(t-1));bibir.scale.setScalar(max(.001,lunak(1,1.25,t)*lunak(4.6,4.2,t)))})}}},
    misi:[
      {cek:()=>z.terang>.5,siap(){if(hitung()>.1)z.a=sudutSiang+PI*.72;z.v=0},langkah:()=>geserKe(sudutSiang-.15),titik:titikRumah},
      {cek:()=>z.terang<-.5,siap(){if(hitung()<-.1)z.a=sudutSiang;z.v=0},langkah:()=>geserKe(sudutSiang+PI-.2),titik:titikRumah},
      {cek:()=>z.jumlah>=TAU,siap(){z.jumlah=0;z.v=0},langkah:()=>({tahan:'putar',lama:2500}),titik:[0,Y,1]}],
    tiap(dt,t){
      if(!z.pegang){z.v=dekati(z.v,z.tahan?1.15:0,z.tahan?3:2.2,dt);const s=z.v*dt*(P.fokus&&!z.tahan?.4:1);z.a+=s;z.jumlah+=s}
      if(z.jumlah<0)z.jumlah=0
      putar.rotation.y=z.a;z.terang=hitung()
      const m=lunak(.12,-.12,z.terang);jendela[0].visible=m>.5;jendela[1].visible=m<=.5;lampu.atur({kuat:.85*m})
      const nyala=P.misi===2?min(24,Math.floor(z.jumlah/TAU*24+.01)):-1,kini=Math.round(-(z.a+113*PI/180)/TAU*24)
      for(let i=0;i<24;i++){const dekat=((kini-i)%24+24)%24===0,urut=((-i+kini0)%24+24)%24;jam.warnai(i,dekat?'#ffd25a':nyala>urut?'#ffb437':'#8fa6d8');jam.atur(i,{x:1.3*cos(i*TAU/24),z:1.3*sin(i*TAU/24),s:dekat?1.6:nyala>urut?1.3:.8})}
      jam.tuntas();if(P.misi===2&&nyala>lalu)P.main('jam',{kuat:.25,laju:1.2+nyala*.03});lalu=nyala;if(P.misi!==2||z.jumlah<.05)kini0=kini
      bulan.mesh.rotation.y+=dt*.05
      if(abs(z.terang)<.06&&!z.lintas){z.lintas=true;P.main('pita',{kuat:.15})}else if(abs(z.terang)>.2)z.lintas=false
      P.dengung('luncur',abs(z.v)>.7,{kuat:.12,laju:.6})
    }}
}
