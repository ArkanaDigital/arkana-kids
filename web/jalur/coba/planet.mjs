// Matahari, planet, Bulan dan langit antariksa untuk Lab Kila. Permukaannya dilukis sekali ke tekstur, cahayanya dihitung dari letak Matahari.
// Garis pantai: Natural Earth (domain publik), diperkecil menjadi assets/bumi-darat.webp.
import {AdditiveBlending,BackSide,Color,DoubleSide,LinearFilter,Mesh,RepeatWrapping,RingGeometry,ShaderMaterial,SphereGeometry,Texture,Vector3,Vector4} from '../../petualangan/mesin/tiga.mjs'
import {derau3} from '../../petualangan/mesin/langit.mjs'
import {cahaya} from './alat.mjs'

const {PI,sin,cos,min}=Math
const gambar=new Image();gambar.src='/assets/bumi-darat.webp'
const adaDarat=await gambar.decode().then(()=>true,()=>false)

// Lubang tabrakan: dasar cekung, bibir terang. Dihitung di ruang 3D supaya tidak ada sambungan.
const kawah=`float kawah(vec3 p,float s,float n){vec3 q=p*s,j=floor(q);float h=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=j+vec3(x,y,z);float r=.16+.3*h3(o+4.);if(h3(o+31.)>n)continue;
  float d=length(o+.5+.45*(vec3(h3(o),h3(o+9.),h3(o+17.))-.5)-q)/r;h+=(smoothstep(1.,.55,d)*-.9+smoothstep(.25,.0,abs(d-1.02))*.55)*r*1.6;}return h;}`
const resep={
  batu:`float m=f3(d*1.7+4.,5),t=f3(d*7.,5);float k=kawah(d,3.2,.5)+.6*kawah(d+3.,7.,.6)+.35*kawah(d+7.,15.,.7);c=mix(uA,uB,smoothstep(.42,.6,m))*(.82+.36*t)*(1.+.3*k);h=.5+.28*k+.1*(t-.5);`,
  bumi:`float l=texture2D(uDarat,vUv).r,t=f3(d*6.,5),e=f3(d*2.6+2.,4),b=abs(d.y),pantai=l;l=smoothstep(.46,.54,l+(f3(d*42.,3)-.5)*.16);
    vec3 hijau=mix(vec3(.05,.2,.05),vec3(.2,.34,.09),t),gurun=mix(vec3(.62,.44,.2),vec3(.5,.31,.13),t),dingin=mix(vec3(.16,.22,.1),vec3(.34,.33,.25),t);
    vec3 darat=mix(hijau,gurun,smoothstep(.16,.02,abs(b-.4))*smoothstep(.4,.56,e+.1));darat=mix(darat,dingin,smoothstep(.68,.86,b));darat=mix(darat,vec3(.9,.94,.97),smoothstep(.88,.95,b+(t-.5)*.12));
    vec3 laut=mix(vec3(.008,.055,.17),vec3(.03,.3,.42),smoothstep(.0,.5,pantai)*.85)*(.9+.3*t);laut=mix(laut,vec3(.82,.9,.95),smoothstep(.955,.975,b+(t-.5)*.06));
    c=mix(laut,darat,l);h=l;`,
  awan:`float a=f3(d*vec3(2.,4.2,2.)+1.6*f3(d*3.,4),6),k=f3(d*44.,3);c=vec3(smoothstep(.52,.74,a),smoothstep(.62,.78,k)*smoothstep(.42,.6,f3(d*4.+8.,3)),0.);h=1.;`,
  venus:`float y=d.y+.16*f3(d*vec3(2.,3.,2.),5),t=f3(vec3(d.x*2.,y*11.,d.z*2.)+2.4*f3(d*2.4,4),6);c=mix(uA,uB,smoothstep(.3,.7,t));h=t*.3+.35;`,
  mars:`float m=f3(d*2.1+6.,6),t=f3(d*9.,5),k=kawah(d,5.,.28)+.5*kawah(d+2.,11.,.35);c=mix(uA,uB,smoothstep(.45,.64,m))*(.8+.4*t);float b=abs(d.y)+(t-.5)*.1;c=mix(c,vec3(.93,.95,.97),smoothstep(.915,.945,b));h=.45+.2*k+.34*(t-.5)+.25*m;`,
  gas:`float o=f3(vec3(d.x*3.,d.y*16.,d.z*3.)+2.6*f3(d*vec3(2.,7.,2.),4),6),y=d.y+uKusut*(o-.5);
    float s=.5+.5*sin(y*uPita+1.2*sin(y*uPita*.43+1.)),u=.5+.5*sin(y*uPita*2.3+2.);c=mix(uA,uB,smoothstep(.25,.75,s));c=mix(c,uC,smoothstep(.55,.95,u)*.55);c*=.86+.28*o;c=mix(c,uB*.8,smoothstep(.72,.98,abs(d.y))*.6);
    if(uBintik>0.){vec3 e=vec3(-.52,-.36,.775);float a=atan(d.z,d.x)-atan(e.z,e.x);a-=6.2831853*floor(a/6.2831853+.5);vec2 q=vec2(a*cos(asin(d.y))/.3,(d.y+.36)/.15);float r=length(q),w=atan(q.y,q.x);
      float pus=.5+.5*sin(w*2.+r*13.-3.*o);c=mix(c,mix(uD,uD*.62,pus),smoothstep(1.05,.82,r));c=mix(c,vec3(.95,.88,.78),smoothstep(.2,.0,abs(r-1.13))*.65);}h=.5;`
}
const rupa={
  merkurius:['batu',{uA:'#a8988a',uB:'#6f6259'}],bulan:['batu',{uA:'#cfcbc3',uB:'#7f7f84'}],venus:['venus',{uA:'#f6dfae',uB:'#c98d48'}],bumi:['bumi',{},1024],mars:['mars',{uA:'#d4693a',uB:'#7b3a26'}],
  jupiter:['gas',{uA:'#f0dcc0',uB:'#b5794f',uC:'#fff3e0',uD:'#c94f2e',uPita:19,uKusut:.1,uBintik:1},1024],saturnus:['gas',{uA:'#f2dca6',uB:'#cfa968',uC:'#fff0c8',uD:'#fff',uPita:15,uKusut:.03,uBintik:0}],
  uranus:['gas',{uA:'#a9e6ea',uB:'#7fcbd8',uC:'#d2f6f4',uD:'#fff',uPita:6,uKusut:.02,uBintik:0}],neptunus:['gas',{uA:'#3f72e8',uB:'#2347b8',uC:'#8fb4ff',uD:'#1b2f86',uPita:9,uKusut:.14,uBintik:1}],awan:['awan',{},1024]
}
const verteks='varying vec2 vUv;varying vec3 vN,vP,vO;void main(){vUv=uv;vO=normalize(position);vN=normalize(mat3(modelMatrix)*vO);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'
const potong='\n#ifdef LENSA\nuniform vec3 uLensa;\n#endif\n',buang='\n#ifdef LENSA\nif(distance(gl_FragCoord.xy,uLensa.xy)>uLensa.z)discard;\n#endif\n'

/** Langit penuh bintang dengan pita Bima Sakti. Dipakai sebagai latar: antariksa(). surya: arah cahaya untuk benda biasa. */
export const antariksa=({putar=-60,angkat=24}={})=>({tokoh:false,
  suasana:{rona:{angkat:[0,.002,.01],tengah:[1.02,1.02,1.03],terang:[1.04,1.02,1],jenuh:1.1,kontras:1.03}},
  latar(M){
    M.aturLangit({zenit:'#0a1030',tengah:'#0c1434',ufuk:'#101a3e',bawah:'#070b1e',awan:.2,bintang:0,cahayaLangit:.9,nebula:['#3a3f8a','#28628a'],biji:5,pantulTanah:'#33406e',kabut:{jauh:0,rendah:0,surut:.4,mulai:60,warna:'#0c1434',cahaya:'#ffe2b0'},matahari:{putar,angkat,warna:'#fff0d6',kuat:2.9}})
    const p=M.lukis.sasaran(1024,512,{mip:false}),b=M.lukis.layar(`precision highp float;varying vec2 vUv;${derau3}
      void main(){float a=(vUv.x-.5)*6.2831853,b=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
        float s=dot(d,normalize(vec3(.35,.72,-.6))),n=f3(d*3.+f3(d*2.,4),6),g=exp(-s*s*9.)*smoothstep(.2,.85,n),h=exp(-s*s*60.)*smoothstep(.4,.62,f3(d*6.+4.,5));
        vec3 c=mix(vec3(.006,.011,.036),vec3(.014,.022,.07),f3(d*1.6,3));c+=vec3(.16,.15,.3)*g+vec3(.05,.16,.24)*pow(smoothstep(.5,.85,f3(d*2.2+9.,5)),2.)*.9+vec3(.2,.07,.2)*pow(smoothstep(.55,.85,f3(d*1.8+3.,5)),2.);
        c*=1.-.6*h;gl_FragColor=vec4(sqrt(c),1.);}`)
    M.lukis.gambar(b,p)
    const m=new Mesh(new SphereGeometry(1,24,16),new ShaderMaterial({side:BackSide,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{uPeta:{value:p.texture},uWaktu:M.U.uWaktu},
      vertexShader:'varying vec3 vA;void main(){vA=position;vec4 p=viewMatrix*vec4(vA*400.,0.);gl_Position=projectionMatrix*vec4(p.xyz,1.);}',
      fragmentShader:`precision highp float;varying vec3 vA;uniform sampler2D uPeta;uniform float uWaktu;${derau3}
        float titik(vec3 d,float s,float batas){vec3 p=d*s,i=floor(p);float h=h3(i);if(h<batas)return 0.;float px=max(length(fwidth(d))*s,.001),r=length(fract(p)-.5-(vec3(h3(i+3.),h3(i+5.),h3(i+9.))-.5)*.5),k=(h-batas)/(1.-batas);
          return smoothstep(max(.08+.12*k,px*1.1),0.,r)*(.3+.9*k*k)*(.8+.2*sin(uWaktu*(1.+2.*h3(i+1.))+h*90.));}
        void main(){vec3 d=normalize(vA),c=texture2D(uPeta,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5)).rgb;c*=c;
          c+=titik(d,70.,.968)*vec3(1.,.94,.84)*1.3+titik(d+3.,34.,.984)*vec3(.78,.88,1.)*2.2;gl_FragColor=vec4(c,1.);}`}))
    m.frustumCulled=false;m.renderOrder=-99;m.matrixAutoUpdate=false;m.userData.tanpaPeta=true;M.adegan.add(m)
  }})

/** Pabrik benda langit. Semuanya disinari dari surya (Vector3 dunia, boleh digeser) dan bisa dihalangi satu benda lain. */
export function tataLangit(P,surya,{rs=.5}={}){
  const {M}=P,{lukis}=M,peta=new Map(),buangan=[],darat=new Texture(gambar)
  darat.minFilter=LinearFilter;darat.generateMipmaps=false;darat.wrapS=RepeatWrapping;darat.needsUpdate=adaDarat
  const lukisan=n=>{
    if(peta.has(n))return peta.get(n)
    const [jenis,isi,w=512]=rupa[n],u={uDarat:{value:darat},uA:{value:new Color()},uB:{value:new Color()},uC:{value:new Color()},uD:{value:new Color()},uPita:{value:10},uKusut:{value:.05},uBintik:{value:0}}
    for(const [k,v] of Object.entries(isi))typeof v==='string'?u[k].value.set(v):u[k].value=v
    const b=lukis.layar(`precision highp float;varying vec2 vUv;uniform sampler2D uDarat;uniform vec3 uA,uB,uC,uD;uniform float uPita,uKusut,uBintik;${derau3}${kawah}
      void main(){float bj=vUv.x*6.2831853,lt=(1.-vUv.y)*3.14159265;vec3 d=vec3(-cos(bj)*sin(lt),cos(lt),sin(bj)*sin(lt)),c=vec3(.5);float h=.5;${resep[jenis]}gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),clamp(h,0.,1.));}`,u)
    const sisi=w>512?min(2048,lukis.ukuran*4):w,t=lukis.sasaran(sisi,sisi/2);lukis.gambar(b,t);b.dispose();t.texture.anisotropy=4;peta.set(n,t.texture);return t.texture
  }
  const bersama={uSurya:{value:surya},uRs:{value:rs},uLensa:M.U.uLensa,uWaktu:M.U.uWaktu}
  /** planet('bumi',.4) berdiri di pusatnya. o.halang: Vector4(x,y,z,r) benda yang bisa menutupi Matahari. */
  function planet(nama,r,{induk=P.D.isi,halang=new Vector4(0,0,0,0),lensa=false,relief=nama==='bulan'||nama==='merkurius'?1.5:nama==='mars'?.9:0,udara,malam=.035,cincin,sinar=[-9,4,7]}={}){
    const bumi=nama==='bumi',b=new ShaderMaterial({toneMapped:false,defines:{...(bumi?{BUMI:''}:{}),...(lensa?{LENSA:''}:{}),...(cincin?{CINCIN:''}:{})},
      uniforms:{...bersama,...(lensa?{uSurya:{value:new Vector3(-9,4,9)},uRs:{value:.01}}:{}),uPeta:{value:lukisan(nama)},uAwan:{value:bumi?lukisan('awan'):null},uRelief:{value:relief},uHalang:{value:halang},uMalam:{value:malam},uRona:{value:new Color(udara||'#000')},uPoros:{value:new Vector3(0,1,0)},uTengah:{value:new Vector3()},uJejari:{value:r},uMerah:{value:0}},
      vertexShader:verteks,fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vN,vP,vO;uniform sampler2D uPeta,uAwan;uniform vec3 uSurya,uRona,uPoros,uTengah;uniform vec4 uHalang;uniform float uRs,uRelief,uMalam,uWaktu,uJejari,uMerah;${potong}
        // Bagian Matahari yang masih terlihat dari titik p: 1 terang penuh, 0 di bayangan inti.
        float sisa(vec3 p){vec3 a=uSurya-p,b=uHalang.xyz-p;float da=length(a),db=length(b);if(uHalang.w<=0.||db>da||dot(a,b)<=0.)return 1.;
          float ra=asin(min(1.,uRs/da)),rb=asin(min(1.,uHalang.w/db)),s=acos(clamp(dot(a,b)/da/db,-1.,1.)),k=clamp((ra+rb-s)/max(1e-4,ra+rb-abs(ra-rb)),0.,1.);return 1.-min(1.,rb*rb/(ra*ra))*k*k*(3.-2.*k);}
        void main(){${buang}
          vec3 n=normalize(vN),v=normalize(cameraPosition-vP),s=normalize(uSurya-vP);vec4 t=texture2D(uPeta,vUv);vec3 c=t.rgb*t.rgb;
          #ifndef BUMI
          if(uRelief>0.){vec2 e=vec2(1./512.,1./256.);float dx=texture2D(uPeta,vUv+vec2(e.x,0.)).a-texture2D(uPeta,vUv-vec2(e.x,0.)).a,dy=texture2D(uPeta,vUv+vec2(0.,e.y)).a-texture2D(uPeta,vUv-vec2(0.,e.y)).a;
            vec3 x=normalize(cross(uPoros,n)+1e-5),y=cross(n,x);n=normalize(n-uRelief*(x*dx+y*dy));}
          #endif
          float l=dot(n,s),b=sisa(vP),siang=smoothstep(-.1,.2,l),f=pow(1.-max(0.,dot(normalize(vN),v)),3.);
          #ifdef BUMI
          float laut=1.-t.a;vec3 a=texture2D(uAwan,vUv+vec2(uWaktu*.0012,0.)).rgb;float aw=a.r*a.r,bayang=texture2D(uAwan,vUv+vec2(uWaktu*.0012-.004,.003)).r;
          c*=1.-.35*bayang*bayang;c=mix(c,vec3(.95),aw*.92);
          float kota=a.g*a.g*t.a*(1.-aw);
          vec3 h=normalize(s+v);float kilap=laut*(1.-aw)*pow(max(0.,dot(n,h)),150.);
          vec3 hasil=c*(max(0.,l)*1.25*b+uMalam*(1.+2.*max(0.,dot(n,v))))+kilap*vec3(1.,.86,.62)*.55*b*siang;
          hasil+=vec3(1.,.42,.12)*c*smoothstep(.16,.0,abs(l-.05))*.7*b;
          hasil+=vec3(1.,.66,.26)*kota*(1.-siang)*1.7;
          hasil+=uRona*f*(.12+1.1*siang*b);
          #else
          float teduh=1.;
          #ifdef CINCIN
          // Bayangan cincin jatuh di badan Saturnus.
          float q=dot(s,uPoros),z=dot(uTengah-vP,uPoros)/(abs(q)<1e-3?1e-3:q);if(z>0.){float j=length(vP+s*z-uTengah)/uJejari;teduh-=.62*smoothstep(1.24,1.32,j)*smoothstep(2.28,2.2,j)*(1.-.8*smoothstep(.05,.0,abs(j-1.98)));}
          #endif
          vec3 hasil=c*(max(0.,l)*1.3*b*teduh+uMalam*(.7+max(0.,dot(n,v))))+uRona*f*(.05+.9*siang)*b;
          // Cahaya merah yang dibelokkan udara Bumi ke Bulan saat gerhana.
          hasil+=c*vec3(.95,.2,.06)*uMerah*(1.-b)*(.35+.65*max(0.,l));
          #endif
          gl_FragColor=vec4(hasil,1.);}`})
    const m=new Mesh(new SphereGeometry(r,lensa?40:r>.5?64:40,lensa?28:r>.5?44:28),b);m.userData.tanpaPeta=false;induk.add(m)
    if(lensa)m.frustumCulled=false
    const poros=new Vector3(),lepas=M.sebelumGambar(kam=>{if(lensa)b.uniforms.uSurya.value.set(...sinar).applyMatrix4(kam.matrixWorld);poros.set(0,1,0).transformDirection(m.matrixWorld);b.uniforms.uPoros.value.copy(poros);if(cincin)m.getWorldPosition(b.uniforms.uTengah.value)})
    const hapus=()=>{lepas();b.dispose()};if(!lensa)buangan.push(hapus)
    if(udara&&!lensa){
      const k=new ShaderMaterial({side:BackSide,transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,uniforms:{...bersama,uRona:{value:new Color(udara)}},vertexShader:verteks,
        fragmentShader:'precision highp float;varying vec3 vN,vP;uniform vec3 uSurya,uRona;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);float d=-dot(n,v),l=dot(n,normalize(uSurya-vP));gl_FragColor=vec4(uRona*pow(clamp(d*3.2,0.,1.),2.6)*smoothstep(-.35,.5,l)*.95,1.);}'})
      const q=new Mesh(new SphereGeometry(r*1.09,48,32),k);q.renderOrder=5;q.userData.tanpaPeta=true;m.add(q);buangan.push(()=>k.dispose())
    }
    return {mesh:m,r,halang,u:b.uniforms,hapus}
  }
  /** Matahari: permukaan bergolak, tepi menyala, dan pendar di sekitarnya. */
  function matahari(r,{induk=P.D.isi,pendar=2.6,lensa=false}={}){
    const b=new ShaderMaterial({toneMapped:false,defines:lensa?{LENSA:''}:{},uniforms:{uWaktu:M.U.uWaktu,uLensa:M.U.uLensa},vertexShader:verteks,
      fragmentShader:`precision highp float;varying vec3 vO,vN,vP;uniform float uWaktu;${potong}${derau3}void main(){${buang}vec3 p=vO*5.;float t=uWaktu*.09,a=f3(p+vec3(t,0.,t*.6)+1.8*f3(p*.9-t,3),5),g=abs(f3(vO*13.+vec3(0.,t*2.,0.),3)-.5);
        float l=max(0.,dot(normalize(vN),normalize(cameraPosition-vP)));vec3 c=mix(vec3(1.25,.34,.04),vec3(1.9,1.02,.3),smoothstep(.32,.62,a));c=mix(c,vec3(2.3,1.75,.9),smoothstep(.6,.78,a));c-=vec3(.3,.25,.1)*smoothstep(.1,.0,g);c*=.66+.5*l;c+=vec3(1.3,.5,.1)*pow(1.-l,3.);gl_FragColor=vec4(max(c,0.),1.);}`})
    const m=new Mesh(new SphereGeometry(r,48,32),b);induk.add(m);if(!lensa)buangan.push(()=>b.dispose());else m.frustumCulled=false
    if(pendar){m.userData.pendar=[cahaya(P,[0,0,0],r*pendar,{warna:'#ff9a3c',kuat:.75,induk:m}),cahaya(P,[0,0,0],r*pendar*.62,{warna:'#ffe2a0',kuat:.7,induk:m})];for(const c of m.userData.pendar)c.mesh.renderOrder=-1}
    return {mesh:m,r,hapus:()=>b.dispose()}
  }
  /** Cincin Saturnus dengan bayangan planetnya. */
  function gelang(p,{dalam=1.24,luar=2.28}={}){
    const r=p.r,b=new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false,uniforms:{...bersama,uT:p.u.uTengah,uR:{value:r}},
      vertexShader:'varying vec3 vP,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`precision highp float;varying vec3 vP,vO;uniform vec3 uSurya,uT;uniform float uR;${derau3}void main(){float j=length(vO)/uR,n=n3(vec3(j*26.,0.,1.))*.6+n3(vec3(j*90.,3.,1.))*.4;
        float a=smoothstep(1.24,1.36,j)*smoothstep(2.28,2.22,j)*(.35+.75*n);a*=1.-.92*smoothstep(.05,.03,abs(j-1.98));a*=mix(.45,1.,smoothstep(1.4,1.56,j));
        vec3 s=normalize(uSurya-vP),q=uT-vP;float k=dot(q,s),d=length(q-s*k),t=k>0.?smoothstep(uR*.94,uR*1.04,d):1.;vec3 c=mix(vec3(.56,.42,.25),vec3(.98,.86,.64),n);gl_FragColor=vec4(c*(.1+1.05*t),min(.96,a*1.25));}`})
    const m=new Mesh(new RingGeometry(r*dalam,r*luar,96,1).rotateX(-PI/2),b);m.renderOrder=4;m.userData.tanpaPeta=true;p.mesh.add(m);buangan.push(()=>b.dispose());return m
  }
  /** Garis edar tipis dengan jejak terang di belakang bendanya. atur({sudut,nyala}); sudut menurut atan2(-z,x). */
  function edar(r,{warna='#8fb0ff',lebar=.012,induk=P.D.isi,jejak=1}={}){
    const b=new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,uniforms:{uC:{value:new Color(warna)},uS:{value:0},uK:{value:1},uJ:{value:jejak}},
      vertexShader:'varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'precision highp float;varying vec3 vO;uniform vec3 uC;uniform float uS,uK,uJ;void main(){float a=mod(uS-atan(-vO.z,vO.x),6.2831853);gl_FragColor=vec4(uC*uK*(.3+uJ*1.1*exp(-a*1.5)),1.);}'})
    const m=new Mesh(new RingGeometry(r-lebar,r+lebar,128,1).rotateX(-PI/2),b);m.renderOrder=2;m.userData.tanpaPeta=true;induk.add(m);buangan.push(()=>b.dispose())
    return {mesh:m,atur({sudut,nyala}={}){if(sudut!==undefined)b.uniforms.uS.value=sudut;if(nyala!==undefined){b.uniforms.uK.value=nyala;m.visible=nyala>.01}}}
  }
  M.simpanBuang(()=>{for(const f of buangan)f();darat.dispose()})
  return {planet,matahari,gelang,lukisan,edar}
}
/** Titik di permukaan bola menurut lintang dan bujur dalam derajat, sesuai peta Bumi. */
export const diPermukaan=(lintang,bujur,r=1)=>{const a=lintang*PI/180,b=bujur*PI/180;return new Vector3(cos(a)*cos(b)*r,sin(a)*r,-cos(a)*sin(b)*r)}
