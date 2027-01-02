// Gerhana: bayangan dihitung dari letak Matahari, Bulan dan Bumi. Jendela bulat memperlihatkan langit yang terlihat dari Bumi pada saat yang sama.
import {AdditiveBlending,Color,CylinderGeometry,DoubleSide,Group,Mesh,PlaneGeometry,Quaternion,ShaderMaterial,Vector3,Vector4} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,cincin,kotak,pahat,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {derau3} from '../../petualangan/mesin/langit.mjs'
import {campur,jepit,lunak} from './alat.mjs'
import {antariksa,tataLangit} from './planet.mjs'

const {cos,sin,abs,max,min,hypot,PI,sqrt,atan2,round}=Math
const RB=.4,RL=.165,EDAR=1.32,RS=.5,MIRING=.62
const tata=tegak=>tegak?{surya:[-1.25,0,-4.05],jendela:[1.2,1.5,-1.9,.66]}:{surya:[-4.3,0,-.9],jendela:[2.95,.8,-.6,.78]}
export const panggung=({tegak,rendah})=>{
  return {...antariksa({putar:-132,angkat:38}),angkat:tegak?34:rendah?24:27,pusat:[0,.4,0],
    titik:tegak?[[-1.75,0,1.3],[1.75,0,1.3],[0,0,1.95],[-1.9,.3,-4],[1.9,2,-2]]:[[-4.7,-.5,-.6],[3.5,-.3,1],[-4.7,.8,-.9],[3.5,1.3,-.5]]}
}

export function bangun(P){
  const {D,M}=P,A=tata(P.tegak),pusat=new Vector3(0,0,0),surya=new Vector3(...A.surya),u=surya.clone().normalize(),jarak=surya.length()
  const L=tataLangit(P,surya,{rs:RS}),mentari=L.matahari(.66,{pendar:2.8});mentari.mesh.position.copy(surya)
  const hBumi=new Vector4(0,0,0,RL),hBulan=new Vector4(0,0,0,RB)
  const bumi=L.planet('bumi',RB,{udara:'#5db4ff',halang:hBumi,malam:.2}),bulan=L.planet('bulan',RL,{halang:hBulan,malam:.16});bumi.mesh.rotation.z=-.41;bulan.u.uMerah.value=1
  // Jalan Bulan; simpulnya tegak lurus arah Matahari, supaya kemiringannya paling terasa di depan dan di belakang Bumi.
  const sudutSurya=atan2(-u.z,u.x),sumbuMiring=new Vector3(-u.z,0,u.x).normalize(),jalan=new Group();D.isi.add(jalan)
  const edar=L.edar(EDAR,{warna:'#ffe2a0',lebar:.011,induk:jalan,jejak:.8})
  const z={a:sudutSurya+2.1,miring:0,miringTuju:0,tahan:false,pegang:false,jumlah:0,v:0,matahari:0,bulan:0,lama:0},m=new Vector3(),v=new Vector3(),w=new Vector3()
  const di=(a,t)=>t.set(EDAR*cos(a),0,-EDAR*sin(a)).applyAxisAngle(sumbuMiring,z.miring)
  const beda=(a,b)=>{const d=(a-b)%TAU;return d>PI?d-TAU:d<-PI?d+TAU:d}

  // --- Kerucut bayangan: inti gelap bertepi terang, samar di sekelilingnya ---
  const silinder=new CylinderGeometry(1,1,1,48,10,true).translate(0,.5,0),kerucut=(inti,urut)=>{
    const b=new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false,...(inti?{}:{blending:AdditiveBlending}),uniforms:{uR:{value:new Vector3()},uK:{value:1}},
      vertexShader:'uniform vec3 uR;varying float vY;varying vec3 vN,vP;void main(){vY=position.y;vec3 p=position;float r=mix(uR.x,uR.y,p.y);p.xz*=r;p.y*=uR.z;vN=mat3(modelMatrix)*normalize(vec3(position.x,(uR.x-uR.y)/max(.01,uR.z),position.z));vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:`precision highp float;uniform float uK;varying float vY;varying vec3 vN,vP;void main(){float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vP))),u=smoothstep(1.,.55,vY);${inti?'gl_FragColor=vec4(mix(vec3(.01,.015,.05),vec3(.5,.55,1.),pow(f,4.)*.8),(.42+.3*f)*uK*mix(.55,1.,u));':'gl_FragColor=vec4(vec3(.32,.4,.95)*(.1+.3*f*f)*uK*u,1.);'}}`})
    const k=new Mesh(silinder,b);k.renderOrder=urut;k.frustumCulled=false;k.userData.tanpaPeta=true;D.isi.add(k);M.simpanBuang(()=>b.dispose())
    return {mesh:k,atur(p,arah,r0,r1,pjg,kuat=1){k.position.copy(p);k.quaternion.setFromUnitVectors(v.set(0,1,0),arah);b.uniforms.uR.value.set(r0,r1,pjg);b.uniforms.uK.value=kuat;k.visible=pjg>.01&&kuat>.01}}
  }
  M.simpanBuang(()=>silinder.dispose())
  const inti=[kerucut(true,3),kerucut(true,3)],samar=[kerucut(false,4),kerucut(false,4)],balik=new Vector3()
  /** Kerucut di belakang bola berjari-jari r di p. batas: bola Bumi yang menerima bayangannya. */
  const bayangi=(i,p,r,panjang)=>{
    balik.copy(p).sub(surya);const d=balik.length();balik.divideScalar(d)
    let l=panjang;const t=-p.dot(balik),q=w.copy(p).addScaledVector(balik,t).length();if(i===0&&t>0&&q<RB)l=t-sqrt(RB*RB-q*q)+.03
    const ru=(RS-r)/d,rp=(RS+r)/d,lu=min(l,r/ru*.995)
    inti[i].atur(p,balik,r*.985,max(.001,r-ru*lu),lu);samar[i].atur(p,balik,r,r+rp*l,l)
  }

  // --- Jendela langit dari Bumi ---
  const [jx,jy,jz,jr]=A.jendela,jendela=P.rakit(r=>{r.pasang('kuningan',cincin(1.05,.075,{sisi:60,ruas:12}).translate(0,-.075,0).rotateX(PI/2)).pasang('kuninganTempa',cincin(1.02,.035,{sisi:60,ruas:8}).translate(0,-.035,0).rotateX(PI/2),{z:.065})
    for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;r.pasang('kuningan',bola(.032,{sisi:10}),{x:1.05*cos(a),y:1.05*sin(a)-.03,z:.07})}},{x:jx,y:jy,z:jz,s:jr})
  const kaca=new ShaderMaterial({toneMapped:false,uniforms:{uB:{value:new Vector3()},uS:{value:new Vector3()},uSiang:{value:0},uPeta:{value:L.lukisan('bulan')},uWaktu:M.U.uWaktu,uUmbra:{value:new Vector3()}},
    vertexShader:'varying vec2 vQ;void main(){vQ=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vQ;uniform vec3 uB,uS,uUmbra;uniform float uSiang,uWaktu;uniform sampler2D uPeta;${derau3}
      const float R=.36;
      float bintang(vec2 p){vec3 q=vec3(p*13.,3.),i=floor(q);float h=h3(i);return h<.9?0.:smoothstep(.16,.0,length(fract(q.xy)-.5-(vec2(h3(i+3.),h3(i+5.))-.5)*.6))*(.5+.5*h3(i+8.));}
      // Bulan berjari-jari r di pusat c, disinari dari s menurut arah pandang dari Bumi.
      vec4 rembulan(vec2 p,vec2 c,float r,vec3 s){vec2 q=(p-c)/r;float d=length(q);if(d>1.03)return vec4(0.);vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));vec3 t=texture2D(uPeta,vec2(.5+atan(n.x,n.z)*.159155,.5+asin(clamp(n.y,-1.,1.))*.31831)).rgb;t*=t;
        float l=max(0.,dot(n,s)),b=uUmbra.z>0.?smoothstep(.82,1.12,length(p-uUmbra.xy)/uUmbra.z):1.;vec3 w=t*(1.9*pow(l,.6)*b+.03)+t*vec3(1.5,.3,.07)*(1.-b)*(.5+.5*n.z);return vec4(w,smoothstep(1.03,.99,d));}
      void main(){vec2 p=vQ;float r=length(p);if(r>1.)discard;
        vec2 o=uB.xy;float d=length(o)/R,tutup=clamp((2.06-d)/2.,0.,1.);tutup=uB.z>0.?tutup*tutup*(3.-2.*tutup):0.;float total=smoothstep(.16,.03,d)*step(0.,uB.z);
        vec3 biru=mix(vec3(.5,.77,.95),vec3(.13,.42,.82),p.y*.5+.5),gelap=mix(vec3(.16,.13,.25),vec3(.012,.02,.075),smoothstep(-.7,.2,p.y)),siang=mix(biru*(1.-.72*tutup),gelap,total);
        float s=length(p),pd=exp(-s*3.)*(1.-.9*tutup);siang+=vec3(1.,.85,.5)*pd*.9*(1.-total);
        float a=atan(p.y,p.x),k=f3(vec3(cos(a)*3.,sin(a)*3.,uWaktu*.06),4);siang+=vec3(.85,.9,1.)*total*pow(max(0.,1.-(s-R)*1.5),3.)*step(R,s)*(.35+1.1*k);siang+=bintang(p)*total;
        siang=mix(siang,mix(vec3(2.,1.6,.9),vec3(1.9,1.25,.45),smoothstep(.1,R,s)),smoothstep(R+.006,R-.006,s));
        float c=smoothstep(R*1.03+.006,R*1.03-.006,length(p-o));siang=mix(siang,mix(siang*.2+vec3(.01,.012,.03),vec3(.008,.01,.022),max(total,.75)),c*step(0.,uB.z));
        vec3 malam=mix(vec3(.05,.08,.24),vec3(.006,.012,.05),p.y*.5+.5)+bintang(p)*.9;vec4 b=rembulan(p,vec2(0.),.5,uS);malam+=vec3(.5,.6,.9)*exp(-max(0.,r-.5)*7.)*.16*max(0.,uS.z+.3);malam=mix(malam,b.rgb,b.a);
        vec3 h=mix(malam,siang,uSiang);h*=1.-.45*smoothstep(.75,1.,r);gl_FragColor=vec4(h,1.);}`})
  const muka=new Mesh(new PlaneGeometry(2,2),kaca);muka.userData.tanpaPeta=true;jendela.add(muka);M.simpanBuang(()=>kaca.dispose())
  const teks=P.tulis('langit dari Bumi',[0,-1.27,.05],{induk:jendela,tinggi:P.tegak?.25:.2,warna:'#ffe9b8'})
  const hadap=M.sebelumGambar(k=>jendela.quaternion.copy(k.quaternion));M.simpanBuang(hadap)

  const kanan=new Vector3(),atas=new Vector3(0,1,0),arahBulan=new Vector3()
  function hitung(){
    di(z.a,m);bulan.mesh.position.copy(m);hBumi.set(m.x,m.y,m.z,RL);bulan.mesh.rotation.y=z.a+PI/2
    arahBulan.copy(m).normalize();const searah=arahBulan.dot(u),depan=searah>0
    // Jarak menyamping Bulan dari garis Matahari–Bumi, dalam jari-jari Bulan.
    kanan.crossVectors(u,atas).normalize();const x=m.dot(kanan),y=m.y,samping=hypot(x,y)
    kaca.uniforms.uSiang.value=lunak(.62,.82,searah);kaca.uniforms.uB.value.set(x/RL*.36,y/RL*.36,depan?1:-1)
    const k2=w.crossVectors(arahBulan,atas).normalize(),a2=balik.crossVectors(k2,arahBulan);kaca.uniforms.uS.value.set(u.dot(k2),u.dot(a2),-u.dot(arahBulan)).normalize()
    // Lingkaran bayangan Bumi di jendela, relatif terhadap Bulan purnama di tengah.
    const ru=RB-EDAR*(RS-RB)/jarak;kaca.uniforms.uUmbra.value.set(depan?0:x/RL*.5,depan?0:-y/RL*.5,searah<-.4?ru/RL*.5:0)
    z.samping=samping;z.searah=searah
    z.gMatahari=depan&&samping<.1;z.gBulan=!depan&&samping<ru-RL*.9
    bayangi(0,m,RL,P.tegak?1.5:1.7);bayangi(1,pusat,RB,P.tegak?1.75:1.9)
  }
  P.seret(bulan.mesh,{benda:'bulan',jangkau:60,polos:true,mulai(){z.pegang=true;z.v=0},
    gerak(p){const a=atan2(-p.z,p.x),d=beda(a,z.a);z.a+=d;z.jumlah+=abs(d)},
    // Bila dilepas dekat sekali dengan garis lurus, Bulan menggelincir pas ke tengahnya.
    lepas(){z.pegang=false;for(const s of [sudutSurya,sudutSurya+PI]){const d=beda(s,z.a);if(abs(d)<.17&&!z.miringTuju){const a=z.a;M.gerak.dari(.5,k=>{z.a=a+d*k})}}}})
  const seretKe=(tuju,b=1.5)=>{const d=beda(tuju,z.a),s=abs(d)<b?d:b*Math.sign(d);return {seret:[m.clone(),di(z.a+s,new Vector3())]}}
  hitung()

  const diLensa=(K,nama,r,o={})=>{const g=new Group(),b=L.planet(nama,r,{induk:g,lensa:true,...o});K.wadah.add(g);K.usai(b.hapus);return {g,m:b.mesh,u:b.u,halang:b.halang}}
  const garis=(K,[x0,y0],[x1,y1],w='#ffe29a',t=.008)=>K.rakit(r=>r.pasang('mainan',kotak(hypot(x1-x0,y1-y0),t,t,{r:0}),{x:(x0+x1)/2,y:(y0+y1)/2,rz:atan2(y1-y0,x1-x0),...K.nyala(w,.8)}))
  const cakram=(K,r,w,terang=.9)=>K.rakit(q=>q.pasang('mainan',tabung(r,r,.02,{sisi:44,r:0}).rotateX(PI/2),K.nyala(w,terang)))
  // Tanda bayangan samar digeser ke sisi luar, supaya tidak menutupi tempat Bulan dituju.
  const tepi=()=>{const k=m.x*u.z-m.z*u.x<0?-.42:.42;return new Vector3(u.z*k,.2,-u.x*k)}
  return {
    bunyi:['luncur','derit','pita'],
    kendali:[{kode:'putar',jenis:'tahan',nama:'Putar Bulan',ikon:'bulan',warna:'#5f7fd6',ubah:ya=>{z.tahan=ya}},
      {kode:'miring',jenis:'sakelar',nama:'Kemiringan',ikon:'miring',warna:'#d99a2b',ubah:ya=>{z.miringTuju=ya?MIRING:0;P.main('derit',{kuat:.25})}}],
    benda:{
      matahari:{g:mentari.mesh,titik:surya,r:.82,angkat:12,lensa(K){
        // Yang dekat dan kecil menutupi yang jauh dan besar: garis pandangnya menyinggung keduanya.
        K.latar('#141d46','#1d2a5e');const e=[-.84,-.05],k=.215;garis(K,e,[.94,-.05+1.78*k]);garis(K,e,[.94,-.05-1.78*k]);K.pendar(.55,-.05,-.1,.62,{warna:'#ffb04a',kuat:1});const s=cakram(K,.3,'#ffcf4a',1.3);s.position.set(.55,-.05,0)
        const b=diLensa(K,'bulan',.085,{sinar:[3,2,8]});K.rakit(r=>r.pasang('mainan',bola(.075,{sisi:20}),K.nyala('#ffffff',.4)).pasang('mainan',bola(.04,{sisi:16}),{x:.045,y:.035,...K.nyala('#1d4f6b',.1)}),{x:-.86,y:-.125,z:.05})
        K.tulis('Matahari',[.5,-.5,.3],{tinggi:.13,warna:'#ffe29a'});K.tulis('Bulan',[-.38,-.28,.3],{tinggi:.13,warna:'#dfe6f5'});K.tiap((dt,t)=>b.g.position.set(-.42,-.05+.34*max(0,cos(t*.8))**2,.1))}},
      bulan:{g:null,seret:true,ikut:true,halus:true,titik:()=>m,r:.27,angkat:16,lensa(K){
        K.latar('#0c1230','#151c44');const b=diLensa(K,'bumi',.27,{sinar:[-9,0,1],udara:'#ff8a4a'}),c=diLensa(K,'bulan',.13,{sinar:[-9,0,5]});b.g.position.set(-.28,0,0);c.g.position.set(.66,0,0);c.u.uHalang.value.set(0,0,0,0);c.u.uRona.value.set('#c2401a');K.pendar(.66,0,-.1,.32,{warna:'#ff5a2a',kuat:.9});K.pendar(-1,0,-.2,.6,{warna:'#ffe2a0',kuat:.9})
        // Sinar putih menyerempet udara Bumi; hanya yang merah terus membelok sampai ke Bulan.
        K.butir({n:72,r:.022,terang:1.2,warna:'#fff3d6',mula(q,i){q.k=(i%18)/18;q.s0=i%2?1:-1;q.merah=i%4<2;q.warna=q.merah?'#ff6a3a':i%8<6?'#fff3d6':'#8fc4ff';q.e=.3+.03*((i>>3)%3)},gerak(q,dt){q.k=(q.k+dt*.22)%1;const x=campur(-1,.72,q.k),lewat=max(0,x+.28);q.x=x;q.y=q.s0*(q.merah?max(.0,q.e-lewat*.27):q.e+lewat*.55);q.z=.05;q.s=x>.58&&q.merah?0:1}})}},
      bumi:{g:bumi.mesh,titik:pusat,r:.5,pin:()=>new Vector3(RB*.8,RB*.95,0),lensa(K){
        K.latar('#101a3e','#1b2858');const b=diLensa(K,'bumi',.74,{sinar:[-2,3,9],udara:'#5db4ff'}),s=new Vector3(),p=new Vector3();b.u.uRs.value=.34;b.m.rotation.y=2.6
        // Bintik bayangan yang sempit menyapu sisi siang.
        K.tiap((dt,t)=>{b.m.rotation.y+=dt*.05;const k=((t*.22)%1)*2.4-1.2;p.set(k*.62-.1,.18+.16*sin(k*1.3),0);p.z=sqrt(max(.02,.54-p.x*p.x-p.y*p.y));K.wadah.localToWorld(p);s.copy(b.u.uSurya.value).sub(p).normalize();const q=K.wadah.getWorldScale(w).x;p.addScaledVector(s,.5*q);b.halang.set(p.x,p.y,p.z,.13*q);b.u.uRs.value=1.1})
        K.tulis('jalur gerhana',[0,-.82,.4],{tinggi:.13,warna:'#ffe29a'})}},
      umbra:{titik:()=>z.searah>0&&z.samping<RB?w.copy(u).multiplyScalar(RB).clone():m.clone().addScaledVector(u,-.45),r:.42,ikut:true,angkat:16,pin:()=>z.searah>0&&z.samping<RB?u.clone().multiplyScalar(RB).add(new Vector3(0,.1,0)):m.clone().addScaledVector(u,-.62),lensa(K){
        // Permukaan Bumi dari atas, dengan bayangan inti yang lewat dan penggarisnya.
        K.latar('#2f7fc0','#1f5f9c');for(const [x,y,s,g] of [[-.5,.3,.5,'#4f9a4c'],[.35,-.35,.6,'#5aa653'],[.6,.5,.34,'#7fae58'],[-.25,-.6,.3,'#5aa653']])K.rakit(r=>r.pasang('mainan',bola(s,{sisi:30,pipih:.1}).rotateX(PI/2),K.nyala(g,.12)),{x,y,z:-.25,rz:x*3})
        const a=K.butir({n:3,bentuk:tabung(1,1,.01,{sisi:48,r:0}).rotateX(PI/2),r:.01,bahan:'kaca',warna:'#0a0f26',terang:0,mula(q,i){q.z=.02+i*.02;q.r=[.56,.42,.28][i]},gerak(q,dt,t){q.x=.16*sin(t*.5);q.y=.06*cos(t*.7);q.s=q.r}}),p=K.rakit(r=>{r.pasang('mainan',kotak(.56,.03,.02,{r:0}),K.nyala('#ffe29a',1));for(const s of [-1,1])r.pasang('mainan',kotak(.03,.12,.02,{r:0}),{x:.28*s,y:-.045,...K.nyala('#ffe29a',1)})})
        const n=K.tulis('< 300 km',[0,0,.35],{tinggi:.16,warna:'#fff3cf'});K.tiap((dt,t)=>{const x=.16*sin(t*.5),y=.06*cos(t*.7);p.position.set(x,y-.42,.3);n.position.set(x,y-.56,.35)})}},
      penumbra:{titik:()=>z.searah>0&&z.samping<.8?w.copy(u).multiplyScalar(RB*.8).clone():m.clone().addScaledVector(u,-.8),r:.6,ikut:true,angkat:18,pin:()=>m.clone().addScaledVector(u,z.searah>0&&z.samping<.8?-.3:-.8).add(tepi()),lensa(K){
        // Lima tempat berdiri: makin dekat ke bayangan inti, makin banyak Matahari yang tertutup.
        K.latar('#7cc3ec','#3f93cf');const a=[-.68,-.34,0,.34,.68],tutup=[2,1.35,.85,.42,0]
        a.forEach((x,i)=>{K.pendar(x,.34,-.05,.26,{warna:'#ffe29a',kuat:1-.2*i});cakram(K,.12,'#ffc93a',1.3).position.set(x,.34,.02);if(i)cakram(K,.124,'#3f7fae',.25).position.set(x+tutup[i]*.085,.34+tutup[i]*.085,.06)})
        K.rakit(r=>{r.pasang('mainan',kotak(2,.5,.2,{r:0}),{y:-.98,z:-.1,...K.nyala('#5aa653',.1)});a.forEach((x,i)=>r.pasang('mainan',kotak(.34,.02,.22,{r:0}),{x,y:-.48,z:-.08,...K.nyala(['#8ed07a','#6bac66','#4d8a58','#31694a','#173f38'][i],.1)}))})
        const o=K.rakit(r=>r.pasang('mainan',kotak(.11,.13,.08,{r:.025}),{y:0,...K.nyala('#ffc84a',.35)}).pasang('mainan',kotak(.14,.11,.1,{r:.03}),{y:.14,...K.nyala('#ffd978',.35)}).pasang('mainan',kotak(.11,.035,.02,{r:.008}),{y:.18,z:.055,...K.nyala('#20303c',0)}));K.tiap((dt,t)=>o.position.set(.68*sin(t*.55),-.46+.012*abs(sin(t*7)),.12))}},
      langit:{g:jendela,titik:[jx,jy,jz],r:jr*1.2,angkat:P.tegak?34:20,pin:()=>new Vector3(jx+jr*.72,jy+jr*.72,jz+.1),lensa(K){
        K.latar('#131a44','#060a20');K.pendar(0,0,-.2,1.2,{warna:'#bcd0ff',kuat:.8})
        // Korona: gas tipis yang mengalir keluar di sekeliling Matahari yang tertutup.
        K.butir({n:210,r:.02,warna:'#f2f5ff',terang:.9,mula(q,i,a){q.a=a()*TAU;q.j=.4+a()*.5;q.v=.07+.1*a();q.l=.72+.26*abs(cos(q.a*1.5+.4))},gerak(q,dt,t){q.j+=q.v*dt;if(q.j>q.l){q.j=.42;q.a=K.acak()*TAU;q.l=.66+.3*abs(cos(q.a*1.5+.4))}const a=q.a+.04*sin(t+q.a*5);q.x=q.j*cos(a);q.y=q.j*sin(a);q.s=lunak(q.l,.42,q.j)}})
        cakram(K,.44,'#05070f',0).position.z=.1;K.pendar(.31,.31,.2,.16,{warna:'#ffffff',kuat:1.1});K.tulis('korona',[0,-.84,.4],{tinggi:.14,warna:'#e6ecff'})}}},
    misi:[
      {cek:()=>z.gMatahari&&!z.pegang&&z.lama>.5,siap(){lurus();if(abs(beda(sudutSurya,z.a))<.5)z.a=sudutSurya+2.1},langkah:()=>seretKe(sudutSurya),titik:()=>u.clone().multiplyScalar(RB)},
      {cek:()=>z.gBulan&&!z.pegang&&z.lama>.5,siap(){lurus();if(abs(beda(sudutSurya+PI,z.a))<.5)z.a=sudutSurya+.9},langkah:()=>seretKe(sudutSurya+PI),titik:()=>m},
      {cek:()=>z.miring>MIRING*.9&&z.jumlah>=TAU*.98,siap(){z.jumlah=0},langkah:()=>!z.miringTuju?{sakelar:'miring'}:{tahan:'putar',lama:2600},titik:[0,.5,0]}],
    tiap(dt,t){
      z.v+=((z.tahan?.95:0)-z.v)*min(1,dt*(z.tahan?3:5));if(!z.pegang&&z.v>.002){z.a+=z.v*dt;z.jumlah+=z.v*dt}
      z.miring+=(z.miringTuju-z.miring)*min(1,dt*3);if(z.miringTuju&&z.miring<MIRING*.8)z.jumlah=0
      jalan.quaternion.setFromAxisAngle(sumbuMiring,z.miring);edar.atur({sudut:z.a})
      const dulu=z.gMatahari||z.gBulan;hitung();const kini=z.gMatahari||z.gBulan;z.lama=kini?z.lama+dt:0;if(kini&&!dulu)P.main('pita',{kuat:.35,laju:.7})
      teks.visible=!P.fokus;bumi.mesh.rotation.y+=dt*.12;mentari.mesh.rotation.y+=dt*.06
      P.dengung('luncur',z.v>.5,{kuat:.1,laju:.5})
    }}
  function lurus(){z.miringTuju=0;z.miring=0;z.v=0;P.atur('miring',{nilai:false})}
}
