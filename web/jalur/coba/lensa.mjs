// Kaca pembesar: lingkaran bening di depan kamera yang memperlihatkan isi benda. Isinya digambar tiap lab dengan alat K.
// Di dalam kaca, pusatnya (0,0,0), jari-jarinya 1, +z menghadap anak.
import {Color,DynamicDrawUsage,Euler,Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,ShaderMaterial,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {bola,cincin,perakit,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {perakitBersih} from '../../bonus/mainan.mjs'
import {pengacak} from '../../petualangan/logika.mjs'

const {PI,min,max,tan,hypot}=Math,JAUH=.66
const lunak=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}

export function buatLensa(P){
  const {D,M}=P,akar=new Group(),wadah=new Group(),bidang=new PlaneGeometry(2,2),pos=new Vector3(),skala=new Vector3(),arah=new Quaternion(),mx=new Matrix4()
  akar.visible=false;akar.matrixAutoUpdate=false;akar.add(wadah);M.adegan.add(akar)
  // Alas bergradasi, dengan tepi yang menggelap seperti kaca sungguhan.
  const alas=new ShaderMaterial({transparent:false,toneMapped:false,uniforms:{uA:{value:new Color('#dff3fb')},uB:{value:new Color('#7cc0dc')}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'precision highp float;varying vec2 vUv;uniform vec3 uA,uB;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;gl_FragColor=vec4(mix(uB,uA,clamp(vUv.y+.25*(1.-r),0.,1.))*(1.-.5*smoothstep(.72,1.,r)),1.);}'})
  const kilau=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,vertexShader:alas.vertexShader,
    fragmentShader:`precision highp float;varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;
      float a=.3*smoothstep(.07,.0,abs(r-.86))*smoothstep(.35,.95,dot(normalize(p),normalize(vec2(-.7,.72))))+.1*smoothstep(.93,1.,r);gl_FragColor=vec4(1.,1.,1.,a);}`})
  const redup=new ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{uK:{value:0}},vertexShader:alas.vertexShader,
    fragmentShader:'precision highp float;uniform float uK;void main(){gl_FragColor=vec4(.02,.07,.11,uK);}'})
  const lembar=(b,z,urut)=>{const m=new Mesh(bidang,b);m.position.z=z;m.renderOrder=urut;akar.add(m);return m}
  lembar(alas,-.44,0);lembar(kilau,.5,38)
  const tirai=new Mesh(bidang,redup);tirai.renderOrder=30;tirai.frustumCulled=false;tirai.matrixAutoUpdate=false;tirai.visible=false;M.adegan.add(tirai)
  {
    const r=perakitBersih(M),g=new Group()
    r.pasang('kuningan',cincin(1.035,.075,{sisi:56,ruas:12}).translate(0,-.075,0).rotateX(PI/2)).pasang('kuninganTempa',cincin(1.0,.04,{sisi:56,ruas:8}).translate(0,-.04,0).rotateX(PI/2),{z:.07})
    r.di({rz:-2.45,y:0},q=>q.pasang('kuningan',tabung(.1,.085,.2,{sisi:18}),{y:1.06}).pasang('kayu',tabung(.1,.13,.95,{sisi:20,r:.05}),{y:1.24,warna:'#a8612f'}).pasang('kuningan',bola(.1,{sisi:16,pipih:.6}),{y:2.14}))
    for(const m of r.jadi(g,{bayang:false,terima:false,diam:false}))m.renderOrder=0
    akar.add(g)
  }
  // Satu butir untuk tiap jenis bahan kaca, supaya shadernya tersusun selagi layar tunggu dan kaca terbuka tanpa tersendat.
  const pemanas=()=>{const K=kit();for(const bahan of ['mainan','kaca','es'])K.butir({n:1,bahan});K.rakit(r=>{for(const b of ['mainan','kaca'])r.pasang(b,bola(.01,{sisi:6}))})}
  let k=0,tuju=0,asal=null,usapLab=null,henti=[],gerak=[],miring=0,miringTuju=0,terbuka=false
  const kosongkan=()=>{gerak=[];for(const f of henti.splice(0).reverse())f();wadah.traverse(x=>{if(!x.isMesh||x.userData.pinjam)return;if(x.userData.teks!==undefined){x.material.dispose();return}x.geometry.dispose();if(x.isInstancedMesh)x.dispose()});wadah.clear();wadah.rotation.set(0,0,0);miring=miringTuju=0}
  const siapkan=g=>{g.traverse(x=>{if(!x.isMesh)return;x.castShadow=x.receiveShadow=false;x.frustumCulled=false;x.userData.tanpaPeta=true;if(x.material.transparent)x.renderOrder=34});return g}

  const perakitLensa=()=>{const r=perakit(M,{ao:false}),asli=r.pasang;r.pasang=(b,g,l={})=>asli(b,g,{...l,bahan:{lapuk:[0,0,0,0],lensa:true,...l.bahan}});return r}
  /** Alat untuk mengisi kaca. */
  function kit(){
    const acak=pengacak(4711),e=new Euler(),q=new Quaternion(),p=new Vector3(),s=new Vector3()
    const K={M,P,acak,wadah,
      latar(atas,bawah=atas){alas.uniforms.uA.value.set(atas);alas.uniforms.uB.value.set(bawah)},
      /** Warna sendiri yang sedikit menyala, supaya isi kaca terbaca di dunia yang gelap. */
      nyala:(warna,terang=.3)=>({warna,bahan:{pancar:warna,terang}}),
      rakit(fn,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1}={},induk=wadah){const g=new Group(),r=perakitLensa();fn(r,g);r.jadi(g,{bayang:false,terima:false,diam:false});g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(s);induk.add(siapkan(g));return g},
      tulis(teks,[x,y,z=.3],{tinggi=.16,warna='#12344a',induk=wadah,...o}={}){const t=M.angka.tulisan(teks,{tinggi,warna,...o});t.position.set(x,y,z);t.renderOrder=36;induk.add(t);return t},
      pendar(x,y,z,r,o={}){const m=new Mesh(bidang,M.pendar({warna:'#ffe27a',kuat:1,...o}));m.position.set(x,y,z);m.scale.setScalar(r);m.renderOrder=35;m.userData.pinjam=true;m.frustumCulled=false;wadah.add(m);return m},
      /**
       * Butiran bergerak: molekul, gelembung, elektron, sel darah. mula(b,i,acak) mengisi letaknya, gerak(b,dt,t,i) menggerakkannya.
       * Butir yang mendekati tepi kaca mengecil sendiri, jadi alirannya tidak perlu dipotong.
       */
      butir({n=40,r=.06,warna='#4fb3d9',bentuk,bahan='mainan',pancar=warna,terang=.3,sisi=12,mula,gerak:maju}){
        const g=bentuk||bola(r,{sisi}).translate(0,-r,0),m=new InstancedMesh(g,M.bahan(bahan,{warna:'#ffffff',lapuk:[0,0,0,0],lensa:true,pancar,terang}),n),isi=Array.from({length:n},(_,i)=>({i,x:0,y:0,z:0,s:1,rx:0,ry:0,rz:0,warna}))
        m.instanceMatrix.setUsage(DynamicDrawUsage)
        for(const b of isi){mula?.(b,b.i,acak);m.setColorAt(b.i,new Color(b.warna))}
        const tulis=(dt,t)=>{for(const b of isi){if(dt)maju?.(b,dt,t,b.i);const d=b.s*lunak(1,.84,hypot(b.x,b.y)+r*.5);m.setMatrixAt(b.i,mx.compose(p.set(b.x,b.y,b.z),q.setFromEuler(e.set(b.rx,b.ry,b.rz)),s.setScalar(max(1e-4,d))))}m.instanceMatrix.needsUpdate=true}
        siapkan(m);wadah.add(m);tulis(0,0);gerak.push(tulis)
        return {isi,mesh:m,warnai(b,w){m.setColorAt(b.i,new Color(w));m.instanceColor.needsUpdate=true}}
      },
      tiap(fn){gerak.push(fn)},usai(fn){henti.push(fn)}}
    return K
  }
  const lepas=M.sebelumGambar(kam=>{
    if(!akar.visible)return
    const l=M.canvas.clientWidth||1,t=M.canvas.clientHeight||1,a=M.kam.aman,h=tan(kam.fov*PI/360)*JAUH,w=h*l/t
    const bx=a.kiri+(l-a.kiri-a.kanan)/2,by=a.atas+(t-a.atas-a.bawah)/2,R=min(l*.415,(t-a.atas-a.bawah)*.43)
    let x=bx-R*.06,y=by-R*.04
    if(asal&&k<1){const [ax,ay]=D.diLayar(asal()),c=M.canvas.getBoundingClientRect();x=ax-c.left+(x-ax+c.left)*k;y=ay-c.top+(y-ay+c.top)*k}
    pos.set((x/l*2-1)*w,(1-y/t*2)*h,-JAUH);skala.setScalar(max(1e-4,R/t*2*h*k))
    const ry=M.tinggi/t,rx=M.lebar/l;M.U.uLensa.value.set(x*rx,M.tinggi-y*ry,R*k*rx*1.01)
    akar.matrix.multiplyMatrices(kam.matrixWorld,mx.compose(pos,arah,skala));akar.matrixWorldNeedsUpdate=true
    tirai.matrix.multiplyMatrices(kam.matrixWorld,mx.compose(pos.set(0,0,-JAUH-.3),arah,skala.set(w*3,h*3,1)));tirai.matrixWorldNeedsUpdate=true
    redup.uniforms.uK.value=.5*k
  })
  const L={
    get terbuka(){return terbuka},
    buka(isi,titik){
      kosongkan();if(!terbuka)usapLab=D.usap;terbuka=true;asal=titik;tuju=1;k=max(k,.02);akar.visible=tirai.visible=true
      const K=kit();K.latar('#e6f6fc','#8ccbe3');isi(K)
      // Kaca bisa digeser jari untuk melihat isinya dari samping.
      D.usap={mulai:()=>true,gerak(e,_,dx){miringTuju=max(-.7,min(.7,miringTuju+dx*.012))},lepas(){miringTuju=0}}
      M.bangun(6)
    },
    tutup(){if(!terbuka)return;terbuka=false;tuju=0;D.usap=usapLab;M.bangun(2)},
    tiap(dt,t){
      if(!akar.visible)return
      k=M.diam?tuju:k+(tuju-k)*min(1,dt*9)
      if(!tuju&&k<.03){k=0;akar.visible=tirai.visible=false;kosongkan();return}
      miring+=(miringTuju-miring)*min(1,dt*8);wadah.rotation.y=miring
      const d=M.diam?dt*.3:dt
      for(const f of gerak)f(d,t)
    },
    buang(){lepas();kosongkan();for(const m of [alas,kilau,redup])m.dispose();bidang.dispose();akar.removeFromParent();tirai.removeFromParent()}
  }
  pemanas()
  return L
}
