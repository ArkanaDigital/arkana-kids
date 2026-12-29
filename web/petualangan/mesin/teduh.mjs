// Bayangan lembut dari langit (ambient occlusion). GPU melihat dunia dari puluhan arah lalu menghitung,
// untuk setiap titik, seberapa banyak langit yang terlihat. Hasilnya menetap di geometri, jadi gratis saat bermain.
import {BufferGeometry,BufferAttribute,DepthTexture,HalfFloatType,Mesh,NearestFilter,OrthographicCamera,Points,Scene,ShaderMaterial,
  Vector3,WebGLRenderTarget,UnsignedByteType,DoubleSide,CustomBlending,OneFactor,NoBlending,Matrix4} from './tiga.mjs'

export function bakarTeduh(M,mesh,{pusat=new Vector3(),jari=16,arah=M.uji?.arah??M.mutu.arahTeduh,ukuran=768,kuat=1,tambahan=[]}={}){
  const {renderer,lukis}=M
  mesh=mesh.filter(m=>m.geometry.attributes.ao)
  let n=0
  for(const m of mesh)n+=m.geometry.attributes.position.count
  if(!n||!arah)return 0
  const L=512,T=Math.ceil(n/L),opsi={minFilter:NearestFilter,magFilter:NearestFilter,generateMipmaps:false}
  const jumlah=new WebGLRenderTarget(L,T,{...opsi,type:HalfFloatType,depthBuffer:false})
  const hasil=new WebGLRenderTarget(L,T,{...opsi,type:UnsignedByteType,depthBuffer:false})
  const dalam=new WebGLRenderTarget(ukuran,ukuran,{...opsi,depthTexture:new DepthTexture(ukuran,ukuran)})
  const A=new Scene(),B=new Scene()
  A.matrixWorldAutoUpdate=B.matrixWorldAutoUpdate=true
  const isi=new ShaderMaterial({side:DoubleSide,colorWrite:false,vertexShader:`void main(){vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    #endif
    gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
  const PV={value:new Matrix4()},uArah={value:new Vector3()},uBobot={value:1}
  const buang=[isi,jumlah,hasil,dalam]
  let geser=0
  for(const m of mesh){
    const a=new Mesh(m.geometry,isi);a.frustumCulled=false;a.matrixAutoUpdate=false;a.matrix.copy(m.matrixWorld);A.add(a)
    const g=new BufferGeometry()
    g.setAttribute('position',m.geometry.attributes.position)
    g.setAttribute('normal',m.geometry.attributes.normal)
    const t=new ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:CustomBlending,blendSrc:OneFactor,blendDst:OneFactor,
      uniforms:{PV,uArah,uBobot,uD:{value:dalam.depthTexture},uGeser:{value:geser},uT:{value:T}},
      vertexShader:`uniform mat4 PV;uniform vec3 uArah;uniform float uBobot;uniform int uGeser,uT;uniform highp sampler2D uD;varying vec2 vH;
        void main(){
          vec3 n=normalize(mat3(modelMatrix)*normal);vec4 d=modelMatrix*vec4(position,1.);
          vec3 q=(PV*vec4(d.xyz+n*.05+uArah*.03,1.)).xyz*.5+.5;
          float c=1.;
          if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=step(q.z,textureLod(uD,q.xy,0.).r+.0012);
          float w=max(0.,dot(n,uArah)*.92+.08)*uBobot;vH=vec2(c*w,w);
          int id=gl_VertexID+uGeser;
          gl_Position=vec4((float(id%${L})+.5)/${L}.*2.-1.,(float(id/${L})+.5)/float(uT)*2.-1.,0.,1.);gl_PointSize=1.;
        }`,
      fragmentShader:'varying vec2 vH;void main(){gl_FragColor=vec4(vH,0.,1.);}'})
    const p=new Points(g,t);p.frustumCulled=false;p.matrixAutoUpdate=false;p.matrix.copy(m.matrixWorld);B.add(p)
    buang.push(t,g)
    geser+=m.geometry.attributes.position.count
  }
  for(const m of tambahan){const a=m.clone();a.material=isi;a.frustumCulled=false;A.add(a)}
  const R=jari*1.25,k=new OrthographicCamera(-R,R,R,-R,0,R*4),lama=renderer.autoClear
  renderer.autoClear=false
  renderer.setRenderTarget(jumlah);renderer.setClearColor(0,0);renderer.clear()
  for(let i=0;i<arah;i++){
    // Sebaran bola merata (Fibonacci). Cahaya dari bawah cakrawala lebih lemah.
    const y=1-2*(i+.5)/arah,r=Math.sqrt(1-y*y),a=i*2.399963
    uArah.value.set(Math.cos(a)*r,y,Math.sin(a)*r)
    uBobot.value=y>0?1:.4
    k.position.copy(pusat).addScaledVector(uArah.value,R*2)
    k.up.set(Math.abs(y)>.95?1:0,Math.abs(y)>.95?0:1,0)
    k.lookAt(pusat);k.updateMatrixWorld()
    PV.value.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
    renderer.setRenderTarget(dalam);renderer.clear();renderer.render(A,k)
    renderer.setRenderTarget(jumlah);renderer.render(B,k)
  }
  const akhir=lukis.layar(`precision highp float;varying vec2 vUv;uniform sampler2D uS;void main(){vec4 s=texture2D(uS,vUv);
    float v=s.x/max(s.y,.001);gl_FragColor=vec4(clamp(pow(v,${kuat.toFixed(2)}),0.,1.));}`,{uS:{value:jumlah.texture}},{blending:NoBlending})
  lukis.gambar(akhir,hasil)
  const px=new Uint8Array(L*T*4)
  renderer.readRenderTargetPixels(hasil,0,0,L,T,px)
  let i=0
  for(const m of mesh){
    const c=m.geometry.attributes.position.count,a=new Uint8Array(c)
    for(let j=0;j<c;j++)a[j]=px[(i+j)*4]
    m.geometry.setAttribute('ao',new BufferAttribute(a,1,true))
    i+=c
  }
  renderer.setRenderTarget(null)
  renderer.autoClear=lama
  for(const b of buang)b.dispose()
  dalam.depthTexture.dispose()
  return n
}
