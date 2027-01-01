// Tekstur prosedural. GPU melukis serat, tempaan, batu dan ubin sekali saat dunia dibuka,
// lengkap dengan normal, kekasaran dan celahnya. Tidak ada gambar yang diunduh.
import {Mesh,OrthographicCamera,PlaneGeometry,Scene,ShaderMaterial,Vector2,Vector3,WebGLRenderTarget,
  RepeatWrapping,ClampToEdgeWrapping,LinearFilter,LinearMipmapLinearFilter,NoBlending,UnsignedByteType} from './tiga.mjs'

/** Derau yang tepinya bersambung. `per` adalah banyaknya sel dalam satu ubin. */
export const derauGLSL=/* glsl */`
uniform float uBiji;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 arahAcak(vec2 p){float a=6.2831853*h1(p+uBiji);return vec2(cos(a),sin(a));}
float gn(vec2 p,vec2 per){
  vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
  float a=dot(arahAcak(mod(i,per)),f),b=dot(arahAcak(mod(i+vec2(1,0),per)),f-vec2(1,0));
  float c=dot(arahAcak(mod(i+vec2(0,1),per)),f-vec2(0,1)),d=dot(arahAcak(mod(i+vec2(1,1),per)),f-vec2(1,1));
  return 1.5*mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}
float fb(vec2 uv,vec2 per,int n){
  float a=.5,s=0.;
  for(int i=0;i<8;i++){if(i>=n)break;s+=a*gn(uv*per,per);per*=2.;a*=.5;}
  return clamp(.5+.62*s,0.,1.);
}
vec3 sel(vec2 uv,vec2 per){
  vec2 p=uv*per,i=floor(p),f=p-i;float a=9.,b=9.,id=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y),c=mod(i+o,per)+uBiji,r=o+.12+.76*h2(c)-f;float d=dot(r,r);
    if(d<a){b=a;a=d;id=h1(c+7.7);}else if(d<b)b=d;
  }
  return vec3(sqrt(a),sqrt(b),id);
}
vec3 helai(vec2 uv,vec2 per,float l){
  vec2 p=uv*per,i=floor(p);vec3 atas=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y),c=mod(i+o,per)+uBiji,r=p-i-o-h2(c);
    float id=h1(c+3.1),a=6.2831853*h1(c+9.7),t,s;
    vec2 d=vec2(cos(a),sin(a));
    t=dot(r,d)/l+.5;s=dot(r,vec2(-d.y,d.x))+(id-.5)*.5*t*t;
    float w=.15*(1.-t*t)*smoothstep(0.,.15,t),z=(.35+.65*t)*(.6+.4*id)*smoothstep(w,w*.35,abs(s));
    if(t>0.&&t<1.&&z>atas.x)atas=vec3(z,id,t);
  }
  return atas;
}
`

// resep(uv, tinggi, warna relatif 0..2, kasar, seberapa besar warna bahan ikut dipakai)
const resep={
  // Serat memanjang di sumbu u, dengan cincin tumbuh, pori dan sesekali mata kayu.
  kayu:{amp:.011,celah:5,glsl:`
    float w=fb(uv,vec2(2,3),3)-.5;
    vec3 q=sel(uv+vec2(w*.04,0),vec2(2,3));
    float mata=smoothstep(.17,.03,q.x)*step(.6,q.z);
    float g=.5+.5*sin(6.2831853*(uv.y*8.+w*3.4+mata*1.5));g=g*g*(3.-2.*g);
    float s=fb(uv,vec2(5,110),3),p=smoothstep(.62,.8,fb(uv+.37,vec2(18,150),2));
    // Di tekstur 256 titik pori ini lebih kecil dari satu piksel dan berubah jadi bintik hitam.
    p*=clamp(2.-uPx*512.,.15,1.);
    h=.6+.15*g+.22*(s-.5)-.25*p-.12*mata;
    c=mix(vec3(.66,.56,.47),vec3(1.2,1.13,1.04),.58*g+.42*s)*(1.-.3*p);
    c=mix(c,vec3(.4,.28,.2),mata*.8);
    k=.6+.12*(1.-g)+.14*p-.1*s;`},
  // Cat yang mengelupas di beberapa tempat dan memperlihatkan kayu di bawahnya.
  cat:{amp:.007,celah:7,glsl:`
    float s=fb(uv,vec2(5,90),3),b=fb(uv+.21,vec2(4,30),4),n=fb(uv,vec2(7,9),5);
    float lepas=smoothstep(.735,.765,n+.09*(s-.5));
    h=.62+.05*(b-.5)+.05*(s-.5)*(1.+lepas*2.)-.16*lepas;
    c=mix(vec3(.93)+.14*vec3(b-.5),mix(vec3(.62,.42,.26),vec3(1.1,.82,.55),s)*.8,lepas);
    k=mix(.42+.12*b,.82,lepas);m=1.-lepas;`},
  // Logam disikat searah u, bernoda halus.
  sikat:{amp:.0016,celah:2,glsl:`
    float s=fb(uv,vec2(3,190),3),n=fb(uv,vec2(4,4),5),g=smoothstep(.7,.74,fb(uv+.4,vec2(3,60),2));
    h=.5+.2*(s-.5)-.2*g;
    c=vec3(.9+.2*s)*mix(1.,.82,smoothstep(.45,.8,n));
    k=.24+.2*s+.24*smoothstep(.4,.85,n)-.05*g;`},
  // Tembaga atau kuningan yang ditempa palu.
  tempa:{amp:.03,celah:3,glsl:`
    vec3 q=sel(uv+.012*(fb(uv,vec2(5,5),2)-.5),vec2(13,13));
    float n=fb(uv,vec2(5,5),5);
    h=.35+.55*q.x*q.x+.05*(n-.5);
    c=mix(vec3(.86,.82,.8),vec3(1.12,1.08,1.05),q.z*.5+q.x*.6)*mix(1.,.8,smoothstep(.55,.85,n));
    k=.2+.12*q.z+.26*smoothstep(.5,.85,n);`},
  batu:{amp:.05,celah:4,glsl:`
    float f=fb(uv,vec2(3,3),7),l=fb(uv+.31,vec2(5,5),4);
    vec3 q=sel(uv+.09*(vec2(l,f)-.5),vec2(4,4));
    float retak=smoothstep(.05,.0,q.y-q.x)*smoothstep(.42,.6,l);
    float butir=h1(floor(uv*700.));
    h=.15+.75*f+.08*q.x-.22*retak;
    c=mix(vec3(.62,.63,.67),vec3(1.22,1.19,1.13),f)*(1.-.45*retak)*(.94+.12*butir);
    c*=mix(vec3(1),vec3(1.06,1.,.9),smoothstep(.5,.75,l));
    k=.84-.12*f+.08*butir;`},
  // Balok batu putih berseling, tepinya aus.
  bata:{amp:.045,celah:6,glsl:`
    vec2 p=uv*vec2(3,6);p.x+=.5*mod(floor(p.y),2.);
    vec2 i=mod(floor(p),vec2(3,6)),f=fract(p);
    float w=.035*(fb(uv,vec2(14,14),3)-.5),id=h1(i+uBiji+3.);
    vec2 d=min(f,1.-f)*vec2(2.,1.);
    float tepi=min(d.x,d.y)+w,b=smoothstep(.02,.1,tepi),n=fb(uv,vec2(9,9),6);
    h=b*(.62+.1*id)+.24*(n-.5)*b+.1*n*(1.-b);
    c=mix(vec3(.62,.58,.54),mix(vec3(.9,.88,.86),vec3(1.12,1.09,1.03),id)*(.86+.28*n),b);
    k=.93-.14*b-.08*n;`},
  pasir:{amp:.03,celah:2,glsl:`
    float l=fb(uv,vec2(3,3),4),g=.5+.5*sin(6.2831853*(uv.y*11.+2.6*l));
    float b=h1(floor(uv*820.)),n=fb(uv,vec2(9,9),5);
    h=.4+.26*g*smoothstep(.3,.6,l)+.2*n+.05*b;
    c=mix(vec3(.84,.82,.8),vec3(1.12,1.1,1.06),.5*n+.3*g+.2*b)*(.93+.14*b);
    k=.94-.1*b;`},
  // Rumput pendek dilihat dari atas: tiga lapis helai yang saling menimpa, makin ke pucuk makin terang.
  rumput:{amp:.02,celah:2.4,glsl:`
    vec3 a=helai(uv,vec2(26,26),1.25),b=helai(uv+.37,vec2(34,34),1.15),e=helai(uv+.71,vec2(19,19),1.05);
    float n=fb(uv,vec2(3,3),5),t=max(max(a.x*.8,b.x*.7),e.x),id=t==e.x?e.y:t==a.x*.8?a.y:b.y;
    h=.12+.8*t+.1*n;
    c=mix(vec3(.42,.5,.3),vec3(1.12,1.2,.7),clamp(t*.95+.35*(id-.5)+.5*(n-.5),0.,1.));
    c=mix(c,vec3(1.12,.98,.5),step(.9,id)*t*.6+smoothstep(.68,.86,n)*.3);
    k=.9-.12*t;`},
  // Anyaman kain layar.
  kain:{amp:.0035,celah:5,glsl:`
    vec2 p=uv*72.;float ganjil=mod(floor(p.x)+floor(p.y),2.);
    float a=abs(sin(3.14159*p.x)),b=abs(sin(3.14159*p.y)),n=fb(uv,vec2(5,5),5);
    h=mix(a,b,ganjil)*.8+.1*h1(floor(p));
    c=vec3(.88+.16*mix(a,b,ganjil))*(.92+.16*n);k=.93;`},
  // Ubin bintang dan silang: dua persegi yang diputar 45 derajat.
  ubin:{amp:.012,celah:9,glsl:`
    vec2 p=uv*2.,i=mod(floor(p),2.),q=abs(fract(p)-.5);
    float s=min(max(q.x,q.y),(q.x+q.y)*.70710678)-.3535;
    float n=fb(uv,vec2(5,5),5),nat=smoothstep(.02,.006,abs(s)),garis=smoothstep(.012,.004,abs(s+.07));
    float bintang=step(s,0.),id=h1(i+bintang*5.+uBiji);
    h=.6-.42*nat+.04*(n-.5)-.06*garis;
    c=mix(uB,uA,bintang)*(.86+.2*id+.16*(n-.5));
    c=mix(c,vec3(1.05,.8,.42),garis*bintang*.75);
    c=mix(c,vec3(.5,.46,.42),nat);
    k=mix(.16+.16*n,.9,nat);`},
  // Genteng sisik.
  genteng:{amp:.05,celah:6,glsl:`
    vec2 p=uv*vec2(7,7);float y=0.,id=0.;h=0.;
    for(int j=0;j<2;j++){
      float baris=floor(p.y)+float(j);
      vec2 g=vec2(p.x+.5*mod(baris,2.),p.y-baris+1.);
      vec2 f=vec2(fract(g.x)-.5,g.y);
      float d=length(vec2(f.x,max(0.,.62-f.y)))-.5;
      float t=step(d,0.)*(1.-.42*f.y);
      if(t>h){h=t;id=h1(vec2(mod(floor(g.x),7.),mod(baris,7.))+uBiji);y=d;}
    }
    float n=fb(uv,vec2(9,9),5);
    c=vec3(.78+.4*id)*(.86+.28*n)*(1.-.35*smoothstep(-.06,0.,y));
    h=h*.85+.08*n;k=.62+.2*n;`},
  es:{amp:.012,celah:2,glsl:`
    float f=fb(uv,vec2(3,3),6);vec3 q=sel(uv+.1*(f-.5),vec2(5,5)),r=sel(uv+.3,vec2(31,31));
    float retak=smoothstep(.035,.0,q.y-q.x),gelembung=smoothstep(.16,.05,r.x)*step(.7,r.z);
    h=.5+.35*f-.12*retak+.12*gelembung;
    c=mix(vec3(.74,.88,.98),vec3(1.1,1.14,1.18),f)+.3*retak+.16*gelembung;
    k=.1+.24*f+.3*retak;`},
  // Lembaran logam yang pernah dilipat, tiap bidang sedikit berbeda arah.
  lipat:{amp:.03,celah:3,glsl:`
    vec2 p=uv*3.;vec2 i=floor(p),f=fract(p);float atas=step(f.x+f.y,1.);
    float id=h1(mod(i,3.)+atas*9.+uBiji),n=fb(uv,vec2(5,5),5),s=fb(uv,vec2(40,40),2);
    float tepi=min(min(f.x,f.y),abs(f.x+f.y-1.)*.7);tepi=min(tepi,min(1.-f.x,1.-f.y));
    vec2 miring=(h2(mod(i,3.)+atas*3.+uBiji)-.5)*.5;
    h=.5+dot(f-.5,miring)*.6-.09*smoothstep(.03,.0,tepi)+.03*(s-.5);
    c=vec3(.9+.16*id)*(.92+.16*n)+.14*smoothstep(.025,.0,tepi);
    k=.24+.14*n+.08*id;`},
  kertas:{amp:.004,celah:3,glsl:`
    float s=fb(uv,vec2(28,28),4),n=fb(uv,vec2(4,4),5),r=smoothstep(.68,.76,fb(uv+.2,vec2(50,14),2));
    h=.5+.3*(s-.5)+.1*r;
    c=mix(vec3(.94,.9,.82),vec3(1.06,1.03,.97),n)*(.95+.1*s)-.06*r;k=.93;`},
  polos:{amp:.0012,celah:1,glsl:`
    float s=fb(uv,vec2(90,90),2),n=fb(uv,vec2(4,4),4);
    h=.5+.3*(s-.5);c=vec3(.97+.06*n);k=.42+.12*n;`}
}
export const namaTekstur=Object.keys(resep)

const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const isi=r=>`precision highp float;varying vec2 vUv;
uniform float uMode,uPx,uAmp,uCelah;uniform vec3 uA,uB;${derauGLSL}
void resep(vec2 uv,out float h,out vec3 c,out float k,out float m){
  h=.5;c=vec3(1);k=.6;m=1.;${r}
}
void main(){
  float h,k,m,a,b,e,x,z;vec3 c,d;
  resep(vUv,h,c,k,m);
  if(uMode<.5){gl_FragColor=vec4(sqrt(clamp(c*.5,0.,1.)),m);return;}
  resep(vUv+vec2(uPx,0),a,d,x,z);resep(vUv+vec2(0,uPx),b,d,x,z);
  float sekitar=0.;
  for(int i=0;i<4;i++){
    vec2 o=vec2(i<2?1.:-1.,mod(float(i),2.)<.5?1.:-1.)*uPx*5.;
    resep(vUv+o,e,d,x,z);sekitar+=.25*e;
  }
  vec3 n=normalize(vec3(vec2(h-a,h-b)*uAmp/uPx,1.));
  gl_FragColor=vec4(n.xy*.5+.5,clamp(k,0.,1.),clamp(1.-max(0.,sekitar-h)*uCelah,0.,1.));
}`

export function pelukis(renderer,{ukuran=512,anisotropi=4}={}){
  const adegan=new Scene(),kamera=new OrthographicCamera(-1,1,1,-1,0,1)
  const bidang=new Mesh(new PlaneGeometry(2,2))
  bidang.frustumCulled=false
  adegan.add(bidang)
  const simpanan=new Map(),bahan=[]

  function sasaran(lebar,tinggi,{ulang=true,mip=true,tipe=UnsignedByteType,...lain}={}){
    const t=new WebGLRenderTarget(lebar,tinggi,{depthBuffer:false,type:tipe,generateMipmaps:mip,
      minFilter:mip?LinearMipmapLinearFilter:LinearFilter,magFilter:LinearFilter,
      wrapS:ulang?RepeatWrapping:ClampToEdgeWrapping,wrapT:ulang?RepeatWrapping:ClampToEdgeWrapping,...lain})
    t.texture.anisotropy=mip?anisotropi:1
    return t
  }
  /** Gambar satu layar penuh ke sasaran. Dipakai juga oleh langit dan pascaproses. */
  function gambar(material,ke){
    const lama=renderer.getRenderTarget(),otomatis=renderer.autoClear
    renderer.autoClear=false
    bidang.material=material
    renderer.setRenderTarget(ke)
    renderer.render(adegan,kamera)
    renderer.setRenderTarget(lama)
    renderer.autoClear=otomatis
  }
  function layar(fragmen,uniforms={},opsi={}){
    const m=new ShaderMaterial({vertexShader:vs,fragmentShader:fragmen,uniforms,depthTest:false,depthWrite:false,
      blending:NoBlending,toneMapped:false,...opsi})
    bahan.push(m)
    return m
  }

  /** Tekstur bernama. `a`,`b` adalah warna ubin, `biji` mengubah pola tanpa mengubah bahan. */
  function tekstur(nama,{biji=1,a=[.98,.95,.88],b=[.2,.5,.56],besar=1}={}){
    const kunci=[nama,biji,a,b,besar].join()
    if(simpanan.has(kunci))return simpanan.get(kunci)
    const r=resep[nama]
    if(!r)throw new Error('Tekstur tidak dikenal: '+nama)
    const sisi=Math.min(2048,ukuran*besar)
    const m=layar(isi(r.glsl),{uMode:{value:0},uPx:{value:1/sisi},uAmp:{value:r.amp},uCelah:{value:r.celah},
      uBiji:{value:biji%97+.5},uA:{value:new Vector3(...a)},uB:{value:new Vector3(...b)}})
    const rona=sasaran(sisi,sisi),relief=sasaran(sisi,sisi)
    gambar(m,rona)
    m.uniforms.uMode.value=1
    gambar(m,relief)
    const hasil={rona:rona.texture,relief:relief.texture,buang(){rona.dispose();relief.dispose()}}
    simpanan.set(kunci,hasil)
    return hasil
  }

  /** Empat derau sekaligus untuk pelapukan, kabut, riak dan variasi besar. */
  function derau(){
    if(simpanan.has('derau'))return simpanan.get('derau').rona
    const m=layar(`precision highp float;varying vec2 vUv;${derauGLSL}
      float s(float x){return smoothstep(.18,.82,x);}
      void main(){vec3 q=sel(vUv+.03*(fb(vUv,vec2(6,6),3)-.5),vec2(7,7));
      gl_FragColor=vec4(s(fb(vUv,vec2(3,3),6)),s(fb(vUv+.43,vec2(7,7),6)),1.-q.x,s(fb(vUv+.17,vec2(23,23),4)));}`,{uBiji:{value:5.5}})
    const t=sasaran(256,256)
    gambar(m,t)
    simpanan.set('derau',{rona:t.texture,buang(){t.dispose()}})
    return t.texture
  }

  return {tekstur,derau,gambar,layar,sasaran,ukuran,
    buang(){
      for(const t of simpanan.values())t.buang()
      for(const m of bahan)m.dispose()
      bidang.geometry.dispose()
      simpanan.clear()
    }}
}
export {Vector2}
