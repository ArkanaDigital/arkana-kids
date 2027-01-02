// Mesin Cuaca: pulau kecil di dalam kotak kaca. Airnya berkeliling dari laut ke awan, ke sungai, lalu ke laut lagi.
import {BufferAttribute,BufferGeometry,CatmullRomCurve3,Color,CylinderGeometry,DoubleSide,Float32BufferAttribute,Mesh,PlaneGeometry,RingGeometry,ShaderMaterial,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {TAU,batu,bola,bubut,cincin,derau,gunung,kotak,lengkungProfil,pahat,tabung,tali,uvKotak} from '../../petualangan/mesin/bentuk.mjs'
import {derauGLSL} from '../../petualangan/mesin/lukis.mjs'
import {pengacak} from '../../petualangan/logika.mjs'
import {banyak,cahaya,cairan,campur,dekati,duduk,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {cos,sin,abs,max,min,hypot,sqrt,exp,PI}=Math
const ALAS=.15,LAUT=.3
const ukuran=(tegak,rendah)=>tegak?{L:2.32,D:1.26,H:2.66,Z:-.14,G:1.16,A:2.02}:rendah?{L:3.5,D:1.3,H:1.74,Z:0,G:.84,A:1.38}:{L:3.5,D:1.3,H:2.06,Z:0,G:1,A:1.62}
export const panggung=({tegak,rendah})=>{
  const {L,D,H,Z}=ukuran(tegak,rendah),y=ALAS+H+.04
  return meja('B',{titik:[[-L/2-.06,0,Z+D/2+.1],[L/2+.06,0,Z+D/2+.1],[-L/2-.02,y,Z],[L/2+.02,y,Z]],angkat:tegak?17:13,pusat:[0,ALAS+H*.7,Z]})
}

/** Panah tebal yang menunjuk ke +y, pangkalnya di (0,0). */
const panah=(K,l,w,warna,letak)=>K.rakit(r=>r.pasang('mainan',tabung(w*.42,w*.42,l*.6,{sisi:12,r:0}),K.nyala(warna,.45)).pasang('mainan',bubut([[0,0],[w,0],[0,l*.45]],{sisi:16}),{y:l*.55,...K.nyala(warna,.45)}),letak)
const pita7=['#e8403a','#f58a2c','#ffd23c','#4fbf5a','#3aa0e8','#4a5fd0','#9a55c8']

export function bangun(P){
  const {D,M,tegak}=P,{L,D:DL,H,Z,G,A}=ukuran(tegak,P.rendah),acak=pengacak(311)
  duduk(P,tegak?{}:{x:2.86,y:.5,z:-1.2})
  const W=P.rakit(()=>{},{y:ALAS,z:Z}),dunia=(x,y,z)=>new Vector3(x,y+ALAS,z+Z)

  // --- Bentuk pulau: pantai di tengah, gunung di kanan, dan lembah sungai yang dipahat di sepanjang jalurnya. ---
  const GX=.28*L,GZ=-.2,RX=.19*L+.14,RZ=.5
  const polos=(x,z)=>{
    const k=lunak(-.1,.06,x/L+.03+.03*sin(z*4.2+1)),n=gunung(x*2.2+9,0,z*2.2+3,3)-.5,m=max(0,1.1-sqrt(((x-GX)/RX)**2+((z-GZ)/RZ)**2+.016)),m2=max(0,1-hypot((x-GX*1.55)/(RX*.6),(z-.12)/.4))
    return campur(.08,.4,k)+.1*n*k+G*m**1.25*(.84+.5*(gunung(x*4+2,0,z*4,3)-.5)*1.6)+G*.42*m2**1.3
  }
  const jalur=new CatmullRomCurve3([[.215,-.07],[.165,.03],[.19,.16],[.13,.28],[.045,.25],[-.02,.33],[-.085,.3],[-.14,.34]].map(([u,z])=>new Vector3(u*L,0,z)),false,'centripetal'),NS=44,alur=jalur.getSpacedPoints(NS)
  {let y=9;alur.forEach((p,i)=>{y=min(y-.0015,polos(p.x,p.z)-.035);p.y=max(y,LAUT-.012-i*1e-4)})}
  const tinggi=(x,z)=>{
    let h=polos(x,z),d=9,k=0
    for(let i=0;i<=NS;i++){const e=hypot(alur[i].x-x,alur[i].z-z);if(e<d){d=e;k=i}}
    const l=.05+.035*k/NS
    return d<l*3?campur(h,min(h,alur[k].y-.03),exp(-((d/l)**2))):h
  }
  const c0=new Color(),warnai=(x,y,z,tegakkah)=>{
    const n=derau(x*9,0,z*9),s=(y-LAUT)/(G+.1)
    if(y<LAUT+.045)return c0.set(y<LAUT-.05?'#4f9fb0':'#f4dba4')
    if(s>.6+.16*n)return c0.set('#ffffff')
    if(s>.33+.14*n||tegakkah)return c0.set(n>.5?'#a8907f':'#93806f')
    return c0.set(n>.55?'#8ccb5e':'#6db850')
  }
  {
    const nx=tegak?62:78,nz=34,g0=new PlaneGeometry(L-.05,DL-.05,nx,nz).rotateX(-PI/2),p=g0.attributes.position
    for(let i=0;i<p.count;i++)p.setY(i,tinggi(p.getX(i),p.getZ(i)))
    g0.computeVertexNormals()
    const g=uvKotak(g0),q=g.attributes.position,N=g.attributes.normal,w=new Float32Array(q.count*3)
    for(let i=0;i<q.count;i++)warnai(q.getX(i),q.getY(i),q.getZ(i),N.getY(i)<.56).toArray(w,i*3)
    g.setAttribute('color',new Float32BufferAttribute(w,3))
    // Irisan tanah di tepi kotak: rumput, tanah, pasir, lalu lapisan yang menyimpan air.
    const P0=[],C0=[],U0=[],lapis=[[1,'#6f9a45'],[.93,'#8a5a38'],[.62,'#c0935f'],[.34,'#5f8fb5'],[0,null]]
    const tepi=(a,b,n)=>{for(let i=0;i<n;i++){const A1=[campur(a[0],b[0],i/n),campur(a[1],b[1],i/n)],B1=[campur(a[0],b[0],(i+1)/n),campur(a[1],b[1],(i+1)/n)],ha=tinggi(...A1),hb=tinggi(...B1),laut=min(ha,hb)<LAUT+.02
      for(let j=0;j<lapis.length-1;j++){const [t0,wr]=lapis[j],t1=lapis[j+1][0];c0.set(laut&&j<3?'#e3c488':wr);for(const [q,h,t] of [[A1,ha,t0],[A1,ha,t1],[B1,hb,t0],[B1,hb,t0],[A1,ha,t1],[B1,hb,t1]]){P0.push(q[0],h*t,q[1]);C0.push(c0.r,c0.g,c0.b);U0.push(q[0]+q[1],h*t)}}}}
    const X=L/2-.025,Zt=DL/2-.025;tepi([-X,Zt],[X,Zt],48);tepi([X,Zt],[X,-Zt],18);tepi([-X,-Zt],[-X,Zt],18)
    const s=new BufferGeometry();s.setAttribute('position',new Float32BufferAttribute(P0,3));s.setAttribute('color',new Float32BufferAttribute(C0,3));s.setAttribute('uv',new Float32BufferAttribute(U0,2));s.computeVertexNormals()
    const b=M.bahan('mainan',{warna:'#ffffff',vertex:true,kasar:1.2,lapuk:[0,0,0,0]})
    for(const k of [g,s]){const m=new Mesh(k,b);m.castShadow=k===g;m.receiveShadow=true;W.add(m)}
  }
  // Pohon, rumah, dan batu di pantai.
  P.rakit(r=>{
    const taruh=(n,uji,isi)=>{for(let i=0,c=0;i<n&&c<400;c++){const x=(acak()-.3)*L*.9,z=(acak()-.5)*(DL-.22);if(abs(x)>L/2-.1)continue;const y=tinggi(x,z);if(uji(y)&&alur.every(p=>hypot(p.x-x,p.z-z)>.11)){isi(x,y,z,i);i++}}}
    taruh(tegak?15:22,y=>y>LAUT+.08&&y<LAUT+.34,(x,y,z,i)=>r.di({x,y:y-.01,z,s:.75+.5*acak()},q=>q.pasang('kayuGelap',tabung(.014,.011,.06,{sisi:6,r:0})).pasang('mainan',bubut([[0,0],[.062,0],[0,.13]],{sisi:8}),{y:.045,warna:i%3?'#3f9a55':'#57b060'}).pasang('mainan',bubut([[0,0],[.046,0],[0,.1]],{sisi:8}),{y:.105,warna:i%3?'#4cab60':'#68c06e'})))
    for(const [u,z,w,ry] of [[.02,-.28,'#e2553d',.3],[.1,-.4,'#f0a030',-.2],[.06,.1,'#3f83cf',.5]]){const x=u*L;r.di({x,y:tinggi(x,z)-.015,z,ry},q=>q.pasang('mainan',kotak(.13,.095,.11,{r:.008}),{warna:'#fff3dc'}).pasang('mainan',pahat([[-.085,0],[.085,0],[0,.075]],.13,{r:.005}),{y:.09,warna:w}).pasang('mainan',kotak(.03,.05,.01,{r:0}),{z:.056,warna:'#7a4a2c'}))}
    for(let i=0;i<5;i++){const x=(-.1-.02*i)*L,z=-.5+.07*i;r.pasang('batu',batu(.035+.02*acak(),{biji:i+3,rincian:1}),{x,y:max(.1,tinggi(x,z))-.01,z,warna:'#b9a99a'})}
  },{},W)
  const perahu=P.rakit(r=>r.pasang('mainan',bubut(lengkungProfil([[0,0],[.05,.005],[.075,.035],[.08,.055]],8),{sisi:16}),{sx:1.5,warna:'#e2553d'}).pasang('kayu',tabung(.005,.005,.19,{sisi:6,r:0}),{y:.03}).pasang('mainan',pahat([[.008,0],[.09,0],[.008,.14]],.008,{r:.001}),{y:.07,warna:'#fffaf0'}).pasang('mainan',pahat([[-.008,0],[-.055,0],[-.008,.11]],.008,{r:.001}),{y:.07,warna:'#ffd75e'}),{},W)

  // --- Kotak kaca, langit-langit lukis di belakang, dan rangka kuningan. ---
  P.rakit(r=>{
    r.pasang('kayu',kotak(L+.12,ALAS-.02,DL+.12,{r:.03}),{y:-ALAS,warna:'#b0703a'}).pasang('kayuGelap',kotak(L+.18,.035,DL+.18,{r:.012}),{y:-.03,warna:'#74452a'}).pasang('kayuGelap',kotak(L+.18,.035,DL+.18,{r:.012}),{y:-ALAS+.01,warna:'#74452a'})
    for(const x of [-1,1])for(const z of [-1,1])r.pasang('kuningan',tabung(.022,.022,H,{sisi:10,r:0}),{x:x*L/2,z:z*DL/2}).pasang('kuningan',bola(.036,{sisi:12}),{x:x*L/2,y:H-.01,z:z*DL/2})
    for(const s of [-1,1])r.pasang('kuningan',kotak(L,.03,.03,{r:.01}),{y:H-.03,z:s*DL/2}).pasang('kuningan',kotak(.03,.03,DL,{r:.01}),{x:s*L/2,y:H-.03})
    r.pasang('kayuGelap',kotak(L+.02,H-.03,.03,{r:.008}),{z:-DL/2-.03,warna:'#8a5a38'})
  },{},W)
  P.rakit(r=>r.pasang('kaca',kotak(L-.04,H-.04,.012,{r:0}),{z:DL/2,bahan:{kaca:[.025,.3]}}).pasang('kaca',kotak(.012,H-.04,DL-.04,{r:0}),{x:-L/2,bahan:{kaca:[.025,.3]}}).pasang('kaca',kotak(.012,H-.04,DL-.04,{r:0}),{x:L/2,bahan:{kaca:[.025,.3]}}),{},W).traverse(m=>{m.castShadow=false;if(m.isMesh)m.renderOrder=9})
  const biasV='varying vec2 vUv;varying vec3 vL;void main(){vUv=uv;vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
  const langit=new ShaderMaterial({toneMapped:false,uniforms:{uM:{value:0},uT:{value:1},uWaktu:M.U.uWaktu},vertexShader:biasV,
    fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vL;uniform float uM,uT,uWaktu;${derauGLSL}void main(){float y=vUv.y;vec3 c=mix(vec3(.62,.86,.96),vec3(.16,.5,.84),smoothstep(.1,1.,y));c=mix(c*.72+vec3(.02,.03,.08),c,uT);vec3 d=mix(vec3(.66,.73,.8),vec3(.42,.5,.61),y);c=mix(c,d,uM);
      float q=fb(vec2(vL.x*.22+uWaktu*.004,vL.y*.5),vec2(5.),4);c=mix(c,mix(vec3(1.),vec3(.6,.66,.74),uM),smoothstep(.56,.74,q)*.45*smoothstep(.25,.6,y));gl_FragColor=vec4(c,1.);}`})
  const lembar=(g,b,x,y,z,urut=0)=>{const m=new Mesh(g,b);m.position.set(x,y,z);m.renderOrder=urut;m.userData.tanpaPeta=true;W.add(m);M.simpanBuang(()=>b.dispose());return m}
  lembar(new PlaneGeometry(L-.03,H-.03),langit,0,H/2,-DL/2-.008)

  // --- Laut dan sungai. ---
  const laut=cairan(P,{l:L-.07,d:DL-.07,tinggi:LAUT,warna:'#0c78c2',muka:'#3fb4de',alfa:.9,induk:W})
  const RS=6,sungai=(()=>{
    const p=[],uv=[],ix=[],t=new Vector3()
    for(let i=0;i<=NS;i++){const a=alur[max(0,i-1)],b=alur[min(NS,i+1)];t.subVectors(b,a).setY(0).normalize();const l=.042+.04*i/NS;for(let j=0;j<=RS;j++){const k=j/RS*2-1;p.push(alur[i].x-t.z*l*k,alur[i].y+.006+.02*k*k,alur[i].z+t.x*l*k);uv.push(k,i/NS)}if(i<NS)for(let j=0;j<RS;j++){const q=i*(RS+1)+j;ix.push(q,q+1,q+RS+1,q+1,q+RS+2,q+RS+1)}}
    const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix)
    const b=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,side:DoubleSide,uniforms:{uA:{value:0},uB:{value:0},uJ:{value:0}},vertexShader:biasV,
      fragmentShader:`precision highp float;varying vec2 vUv;uniform float uA,uB,uJ;${derauGLSL}void main(){float v=vUv.y,banjir=smoothstep(uA,uA-.07,v)*smoothstep(uB-.07,uB,v),l=mix(.42,1.,banjir),s=abs(vUv.x)/l;if(s>1.)discard;
        float q=fb(vec2(vUv.x*.35,v*2.2-uJ),vec2(6.,8.),3),buih=smoothstep(.56,.66,q)*(.35+.65*banjir)+.9*banjir*smoothstep(uA-.1,uA-.02,v)*step(uA,1.02)+.35*smoothstep(.72,1.,s)*banjir;
        gl_FragColor=vec4(mix(mix(vec3(.16,.56,.8),vec3(.1,.5,.86),banjir),vec3(.93,.99,1.),clamp(buih,0.,1.)),(.8+.2*banjir)*smoothstep(1.,.8,s));}`})
    lembar(g,b,0,0,0,4);return b.uniforms
  })()

  // --- Matahari di lengan kuningan, sinarnya, dan pelangi. ---
  const SX=-L*.36,SY=H-.36,SZ=.3
  P.rakit(r=>r.pasang('kuningan',tali([[-L/2,H-.02,DL/2],[-L/2+.06,H+.03,DL/2-.05],[SX,H-.01,SZ+.04],[SX,SY+.18,SZ]],{r:.016,sisi:8,ruas:26})),{},W)
  const sumber=(w,p)=>({warna:w,bahan:{unik:true,pancar:p,terang:1,kasar:.5}}),surya=P.rakit(r=>r.pasang('polos',bola(.17,{sisi:30}).translate(0,-.17,0),sumber('#ffd34d','#ffb52a')),{x:SX,y:SY,z:SZ},W),jari=P.rakit(r=>{for(let i=0;i<12;i++)r.pasang('polos',pahat([[-.028,0],[.028,0],[0,i%2?.075:.115]],.03,{r:.006}).translate(0,.2,0),{rz:TAU*i/12,...sumber('#ffb733','#ff9a1e')})},{},surya)
  const bahanSurya=[];surya.traverse(m=>{if(m.isMesh){m.castShadow=false;bahanSurya.push([m.material,m.material.color.clone()])}})
  const pijar=cahaya(P,[SX,SY,SZ+.1],.7,{warna:'#ffc45a',kuat:.7,induk:W})
  const sorot=(()=>{const a=new Vector3(SX,SY,SZ),b=new Vector3(-.25*L,LAUT,-.02),l=a.distanceTo(b),m=new Mesh(new CylinderGeometry(.5*(L/2.3),.1,l,30,1,true).translate(0,l/2,0),M.pendar({warna:'#ffcf6a',kuat:0,pola:'kerucut'}));m.position.copy(a);m.quaternion.setFromUnitVectors(new Vector3(0,1,0),b.sub(a).normalize());m.renderOrder=8;m.userData.tanpaPeta=true;W.add(m);return m.material.uniforms.uKuat})()
  const PR=tegak?1.03:P.rendah?.98:1.22,PX=tegak?-.03*L:-.13*L,bianglala=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{uK:{value:0},uR:{value:PR},uC:{value:pita7.map(w=>new Color(w))},uWaktu:M.U.uWaktu},vertexShader:biasV,
    fragmentShader:`precision highp float;varying vec3 vL;uniform float uK,uR,uWaktu;uniform vec3 uC[7];void main(){float r=length(vL.xy),k=(uR-r)/(uR*.24);if(k<0.||k>1.)discard;float f=clamp(k*7.-.5,0.,5.999);vec3 c=uC[0];for(int i=0;i<6;i++)c=mix(c,uC[i+1],smoothstep(.25,.75,f-float(i)));
      float a=atan(vL.y,-vL.x)/3.14159,muncul=smoothstep(a-.02,a+.25,uK*1.27);gl_FragColor=vec4(c*1.12+.05*sin(a*26.-uWaktu*2.),muncul*min(1.,uK*1.5)*.84*smoothstep(0.,.09,k)*smoothstep(1.,.91,k)*smoothstep(0.,.07,a)*smoothstep(1.,.93,a));}`})
  const busur=lembar(new RingGeometry(PR*.74,PR,72,1,0,PI),bianglala,PX,LAUT+.06,-DL/2+.05,3)

  // --- Awan dari gumpalan, uap yang naik, hujan, dan kepingan dingin. ---
  const AZ=-.06,gA=P.rakit(()=>{},{y:A,z:AZ},W),sentuhAwan=new Mesh(bola(1,{sisi:10}).translate(0,-1,0),M.bahan('polos'));sentuhAwan.scale.set(.5,.26,.3);sentuhAwan.visible=false;gA.add(sentuhAwan)
  const gumpal=[];for(const [n,y,r,l,w] of [[7,-.1,.2,.5,.72],[6,.05,.27,.38,.9],[4,.23,.25,.2,1]])for(let i=0;i<n;i++)gumpal.push({w,x:(n>1?i/(n-1)*2-1:0)*l,y:y+(acak()-.5)*.05,z:(w-.9)*.5+(acak()-.5)*.12,r:r*(.85+.35*acak())*(1-.22*abs(i/(n-1)*2-1)),f:acak()*9,l:.5+acak()})
  // Awan tumbuh dari tengah ke pinggir.
  ;[...gumpal].sort((a,b)=>hypot(a.x,a.y*1.6)-hypot(b.x,b.y*1.6)).forEach((q,i)=>{q.u=i})
  const awan=kepulan(P,{n:gumpal.length,diam:true,warna:'#ffffff',teduh:'#86a9c6',alfa:1,induk:gA,urut:7,kusut:.34})
  const uap=kepulan(P,{n:30,warna:'#ffffff',teduh:'#dbeaf2',alfa:.42,tumbuh:2.6,induk:W,urut:6,lahir(b,a){Object.assign(b,{x:(-.46+a()*.34)*L,y:LAUT+.03,z:(a()-.5)*DL*.7,vx:.05,vy:.34+.2*a(),vz:0,umur:2.1,besar:.07+.05*a()})},hidup(b,dt){b.vx+=(z.x-b.x)*dt*.35}})
  const NB=44,butir=banyak(P,{n:NB,bentuk:bola(.021,{sisi:8}).translate(0,-.021,0),bahan:'polos',warna:'#bfeaff',kasar:.1,pancar:'#6fcdf5',terang:.6,induk:W}),B=Array.from({length:NB},()=>({a:false,x:0,y:0,z:0,v:0,f:0,t:0}))
  const NH=90,hujan=banyak(P,{n:NH,bentuk:bola(.013,{sisi:7,pipih:3}).translate(0,-.039,0),bahan:'polos',warna:'#8fd3f7',kasar:.1,pancar:'#4fb4ec',terang:.5,induk:W}),T=Array.from({length:NH},()=>({a:false,x:0,y:0,z:0,v:0,t:0,d:0}))
  const keping=banyak(P,{n:12,bentuk:pahat([0,1,2,3,4,5].flatMap(i=>{const a=TAU*i/6,b=a+TAU/12;return [[.05*cos(a-.12),.05*sin(a-.12)],[.05*cos(a+.12),.05*sin(a+.12)],[.016*cos(b),.016*sin(b)]]}),.01,{r:.002}),bahan:'polos',warna:'#e8f8ff',pancar:'#8fd8ff',terang:.7,induk:W})
  const kabutDingin=kepulan(P,{n:14,warna:'#cfeeff',teduh:'#8fc4e6',alfa:.5,tumbuh:2.2,induk:W,urut:8,lahir(b,a){const t=a()*TAU;Object.assign(b,{x:z.x+.55*cos(t),y:A+.1+.2*sin(t),z:AZ+.25,vx:-.3*cos(t),vy:-.12*sin(t),vz:0,umur:1.3,besar:.1})}})

  // --- Keadaan. Air di laut, awan, dan sungai dihitung dari jumlah yang sama. ---
  const X0=-.06*L,KIRI=-.34*L,KANAN=.33*L
  const z={x:X0,ke:X0,vx:0,awan:.16,isi:null,panas:false,lama:0,surya:true,terang:1,dingin:0,keping:0,hujan:0,gelap:0,pelangi:0,A:0,B:0,sampai:0,jeda:0,uap:0,misi:-1,mulai:0,pulih:0}
  const aturSurya=ya=>{z.surya=ya;P.atur('surya',{nilai:ya})}
  const diGunung=()=>abs(z.x-GX)<.17*L&&z.x>.1*L
  P.seret(gA,{benda:'awan',bidang:'layar',jangkau:80,batas:p=>{p.x=jepit(p.x,KIRI,KANAN);return p},gerak(p){if(abs(p.x-z.ke)>.12)P.main('angin',{kuat:.16,laju:1.3});z.ke=p.x},lepas(){}})
  const bekukan=()=>{z.dingin=1;z.keping=1.9;kabutDingin.letus(9);P.main('angin',{kuat:.3,laju:1.5});toleh(P,dunia(z.x,A,0))}
  // Tanda paling sedikit 58 piksel dari pusat benda supaya sentuhan tidak tertarik ke tombolnya.
  const pos=(p,dx=0,jarak=.3)=>{const s=M.canvas.clientHeight/2/Math.tan(M.kamera.fov*PI/360)/M.kamera.position.distanceTo(p),j=max(58/s,jarak);return new Vector3(p.x+j*dx,p.y+j*sqrt(1-dx*dx),p.z)}
  const awanDi=()=>dunia(z.x,A+.04,AZ)
  const aturMisi=()=>{const m=z.misi=P.misi;P.atur('dingin',{sembunyi:m<1});P.atur('surya',{sembunyi:m<2})}

  return {
    bunyi:['angin','hujan','alir','didih','plup'],
    kendali:[
      {kode:'panas',jenis:'tahan',nama:'Panas',ikon:'api',warna:'#ef7a2c',ubah:ya=>{z.panas=ya}},
      {kode:'dingin',jenis:'tekan',nama:'Dingin',ikon:'dingin',warna:'#3f9be0',ubah:bekukan},
      {kode:'surya',jenis:'sakelar',nama:'Matahari',ikon:'matahari',nilai:true,warna:'#f0a91e',ubah:ya=>{z.surya=ya}}],
    benda:{
      matahari:{g:surya,titik:dunia(SX,SY,SZ),pin:()=>pos(dunia(SX,SY,SZ),.6,.36),r:.46,angkat:6,
        // Pasir hangat menaikkan udara, udara sejuk mengisi tempatnya: angin berputar.
        lensa(K){K.latar('#bfe7fa','#eaf6f2')
          K.rakit(r=>r.pasang('mainan',kotak(1.1,.5,.5,{r:.06,ruas:2}),{x:-.55,y:-1.12,...K.nyala('#f6c76a',.25)}).pasang('mainan',kotak(1.1,.5,.5,{r:.06,ruas:2}),{x:.55,y:-1.14,...K.nyala('#2f8fd0',.25)}).pasang('kayuGelap',tabung(.014,.014,.5,{sisi:8}),{x:.04,y:-.64,z:.2}))
          const s=K.rakit(r=>{r.pasang('mainan',bola(.17,{sisi:24}).translate(0,-.17,0),K.nyala('#ffce3a',.7));for(let i=0;i<10;i++)r.pasang('mainan',pahat([[-.03,0],[.03,0],[0,.09]],.03,{r:.005}).translate(0,.2,0),{rz:TAU*i/10,...K.nyala('#ffab2a',.7)})},{x:-.55,y:.6,z:-.1})
          for(let i=0;i<3;i++)K.pendar(-.75+i*.22,-.55,.2,.24,{warna:'#ffb04a',kuat:.55})
          // Panjinya berkibar ke arah pasir, tempat udara dingin pergi.
          const panji=K.rakit(r=>r.pasang('mainan',pahat([[0,-.07],[-.3,0],[0,.07]],.02,{r:.004}),K.nyala('#e2553d',.35)),{x:.04,y:-.22,z:.2})
          const putar=(b,dt,t,i)=>{b.a=(b.a+dt*.62*b.v)%1;const a=b.a*TAU,x=-.62*cos(a)*b.j,y=.08+.5*sin(a)*b.j;b.x=x;b.y=y;b.z=.05+.03*sin(t+i);return lunak(.1,.55,b.y+.5)*lunak(.55,-.25,b.x)}
          const mula=(b,i,a)=>{b.a=a();b.v=.8+.4*a();b.j=.62+.48*a()}
          K.butir({n:46,r:.045,warna:'#ff8a3c',terang:.5,mula,gerak(b,dt,t,i){putar(b,dt,t,i);b.s=lunak(.5,-.35,b.x)}})
          K.butir({n:46,r:.045,warna:'#3f9fe6',terang:.45,mula(b,i,a){mula(b,i,a)},gerak(b,dt,t,i){putar(b,dt,t,i);b.s=lunak(-.35,.5,b.x)}})
          K.tiap((dt,t)=>{s.rotation.z=t*.25;panji.rotation.y=.35*sin(t*6);panji.scale.x=1+.06*sin(t*9)})}},
      laut:{titik:()=>dunia(-.28*L,LAUT,.1),pin:()=>dunia(-.36*L,LAUT,DL/2-.1),r:.6,angkat:16,
        // Butir yang paling cepat lepas dari permukaan dan terbang.
        lensa(K){K.latar('#eaf8fe','#3f9fd0');const muka=-.05
          K.butir({n:74,r:.075,sisi:14,warna:'#2f93d4',terang:.3,mula(b,i,a){b.x=(a()-.5)*1.9;b.y=campur(-.98,muka-.08,sqrt(a()));b.z=(a()-.5)*.3;b.f=a()*TAU;b.v=.16+.16*a()},gerak(b,dt,t,i){b.f+=sin(t*1.7+i*3)*dt*4;b.x+=cos(b.f)*b.v*dt;b.y+=sin(b.f)*b.v*dt;const m=muka-.05+.025*sin(b.x*6+t*2);if(b.y>m)b.y=m;if(b.y<-1)b.y=-1;b.x=jepit(b.x,-.98,.98)}})
          K.butir({n:13,r:.075,sisi:14,warna:'#ff8f3a',terang:.55,mula(b,i,a){b.t=a()*4;b.x=(a()-.5)*1.3;b.x0=b.x;b.g=a()*TAU;b.y=-.5},gerak(b,dt,t,i){b.t+=dt*.9;if(b.t>4){b.t=0;b.x0=(K.acak()-.5)*1.3;b.g=K.acak()*TAU}
            const k=b.t;b.z=.12;if(k<1.5){b.s=lunak(0,.4,k);b.x=b.x0+.07*sin(t*17+b.g);b.y=campur(-.55,muka-.03,lunak(.2,1.5,k))+.05*cos(t*19+b.g)}else{const u=k-1.5;b.x=b.x0+.2*sin(u*1.5+b.g)-.2*sin(b.g);b.y=muka+u*.5;b.s=lunak(2.5,2.1,u)}}})
          for(let i=0;i<4;i++)K.pendar(-.6+i*.4,muka,-.1,.3,{warna:'#ffc46a',kuat:.35})}},
      awan:{g:null,seret:true,titik:awanDi,ikut:true,pin:()=>P.rendah?pos(awanDi(),.99,.42):pos(awanDi(),-.45,.34),r:.62,angkat:6,
        // Uap menempel pada debu halus, lalu tumbuh menjadi titik air.
        lensa(K){K.latar('#f2f8fc','#a9c8dc')
          const inti=[[-.48,.38],[.42,.46],[.02,-.02],[-.52,-.42],[.5,-.36]],isi=[.0,.2,.4,.6,.8]
          const debu=K.butir({n:5,r:.1,bentuk:batu(.085,{biji:5,rincian:1}).translate(0,-.06,0),warna:'#8a6a4c',terang:.2,mula(b,i){[b.x,b.y]=inti[i];b.z=.0},gerak(b,dt,t,i){b.rz+=dt*.4;b.ry+=dt*.3;b.x=inti[i][0]+.02*sin(t+i*2);b.y=inti[i][1]+.02*cos(t*1.2+i)}})
          const tetes=inti.map(([x,y])=>K.rakit(r=>r.pasang('kaca',bola(.25,{sisi:26}).translate(0,-.25,0),{warna:'#4fb0e6',bahan:{kaca:[.45,.98],pancar:'#3f9fdc',terang:.35}}),{x,y,z:.05}))
          K.butir({n:60,r:.032,sisi:9,warna:'#2f93d4',terang:.4,mula(b,i,a){b.i=i%5;b.a=a()*TAU;b.d=.3+a()*.7;b.v=.18+.2*a();b.z=.12},gerak(b,dt,t){b.d-=b.v*dt;b.a+=dt*.5;const r=.06+.19*isi[b.i];if(b.d<r){b.d=.62+.3*K.acak();b.a=K.acak()*TAU}b.x=inti[b.i][0]+b.d*cos(b.a);b.y=inti[b.i][1]+b.d*sin(b.a);b.s=lunak(.95,.6,b.d)}})
          K.tiap((dt,t)=>tetes.forEach((g,i)=>{const k=(t*.11+i*.2)%1;isi[i]=lunak(0,.75,k)*(1-lunak(.93,1,k));g.scale.setScalar(max(.02,.3+.75*isi[i])*(isi[i]<.02?isi[i]*50:1)+.001);g.position.x=debu.isi[i].x;g.position.y=debu.isi[i].y}))}},
      hujan:{titik:()=>dunia(z.x,(A+LAUT)/2+.05,.05),ikut:true,pin:()=>dunia(z.x+(z.x>0?-.34:.34),campur(LAUT,A,.52),.2),r:.56,jika:()=>z.hujan>.3,
        // Ujung lancipnya masuk ke dalam: tetes kecil selalu kembali membulat.
        lensa(K){K.latar('#d3e6f0','#7fa9c2');const biru={warna:'#3aa4e4',bahan:{pancar:'#2f8fd0',terang:.35,kasar:.12}}
          const tetes=[[0,-.1,.34],[-.58,.34,.17],[.56,.38,.2]].map(([x,y,r],i)=>{const g=K.rakit(q=>q.pasang('mainan',bola(r,{sisi:30}).translate(0,-r,0),biru).pasang('mainan',bola(r*.2,{sisi:12}).translate(0,-r*.2,0),{x:-r*.36,y:r*.42,z:r*.78,...K.nyala('#ffffff',.7)}),{x,y}),u=K.rakit(q=>q.pasang('mainan',bubut(lengkungProfil([[r*.86,0],[r*.55,r*.5],[r*.2,r*1.05],[0,r*1.45]],12),{sisi:26}),biru),{y:r*.5},g);return {g,u,x,y,f:i*1.7}})
          K.butir({n:30,r:.016,bentuk:tabung(.011,.011,.3,{sisi:6,r:0}).translate(0,-.15,0),warna:'#f4fbff',terang:.5,mula(b,i,a){b.x=(a()-.5)*1.9;b.y=(a()-.5)*2;b.z=-.3;b.v=1.3+a()},gerak(b,dt){b.y+=b.v*dt;if(b.y>1.05)b.y=-1.05}})
          K.tiap((dt,t)=>{for(const q of tetes){const k=(t*.32+q.f*.35)%1,l=1-lunak(.16,.34,k)+lunak(.94,1,k),g=k>.3&&k<.75?sin((k-.3)*62)*exp(-(k-.3)*9)*.14:0;q.u.scale.set(1,max(.02,l),1);q.u.visible=l>.03;q.g.scale.set(1+g,1-g,1+g);q.g.position.y=q.y+.03*sin(t*2+q.f)}})}},
      sungai:{titik:()=>dunia(.06*L,LAUT+.1,.28),pin:()=>dunia(.1*L,LAUT+.06,.5),r:.5,angkat:26,
        // Irisan tanah: air meresap di sela butir, terkumpul di bawah, lalu muncul di sumur.
        lensa(K){K.latar('#bfe6fa','#9c7247');const muka=.42,air=-.38
          K.rakit(r=>{
            r.pasang('mainan',pahat([[-1.1,-1.1],[1.1,-1.1],[1.1,muka],[.1,muka],[-.05,muka-.16],[-.55,muka-.16],[-.7,muka],[-1.1,muka]],.1,{r:.01}),{z:-.25,...K.nyala('#b58452',.12)})
            r.pasang('mainan',pahat([[.1,muka],[1.1,muka],[1.1,muka+.07],[.08,muka+.07]],.3,{r:.01}),{z:-.1,...K.nyala('#7cc25a',.2)}).pasang('mainan',pahat([[-1.1,muka],[-.7,muka],[-.68,muka+.07],[-1.1,muka+.07]],.3,{r:.01}),{z:-.1,...K.nyala('#7cc25a',.2)})
            r.pasang('mainan',pahat([[-.68,muka-.02],[-.55,muka-.15],[-.05,muka-.15],[.08,muka-.02]],.2,{r:.01}),{z:-.05,...K.nyala('#2f9be0',.4)}).pasang('mainan',kotak(2.2,.72,.06,{r:0}),{y:air-.72,z:-.2,...K.nyala('#3f93cf',.25)})
            for(const s of [-1,1])r.pasang('mainan',kotak(.05,1.05,.2,{r:.01}),{x:.56+s*.15,y:-.52,z:.05,...K.nyala('#d9d2c4',.2)})
            r.pasang('mainan',kotak(.26,.34,.1,{r:0}),{x:.56,y:-.5,z:.0,...K.nyala('#2f9be0',.45)}).pasang('mainan',kotak(.26,.7,.06,{r:0}),{x:.56,y:-.17,z:-.05,...K.nyala('#5a4030',.05)})
            r.pasang('kayu',kotak(.5,.05,.2,{r:.01}),{x:.56,y:.84,z:.05}).pasang('kayu',kotak(.04,.34,.06,{r:.01}),{x:.38,y:.5,z:.05}).pasang('kayu',kotak(.04,.34,.06,{r:.01}),{x:.74,y:.5,z:.05})
          })
          const g=[];for(let j=0;j<9;j++)for(let i=0;i<14;i++){const x=-1.02+i*.158+(j&1)*.079,y=.2-j*.152;if(hypot(x,y)<1.05&&abs(x-.56)>.24)g.push([x+(K.acak()-.5)*.03,y+(K.acak()-.5)*.03])}
          K.butir({n:g.length,r:.055,sisi:9,warna:'#d9aa6c',terang:.1,mula(b,i,a){[b.x,b.y]=g[i];b.z=-.06;b.s=.8+.45*a();b.warna=['#d9aa6c','#c4925a','#e6c48e'][(a()*3)|0]}})
          K.butir({n:46,r:.032,sisi:9,warna:'#38a8ee',terang:.6,mula(b,i,a){b.f=a()*9;b.x=-.6+a()*.6;b.y=.3-a()*.9;b.v=.14+.1*a();b.z=.06},gerak(b,dt,t){if(b.y>air)b.y-=b.v*dt;else{b.y=air-.02-.35*((b.f*7)%1);b.x+=dt*.16}if(b.y<=air)b.x+=dt*.1;else b.x+=.16*sin(b.y*34+b.f)*dt;if(b.x>.42){b.x=-.6+K.acak()*.55;b.y=.27}}})}},
      pelangi:{titik:()=>dunia(PX,LAUT+PR*.52,-DL/2),pin:()=>dunia(PX-PR*.62,LAUT+.06+PR*.62,-DL/2+.05),r:PR*.74,jika:()=>z.pelangi>.5,angkat:7,
        // Sinar putih membelok saat masuk titik air, memantul di belakang, lalu keluar terurai.
        lensa(K){K.latar('#43607f','#22384f')
          K.rakit(r=>r.pasang('kaca',bola(.52,{sisi:36}).translate(0,-.52,0),{warna:'#bfe8fb',bahan:{kaca:[.22,.95],pancar:'#5fb4e0',terang:.22}}),{x:.22,y:.06,z:-.1})
          const ruas=(a,b,l,w,t=.6)=>K.rakit(r=>r.pasang('mainan',kotak(hypot(b[0]-a[0],b[1]-a[1]),l,.02,{r:0}).translate(hypot(b[0]-a[0],b[1]-a[1])/2,-l/2,0),K.nyala(w,t)),{x:a[0],y:a[1],z:.02,rz:Math.atan2(b[1]-a[1],b[0]-a[0])})
          const masuk=[-.1,.44],jalan=[]
          ruas([-1.05,.62],masuk,.05,'#ffffff',1)
          // Merah keluar paling bawah, ungu paling atas; sebarannya diperbesar supaya terlihat.
          ;['#ff4a3c','#ff962e','#ffe14a','#4fd06a','#45a8ff','#b06aff'].forEach((w,i)=>{const k=i/5-.5,b=[.7+.03*k,.16-.16*k],c=[.02-.16*k,-.38-.03*k],d=[-1.0,-.72+.5*(k+.5)];ruas(masuk,b,.02,w);ruas(b,c,.02,w);ruas(c,d,.034,w,.85);jalan.push([[-1.05,.62],masuk,b,c,d])})
          const p=[0,0],di=(q,k)=>{const l=q.slice(1).map((v,i)=>hypot(v[0]-q[i][0],v[1]-q[i][1])),s=l.reduce((a,b)=>a+b);let d=k*s,i=0;while(d>l[i]&&i<3)d-=l[i++];p[0]=campur(q[i][0],q[i+1][0],d/l[i]);p[1]=campur(q[i][1],q[i+1][1],d/l[i]);return p}
          const J=jalan.map(q=>Array.from({length:61},(_,i)=>[...di(q,i/60)]))
          K.butir({n:24,r:.034,sisi:10,warna:'#ffffff',terang:1,mula(b,i){b.q=J[i%6];b.k=((i/6)|0)/4;b.z=.06},gerak(b,dt){b.k=(b.k+dt*.16)%1;const u=b.k*60,i=min(59,u|0),f=u-i;b.x=campur(b.q[i][0],b.q[i+1][0],f);b.y=campur(b.q[i][1],b.q[i+1][1],f)}})
          K.pendar(masuk[0],masuk[1],.1,.16,{warna:'#ffffff',kuat:.7})}}},
    misi:[
      {siap(){z.mulai=M.waktu;if(z.awan>.4)z.isi=.16;aturSurya(true)},cek:()=>z.awan>.93,langkah:()=>({tahan:'panas',lama:1500}),titik:()=>dunia(z.x,A,0)},
      {siap(){z.mulai=M.waktu;z.dingin=0;z.sampai=0;if(z.awan<.75)z.isi=.9;if(z.x>0)z.ke=X0;aturSurya(false)},cek:()=>z.sampai>.8&&diGunung(),
        langkah(){if(M.waktu-z.mulai<1.2)return null;if(!diGunung())return {seret:[awanDi(),dunia(GX,A+.04,AZ)]};if(z.awan<.25&&z.hujan<.1)return {tahan:'panas',lama:1200};return z.dingin<.3&&z.hujan<.1?{tekan:'dingin'}:null},titik:()=>dunia(GX,A,0)},
      {siap(){z.mulai=M.waktu;z.dingin=0;z.pulih=1;if(z.awan<.75)z.isi=.9;aturSurya(false)},cek:()=>z.pelangi>.93&&!z.pulih,
        langkah(){if(z.awan<.25&&z.hujan<.1&&z.isi===null)return {tahan:'panas',lama:1200};if(z.dingin<.3&&z.hujan<.1)return {tekan:'dingin'};return z.surya?null:{sakelar:'surya'}},titik:()=>dunia(PX,LAUT+PR,0)}],
    tiap(dt,t){
      if(P.misi!==z.misi)aturMisi()
      // Saat hujan atau pelangi sedang dilihat dari dekat, keduanya dijaga tetap ada.
      if(P.fokus==='hujan'||P.fokus==='pelangi'){if(z.dingin<.4)z.dingin=.5;if(z.awan<.5)z.awan=min(.5,z.awan+dt*.3);if(P.fokus==='pelangi'&&!z.surya)aturSurya(true)}
      const nyala=z.surya||z.panas,darat=lunak(-.02,.1,z.x/L)
      z.terang=dekati(z.terang,nyala?1:0,2.6,dt)
      z.lama=z.panas?z.lama+dt:0;z.uap=dekati(z.uap,z.panas?1:z.surya?.1:0,3,dt)
      if(z.isi!==null){z.awan=dekati(z.awan,z.isi,1.6,dt);if(abs(z.awan-z.isi)<.03)z.isi=null}
      if(z.lama>.7&&z.awan<1){z.isi=null;z.awan=min(1,z.awan+dt/5.2)}
      // Dingin menggabungkan titik air; hujan berhenti kalau awannya habis atau sudah hangat.
      z.dingin=max(0,z.dingin-dt*(z.hujan>.5?.115:.06))
      const turun=z.dingin>.2&&z.awan>.14?1:0
      z.gelap=dekati(z.gelap,turun?.9:z.awan*.22,1.5,dt);z.hujan=dekati(z.hujan,turun&&z.gelap>.5?1:0,turun?1.6:2.4,dt)
      if(z.hujan>.2&&z.isi===null)z.awan=max(.12,z.awan-dt*.05*z.hujan)
      z.pelangi=dekati(z.pelangi,z.hujan>.45&&z.terang>.6?1.02:0,z.hujan>.45&&z.terang>.6?.85:1.5,dt);if(z.pulih&&z.pelangi<.05&&z.hujan<.1)z.pulih=0
      if(z.pulih&&z.dingin>.5&&z.hujan<.3)z.pulih=0
      // Banjir kecil berjalan menuruni sungai, ekornya menyusul setelah hujan reda.
      const hd=z.hujan*darat;if(hd>.45)z.A=min(1.12,z.A+dt*.3);else if(z.A>0){z.B+=dt*.3;if(z.A<1.12)z.A+=dt*.3;if(z.B>=1.15)z.A=z.B=0}
      if(hd>.45&&z.B>0){z.B=max(0,z.B-dt*1.2)}
      z.sampai=z.A>1.05&&hd>.45?z.sampai+dt:0
      sungai.uA.value=z.A;sungai.uB.value=z.B;sungai.uJ.value=(t*.5)%8
      laut.atur({tinggi:LAUT+.02*(1-z.awan)+.006*min(1,z.A),gelora:.2+.5*z.uap+.35*z.hujan*(1-darat)})
      // Matahari.
      const k=z.terang,denyut=1+.05*sin(t*9)*z.uap;surya.scale.setScalar((.9+.1*k+.12*z.uap)*denyut);jari.rotation.z=t*(.12+.5*z.uap)*.5;jari.scale.setScalar(.72+.28*k+.16*z.uap)
      for(const [b,w] of bahanSurya){b.emissiveIntensity=.04+(.75+.35*z.uap)*k;b.color.copy(w).multiplyScalar(.42+.58*k)}
      pijar.atur({kuat:(.55+.4*z.uap)*k,r:.62+.2*z.uap});sorot.value=(.1*k+.55*z.uap)*(.9+.1*sin(t*5));langit.uniforms.uT.value=.35+.65*k;langit.uniforms.uM.value=z.gelap*(z.pelangi>.02?1-.45*min(1,z.pelangi):1)
      bianglala.uniforms.uK.value=min(1,z.pelangi);busur.visible=z.pelangi>.01
      // Awan mengikuti tangan dengan gumpalan yang tertinggal sedikit.
      const x0=z.x;z.x=dekati(z.x,z.ke,7,dt);z.vx=dekati(z.vx,(z.x-x0)/max(dt,1e-3),6,dt);gA.position.set(z.x,A+.02*sin(t*.9),AZ)
      const s=.42+.58*sqrt(z.awan)
      gumpal.forEach((q,i)=>{const b=awan.isi[i],g=lunak(0,.3,z.awan*2.4+.02-q.u*.06),w=campur(1,q.w,.55+.45*z.gelap);b.x=q.x*s*1.05-z.vx*.09*q.l+.014*sin(t*.7+q.f);b.y=q.y*s*(1-.25*z.gelap)+.012*sin(t*1.1+q.f*2);b.z=q.z;b.besar=max(.001,q.r*s*(.45+.55*g)*(1+.22*z.gelap)*(1+.035*sin(t*1.3+q.f)));b.a=g;b.warna.setRGB(w*campur(1,.36,z.gelap),w*campur(1.03,.42,z.gelap),min(1.1,w+.06)*campur(1.05,.53,z.gelap))})
      // Uap dan butir air yang naik ke awan.
      uap.deras(z.uap>.05?z.uap*13:0);z.jeda+=dt*z.uap*17
      let n=0
      for(const b of B){
        if(!b.a){if(z.jeda>=1&&z.uap>.05){z.jeda--;Object.assign(b,{a:true,x:(-.46+acak()*.36)*L,y:LAUT,z:(acak()-.5)*DL*.72,v:.1,f:acak()*9,t:0})}else continue}
        b.t+=dt;b.v=dekati(b.v,.72,2,dt);b.y+=b.v*dt;const m=jepit((b.y-LAUT)/(A-LAUT));b.x+=((z.x+.3*sin(b.f*5)-b.x)*m*2.4+.12*sin(t*3+b.f))*dt;b.z+=(AZ-b.z)*m*1.5*dt
        if(b.y>A-.08){b.a=false;continue}
        butir.atur(n++,{x:b.x,y:b.y,z:b.z,s:min(1,b.t*4)*lunak(1,.86,m)*(1+.15*sin(t*8+b.f))})
      }
      butir.mesh.count=n;butir.tuntas();if(z.jeda>2)z.jeda=0
      // Hujan: jatuh, lalu memipih sebentar di tanah atau di laut.
      n=0;let baru=z.hujan*dt*78
      for(const b of T){
        if(!b.a){if(acak()<baru){baru-=1;const r=sqrt(acak()),a=acak()*TAU;b.a=true;b.x=z.x+.46*s*r*cos(a);b.z=jepit(AZ+.3*r*sin(a),-DL/2+.08,DL/2-.08);b.y=A-.12;b.v=.6;b.t=0;b.d=max(LAUT,tinggi(b.x,b.z))+.012}else continue}
        if(!b.t){b.v=min(2.7,b.v+5*dt);b.y-=b.v*dt;if(b.y<=b.d){b.y=b.d;b.t=1e-3}hujan.atur(n++,{x:b.x,y:b.y+.02,z:b.z})}
        else{b.t+=dt;if(b.t>.16){b.a=false;continue}const q=b.t/.16;hujan.atur(n++,{x:b.x,y:b.d,z:b.z,sx:(1+2.6*q)*(1-q*.5),sz:(1+2.6*q)*(1-q*.5),sy:.2*(1-q)})}
      }
      hujan.mesh.count=n;hujan.tuntas()
      // Kepingan dingin berputar mengelilingi awan.
      z.keping=max(0,z.keping-dt);keping.mesh.visible=z.keping>0
      if(z.keping>0){const k=1-z.keping/1.9;for(let i=0;i<12;i++){const a=TAU*i/12+k*3.2,j=campur(.78,.36,k);keping.atur(i,{x:z.x+j*cos(a),y:A+.06+j*.55*sin(a),z:AZ+.28+.06*sin(i*2),rz:t*2+i,s:sin(min(1,k*1.05)*PI)*(1+.4*(i%3))})}keping.tuntas()}
      perahu.position.set(-.3*L,LAUT+.012+.008*sin(t*1.7),.12);perahu.rotation.set(.05*sin(t*1.3),.5+.1*sin(t*.3),.07*sin(t*1.7))
      P.dengung('hujan',z.hujan>.3,{kuat:.4});P.dengung('alir',z.A>.5&&z.B<.6,{kuat:.25});P.dengung('didih',z.panas,{kuat:.16,laju:.8})
      if(z.panas&&(t%2.5)<dt)toleh(P,dunia(-.3*L,LAUT,.2));if(z.pelangi>.3&&(t%3)<dt)toleh(P,dunia(PX,LAUT+PR,-.4))
    }}
}
