// Air dengan pantulan bidang yang sebenarnya: dunia digambar ulang dari kamera cermin, lalu digoyang riak.
// Peta kedalaman dari atas memberi warna dangkal, buih di tepi batu dan tiang, serta garis pantai.
import {HalfFloatType,Matrix4,Mesh,OrthographicCamera,PerspectiveCamera,Plane,PlaneGeometry,Quaternion,CircleGeometry,ShaderMaterial,
  Vector2,Vector3,Vector4,Color,DoubleSide} from './tiga.mjs'
import {kabutGLSL} from './bahan.mjs'
import {derauGLSL} from './lukis.mjs'

/**
 * Satu bidang pantul untuk tiap dunia. jenis: 'air' (laut dan kolam), 'es' (berurat retak dan berembun beku),
 * 'lantai' (marmer, kaca, logam basah: lantainya sendiri tetap terlihat di bawah pantulannya).
 */
const jenisAir={
  air:{},
  es:{ombak:.09,jernih:.8,kilap:.16,dangkal:'#cfe9f0',dalam:'#4f8fb4',buih:'#f6fcff'},
  lantai:{ombak:.025,kilap:.2,buih:'#ffffff'}
}
export function buatAir(M,o={}){
  o={y:0,kilap:0,luas:420,pusat:[0,0],petak:44,dangkal:'#3fb6ab',dalam:'#0d4a63',buih:'#eafaf4',ombak:1,jernih:1,arus:[.6,.25],...jenisAir[o.jenis||'air'],...o}
  const {lukis,U,renderer,adegan}=M,w=c=>({value:new Color(c)})
  // Lantai yang kering tidak meninggalkan garis basah dan lumut di kaki benda.
  U.uAir.value=o.jenis==='lantai'?o.y-2.5:o.y

  const tN=lukis.sasaran(256,256)
  lukis.gambar(lukis.layar(`precision highp float;varying vec2 vUv;${derauGLSL}
    float t(vec2 u){float a=fb(u+.06*vec2(fb(u,vec2(3,3),3),fb(u+.4,vec2(3,3),3)),vec2(4,4),5);return 1.-abs(a*2.-1.);}
    void main(){float e=1./256.,a=t(vUv);gl_FragColor=vec4(.5+(t(vUv+vec2(e,0))-a)*7.,.5+(t(vUv+vec2(0,e))-a)*7.,a,1.);}`,{uBiji:{value:4.5}}),tN)

  // Tinggi dasar (r) dan apa yang menembus permukaan (g), dilihat tegak lurus dari atas.
  const petaRT=lukis.sasaran(512,512,{ulang:false,tipe:HalfFloatType})
  petaRT.depthBuffer=true
  const petaBahan=new ShaderMaterial({side:DoubleSide,toneMapped:false,uniforms:{uAir:U.uAir},
    vertexShader:`varying float vY;void main(){vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      p=modelMatrix*p;vY=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
    // Kamera berada tepat di muka air, jadi sisi dalam yang terlihat berarti benda itu menembus permukaan.
    fragmentShader:'varying float vY;uniform float uAir;void main(){gl_FragColor=gl_FrontFacing?vec4(vY,0.,0.,1.):vec4(uAir+.05,1.,0.,1.);}'})

  const sisi=Math.max(32,Math.round(256*(M.mutu.cermin||.4)))
  const cerminRT=lukis.sasaran(sisi,sisi,{ulang:false,mip:false,tipe:HalfFloatType})
  cerminRT.depthBuffer=true
  const matriks=new Matrix4(),riak=Array.from({length:8},()=>new Vector4(0,0,-99,0))
  let riakKe=0
  const u={...U,uN:{value:tN.texture},uPeta:{value:petaRT.texture},uCermin:{value:cerminRT.texture},uLangit:{value:M.langit?.peta||null},
    uMat:{value:matriks},uDangkal:w(o.dangkal),uDalam:w(o.dalam),uBuih:w(o.buih),uRiak:{value:riak},uOmbak:{value:o.ombak},uJernih:{value:o.jernih},
    uArus:{value:new Vector2(...o.arus)},uBatas:{value:new Vector4(o.pusat[0]-o.petak/2,o.pusat[1]-o.petak/2,o.petak,0)},
    uPantul:{value:M.mutu.cermin>0?1:0},uKilap:{value:o.kilap},uCahaya:{value:new Color(1,1,1)}}
  const bahan=new ShaderMaterial({transparent:true,uniforms:u,toneMapped:false,defines:o.jenis==='es'?{ES:1}:o.jenis==='lantai'?{LANTAI:1}:{},
    vertexShader:`varying vec3 vDunia;varying vec4 vC;uniform mat4 uMat;void main(){vec4 p=modelMatrix*vec4(position,1.);vDunia=p.xyz;vC=uMat*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`precision highp float;varying vec3 vDunia;varying vec4 vC;
      uniform sampler2D uN,uPeta,uCermin,uLangit,uDerau;uniform vec3 uDangkal,uDalam,uBuih,uCahaya;uniform vec4 uRiak[8],uBatas;uniform vec2 uArus;uniform float uOmbak,uJernih,uPantul,uKilap;
      ${kabutGLSL}
      vec3 langit(vec3 d){return texture2D(uLangit,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5)).rgb;}
      void main(){
        vec2 p=vDunia.xz;float t=uWaktu,jauh=distance(cameraPosition,vDunia);
        vec2 a=uArus*t;
        vec2 n=(texture2D(uN,p*.052+a*.013).xy-.5)*1.1+(texture2D(uN,p.yx*.13-a*.021+.3).xy-.5)*.8;
        vec3 halus=texture2D(uN,p*.37+a*.05).xyz;
        n+=(halus.xy-.5)*.5*smoothstep(46.,8.,jauh);
        n*=uOmbak;
        for(int i=0;i<8;i++){
          vec4 r=uRiak[i];float b=t-r.z;if(b>5.||b<0.)continue;
          vec2 v=p-r.xy;float d=length(v),q=d-b*1.25;
          n+=v/max(d,.05)*sin(q*11.)*exp(-abs(q)*3.2-b*1.1)*r.w*1.4;
        }
        vec3 N=normalize(vec3(n.x*.16,1.,n.y*.16)),V=normalize(cameraPosition-vDunia);
        float f=.022+.978*pow(1.-max(0.,dot(N,V)),5.);
        vec2 g=(p-uBatas.xy)/uBatas.z;float dalamPeta=smoothstep(0.,.04,min(min(g.x,g.y),min(1.-g.x,1.-g.y)));g.y=1.-g.y;
        vec2 muka=mix(vec2(-9.,0.),texture2D(uPeta,g+n*.0009).rg,dalamPeta);
        float dekat=textureLod(uPeta,g,2.4).g*dalamPeta,lebarTepi=(textureLod(uPeta,g,4.).g*.55+textureLod(uPeta,g,5.2).g*.6)*dalamPeta;
        float h=min(max(0.,uAir-muka.x),mix(9.,.12,smoothstep(0.,.62,lebarTepi)));
        float pekat=1.-exp(-h*1.05/uJernih);
        vec3 air=mix(uDangkal,uDalam,pekat);
        float s=max(0.,dot(-V,uMatahari)*.5+.5);
        air*=uCahaya*(.72+.6*max(0.,uMatahari.y)+.4*s*halus.z);
        vec3 R=reflect(-V,N);R.y=abs(R.y);
        vec3 pantul=langit(normalize(R));
        if(uPantul>.5){
          vec2 c=vC.xy/vC.w+n*vec2(.035,.06)*clamp(6./jauh,.12,1.);
          vec3 k=texture2D(uCermin,c).rgb;
          pantul=mix(pantul,k,uPantul*smoothstep(0.,.02,min(min(c.x,c.y),min(1.-c.x,1.-c.y))));
        }
        float kuat=clamp(f*1.15+.05+uKilap,0.,1.);
        #ifdef LANTAI
        // Lantai mengilap hanya menambahkan pantulan. Pola dan bayangannya sendiri tetap terlihat.
        float gosok=texture2D(uDerau,p*.21).g;
        kuat*=.72+.4*gosok;
        vec4 kbL=kabut(vDunia,cameraPosition);
        gl_FragColor=vec4(mix(pantul,kbL.rgb,kbL.a),clamp(kuat,0.,1.));
        return;
        #endif
        #ifdef ES
        // Retakan terang di dalam es, embun beku yang memburamkan pantulan, dan salju tipis di kaki benda.
        vec2 geser=V.xz/max(V.y,.25)*.16;
        float r1=texture2D(uN,p*.031+.2).z,r2=texture2D(uN,(p-geser)*.074+.6).z,beku=smoothstep(.36,.78,texture2D(uDerau,p*.12).r*.7+texture2D(uDerau,p*.47).g*.42);
        float retak=smoothstep(.955,.998,r1)*.75+smoothstep(.965,.999,r2)*.5;
        air=mix(air,uBuih*uCahaya*(.5+.42*max(0.,uMatahari.y)+.2),clamp(retak*.62+beku*.3,0.,.85));
        kuat*=1.-.72*beku;
        #endif
        vec3 w=mix(air,pantul,kuat);
        // Kilau matahari pecah oleh riak kecil.
        vec3 Nk=normalize(vec3((n.x+(halus.x-.5)*1.6)*.2,1.,(n.y+(halus.y-.5)*1.6)*.2));
        float k=pow(max(0.,dot(reflect(-uMatahari,Nk),V)),420.);
        w+=uKabutCahaya*uCahaya*k*7.*clamp(uOmbak*1.4,.1,1.);
        float b=texture2D(uDerau,p*.33+a*.04).g*.6+texture2D(uDerau,p*.9-a*.07).b*.5;
        float gelombang=.05*sin(t*1.1+b*6.+lebarTepi*9.);
        float tepi=smoothstep(.1,.5,dekat+gelombang),pantai=smoothstep(.3,.0,uAir-muka.x)*(1.-muka.y);
        float susul=smoothstep(.045,.0,abs(lebarTepi-.2-.05*sin(t*.7+b*4.)))*.5;
        float buih=clamp(smoothstep(.62,1.05,b+max(tepi,pantai)*.62)*max(tepi,pantai)*1.6+smoothstep(.45,.75,b)*susul,0.,1.);
        #ifdef ES
        buih=smoothstep(.12,.6,dekat+b*.16-.1)*.8;
        #endif
        w=mix(w,uBuih*uCahaya*(.55+.4*uMatahari.y+.25),buih*.8);
        float alfa=max(max(pekat*.97,f),buih);
        vec4 kb=kabut(vDunia,cameraPosition);
        gl_FragColor=vec4(mix(w,kb.rgb,kb.a),mix(clamp(alfa+.12,0.,1.),1.,kb.a));
      }`})
  const muka=new Mesh(o.bundar?new CircleGeometry(o.bundar,64):new PlaneGeometry(o.luas,o.luas),bahan)
  muka.rotation.x=-Math.PI/2
  muka.position.set(o.pusat[0],o.y,o.pusat[1])
  muka.renderOrder=2
  muka.layers.set(1)
  muka.name='air'
  adegan.add(muka)

  const kamera=new PerspectiveCamera(),bidang=new Plane(),q=new Quaternion(),v=new Vector3(),arah=new Vector3(),atas=new Vector3(),klip=new Vector4(),qk=new Vector4()
  const bias=new Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1)
  function ukur(l,t){if(M.mutu.cermin>0)cerminRT.setSize(Math.max(16,Math.round(l*M.mutu.cermin)),Math.max(16,Math.round(t*M.mutu.cermin)))}
  /** Gambar dunia dari bawah permukaan. Bidang dekat kamera cermin dimiringkan tepat ke muka air. */
  function pantulkan(k){
    if(!(M.mutu.cermin>0)||!u.uPantul.value||k.position.y<=o.y+.02)return false
    kamera.position.set(k.position.x,2*o.y-k.position.y,k.position.z)
    k.getWorldQuaternion(q)
    arah.set(0,0,-1).applyQuaternion(q);atas.set(0,1,0).applyQuaternion(q)
    arah.y*=-1;atas.y*=-1
    kamera.up.copy(atas).negate()
    v.copy(kamera.position).add(arah)
    kamera.up.set(-atas.x,-atas.y,-atas.z)
    kamera.lookAt(v)
    kamera.projectionMatrix.copy(k.projectionMatrix)
    kamera.updateMatrixWorld()
    matriks.copy(bias).multiply(kamera.projectionMatrix).multiply(kamera.matrixWorldInverse)
    bidang.setComponents(0,1,0,-o.y+.02).applyMatrix4(kamera.matrixWorldInverse)
    klip.set(bidang.normal.x,bidang.normal.y,bidang.normal.z,bidang.constant)
    const e=kamera.projectionMatrix.elements
    qk.set((Math.sign(klip.x)+e[8])/e[0],(Math.sign(klip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    klip.multiplyScalar(2/klip.dot(qk))
    e[2]=klip.x;e[6]=klip.y;e[10]=klip.z+1;e[14]=klip.w
    kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert()
    renderer.setRenderTarget(cerminRT)
    renderer.clear()
    renderer.render(adegan,kamera)
    renderer.setRenderTarget(null)
    return true
  }

  /** Panggil sekali setelah dunia diam terpasang, dan lagi bila daratan berubah. */
  function petakan(){
    const R=o.petak/2,k=new OrthographicCamera(-R,R,R,-R,0,60)
    k.position.set(o.pusat[0],o.y+.02,o.pusat[1])
    k.up.set(0,0,-1);k.lookAt(o.pusat[0],o.y-9,o.pusat[1]);k.updateMatrixWorld()
    const lama=adegan.overrideMaterial,lingkungan=adegan.environment,tampak=[]
    adegan.traverse(x=>{if(x.isMesh&&x.visible&&(x===muka||x.material.transparent||x.userData.tanpaPeta)){x.visible=false;tampak.push(x)}})
    if(M.langit)M.langit.grup.visible=false
    adegan.overrideMaterial=petaBahan
    renderer.setRenderTarget(petaRT)
    renderer.setClearColor(new Color(o.y-9,0,0),1)
    renderer.clear()
    renderer.render(adegan,k)
    renderer.setRenderTarget(null)
    adegan.overrideMaterial=lama;adegan.environment=lingkungan
    if(M.langit)M.langit.grup.visible=true
    for(const x of tampak)x.visible=true
  }
  M.simpanBuang(()=>{tN.dispose();petaRT.dispose();cerminRT.dispose();bahan.dispose();muka.geometry.dispose();petaBahan.dispose()})
  return {muka,y:o.y,ukur,pantulkan,petakan,u,
    /** Lingkaran riak, misalnya saat benda jatuh atau kapal merapat. */
    riak(x,z,kuat=1){riak[riakKe++%8].set(x,z,U.uWaktu.value,kuat);M.bangun(5)},
    aturPantulan(n){u.uPantul.value=n},
    /** Naik atau turunkan muka air. Panggil petakan lagi sesudahnya supaya tepinya ikut. */
    aturY(y){o.y=muka.position.y=y;U.uAir.value=y}}
}
