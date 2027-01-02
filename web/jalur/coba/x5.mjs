// Tata Surya: urutan, warna, kemiringan dan lamanya setahun mengikuti yang sebenarnya; ukuran dan jaraknya dirapatkan supaya muat.
import {Group,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,batu,bola,cincin,kotak,pahat,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {banyak,cahaya,campur,jepit,lunak} from './alat.mjs'
import {antariksa,tataLangit} from './planet.mjs'

const {cos,sin,abs,max,min,hypot,PI,sqrt,atan2}=Math
// jarak dan jari-jari di layar, setahunnya dalam tahun Bumi, laju sebenarnya dalam km/detik, kemiringan sumbu, warna udara, sudut awal.
const data={merkurius:[.76,.07,.241,47.4,0,null,.5],venus:[1.05,.105,.615,35,177,'#ffdf9a',2.5],bumi:[1.38,.115,1,29.8,23.4,'#5db4ff',5.1],mars:[1.72,.085,1.881,24.1,25.2,'#ff9a6a',3.5],
  jupiter:[2.3,.3,11.86,13.1,3.1,'#ffdcae',.9],saturnus:[2.95,.235,29.46,9.7,26.7,'#ffe6ae',4.35],uranus:[3.45,.16,84,6.8,97.8,'#a6f0f2',2.45],neptunus:[3.92,.155,165,5.4,28.3,'#6c9bff',5.75]}
export const panggung=({tegak,rendah})=>({...antariksa({putar:-135,angkat:45}),angkat:tegak?52:rendah?27:31,pusat:[0,.3,0],
  titik:tegak?[[-3.6,0,2],[3.6,0,2],[-3.6,0,-2.4],[3.6,0,-2.4],[0,0,4.1],[0,0,-4.1]]:[[-3.9,0,1.5],[3.9,0,1.5],[-3.6,0,-1.8],[3.6,0,-1.8],[0,0,3.6],[0,.2,-4]]})

export function bangun(P){
  const {D,M}=P,pusat=new Vector3(0,0,0),L=tataLangit(P,pusat,{rs:.2}),besar=r=>P.tegak?r<.13?1.7:1.38:r<.13?1.3:1.1
  const mentari=L.matahari(P.tegak?.46:.42,{pendar:3.1}),planet={}
  for(const [k,[jarak,r,tahun,laju,miring,udara,a]] of Object.entries(data)){
    const g=new Group(),poros=new Group();g.add(poros);poros.rotation.z=-miring*PI/180;D.isi.add(g)
    const p=L.planet(k,r*besar(r),{induk:poros,udara,malam:.2,cincin:k==='saturnus'});if(k==='saturnus')L.gelang(p)
    planet[k]={k,g,p,jarak,tahun,laju,a,r:r*besar(r),edar:L.edar(jarak,{lebar:.009,warna:{merkurius:'#c9b8a4',venus:'#ffd79a',bumi:'#7cc4ff',mars:'#ff9a70',jupiter:'#ffc890',saturnus:'#ffe09a',uranus:'#9ff0f0',neptunus:'#7c9cff'}[k]}),lepas:null,pulang:1,putar:(miring>90&&miring>170?-1:1)*(k==='venus'?.25:k==='jupiter'||k==='saturnus'?1.5:.9)}
  }
  const bulan=L.planet('bulan',.032*besar(0),{induk:planet.bumi.g})
  // Sabuk asteroid di antara Mars dan Jupiter.
  const sabuk=new Group();D.isi.add(sabuk);{
    const s=banyak(P,{n:150,bentuk:batu(.02,{biji:4}),bahan:'batu',warna:['#a8937e','#8c7c70','#c2ab90'],induk:sabuk});let x=7;const acak=()=>(x=(x*16807)%2147483647)/2147483647
    for(let i=0;i<150;i++){const a=acak()*TAU,j=1.94+.13*(acak()+acak()-1);s.atur(i,{x:j*cos(a),z:j*sin(a),y:(acak()-.5)*.07,rx:acak()*6,ry:acak()*6,s:.5+acak()*.9})}s.tuntas()
  }
  const z={waktu:10,gravitasi:true,putaran:0,mati:0,tarikan:1,dikunjungi:new Set()},v=new Vector3(),w=new Vector3()
  const letak=(q,t)=>t.set(q.jarak*cos(q.a),0,-q.jarak*sin(q.a))
  for(const q of Object.values(planet)){
    letak(q,q.g.position)
    // Planet bisa dijalankan dengan jari di sepanjang garis edarnya.
    P.seret(q.g,{benda:q.k,jika:()=>z.gravitasi,jangkau:30,polos:true,mulai(){q.pegang=true},gerak(p){q.a=atan2(-p.z,p.x)},lepas(){q.pegang=false}})
  }
  // Garis tarikan dari Matahari ke tiap planet, hilang saat gravitasinya dimatikan.
  const tarik=banyak(P,{n:64,bentuk:bola(.014,{sisi:7}),bahan:'lampu',warna:'#ffd98a',pancar:'#ffcf7a',terang:1.2})

  const k2=k=>planet[k],benda=(k,lensa,o={})=>[k,{g:null,seret:true,ikut:true,halus:true,titik:()=>k2(k).g.position,r:k2(k).r*(k==='saturnus'?2.3:1.55),angkat:k==='saturnus'?24:14,putar:()=>{const a=k2(k).a;return ((atan2(-cos(a),sin(a))*180/PI+52+540)%360)-180},lihat(){z.dikunjungi.add(k)},lensa,...o}]
  const bola3=(K,k,r,o={})=>{const g=new Group(),b=L.planet(k,r,{induk:g,lensa:true,...o});K.wadah.add(g);K.usai(b.hapus);return {g,m:b.mesh,u:b.u}}
  const garis=(K,R,miring=.34)=>K.rakit(r=>r.pasang('mainan',cincin(R,.008,{sisi:70,ruas:6}),K.nyala('#9fb8ff',.7)),{rx:miring})
  /** Dua benda mengelilingi Matahari kecil sambil menghitung tahun Bumi. */
  const hitungTahun=(K,k,lama,label)=>{
    K.latar('#0d1430','#182250');K.pendar(0,.1,-.1,.34,{warna:'#ffb84a',kuat:1.2});K.butir({n:1,r:.085,warna:'#ffd25a',terang:1.6,mula(b){b.y=.1;b.z=.05}})
    garis(K,.74).position.y=.1;garis(K,.24).position.y=.1
    const q=bola3(K,k,.15,{sinar:[0,1,2]}),b=bola3(K,'bumi',.045,{sinar:[0,1,2]}),teks=K.tulis('0',[0,-.72,.4],{tinggi:.19,warna:'#ffe29a'});let t=0
    K.tiap(dt=>{t=(t+dt*lama/9)%(lama*1.12);const n=min(lama,t),a=n/lama*TAU-PI/2,c=n*TAU/max(1,lama/34);q.g.position.set(.74*cos(a),.1-.74*sin(a)*.34,.74*-sin(a)*-.9*.5);b.g.position.set(.24*cos(c),.1-.24*sin(c)*.34,.12*sin(c));q.m.rotation.y+=dt;teks.ganti(label(Math.floor(n)))})
    return q
  }
  return {
    bunyi:['angin','desis','jam'],
    kendali:[{kode:'waktu',jenis:'geser',nama:'Laju waktu',kiri:'waktu',kanan:'lari',min:0,maks:100,nilai:10,warna:'#3f9be0',ubah:n=>{z.waktu=n}},
      {kode:'gravitasi',jenis:'sakelar',nama:'Gravitasi',ikon:'planet',nilai:true,warna:'#d99a2b',ubah:aturGravitasi}],
    benda:{
      matahari:{g:mentari.mesh,titik:pusat,r:.62,angkat:14,halus:true,lensa(K){
        // Cahaya lahir di pusat, tersenggol ke sana kemari, lalu akhirnya lepas dari permukaan.
        K.latar('#ff9d3a','#c9441a');for(const [r,w] of [[.66,'#ffb64a'],[.42,'#ffd77a']])K.pendar(0,0,-.3+r*.1,r*1.5,{warna:w,kuat:.8});K.pendar(0,0,.1,.42,{warna:'#ffffff',kuat:1.3})
        K.butir({n:70,r:.035,warna:'#fff6cf',terang:1.5,mula(b,i,a){b.t=a()*5;b.a=a()*TAU},gerak(b,dt){b.t+=dt;if(b.t>5.4||hypot(b.x,b.y)>1.1){b.t=0;b.x=b.y=0;b.a=K.acak()*TAU}const luar=hypot(b.x,b.y)>.62;if(!luar&&K.acak()<dt*7)b.a+=(K.acak()-.5)*3.4;const s=luar?1.3:.62;if(luar)b.a=atan2(b.y,b.x);b.x+=cos(b.a)*s*dt;b.y+=sin(b.a)*s*dt;b.z=.2}})
        K.tulis('15 juta derajat',[0,-.36,.5],{tinggi:.14,warna:'#7a2408'})}},
      ...Object.fromEntries([
        benda('merkurius',K=>{K.latar('#141a38','#241c34');const b=bola3(K,'merkurius',.6,{sinar:[-9,1,1.2],malam:.1});K.pendar(-1,0,-.2,.7,{warna:'#ff8a3c',kuat:1});K.tulis('430°',[-.5,-.74,.4],{tinggi:.19,warna:'#ffb05a'});K.tulis('−180°',[.42,-.74,.4],{tinggi:.19,warna:'#8fd0ff'})
          // Panas dari sisi siang langsung lepas ke angkasa, karena tidak ada udara yang menahannya.
          K.butir({n:30,r:.028,warna:'#ffa04a',terang:1,mula(c,i,a){c.a=PI*(.62+.76*a());c.j=.6+a()*.5},gerak(c,dt){c.j+=dt*.45;if(c.j>1.15)c.j=.6;c.x=c.j*cos(c.a);c.y=c.j*sin(c.a);c.z=.1}});K.tiap(dt=>{b.m.rotation.y+=dt*.1})}),
        benda('venus',K=>{K.latar('#151c3c','#2a2547');const a=bola3(K,'venus',.4,{udara:'#ffdf9a'}),b=bola3(K,'bumi',.25,{udara:'#5db4ff'});a.g.position.set(-.34,.12,0);b.g.position.set(.5,.12,.1);K.tulis('Venus',[-.34,-.48,.4],{tinggi:.16,warna:'#ffe0a0'});K.tulis('Bumi',[.5,-.48,.4],{tinggi:.16,warna:'#a6d8ff'})
          // Butir yang mengitari khatulistiwa memperlihatkan arah putaran yang berlawanan.
          K.butir({n:16,r:.028,warna:'#ffc84a',terang:1,mula(c,i){c.v=i<8;c.a=(i%8)*.16},gerak(c,dt,t,i){c.a+=dt*(c.v?-1.1:1.1);const r=c.v?.5:.33;c.x=(c.v?-.34:.5)+r*cos(c.a);c.z=r*-sin(c.a);c.y=.1;const e=(i%8)/8;c.s=c.v?1-.8*e:.2+.8*e}})
          K.tiap(dt=>{a.m.rotation.y-=dt*.7;b.m.rotation.y+=dt*.9})}),
        benda('bumi',K=>{K.latar('#0a1130','#3f8fd6');const b=bola3(K,'bumi',1.5,{sinar:[-5,8,7],udara:'#7cc8ff'});b.g.position.set(0,-1.95,-.35);b.m.rotation.z=.4
          // Batu angkasa kecil menyala dan habis di lapisan udara.
          const n=5,api=[];for(let i=0;i<n;i++)api.push(K.pendar(0,0,.1,.001,{warna:'#ffb04a',kuat:1.3}))
          K.butir({n,r:.05,warna:'#a98b74',terang:.5,mula(c,i,a){c.t=i*.7;c.x0=-.9+a()*1.3},gerak(c,dt,t,i){c.t+=dt*.55;if(c.t>2.4){c.t=0;c.x0=-.9+K.acak()*1.3}const k=c.t;c.x=c.x0+k*.55;c.y=1.05-k*1.05;c.z=.15;c.rz=t*5;const panas=lunak(.15,-.1,c.y);c.s=lunak(-.42,-.1,c.y)*(k<2.2?1:0);api[i].position.set(c.x-.03,c.y+.05,.12);api[i].scale.setScalar(max(.001,panas*c.s*.3))}})
          K.tiap(dt=>{b.m.rotation.y+=dt*.06})}),
        benda('mars',K=>{K.latar('#e7b98a','#c97a4a')
          K.rakit(r=>r.pasang('mainan',bola(2,{sisi:44,pipih:.5}),{y:-2.24,z:-.5,...K.nyala('#b5532c',.08)}).pasang('mainan',bola(.6,{sisi:24,pipih:.4}),{x:-.65,y:-.4,z:-.75,...K.nyala('#a24827',.06)}).pasang('mainan',bola(.5,{sisi:24,pipih:.34}),{x:.6,y:-.36,z:-.85,...K.nyala('#9a4426',.06)}))
          // Bekas sungai yang sudah kering.
          for(let i=0;i<9;i++)K.rakit(r=>r.pasang('mainan',bola(.1,{sisi:12,pipih:.14}),K.nyala('#7e3520',.02)),{x:-.75+i*.19,y:-.44-.06*abs(i-4)/2+.05*sin(i*1.4),z:.34})
          const g=K.rakit(r=>{r.pasang('mainan',kotak(.34,.1,.22,{r:.03}),{y:.11,...K.nyala('#f2ead8',.15)}).pasang('mainan',kotak(.3,.02,.24,{r:.008}),{y:.21,...K.nyala('#2f4f8f',.3)}).pasang('mainan',tabung(.012,.012,.18,{sisi:8}),{x:.1,y:.21,...K.nyala('#d6cfbf',.1)}).pasang('mainan',kotak(.1,.06,.06,{r:.015}),{x:.11,y:.38,...K.nyala('#f2ead8',.2)}).pasang('lampu',bola(.016,{sisi:8}),{x:.155,y:.395,z:.02,...K.nyala('#5fd0ff',1.5)})},{s:1.05}),roda=[]
          for(const x of [-.13,0,.13])for(const s of [-.13,.13])roda.push(K.rakit(r=>{r.pasang('mainan',tabung(.055,.055,.05,{sisi:14}).translate(0,-.025,0).rotateX(PI/2),K.nyala('#3c3f46',.1));for(let i=0;i<4;i++)r.pasang('mainan',kotak(.1,.014,.055,{r:0}).translate(0,-.007,0),{rz:i*PI/4,...K.nyala('#8b8f98',.1)})},{x,y:.055,z:s},g))
          let x=-.5,arah=1;K.tiap((dt,t)=>{x+=arah*dt*.2;if(abs(x)>.5)arah=-Math.sign(x);g.position.set(x,-.3-.1*x*x+.008*sin(t*9),.1);g.rotation.y+=((arah>0?0:PI)-g.rotation.y)*min(1,dt*2);for(const r of roda)r.rotation.z-=dt*3.4})}),
        benda('jupiter',K=>{K.latar('#141a38','#2c2340');const b=bola3(K,'jupiter',1.35,{sinar:[-5,4,9]});b.g.position.set(-.22,.52,-1);b.m.rotation.y=.59;const e=bola3(K,'bumi',.13,{sinar:[-5,4,9],udara:'#5db4ff'});e.g.position.set(.58,-.5,.3);K.tulis('Bumi',[.58,-.74,.35],{tinggi:.14,warna:'#bfe2ff'})
          K.tiap((dt,t)=>{b.m.rotation.y=0.59+.16*sin(t*.35);e.m.rotation.y+=dt*.6})}),
        benda('saturnus',K=>{K.latar('#10163a','#3a3050');const b=bola3(K,'saturnus',.5,{sinar:[-6,5,8]});b.g.position.set(-.2,.66,-.9)
          // Bongkahan es dan batu beriringan di dalam cincin; yang lebih dekat ke planet lebih cepat.
          K.butir({n:90,bentuk:batu(.05,{biji:3}),r:.05,terang:.16,warna:'#eef6ff',mula(c,i,a){c.x=(a()-.5)*2.2;c.l=a();c.y=-.62+c.l*.72+(a()-.5)*.1;c.z=.35-c.l*.9;c.s0=(.25+a()**4*2.6)*(1.1-.5*c.l);c.rx=a()*6;c.ry=a()*6;c.v=a();if(i%3===0)c.warna='#c9a77c'},gerak(c,dt){c.x+=dt*(.16+.3*c.l);if(c.x>1.15)c.x=-1.15;c.s=c.s0;c.rx+=dt*(c.v-.5);c.ry+=dt*(.5-c.v)*1.4}})
          K.rakit(r=>r.pasang('mainan',kotak(.16,.13,.13,{r:.01}),K.nyala('#fff3dc',.25)).pasang('mainan',pahat([[-.11,0],[.11,0],[0,.1]],.15,{r:.006}),{y:.13,...K.nyala('#e2653f',.3)}),{x:.28,y:-.62,z:.5,ry:-.4})
          K.tiap(dt=>{b.m.rotation.y+=dt*.4})}),
        benda('uranus',K=>{const q=hitungTahun(K,'uranus',84,n=>n+' tahun');q.m.rotation.order='ZYX';q.m.rotation.z=-1.7;K.tulis('satu musim 21 tahun',[0,.74,.4],{tinggi:.115,warna:'#a6f0f2'})}),
        benda('neptunus',K=>{hitungTahun(K,'neptunus',165,n=>n+' tahun')})])},
    misi:[
      {cek:()=>z.waktu>35&&z.putaran>2,siap(){z.putaran=0;if(!z.gravitasi)nyalakan()},langkah:()=>z.waktu<60?{geser:'waktu',ke:80}:null,titik:()=>planet.merkurius.g.position},
      {cek:()=>z.mati>2.4,siap(){z.mati=0;if(!z.gravitasi)nyalakan();if(z.waktu<40){z.waktu=55;P.atur('waktu',{nilai:55})}},langkah:()=>z.gravitasi?{sakelar:'gravitasi'}:null,titik:[0,.4,0]},
      {cek:()=>z.gravitasi&&z.dikunjungi.size>2&&!P.fokus,siap(){z.dikunjungi.clear();P.atur('waktu',{nilai:12});z.waktu=12},
        langkah:()=>{if(P.fokus)return {tombol:'[data-kembali]'};if(!z.gravitasi)return {sakelar:'gravitasi'};if(Object.values(planet).some(q=>q.pulang<1))return null;const k=['jupiter','saturnus','mars','bumi'].find(k=>!z.dikunjungi.has(k));return k?{lihat:k}:null},titik:[0,.4,0]}],
    tiap(dt,t){
      const pelan=P.fokus?P.fokus==='matahari'?.25:.06:1,laju=(z.waktu/100)**1.5*.36*pelan
      z.tarikan+=((z.gravitasi?1:0)-z.tarikan)*min(1,dt*5)
      if(!z.gravitasi)z.mati+=dt*(z.waktu>5?1:0)
      for(const q of Object.values(planet)){
        q.p.mesh.rotation.y+=dt*q.putar*(P.fokus===q.k?.35:.6)
        if(z.gravitasi){
          if(!q.pegang)q.a+=laju*TAU/q.tahun*dt
          letak(q,v)
          if(q.pulang<1){q.pulang=min(1,q.pulang+dt*.85);const k=lunak(0,1,q.pulang);q.g.position.lerpVectors(q.asal,v,k);q.g.scale.setScalar(campur(q.sAsal,1,k))}else q.g.position.copy(v)
        }else{
          // Tanpa tarikan, planet meneruskan arah geraknya yang terakhir dalam garis lurus.
          q.g.position.addScaledVector(q.lepas,dt*max(.35,(z.waktu/100)**.7)*q.laju/47.4*1.9*(P.fokus?.1:1));const j=q.g.position.length();q.g.scale.setScalar(max(.001,lunak(13,7,j)))
        }
        q.edar.atur({sudut:q.a,nyala:.1+.9*z.tarikan})
      }
      if(laju){const putar=laju*TAU/.241*dt/TAU;z.putaran+=z.gravitasi?putar:0}
      const a=t*1.1;bulan.mesh.position.set(.2*besar(0)*cos(a),.03,-.2*besar(0)*sin(a));sabuk.rotation.y+=laju*TAU/4.6*dt*(z.gravitasi?1:.1);mentari.mesh.rotation.y+=dt*.08
      // Butir tarikan berjalan dari planet menuju Matahari.
      let i=0;for(const q of Object.values(planet))for(let j=0;j<8;j++,i++){const k=1-((t*.25+j/8)%1),d=q.g.position;const x=campur(.5/q.jarak,1,k);tarik.atur(i,{x:d.x*x,y:d.y*x,z:d.z*x,s:P.fokus?0:z.tarikan*(.25+.9*(1-k))*lunak(1,.9,k)})}
      tarik.tuntas()
    }}
  function aturGravitasi(ya){
    if(z.gravitasi===ya)return
    z.gravitasi=ya
    for(const q of Object.values(planet)){
      if(ya){q.pulang=0;q.asal=q.g.position.clone();q.sAsal=q.g.scale.x}
      else{q.pegang=false;q.pulang=1;q.lepas=new Vector3(-sin(q.a),0,-cos(q.a))}
    }
    P.main(ya?'gandeng':'pegas',{kuat:.5,laju:ya?.8:.7})
  }
  function nyalakan(){aturGravitasi(true);P.atur('gravitasi',{nilai:true})}
}
