// Cuaca dan ruang: laut awan, gumpalan awan, hujan dengan percikannya, serbuk bintang yang melayang.
// Tiap efek satu panggilan gambar. Geraknya dihitung di shader, jadi prosesor ponsel tetap dingin.
import {BufferAttribute,BufferGeometry,Color,DoubleSide,InstancedBufferAttribute,InstancedBufferGeometry,InstancedMesh,Matrix4,Mesh,
  PlaneGeometry,Points,Quaternion,ShaderMaterial,Vector2,Vector3,AdditiveBlending,mergeGeometries} from './tiga.mjs'
import {kabutGLSL} from './bahan.mjs'
import {derauGLSL} from './lukis.mjs'
import {TAU,bola} from './bentuk.mjs'
import {pengacak} from '../logika.mjs'

const w=c=>({value:new Color(c)})

/** Tinggi gumpalan yang bersambung di semua tepi: r tinggi, gb kemiringan, a gumpalan halus. */
function petaAwan(M){
  if(M.petaAwan)return M.petaAwan
  const {lukis}=M,t=lukis.sasaran(512,512)
  lukis.gambar(lukis.layar(`precision highp float;varying vec2 vUv;${derauGLSL}
    float g(vec2 u,vec2 per){vec3 q=sel(u,per);return 1.-min(1.,q.x*q.x*1.25);}
    float t(vec2 u){vec2 v=u+.05*vec2(fb(u,vec2(3,3),3)-.5,fb(u+.37,vec2(3,3),3)-.5);
      return (g(v,vec2(5,5))*.55+g(v+.31,vec2(11,11))*.28+g(v+.13,vec2(23,23))*.12+g(v+.71,vec2(47,47))*.05)*(.62+.5*fb(u+.2,vec2(2,2),3));}
    void main(){float e=1./256.,a=t(vUv);gl_FragColor=vec4(a,.5+(t(vUv+vec2(e,0))-a)*3.2,.5+(t(vUv+vec2(0,e))-a)*3.2,g(vUv+.6,vec2(31,31)));}`,{uBiji:{value:8.5}}),t)
  M.simpanBuang(()=>t.dispose())
  return M.petaAwan=t.texture
}

/**
 * Hamparan awan sampai cakrawala, pengganti laut. `y` permukaan rata-ratanya, `tinggi` naik turunnya.
 * Pulau dan menara boleh menembusnya. aturan: {y,tinggi,terang,teduh,laju,lubang:[x,z,jari]}
 */
export function lautAwan(M,{y=-2.4,tinggi=2.6,terang='#fff1dc',teduh='#8790c4',laju=.35,skala=.021,jauh=330,lubang=null}={}){
  const cincinan=M.mutu.nama==='hemat'?56:96,sisi=M.mutu.nama==='hemat'?80:140,p=[],idx=[]
  for(let i=0;i<=cincinan;i++){const r=1.2*((jauh/1.2)**(i/cincinan))-1.2;for(let j=0;j<sisi;j++){const a=TAU*j/sisi;p.push(r*Math.cos(a),0,r*Math.sin(a))}}
  for(let i=0;i<cincinan;i++)for(let j=0;j<sisi;j++){const a=i*sisi+j,b=i*sisi+(j+1)%sisi,c=a+sisi,d=b+sisi;idx.push(a,b,c,b,d,c)}
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(p),3));g.setIndex(idx)
  const u={...M.U,uAwan:{value:petaAwan(M)},uTerang:w(terang),uTeduh:w(teduh),uTinggi:{value:tinggi},uSkala:{value:skala},uLaju:{value:laju},uLubang:{value:new Vector3(...(lubang||[0,0,-1]))}}
  const umum=`uniform sampler2D uAwan;uniform float uTinggi,uSkala,uLaju;uniform vec3 uLubang;
    vec4 gumpal(vec2 p,float t){vec4 a=textureLod(uAwan,p*uSkala+t*uLaju*vec2(.004,.0015),0.),b=textureLod(uAwan,p.yx*uSkala*2.37-t*uLaju*vec2(.007,.002)+.4,0.);return vec4(a.r*.72+b.r*.28,(a.gb-.5)*.72+(b.bg-.5)*.28*2.37,a.a);}
    float bolong(vec2 p){return uLubang.z<0.?1.:smoothstep(uLubang.z*.55,uLubang.z*1.25,length(p-uLubang.xy));}`
  const m=new ShaderMaterial({uniforms:u,side:DoubleSide,toneMapped:false,
    vertexShader:`varying vec3 vDunia;varying float vT;uniform float uWaktu;${umum}
      void main(){vec4 d=modelMatrix*vec4(position,1.);vec4 a=gumpal(d.xz,uWaktu);vT=a.r;d.y+=(a.r-.45)*uTinggi*1.7*mix(.25,1.,bolong(d.xz))-(1.-bolong(d.xz))*uTinggi*.9;vDunia=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}`,
    fragmentShader:`precision highp float;varying vec3 vDunia;varying float vT;uniform vec3 uTerang,uTeduh;${kabutGLSL}${umum}
      void main(){
        vec4 a=gumpal(vDunia.xz,uWaktu);vec4 h=texture2D(uAwan,vDunia.xz*uSkala*6.1+uWaktu*uLaju*.004);
        vec2 l=a.gb*4.6+(h.gb-.5)*1.7;vec3 n=normalize(vec3(-l.x,1.,-l.y)),v=normalize(cameraPosition-vDunia);
        float s=dot(n,uMatahari)*.5+.5,dalam=smoothstep(.18,.72,a.r+.12*(h.r-.5));
        // Tepi awan yang tipis meneruskan cahaya dari belakang.
        float tembus=pow(max(0.,dot(-v,uMatahari)),4.)*(1.-dalam*.4);
        vec3 c=mix(uTeduh,uTerang,clamp(s*s*.95+.18*dalam,0.,1.))*mix(.5,1.06,dalam);
        c+=uKabutCahaya*tembus*.75+uTerang*.12*pow(1.-max(0.,dot(n,v)),3.);
        vec4 k=kabut(vDunia,cameraPosition);
        gl_FragColor=vec4(mix(c,k.rgb,k.a),1.);
      }`})
  const mesh=new Mesh(g,m)
  mesh.position.y=y;mesh.frustumCulled=false;mesh.name='laut awan'
  mesh.updateMatrix();mesh.matrixAutoUpdate=false
  M.adegan.add(mesh)
  M.simpanBuang(()=>m.dispose())
  return {mesh,u,
    /** Tinggi awan di satu tempat, untuk menaruh perahu atau tiang di atasnya. */
    atur(o){if(o.terang)u.uTerang.value.set(o.terang);if(o.teduh)u.uTeduh.value.set(o.teduh);if(o.tinggi!==undefined)u.uTinggi.value=o.tinggi}}
}

/** Gumpalan awan lembut. letak: [[x,y,z,ukuran],…] atau fungsi (rng,i) -> [x,y,z,ukuran]. */
export function gumpalAwan(M,{letak,jumlah=12,warna='#fff6e8',teduh='#97a2d2',laju=.12,biji=1,rebah=.55,pekat=.9}={}){
  const rng=pengacak(biji*71+3),bagian=[]
  for(let i=0;i<9;i++){const r=i?rng.antara(.3,.55):.72,a=i*2.4,j=i?.42+.5*(i/9):0;bagian.push(bola(r,{sisi:12}).translate(j*Math.cos(a)*1.25,(i?rng.antara(-.12,.2):0)-r,j*Math.sin(a)*.8))}
  const g=mergeGeometries(bagian.map(b=>{for(const n of ['uv','color','ao'])b.deleteAttribute(n);return b}))
  const isi=typeof letak==='function'?Array.from({length:jumlah},(_,i)=>letak(rng,i)):letak
  const m=new ShaderMaterial({uniforms:{...M.U,uTerang:w(warna),uTeduh:w(teduh),uLaju:{value:laju},uPekat:{value:pekat}},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec3 vDunia,vN;uniform float uWaktu,uLaju;void main(){vec4 p=instanceMatrix*vec4(position,1.);float a=instanceMatrix[3].x*.7+instanceMatrix[3].z;p.x+=sin(uWaktu*uLaju+a)*.6;p.y+=sin(uWaktu*uLaju*1.7+a)*.12;
      vec4 d=modelMatrix*p;vDunia=d.xyz;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*d;}`,
    fragmentShader:`precision highp float;varying vec3 vDunia,vN;uniform vec3 uTerang,uTeduh;uniform float uPekat;uniform sampler2D uDerau;${kabutGLSL}
      void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vDunia);float f=max(0.,dot(n,v)),s=dot(n,uMatahari)*.5+.5;
        float d=texture2D(uDerau,vDunia.xy*.16+vDunia.z*.1).r;
        vec3 c=mix(uTeduh,uTerang,clamp(s*1.25+n.y*.25+.08,0.,1.))+uKabutCahaya*pow(max(0.,dot(-v,uMatahari)),3.)*.6*(1.-f);
        vec4 k=kabut(vDunia,cameraPosition);
        gl_FragColor=vec4(mix(c,k.rgb,k.a),smoothstep(.04,.75,f*(.7+.6*d))*uPekat);}`})
  const mesh=new InstancedMesh(g,m,isi.length),x=new Matrix4(),q=new Quaternion(),p=new Vector3(),s=new Vector3()
  isi.forEach(([a,b,c,u=1],i)=>mesh.setMatrixAt(i,x.compose(p.set(a,b,c),q.setFromAxisAngle(new Vector3(0,1,0),rng()*6),s.set(u,u*rebah,u))))
  mesh.computeBoundingSphere();mesh.renderOrder=2;mesh.name='gumpal awan'
  M.adegan.add(mesh)
  M.simpanBuang(()=>m.dispose())
  return mesh
}

/**
 * Hujan di sekitar kamera. `titik(rng)` memberi [x,y,z] permukaan untuk riak percikannya.
 * Mengembalikan {atur(0..1)}. Panggil juga M.basah(0..1) supaya semua permukaan ikut mengilap.
 */
export function buatHujan(M,{jumlah=1500,luas=[15,12,15],warna='#cfe4ff',laju=11,miring=.12,titik=null,percikan=140,kuat=1}={}){
  const n=Math.round(jumlah*M.mutu.hiasan),rng=pengacak(41),g=new InstancedBufferGeometry(),b=new Float32Array(n*4)
  g.setAttribute('position',new BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3));g.setIndex([0,1,2,0,2,3])
  for(let i=0;i<n;i++)b.set([rng(),rng(),rng(),rng()],i*4)
  g.setAttribute('acak',new InstancedBufferAttribute(b,4));g.instanceCount=n
  const u={...M.U,uLuas:{value:new Vector3(...luas)},uWarna:w(warna),uLajuHujan:{value:laju},uMiring:{value:miring},uKuat:{value:kuat}}
  const m=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,toneMapped:false,
    vertexShader:`attribute vec4 acak;varying float vA;varying vec3 vDunia;uniform vec3 uLuas;uniform float uWaktu,uLajuHujan,uMiring,uKuat;
      void main(){float v=uLajuHujan*(.8+.4*acak.w);vec3 pusat=cameraPosition;pusat.y=max(cameraPosition.y-uLuas.y*.35,uLuas.y*.4);
        vec3 p=acak.xyz*uLuas;p.y-=uWaktu*v;p.x-=uWaktu*v*uMiring;p=mod(p-pusat+uLuas*.5,uLuas)-uLuas*.5+pusat;
        vec3 arah=normalize(vec3(uMiring,1.,0.)),sisi=normalize(cross(arah,cameraPosition-p));
        float jauh=distance(cameraPosition,p);p+=arah*position.y*.5+sisi*position.x*.0055*(1.+jauh*.09);
        vA=smoothstep(1.2,3.,jauh)*smoothstep(uLuas.x*.5,uLuas.x*.3,jauh)*step(acak.w,uKuat);vA*=.75+.25*acak.w;vA*=1.-abs(position.y-.5)*.8;vDunia=p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying float vA;uniform vec3 uWarna;void main(){gl_FragColor=vec4(uWarna*vA*.34,1.);}'})
  const mesh=new Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=8;mesh.userData.tanpaPeta=true;mesh.name='hujan'
  M.adegan.add(mesh)
  let ring=null
  if(titik){
    const k=Math.round(percikan*M.mutu.hiasan),h=new InstancedBufferGeometry(),q=new PlaneGeometry(1,1).rotateX(-Math.PI/2),a=new Float32Array(k*4)
    for(const nama of ['position','uv'])h.setAttribute(nama,q.attributes[nama])
    h.setIndex(q.index)
    for(let i=0;i<k;i++){const t=titik(rng);a.set([...t,rng()],i*4)}
    h.setAttribute('acak',new InstancedBufferAttribute(a,4));h.instanceCount=k
    const r=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
      vertexShader:`attribute vec4 acak;varying vec2 vUv;varying float vT;uniform float uWaktu,uKuat;void main(){vUv=uv*2.-1.;vT=fract(uWaktu*(1.1+.5*acak.w)+acak.w*7.);vec3 p=acak.xyz+position*(.1+.42*vT)*step(acak.w,uKuat);p.y+=.025;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:'varying vec2 vUv;varying float vT;uniform vec3 uWarna;void main(){float d=abs(length(vUv)-.82);gl_FragColor=vec4(uWarna*smoothstep(.16,.02,d)*(1.-vT)*.5,1.);}'})
    ring=new Mesh(h,r);ring.frustumCulled=false;ring.renderOrder=3;ring.userData.tanpaPeta=true;ring.name='percik hujan'
    M.adegan.add(ring);M.simpanBuang(()=>r.dispose())
  }
  M.simpanBuang(()=>m.dispose())
  return {mesh,ring,atur(n){u.uKuat.value=n;mesh.visible=n>0;if(ring)ring.visible=n>0}}
}

/** Serbuk bintang yang melayang pelan dan berkelip. luas: [x0,y0,z0,x1,y1,z1]. */
export function serbukBintang(M,{jumlah=90,luas=[-10,.5,-10,10,6,10],warna=['#ffe2a8','#bfe9ff','#ffc9a0'],besar=1,kuat=1,biji=5}={}){
  const n=M.saklar.hias?Math.round(jumlah*M.mutu.hiasan):0,rng=pengacak(biji*29+1),p=new Float32Array(n*3),a=new Float32Array(n*4),c=new Color()
  for(let i=0;i<n;i++){p.set([rng.antara(luas[0],luas[3]),rng.antara(luas[1],luas[4]),rng.antara(luas[2],luas[5])],i*3);c.set(rng.pilih(warna));a.set([c.r,c.g,c.b,rng()],i*4)}
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('rona',new BufferAttribute(a,4))
  const u={...M.U,uBesar:{value:besar},uTinggiLayar:{value:800},uKuat:{value:kuat}}
  const m=new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
    vertexShader:`attribute vec4 rona;varying vec3 vC;varying vec3 vDunia;uniform float uWaktu,uBesar,uTinggiLayar;void main(){float a=rona.a*40.;vec3 p=position+vec3(sin(uWaktu*.23+a)*.8,sin(uWaktu*.31+a*1.7)*.45,cos(uWaktu*.19+a*.6)*.8);
      float k=.35+.65*pow(.5+.5*sin(uWaktu*(1.1+rona.a)+a*3.),2.);vC=rona.rgb*k;vDunia=p;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uBesar*(.045+.05*rona.a)*projectionMatrix[1][1]*uTinggiLayar*.5/max(.5,-v.z),1.5,42.);}`,
    fragmentShader:`precision highp float;varying vec3 vC,vDunia;uniform float uKuat;${kabutGLSL}void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a=pow(max(0.,1.-r),2.4)+.55*smoothstep(.34,.0,r);gl_FragColor=vec4(vC*a*uKuat*(1.-kabut(vDunia,cameraPosition).a),1.);}`})
  const t=new Points(g,m)
  t.frustumCulled=false;t.renderOrder=7;t.userData.tanpaPeta=true;t.name='serbuk bintang'
  M.adegan.add(t)
  M.simpanBuang(M.sebelumGambar(()=>{u.uTinggiLayar.value=M.tinggi}));M.simpanBuang(()=>m.dispose())
  return {t,atur(n){u.uKuat.value=n}}
}
export {Vector2}
