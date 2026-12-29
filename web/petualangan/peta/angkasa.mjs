// Ruang di sekitar planet peta: langit bernebula ke segala arah, badan planet, selubung udaranya, garis edar,
// dan bulan. Satu matahari menerangi semuanya, jadi semua bayangan dan sisi malam searah.
import {AdditiveBlending,BackSide,BufferGeometry,CircleGeometry,Color,CustomBlending,DoubleSide,OneFactor,OneMinusSrcAlphaFactor,Float32BufferAttribute,Mesh,RingGeometry,ShaderMaterial,SphereGeometry,
  CatmullRomCurve3,InstancedMesh,Matrix4,Quaternion,Vector2,Vector3} from '../mesin/tiga.mjs'
import {derauGLSL} from '../mesin/lukis.mjs'
import {batu} from '../mesin/bentuk.mjs'

const w=c=>({value:new Color(c)})
const derau3=/* glsl */`
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*n3(p);t+=a;p=p*2.03+7.1;a*=.5;}return s/t;}`

/**
 * Langit penuh ke segala arah. Langit episode hanya melukis di atas cakrawala, sedangkan kamera peta
 * melihat ke bawah. Nebulanya dilukis sekali ke tekstur, bintangnya dihitung supaya tetap tajam.
 */
export function buatLatar(M,{gelap='#0a1034',dalam='#2b2470',nebula=['#c65a9a','#2f8fc4'],cahaya='#ffcf96'}={}){
  const {lukis,U}=M,L=lukis.ukuran*2,t=lukis.sasaran(L,L)
  lukis.gambar(lukis.layar(`precision highp float;varying vec2 vUv;${derauGLSL}
    void main(){
      vec2 u=vUv,b=vec2(fb(u,vec2(2,2),4),fb(u+.37,vec2(2,2),4))-.5;
      float a=fb(u+b*.4,vec2(2,2),6),c=fb(u+.5+b.yx*.55,vec2(3,3),6),s=1.-abs(fb(u+b*.6+.2,vec2(4,4),6)*2.-1.);
      gl_FragColor=vec4(a,c,s,fb(u+b*.3+.7,vec2(5,5),5));
    }`,{uBiji:{value:23.5}}),t)
  const u={...U,uPeta:{value:t.texture},uGelap:w(gelap),uDalam:w(dalam),uN1:w(nebula[0]),uN2:w(nebula[1]),uCahaya:w(cahaya),uPutar:{value:0}}
  const m=new ShaderMaterial({side:BackSide,depthWrite:false,depthTest:false,toneMapped:false,uniforms:u,
    vertexShader:'varying vec3 vA;void main(){vA=position;vec4 p=viewMatrix*vec4(position*400.,0.);gl_Position=projectionMatrix*vec4(p.xyz,1.);}',
    fragmentShader:`precision highp float;varying vec3 vA;uniform sampler2D uPeta;uniform vec3 uGelap,uDalam,uN1,uN2,uCahaya,uMatahari;uniform float uWaktu,uPutar;${derau3}
      float titik(vec3 d,float s,float batas,float besar){
        vec3 p=d*s,i=floor(p);float h=h3(i);if(h<batas)return 0.;
        float px=max(length(fwidth(d))*s,.001),r=length(fract(p)-.5-(vec3(h3(i+3.),h3(i+5.),h3(i+9.))-.5)*.4),k=(h-batas)/(1.-batas);
        return smoothstep(max(besar*(.5+.8*k*k),px*1.1),0.,r)*(.25+.95*k*k)*(.8+.2*sin(uWaktu*(.7+1.6*h3(i+1.))+h*90.));
      }
      void main(){
        vec3 d=normalize(vA);float cs=cos(uPutar),sn=sin(uPutar);d.xz=mat2(cs,sn,-sn,cs)*d.xz;
        // Kutub petanya di kiri dan kanan, jadi tidak ada bagian yang tertarik saat kamera melihat ke bawah.
        vec2 q=vec2(atan(d.y,-d.z),asin(clamp(d.x,-1.,1.)));
        vec4 n=texture2D(uPeta,q*.74+vec2(.36,.18)),h=texture2D(uPeta,q*2.3+.37);
        // Pitanya melintang miring tepat di arah pandang kamera peta.
        float j=dot(d,vec3(-.52,.655,-.548))+.05*(n.r-.5)*4.,pita=exp(-j*j*22.);
        float awan=n.r*.66+h.r*.34,a=smoothstep(.40,.66,awan),b=smoothstep(.42,.66,n.g*.62+h.g*.38),serat=pow(n.b,5.)*.55+pow(h.b,6.)*.45;
        vec3 c=mix(uGelap,uDalam,.10+.62*pita*(.35+.65*awan));
        c+=uN1*a*(.03+.30*pita)*(.22+1.1*serat);
        c+=uN2*b*(.03+.22*pita)*(.25+1.3*h.g*h.g);
        c+=(uN1*.5+uN2*.3+uCahaya*.45)*pow(a*b,1.6)*pita*pita*.34;
        // Lorong debu gelap memberi kedalaman di dalam pita.
        c*=1.-.72*smoothstep(.47,.66,n.a*.6+h.a*.4)*smoothstep(.1,.8,pita);
        float s=max(0.,dot(normalize(vA),uMatahari));
        c+=uCahaya*(pow(s,3.)*.16+pow(s,14.)*.5);
        float debu=.45+1.1*pita*(.5+awan);
        c+=titik(d,210.,.955,.17)*vec3(.95,.95,1.)*.55*debu+titik(d+2.,96.,.972,.11)*vec3(1.,.93,.84)*1.3*debu+titik(d+5.,47.,.985,.075)*vec3(.82,.9,1.)*2.6;
        gl_FragColor=vec4(c,1.);
      }`})
  const mesh=new Mesh(new SphereGeometry(1,24,16),m)
  mesh.frustumCulled=false;mesh.renderOrder=-99;mesh.matrixAutoUpdate=false;mesh.name='latar';mesh.userData.tanpaPeta=true
  M.adegan.add(mesh)
  M.simpanBuang(()=>{t.dispose();m.dispose()})
  const c=new Color()
  return {mesh,u,
    /** Warna nebula tiap planet. `k` mencampur ke warna baru sedikit demi sedikit. */
    warna(o={},k=1){for(const [n,x] of [['uGelap',o.gelap||gelap],['uDalam',o.dalam||dalam],['uN1',(o.nebula||nebula)[0]],['uN2',(o.nebula||nebula)[1]]])u[n].value.lerp(c.set(x),k)}}
}

// Kulit badan planet, dilukis sekali. rgb warna (akar), a tempat lampu di sisi malam.
const kulit={
  laut:`float t=f3(p*2.1+uAcak,6),r=f3(p*6.+uAcak,4);
    c=mix(uA,uB,smoothstep(.3,.62,t));float d=smoothstep(.6,.64,t+.05*(r-.5));c=mix(c,vec3(.42,.5,.26)*(.7+.6*r),d);c=mix(c,uB*1.5,smoothstep(.55,.6,t)*(1.-d));
    float aw=smoothstep(.5,.74,f3(p*vec3(2.4,5.,2.4)+vec3(t*1.7)+uAcak*2.,6));c=mix(c,uC,aw*.9);a=d*smoothstep(.55,.75,r);`,
  es:`float t=f3(p*2.+uAcak,6),r=abs(f3(p*3.6+uAcak*3.,5)-.5),y=p.y*7.+1.4*(t-.5);
    c=mix(uA,uB,t);c=mix(c,uC,.45*smoothstep(.2,.8,sin(y)*.5+.5));c=mix(c,uC*.7,smoothstep(.04,.0,r)*.8);c=mix(c,vec3(.95,.98,1.),smoothstep(.55,.8,f3(p*5.+4.,5))*.6);a=smoothstep(.7,.76,f3(p*9.,3));`,
  daratan:`float t=f3(p*2.3+uAcak,6),r=f3(p*8.+uAcak,4);
    float d=smoothstep(.44,.5,t+.06*(r-.5));c=mix(uB*(.7+.6*t),mix(uA,uA*vec3(1.5,1.25,.7),smoothstep(.55,.75,r)),d);
    float aw=smoothstep(.54,.76,f3(p*vec3(2.6,5.5,2.6)+vec3(t*1.6)+uAcak*2.,6));c=mix(c,uC,aw*.85);a=d*smoothstep(.58,.76,r);`,
  kristal:`float d=9.,e=9.,id=0.;vec3 q=p*4.2+uAcak+.5*f3(p*3.,3),j=floor(q);
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z),h=vec3(h3(j+o),h3(j+o+9.),h3(j+o+17.));float l=length(o+h-fract(q));if(l<d){e=d;d=l;id=h3(j+o+31.);}else e=min(e,l);}
    float t=f3(p*5.+uAcak,5);c=mix(uA,uB,id*.7+.3*t)*(.7+.6*t);c=mix(c,uC,smoothstep(.09,.0,e-d)*.75);a=smoothstep(.05,.0,e-d)*step(.55,id);`,
  gas:`float t=f3(vec3(p*3.)+uAcak,5);float y=p.y*uPita+1.5*(t-.5)+.4*(f3(p*9.+uAcak,3)-.5);
    float b=.5+.5*sin(y*3.14159);float g=smoothstep(.2,.8,f3(vec3(y*1.7,uAcak,2.),3));c=mix(mix(uA,uB,b),uC,g*.55);c*=.8+.4*t;a=smoothstep(.74,.8,f3(p*11.,3));`,
  malam:`float t=f3(p*2.+uAcak,6),r=abs(f3(p*2.6+vec3(t*1.4)+uAcak*3.,6)-.5);
    c=mix(uA,uB,smoothstep(.35,.7,t));c+=uC*smoothstep(.05,.0,r)*.55;float aw=smoothstep(.58,.8,f3(p*vec3(2.4,5.,2.4)+t+uAcak,6));c=mix(c,vec3(.2,.27,.42),aw*.6);a=smoothstep(.014,.0,r)*.8;`
}
export const jenisKulit=Object.keys(kulit)

export function lukisKulit(M,{jenis='laut',warna=['#0d4f86','#1f93b0','#f4fbff'],biji=1,pita=6}={},lebar=M.lukis.ukuran*2){
  const {lukis}=M,t=lukis.sasaran(lebar,lebar/2)
  lukis.gambar(lukis.layar(`precision highp float;varying vec2 vUv;${derau3}uniform vec3 uA,uB,uC;uniform float uAcak,uPita;
    void main(){float s=vUv.x*6.2831853,b=(vUv.y-.5)*3.14159265;vec3 p=vec3(-cos(s)*cos(b),sin(b),sin(s)*cos(b)),c=vec3(1);float a=0.;{${kulit[jenis]}}
    gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),a);}`,{uA:w(warna[0]),uB:w(warna[1]),uC:w(warna[2]),uAcak:{value:biji*2.37},uPita:{value:pita}}),t)
  M.simpanBuang(()=>t.dispose())
  return t
}

const badanV='varying vec3 vN,vP;varying vec2 vUv;void main(){vUv=uv;vN=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}'
const badanF=/* glsl */`precision highp float;varying vec3 vN,vP;varying vec2 vUv;uniform sampler2D uTex,uDerau;uniform vec3 uMatahari,uUdara,uLampu;uniform float uHidup,uTerang,uBibir;
  void main(){
    vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec4 t=texture2D(uTex,vUv);vec3 c=t.rgb*t.rgb;
    float l=dot(n,uMatahari),s=smoothstep(-.2,.7,l),f=pow(1.-max(0.,dot(n,v)),2.6);
    c=c*(s*1.55+.07)+uUdara*f*(.10+.95*smoothstep(-.35,.5,l));
    // Lampu kota di sisi malam bertambah banyak seiring cahaya yang ditemukan.
    c+=uLampu*t.a*smoothstep(.70,.82,texture2D(uDerau,vUv*vec2(22.,11.)).b)*smoothstep(.75,.2,s)*uHidup*4.;
    // Tepi piringan memberi bayangan lembut tepat di bawahnya.
    if(uBibir>0.)c*=1.-.3*smoothstep(-1.1,0.,vP.y);
    gl_FragColor=vec4(c*uTerang,1.);
  }`

/** Badan planet. `buka` memotong bagian atasnya setinggi pusat + turun untuk tempat diorama. */
export function buatBadan(M,{jari=9.84,turun=3.5,buka=true,udara='#8fd0ff',lampu='#ffbe6a',tekstur,rincian=[72,44]}){
  const u={...M.U,uTex:{value:tekstur},uUdara:w(udara),uLampu:w(lampu),uHidup:{value:0},uTerang:{value:1},uBibir:{value:buka?1:0}}
  const m=new ShaderMaterial({uniforms:u,vertexShader:badanV,fragmentShader:badanF,toneMapped:false}),a=buka?Math.acos(turun/jari):0
  const mesh=new Mesh(new SphereGeometry(jari,rincian[0],rincian[1],0,Math.PI*2,a,Math.PI-a),m)
  mesh.position.y=buka?-turun:0
  // Bagian dalam bola tidak boleh tercatat sebagai benda yang menembus air.
  mesh.name='badan planet';mesh.userData.tanpaTeduh=mesh.userData.tanpaPeta=true
  M.simpanBuang(()=>m.dispose())
  return {mesh,u}
}

/**
 * Selubung udara. Terangnya dihitung dari jarak terdekat garis pandang ke pusat planet, jadi garis tepi bolanya
 * utuh sampai di atas diorama, seperti bola kaca, dan paling terang di sisi matahari.
 */
export function buatUdara(M,{jari=9.84,turun=3.5,warna='#8fd0ff',tebal=.15,kuat=.9}={}){
  const u={...M.U,uUdara:w(warna),uPusat:{value:new Vector3(0,-turun,0)},uJari:{value:new Vector2(jari,jari*(1+tebal))},uKuat:{value:kuat}}
  const m=new ShaderMaterial({uniforms:u,side:BackSide,transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
    vertexShader:'varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying vec3 vP;uniform vec3 uUdara,uPusat,uMatahari;uniform vec2 uJari;uniform float uKuat;
      void main(){
        vec3 o=cameraPosition-uPusat,v=normalize(vP-cameraPosition);vec3 q=o-v*dot(o,v);float d=length(q);
        float a=d>uJari.x?pow(smoothstep(uJari.y,uJari.x,d),3.)*.72+pow(smoothstep(uJari.x+.32,uJari.x,d),2.)*.45:.34*exp((d-uJari.x)*1.1)+.66*exp((d-uJari.x)*5.);
        float s=.16+.95*smoothstep(-.55,.95,dot(q/max(d,.01),uMatahari));
        gl_FragColor=vec4(uUdara*a*s*uKuat,1.);
      }`})
  const mesh=new Mesh(new SphereGeometry(jari*(1+tebal),48,32),m)
  mesh.position.y=-turun;mesh.renderOrder=1;mesh.name='udara';mesh.userData.tanpaPeta=true
  // Lapisan 1 tidak ikut digambar di pantulan air.
  mesh.layers.set(1)
  M.simpanBuang(()=>m.dispose())
  return {mesh,u}
}

/** Air yang tumpah pelan di tepi piringan lalu menguap menjadi kabut. */
export function buatTumpahan(M,{muka=9.2,jari=9.84,turun=3.5,warna='#d5f1ff',panjang=1.7,kuat=.75}={}){
  const p=[],uv=[],idx=[],n=96,b=6
  for(let j=0;j<=b;j++)for(let i=0;i<=n;i++){
    const a=i/n*Math.PI*2,y=.02-panjang*(j/b)**1.25,r=j?Math.sqrt(Math.max(0,(jari+.06)**2-(turun+y)**2)):muka+.02
    p.push(r*Math.cos(a),y,r*Math.sin(a));uv.push(i/n,j/b)
  }
  for(let j=0;j<b;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx)
  const u={...M.U,uWarna:w(warna),uKuat:{value:kuat}}
  const m=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,
    vertexShader:'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vP;uniform sampler2D uDerau;uniform vec3 uWarna,uMatahari;uniform float uWaktu,uKuat;
      void main(){
        float t=uWaktu*.09;vec4 a=texture2D(uDerau,vec2(vUv.x*11.,vUv.y*.10-t*.5)),b=texture2D(uDerau,vec2(vUv.x*5.,vUv.y*.06-t*.3));
        float s=smoothstep(.36,.80,a.a*.6+b.a*.4),pudar=pow(1.-vUv.y,2.2),l=.55+.6*smoothstep(-.4,.8,dot(normalize(vec3(vP.x,2.,vP.z)),uMatahari));
        gl_FragColor=vec4(uWarna*l,clamp((.12+.88*s)*pudar+smoothstep(.10,.0,vUv.y)*.7,0.,1.)*uKuat);
      }`})
  const mesh=new Mesh(g,m)
  mesh.renderOrder=3;mesh.name='tumpahan';mesh.userData.tanpaPeta=true;mesh.layers.set(1)
  M.simpanBuang(()=>m.dispose())
  return {mesh,u}
}

/**
 * Lapisan tipis di atas air: laguna yang lebih terang di tengah, jalinan ombak bergaya, dan kilau matahari.
 * Riak halus air mesin tidak terlihat dari jarak peta, jadi lapisan ini yang membuat lautnya hidup.
 */
export function buatOmbak(M,{jari=9.2,laguna='#3fd0cf',garis='#c9fbff',kuat=1,ubin=8.5,jalin=1,tengah=[0,.7]}={}){
  const u={...M.U,uLaguna:w(laguna),uGaris:w(garis),uKuat:{value:kuat},uUbin:{value:1/ubin},uJalin:{value:jalin},uTengah:{value:new Vector2(...tengah)},uJari:{value:jari}}
  const m=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 vP;void main(){vP=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vP;uniform sampler2D uDerau;uniform vec3 uLaguna,uGaris,uKabutCahaya,uMatahari;uniform vec2 uTengah;uniform float uWaktu,uKuat,uUbin,uJalin,uJari;
      // Kilau bulat pipih yang berkedip bergantian, satu di tiap petak acak.
      float kilap(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);f-=(vec2(h,fract(h*57.3))-.5)*.56;
        return pow(max(0.,sin(t*(.9+h*1.3)+h*60.)),10.)*smoothstep(.2,.03,length(f*vec2(1.,2.6)));}
      void main(){
        vec2 p=vP*uUbin;float t=uWaktu;
        vec4 g=texture2D(uDerau,p*.31+t*.0021);
        vec2 l=(g.rg-.5)*.16;
        // Batas sel dua lapis yang saling bergeser tampak seperti jalinan cahaya di air dangkal.
        float a=texture2D(uDerau,p+l+vec2(t*.006,t*.004)).b,b=texture2D(uDerau,p*1.27-l+.37-vec2(t*.005,-t*.006)).b;
        float jalin=smoothstep(.46,.16,max(a,b*.92)),putus=smoothstep(.34,.72,g.r*.6+g.g*.5);
        float d=length((vP-uTengah)/vec2(1.,.86))/uJari,dalam=smoothstep(.78,.1,d),tepi=smoothstep(1.,.93,length(vP)/uJari);
        float kilau=kilap(vP*2.1+l*3.,t)+.7*kilap(vP*3.7+9.,t*1.2);
        float arah=smoothstep(-.35,.95,dot(normalize(vP+vec2(.001)),normalize(uMatahari.xz)))*smoothstep(.15,.7,length(vP)/uJari);
        float i=jalin*putus*(.32+.5*dalam)*uJalin;
        vec3 c=mix(uLaguna,uGaris,clamp(i*1.6,0.,1.));
        float al=clamp(dalam*.34+i*.62,0.,.9)*tepi;
        c=c*al+uKabutCahaya*kilau*(.10+1.15*arah*arah)*tepi;
        gl_FragColor=vec4(c*uKuat,al*uKuat);
      }`,blending:CustomBlending,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor})
  const mesh=new Mesh(new CircleGeometry(jari,64),m)
  mesh.rotation.x=-Math.PI/2;mesh.position.y=.02;mesh.renderOrder=3;mesh.name='ombak';mesh.userData.tanpaPeta=true;mesh.layers.set(1)
  M.simpanBuang(()=>m.dispose())
  return {mesh,u}
}

/**
 * Garis edar yang melewati titik-titik episode. Bagian yang cahayanya sudah ditemukan bersinar keemasan
 * dan berdenyut maju, sisanya garis putus-putus yang redup.
 */
export function buatEdar(M,{titik,lebar=.34}){
  const k=new CatmullRomCurve3(titik.map(p=>new Vector3(...p)),true,'centripetal'),n=titik.length,ruas=n*22,p=[],uv=[],idx=[],s=new Vector3(),atas=new Vector3(0,1,0)
  for(let i=0;i<=ruas;i++){
    const f=i/ruas,c=k.getPoint(f),t=k.getTangent(f)
    s.crossVectors(t,atas).normalize().multiplyScalar(lebar)
    p.push(c.x-s.x,c.y,c.z-s.z,c.x+s.x,c.y,c.z+s.z);uv.push(-1,f*n,1,f*n)
    if(i<ruas){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx)
  const u={...M.U,uSampai:{value:0},uEmas:w('#ffc25e'),uRedup:w('#8fb6ff'),uKuat:{value:1},uN:{value:n}}
  const m=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,toneMapped:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;uniform vec3 uEmas,uRedup;uniform float uWaktu,uSampai,uKuat,uN;
      void main(){
        float x=abs(vUv.x),d=vUv.y,nyala=smoothstep(uSampai+.03,uSampai-.03,d)*step(.01,uSampai);
        float inti=smoothstep(.24,.12,x),halo=pow(max(0.,1.-x),2.6)*.32;
        float putus=smoothstep(.30,.36,abs(fract(d*8.)-.5)*1.4+.02);
        float denyut=pow(fract(d/uN*3.-uWaktu*.07),9.)*1.6;
        vec3 c=mix(uRedup*(inti*putus*.55+halo*.35),uEmas*(inti*1.35+halo*1.2)*(1.+denyut),nyala);
        gl_FragColor=vec4(c*uKuat,1.);
      }`})
  const mesh=new Mesh(g,m)
  mesh.renderOrder=4;mesh.name='garis edar';mesh.userData.tanpaPeta=true;mesh.layers.set(1)
  M.simpanBuang(()=>m.dispose())
  return {mesh,u,kurva:k}
}

/**
 * Cincin es di sekeliling badan planet: ratusan jalur tipis dengan celah, dan bayangan planet jatuh di atasnya
 * searah matahari yang sama.
 */
export function buatCincin(M,{dalam=11,luar=15.2,pusat=[0,-3.5,0],jari=9.84,miring=[.10,.05],warna=['#dff4ff','#8fc3ea'],pita='#2f7fd8',kuat=.92}={}){
  const u={...M.U,uA:w(warna[0]),uB:w(warna[1]),uPita:w(pita),uKuat:{value:kuat},uJari:{value:new Vector2(dalam,luar)},uBola:{value:jari}}
  const m=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,
    vertexShader:'varying vec3 vL,vD;void main(){vL=position;vD=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec3 vL,vD;uniform vec3 uA,uB,uPita,uMatahari;uniform vec2 uJari;uniform float uKuat,uBola,uWaktu;uniform sampler2D uDerau;
      void main(){
        float r=length(vL.xz),k=(r-uJari.x)/(uJari.y-uJari.x),s=atan(vL.z,vL.x)/6.2831853;
        vec4 a=texture2D(uDerau,vec2(k*.83,.31)),b=texture2D(uDerau,vec2(k*3.1,.77)),c=texture2D(uDerau,vec2(s*42.+uWaktu*.012,k*9.));
        float jalur=a.r*.55+b.g*.45,butir=c.a;
        float al=(.35+.65*smoothstep(.3,.62,jalur))*smoothstep(0.,.05,k)*smoothstep(1.,.93,k)*(1.-.92*smoothstep(.018,.008,abs(k-.68)))*(.72+.4*butir);
        vec3 w=mix(uB,uA,smoothstep(.3,.7,jalur*.7+butir*.35));
        // Satu jalur berwarna: pita biru yang dicari di pasar ini.
        w=mix(w,uPita,smoothstep(.075,.05,abs(k-.5)));
        float d=dot(vD,uMatahari);vec3 q=vD-uMatahari*d;
        float teduh=d<0.?smoothstep(uBola-.5,uBola+.5,length(q)):1.;
        gl_FragColor=vec4(w*(.10+1.05*teduh),al*uKuat);
      }`})
  const g=new RingGeometry(dalam,luar,128,2).rotateX(-Math.PI/2),mesh=new Mesh(g,m)
  mesh.position.set(...pusat);mesh.rotation.set(miring[0],0,miring[1]);mesh.renderOrder=2;mesh.name='cincin';mesh.userData.tanpaPeta=true;mesh.layers.set(1)
  M.simpanBuang(()=>m.dispose())
  return {mesh,u}
}

const nomorKeadaan={terkunci:0,siap:1,berjalan:2,tamat:3}
/**
 * Lingkaran di keenam titik dan suar di titik yang bisa dimainkan. Bentuk tiap keadaan berbeda: putus-putus
 * (terkunci), berdenyut (siap), tiga busur berputar (berjalan), utuh dengan genangan cahaya (tamat).
 */
export function buatPenanda(M,{titik,keadaan,bangunan=titik.map(p=>[p[0],p[2]]),jari=1.3,tinggiSuar=4.6}){
  const p=[],uv=[],k=[],idx=[],kotak=(x,y,z,r,n)=>{const a=p.length/3;for(const [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){p.push(x+i*r,y,z+j*r);uv.push(i,j);k.push(n)}idx.push(a,a+1,a+2,a,a+2,a+3)}
  titik.forEach(([x,y,z],i)=>{
    const n=nomorKeadaan[keadaan[i]]
    kotak(x,y,z,jari,n)
    if(n===3)kotak(bangunan[i][0],y-.08,bangunan[i][1]+.4,3.1,4)
  })
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setAttribute('jenis',new Float32BufferAttribute(k,1));g.setIndex(idx)
  const u={...M.U,uKuat:{value:1}},aditif={transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,toneMapped:false}
  const m=new ShaderMaterial({uniforms:u,...aditif,
    vertexShader:'attribute float jenis;varying vec2 vUv;varying float vK;void main(){vUv=uv;vK=jenis;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;varying float vK;uniform float uWaktu,uKuat;
      float pita(float r,float a,float t){return smoothstep(t,.0,abs(r-a));}
      void main(){
        float r=length(vUv),s=atan(vUv.y,vUv.x),t=uWaktu;vec3 c=vec3(0);
        if(vK<.5)c=vec3(.42,.55,1.)*pita(r,.62,.05)*step(.5,fract(s*2.546))*.55;
        else if(vK<1.5){float d=fract(t*.5);c=vec3(1.,.74,.32)*(pita(r,.6,.07)*1.5+pita(r,mix(.5,.98,d),.09)*(1.-d)*1.3+.5*pow(max(0.,1.-r),1.5));}
        else if(vK<2.5)c=vec3(.5,.9,1.)*(pita(r,.64,.08)*smoothstep(-.1,.25,sin(s*3.+t*1.5))*1.6+.4*pow(max(0.,1.-r),1.5));
        else if(vK<3.5)c=vec3(1.,.72,.34)*(pita(r,.62,.06)*1.2+.45*pow(max(0.,1.-r),1.3));
        else c=vec3(1.,.62,.26)*pow(max(0.,1.-r),2.)*.17;
        gl_FragColor=vec4(c*uKuat,1.);
      }`})
  const mesh=new Mesh(g,m)
  mesh.renderOrder=5;mesh.name='penanda';mesh.userData.tanpaPeta=true;mesh.layers.set(1)
  // Suar: tabung cahaya yang memudar ke atas.
  const q=[],w2=[],kk=[],id=[],n=18
  titik.forEach(([x,y,z],i)=>{
    const j=nomorKeadaan[keadaan[i]]
    if(j!==1&&j!==2)return
    const a0=q.length/3
    for(let i=0;i<=n;i++)for(const h of [0,1]){const a=i/n*Math.PI*2,r=h?.95:.62;q.push(x+Math.cos(a)*r,y+h*tinggiSuar,z+Math.sin(a)*r);w2.push(i/n,h);kk.push(j)}
    for(let i=0;i<n;i++){const a=a0+i*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}
  })
  const h=new BufferGeometry()
  h.setAttribute('position',new Float32BufferAttribute(q,3));h.setAttribute('uv',new Float32BufferAttribute(w2,2));h.setAttribute('jenis',new Float32BufferAttribute(kk,1));h.setIndex(id);h.computeVertexNormals()
  const b=new ShaderMaterial({uniforms:u,...aditif,
    vertexShader:'attribute float jenis;varying vec2 vUv;varying float vK;varying vec3 vN,vV;void main(){vUv=uv;vK=jenis;vec4 v=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-v.xyz;gl_Position=projectionMatrix*v;}',
    fragmentShader:`precision highp float;varying vec2 vUv;varying float vK;varying vec3 vN,vV;uniform float uWaktu,uKuat;uniform sampler2D uDerau;
      void main(){
        float h=vUv.y,f=abs(dot(normalize(vN),normalize(vV))),t=uWaktu;
        float denyut=.72+.28*sin(t*2.6),naik=pow(texture2D(uDerau,vec2(vUv.x*3.,h*.32-t*.13)).a,2.);
        float a=pow(f,1.6)*pow(1.-h,1.7)*smoothstep(0.,.04,h)*(.5+.95*naik)*(vK<1.5?denyut:.62);
        gl_FragColor=vec4((vK<1.5?vec3(1.,.72,.3):vec3(.5,.88,1.))*a*uKuat,1.);
      }`})
  const suar=new Mesh(h,b)
  suar.renderOrder=6;suar.name='suar';suar.userData.tanpaPeta=true;suar.visible=id.length>0;suar.layers.set(1)
  M.simpanBuang(()=>{m.dispose();b.dispose()})
  return {mesh,suar,u}
}

/** Bulan kecil di garis edarnya sendiri. Lajunya tetap dan arahnya sama dengan titik-titik episode. */
export function buatBulan(M,{jari=.6,orbit=12.5,fase=0,laju=.06,miring=.35,guling=.2,warna='#dcd6cc',pusat=[0,-1.2,0]}={}){
  const u={...M.U,uWarna:w(warna)},m=new ShaderMaterial({uniforms:u,toneMapped:false,
    vertexShader:'varying vec3 vN,vL;void main(){vN=mat3(modelMatrix)*normal;vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;varying vec3 vN,vL;uniform vec3 uWarna,uMatahari;${derau3}
      void main(){vec3 n=normalize(vN);float l=smoothstep(-.1,.6,dot(n,uMatahari)),t=f3(normalize(vL)*4.,4),k=smoothstep(.42,.36,t);
      gl_FragColor=vec4(uWarna*(.7+.55*t-.22*k)*(l*1.35+.035),1.);}`})
  const mesh=new Mesh(new SphereGeometry(jari,24,16),m)
  mesh.name='bulan';mesh.userData.tanpaPeta=true
  const atur=t=>{const a=fase+t*laju,x=Math.cos(a)*orbit,z=Math.sin(a)*orbit;mesh.position.set(pusat[0]+x,pusat[1]+z*miring+x*guling,pusat[2]+z)}
  atur(0)
  M.simpanBuang(()=>m.dispose())
  return {mesh,atur}
}

/** Hujan dari awan-awan tertentu saja. awan: [[x,y,z,jari],…], jatuh sampai y=0. Satu panggilan gambar. */
export function buatHujanMini(M,{awan,rapat=46,warna='#bfe6ff',laju=.62,kuat=.55}={}){
  const p=[],a=[],b=[],idx=[],G=2.39996
  awan.forEach(([x,y,z,j],k)=>{for(let i=0;i<rapat;i++){
    const r=j*Math.sqrt((i+.5)/rapat),s=i*G+k,n=p.length/3,x0=x+r*Math.cos(s)*1.25,z0=z+r*Math.sin(s)*.8,acak=(i*.618+k*.37)%1
    for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){p.push(x0,y,z0);a.push(u,v);b.push(acak,.8+.4*((i*.41)%1))}
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }})
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(a,2));g.setAttribute('acak',new Float32BufferAttribute(b,2));g.setIndex(idx)
  const m=new ShaderMaterial({uniforms:{...M.U,uWarna:w(warna),uKuat:{value:kuat},uLajuHujan:{value:laju}},transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,toneMapped:false,
    vertexShader:`attribute vec2 acak;varying vec2 vUv;varying float vA;uniform float uWaktu,uLajuHujan;
      void main(){float f=fract(acak.x+uWaktu*uLajuHujan*acak.y);vUv=uv;vA=smoothstep(0.,.12,f)*smoothstep(1.,.86,f);
      vec3 q=vec3(position.x+uv.x*.022,position.y*(1.-f)+uv.y*.62,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader:'precision highp float;varying vec2 vUv;varying float vA;uniform vec3 uWarna;uniform float uKuat;void main(){gl_FragColor=vec4(uWarna*vA*uKuat*(1.-abs(vUv.x))*(.25+.75*(1.-vUv.y)),1.);}'})
  const mesh=new Mesh(g,m)
  mesh.renderOrder=6;mesh.name='hujan';mesh.userData.tanpaPeta=true;mesh.layers.set(1);mesh.frustumCulled=false
  M.simpanBuang(()=>m.dispose())
  return {mesh}
}

/**
 * Awan diorama: gumpalan padat seperti kapas, tiga rona dari sisi matahari ke perutnya. letak: [[x,y,z,ukuran],…].
 * Awan mesin dibuat untuk dilihat dari dalam dan tampak datar bila dilihat dari jarak peta.
 */
export function buatAwan(M,{letak,warna=['#ffffff','#c9d2f6','#6a78c8'],laju=.12,rebah=.62,goyang=.45}={}){
  const p=[],N=[],isi=[[0,0,0,.78],[.78,-.1,.1,.56],[-.8,-.08,.05,.6],[.3,.28,-.12,.55],[-.34,.2,.2,.52],[1.28,-.22,0,.36],[-1.3,-.2,.1,.38],[.35,-.12,.46,.46]]
  isi.forEach(([x,y,z,r],i)=>{const g=batu(r,{biji:i+3,rincian:2,kasar:.16,pipih:1}),a=g.attributes;for(let j=0;j<a.position.count;j++){p.push(a.position.getX(j)+x,a.position.getY(j)-r*.5+y,a.position.getZ(j)+z);N.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j))}g.dispose()})
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(N,3))
  const m=new ShaderMaterial({uniforms:{...M.U,uA:w(warna[0]),uB:w(warna[1]),uC:w(warna[2]),uLaju:{value:laju},uGoyang:{value:goyang}},toneMapped:false,
    vertexShader:`varying vec3 vN,vP;varying float vH;uniform float uWaktu,uLaju,uGoyang;
      void main(){vec4 q=instanceMatrix*vec4(position,1.);float a=instanceMatrix[3].x*.7+instanceMatrix[3].z;q.x+=sin(uWaktu*uLaju+a)*uGoyang;q.y+=sin(uWaktu*uLaju*1.7+a)*uGoyang*.22;
      vH=position.y;vec4 d=modelMatrix*q;vP=d.xyz;vN=mat3(modelMatrix)*mat3(instanceMatrix)*(normal/vec3(1.,.62,1.));gl_Position=projectionMatrix*viewMatrix*d;}`,
    fragmentShader:`precision highp float;varying vec3 vN,vP;varying float vH;uniform vec3 uA,uB,uC,uMatahari,uKabutCahaya;uniform sampler2D uDerau;
      void main(){
        vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float d=texture2D(uDerau,vP.xy*.13+vP.z*.21).r-.5;
        float s=dot(n,uMatahari)*.5+.5,k=s*.72+.30*smoothstep(-.55,.75,vH)+.22*d,f=pow(1.-max(0.,dot(n,v)),3.);
        vec3 c=mix(mix(uC,uB,smoothstep(.12,.52,k)),uA,smoothstep(.5,.9,k));
        // Tepi yang membelakangi cahaya tetap sedikit terang karena awan meneruskan cahaya.
        c+=mix(uB*.35,uKabutCahaya*.55,smoothstep(.35,.8,s))*f;
        gl_FragColor=vec4(c,1.);
      }`})
  const mesh=new InstancedMesh(g,m,letak.length),x=new Matrix4(),q=new Quaternion(),atas=new Vector3(0,1,0)
  letak.forEach(([a,b,c,u=1],i)=>mesh.setMatrixAt(i,x.compose(new Vector3(a,b,c),q.setFromAxisAngle(atas,i*2.4+a),new Vector3(u,u*rebah,u))))
  mesh.computeBoundingSphere();mesh.name='awan';mesh.userData.tanpaPeta=mesh.userData.tanpaTeduh=true
  M.simpanBuang(()=>m.dispose())
  return {mesh}
}
