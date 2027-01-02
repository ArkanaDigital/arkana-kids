// Lampu Warna: tiga lampu menyorot satu layar. Warna dan bayangan di layar dihitung dari letak lampu dan bentuk robotnya, jadi selalu cocok saat robotnya digeser.
import {AdditiveBlending,Color,CylinderGeometry,DoubleSide,Mesh,PlaneGeometry,PointLight,Quaternion,ShaderMaterial,Vector2,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,cincin,kotak,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {buatRobot} from '../robot.mjs'
import {cahaya,dekati,duduk,jepit,lunak,meja,toleh} from './alat.mjs'

const {cos,sin,abs,max,min,hypot,PI,sqrt}=Math
const ZL=1.3,ZS=-1.02,YL=.4,BESAR=.72
export const panggung=({tegak,rendah})=>meja('E',{malam:true,titik:tegak?[[-1.16,0,1.5],[1.16,0,1.5],[-1.2,2.12,-1],[1.2,2.12,-1]]:[[-1.75,0,1.45],[1.75,0,1.45],[-1.85,rendah?2.02:2.12,-1],[1.85,rendah?2.02:2.12,-1]],angkat:tegak?17:14,pusat:[0,1,0]})

const warna={merah:[1,.1,.08],hijau:[.07,.95,.2],biru:[.12,.22,1]},rona={merah:'#ff4436',hijau:'#34d65a',biru:'#3f74ff'},urut=['merah','hijau','biru']
const campuran=['gelap','merah','hijau','kuning','biru','merah keunguan','biru kehijauan','putih']

export function bangun(P){
  const {D,M}=P,W=P.tegak?2.14:3.1,H=1.86,jauh=P.tegak?.46:.62,lampu={},sasar=new Vector3(0,1.04,ZS)
  duduk(P,{x:P.tegak?1.72:2.12,z:-1.2})
  // --- Layar dan alasnya: cahaya tiap lampu dijumlahkan, lalu dikurangi bagian yang terhalang robot ---
  const u={uL:{value:urut.map((_,i)=>new Vector3((i-1)*jauh,YL,ZL))},uK:{value:new Vector3()},uR:{value:new Vector3(0,.06,-.3)},uTangan:{value:new Vector2(-.5,1.28)},uArah:{value:urut.map(()=>new Vector3())}}
  urut.forEach((_,i)=>u.uArah.value[i].set((i-1)*jauh*.16,sasar.y,ZS).sub(u.uL.value[i]).normalize())
  const kain=new ShaderMaterial({toneMapped:false,uniforms:{...u,uN:{value:0}},
    vertexShader:'varying vec3 vP;varying vec2 vUv;void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying vec3 vP;varying vec2 vUv;uniform vec3 uL[3],uArah[3],uK,uR;uniform vec2 uTangan;
      float bx(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
      float cp(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
      // Siluet robot dari depan, dalam ukuran robot.mjs.
      float siluet(vec2 p){vec2 e=vec2(abs(p.x),p.y);float d=min(bx(p,vec2(0.,.775),vec2(.22,.2),.08),bx(p,vec2(0.,1.18),vec2(.2,.155),.08));
        d=min(d,bx(p,vec2(0.,.52),vec2(.17,.06),.04));d=min(d,min(length(p-vec2(0.,1.455))-.035,cp(p,vec2(0.,1.3),vec2(0.,1.44),.013)));d=min(d,bx(e,vec2(.205,1.175),vec2(.03,.06),.02));
        d=min(d,min(cp(e,vec2(.105,.5),vec2(.105,.08),.06),bx(e,vec2(.105,.035),vec2(.065,.035),.03)));
        return min(d,min(cp(p,vec2(.265,.895),vec2(.265,.46),.052),cp(p,vec2(-.265,.895),uTangan,.052)));}
      float sampai(vec3 p,int i){vec3 l=uL[i],d=p-l;float a=dot(normalize(d),uArah[i]),s=smoothstep(.845,.9,a)*(.72+.28*smoothstep(.86,1.,a));float t=(uR.z-p.z)/(l.z-p.z);
        if(t>0.&&t<1.){vec2 q=(mix(p,l,t).xy-uR.xy)/${BESAR.toFixed(2)};float w=.005+.06*t;s*=smoothstep(-w,w,siluet(q));}return s;}
      void main(){vec3 c=sampai(vP,0)*uK.x*vec3(${warna.merah.map(x=>x.toFixed(2))})+sampai(vP,1)*uK.y*vec3(${warna.hijau.map(x=>x.toFixed(2))})+sampai(vP,2)*uK.z*vec3(${warna.biru.map(x=>x.toFixed(2))});
        float g=.985+.015*sin(vP.x*240.)*sin((vP.y+vP.z)*240.);vec2 b=min(vUv,1.-vUv);gl_FragColor=vec4((c*.86+vec3(.045,.055,.1))*g*(.82+.18*smoothstep(0.,.05,min(b.x,b.y))),1.);}`})
  const layar=new Mesh(new PlaneGeometry(W,H),kain);layar.position.set(0,.14+H/2,ZS);const alas=new Mesh(new PlaneGeometry(W,ZL-ZS-.12).rotateX(-PI/2),kain);alas.position.set(0,.056,(ZL+ZS-.12)/2)
  for(const m of [layar,alas]){m.userData.tanpaPeta=true;D.isi.add(m)}M.simpanBuang(()=>kain.dispose())
  P.rakit(r=>{
    r.pasang('kayu',kotak(W+.14,.05,ZL-ZS+.02,{r:.02}),{z:(ZL+ZS)/2-.02,warna:'#b9793f'})
    for(const s of [-1,1])r.pasang('kayu',kotak(.1,H+.38,.1,{r:.025}),{x:s*(W/2+.04),z:ZS-.02,warna:'#c98a4c'}).pasang('kuningan',bola(.065,{sisi:16}),{x:s*(W/2+.04),y:H+.36,z:ZS-.02})
    r.pasang('kayu',kotak(W+.2,.19,.11,{r:.03}),{y:.13+H,z:ZS-.02,warna:'#b9793f'}).pasang('kayu',kotak(W,.1,.1,{r:.02}),{y:.05,z:ZS-.03,warna:'#c98a4c'}).pasang('kayuGelap',kotak(W,H,.03,{r:.01}),{y:.14,z:ZS-.05})
  })
  const nama=P.tulis('biru',[0,H+.225,ZS+.05],{tinggi:.15,warna:'#fff3d6'})

  // --- Lampu sorot dan berkasnya ---
  const silinder=new CylinderGeometry(1,1,1,40,1,true).translate(0,.5,0),tegak=new Vector3(0,1,0);M.simpanBuang(()=>silinder.dispose())
  const terang=new PointLight('#ffffff',0,3.2,1.3);terang.position.set(0,.75,ZL-.25);D.isi.add(terang)
  urut.forEach((n,i)=>{
    const l=u.uL.value[i],a=u.uArah.value[i],q=new Quaternion().setFromUnitVectors(tegak,a),badan=P.rakit(r=>{
      r.pasang('mainan',tabung(.1,.125,.24,{sisi:28,r:.03}),{y:-.2,warna:rona[n]}).pasang('kuningan',cincin(.125,.018,{sisi:28,ruas:8}),{y:.02}).pasang('mainan',bola(.1,{sisi:20,pipih:.55}),{y:-.255,warna:rona[n]})
      for(let j=0;j<6;j++)r.pasang('mainan',kotak(.012,.15,.03,{r:.004}),{x:.117*cos(j*TAU/6),z:.117*sin(j*TAU/6),y:-.17,ry:-j*TAU/6,warna:'#22394a'})
    });badan.position.copy(l);badan.quaternion.copy(q)
    P.rakit(r=>r.pasang('kuninganTempa',tabung(.11,.09,.04,{sisi:24}),{y:.05}).pasang('kuninganTempa',tabung(.022,.022,YL-.16,{sisi:12}),{y:.07}).pasang('kuninganTempa',cincin(.14,.014,{sisi:28,ruas:8,busur:PI}).rotateX(-PI/2).rotateZ(PI),{y:YL-.03}),{x:l.x,z:l.z+.02})
    const b=new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:AdditiveBlending,uniforms:{uC:{value:new Color(rona[n])},uK:{value:0}},
      vertexShader:'varying float vY;varying vec3 vN,vP;void main(){vY=position.y;vec3 p=position;p.xz*=mix(.1,1.12,p.y);p.y*=2.15;vN=mat3(modelMatrix)*vec3(position.x,-.45,position.z);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:'precision highp float;uniform vec3 uC;uniform float uK;varying float vY;varying vec3 vN,vP;void main(){float f=abs(dot(normalize(vN),normalize(cameraPosition-vP)));gl_FragColor=vec4(uC*uK*pow(f,1.6)*.3*pow(1.-vY,1.7),1.);}'})
    const sinar=new Mesh(silinder,b);sinar.position.copy(l);sinar.quaternion.copy(q);sinar.renderOrder=7;sinar.userData.tanpaPeta=true;D.isi.add(sinar);M.simpanBuang(()=>b.dispose())
    lampu[n]={badan,sinar,b,ya:n==='biru',k:n==='biru'?1:0,mata:cahaya(P,[l.x+a.x*.06,l.y+a.y*.06,l.z+a.z*.06],.34,{warna:rona[n],kuat:0}),tanda:cahaya(P,[l.x-a.x*.28,l.y-a.y*.28+.02,l.z+.3],.15,{warna:rona[n],kuat:0})}
  })

  // --- Robot yang digeser di atas alas ---
  const robot=buatRobot(M,{polos:D.polos,besar:BESAR,warna:'#e9eef2',aksen:'#f3b83a'});robot.position.set(0,.06,-.3);D.isi.add(robot);robot.traverse(x=>{x.castShadow=false}) // bayangannya dihitung di kain
  P.seret(robot,{benda:'robot',angkat:.04,jangkau:40,batas(p){p.x=jepit(p.x,-W/2+.32,W/2-.32);p.z=jepit(p.z,-.72,.56);return p}})
  // Mata buatan di atas tiang, menghadap ke layar.
  const xm=P.tegak?.95:1.42,zm=P.tegak?.98:.95,ym=.62,mata=P.rakit(r=>{
    r.pasang('kuningan',tabung(.12,.1,.04,{sisi:24}),{y:.05}).pasang('kuningan',tabung(.02,.02,.42,{sisi:12}),{y:.08}).pasang('kuningan',cincin(.17,.014,{sisi:36,ruas:8}).rotateZ(PI/2),{y:ym})
    r.di({y:ym,ry:-1.3},q=>q.pasang('polos',bola(.15,{sisi:30}),{y:-.15,warna:'#f7f4ec',bahan:{kasar:.16,pancar:'#f7f4ec',terang:.18}}).di({rx:PI/2},s=>s.pasang('mainan',tabung(.075,.075,.012,{sisi:30,r:.004}),{y:.126,warna:'#2f8fc4'}).pasang('polos',tabung(.036,.036,.01,{sisi:24,r:.003}),{y:.137,warna:'#0d1a26',bahan:{kasar:.1}})).pasang('kaca',bola(.098,{sisi:24}),{y:-.098,z:.072}))
  },{x:xm,z:zm})

  const z={lama:0,rona:-1,t:0},kini=()=>urut.reduce((a,n,i)=>a+(lampu[n].ya?1<<i:0),0)
  const nyalakan=(n,ya)=>{if(lampu[n].ya===ya)return;lampu[n].ya=ya;P.atur(n,{nilai:ya});P.main(ya?'klik':'taruh',{kuat:.3,laju:.8+.15*urut.indexOf(n)})}
  const aturke=k=>urut.forEach((n,i)=>nyalakan(n,!!(k>>i&1))),menuju=k=>{const i=[0,1,2].find(i=>(kini()>>i&1)!==(k>>i&1));return i===undefined?null:{sakelar:urut[i]}}
  const besarBayang=()=>(ZL-ZS)/(ZL-robot.position.z),pusatBayang=(i,y=.62)=>{const l=u.uL.value[i],s=besarBayang(),p=robot.position;return new Vector3(jepit(l.x+(p.x-l.x)*s,-W/2+.2,W/2-.2),jepit(l.y+(p.y+y-l.y)*s,.5,1.8),ZS+.03)}
  const warnaPusat=new Color()

  return {
    bunyi:['klik','pita'],
    kendali:urut.map((n,i)=>({kode:n,jenis:'sakelar',nama:n[0].toUpperCase()+n.slice(1),ikon:'lampu',nilai:n==='biru',warna:['#e2453a','#2fa84f','#3568e0'][i],ubah:ya=>nyalakan(n,ya)})),
    benda:{
      lampu:{g:urut.map(n=>lampu[n].badan),titik:new Vector3(0,YL,ZL),r:jauh+.28,angkat:26,pin:()=>new Vector3(P.tegak?0:-jauh,YL-.12,ZL+.22),lensa(K){
        // Denyut cahaya mengelilingi bola dunia, sengaja diperlambat.
        K.latar('#101a3e','#1f2f66');const b=K.rakit(r=>{r.pasang('mainan',bola(.46,{sisi:36}),{y:-.46,...K.nyala('#2f7fc4',.35)});for(let i=0;i<34;i++){const a=[.2,.5,.9,1.9,2.2,3.5,3.8,4.1,5.3][i%9]+.24*sin(i*7.1),t=[.55,.1,.7,.3,-.35,.5,-.1,-.5,.2][i%9]+.2*cos(i*4.3),s=.075+.035*abs(sin(i*2.7));r.pasang('mainan',bola(s,{sisi:12}),{x:.415*cos(a)*cos(t),y:.415*sin(t)-s,z:.415*sin(a)*cos(t),...K.nyala('#5fb45a',.3)})}})
        K.butir({n:30,r:.05,warna:'#fff2b0',terang:1.8,mula(c,i){c.i=i},gerak(c,dt,t){const a=t*2.6-c.i*.045;c.x=.7*cos(a);c.z=.7*sin(a);c.y=.16*sin(a)*.9;c.s=1-c.i/32}})
        const s=K.tulis('keliling ke-1',[0,-.74,.4],{tinggi:.15,warna:'#ffe9a8'});let a=0;K.tiap((dt,t)=>{b.rotation.y+=dt*.12;a+=dt*2.6;s.ganti('keliling ke-'+(1+Math.floor(a/TAU)%7))})}},
      layar:{g:[layar],titik:new Vector3(0,1.1,ZS),r:1,pin:()=>new Vector3(W/2-.3,H-.06,ZS+.05),lensa(K){
        // Titik-titik merah, hijau dan biru; contoh warnanya tampil di lingkaran tengah.
        K.latar('#0d121c','#05070c');const kolom=9,baris=7,isi=[];for(let j=0;j<baris;j++)for(let i=0;i<kolom;i++)isi.push([i,j])
        const t3=[[1,1,.05],[.1,.9,1],[1,.35,.75],[1,1,1],[1,.55,.1]],m=urut.map((n,k)=>K.butir({n:isi.length,bentuk:kotak(.055,.22,.03,{r:.014}).translate(0,-.11,0),r:.03,warna:rona[n],pancar:rona[n],terang:1.1,mula(b,i){const [x,y]=isi[i];b.x=(x-4)*.23+(k-1)*.07;b.y=(y-3)*.27;b.z=-.05;b.k=k},gerak(b){b.s=.12+.88*nilai[b.k]}}))
        const nilai=[1,1,.05],c=new Color(),b=K.butir({n:1,bentuk:tabung(.3,.3,.04,{sisi:40,r:.01}).rotateX(PI/2),r:.01,warna:'#ffffff',terang:0,mula(q){q.z=.18}}),tepi=K.rakit(r=>r.pasang('kuningan',cincin(.315,.026,{sisi:44,ruas:8}).rotateX(PI/2)),{z:.2})
        K.tiap((dt,t)=>{const a=t3[Math.floor(t/2.2)%t3.length];for(let k=0;k<3;k++)nilai[k]+=(a[k]-nilai[k])*min(1,dt*4);b.warnai(b.isi[0],c.setRGB(...nilai));b.mesh.material.emissive?.copy(c).multiplyScalar(.6)})}},
      robot:{g:null,seret:true,titik:()=>robot.position.clone().add(new Vector3(0,.5,0)),r:.62,pin:()=>robot.position.clone().add(new Vector3(.48,.26,.1)),lensa(K){
        // Balok padat menghentikan cahaya. Balok bening meneruskan hampir semuanya.
        K.latar('#26345c','#1a2444');K.rakit(r=>{r.pasang('mainan',kotak(.24,.42,.24,{r:.04}),{x:-.25,y:.14,...K.nyala('#e2553d',.35)}).pasang('kaca',kotak(.24,.42,.24,{r:.04}),{x:-.25,y:-.62}).pasang('mainan',kotak(.1,1.7,.5,{r:.01}),{x:.6,y:-.85,...K.nyala('#fff6e4',.55)}).pasang('mainan',kotak(.02,.42,.3,{r:0}),{x:.545,y:.14,...K.nyala('#232c48',.05)}).pasang('mainan',kotak(.02,.42,.3,{r:0}),{x:.545,y:-.62,...K.nyala('#cfc8b6',.4)})})
        K.butir({n:90,r:.024,warna:'#ffe27a',terang:1.5,mula(b,i,a){b.jalur=(i%15)/14;b.x=-1+1.52*(Math.floor(i/15)+(i%2)*.5)/6;b.y=-.72+1.4*b.jalur;b.z=.05+.1*a()},gerak(b,dt){b.x+=dt*.75;const padat=b.y>.13&&b.y<.57;if(b.x>(padat?-.38:.52))b.x-=padat?.6:1.52;b.s=!padat&&b.y<0&&b.x>-.37&&b.x<-.13?.72:1}})}},
      bayangan:{titik:()=>pusatBayang(kini()&1?0:kini()&2?1:2,.55),r:.72,ikut:true,angkat:8,jika:()=>kini()>0,pin:()=>pusatBayang(kini()&1?0:kini()&4?2:1,.95),lensa(K){
        // Satu titik di dalam bayangan lampu merah: cahaya merah terhalang, hijau dan biru tetap sampai.
        K.latar('#1b2444','#111833');const asal=[[-.82,-.52],[-.05,-.86],[.72,-.58]],tuju=[.02,.56]
        K.rakit(r=>{r.pasang('mainan',kotak(1.9,.14,.3,{r:.02}),{y:.6,...K.nyala('#f4f1e8',.35)});urut.forEach((n,i)=>r.pasang('mainan',bola(.1,{sisi:18}),{x:asal[i][0],y:asal[i][1]-.1,...K.nyala(rona[n],.9)}));r.pasang('mainan',kotak(.34,.13,.2,{r:.03}),{x:-.4,y:-.06,rz:-.7,...K.nyala('#e9eef2',.4)})})
        for(const k of [0,1,2])K.butir({n:22,r:.032,warna:rona[urut[k]],terang:1.3,mula(b,i){b.k=k;b.t=i/22;b.z=.1},gerak(b,dt){b.t=(b.t+dt*.32)%1;const [x,y]=asal[b.k],t=b.k?b.t:min(b.t,.42);b.x=x+(tuju[0]-x)*t;b.y=y+(tuju[1]-y)*t;b.s=b.k||b.t<.4?1:max(0,1-(b.t-.4)*8)}})
        K.rakit(r=>r.pasang('mainan',tabung(.3,.3,.03,{sisi:36,r:0}).rotateX(PI/2),K.nyala('#3fe0dc',.85)),{x:.02,y:.66,z:.18,s:.62});K.pendar(.02,.66,.24,.34,{warna:'#3fe0dc',kuat:.6})}},
      mata:{g:mata,titik:new Vector3(xm,ym,zm),r:.3,angkat:10,putar:-26,pin:()=>new Vector3(xm,ym-.3,zm+.1),lensa(K){
        // Penerima warna di dasar mata. Cahaya merah dan hijau datang, dua jenis penerima menyala, lalu hasilnya kuning.
        K.latar('#3a1f33','#22122a');const kini=[0,0,0],c=new Color(),dasar=new Color(),w=['#ff5a4a','#4fd868','#5a86ff']
        const kerucut=w.map((x,k)=>K.butir({n:5,bentuk:tabung(.075,.018,.5,{sisi:16,r:.02}).translate(0,-.25,0),r:.03,warna:x,pancar:x,terang:.5,mula(b,i){const n=i*3+k;b.x=(n-7)*.122;b.y=-.12+.03*(n%2);b.z=.04*(n%3)},gerak(b,dt,t,i){b.rz=.02*sin(t*9+i)*kini[k]}}))
        for(const k of [0,1])K.butir({n:14,r:.036,warna:w[k],terang:1.3,mula(b,i,a){b.k=k;b.n=Math.floor(a()*5);b.y=-.1+a()*1.05;b.v=.5+.25*a();b.z=.15},gerak(b,dt){b.x=((b.n*3+b.k)-7)*.122;b.y-=b.v*dt;if(b.y<.16){b.y=1;kini[b.k]=1;b.n=Math.floor(K.acak()*5)}}})
        const hasil=K.butir({n:1,bentuk:tabung(.24,.24,.03,{sisi:36,r:0}).rotateX(PI/2),r:.01,warna:'#ffd93b',pancar:'#ffd93b',terang:.9,mula(b){b.y=-.68;b.z=.1}});K.butir({n:14,r:.02,warna:'#ffe27a',terang:1.4,mula(b,i){b.t=i/14;b.x0=(i%7-3)*.24},gerak(b,dt){b.t=(b.t+dt*.5)%1;b.x=b.x0*(1-b.t);b.y=-.4-.24*b.t;b.z=.1}})
        K.tiap(dt=>{for(let k=0;k<3;k++){kini[k]=max(0,kini[k]-dt*1.6);kerucut[k].mesh.material.emissiveIntensity=.25+1.3*kini[k]}})}}},
    misi:[
      {cek:()=>kini()===3&&z.lama>.8,siap(){if(kini()===3)aturke(4)},langkah:()=>menuju(3),titik:[0,1.1,ZS]},
      {cek:()=>kini()===7&&z.lama>.8,siap(){if(kini()===7)aturke(3)},langkah:()=>menuju(7),titik:[0,1.1,ZS]},
      {cek:()=>robot.position.z>.36&&kini()>0,siap(){nyalakan('hijau',true);if(robot.position.z>-.05){const a=robot.position.z;M.gerak.dari(.5,k=>{robot.position.z=a+(-.4-a)*k})}},
        langkah:()=>robot.position.z>.36?menuju(7):{seret:[robot.position.clone().add(new Vector3(0,.58,.1)),new Vector3(0,.64,.74)]},titik:[0,1.1,ZS]}],
    tiap(dt,t){
      const k=kini();if(k!==z.rona){z.rona=k;z.lama=0;nama.ganti(campuran[k]);if(k)toleh(P,sasar)}else z.lama+=dt
      let n=0;for(const nm of urut){
        const l=lampu[nm];l.k=dekati(l.k,l.ya?1:0,9,dt);const s=l.k*(1+.01*sin(t*37+n*9));u.uK.value.setComponent(n++,s);l.b.uniforms.uK.value=s;l.sinar.visible=s>.01;l.mata.atur({kuat:s});l.tanda.atur({kuat:s*.8})
      }
      const q=u.uK.value;terang.color.copy(warnaPusat.setRGB(q.x*warna.merah[0]+q.y*warna.hijau[0]+q.z*warna.biru[0],q.x*warna.merah[1]+q.y*warna.hijau[1]+q.z*warna.biru[1],q.x*warna.merah[2]+q.y*warna.hijau[2]+q.z*warna.biru[2]));terang.intensity=1.5
      // Lambaian tangannya ikut terlihat di bayangan.
      const a=(M.diam?146:142+17*sin(t*2.6))*PI/180;robot.userData.atur({bahu:[[0,a*180/PI],[0,0]]});u.uTangan.value.set(-.265-.42*sin(a),.895-.42*cos(a));u.uR.value.copy(robot.position)
    }}
}
