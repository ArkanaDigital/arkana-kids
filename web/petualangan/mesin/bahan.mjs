// Bahan fisik untuk semua dunia. Satu tambalan pada MeshStandardMaterial menambahkan tekstur relief,
// pelapukan yang mengikuti dunia (lumut, debu, garis air, tepi aus), kabut ketinggian dan celah gelap.
// Satu shader ini panjang dan ponsel lambat menyusunnya. Karena itu fiturnya dinyalakan lewat uniform, bukan #define:
// puluhan bahan cukup memakai lima atau enam program.
import {Color,DataTexture,DoubleSide,FrontSide,MeshStandardMaterial,Vector2,Vector4,AdditiveBlending,NormalBlending,ShaderMaterial} from './tiga.mjs'

/** Dipakai semua permukaan, termasuk air, supaya jarak memudar dengan warna yang sama. */
export const kabutGLSL=/* glsl */`
uniform vec4 uKabut,uUji;uniform vec3 uKabutWarna,uKabutCahaya,uMatahari;uniform float uAir,uWaktu,uBasah;
vec4 kabut(vec3 p,vec3 mata){
  vec3 v=p-mata;float j=max(length(v),.001);vec3 a=v/j;
  float jauh=max(0.,j-uKabut.w)*uKabut.x,k=clamp(a.y*uKabut.z*j,-12.,12.);
  float rendah=uKabut.y*exp(-uKabut.z*max(0.,mata.y-uAir))*j*(abs(k)>.001?(1.-exp(-k))/k:1.);
  float s=pow(max(0.,dot(a,uMatahari)),6.);
  return vec4(mix(uKabutWarna,uKabutCahaya,s),clamp(1.-exp(-jauh*jauh-min(rendah,20.)),0.,1.)*uUji.w);
}`

const depanV=/* glsl */`
varying vec3 vDunia;varying float vAO;attribute float ao;uniform float uSkala,uWaktu,uAngin;uniform vec2 uBawa;`
const warnaV=/* glsl */`
#if defined(USE_COLOR_ALPHA)
vColor=mix(vec4(1.),color,uBawa.x);
#else
vColor=mix(vec3(1.),color,uBawa.x);
#endif
#ifdef USE_INSTANCING_COLOR
vColor.xyz*=instanceColor.xyz;
#endif`
const depanF=/* glsl */`
varying vec3 vDunia;varying float vAO;uniform sampler2D uDerau;uniform vec4 uLapuk;uniform vec3 uLumut,uDebu,uTembus;uniform float uLumutTinggi;
#ifdef PT_KACA
uniform vec2 uKaca;
#endif
#ifdef PT_LENSA
uniform vec3 uLensa;
#endif
${kabutGLSL}`

const petaF=/* glsl */`
#ifdef PT_LENSA
if(distance(gl_FragCoord.xy,uLensa.xy)>uLensa.z)discard;
#endif
vec4 petaRona=texture2D(map,vMapUv);
vec3 rona=mix(vec3(1),petaRona.rgb*petaRona.rgb*2.,uUji.x);
float serap=mix(1.,petaRona.a,uUji.x);
vec4 relief=texture2D(normalMap,vNormalMapUv);`
const warnaF=/* glsl */`
#if defined(USE_COLOR_ALPHA)
diffuseColor*=vColor;
#elif defined(USE_COLOR)
diffuseColor.rgb*=vColor;
#endif
vec4 bercak=texture2D(uDerau,vDunia.xz*.17+vDunia.y*vec2(.11,.23));
diffuseColor.rgb=mix(rona,diffuseColor.rgb*rona,serap)*mix(1.,.84+.3*bercak.r,uUji.x);`
const kasarF=/* glsl */`
float roughnessFactor=mix(roughness*.6,clamp(roughness*relief.b,.04,1.),uUji.x);`
const normalF=/* glsl */`
vec2 nXY=(relief.xy*2.-1.)*normalScale*uUji.y;
normal=normalize(tbn*vec3(nXY,sqrt(max(.05,1.-dot(nXY,nXY)))));
if(uLapuk.x+uLapuk.y+uLapuk.z+uLapuk.w>0.){
  vec3 nD=inverseTransformDirection(normal,viewMatrix);
  float aktif=uUji.z,celah=1.-relief.a,naik=nD.y*.5+.5;
  // Rusuk yang membulat paling sering tersentuh, jadi warnanya lebih dulu aus.
  float lengkung=length(fwidth(normalize(vNormal)))/max(length(fwidth(vViewPosition)),.0005);
  float aus=uLapuk.w*aktif*smoothstep(4.,16.,lengkung)*smoothstep(.3,.62,bercak.b+.25*bercak.a-.1)*smoothstep(34.,10.,vViewPosition.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.45+.05,aus);
  roughnessFactor=mix(roughnessFactor,.46,aus*.6);
  float debu=uLapuk.y*aktif*smoothstep(.7,1.,naik)*smoothstep(.35,.85,bercak.g+celah*.6);
  diffuseColor.rgb=mix(diffuseColor.rgb,uDebu,debu*.62);
  roughnessFactor=mix(roughnessFactor,.96,debu);
  // Lumut tumbuh di sisi yang menghadap ke atas, di celah, dan sedikit lebih banyak dekat air.
  float lembap=smoothstep(uAir+uLumutTinggi,uAir,vDunia.y+bercak.r*.5);
  float lumut=aktif*smoothstep(.62,.76,(bercak.r*.5+bercak.a*.16+celah*.3+naik*naik*.42+lembap*.16)*(.55+.55*uLapuk.x));
  diffuseColor.rgb=mix(diffuseColor.rgb,uLumut*(.55+.9*bercak.a),lumut);
  roughnessFactor=mix(roughnessFactor,.97,lumut);
  metalnessFactor*=1.-max(lumut,debu*.8);
  float basah=uLapuk.z*aktif*smoothstep(uAir+.2+.28*bercak.g,uAir+.04,vDunia.y)*(1.-lumut*.5);
  diffuseColor.rgb*=mix(1.,.4,basah);
  roughnessFactor=mix(roughnessFactor,.14,basah*.85);
  // Hujan menggelapkan permukaan dan membentuk genangan mengilap di bagian yang datar.
  if(uBasah>0.){
    float datar=smoothstep(.86,.985,naik),genang=datar*smoothstep(.42,.62,bercak.r*.6+bercak.g*.35+celah*.25);
    diffuseColor.rgb*=1.-uBasah*(.2+.22*naik)*(1.-metalnessFactor);
    roughnessFactor=mix(roughnessFactor,mix(.34,.05,genang),uBasah*(.45+.4*naik));
    normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,genang*uBasah*.85));
  }
}`
const celahF=/* glsl */`
float teduh=mix(1.,relief.a,uUji.x)*vAO;
reflectedLight.indirectDiffuse*=teduh;
reflectedLight.indirectSpecular*=clamp(pow(clamp(dot(geometryNormal,geometryViewDir),0.,1.)+teduh,exp2(-16.*material.roughness-1.))-1.+teduh,0.,1.);
if(uTembus.r+uTembus.g+uTembus.b>0.){
  // Kain, daun dan madu meneruskan cahaya dari belakang.
  vec3 m=(viewMatrix*vec4(uMatahari,0.)).xyz;
  float tembus=pow(clamp(dot(-geometryViewDir,m),0.,1.),2.)*.7+.3*clamp(dot(-geometryNormal,m)*.6+.4,0.,1.);
  totalEmissiveRadiance+=uTembus*diffuseColor.rgb*tembus*teduh;
}`
const akhirF=/* glsl */`
#ifdef PT_KACA
{
  float f=pow(1.-clamp(abs(dot(geometryNormal,geometryViewDir)),0.,1.),2.5);
  float kilau=clamp(dot(totalSpecular,vec3(.4)),0.,1.);
  diffuseColor.a=clamp(mix(uKaca.x,uKaca.y,f)+kilau,0.,1.);
}
#endif
#include <opaque_fragment>`
const kabutF=/* glsl */`
{
  vec4 kb=kabut(vDunia,cameraPosition);
  #ifdef PT_TAMBAH
  gl_FragColor.rgb*=1.-kb.a;
  #else
  gl_FragColor.rgb=mix(gl_FragColor.rgb,kb.rgb,kb.a);
  #endif
}`

// skala: berapa ubin tekstur per satuan dunia. lapuk: [lumut, debu, garis air, tepi aus].
// lensa: dipotong lingkaran kaca pembesar; letaknya di M.U.uLensa dalam piksel gambar.
const baku={
  kayu:{tekstur:'kayu',warna:'#c08a55',skala:.42,lapuk:[0,.12,1,.9]},
  kayuTua:{tekstur:'kayu',warna:'#8f7355',skala:.4,timbul:1.3,lapuk:[.16,.35,1,.7]},
  kayuGelap:{tekstur:'kayu',warna:'#6b4630',skala:.42,lapuk:[.06,.2,1,.9]},
  kayuMuda:{tekstur:'kayu',warna:'#e2bd8a',skala:.45,lapuk:[0,.06,1,.6]},
  cat:{tekstur:'cat',warna:'#2f7f86',skala:.34,lapuk:[.12,.2,1,.8]},
  mainan:{tekstur:'polos',warna:'#d8553f',kasar:.75,skala:1.1,timbul:.6,lapuk:[0,.05,1,1]},
  tembaga:{tekstur:'tempa',warna:'#d9824f',logam:.72,skala:.8,lapuk:[0,.05,.6,.8]},
  kuningan:{tekstur:'sikat',warna:'#e6b354',logam:.68,skala:.8,lapuk:[0,.12,.7,.9]},
  kuninganTempa:{tekstur:'tempa',warna:'#e4b04e',logam:.68,skala:.7,lapuk:[.1,.14,.7,.9]},
  besi:{tekstur:'sikat',warna:'#77818c',logam:.75,kasar:1.35,skala:.6,lapuk:[.1,.25,1,1]},
  perak:{tekstur:'lipat',warna:'#dbe3ea',logam:.78,kasar:.95,skala:.42,lapuk:[0,.05,.5,.6]},
  biru:{tekstur:'sikat',warna:'#2f74bd',logam:.5,skala:.8,lapuk:[0,.05,.5,1]},
  batu:{tekstur:'batu',warna:'#8b8f96',skala:.22,timbul:1.2,lapuk:[.8,.25,1,.4]},
  batuKarang:{tekstur:'batu',warna:'#8a7f7c',skala:.16,timbul:1.5,lapuk:[.7,.2,1,.35]},
  bata:{tekstur:'bata',warna:'#d9cdb8',skala:.3,lapuk:[.55,.2,1,.5]},
  marmer:{tekstur:'polos',warna:'#ece6da',kasar:.7,skala:.5,lapuk:[.1,.15,1,.3]},
  pasir:{tekstur:'pasir',warna:'#e3c08c',skala:.2,lapuk:[0,0,1,0]},
  rumput:{tekstur:'rumput',warna:'#7fa24e',skala:.3,timbul:1.2,lapuk:[0,0,1,0]},
  kain:{tekstur:'kain',warna:'#f2e3c4',skala:1,sisi:2,tembus:'#8a6a3c',lapuk:[0,.05,0,0]},
  kertas:{tekstur:'kertas',warna:'#f4e8cd',skala:.7,sisi:2,lapuk:[0,0,0,0]},
  genteng:{tekstur:'genteng',warna:'#2f8790',skala:.42,kasar:.85,lapuk:[.35,.2,0,.5]},
  ubin:{tekstur:'ubin',warna:'#ffffff',skala:.36,lapuk:[.1,.2,1,.2]},
  es:{tekstur:'es',warna:'#bfe3f2',skala:.24,lapuk:[0,.15,0,.3]},
  daun:{tekstur:'polos',warna:'#6f9a3f',kasar:1.2,skala:.8,sisi:2,tembus:'#9fc03c',lapuk:[0,0,0,0]},
  karet:{tekstur:'polos',warna:'#2c3038',kasar:1.5,skala:1,lapuk:[0,.2,1,.6]},
  polos:{warna:'#ffffff',kasar:.55},
  kaca:{warna:'#d9f2f5',kasar:.06,kaca:[.1,.75]},
  madu:{warna:'#ffb84a',kasar:.12,kaca:[.42,.92],pancar:'#ff9a2e',terang:.9},
  lampu:{warna:'#ffe2ad',kasar:.5,pancar:'#ffb65c',terang:5},
  lampuMati:{warna:'#5d5348',kasar:.35}
}
export const namaBahan=Object.keys(baku)

export function pabrikBahan({lukis,U,rinci=()=>1}){
  const simpanan=new Map(),semua=new Set()
  let dfg
  const warna=x=>x instanceof Color?x:Array.isArray(x)?new Color(...x):new Color(x)
  // Bahan tanpa pola memakai tekstur satu titik supaya programnya sama dengan bahan yang berpola.
  const titik=(...n)=>{const t=new DataTexture(new Uint8Array(n),1,1);t.needsUpdate=true;return t}
  const polosRona=titik(180,180,180,255),polosRelief=titik(128,128,255,255),bawaan={color:[1,1,1],ao:[1,1,1]}

  function buat(o){
    const m=new MeshStandardMaterial({color:warna(o.warna||'#fff'),roughness:o.kasar??1,metalness:o.logam??0,
      side:o.sisi===2?DoubleSide:FrontSide,vertexColors:true,flatShading:!!o.pipih})
    m.defaultAttributeValues=bawaan
    if(o.pancar){m.emissive=warna(o.pancar);m.emissiveIntensity=o.terang??1}
    if(o.tekstur){
      const t=lukis.tekstur(o.tekstur,o)
      m.map=t.rona
      m.normalMap=t.relief
      m.normalScale=new Vector2(o.timbul??1,o.timbul??1)
    }else{m.map=polosRona;m.normalMap=polosRelief;m.normalScale=new Vector2(0,0)}
    if(o.kaca){m.defines={...m.defines,PT_KACA:''};m.transparent=true;m.depthWrite=false}
    if(o.lensa)m.defines={...m.defines,PT_LENSA:''}
    if(o.lapis!==undefined){m.polygonOffset=true;m.polygonOffsetFactor=-o.lapis;m.polygonOffsetUnits=-o.lapis}
    const u=m.userData.u={uSkala:{value:o.skala??1},uLapuk:{value:new Vector4(...(o.lapuk||[0,0,0,0]))},
      uLumut:{value:warna(o.lumut||'#5f7f35')},uDebu:{value:warna(o.debu||'#cdbb9c')},uLumutTinggi:{value:o.lumutTinggi??1.3},
      uAngin:{value:o.angin||0},uBawa:{value:new Vector2(o.vertex?1:0,o.ao?1:0)},uTembus:{value:warna(o.tembus||'#000')},uKaca:{value:new Vector2(...(o.kaca||[1,1]))}}
    m.onBeforeCompile=s=>{
      // Three r182 mengisi tekstur pencahayaan bersama ini saat menggambar.
      if(!dfg?.value)dfg=s.uniforms.dfgLUT
      Object.assign(s.uniforms,U,u)
      s.vertexShader=s.vertexShader
        .replace('#include <common>','#include <common>\n'+depanV)
        .replace('#include <uv_vertex>',`#include <uv_vertex>
          vMapUv*=uSkala;
          vNormalMapUv*=uSkala;`)
        .replace('#include <color_vertex>',warnaV)
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vAO=mix(1.,ao,uBawa.y);
          if(uAngin>0.){
            vec3 akar=vec3(0);
            #ifdef USE_INSTANCING
            akar=instanceMatrix[3].xyz;
            #endif
            float t=uWaktu*1.5+dot(akar.xz,vec2(.9,.6)),l=uAngin*transformed.y*transformed.y;
            transformed.xz+=l*vec2(sin(t)+.4*sin(t*2.7),.6*cos(t*.83));
          }`)
        .replace('#include <project_vertex>',`#include <project_vertex>
          {
            vec4 pw=vec4(transformed,1.);
            #ifdef USE_INSTANCING
            pw=instanceMatrix*pw;
            #endif
            vDunia=(modelMatrix*pw).xyz;
          }`)
      s.fragmentShader=s.fragmentShader
        .replace('#include <common>','#include <common>\n'+depanF)
        .replace('#include <map_fragment>',petaF)
        .replace('#include <color_fragment>',warnaF)
        .replace('#include <roughnessmap_fragment>',kasarF)
        .replace('#include <normal_fragment_maps>',normalF)
        .replace('#include <aomap_fragment>',celahF)
        .replace('#include <opaque_fragment>',akhirF)
        .replace('#include <fog_fragment>',kabutF)
    }
    m.customProgramCacheKey=()=>'pt1'
    semua.add(m)
    return m
  }

  /**
   * bahan('kayu') atau bahan('kayu',{warna:'#a33',ao:true}). Bahan yang sama dipakai bersama.
   * `unik:true` memberi salinan sendiri, misalnya untuk lampu yang bisa menyala.
   */
  function bahan(nama,ubah={}){
    if(!baku[nama])throw new Error('Bahan tidak dikenal: '+nama)
    const {unik,...lain}=ubah,o={...baku[nama],...lain}
    if(!rinci())o.pipih=true
    if(unik)return buat(o)
    const kunci=nama+JSON.stringify(lain)
    if(!simpanan.has(kunci))simpanan.set(kunci,buat(o))
    return simpanan.get(kunci)
  }

  /** Pendar tembus pandang: nyala, sinar mercusuar, lingkaran penanda dan pola cahaya Kila. `teduh` menggelapkan, untuk bayangan di bawah benda. */
  function pendar({warna:w='#ffc067',kuat=1,pola='bulat',ulang=1,teduh=false}={}){
    const m=new ShaderMaterial({transparent:true,depthWrite:false,blending:teduh?NormalBlending:AdditiveBlending,side:DoubleSide,toneMapped:false,
      uniforms:{...U,uWarna:{value:warna(w)},uKuat:{value:kuat},uUlang:{value:ulang}},
      vertexShader:`varying vec2 vUv;varying vec3 vDunia,vN,vV;
        void main(){vUv=uv;vec4 p=vec4(position,1.);vec3 n=normal;
        #ifdef USE_INSTANCING
        p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
        #endif
        vec4 d=modelMatrix*p;vDunia=d.xyz;vec4 v=viewMatrix*d;vN=normalMatrix*n;vV=-v.xyz;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia,vN,vV;uniform vec3 uWarna;uniform float uKuat,uUlang;${kabutGLSL}
        float bintang(vec2 p,float r){vec2 q=abs(p);return min(max(q.x,q.y),(q.x+q.y)*.70710678)-r;}
        void main(){vec2 p=vUv*2.-1.;float r=length(p),a=0.;
        ${{
          bulat:'a=pow(max(0.,1.-r),2.2);',
          cincin:'float d=abs(r-.78);a=smoothstep(.16,.0,d)*.55+smoothstep(.05,.0,d)+.16*smoothstep(1.,.2,r);',
          bintang:'float d=bintang(p,.52);a=smoothstep(.03,-.02,d)*.35+smoothstep(.05,.0,abs(d))*.9+.25*pow(max(0.,1.-r),2.);',
          // Cahaya dari badan Kila yang berlubang bintang, melebar dan melembut ke pinggir.
          kisi:'float s=atan(p.y,p.x),l=.0;for(int i=0;i<3;i++){float b=.3+.24*float(i),n=8.+4.*float(i);float k=6.2831853/n,u=mod(s+uWaktu*.03*(i==1?-1.:1.)+k*.5,k)-k*.5;vec2 q=vec2((r-b),u*b)*(8.5-1.8*float(i));l+=smoothstep(.16+.1*float(i),-.06,bintang(q,.52))*(1.-.24*float(i));}a=(l*.8+.22)*pow(max(0.,1.-r),1.15);',
          sinar:'a=pow(max(0.,1.-vUv.y),1.6)*smoothstep(0.,.35,1.-abs(p.x));',
          // Kerucut sinar: tepi memudar mengikuti sudut pandang supaya tidak terlihat seperti kertas.
          kerucut:'float f=abs(dot(normalize(vN),normalize(vV)));a=pow(f,2.2)*pow(max(0.,1.-vUv.y),1.5)*smoothstep(0.,.05,vUv.y);',
          selubung:'float f=1.-abs(dot(normalize(vN),normalize(vV)));a=pow(f,2.5);'
        }[pola]}
        vec4 k=kabut(vDunia,cameraPosition);
        gl_FragColor=${teduh?'vec4(uWarna,uKuat*a*(1.-k.a))':'vec4(uWarna*uKuat*a*(1.-k.a),1.)'};}`})
    semua.add(m)
    return m
  }

  return {bahan,pendar,warna,warnaBaku:n=>baku[n]?.warna||'#ffffff',jumlah:()=>semua.size,buang(){
    // Tanpa dispose, listener pada DFG_LUT tetap memegang WebGL dan kanvas lama.
    dfg?.value?.dispose()
    polosRona.dispose();polosRelief.dispose()
    for(const m of semua)m.dispose()
    semua.clear();simpanan.clear()
  }}
}
