// Angka dan tulisan di benda 3D. Digambar ke kanvas kecil dengan huruf aplikasi, lalu dipakai ulang.
import {CanvasTexture,Color,Group,LinearFilter,LinearMipmapLinearFilter,Mesh,PlaneGeometry,ShaderMaterial,DoubleSide} from './tiga.mjs'
import {kabutGLSL} from './bahan.mjs'
import {kotak} from './bentuk.mjs'

const T=96
export function buatAngka(M){
  const simpanan=new Map(),bidang=new PlaneGeometry(1,1)
  function tekstur(teks,{tebal=900,huruf='Nunito'}={}){
    const kunci=teks+tebal
    if(simpanan.has(kunci))return simpanan.get(kunci)
    const c=document.createElement('canvas'),k=c.getContext('2d'),baris=String(teks).split('\n'),f=`${tebal} ${T}px ${huruf}, sans-serif`
    k.font=f
    const l=Math.ceil(Math.max(...baris.map(b=>k.measureText(b).width)))+T*.4,t=T*1.18*baris.length+T*.1
    c.width=Math.max(8,l);c.height=Math.ceil(t)
    k.font=f;k.textAlign='center';k.textBaseline='middle';k.fillStyle='#fff'
    baris.forEach((b,i)=>k.fillText(b,c.width/2,T*1.18*(i+.5)+T*.09))
    const x=new CanvasTexture(c)
    x.minFilter=LinearMipmapLinearFilter;x.magFilter=LinearFilter;x.generateMipmaps=true;x.anisotropy=M.mutu.anisotropi
    const h={x,l:c.width/T,t:c.height/T}
    simpanan.set(kunci,h)
    return h
  }
  function tinta(warna='#1e2f42',terang=1){
    return new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
      uniforms:{...M.U,uT:{value:null},uC:{value:new Color(warna)},uK:{value:terang}},
      vertexShader:'varying vec2 vUv;varying vec3 vDunia;void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vDunia=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia;uniform sampler2D uT;uniform vec3 uC;uniform float uK;${kabutGLSL}
        void main(){float a=texture2D(uT,vUv).a;if(a<.02)discard;vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(uC*uK,k.rgb,k.a),a);}`})
  }
  /** Tulisan datar. `tinggi` adalah tinggi huruf dalam satuan dunia. ganti(teks) mengubah isinya. */
  function tulisan(teks,{tinggi=.3,warna='#1e2f42',terang=1,maks=Infinity}={}){
    const m=new Mesh(bidang,tinta(warna,terang))
    m.renderOrder=5
    m.userData.tanpaPeta=true
    m.ganti=n=>{
      n=String(n)
      if(m.userData.teks===n)return m
      m.userData.teks=n
      const h=tekstur(n),s=Math.min(tinggi,maks/h.l)
      m.material.uniforms.uT.value=h.x
      m.scale.set(h.l*s,h.t*s,1)
      m.visible=n!==''
      M.bangun(1)
      return m
    }
    m.aturWarna=w=>{m.material.uniforms.uC.value.set(w);return m}
    return m.ganti(teks)
  }
  /** Papan nama berbingkai kuningan dengan tulisan di depannya. Berdiri di y=0, menghadap +z. */
  function papanTulis(teks,{l=1.3,t=.62,tinggi=.36,bahan='marmer',warna,tinta:w='#1e2f42',kaki=0}={}){
    const g=new Group(),isi=new Mesh(kotak(l,t,.08,{r:.03,ruas:2}),M.bahan(bahan,warna?{warna}:{})),tepi=new Mesh(kotak(l+.1,t+.1,.06,{r:.03,ruas:2}),M.bahan('kuningan'))
    tepi.position.set(0,-.05,-.018)
    const h=tulisan(teks,{tinggi,warna:w,maks:l*.9})
    h.position.set(0,t/2,.045)
    const atas=new Group()
    atas.position.y=kaki
    atas.add(tepi,isi,h)
    g.add(atas)
    if(kaki)for(const x of [-l*.32,l*.32]){const k=new Mesh(kotak(.07,kaki+.05,.06,{r:.015}),M.bahan('kayuTua'));k.position.set(x,0,-.02);g.add(k)}
    g.traverse(x=>{if(x.isMesh&&x!==h){x.castShadow=x.receiveShadow=true}})
    g.ganti=n=>{h.ganti(n);return g}
    g.tulisan=h
    return g
  }
  M.simpanBuang(()=>{for(const h of simpanan.values())h.x.dispose();bidang.dispose()})
  return {tulisan,papanTulis,tekstur}
}
