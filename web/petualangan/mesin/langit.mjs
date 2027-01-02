// Langit, matahari dan planet. Langit dilukis sekali ke peta panorama, lalu dipakai untuk latar,
// pantulan bahan (PMREM) dan warna kabut. Hanya ada satu matahari, jadi semua bayangan searah.
import {BackSide,Color,DirectionalLight,DoubleSide,EquirectangularReflectionMapping,Group,HalfFloatType,Mesh,PMREMGenerator,
  RingGeometry,ShaderMaterial,SphereGeometry,Vector3,Vector4} from './tiga.mjs'
import {derauGLSL} from './lukis.mjs'

export const derau3=/* glsl */`
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<8;i++){if(i>=n)break;s+=a*n3(p);t+=a;p=p*2.03+7.1;a*=.5;}return s/t;}`

/** Arah dari sudut kompas dan ketinggian dalam derajat. 0 berarti ke depan layar (-z), positif ke kanan. */
export const arah=(putar,angkat)=>{
  const a=putar*Math.PI/180,b=angkat*Math.PI/180
  return new Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b))
}

const jenisPlanet={
  gas:`float t=f3(vec3(p*3.)+uAcak,4);float y=p.y*uPita+1.6*(t-.5)+.5*(f3(p*9.+uAcak,3)-.5);
    float b=.5+.5*sin(y*3.14159);float g=smoothstep(.2,.8,f3(vec3(y*1.7,uAcak,2.),3));
    c=mix(mix(uA,uB,b),uC,g*.55);c*=.82+.36*t;`,
  samudra:`float t=f3(p*2.4+uAcak,6),r=f3(p*7.+uAcak,4);
    c=mix(uA,uB,smoothstep(.35,.7,t));
    float aw=smoothstep(.5,.72,f3(p*vec3(2.6,4.2,2.6)+vec3(t*1.8)+uAcak*2.,6));
    c=mix(c,uC,aw*.85);c=mix(c,vec3(.95,1.,1.),smoothstep(.8,.93,abs(p.y)+.12*(r-.5)));`,
  batu:`float t=f3(p*3.+uAcak,6),k=0.;
    for(int i=0;i<3;i++){float s=3.+5.*float(i);vec3 q=p*s+uAcak,j=floor(q);float d=9.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z);vec3 h=vec3(h3(j+o),h3(j+o+9.),h3(j+o+17.));d=min(d,length(o+h-fract(q)));}
      k+=(smoothstep(.36,.3,d)*-.22+smoothstep(.05,.0,abs(d-.38))*.2)*(1.-.25*float(i));}
    c=mix(uA,uB,t)*(1.+k);c=mix(c,uC,smoothstep(.62,.8,t)*.5);`,
  es:`float t=f3(p*2.+uAcak,6),r=abs(f3(p*4.+uAcak*3.,4)-.5);
    c=mix(uA,uB,t);c=mix(c,uC,smoothstep(.035,.0,r)*.7);`
}

export function buatLangit(M,o={}){
  o={zenit:'#0a1538',tengah:'#2f5a96',ufuk:'#f2b58a',bawah:'#17475a',nebula:['#7b52c9','#2a9fb4'],awan:.55,bintang:1,biji:3,cahayaLangit:1,lebarUfuk:.2,...o}
  const {lukis,U,adegan}=M
  const m={putar:-52,angkat:24,warna:'#ffd7a3',kuat:3.4,...o.matahari}
  const grup=new Group()
  grup.name='langit'
  adegan.add(grup)
  const sinar=arah(m.putar,m.angkat)
  U.uMatahari.value.copy(sinar)

  const w=c=>({value:new Color(c)})
  const isi=lukis.layar(`precision highp float;varying vec2 vUv;${derau3}
    uniform vec3 uZ,uT,uU,uBw,uN1,uN2,uM,uCm;uniform float uAw,uLing,uAcak,uLebar;
    void main(){
      float a=(vUv.x-.5)*6.2831853,b=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
      float y=d.y;vec3 c=mix(uU,uT,smoothstep(-.01,uLebar,y));c=mix(c,uZ,smoothstep(uLebar*.6,uLebar*2.6,y));
      vec3 q=d*1.7+uAcak;float k=f3(q*1.3,4);
      float n=f3(q+1.7*vec3(k,f3(q+5.2,4),k),7),n2=f3(q*1.4-2.3+1.4*vec3(n),6);
      float atas=smoothstep(.02,uLebar*1.1,y);
      c+=uN1*pow(smoothstep(.42,.86,n),1.5)*uAw*atas*2.2+uN2*pow(smoothstep(.45,.85,n2),1.6)*uAw*atas*1.8;
      c*=1.-.35*smoothstep(.5,.3,n)*uAw*atas;
      // Pita awan tipis di dekat cakrawala menangkap warna matahari.
      float s=max(0.,dot(d,uM)),aw=smoothstep(.52,.78,f3(vec3(d.x*3.,y*17.,d.z*3.)+uAcak,5))*smoothstep(.3,.05,y)*smoothstep(-.02,.03,y);
      c=mix(c,mix(uU*1.15,uCm*1.1,pow(s,3.)),aw*.42);
      c+=uCm*(pow(s,5.)*.2+pow(s,28.)*.4+pow(s,220.)*(uLing>.5?6.:1.4));
      if(uLing>.5)c+=uCm*smoothstep(.9965,.9985,s)*30.;
      c=mix(c,uBw*(1.+.4*s),smoothstep(.0,-.07,y));
      gl_FragColor=vec4(c,1.);
    }`,{uZ:w(o.zenit),uT:w(o.tengah),uU:w(o.ufuk),uBw:w(o.bawah),uN1:w(o.nebula[0]),uN2:w(o.nebula[1]),uCm:w(m.warna),
      uM:{value:sinar},uAw:{value:o.awan},uLing:{value:0},uAcak:{value:o.biji*3.71},uLebar:{value:o.lebarUfuk}})
  const L=Math.min(2048,lukis.ukuran*4)
  const peta=lukis.sasaran(L,L/2,{tipe:HalfFloatType,mip:false})
  lukis.gambar(isi,peta)
  // Peta untuk pantulan bahan memuat lingkaran mataharinya juga supaya kuningan berkilau.
  const ling=lukis.sasaran(512,256,{tipe:HalfFloatType,mip:false})
  isi.uniforms.uLing.value=1
  // Dari bawah, benda lebih banyak menerima pantulan tanah yang hangat daripada warna laut.
  isi.uniforms.uBw.value=new Color(o.bawah).lerp(new Color(o.pantulTanah||'#c9a27a'),.62).multiplyScalar(.8)
  lukis.gambar(isi,ling)
  ling.texture.mapping=EquirectangularReflectionMapping
  const pm=new PMREMGenerator(M.renderer),lingkung=pm.fromEquirectangular(ling.texture)
  pm.dispose();ling.dispose()
  adegan.environment=lingkung.texture
  adegan.environmentIntensity=o.cahayaLangit

  const kb={jauh:.011,rendah:.045,surut:.42,mulai:9,warna:o.ufuk,cahaya:m.warna,...o.kabut}
  U.uKabut.value.set(kb.jauh,kb.rendah,kb.surut,kb.mulai)
  U.uKabutWarna.value.set(kb.warna)
  U.uKabutCahaya.value.set(kb.cahaya)

  const bola=new Mesh(new SphereGeometry(1,24,16),new ShaderMaterial({side:BackSide,depthWrite:false,depthTest:false,toneMapped:false,
    uniforms:{...U,uPeta:{value:peta.texture},uBintang:{value:o.bintang},uCm:w(m.warna)},
    vertexShader:'varying vec3 vA;void main(){vA=(modelMatrix*vec4(position,0.)).xyz;vec4 p=viewMatrix*vec4(vA*400.,0.);gl_Position=projectionMatrix*vec4(p.xyz,1.);}',
    fragmentShader:`precision highp float;varying vec3 vA;uniform sampler2D uPeta;uniform float uBintang,uWaktu;uniform vec3 uMatahari,uCm;${derau3}
      float titik(vec3 d,float s,float batas){
        vec3 p=d*s,i=floor(p);float h=h3(i);if(h<batas)return 0.;
        float px=max(length(fwidth(d))*s,.001),r=length(fract(p)-.5-(vec3(h3(i+3.),h3(i+5.),h3(i+9.))-.5)*.5);
        float k=(h-batas)/(1.-batas);
        return smoothstep(max(.09+.13*k,px*1.1),0.,r)*(.35+.9*k*k)*(.78+.22*sin(uWaktu*(1.+2.*h3(i+1.))+h*90.));
      }
      void main(){
        vec3 d=normalize(vA);
        vec3 c=texture2D(uPeta,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5)).rgb;
        float s=dot(d,uMatahari),g=smoothstep(.02,.4,d.y)*uBintang;
        if(g>0.)c+=(titik(d,95.,.972)*vec3(1.,.95,.86)*1.5+titik(d+3.,46.,.985)*vec3(.8,.9,1.)*2.4)*g*(1.-smoothstep(.8,.97,s));
        c+=uCm*(smoothstep(.99935,.9996,s)*22.+pow(max(0.,s),900.)*3.);
        gl_FragColor=vec4(c,1.);
      }`}))
  bola.frustumCulled=false
  bola.renderOrder=-100
  bola.matrixAutoUpdate=false
  grup.add(bola)

  const cahaya=new DirectionalLight(new Color(m.warna),m.kuat)
  cahaya.castShadow=true
  cahaya.shadow.bias=-.0006
  cahaya.shadow.normalBias=.028
  cahaya.shadow.radius=2.4
  adegan.add(cahaya,cahaya.target)
  /** Fokuskan peta bayangan ke tempat yang sedang dilihat. Digeser per texel supaya tepinya tidak berkedip. */
  function sorot(p,jari=9){
    const t=2*jari/cahaya.shadow.mapSize.x,kiri=new Vector3().crossVectors(new Vector3(0,1,0),sinar).normalize(),atas=new Vector3().crossVectors(sinar,kiri)
    const x=Math.round(p.dot(kiri)/t)*t,y=Math.round(p.dot(atas)/t)*t,z=p.dot(sinar)
    cahaya.target.position.copy(kiri).multiplyScalar(x).addScaledVector(atas,y).addScaledVector(sinar,z)
    cahaya.position.copy(cahaya.target.position).addScaledVector(sinar,36)
    const k=cahaya.shadow.camera
    if(k.right!==jari){k.left=k.bottom=-jari;k.right=k.top=jari;k.near=1;k.far=80;k.updateProjectionMatrix()}
    cahaya.target.updateMatrixWorld()
    M.bayangKotor=true
  }

  /**
   * Planet jauh. {putar,angkat,jari,jenis:'gas'|'samudra'|'batu'|'es',warna:[a,b,c],
   *   cincin:{dalam,luar,warna,miring,guling}, bulan:[{jari,orbit,laju,fase,warna}], udara, pita}
   * Bulan beredar pada garis edarnya sendiri dengan laju tetap.
   */
  function planet(p){
    p={putar:20,angkat:14,jari:34,jarak:300,jenis:'gas',warna:['#c9926a','#f0d3a5','#8a5a4a'],udara:'#ffd9b0',biji:1,pita:7,condong:.3,laju:.004,...p}
    const g=new Group(),pusat=arah(p.putar,p.angkat).multiplyScalar(p.jarak)
    g.position.copy(pusat)
    g.userData.pusat=pusat
    g.rotation.set(p.condong,0,p.condong*.6)
    const lukisan=lukis.layar(`precision highp float;varying vec2 vUv;${derau3}uniform vec3 uA,uB,uC;uniform float uAcak,uPita;
      void main(){float a=vUv.x*6.2831853,b=(vUv.y-.5)*3.14159265;vec3 p=vec3(-cos(a)*cos(b),sin(b),sin(a)*cos(b)),c=vec3(1);{${jenisPlanet[p.jenis]}}
      gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);}`,{uA:w(p.warna[0]),uB:w(p.warna[1]),uC:w(p.warna[2]),uAcak:{value:p.biji*2.37},uPita:{value:p.pita}})
    const s=Math.min(1024,lukis.ukuran*2),t=lukis.sasaran(s,s/2)
    lukis.gambar(lukisan,t)
    const umum=`uniform vec3 uPusat,uUdara;uniform vec4 uJari;`
    const u={...U,uTex:{value:t.texture},uPusat:{value:pusat},uUdara:w(p.udara),uJari:{value:new Vector4(p.jari,p.cincin?p.jari*(p.cincin.dalam||1.35):0,p.cincin?p.jari*(p.cincin.luar||2.2):0,p.redup??1)},
      uSumbu:{value:new Vector3(0,1,0)},uGeser:{value:0}}
    const badan=new Mesh(new SphereGeometry(p.jari,56,36),new ShaderMaterial({uniforms:u,toneMapped:false,
      vertexShader:'varying vec3 vN,vP;varying vec2 vUv;void main(){vUv=uv;vN=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`precision highp float;varying vec3 vN,vP;varying vec2 vUv;uniform sampler2D uTex;uniform vec3 uMatahari,uKabutWarna,uSumbu;uniform float uGeser;${umum}
        void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec3 c=texture2D(uTex,vec2(vUv.x+uGeser,vUv.y)).rgb;c*=c;
        float l=dot(n,uMatahari),t=smoothstep(-.12,.5,l);
        if(uJari.y>0.){float k=dot(uPusat-vP,uSumbu)/dot(uMatahari,uSumbu);vec3 q=vP+uMatahari*k-uPusat;float r=length(q);
          if(k>0.&&r>uJari.y&&r<uJari.z)t*=.45+.3*sin(r*2.1);}
        float f=pow(1.-max(0.,dot(n,v)),3.);
        c=c*(t*1.25+.03)+uUdara*f*(.12+.95*smoothstep(-.25,.45,l));
        float h=normalize(vP-cameraPosition).y;
        c=mix(c,uKabutWarna,smoothstep(.34,-.04,h)*.62);
        gl_FragColor=vec4(c*uJari.w,1.);}`}))
    g.add(badan)
    const gerak=[]
    if(p.cincin){
      const c={warna:'#e8d2ac',miring:.42,guling:.18,...p.cincin}
      const ring=new Mesh(new RingGeometry(u.uJari.value.y,u.uJari.value.z,128,1),new ShaderMaterial({uniforms:{...u,uWarna:w(c.warna)},transparent:true,side:DoubleSide,depthWrite:false,toneMapped:false,
        vertexShader:'varying vec3 vP;varying float vR;void main(){vR=length(position.xy);vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:`precision highp float;varying vec3 vP;varying float vR;uniform vec3 uWarna,uMatahari,uKabutWarna;${umum}${derau3}
          void main(){float r=(vR-uJari.y)/(uJari.z-uJari.y),a=.2+.8*n3(vec3(r*26.,3.,1.));a*=.55+.45*n3(vec3(r*90.,7.,1.));
          a*=smoothstep(0.,.05,r)*smoothstep(1.,.9,r)*(1.-.92*smoothstep(.025,.0,abs(r-.62)));
          vec3 q=vP-uPusat;float k=dot(q,uMatahari);float d=length(q-uMatahari*k);float b=k<0.?smoothstep(uJari.x*.97,uJari.x*1.03,d):1.;
          float h=normalize(vP-cameraPosition).y,kb=smoothstep(.34,-.04,h)*.62;
          vec3 w=mix(uWarna*(.12+.95*b),uKabutWarna,kb);gl_FragColor=vec4(w*uJari.w,a*.9*(1.-kb*.55));}`}))
      ring.rotation.set(-Math.PI/2+c.miring,c.guling,0)
      g.add(ring)
      g.updateMatrixWorld(true)
      u.uSumbu.value.set(0,0,1).applyMatrix4(ring.matrixWorld.clone().setPosition(0,0,0)).normalize()
    }
    for(const b of p.bulan||[]){
      const mb=new Mesh(new SphereGeometry(b.jari,20,14),new ShaderMaterial({uniforms:{...U,uWarna:w(b.warna||'#d8d2c8')},toneMapped:false,
        vertexShader:'varying vec3 vN,vP;void main(){vN=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:`precision highp float;varying vec3 vN,vP;uniform vec3 uWarna,uMatahari,uKabutWarna;${derau3}
          void main(){vec3 n=normalize(vN);float l=smoothstep(-.08,.55,dot(n,uMatahari));float h=normalize(vP-cameraPosition).y;
          vec3 c=uWarna*(.72+.5*f3(n*5.,4))*(l*1.2+.025);gl_FragColor=vec4(mix(c,uKabutWarna,smoothstep(.34,-.04,h)*.6),1.);}`}))
      g.add(mb)
      gerak.push(t=>{const a=(b.fase||0)+t*(b.laju||.02),R=p.jari*(b.orbit||2.8);mb.position.set(Math.cos(a)*R,Math.sin(a)*R*(b.miring??.12),Math.sin(a)*R)})
    }
    for(const f of gerak)f(0)
    M.ambien(t=>{u.uGeser.value=-t*p.laju;for(const f of gerak)f(t)})
    grup.add(g)
    M.simpanBuang(()=>t.dispose())
    return g
  }
  for(const p of o.planet||[])planet(p)

  // Langit selalu berpusat di kamera, planet ikut supaya terasa sangat jauh.
  M.sebelumGambar(k=>{for(const c of grup.children)if(c!==bola){c.userData.asal??=c.position.clone();c.position.copy(c.userData.asal).addScaledVector(k.position,.94);c.userData.pusat?.copy(c.position);c.updateMatrixWorld()}})
  M.simpanBuang(()=>{peta.dispose();lingkung.dispose();cahaya.dispose()})
  return {grup,cahaya,sinar,sorot,planet,peta:peta.texture,kabut:kb,
    /** Redup atau terangkan seluruh dunia, misalnya saat mercusuar menyala. */
    terang(n){cahaya.intensity=m.kuat*n;adegan.environmentIntensity=o.cahayaLangit*(.35+.65*n)}}
}
