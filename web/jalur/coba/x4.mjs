// Listrik untuk Kota: air, angin, dan Matahari menyalakan rumah satu per satu. Dayanya dijumlah, dan roda yang berat butuh waktu untuk berputar atau berhenti.
import {AdditiveBlending,BufferGeometry,CatmullRomCurve3,Color,DoubleSide,Float32BufferAttribute,Group,Mesh,PlaneGeometry,ShaderMaterial,SphereGeometry,TubeGeometry,Vector3,mergeGeometries} from '../../petualangan/mesin/tiga.mjs'
import {TAU,bola,cincin,gerigi,gunung,kotak,kubah,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {derauGLSL} from '../../petualangan/mesin/lukis.mjs'
import {buatSuluh} from '../../petualangan/mesin/lampu.mjs'
import {alir,banyak,cahaya,campur,dekati,duduk,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {PI,abs,atan2,cos,floor,hypot,max,min,sin}=Math
// Letak semua bagian di atas baki. Layar tegak menumpuk ke belakang, layar lebar berjajar.
const susun=tegak=>tegak?{puncak:1.29,X:[-1.24,1.24],Z:[-1,1.12],dam:[-.46,-.4],mesin:[-.72,.3],kincir:[.86,-.6,.76],tiang:1.02,surya:[-.13,.93],gardu:[.03,.42],kolom:[.36,.71,1.05],baris:[.92,.6,.28,-.04],teras:[.14,.25,.36,.48],keluar:[[-1.02,.86],[-1.32,.9]],busur:[1.36,2.42,-.12],kawat:[.06,-.1]}
  :{puncak:1.05,X:[-2.2,2.2],Z:[-.98,1.02],dam:[-1.3,-.36],mesin:[-1.45,.32],kincir:[.12,-.55,.5],tiang:.9,surya:[-.3,.74],gardu:[.34,.38],kolom:[.84,1.2,1.56,1.92],baris:[.78,.42,.06],teras:[.14,.27,.42],keluar:[[-1.9,.8],[-2.3,.84]],busur:[2.34,1.88,-.2],kawat:[-.62,-.06]}
export const panggung=({tegak})=>meja('T',{titik:tegak?[[-1.3,0,1.22],[1.3,0,1.22],[-1.2,2.6,-.2],[1.2,2.6,-.2]]:[[-2.25,.05,1.05],[2.25,.05,1.05],[-1.9,1.98,-.2],[1.9,1.98,-.2]],angkat:tegak?24:20,pusat:[.3,1.1,.3]})

const N=12,PUTAR=-.75,C=cos(PUTAR),S=sin(PUTAR)
/** Tinggi tanah: danau di gunung, bukit kincir, dan teras untuk rumah-rumah. */
function buatTanah(T,sungai){
  const [xd,zd]=T.dam,[xk,zk,hk]=T.kincir,x0=T.kolom[0],U=T.puncak
  return (x,z)=>{
    const cx=x-xd,n=gunung(x*2.3+4,1,z*2.3,3)-.5
    let y=.135+.05*n
    let teras=T.teras[0];for(let i=1;i<T.baris.length;i++)teras+=(T.teras[i]-T.teras[i-1])*lunak(T.baris[i]+.2,T.baris[i]+.135,z)
    y=campur(y,teras,lunak(x0-.27,x0-.16,x))
    y=campur(y,max(y,hk+.02*n),lunak(.44,.15,hypot(x-xk,(z-zk)*1.1)))
    const atas=U+.21+.5*n,lereng=lunak(1.22,.7,cx)
    if(z<zd)y=max(y,campur(y,campur(U-.49,atas,lunak(.86,1.12,hypot(cx/.57,max(0,(zd-.24-z)/.29)))),lereng))
    else y=max(y,campur(y,atas,lunak(zd+.62,zd+.02,z)*lunak(.5,.74,abs(cx))*lereng))
    let d=9;for(let i=1;i<sungai.length;i++){const [a,b]=sungai[i-1],[p,q]=sungai[i],k=jepit(((x-a)*(p-a)+(z-b)*(q-b))/((p-a)**2+(q-b)**2));d=min(d,hypot(x-a-k*(p-a),z-b-k*(q-b)))}
    return campur(min(y,.1),y,lunak(.09,.2,d))
  }
}
const warnaTanah=['#a5d86a','#86c257','#cfb59c','#a48c7c','#f0d6a0','#a87850','#d8a874'].map(w=>new Color(w))
/** Lembar dari fungsi f(i,j) -> [x,y,z,u,v]. */
function lembar(nu,nv,f,{warna,balik=false}={}){
  const p=[],c=[],t=[],ix=[],w=new Color(),g=new BufferGeometry()
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i,j);p.push(q[0],q[1],q[2]);t.push(q[3]??q[0],q[4]??q[2]);if(warna){warna(w,i,j,q);c.push(w.r,w.g,w.b)}if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;balik?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}}
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(t,2));if(warna)g.setAttribute('color',new Float32BufferAttribute(c,3))
  g.setIndex(ix);g.computeVertexNormals();return g
}

export function bangun(P){
  const {D,M,tegak}=P,diam=M.diam,sempit=innerWidth<350,T=susun(tegak),PUNCAK=T.puncak,KOLAM=PUNCAK-.055,[xd,zd]=T.dam,[xk,zk,hk]=T.kincir,[xm,zm]=T.mesin
  duduk(P)
  // Tiga penggeser berbagi satu baris, jadi lebarnya boleh menyusut.
  P.L.bawah.style.gridTemplateColumns='minmax(0,1fr)';let rapat=false
  // Koordinat rumah pembangkit: roda di +x, generator di -x, pancaran air menuju +z.
  const di=(x,y,z)=>[xm+x*C+z*S,y,zm-x*S+z*C],YM=.19,XR=.21,XG=-.33,YR=.34,RR=.25
  const sungai=[di(XR,0,-.14),di(XR,0,.14),di(XR-.02,0,.4)].map(p=>[p[0],p[2]]).concat(T.keluar),tinggi=buatTanah(T,sungai)
  const acak=(()=>{let s=4211;return()=>(s=(s*16807)%2147483647)/2147483647})()
  const U={uWaktu:M.U.uWaktu,uMatahari:M.U.uMatahari,uFase:{value:0},uDeras:{value:0}}
  const simpanan=new Map(),bahan=(vertexShader,isi,u={},o={})=>{if(simpanan.has(isi))return simpanan.get(isi);const m=new ShaderMaterial({toneMapped:false,uniforms:{...U,...u},vertexShader,fragmentShader:'precision highp float;uniform float uWaktu,uFase,uDeras;uniform vec3 uMatahari;'+derauGLSL+isi,...o});simpanan.set(isi,m);M.simpanBuang(()=>m.dispose());return m}
  const biasa='varying vec3 vP,vN;varying vec2 vUv;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'
  const pasang=(g,b,induk=D.isi,urut=0)=>{const m=new Mesh(g,b);m.userData.tanpaPeta=true;m.renderOrder=urut;induk.add(m);return m}

  // --- Tanah ---
  {
    const [a,b]=T.X,[c,d]=T.Z,nx=Math.round((b-a)/.047),nz=Math.round((d-c)/.047)
    const g=lembar(nx+4,nz+4,(i,j)=>{const x=campur(a,b,jepit((i-2)/nx)),z=campur(c,d,jepit((j-2)/nz)),tepi=i===0||j===0||i===nx+4||j===nz+4;const y=tepi?.07:tinggi(x,z);return [x,y,z,(x+z*.35)*.8,(z*.8-y)*.8]},{balik:true,warna(w,i,j,[x,y,z]){
      if(i<2||j<2||i>nx+2||j>nz+2){w.copy(warnaTanah[5]).lerp(warnaTanah[6],.5+.5*sin(y*17+x+z));return}
      const miring=hypot(tinggi(x+.03,z)-tinggi(x-.03,z),tinggi(x,z+.03)-tinggi(x,z-.03))/.06,n=gunung(x*5,2,z*5,2)
      w.copy(warnaTanah[0]).lerp(warnaTanah[1],lunak(.35,.65,n)).lerp(warnaTanah[2],max(lunak(.9,1.7,miring),lunak(PUNCAK,PUNCAK+.2,y))).lerp(warnaTanah[3],lunak(2.2,4,miring)*.6)
      if(y<.13)w.lerp(warnaTanah[4],lunak(.13,.11,y));if(x>T.kolom[0]-.16&&z>T.baris.at(-1)-.14&&miring<.5)w.lerp(warnaTanah[4],.45*lunak(.4,.6,n))
      w.multiplyScalar(.9+.2*n)}})
    const m=new Mesh(g,M.bahan('batuKarang',{warna:'#ffffff',vertex:true,skala:.5,timbul:.9,lapuk:[0,0,0,0],sisi:2}));m.castShadow=m.receiveShadow=true;D.isi.add(m)
  }
  // --- Bagian yang diam: baki, dinding bendungan, landasan mesin, menara, tiang, rumah ---
  const muka=y=>zd+.035+.27*(1-y/PUNCAK)**1.25,hub=[xk,hk+T.tiang,zk],hadap=-.42,gardu=[T.gardu[0],tinggi(...T.gardu)+.02,T.gardu[1]],rumah=[]
  for(const [j,z] of T.baris.entries())for(const [i,x] of T.kolom.entries())rumah.push({x:x+(j%2?.03:-.02),z:z+.02*((i*7+j*3)%3-1),y:T.teras[j],l:.2+.045*((i*5+j*3)%3)/2,t:.17+.055*((i*3+j*2)%4),d:.2,jenis:(i+j*2)%3,warna:['#fff1d6','#f6c9a0','#bfe0e6','#f9dfae','#e9c4c8'][(i*2+j*3)%5],atap:['#c9543c','#2f8790','#d98a3d','#7a61b8'][(i+j)%4]})
  rumah.splice(N)
  const masjid=rumah[tegak?7:5];Object.assign(masjid,{masjid:true,l:.27,t:.2,d:.24,warna:'#fff6e4'})
  rumah.sort((a,b)=>hypot(a.x-gardu[0],a.z-gardu[2])-hypot(b.x-gardu[0],b.z-gardu[2])).forEach((r,i)=>{r.ke=i;r.k=0})
  const kaca=[],petak=(r,x,y,z,l,t,ry=0)=>{const g=new PlaneGeometry(l,t);g.rotateY(ry).translate(r.x+x,r.y+y,r.z+z);g.setAttribute('aR',new Float32BufferAttribute([r.ke,r.ke,r.ke,r.ke],1));kaca.push(g)}
  const [xw,zw]=T.kawat,yw=tinggi(xw,zw),isolator=k=>[xw+k*.08*cos(.3),yw+.79,zw-k*.08*sin(.3)],tiangA=isolator(-1),tiangB=isolator(1),lw=T.X[1]-T.X[0],ld=T.Z[1]-T.Z[0]
  P.rakit(r=>{
    r.pasang('kayu',kotak(lw+.14,.08,ld+.14,{r:.03,ruas:2}),{z:(T.Z[0]+T.Z[1])/2,warna:'#b5713c'})
    // Dinding bendungan melandai ke depan, dengan rusuk penguat dan jalan di puncaknya.
    const g=lembar(12,8,(i,j)=>{const u=i/6-1,y=PUNCAK*(1-j/8);return [xd+u*.72,y,muka(y)+.05*u*u,u*1.4,y*1.4]},{balik:true}).toNonIndexed()
    r.pasang('marmer',g,{warna:'#efe9dc'}).pasang('marmer',kotak(1.44,.05,.12,{r:.012}),{x:xd,y:PUNCAK-.03,z:zd+.0,warna:'#ece5d8'})
    for(const u of [-.5,-.3,.3,.5])r.pasang('marmer',lembar(1,8,(i,j)=>{const y=(PUNCAK-.06)*(1-j/8);return [(i-.5)*.05,y,muka(y)+.05+.02*(1-y/PUNCAK),i,y]},{balik:true}).toNonIndexed(),{x:xd+u,warna:'#ddd6c8'}).pasang('marmer',lembar(8,1,(i,j)=>{const y=(PUNCAK-.06)*i/8;return [0,y,muka(y)-.02+j*(.07+.02*(1-y/PUNCAK)),j,y]}).toNonIndexed(),{x:xd+u-.025,warna:'#c9c1b2'}).pasang('marmer',lembar(8,1,(i,j)=>{const y=(PUNCAK-.06)*i/8;return [0,y,muka(y)-.02+j*(.07+.02*(1-y/PUNCAK)),j,y]},{balik:true}).toNonIndexed(),{x:xd+u+.025,warna:'#d3ccbe'})
    for(let i=0;i<9;i++)r.pasang('kuningan',tabung(.007,.007,.07,{sisi:5,r:0}),{x:xd-.6+i*.15,y:PUNCAK+.02,z:zd+.05});r.pasang('kuningan',tabung(.006,.006,1.2,{sisi:5,r:0}).translate(0,-.6,0).rotateZ(PI/2),{x:xd,y:PUNCAK+.085,z:zd+.05})
    // Rumah pintu air: rangka tempat pelat merah naik turun.
    const zp=muka(.5)+.07
    for(const s of [-1,1])r.pasang('mainan',kotak(.035,.62,.06,{r:.008}),{x:xd+s*.11,y:.4,z:zp,warna:'#4f6472'})
    r.pasang('mainan',kotak(.26,.04,.08,{r:.01}),{x:xd,y:1.0,z:zp,warna:'#4f6472'}).pasang('marmer',kotak(.27,.2,.1,{r:.015}),{x:xd,y:.38,z:zp-.02,warna:'#c9c1b2'}).pasang('kuningan',cincin(.066,.014,{sisi:20,ruas:6}).translate(0,-.014,0).rotateX(PI/2),{x:xd,y:.5,z:zp+.04})
    // Landasan turbin dan generator.
    r.di({x:xm,y:YM-.06,z:zm,ry:PUTAR},q=>{
      q.pasang('marmer',kotak(.44,.07,.5,{r:.015}),{x:XG,warna:'#cfc8ba'});for(const x of [XR-.13,XR+.13])q.pasang('marmer',kotak(.06,.1,.52,{r:.012}),{x,warna:'#cfc8ba'})
      for(const x of [XR-.12,XR+.12,-.1])q.pasang('kuningan',kotak(.03,YR+.04,.05,{r:.008}),{x}).pasang('kuningan',cincin(.03,.014,{sisi:14,ruas:6}).translate(0,-.014,0).rotateZ(PI/2),{x,y:YR+.06})
      for(const z of [-.12,.12])q.pasang('mainan',kotak(.1,.14,.05,{r:.008}),{x:XG,y:.05,z,warna:'#4f6472'})
      q.di({x:XG,y:YR+.06},k=>{k.pasang('mainan',cincin(.215,.026,{sisi:32,ruas:8}).translate(0,-.026,0).rotateZ(PI/2).scale(2.2,1,1),{warna:'#3f6fa8'})
        for(let i=0;i<8;i++){const a=i*TAU/8+.2;k.pasang('tembaga',tabung(.05,.045,.075,{sisi:12,r:.012}).translate(0,.125,0),{rx:a});for(const h of [.145,.175])k.pasang('tembaga',cincin(.05,.008,{sisi:10,ruas:3}),{rx:a,y:h*cos(a),z:h*sin(a),warna:'#f0a268'})}})
    })
    // Menara kincir, panel penyangga, gardu, tiang kawat.
    r.pasang('marmer',tabung(.05,.028,T.tiang,{sisi:16,r:0}),{x:xk,y:hk-.01,z:zk,warna:'#f7f4ee'}).pasang('marmer',tabung(.1,.08,.05,{sisi:16}),{x:xk,y:hk-.02,z:zk})
    const [xs,zs]=T.surya,ys=tinggi(xs,zs);r.pasang('marmer',tabung(.1,.08,.03,{sisi:16}),{x:xs,y:ys-.005,z:zs}).pasang('kuningan',tabung(.02,.02,.24,{sisi:10}),{x:xs,y:ys,z:zs}).pasang('kuningan',bola(.032,{sisi:12}),{x:xs,y:ys+.22,z:zs})
    r.di({x:gardu[0],y:gardu[1]-.02,z:gardu[2]},q=>{q.pasang('kayuGelap',kotak(.04,.62,.04,{r:.008}),{z:-.05}).pasang('mainan',kotak(.17,.2,.13,{r:.02}),{y:.2,z:.02,warna:'#3f8b93'}).pasang('mainan',kotak(.11,.12,.01,{r:.01}),{y:.24,z:.086,warna:'#fff6e4',bahan:{pancar:'#ffeecb',terang:.3}}).pasang('mainan',pahat([[.012,.05],[-.03,-.008],[-.004,-.008],[-.012,-.05],[.03,.008],[.004,.008]],.008,{r:0}),{y:.3,z:.097,warna:'#e2a019'})
      for(const x of [-.07,.07])q.pasang('marmer',tabung(.016,.01,.05,{sisi:8}),{x,y:.6,z:-.05});q.pasang('kayuGelap',kotak(.2,.03,.03,{r:.005}),{y:.58,z:-.05})})
    r.di({x:xw,y:yw-.03,z:zw,ry:.3},q=>{q.pasang('kayuGelap',kotak(.04,.8,.04,{r:.008})).pasang('kayuGelap',kotak(.22,.03,.03,{r:.005}),{y:.74});for(const x of [-.08,.08])q.pasang('marmer',tabung(.016,.01,.05,{sisi:8}),{x,y:.76})})
    for(const h of rumah)r.di({x:h.x,y:h.y-.02,z:h.z},q=>{
      q.pasang('marmer',kotak(h.l,h.t+.02,h.d,{r:0}),{warna:h.warna}).pasang('kayu',kotak(.045,.085,.01,{r:0}),{y:.02,z:h.d/2+.002,x:h.masjid?0:-h.l*.28,warna:'#8a4f2c'})
      if(h.masjid){
        q.pasang('marmer',kotak(h.l+.03,.025,h.d+.03,{r:0}),{y:h.t+.01,warna:'#ece0c8'}).pasang('genteng',kubah(.1,.13,{sisi:18}),{y:h.t+.03,warna:'#2f9a8f'}).pasang('kuningan',bola(.014,{sisi:8}),{y:h.t+.17})
        q.pasang('marmer',tabung(.03,.024,.44,{sisi:10,r:0}),{x:h.l/2+.045,warna:'#fff6e4'}).pasang('marmer',tabung(.036,.036,.018,{sisi:10,r:0}),{x:h.l/2+.045,y:.36,warna:'#ece0c8'}).pasang('genteng',kubah(.03,.05,{sisi:10}),{x:h.l/2+.045,y:.44,warna:'#2f9a8f'})
      }else if(h.jenis===0)q.pasang('genteng',tabung(h.l*.82,0,.12,{sisi:4,r:0}).rotateY(PI/4).scale(1,1,h.d/h.l*1.05),{y:h.t+.02,warna:h.atap})
      else if(h.jenis===1)q.pasang('genteng',pahat([[-h.l*.6,0],[h.l*.6,0],[0,.12]],h.d+.05,{r:0}),{y:h.t+.015,warna:h.atap})
      else q.pasang('marmer',kotak(h.l+.025,.03,h.d+.025,{r:0}),{y:h.t+.01,warna:h.atap}).pasang('mainan',tabung(.03,.03,.05,{sisi:8,r:0}),{x:h.l*.22,y:h.t+.04,warna:'#8fa6ae'})
    })
  })
  // Jendela semua rumah dalam satu jaring. Nyalanya mengikuti nomor rumah.
  for(const h of rumah){
    const z=h.d/2+.006,ys=h.t>.28?[.1,.235]:[h.t*.52+.02]
    if(h.masjid){for(const x of [-.085,.085])petak(h,x,.1,z,.05,.085);petak(h,h.l/2+.045,.345,.032,.022,.03)}
    else for(const [n,y] of ys.entries()){petak(h,h.l*.2,y,z,.058,.066);if(n||ys.length===1)petak(h,-h.l*.24,n?y:max(y,.135),z,.05,.05)}
    petak(h,-h.l/2-.006,h.t*.55+.01,.02,.06,.06,-PI/2)
  }
  const nyala=new Float32Array(N),jendela=pasang(mergeGeometries(kaca),bahan('attribute float aR;uniform float uNyala[12];varying float vK,vR;varying vec2 vUv;void main(){vUv=uv;vR=aR;vK=uNyala[int(aR+.5)];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`varying float vK,vR;varying vec2 vUv;
    void main(){vec2 p=vUv-.5;float palang=smoothstep(.03,.055,min(abs(p.x),abs(p.y)))*smoothstep(.5,.44,max(abs(p.x),abs(p.y)));float k=vK*(1.-.25*(1.-smoothstep(.0,.9,vK))*step(.5,fract(uWaktu*7.+vR*.37)));
      vec3 padam=vec3(.035,.055,.09)+vec3(.12,.1,.13)*smoothstep(.3,1.,vUv.y+vUv.x*.3),terang=vec3(2.1,1.22,.42)*(.72+.5*smoothstep(.9,.1,length(p-vec2(0.,.12))));
      gl_FragColor=vec4(mix(vec3(.2,.12,.08),mix(padam,terang,k),palang),1.);}`,{uNyala:{value:nyala}})); 
  const pendar=kepulan(P,{n:N,diam:true,tambah:true,warna:'#ffab4a',alfa:.5,kusut:0,urut:8});for(const h of rumah){const b=pendar.isi[h.ke];Object.assign(b,{x:h.x-.02,y:h.y+h.t*.5,z:h.z+.14,besar:.2,a:0})}

  // --- Air: danau, pipa, pancaran, sungai ---
  pasang(new PlaneGeometry(1.3,zd-T.Z[0]+.04,1,1).rotateX(-PI/2).translate(xd,KOLAM,(zd+T.Z[0])/2+.01),bahan(biasa,`varying vec3 vP;void main(){vec2 p=vP.xz;float a=fb(p*.5+uWaktu*vec2(.006,.011),vec2(9.),4),b=fb(p*1.3-uWaktu*vec2(.01,.017)+a*.2,vec2(23.),3);
    vec3 v=normalize(cameraPosition-vP),n=normalize(vec3((a-.5)*.9,1.,(b-.5)*.9));float f=pow(1.-max(0.,dot(n,v)),3.);vec3 c=mix(vec3(.02,.16,.24),vec3(.06,.42,.5),a);c=mix(c,vec3(.95,.66,.52),f*.75);c+=vec3(1.,.8,.5)*pow(max(0.,dot(reflect(-uMatahari,n),v)),60.)*.8+smoothstep(.07,.0,abs(b-.5))*.07;gl_FragColor=vec4(c,1.);}`))
  const zp=muka(.5)+.07,jalur=new CatmullRomCurve3([[xd,.5,zp+.03],[xd+.01,.49,zp+.12],di(XR+.16,.4,-.52),di(XR+.1,.27,-.5),di(XR,YM+.11,-.4),di(XR,YM+.1,-.27)].map(p=>new Vector3(...p)),false,'centripetal')
  const airPipa=pasang(new TubeGeometry(jalur,40,.042,10),bahan(biasa,`varying vec2 vUv;varying vec3 vN,vP;void main(){float q=fb(vec2(vUv.x*2.2-uFase*.55,vUv.y*.6),vec2(7.),3),g=smoothstep(.55,.8,fb(vec2(vUv.x*3.-uFase*.9,vUv.y*1.1),vec2(11.),3));float f=pow(1.-abs(dot(normalize(vN),normalize(cameraPosition-vP))),2.);
    vec3 c=mix(vec3(.03,.28,.5),vec3(.12,.62,.85),q)+g*(.25+.5*uDeras)+f*.25;gl_FragColor=vec4(c,1.);}`))
  P.rakit(r=>{r.pasang('kaca',new TubeGeometry(jalur,40,.058,12).toNonIndexed(),{bahan:{tanpaBayang:true}});for(const k of [.02,.34,.66,.97]){const p=jalur.getPointAt(k),t=jalur.getTangentAt(k);r.pasang('kuningan',cincin(.06,.013,{sisi:18,ruas:6}).translate(0,-.013,0).rotateX(PI/2).rotateX(-Math.asin(t.y)).rotateY(atan2(t.x,t.z)),{x:p.x,y:p.y,z:p.z})}})
  const buih=`float q=fb(vec2(vUv.x*.34,vUv.y*.5-uFase*.34),vec2(7.),3),g=fb(vec2(vUv.x*.5+q*.35,vUv.y*.62-uFase*.5),vec2(11.),2);`
  const pancar=pasang(lembar(6,14,(i,j)=>{const u=i/3-1,v=j/14,z=-.28+.22*v;return [...di(XR+u*(.028+.03*v),YM+.1-.02*v+.02*(1-u*u),z),i/6,v]},{balik:true}),bahan(biasa,`varying vec2 vUv;void main(){${buih}float a=smoothstep(0.,.2,uDeras)*smoothstep(.5,.3,abs(vUv.x-.5))*(1.-.5*vUv.y*(1.-g));gl_FragColor=vec4(mix(vec3(.25,.7,.9),vec3(1.05),smoothstep(.4,.62,g)),a);}`,{},{transparent:true,depthWrite:false,side:DoubleSide}),D.isi,5)
  const kali=new CatmullRomCurve3(sungai.map(([x,z])=>new Vector3(x,0,z)),false,'centripetal');{
    const p=new Vector3(),t=new Vector3()
    pasang(lembar(8,46,(i,j)=>{const u=i/4-1,v=j/46;kali.getPointAt(v,p);kali.getTangentAt(v,t);const l=.13+.05*v;return [p.x+u*l*t.z,.137+.0*v,p.z-u*l*t.x,i/8,v*4]}),bahan(biasa,`varying vec2 vUv;varying vec3 vP;void main(){if(vP.x<${(T.X[0]-.0).toFixed(3)})discard;${buih}float w=uDeras,putih=smoothstep(.62-.14*w,.72,g+.1*w*smoothstep(1.2,0.,vUv.y))*(.15+.85*w);
      vec3 c=mix(vec3(.03,.24,.34),vec3(.10,.50,.60),q);c=mix(c,vec3(.95,1.,1.),putih*.8);c+=smoothstep(.05,0.,abs(q-.5))*.1;gl_FragColor=vec4(c,1.);}`,{},{side:DoubleSide}))
  }
  const tempias=di(XR,YM+.12,-.02),cipratan=kepulan(P,{n:60,warna:'#f3fdff',teduh:'#a9dcec',alfa:.75,tumbuh:1.6,kusut:.35,urut:6,lahir(b,a){const u=a()-.5,w=.25+.5*a();b.x=tempias[0]+u*.08*C;b.y=tempias[1];b.z=tempias[2]-u*.08*S;b.vx=S*w+.3*u*C;b.vz=C*w-.3*u*S;b.vy=.35+.5*a();b.umur=.5+.35*a();b.besar=.014+.02*a()},hidup(b,dt){b.vy-=2.6*dt}})
  const pintu=P.rakit(r=>{r.pasang('mainan',kotak(.19,.2,.026,{r:.008}),{warna:'#d8432f'});for(const y of [.05,.13])r.pasang('mainan',kotak(.19,.022,.034,{r:.006}),{y,warna:'#ffe2b0'});r.pasang('mainan',tabung(.01,.01,PUNCAK-.57,{sisi:8,r:0}),{y:.19,warna:'#e6b354'})},{x:xd,y:.42,z:zp+.012})
  const engkol=P.rakit(r=>{r.pasang('mainan',cincin(.085,.014,{sisi:24,ruas:7}).translate(0,-.014,0),{warna:'#d8432f'});for(let i=0;i<3;i++)r.pasang('mainan',kotak(.165,.014,.016,{r:.004}),{y:-.007,ry:i*PI/3,warna:'#d8432f'})},{x:xd,y:1.07,z:zp})

  // --- Roda turbin dan magnet generator: satu poros, satu putaran ---
  const roda=P.rakit(r=>{
    r.pasang('mainan',tabung(.17,.17,.03,{sisi:28}).translate(0,-.015,0),{rz:PI/2,warna:'#3f9aa8'}).pasang('mainan',tabung(.045,.045,.08,{sisi:16}).translate(0,-.04,0),{rz:PI/2,warna:'#e6b354'})
    for(let i=0;i<12;i++){const a=i*TAU/12;for(const s of [-1,1])r.pasang('tembaga',new SphereGeometry(.036,8,4,0,TAU,0,PI/2).scale(1,.8,1.15).rotateX(-PI/2).toNonIndexed(),{x:s*.032,y:(RR-.035)*cos(a),z:(RR-.035)*sin(a),rx:a,warna:i?'#e0915a':'#e2453a',bahan:{sisi:2}})}
  },{x:di(XR,0,0)[0],y:YM+YR,z:di(XR,0,0)[2],ry:PUTAR})
  const magnet=P.rakit(r=>{
    r.pasang('mainan',tabung(.016,.016,.72,{sisi:10}).translate(0,-.13,0),{rz:-PI/2,warna:'#8a97a3'}).pasang('mainan',tabung(.04,.04,.1,{sisi:14}).translate(0,-.05,0),{rz:PI/2,warna:'#8a97a3'})
    for(let i=0;i<4;i++)r.pasang('mainan',kotak(.1,.07,.068,{r:.012}).translate(0,.035,0),{rx:i*PI/2,warna:i%2?'#2f74c9':'#d8392f'})
  },{x:di(XG,0,0)[0],y:YM+YR,z:di(XG,0,0)[2],ry:PUTAR})
  for(const g of [roda,magnet])g.rotation.order='YXZ'

  // --- Kincir angin ---
  const kotakKincir=P.rakit(r=>r.pasang('mainan',kotak(.11,.11,.26,{r:.035,ruas:2}).translate(0,-.055,-.04),{warna:'#f7f4ee'}).pasang('mainan',kotak(.112,.02,.2,{r:.006}),{y:-.01,z:-.05,warna:'#e2553d'}),{x:hub[0],y:hub[1]+.03,z:hub[2],ry:hadap})
  const RB=tegak?.46:.42,baling=P.rakit(r=>{
    r.pasang('mainan',bola(.045,{sisi:16}).translate(0,-.045,0).scale(1,1,1.3),{warna:'#e2553d'})
    for(let i=0;i<3;i++)r.di({rz:i*TAU/3},q=>{q.pasang('mainan',pahat([[-.016,.02],[.016,.02],[.036,RB*.26],[.02,RB*.8],[-.008,RB*.8],[-.016,RB*.26]],.012,{r:.003}),{warna:'#fbfaf5',ry:.3}).pasang('mainan',pahat([[-.008,RB*.8],[.02,RB*.8],[.012,RB],[-.002,RB]],.012,{r:.003}),{warna:'#e2553d',ry:.3})})
  },{z:.13},kotakKincir)

  // --- Panel surya: diputar tangan mengikuti Matahari ---
  const ys=tinggi(...T.surya),poros=P.rakit(()=>{},{x:T.surya[0],y:ys+.25,z:T.surya[1]}),panel=new Group();poros.add(panel)
  P.rakit(r=>r.pasang('mainan',kotak(.56,.028,.38,{r:.01}),{warna:'#dfe6ea'}).pasang('mainan',tabung(.018,.018,.42,{sisi:10,r:0}).translate(0,-.21,0).rotateX(PI/2),{y:-.01,warna:'#e6b354'}).pasang('mainan',bola(.03,{sisi:12}),{z:.22,y:-.035,warna:'#e2553d'}),{rx:.62},panel)
  const miring=new Group();miring.rotation.x=.62;panel.add(miring)
  const uSel={uKena:{value:0}};pasang(new PlaneGeometry(.52,.34).rotateX(-PI/2).translate(0,.031,0),bahan(biasa,`uniform float uKena;varying vec2 vUv;varying vec3 vP,vN;void main(){vec2 p=vUv*vec2(6.,4.),f=abs(fract(p)-.5),s=fract(p);float garis=smoothstep(.46,.49,max(f.x,f.y)),halus=smoothstep(.9,1.,sin(s.x*44.)*.5+.5)*.25;
    vec3 v=normalize(cameraPosition-vP);float k=pow(max(0.,1.-abs(dot(normalize(vN),v))),2.);vec3 c=mix(vec3(.015,.05,.19),vec3(.05,.17,.46),vUv.y*.6+.3*h1(floor(p)));c+=vec3(.2,.25,.4)*halus*.4+k*vec3(.35,.25,.2);
    float sapu=smoothstep(.16,0.,abs(fract(vUv.x*.8+vUv.y*.35-uWaktu*.28)-.5));c+=uKena*(vec3(.05,.13,.34)+vec3(.9,.72,.34)*sapu*.55);gl_FragColor=vec4(mix(c,vec3(.5,.58,.68)*(1.+.3*uKena),garis),1.);}`,uSel),miring)
  const kabelPanel=[T.surya[0]+.02,ys+.07,T.surya[1]-.04]

  // --- Matahari di busur kuningan ---
  const [bx,by,bz]=T.busur,letakMatahari=(s,v=new Vector3())=>{const a=PI*(.965-.55*s);return v.set(bx*cos(a),.06+by*sin(a),bz)}
  P.rakit(r=>{r.pasang('kuningan',tali(Array.from({length:25},(_,i)=>{const a=PI*i/24;return [bx*cos(a),.04+by*sin(a),bz]}),{r:.013,sisi:7,ruas:70}),{bahan:{tanpaBayang:true}});for(const s of [-1,1])r.pasang('kuningan',tabung(.06,.04,.05,{sisi:16}),{x:s*bx,z:bz})})
  const uM={uTerang:{value:0}},RM=tegak?.15:.16,mentari=new Group();D.isi.add(mentari)
  pasang(new SphereGeometry(RM,22,14),bahan(biasa,`uniform float uTerang;varying vec3 vN,vP;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);float f=max(0.,dot(n,v)),q=fb(n.xy*.35+uWaktu*.006,vec2(7.),4);vec3 redup=mix(vec3(.42,.09,.05),vec3(.85,.28,.1),f),c=mix(vec3(1.5,.6,.08),vec3(2.3,1.55,.5),f*f);c*=.8+.45*q;gl_FragColor=vec4(mix(redup*(.7+.6*q),c,uTerang),1.);}`,uM),mentari)
  const sinarM=P.rakit(r=>{for(let i=0;i<12;i++)r.pasang('kuningan',tabung(.022,.002,i%2?.075:.055,{sisi:8,r:0}).translate(0,RM+.018,0),{rz:i*TAU/12})},{},mentari)
  const pijar=cahaya(P,[0,0,0],RM*3.2,{warna:'#ffc45a',kuat:0,induk:mentari}),suluh=buatSuluh(M,{induk:mentari,warna:'#ffd9a0',kuat:3.4,jarak:6,luruh:1.2,nyala:0}),suluhKota=buatSuluh(M,{induk:D.isi,di:[(T.kolom[0]+T.kolom.at(-1))/2,.95,(T.baris[0]+T.baris.at(-1))/2+.25],warna:'#ffb057',kuat:1.5,jarak:2.2,luruh:1.3,nyala:0})
  // Berkas cahaya dari Matahari ke panel, dengan butir cahaya yang bergerak.
  const uS={uA:{value:new Vector3()},uB:{value:new Vector3()},uKuat:{value:0}},berkas=pasang(lembar(1,24,(i,j)=>[i*2-1,j/24,0,i,j/24]),bahan('uniform vec3 uA,uB;varying vec2 vUv;void main(){vUv=uv;vec4 a=viewMatrix*vec4(uA,1.),b=viewMatrix*vec4(uB,1.),p=mix(a,b,position.y);vec2 d=normalize(b.xy/b.z-a.xy/a.z);p.xy+=vec2(-d.y,d.x)*position.x*mix(.07,.2,position.y);gl_Position=projectionMatrix*p;}',
    `uniform float uKuat;varying vec2 vUv;void main(){float x=abs(vUv.x*2.-1.),l=floor(vUv.x*5.),t=vUv.y*6.-uWaktu*1.6+h1(vec2(l,3.))*5.,b=smoothstep(.16,.0,length(vec2((fract(vUv.x*5.)-.5)*.55,fract(t)-.5)))*step(.45,h1(vec2(l,floor(t))));float a=smoothstep(1.,.2,x)*(.13+.5*b)*smoothstep(0.,.12,vUv.y)*uKuat;gl_FragColor=vec4(vec3(1.5,1.05,.42)*a,1.);}`,uS,{transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide}),D.isi,9);berkas.frustumCulled=false

  // --- Pita angin ---
  const uA={uTiup:{value:0},uLari:{value:0}},h=hub[1],pita=pasang(mergeGeometries(Array.from({length:8},(_,n)=>{const a=(n*.618)%1,g=lembar(36,1,(i,j)=>{const k=i/36,x=campur(T.X[0]-.5,T.X[1]+.5,k);return [x,h-.34+.72*a+.07*sin(k*9+n*2)+(j-.5)*.022*sin(PI*k),campur(hub[2]+1.1,hub[2]-.25,lunak(0,1,k))+.25*((n*.37)%1-.5),k,n]});return g})),
    bahan(biasa,'uniform float uTiup,uLari;varying vec2 vUv;void main(){float n=floor(vUv.y+.01),k=fract(vUv.x*.75-uLari*(.8+.25*h1(vec2(n,1.)))+h1(vec2(n,7.)));float a=smoothstep(0.,.3,k)*smoothstep(.42,.36,k)*smoothstep(0.,.12,vUv.x)*smoothstep(1.,.86,vUv.x);gl_FragColor=vec4(vec3(1.),a*uTiup*.8);}',uA,{transparent:true,depthWrite:false,side:DoubleSide}),D.isi,7)
  // --- Pohon yang ikut bergoyang ---
  const pohon=[];for(let i=0;i<400&&pohon.length<26;i++){const x=campur(T.X[0]+.06,T.X[1]-.06,acak()),z=campur(T.Z[0]+.1,T.Z[1]-.06,acak()),y=tinggi(x,z),curam=abs(tinggi(x+.05,z)-tinggi(x-.05,z))+abs(tinggi(x,z+.05)-tinggi(x,z-.05)),dekat=(a,b,r)=>hypot(x-a,z-b)<r
    if(y<.125||y>PUNCAK+.16||curam>.13||z<zd+.02&&abs(x-xd)<.75||dekat(xm,zm,.5)||dekat(xd+.15,zd+.4,.28)||dekat(T.surya[0],T.surya[1],.36)||dekat(gardu[0],gardu[2],.16)||!tegak&&dekat(.36,1,.36)||dekat(xk,zk,.16)||rumah.some(r=>dekat(r.x,r.z,.19)&&!(z<r.z-.13))||pohon.some(p=>dekat(p.x,p.z,.1)))continue
    pohon.push({x,z,y:y-.01,s:.62+.5*acak(),ry:acak()*6})}
  const tajuk=banyak(P,{n:pohon.length,bentuk:mergeGeometries([[0,.1,0,.068],[.03,.155,.01,.046]].map(([x,y,z,r])=>new SphereGeometry(r,8,5).translate(x,y,z))),bahan:'mainan',kasar:1.1,warna:['#4c9447','#5fa84a','#79bd55','#3f8450']}),batang=banyak(P,{n:pohon.length,bentuk:tabung(.013,.009,.07,{sisi:5,r:0}),bahan:'mainan',warna:'#7a5233'})

  // --- Kawat dan arusnya ---
  const pucuk=di(XG,YM+YR+.235,0),atapGardu=[gardu[0]-.07,gardu[1]+.64,gardu[2]-.05],atapKanan=[gardu[0]+.07,gardu[1]+.64,gardu[2]-.05],kota=rumah.slice().sort((a,b)=>a.x+a.z*.2-b.x-b.z*.2),t0=rumah[3],t1=rumah[9]
  const rute=[[pucuk,[pucuk[0]+.02,pucuk[1]+.14,pucuk[2]-.02],[campur(pucuk[0],tiangA[0],.5),tiangA[1]-.1,campur(pucuk[2],tiangA[2],.5)],tiangA,[campur(tiangA[0],atapGardu[0],.5),campur(tiangA[1],atapGardu[1],.5)-.05,campur(tiangA[2],atapGardu[2],.5)],atapGardu],
    [[xk-.05,hk+.5,zk+.02],[campur(xk,tiangB[0],.5),campur(hk+.5,tiangB[1],.5)-.05,campur(zk,tiangB[2],.5)],tiangB,[campur(tiangB[0],atapKanan[0],.5),campur(tiangB[1],atapKanan[1],.5)-.05,campur(tiangB[2],atapKanan[2],.5)],atapKanan],
    [kabelPanel,[campur(kabelPanel[0],gardu[0],.5),tinggi(campur(kabelPanel[0],gardu[0],.5),campur(kabelPanel[2],gardu[2],.5))+.03,campur(kabelPanel[2],gardu[2],.5)],[gardu[0]-.02,gardu[1]+.02,gardu[2]+.12],[gardu[0]-.02,gardu[1]+.2,gardu[2]+.1]],
    [[gardu[0]+.06,gardu[1]+.39,gardu[2]+.02],[gardu[0]+.13,gardu[1]+.52,gardu[2]+.02],[campur(gardu[0],t0.x,.6),gardu[1]+.58,campur(gardu[2],t0.z,.6)],[t0.x,t0.y+t0.t+.26,t0.z],[campur(t0.x,t1.x,.5),campur(t0.y+t0.t,t1.y+t1.t,.5)+.2,campur(t0.z,t1.z,.5)],[t1.x,t1.y+t1.t+.2,t1.z]]]
  P.rakit(r=>{for(const q of rute)r.pasang('karet',tali(q,{r:.008,sisi:4,ruas:32}),{warna:'#2a2f3a',bahan:{tanpaBayang:true}});for(const t of [t0,t1])r.pasang('karet',tabung(.012,.01,.26,{sisi:6,r:0}),{warna:'#4a3424',bahan:{tanpaBayang:true},x:t.x,y:t.y+t.t+(t===t0?.02:-.05),z:t.z})})
  const butirArus=new SphereGeometry(.019,7,5),arus=rute.map((titik,i)=>alir(P,{titik,n:i===3?16:13,bentuk:butirArus,warna:'#8ff0ff',terang:1.7,laju:0}))
  for(const a of arus)a.atur({nyala:0})
  const kilau=cahaya(P,di(XG,YM+YR,.05),.3,{warna:'#9fe8ff',kuat:0})
  const papan=P.rakit(r=>r.pasang('mainan',kotak(.62,.15,.045,{r:.025,ruas:2}),{warna:'#d9a566'}).pasang('mainan',kotak(.55,.1,.012,{r:.02}),{y:.024,z:.024,warna:'#fff6e4'}),tegak?{x:.72,z:T.Z[1]+.13,rx:-.25}:{x:.36,y:.16,z:.9,rx:-.2,s:.82}),tulis=P.tulis('0 rumah',[0,.074,.034],{induk:papan,tinggi:.085,warna:'#12344a'})

  // --- Keadaan ---
  const z={air:0,angin:0,surya:0,sTuju:0,sudut:-.62,wAir:0,wAngin:0,kena:0,daya:0,buka:0,hitung:0,uji:0},arahM=new Vector3()
  const aturAir=n=>{z.air=n/100},aturAngin=n=>{z.angin=n/100},aturSurya=n=>{z.sTuju=n/100}
  const atur=(k,n)=>{if(k!=='matahari'||!sempit)P.atur(k,{nilai:n});({air:aturAir,angin:aturAngin,matahari:aturSurya})[k](n)}
  // Sudut panel yang tepat menghadap Matahari, diukur dari atas.
  const pas=()=>{letakMatahari(z.sTuju,arahM);return atan2(arahM.x-T.surya[0],arahM.y-ys-.25)}
  let dariSudut=0
  P.seret(poros,{benda:'surya',bidang:'layar',jangkau:46,mulai(){dariSudut=z.sudut;P.main('gerus',{kuat:.25})},gerak(p){z.sudut=jepit(dariSudut+(p.x-T.surya[0])*1.9,-1.15,.75)},lepas(){poros.position.set(T.surya[0],ys+.25,T.surya[1]);P.main('taruh',{kuat:.3})}})
  P.seret(mentari,{bidang:'layar',jangkau:44,gerak(p){const a=atan2(max(-.1,(p.y-.06)/by),p.x/bx);z.surya=z.sTuju=jepit((.965-(a<-1?a+TAU:a)/PI)/.55);if(!sempit)P.atur('matahari',{nilai:Math.round(z.sTuju*20)*5})},lepas(){}})
  const tanpaPantul=g=>g.traverse(x=>{if(x.isMesh)x.layers.set(1)})
  tanpaPantul(D.isi);for(const x of M.adegan.children)if(x.name.startsWith('meja')||x.name==='kila'||x.name==='tera')tanpaPantul(x)
  const cukup=()=>z.daya>N-.15,atasPanel=k=>new Vector3(T.surya[0]+.26*cos(k),ys+.25-.26*sin(k),T.surya[1]+.06)

  return {
    bunyi:['alir','angin','gerus','kincir','zap','bel'],
    kendali:[
      {kode:'air',jenis:'geser',nama:'Pintu air',langkah:5,warna:'#2f9fd0',baca:n=>n+' persen',ubah:aturAir},
      {kode:'angin',jenis:'geser',nama:'Angin',langkah:5,warna:'#7fc4b0',baca:n=>n+' persen',ubah:aturAngin},
      // Di layar yang sangat sempit Mataharinya cukup digeser dengan tangan.
      ...sempit?[]:[{kode:'matahari',jenis:'geser',nama:'Matahari',langkah:5,warna:'#f0a62a',baca:n=>n+' persen',ubah:aturSurya}]],
    benda:lensaX4({T,z,di,xd,zd,hub,gardu,ys,XR,XG,YM,YR,tegak,roda,magnet,kotakKincir,rute,rumah}),
    misi:[
      {siap(){for(const k of ['air','angin','matahari'])atur(k,0)},cek:()=>z.wAir>.45&&z.daya>3,langkah:()=>z.air<.9?{geser:'air',ke:100}:null,titik:[xd+.1,.9,zd+.6]},
      {siap(){if(z.air<.5)atur('air',70);if(campur(0,7.2,z.air)+5.4*z.angin+5.4*z.sTuju>9.5){atur('angin',0);atur('matahari',0)}},cek:()=>cukup()&&(z.uji+=1)>20,
        langkah(){if(z.sTuju<.95)return sempit?{seret:[mentari.position.clone(),letakMatahari(1)]}:{geser:'matahari',ke:100}
          const p=pas();if(abs(p-z.sudut)>.3)return {seret:[atasPanel(z.sudut),atasPanel(z.sudut).add(new Vector3((p-z.sudut)/1.9,0,0))]}
          return z.air<.95?{geser:'air',ke:100}:z.daya<N-1&&z.angin<.9?{geser:'angin',ke:100}:null},titik:[T.kolom[1],1.1,T.baris[1]]},
      {siap(){if(z.air+z.angin+z.sTuju<.4)atur('air',80)},cek:()=>z.air+z.angin+z.sTuju<.02&&nyala.every(k=>k<.04),
        langkah:()=>z.air>0?{geser:'air',ke:0}:z.angin>0?{geser:'angin',ke:0}:z.sTuju>.01?sempit?{seret:[mentari.position.clone(),letakMatahari(0)]}:{geser:'matahari',ke:0}:null,titik:[T.kolom[1],1.1,T.baris[1]]}],
    tiap(dt,t){
      if(!rapat){rapat=true;if(!tegak)for(const e of P.L.bawah.querySelectorAll('.cb-geser'))e.style.width=P.rendah?'116px':'170px'}
      // Pintu, air, lalu roda yang berat: cepat didorong, lambat berhenti.
      z.buka=dekati(z.buka,z.air,7,dt);pintu.position.y=.42+.24*z.buka;engkol.rotation.y=z.buka*9
      z.wAir+=(z.buka**.75-z.wAir)*(1-Math.exp(-dt*(z.buka>z.wAir?1.1:.62)));z.wAngin+=(z.angin-z.wAngin)*(1-Math.exp(-dt*(z.angin>z.wAngin?.95:.55)))
      if(z.buka<.01&&z.wAir<.02)z.wAir=max(0,z.wAir-dt*.01);if(z.angin===0&&z.wAngin<.02)z.wAngin=max(0,z.wAngin-dt*.01)
      const cepat=diam?.35:1
      roda.rotation.x-=z.wAir*9.5*dt*cepat;magnet.rotation.x=roda.rotation.x;baling.rotation.z-=z.wAngin*6.2*dt*cepat
      U.uDeras.value=dekati(U.uDeras.value,z.buka,6,dt);U.uFase.value+=dt*z.buka*(diam?.6:1.6)+dt*.08;cipratan.deras(z.buka>.03?14+62*z.buka:0);airPipa.visible=true;pancar.visible=U.uDeras.value>.01
      uA.uTiup.value=dekati(uA.uTiup.value,z.angin>0?.35+.65*z.angin:0,3,dt);uA.uLari.value+=dt*(.1+.55*z.angin)*(diam?.3:1);pita.visible=uA.uTiup.value>.01
      // Matahari dan panel.
      z.surya=dekati(z.surya,z.sTuju,5,dt);letakMatahari(z.surya,mentari.position)
      const siang=lunak(.12,.62,z.surya);uM.uTerang.value=lunak(.02,.35,z.surya);sinarM.rotation.z=diam?0:t*.12;pijar.atur({kuat:.12+.75*siang});suluh.pasang(siang);M.langit?.terang(campur(.5,1.04,siang))
      panel.rotation.z=-z.sudut
      const px=mentari.position.x-T.surya[0],py=mentari.position.y-ys-.25,tepat=max(0,cos(atan2(px,py)-z.sudut))**1.6
      z.kena=siang*tepat;uSel.uKena.value=z.kena;uS.uKuat.value=siang*(.25+.75*tepat);berkas.visible=siang>.01;uS.uA.value.copy(mentari.position);uS.uB.value.set(T.surya[0],ys+.27,T.surya[1])
      // Daya dari tiga sumber dijumlah, lalu dibagikan ke rumah dari yang terdekat.
      const a=7.2*z.wAir,b=5.4*z.wAngin,c=5.5*z.kena;z.daya=a+b+c
      let n=0;for(const h of rumah){const k=lunak(h.ke+.1,h.ke+.95,z.daya),lama=h.k;h.k=dekati(h.k,k,7,dt);if(h.k<.002)h.k=0;if(lama<.5&&h.k>=.5)P.main('bel',{kuat:.13,laju:.9+h.ke*.06});nyala[h.ke]=h.k;pendar.isi[h.ke].a=h.k*.55;if(h.k>.5)n++}
      if(n!==z.hitung){z.hitung=n;tulis.ganti(n+' rumah')}suluhKota.pasang(n/N)
      for(const [i,k] of [a/7.2,b/5.4,c/5.5,z.daya/N].entries())arus[i].atur({laju:(.18+.62*min(1,k))*(diam?.4:1)*(k>.02?1:0),nyala:lunak(.02,.14,k)})
      kilau.atur({kuat:.5*z.wAir*(.85+.15*sin(t*31))})
      const tiup=(.25+z.wAngin*2.2)*(diam?0:1);for(const [i,p] of pohon.entries()){const o={x:p.x,y:p.y,z:p.z,ry:0,rz:-.05*z.wAngin-.035*tiup*sin(t*(1.6+2*z.wAngin)+p.x*4+p.z*3),s:p.s};tajuk.atur(i,o);batang.atur(i,o)}tajuk.tuntas();batang.tuntas()
      P.dengung('alir',z.buka>.03,{kuat:.3});P.dengung('angin',z.angin>.03,{kuat:.28})
      if((t%4)<dt&&z.daya>.5)toleh(P,new Vector3(T.kolom[1],.6,T.baris[1]))
    }}
}

/** Elektron yang beriringan di jalur tertutup. laju() dibaca tiap bingkai. */
const iring=(K,titik,{n=26,r=.034,warna='#8ff0ff',laju,z=.12})=>{
  const k=new CatmullRomCurve3(titik.map(([x,y])=>new Vector3(x,y,z)),true,'catmullrom',.25),p=new Vector3();let s=0
  K.butir({n,r,warna,terang:1.3,sisi:9,mula(b,i){b.k=i/n;k.getPointAt(b.k,p);b.x=p.x;b.y=p.y;b.z=p.z},gerak(b,dt,t,i){if(!i)s+=laju(t)*dt;k.getPointAt((b.k+s)%1,p);b.x=p.x;b.y=p.y;b.z=p.z}})
}
const kawat=(K,titik,{r=.022,warna='#d98a52',tutup=true,z=.06}={})=>K.rakit(q=>{const k=new CatmullRomCurve3(titik.map(([x,y])=>new Vector3(x,y,z)),tutup,'catmullrom',.25);q.pasang('mainan',new TubeGeometry(k,70,r,7,tutup).toNonIndexed(),K.nyala(warna,.25))})
const ulir=(x0,x1,y,r,n,z=0)=>Array.from({length:n*8+1},(_,i)=>{const a=i*TAU/8;return [campur(x0,x1,i/(n*8)),y+r*cos(a),z+r*sin(a)]})

function lensaX4({z,di,xd,zd,hub,gardu,T,ys,XR,XG,YM,YR,tegak,roda,magnet,kotakKincir,rute,rumah}){
  const kx=(T.kolom[0]+T.kolom.at(-1))/2,kz=(T.baris[0]+T.baris.at(-1))/2,ky=(T.teras[0]+T.teras.at(-1))/2,M0=max
  return {
    bendungan:{titik:()=>new Vector3(xd,T.puncak-.31,zd+.05),pin:()=>new Vector3(xd-.45,T.puncak-.06,zd+.1),r:tegak?.62:.58,angkat:30,jangkau:30,
      // Uap naik dari laut, menjadi awan, turun sebagai hujan ke danau, lalu mengalir lagi ke laut.
      lensa(K){K.latar('#79bfe4','#cfeaf0')
        K.rakit(r=>{
          const tanah=[[-1.05,-1.05],[1.05,-1.05],[1.05,-.72],[.42,-.72],[.2,-.5],[-.08,-.42],[-.08,-.25],[-.55,-.25],[-.66,.06],[-.82,.38],[-1.05,.5]]
          r.pasang('mainan',pahat(tanah,.14,{r:0}),K.nyala('#7fae52',.12)).pasang('mainan',pahat(tanah.map(([x,y])=>[x,y<-1?y:y-.09]),.16,{r:0}),K.nyala('#9a6f48',.1))
          r.pasang('mainan',pahat([[-.72,.08],[-.52,-.3],[-.14,-.3],[-.14,.08]],.1,{r:0}),K.nyala('#2f8fd0',.3)).pasang('mainan',pahat([[.34,-.6],[.34,-.8],[1.05,-.8],[1.05,-.6]],.12,{r:0}),K.nyala('#2f8fd0',.3))
          r.pasang('mainan',pahat([[-.16,-.42],[-.02,-.42],[-.08,.17],[-.16,.17]],.2,{r:.01}),K.nyala('#e4ddd0',.2))
        },{z:-.12})
        K.pendar(.62,.6,-.05,.42,{warna:'#ffc45a',kuat:.9});K.butir({n:1,r:.15,sisi:24,warna:'#ffd25a',terang:1.3,mula(b){b.x=.62;b.y=.6}})
        K.butir({n:12,r:.024,warna:'#ffcf4a',terang:1.2,mula(b,i,a){b.k=i/12;b.x0=.45+.5*a();b.z=.05},gerak(b,dt){b.k=(b.k+dt*.42)%1;b.x=campur(.62,b.x0,b.k);b.y=campur(.46,-.58,b.k);b.s=min(1,b.k*6,(1-b.k)*8)}})
        K.butir({n:34,r:.055,warna:'#ffffff',terang:.5,mula(b,i,a){b.k=i/34;b.x0=.42+.5*a();b.f=a()*9;b.z=.12+.05*a();b.q=a()-.5},gerak(b,dt,t){b.k=(b.k+dt*.13)%1;const k=b.k,n=lunak(.38,1,k);b.x=campur(b.x0,-.4+.3*b.q,n)+.035*sin(t*2+b.f);b.y=campur(-.58,.56,lunak(0,.62,k))+.04*b.q;b.s=min(1,k*7,(1-k)*6)*(.6+.5*n)}})
        K.butir({n:11,r:.17,sisi:16,warna:'#f4fbff',terang:.25,mula(b,i,a){b.x0=-.4+((i%6)-2.5)*.115;b.y0=.56+(i>5?.11:0)-.02*abs(i%6-2.5);b.z=.02+.02*i;b.f=a()*9;b.s0=.75+.35*a()},gerak(b,dt,t){b.x=b.x0+.015*sin(t*.7+b.f);b.y=b.y0;b.s=b.s0*(1+.05*sin(t*1.3+b.f))}})
        K.butir({n:36,r:.026,warna:'#3a93df',terang:.5,mula(b,i,a){b.x0=-.72+.6*a();b.k=a();b.v=.8+.4*a();b.z=.1},gerak(b,dt){const dasar=b.x0<-.66?.14:.09;b.k+=dt*b.v*1.5;b.y=.44-b.k*.5;b.x=b.x0;if(b.y<dasar)b.k=0;b.s=min(1,b.k*8)}})
        K.butir({n:16,r:.032,warna:'#5cbcf0',terang:.5,mula(b,i){b.k=i/16;b.z=.12},gerak(b,dt,t,i){b.k=(b.k+dt*.3)%1;const k=b.k;b.x=campur(-.04,.52,k);b.y=(k<.5?campur(-.34,-.44,k*2):campur(-.44,-.62,k*2-1))+.02*sin(i*5+t*3);b.s=min(1,k*8,(1-k)*8)}})}},
    turbin:{g:roda,titik:()=>new Vector3(...di(XR,YM+YR,0)),pin:()=>new Vector3(...di(XR+.1,YM+YR+.3,0)),r:.3,angkat:16,
      // Butir air yang cepat menabrak bilah, melambat, dan energinya berpindah ke poros.
      lensa(K){K.latar('#d9f0f6','#8fc3d4');const S0=1.4,X=.17,Y=-.08,R=.6;let a0=0
        const g=K.rakit(r=>{r.pasang('mainan',tabung(.4,.4,.08,{sisi:30}).translate(0,-.04,0).rotateX(PI/2),K.nyala('#3f9aa8',.25)).pasang('mainan',tabung(.1,.1,.2,{sisi:18}).translate(0,-.1,0).rotateX(PI/2),K.nyala('#e6b354',.3));for(let i=0;i<10;i++)r.di({rz:i*TAU/10},q=>q.pasang('mainan',kotak(.05,.22,.06,{r:.01}),{y:.36,...K.nyala('#3f9aa8',.25)}).pasang('mainan',new SphereGeometry(.115,14,8,0,TAU,0,PI/2).rotateZ(-PI/2).toNonIndexed(),{y:R,x:.02,...K.nyala(i?'#e0915a':'#e2453a',.3),bahan:{pancar:i?'#e0915a':'#e2453a',terang:.3,sisi:2}}))},{x:X,y:Y})
        K.tiap(dt=>{a0+=dt*S0;g.rotation.z=a0})
        K.butir({n:64,r:.045,warna:'#2f8fe0',terang:.35,mula(b,i,a){b.d=(a()-.5)*.13;b.y=-.05+3.2*i/64;b.x=X-R+b.d;b.z=.14+.08*a();b.f=0;b.v=1.35+.2*a()},gerak(b,dt){
          if(b.f===0){b.y-=b.v*dt;if(b.y<Y+.03){b.f=1;b.a=PI}}
          else if(b.f===1){b.a+=dt*S0;b.x=X+(R+b.d*.8)*cos(b.a);b.y=Y+(R+b.d*.8)*sin(b.a);if(b.a>PI*1.34){b.f=2;b.vx=.3;b.vy=-.5}}
          else{b.vy-=dt*.5;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<-1.05){b.f=0;b.y=1.05+.3*K.acak();b.x=X-R+b.d}}}})
        K.butir({n:30,r:.032,warna:'#ffd75a',terang:1.5,mula(b,i,a){b.k=i/30;b.z=.27;b.d=(a()-.5)*.1},gerak(b,dt){b.k=(b.k+dt*.38)%1;const k=b.k;if(k<.32){b.x=X-R+b.d;b.y=campur(1.05,Y,k/.32);b.s=1}else{const q=(k-.32)/.68,j=campur(R,.07,q),s=PI+q*2.6*S0;b.x=X+j*cos(s);b.y=Y+j*sin(s);b.s=min(1,(1-q)*5)}}})
        const p=K.pendar(X,Y,.3,.3,{warna:'#ffc45a',kuat:.6});K.tiap((dt,t)=>{p.scale.setScalar(.27+.03*sin(t*9))})}},
    generator:{g:magnet,titik:()=>new Vector3(...di(XG,YM+YR,0)),pin:()=>new Vector3(...di(XG-.1,YM+YR+.3,0)),r:.3,angkat:16,
      // Selama magnet berputar, elektron terdorong. Magnet berhenti, arusnya ikut berhenti.
      lensa(K){K.latar('#2b4560','#142536');let w=0,a=0,jam=0;const lup=[[0,.68],[.5,.64],[.9,.36],[.9,-.05],[.5,-.05],[.46,-.4],[.25,-.72],[-.25,-.72],[-.46,-.4],[-.5,-.05],[-.9,-.05],[-.9,.36],[-.5,.64]]
        kawat(K,lup);K.rakit(r=>{for(const s of [-1,1])r.pasang('mainan',tali(ulir(s*.86,s*.5,-.05,.2,6),{r:.026,sisi:6,ruas:110}),K.nyala('#e8935a',.3)).pasang('mainan',tabung(.12,.12,.42,{sisi:18}).translate(0,-.21,0).rotateZ(PI/2),{x:s*.68,y:-.05,...K.nyala('#55697a',.15)})})
        const m=K.rakit(r=>{r.pasang('mainan',kotak(.36,.19,.16,{r:.03}).translate(.18,-.095,0),K.nyala('#e2392c',.45)).pasang('mainan',kotak(.36,.19,.16,{r:.03}).translate(-.18,-.095,0),K.nyala('#2f7fe0',.45)).pasang('mainan',tabung(.05,.05,.2,{sisi:14}).translate(0,-.1,0).rotateX(PI/2),K.nyala('#e6b354',.3))
          for(const s of [-1,1])for(const q of [.2,.34])r.pasang('mainan',cincin(.3,.006,{sisi:40,ruas:5}).rotateX(PI/2).scale(1.05,q/.3,1),{y:s*q,...K.nyala('#9fc8ff',.5)})},{y:-.05,z:.14})
        K.tiap(dt=>{jam=(jam+dt)%9;w=dekati(w,jam<5.6?1:0,jam<5.6?2.4:2,dt);a+=dt*w*4.6;m.rotation.z=a})
        iring(K,lup,{n:34,z:.1,laju:()=>w*(.1+.12*abs(cos(a)))})
        const p=K.pendar(0,.7,.2,.3,{warna:'#ffd27a',kuat:0});K.rakit(r=>r.pasang('mainan',bola(.1,{sisi:18}).translate(0,-.1,0),K.nyala('#fff0c4',.5)).pasang('mainan',tabung(.05,.05,.07,{sisi:12}),{y:-.16,...K.nyala('#8a97a3',.2)}),{y:.72,z:.1});K.tiap(()=>{p.material.uniforms.uKuat.value=1.5*w*(.7+.3*abs(cos(a)))})}},
    kabel:{titik:()=>new Vector3(...rute[0].at(-1)).lerp(new Vector3(...rute[0][3]),.45).add(new Vector3(0,-.04,0)),pin:()=>new Vector3(...rute[0][3]).add(new Vector3(0,.08,0)),r:.3,angkat:14,
      // Atom tembaga bergetar di tempatnya. Elektronnya bergerak bersama bila ada yang mendorong.
      lensa(K){K.latar('#a5552c','#6d3318')
        K.rakit(r=>{for(const s of [-1,1])r.pasang('mainan',kotak(2.2,.34,.3,{r:.04}),{y:s>0?.66:-1,...K.nyala('#2f3a46',.14)}).pasang('mainan',kotak(2.2,.035,.32,{r:.01}),{y:s>0?.63:-.665,...K.nyala('#f0a268',.3)})})
        K.butir({n:45,r:.1,sisi:14,warna:'#ef9a5c',terang:.22,mula(b,i,a){const j=i%5;b.x0=-.92+(i/5|0)*.23+(j%2)*.115;b.y0=-.5+j*.25;b.z=-.05;b.f=a()*9},gerak(b,dt,t){b.x=b.x0+.008*sin(t*11+b.f);b.y=b.y0+.008*cos(t*13+b.f)}})
        K.butir({n:40,r:.045,warna:'#7fe9ff',terang:1.2,mula(b,i,a){b.x=-1+2*i/40;b.y=-.52+((i*.618)%1)*1.04;b.z=.14+.08*a();b.f=a()*9;b.vy=0},gerak(b,dt,t){const k=jepit(z.daya/4);b.x+=dt*(k*(.34+.1*sin(t*3+b.f))+(1-k)*.22*sin(t*5+b.f*3));b.y+=dt*.2*cos(t*4.3+b.f*2);if(b.x>1.02)b.x=-1.02}})}},
    kincir:{g:kotakKincir,titik:()=>new Vector3(hub[0],hub[1]-.05,hub[2]+.1),pin:()=>new Vector3(hub[0]+(tegak?-.2:.2),hub[1]-.36,hub[2]+.1),r:tegak?.5:.46,angkat:8,
      // Isi kotak di puncak menara: poros pelan, roda gigi, lalu magnet generator yang berputar cepat.
      lensa(K){K.latar('#bfe0ee','#e9f3ea');let w=0;const g=K.rakit(r=>{
          r.pasang('mainan',kotak(1.26,.96,.04,{r:.02}),{x:.3,y:-.36,z:-.34,...K.nyala('#f4eee0',.25)}).pasang('mainan',kotak(1.3,.06,.7,{r:.02}),{x:.3,y:-.42,...K.nyala('#e2d8c4',.2)}).pasang('mainan',kotak(.3,.7,.3,{r:.03}),{x:.3,y:-1.12,...K.nyala('#f4eee0',.2)})
          r.pasang('mainan',kotak(.1,.3,.14,{r:.02}),{x:-.16,y:-.38,...K.nyala('#8fa3ae',.15)})
          for(const x of [.5,.6,.7,.8])r.pasang('mainan',cincin(.215,.036,{sisi:30,ruas:8}).translate(0,-.036,0).rotateZ(PI/2),{x,y:.28,...K.nyala('#e8935a',.3)})
          r.pasang('mainan',tali([[.8,.1,.1],[.86,-.2,.16],[.5,-.38,.18],[.34,-.6,.2],[.34,-1.1,.2]],{r:.022,sisi:7,ruas:30}),K.nyala('#2f3a46',.1))
        },{x:-.06,y:.02,ry:-.62,rx:.16,s:.96})
        const A=K.rakit(r=>{r.pasang('mainan',tabung(.045,.045,.84,{sisi:14}).rotateZ(-PI/2),{x:-.84,...K.nyala('#8a97a3',.2)}).pasang('mainan',gerigi(18,.36,.09,{jari:5}).rotateY(PI/2),{...K.nyala('#e6b354',.25)}).pasang('mainan',bola(.1,{sisi:16}).translate(0,-.1,0),{x:-.86,...K.nyala('#e2553d',.3)})
          for(let i=0;i<3;i++)r.di({x:-.86,rx:i*TAU/3},q=>q.pasang('mainan',pahat([[-.05,.05],[.05,.05],[.08,.3],[.03,.95],[-.03,.95]],.04,{r:.008}).rotateY(PI/2),K.nyala('#ffffff',.3)))},{y:-.1},g)
        const B=K.rakit(r=>{r.pasang('mainan',gerigi(8,.125,.1,{jari:0}).rotateY(PI/2),K.nyala('#e2553d',.3)).pasang('mainan',tabung(.03,.03,.86,{sisi:12}).rotateZ(-PI/2),K.nyala('#8a97a3',.2));for(let i=0;i<4;i++)r.pasang('mainan',kotak(.24,.085,.1,{r:.015}),{x:.66,rx:i*PI/2,y:.05*cos(i*PI/2),z:.05*sin(i*PI/2),...K.nyala(i%2?'#2f7fe0':'#e2392c',.45)})},{y:.28},g)
        K.tiap(dt=>{w=dekati(w,max(.3,z.wAngin),3,dt);A.rotation.x+=dt*w*2.2;B.rotation.x-=dt*w*2.2*18/8})
        K.butir({n:9,r:.03,warna:'#8ff0ff',terang:1.5,mula(b,i){b.k=i/9;b.z=.4},gerak(b,dt){b.k=(b.k+dt*.28*w)%1;const k=b.k*3,q=[[.5,.1],[.56,-.2],[.27,-.42],[.16,-1]],i=min(2,floor(k)),f=k-i;b.x=campur(q[i][0],q[i+1][0],f);b.y=campur(q[i][1],q[i+1][1],f);b.s=min(1,b.k*8)}})}},
    surya:{seret:true,titik:()=>new Vector3(T.surya[0],ys+.24,T.surya[1]),pin:()=>new Vector3(T.surya[0]-.3,ys+.06,T.surya[1]+.16),r:.36,angkat:26,
      // Satu butir cahaya melepaskan satu elektron. Saat malam tidak ada yang mendorongnya.
      lensa(K){const siangA=new Color('#8fd0f2'),malamA=new Color('#1a2450'),siangB=new Color('#e7f5ee'),malamB=new Color('#0d1430'),c1=new Color(),c2=new Color();let jam=1.2,s=1
        K.rakit(r=>{r.pasang('mainan',kotak(1.5,.05,.3,{r:.01}),{x:-.16,y:-.02,...K.nyala('#dfe9f2',.25)});for(let i=0;i<6;i++)r.pasang('mainan',kotak(.05,.07,.32,{r:.01}),{x:-.8+i*.26,y:.02,...K.nyala('#f4f8fb',.3)})
          r.pasang('mainan',kotak(1.5,.24,.26,{r:.01}),{x:-.16,y:-.26,...K.nyala('#3c66c4',.22)}).pasang('mainan',kotak(1.5,.3,.26,{r:.01}),{x:-.16,y:-.56,...K.nyala('#274892',.22)}).pasang('mainan',kotak(1.5,.06,.3,{r:.01}),{x:-.16,y:-.62,...K.nyala('#aab7c2',.2)})},{z:-.16})
        const lup=[[.58,.02],[.78,.0],[.84,-.2],[.84,-.42],[.78,-.59],[.58,-.59]];K.rakit(r=>r.pasang('mainan',tali(lup.map(([x,y])=>[x,y,.02]),{r:.022,sisi:7,ruas:30}),K.nyala('#d98a52',.3)).pasang('mainan',bola(.075,{sisi:16}).translate(0,-.075,0),{x:.84,y:-.3,z:.06,...K.nyala('#fff0c4',.45)}))
        const lampu=K.pendar(.84,-.3,.16,.26,{warna:'#ffc45a',kuat:0}),surya=K.pendar(-.42,.64,-.1,.46,{warna:'#ffcf5a',kuat:1.1});let nyala=0
        K.tiap(dt=>{jam=(jam+dt)%10;s=dekati(s,jam<6.6?1:0,2.2,dt);K.latar(c1.copy(malamA).lerp(siangA,s),c2.copy(malamB).lerp(siangB,s));surya.material.uniforms.uKuat.value=1.2*s;nyala=max(0,nyala-dt*.9);lampu.material.uniforms.uKuat.value=min(1.3,nyala)})
        const e=[];K.butir({n:11,r:.042,warna:'#8ff0ff',terang:1.2,mula(b,i,a){b.x0=-.82+i*.128;b.y0=-.3-.2*((i*.618)%1);b.x=b.x0;b.y=b.y0;b.z=.12;b.f=-1;b.q=a()*9;e[i]=b},gerak(b,dt,t){
          if(b.f<0){b.x=b.x0+.012*sin(t*4+b.q);b.y=b.y0+.012*cos(t*5+b.q);return}
          b.f+=dt*.85;const L=[[b.x0,b.y0],[b.x0,.02],[.6,.02],[.84,-.14],[.84,-.46],[.6,-.59],[b.x0,-.59],[b.x0,b.y0]],p=[abs(b.y0)+.02,.6-b.x0,.29,.32,.27,.6-b.x0,abs(-.59-b.y0)];let d=b.f,i=0;while(i<7&&d>p[i]){d-=p[i];i++}
          if(i===3&&!b.n){b.n=1;nyala=min(1.4,nyala+.55)}if(i>=7){b.f=-1;b.n=0;return}const k=d/p[i];b.x=campur(L[i][0],L[i+1][0],k);b.y=campur(L[i][1],L[i+1][1],k)}})
        K.butir({n:11,r:.034,warna:'#ffe27a',pancar:'#ffc93a',terang:1.7,mula(b,i,a){b.k=-a()*3;b.z=.18;b.v=.5+.2*a();b.s=0},gerak(b,dt,t,i){const q=e[i];if(b.k<0){b.s=0;if(s>.6&&q.f<0)b.k=min(0,b.k+dt*.8);if(b.k===0)b.k=.001;return}b.k+=dt*b.v;const k=min(1,b.k);b.x=campur(q.x0-.45,q.x0,k)+.02*sin(k*40);b.y=campur(1,q.y0,k);b.s=min(1,k*6);if(k>=1){if(q.f<0)q.f=0;b.k=-.3-K.acak()*1.4}}})}},
    kota:{g:null,titik:()=>new Vector3(kx,ky+.12,kz),pin:()=>new Vector3(rumah[6].x,rumah[6].y+.16,rumah[6].z+.14),r:tegak?.58:.5,angkat:24,
      // Dua lampu sama terangnya. Lampu lama menghabiskan banyak elektron dan membuang panas.
      lensa(K){K.latar('#2a3a68','#141d3c')
        const lampu=(x,led)=>{K.pendar(x,.36,.1,.56,{warna:'#ffd68a',kuat:.95});K.rakit(r=>{
            r.pasang('mainan',tabung(.1,.1,.17,{sisi:18}),{y:.0,...K.nyala(led?'#f4f8fb':'#b9a06a',.2)}).pasang('mainan',tabung(.06,.06,.06,{sisi:14}),{y:-.05,...K.nyala('#5a6672',.1)})
            if(led){r.pasang('mainan',new SphereGeometry(.2,22,14,0,TAU,0,PI/2).scale(1,1.05,1).toNonIndexed(),{y:.28,...K.nyala('#fff3d0',1.15)}).pasang('mainan',tabung(.12,.2,.12,{sisi:22,r:0}),{y:.165,...K.nyala('#dfe6ea',.3)})}
            else r.pasang('mainan',bola(.2,{sisi:22}).translate(0,-.2,0),{y:.38,...K.nyala('#ffe6ae',1.0)}).pasang('mainan',tali([[-.05,.16,.17],[-.06,.36,.2],[-.02,.42,.22],[.02,.36,.22],[.06,.42,.2],[.05,.16,.17]],{r:.012,sisi:5,ruas:24}),K.nyala('#ff8a2a',2))},{x,z:.02})
          K.rakit(r=>r.pasang('mainan',tabung(.05,.05,.95,{sisi:12}),K.nyala('#d98a52',.2)),{x,y:-1.02,z:-.02})}
        lampu(-.42,false);lampu(.42,true)
        for(const [x,n,v] of [[-.42,26,.62],[.42,3,.62]])K.butir({n,r:.036,warna:'#8ff0ff',terang:1.4,mula(b,i,a){b.k=i/n;b.x0=x+(n>9?(i%3-1)*.05:0);b.z=.1},gerak(b,dt){b.k=(b.k+dt*v*.95)%1;b.x=b.x0;b.y=campur(-.95,-.06,b.k);b.s=min(1,b.k*8,(1-b.k)*8)}})
        K.butir({n:16,r:.034,warna:'#ff8a4a',terang:.9,mula(b,i,a){b.k=i/16;b.a=a()*TAU;b.z=.24},gerak(b,dt,t){b.k=(b.k+dt*.4)%1;const r=campur(.22,.5,b.k);b.x=-.42+r*cos(b.a)*.85+.02*sin(t*5+b.a);b.y=.38+r*sin(b.a)*.8+.12*b.k;b.s=min(1,b.k*6,(1-b.k)*3)}})
        // Batang pemakaian listrik di samping tiap kabel.
        for(const [x,t] of [[-.12,.62],[.12,.09]]){K.rakit(r=>r.pasang('mainan',kotak(.12,.68,.05,{r:.02}),{...K.nyala('#0f1730',.05)}),{x,y:-.72,z:.05});const g=K.rakit(r=>r.pasang('mainan',kotak(.08,1,.05,{r:.01}),K.nyala('#ffb03a',.8)),{x,y:-.69,z:.1});let k=0;K.tiap(dt=>{k=dekati(k,1,1.6,dt);g.scale.y=max(.01,t*k)})}}}}
}
