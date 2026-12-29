// Pascaproses satu jalur: mekar cahaya, ketajaman lensa, kurva film, warna per lokasi, vinyet dan butir halus.
import {DepthTexture,HalfFloatType,LinearFilter,Vector2,Vector3,Vector4,Color,WebGLRenderTarget,Matrix4} from './tiga.mjs'

export const rona={
  // angkat (bayangan), tengah, terang, jenuh, kontras
  senja:{angkat:[-.004,.006,.02],tengah:[1.02,1,.97],terang:[1.05,1,.93],jenuh:1.1,kontras:1.06},
  pagi:{angkat:[0,.004,.012],tengah:[1.02,1.02,1],terang:[1.03,1.01,.97],jenuh:1.06,kontras:1.03},
  dingin:{angkat:[-.004,.006,.024],tengah:[.97,1,1.05],terang:[1,1.01,1.04],jenuh:1.04,kontras:1.05},
  nebula:{angkat:[.008,-.002,.02],tengah:[1.02,.98,1.03],terang:[1.06,.99,.96],jenuh:1.12,kontras:1.08},
  hujan:{angkat:[-.004,.008,.012],tengah:[.98,1.01,.99],terang:[1.04,1,.92],jenuh:1.02,kontras:1.04},
  malam:{angkat:[-.004,.002,.024],tengah:[.94,.99,1.1],terang:[1.08,1,.88],jenuh:1.08,kontras:1.1},
  netral:{angkat:[0,0,0],tengah:[1,1,1],terang:[1,1,1],jenuh:1,kontras:1}
}

export function buatPasca(M){
  const {lukis,renderer,mutu}=M,N=mutu.mekar?4:0
  const utama=new WebGLRenderTarget(8,8,{type:HalfFloatType,samples:mutu.msaa,minFilter:LinearFilter,magFilter:LinearFilter})
  if(mutu.fokus)utama.depthTexture=new DepthTexture(8,8)
  const turun=Array.from({length:N},()=>lukis.sasaran(8,8,{ulang:false,mip:false,tipe:HalfFloatType}))
  const naik=Array.from({length:Math.max(0,N-1)},()=>lukis.sasaran(8,8,{ulang:false,mip:false,tipe:HalfFloatType}))
  const kabur=mutu.fokus?lukis.sasaran(8,8,{ulang:false,mip:false,tipe:HalfFloatType}):null
  const kepala='precision highp float;varying vec2 vUv;uniform sampler2D uT;uniform vec2 uPx;'
  const mTurun=lukis.layar(kepala+`uniform float uAmbang;void main(){vec3 c=vec3(0);
    for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)*uPx;vec3 s=min(texture2D(uT,vUv+o).rgb,vec3(24.));
      if(uAmbang>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(uAmbang*.72,uAmbang*1.6,l)/(1.+l*.12);}c+=s*.25;}
    gl_FragColor=vec4(c,1.);}`,{uT:{value:null},uPx:{value:new Vector2()},uAmbang:{value:0}})
  const mNaik=lukis.layar(kepala+`uniform sampler2D uB;void main(){vec3 c=texture2D(uT,vUv).rgb*4.;
    for(int i=0;i<4;i++){vec2 o=vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.)*uPx;c+=texture2D(uT,vUv+o).rgb*2.+texture2D(uT,vUv+vec2(o.x+o.y,o.y-o.x)).rgb;}
    gl_FragColor=vec4(texture2D(uB,vUv).rgb*.6+c/16.*.95,1.);}`,{uT:{value:null},uB:{value:null},uPx:{value:new Vector2()}})
  const mKabur=lukis.layar(kepala+`void main(){vec3 c=vec3(0);float t=0.;for(int i=0;i<13;i++){float a=float(i)*2.4,r=sqrt(float(i)/13.)*2.6;
    vec3 s=min(texture2D(uT,vUv+vec2(cos(a),sin(a))*r*uPx).rgb,vec3(8.));float w=1.+dot(s,vec3(.2));c+=s*w;t+=w;}gl_FragColor=vec4(c/t,1.);}`,{uT:{value:null},uPx:{value:new Vector2()}})
  const akhir=lukis.layar(`precision highp float;varying vec2 vUv;uniform sampler2D uT,uB,uK;uniform highp sampler2D uD;uniform vec3 uAngkat,uTengah,uTerang,uPudar;
    uniform vec4 uFokus;uniform vec2 uKam;uniform float uJenuh,uKontras,uPajanan,uMekar,uVinyet,uAcak,uTutup,uGrading;uniform vec2 uPx;
    vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
      vec3 c=texture2D(uT,vUv).rgb;
      ${kabur?`float d=texture2D(uD,vUv).r,z=uKam.x*uKam.y/(uKam.y-d*(uKam.y-uKam.x));
      float k=max(smoothstep(uFokus.x+uFokus.y,uFokus.x+uFokus.y*4.5,z)*uFokus.z,smoothstep(uFokus.x-uFokus.y*.55,uFokus.x-uFokus.y*1.15,z)*uFokus.w);
      c=mix(c,texture2D(uK,vUv).rgb,k);`:''}
      ${N?'c+=texture2D(uB,vUv).rgb*uMekar;':''}
      c*=uPajanan;
      // Sebagian kurva bekerja pada terangnya saja supaya warna lampu tidak berubah jadi putih mendadak.
      float l=dot(c,vec3(.2126,.7152,.0722));vec3 a=film(c*.78),b=c*(film(vec3(l*.78)).r/max(l,1e-4));
      c=mix(a,clamp(b,0.,1.),.3);
      c=pow(c,vec3(1./2.2));
      vec3 g=c*uTerang+uAngkat*(1.-c);
      g=pow(max(g,0.),1./uTengah);
      g=(g-.5)*uKontras+.5;
      g=mix(vec3(dot(g,vec3(.3,.59,.11))),g,uJenuh);
      c=mix(c,g,uGrading);
      vec2 q=(vUv-.5)*vec2(1.05,1.);c*=1.-uVinyet*uGrading*smoothstep(.25,.95,length(q)*1.25);
      c+=(h(gl_FragCoord.xy+uAcak)-.5)*.018;
      c=mix(c,uPudar,uTutup);
      gl_FragColor=vec4(clamp(c,0.,1.),1.);
    }`,{uT:{value:utama.texture},uB:{value:naik[0]?.texture||null},uK:{value:kabur?.texture||null},uD:{value:utama.depthTexture||null},uPx:{value:new Vector2()},
      uAngkat:{value:new Vector3()},uTengah:{value:new Vector3(1,1,1)},uTerang:{value:new Vector3(1,1,1)},uPudar:{value:new Color('#0b1d2c')},
      uFokus:{value:new Vector4(12,6,0,0)},uKam:{value:new Vector2(.1,600)},uJenuh:{value:1},uKontras:{value:1},uPajanan:{value:1},uMekar:{value:.16},
      uVinyet:{value:.3},uAcak:{value:0},uTutup:{value:0},uGrading:{value:1}})
  const u=akhir.uniforms
  const jalan=(m,t,ke,px,lain)=>{
    m.uniforms.uT.value=t.texture;m.uniforms.uPx.value.set(px/t.width,px/t.height)
    if(lain)m.uniforms.uB.value=lain.texture
    lukis.gambar(m,ke)
  }
  return {utama,u,
    ukur(l,t){
      utama.setSize(l,t)
      u.uPx.value.set(1/l,1/t)
      let a=l,b=t
      for(let i=0;i<N;i++){const f=i?2:4;a=Math.max(2,Math.round(a/f));b=Math.max(2,Math.round(b/f));turun[i].setSize(a,b);if(i<N-1)naik[i].setSize(a,b)}
      kabur?.setSize(Math.round(l/3),Math.round(t/3))
    },
    warna(nama,{pajanan=1,vinyet=.3,mekar=.16}={}){
      const r=typeof nama==='string'?rona[nama]:nama
      u.uAngkat.value.set(...r.angkat);u.uTengah.value.set(...r.tengah);u.uTerang.value.set(...r.terang)
      u.uJenuh.value=r.jenuh;u.uKontras.value=r.kontras;u.uPajanan.value=pajanan;u.uVinyet.value=vinyet;u.uMekar.value=mekar
    },
    gambar(kamera){
      u.uKam.value.set(kamera.near,kamera.far)
      if(N){
        mTurun.uniforms.uAmbang.value=1.05
        jalan(mTurun,utama,turun[0],1)
        mTurun.uniforms.uAmbang.value=0
        for(let i=1;i<N;i++)jalan(mTurun,turun[i-1],turun[i],.75)
        for(let i=N-2;i>=0;i--)jalan(mNaik,i===N-2?turun[N-1]:naik[i+1],naik[i],1,turun[i])
      }
      if(kabur&&(u.uFokus.value.z||u.uFokus.value.w))jalan(mKabur,utama,kabur,2.2)
      u.uAcak.value=(u.uAcak.value+17.31)%97
      lukis.gambar(akhir,null)
    },
    buang(){utama.depthTexture?.dispose();utama.dispose();for(const t of [...turun,...naik])t.dispose();kabur?.dispose()}}
}
