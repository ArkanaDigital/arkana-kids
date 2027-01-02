// Gunung Api: gunung yang seperempat depannya bisa dibuka seperti pintu geser. Gas menaikkan tekanan; kentalnya magma menentukan jenis letusannya.
import {BackSide,BufferGeometry,Color,CircleGeometry,CylinderGeometry,DoubleSide,Float32BufferAttribute,Mesh,ShaderMaterial,SphereGeometry,Vector3,mergeGeometries} from '../../petualangan/mesin/tiga.mjs'
import {TAU,batu,bola,bubut,cincin,gunung,kotak,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {derauGLSL} from '../../petualangan/mesin/lukis.mjs'
import {pegas} from '../../petualangan/mesin/gerak.mjs'
import {juring} from '../karya/alat.mjs'
import {banyak,cahaya,campur,dekati,duduk,jepit,kepulan,lunak,meja,toleh} from './alat.mjs'

const {PI,abs,atan2,cos,hypot,max,min,round,sin,sqrt}=Math,rad=PI/180
export const panggung=({tegak,rendah})=>meja('T',{titik:tegak?[[-1.26,0,1.25],[1.26,0,1.25],[-1.2,2.75,-.3],[1.2,2.75,-.3]]:[[-2.35,0,1],[2.35,0,1],[-2.1,2.5,-.5],[2.1,2.5,-.5]],angkat:tegak?17:13,pusat:[0,1.9,0]})

// Bentuk gunung, diukur dari tengahnya. a: sudut dari arah anak. s: -1 dasar kawah, 0 bibir kawah, 1 kaki gunung, 1.15 tepi tanah, lalu dinding keraknya turun.
const YT=.58,YP=1.72,R0=.18,RK=1,RB=1.14,BUKA=43*rad,HADAP=13*rad,LUBANG=.072,DK=[0,.28],RD=[.44,.205]
function luar(a,s){
  const sa=sin(a),ca=cos(a),bibir=YP+.07*(gunung(sa*2+3,1,ca*2,2)-.5)
  if(s<0)return [campur(R0,LUBANG,-s),bibir+.2*s]
  if(s>1.15){const y=YT*(2.15-s);return [RB+.035*(gunung(sa*6,y*9,ca*6,2)-.5)*min(1,(s-1.15)*12),y]}
  const k=min(1,s),d=sin(PI*k**.75),alur=abs(sin(a*6.5+k*1.7+4*gunung(sa*1.7+7,k,ca*1.7,2)))
  return [campur(R0,RK,k)+max(0,s-1)/.15*(RB-RK)+d*(.2*(gunung(sa*2.3,k*2.2,ca*2.3+4,3)-.5)-.055*(1-alur)**2),campur(bibir,YT,1-(1-k)**1.55)+.03*d*(gunung(sa*7,k*6,ca*7,2)-.5)]
}
const POS=[-1,-.6,-.15,0,...Array.from({length:21},(_,i)=>.04+i*.048),1.06,1.15,1.17,1.25,1.25,1.5,1.5,1.82,1.82,2.15]
const WARNA=[[-1,'#3a2226'],[-.1,'#5b3a38'],[0,'#8a6a60'],[.1,'#6e5552'],[.35,'#8b6d5b'],[.5,'#8a7a4e'],[.62,'#7f9a4a'],[.85,'#86b350'],[1.15,'#8dbd55']]
const dinding=['#7a5232','#d8a868','#a5806c','#7d7480']
const warnaDi=(()=>{const q=WARNA.map(([s,w])=>[s,new Color(w)]),dd=dinding.map(w=>new Color(w));return (c,s,i,g)=>{
  if(s>1.15)return c.copy(dd[i<30?0:i<32?1:i<34?2:3])
  let j=1;while(j<q.length-1&&q[j][0]<s)j++
  return c.copy(q[j-1][1]).lerp(q[j][1],jepit((s-q[j-1][0])/(q[j][0]-q[j-1][0]))).multiplyScalar(.86+.28*g)
}})()
/** Lembar dari fungsi f(i,j) -> [x,y,z]. */
function lembar(nu,nv,f,{warna,balik=false}={}){
  const p=[],c=[],t=[],ix=[],w=new Color(),g=new BufferGeometry()
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i,j);p.push(q[0],q[1],q[2]);t.push(q[3]??q[0],q[4]??q[1]);if(warna){warna(w,i,j,q);c.push(w.r,w.g,w.b)}if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;balik?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}}
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(t,2));if(warna)g.setAttribute('color',new Float32BufferAttribute(c,3))
  g.setIndex(ix);g.computeVertexNormals();return g
}
/** Kulit gunung dari sudut a0 sampai a1. lebih menebalkannya ke luar. */
const kulit=(a0,a1,n,lebih=0)=>lembar(n,POS.length-1,(i,j)=>{const a=campur(a0,a1,i/n),s=POS[j],[r,y]=luar(a,s),q=s<0?r*(1-lebih*2):r*(1+lebih)+lebih*.25;return [q*sin(a),y+(s>=0&&s<=1.15?lebih*.3:0),q*cos(a),a*.9,s*1.1]},
  {balik:true,warna(c,i,j){const a=campur(a0,a1,i/n);warnaDi(c,POS[j],j,gunung(sin(a)*6,POS[j]*6,cos(a)*6,2))}})

const baraGLSL=`uniform float uWaktu,uKental;vec3 bara(float k){k=clamp(k,0.,1.)*(1.-.22*uKental);return mix(mix(vec3(.16,.008,.004),vec3(1.55,.13,.012),smoothstep(.0,.5,k)),vec3(3.1,1.2,.2),smoothstep(.45,1.,k));}`
const sinarGLSL='uniform vec3 uMatahari;vec3 sinari(vec3 c,vec3 n){return c*(vec3(.50,.45,.58)+vec3(.16,.1,.1)*n.y+vec3(1.25,1.,.72)*max(0.,dot(n,uMatahari)));}'

export function bangun(P){
  const {D,M,tegak}=P,diam=M.diam,sempit=innerWidth<350
  duduk(P)
  const U={uWaktu:M.U.uWaktu,uMatahari:M.U.uMatahari,uKental:{value:0},uPanas:{value:0},uLevel:{value:0}}
  const simpanan=new Map(),bahan=(vertexShader,isi,u={},o={})=>{if(!Object.keys(u).length&&simpanan.has(isi))return simpanan.get(isi);const m=new ShaderMaterial({toneMapped:false,uniforms:{...U,...u},vertexShader,fragmentShader:'precision highp float;'+derauGLSL+baraGLSL+sinarGLSL+isi,...o});simpanan.set(isi,m);M.simpanBuang(()=>m.dispose());return m}
  const biasa='varying vec3 vL,vN,vP;varying vec2 vUv;void main(){vL=position;vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'
  const pasang=(g,b,induk,{urut=0}={})=>{const m=new Mesh(g,b);m.userData.tanpaPeta=true;m.renderOrder=urut;induk.add(m);return m}

  // --- Alas kayu dengan rel kuningan, lalu badan gunung tanpa seperempat depannya ---
  const ZG=-.24,YG=.1,alas=P.rakit(r=>{
    r.pasang('kayu',tabung(1.36,1.36,.1,{sisi:72,r:.03}),{warna:'#b5713c'}).pasang('kuningan',cincin(1.245,.018,{sisi:72,ruas:6}),{y:.088}).pasang('kayuGelap',tabung(1.19,1.19,.012,{sisi:56,r:0}),{y:.094,warna:'#5d3a22'})
    for(let i=0;i<12;i++)r.pasang('kuningan',bola(.022,{sisi:8,pipih:.5}),{x:1.305*sin(i*TAU/12+.26),z:1.305*cos(i*TAU/12+.26),y:.094})
  },{z:ZG})
  const G=P.rakit(()=>{},{y:YG,z:ZG,ry:HADAP}),batuan=M.bahan('batuKarang',{warna:'#ffffff',vertex:true,skala:.5,timbul:1.1,lapuk:[0,0,0,0],sisi:2})
  const badan=new Mesh(kulit(BUKA,TAU-BUKA,80),batuan);badan.castShadow=badan.receiveShadow=true;G.add(badan)
  // Pintu geser: kulit depan yang berputar di rel, dengan gagang kayu di tepinya.
  const pintu=P.rakit(r=>{
    const a=-BUKA-.02,x=q=>q*sin(a),zz=q=>q*cos(a)
    for(const y of [.09,.37])r.pasang('kuningan',tali([[x(1.15),y,zz(1.15)],[x(1.3),y,zz(1.3)]],{r:.02,sisi:8,ruas:3}))
    r.pasang('kayu',tabung(.045,.045,.4,{sisi:16,r:.02}),{x:x(1.3),y:.03,z:zz(1.3),warna:'#d98a3d'}).pasang('kuningan',bola(.04,{sisi:12}),{x:x(1.3),y:.41,z:zz(1.3)})
  },{},G)
  const kulitPintu=new Mesh(mergeGeometries([kulit(-BUKA-.03,BUKA+.03,40,.03),...[-1,1].map(k=>lembar(1,POS.length-1,(i,j)=>{const a=k*(BUKA+.03),s=POS[j],[r,y]=luar(a,s),q=s<0?r*(1-.06*i):r*(1+.03*i)+.0075*i;return [q*sin(a),y+(s>=0&&s<=1.15?.009*i:0),q*cos(a),q*.5,y*.5]},{balik:k<0,warna(c){c.set('#7a5232')}}))]),batuan)
  kulitPintu.castShadow=kulitPintu.receiveShadow=true;pintu.add(kulitPintu)

  // --- Dua muka potongan dengan lapisan lava dan abu; batu di dekat magma ikut membara ---
  const muka=bahan(`attribute float atas;varying vec3 vL,vN;varying float vA;void main(){vL=vec3(uv,0.);vA=atas;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
    uniform float uPanas;varying vec3 vL,vN;varying float vA;
    void main(){vec2 p=vL.xy;if(p.x<${LUBANG}&&p.y>.44)discard;
      float q=fb(p*.55+.13,vec2(7.),4),h=fb(p*2.1,vec2(23.),3);vec3 c;
      if(p.y>${YT}-.02+.03*(q-.5)){float d=(vA-p.y)*(.75+.5*smoothstep(.1,1.,p.x))+.05*(q-.5),s=d/.082,f=fract(s),n=mod(floor(s),4.);
        c=n<1.?vec3(.40,.25,.20):n<2.?vec3(.66,.43,.27):n<3.?vec3(.30,.20,.20):vec3(.52,.33,.25);c*=.82+.3*smoothstep(0.,.16,f)*smoothstep(1.,.8,f);if(d<.03)c=mix(vec3(.28,.4,.13),c,step(p.x,.55));}
      else{float y=p.y+.05*(q-.5)+.012*sin(p.x*7.);c=y>.5?vec3(.24,.13,.06):y>.33?vec3(.68,.40,.16):y>.17?vec3(.40,.24,.17):vec3(.22,.19,.24);
        float g=min(min(abs(y-.5),abs(y-.33)),abs(y-.17));c*=.72+.28*smoothstep(0.,.012,g);}
      c*=.72+.56*h;c=sinari(c,normalize(vN))*.95;
      float e=length((p-vec2(0.,${DK[1]}))/vec2(${RD[0]},${RD[1]}))-1.,t=p.y>.4?max(0.,p.x-${LUBANG})*9.:9.,w=.35+.65*uPanas,api=exp(-max(0.,e)*(9.-4.*uPanas))*.9+exp(-t*(1.8-.8*uPanas))*.6*(.3+.7*uPanas);
      api*=.75+.5*q;c=mix(c,bara(.25+.5*api),clamp(api*w*1.1,0.,1.)*.85)+vec3(.9,.16,.03)*api*w*.5;gl_FragColor=vec4(c,1.);}`,{},{side:DoubleSide})
  for(const k of [-1,1]){
    const a=k*BUKA,t=[[0,luar(a,-1)[1]],...POS.slice(0,27).map(s=>luar(a,s))],atas=[],g=lembar(t.length-1,10,(i,j)=>{const [r,y]=t[i],h=y*j/10;atas.push(y);return [r*sin(a),h,r*cos(a),r,h]},{balik:k<0})
    g.setAttribute('atas',new Float32BufferAttribute(atas,1));pasang(g,muka,G)
  }
  // Rongga saluran, magma di dalamnya, dan dapurnya.
  const dasarPipa=.44,puncakPipa=YP-.2
  pasang(new CylinderGeometry(LUBANG+.002,LUBANG+.002,puncakPipa-dasarPipa,24,1,true).translate(0,(puncakPipa+dasarPipa)/2,0),bahan(biasa,`uniform float uPanas,uLevel;varying vec3 vL;void main(){float d=max(0.,vL.y-uLevel);gl_FragColor=vec4(vec3(.05,.03,.035)+vec3(.95,.17,.03)*exp(-d*6.)*(.4+.6*uPanas),1.);}`,{},{side:BackSide}),G)
  const cair=(skala,tepi)=>bahan(biasa,`uniform float uPanas;varying vec3 vL,vN,vP;
    void main(){vec2 p=vec2(atan(vL.x,vL.z+.3)*${skala},vL.y*${skala});float w=uWaktu*(.02+.05*uPanas)*(1.-.45*uKental);
      float a=fb(p*.3+vec2(0.,-w),vec2(7.),3),b=fb(p*.42+vec2(a*.55,-w*1.7),vec2(9.),2);float k=.44+.3*uPanas+.9*(b-.5)+.5*(a-.5);
      float f=pow(1.-abs(dot(normalize(vN),normalize(cameraPosition-vP))),1.6);gl_FragColor=vec4(bara(k-${tepi}*f),1.);}`)
  const dapur=pasang(new SphereGeometry(1,44,24).scale(RD[0],RD[1],RD[0]).translate(0,DK[1],0),cair('1.6','.28'),G)
  const pipa=pasang(mergeGeometries([new CylinderGeometry(1,1,1,22,1,true).translate(0,-.5,0),new SphereGeometry(1,22,8,0,TAU,0,PI/2).scale(1,.03,1)]).scale(LUBANG-.004,1,LUBANG-.004),cair('1.3','.2'),G)
  const telaga=pasang(new SphereGeometry(1,24,12).scale(.13,.07,.13),cair('1.6','.15'),G)
  const sumbat=P.rakit(r=>{r.pasang('batuKarang',batu(.15,{biji:5,rincian:2,pipih:.62}),{warna:'#5a4644'});for(let i=0;i<5;i++)r.pasang('batuKarang',batu(.055,{biji:i+8,rincian:1}),{x:.12*cos(i*1.3),z:.12*sin(i*1.3),y:-.01,warna:'#6d5450'})},{y:YP-.17},G)

  // --- Aliran lava: lidah yang merayap turun, mendingin jadi batu, lalu menghijau ---
  const aliran=[],lava=(a0,{lebar=.075,panjang=1.06,biji=0,induk=G,lebih=0,laju=1}={})=>{
    const g=lembar(8,46,(i,j)=>{const u=i/4-1,v=j/46,s=.01+v*panjang,l=(lebar*(.62+.75*v)+.02*sin(v*17+biji))*(1-.0*v),a=a0+.17*sin(v*4.2+biji)*v+.05*sin(v*11+biji*2)*v,[r0]=luar(a,s),b=a+u*l/max(.2,r0),[r,y]=luar(b,s),q=r*(1+lebih)+lebih*.25+.004;return [q*sin(b),y+.006+lebih*.3,q*cos(b),u,v]},{balik:true})
    const u={uMaju:{value:0},uLama:{value:0},uDingin:{value:0},uHijau:{value:0},uBiji2:{value:biji*1.7}}
    const m=pasang(g,bahan(`varying vec2 vUv;varying vec3 vN,vP;uniform float uMaju,uLama,uKental,uWaktu,uDingin;void main(){vUv=uv;float d=max(uMaju,uLama)-uv.y,k=sqrt(clamp(d/.07,0.,1.)),h=(.022+.022*uKental+.012*smoothstep(.16,.0,d))*k*pow(max(0.,1.-uv.x*uv.x),.55)*(1.+.16*sin(uv.y*34.-uWaktu*1.1*(1.-uDingin)));vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position+normal*h,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,`
      varying vec2 vUv;varying vec3 vN,vP;uniform float uMaju,uLama,uDingin,uHijau,uBiji2;
      void main(){float g=fb(vec2(vUv.x*.22+uBiji2,vUv.y*1.1),vec2(11.),3),tepi=abs(vUv.x)+.5*(g-.5);if(tepi>.97||vUv.y>max(uMaju,uLama)-.012+.03*(g-.5))discard;
        float baru=step(vUv.y,uMaju),d=mix(1.,uDingin,baru),w=uWaktu*.05*(1.-.6*uKental)*(1.-d);
        float a=fb(vec2(vUv.x*.13+uBiji2,vUv.y*.9-w),vec2(9.),3),b=fb(vec2(vUv.x*.15+a*.35,vUv.y*1.5-w*1.5),vec2(13.),2);
        float kerak=smoothstep(.42,.6,b+.16*abs(vUv.x)+.2*vUv.y-.1+.1*uKental+d*.75),k=(.68+.6*(a-.5))*(1.-kerak)+.15*(1.-d);k*=1.-smoothstep(.55,1.,d);
        vec3 n=normalize(normalize(vN)+.9*normalize(cross(dFdx(vP),dFdy(vP)))+vec3((a-.5)*1.4,0.,(b-.5)*1.4));
        vec3 batu=mix(vec3(.075,.062,.07),vec3(.17,.14,.14),a),hijau=mix(vec3(.13,.24,.05),vec3(.30,.46,.10),b);batu=mix(batu,hijau,smoothstep(.62,.38,a+.5*(1.-uHijau)*1.3-.25*uHijau)*step(.01,uHijau));
        vec3 c=sinari(batu,n);c=mix(c,bara(k)*(1.15-.4*tepi),smoothstep(.06,.3,k));gl_FragColor=vec4(c,1.);}`,u),induk)
    m.visible=false;const x={m,u,laju,lama:0};aliran.push(x);return x
  }
  lava(-61*rad,{biji:1,lebar:.12});lava(-96*rad,{biji:4,lebar:.1,laju:.8});lava(64*rad,{biji:7,lebar:.1,laju:.7})
  lava(-24*rad,{biji:2,lebar:.11,induk:pintu,lebih:.03});lava(14*rad,{biji:5,lebar:.12,induk:pintu,lebih:.03,laju:.9})

  // --- Tumbuhan: sebagian sudah ada, sebagian tumbuh di atas batu baru ---
  const tajuk=mergeGeometries([[0,.11,0,.088],[-.05,.08,.025,.06],[.052,.085,-.01,.062]].map(([x,y,zz,r])=>new SphereGeometry(r,8,5).translate(x,y,zz))),batang=tabung(.014,.01,.09,{sisi:5,r:0}),acak=(()=>{let s=77;return()=>(s=(s*16807)%2147483647)/2147483647})()
  const kebun=(induk,a0,a1,n,lebih)=>{
    const isi=Array.from({length:n},(_,i)=>{const lama=i<n*.38,s=lama?.84+.26*acak():campur(.3,1.1,acak()),a=campur(a0,a1,(i+.2+.6*acak())*((i*7)%n)/n/max(1,i)||acak()),b=campur(a0,a1,acak()),[r,y]=luar(b,s),q=r*(1+lebih)+lebih*.25;return {x:q*sin(b),z:q*cos(b),y:y+(lama?-.005:.012),s:campur(.62,1.15,acak())*(s<.6?.62:1),ry:a*9,mulai:lama?-1:.42+.38*acak()+(s<.6?.1:0),k:lama?1:0}})
    const A=banyak(P,{n,bentuk:tajuk,bahan:'mainan',kasar:1.1,warna:['#5fa84a','#4c9447','#79bd55','#6aae4a'],induk}),B=banyak(P,{n,bentuk:batang,bahan:'mainan',warna:'#7a5233',induk})
    return {tulis(tahun,t,angin){for(const [i,b] of isi.entries()){const k=b.mulai<0?1:lunak(b.mulai,b.mulai+.2,tahun),s=b.s*k*(1+.12*sin(min(1,k)*PI)),o={x:b.x,y:b.y,z:b.z,ry:b.ry,rz:angin*.05*sin(t*1.7+b.x*3)};A.atur(i,{...o,s});B.atur(i,{...o,s})}A.tuntas();B.tuntas()}}
  }
  const kebunan=[kebun(G,BUKA+.1,TAU-BUKA-.1,34,0),kebun(pintu,-BUKA+.06,BUKA-.06,22,.03)]

  // --- Gelembung gas, semburan lava, batu terlempar, uap, abu ---
  const gas=banyak(P,{n:30,bentuk:new SphereGeometry(1,9,6),bahan:'lampu',pancar:'#ffb63d',terang:1.5,induk:G}),gasIsi=Array.from({length:30},(_,i)=>({k:acak(),a:(acak()-.5)*1.5,g:acak()}))
  const NB=96,lempar=banyak(P,{n:NB,bentuk:new SphereGeometry(1,6,5),bahan:'lampu',warna:'#ff8a3a',pancar:'#ff4a10',terang:2.1,induk:G}),bara=Array.from({length:NB},()=>({ada:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1,t:0}));let keB=0,tabungB=0
  const NK=18,kerikil=banyak(P,{n:NK,bentuk:batu(1,{biji:3,rincian:1,pipih:.9}).translate(0,-.5,0),bahan:'batuKarang',warna:['#4d4044','#6a5450','#3d3438'],bayang:true,induk:G}),batuIsi=Array.from({length:NK},()=>({ada:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1,t:0,r:0,vr:0}))
    const mulut=YG+YP-.1,ATAP=tegak?2.75:P.rendah?2.3:2.7,LEBAR=tegak?.34:.62
  const uap=kepulan(P,{n:22,warna:'#fff4ec',teduh:'#b9a3b4',alfa:.5,tumbuh:3,lahir(b,a){const t=a()*TAU;Object.assign(b,{x:.08*cos(t),z:ZG+.08*sin(t),y:mulut-.04,vy:.26+.18*a(),vx:(a()-.4)*.12,umur:2.6,besar:.07+.04*a()})},hidup(b,dt){b.vx+=.05*dt}})
  const panasAbu=new Color('#ff8a45'),dinginAbu=new Color('#a3948e')
  const abu=kepulan(P,{n:130,warna:'#a3948e',teduh:'#45373f',alfa:1,tumbuh:2.9,kusut:1.05,urut:8,lahir(b,a){const t=a()*TAU,j=.09*sqrt(a());Object.assign(b,{x:j*cos(t),z:ZG+j*sin(t),y:mulut,vy:(1.55+.6*a())*z.deru,vx:cos(t)*.16,vz:sin(t)*.14,umur:4.4+1.8*a(),besar:.15+.09*a(),a:1,f:a()*TAU})},
    hidup(b,dt){b.vy*=1-dt*(b.y>ATAP-.5?1.9:.5);if(b.y>ATAP-.7){b.vx+=cos(b.f)*dt*LEBAR;b.vz+=sin(b.f)*dt*.22}b.warna.copy(panasAbu).lerp(dinginAbu,min(1,b.t*1.7))}})
  const debu=kepulan(P,{n:70,warna:'#8f8483',teduh:'#6d6264',alfa:.8,tumbuh:1,kusut:.1,lahir(b,a){const t=a()*TAU,j=.25+1.1*sqrt(a());Object.assign(b,{x:j*cos(t),z:ZG+j*sin(t)*.9,y:2.1+.7*a(),vy:-.35-.25*a(),vx:(a()-.5)*.1,umur:3.4,besar:.012+.012*a()})}})
  const pijar=cahaya(P,[0,mulut+.12,ZG+.1],.1,{warna:'#ff7a2a',kuat:0}),pijarDapur=cahaya(P,[0,YG+DK[1],ZG+RD[0]+.05],.62,{warna:'#ff5a1a',kuat:.3})

  // --- Pengukur tekanan, bola Bumi yang terbelah, dan papan tahun ---
  const MX=tegak?-.96:-1.86,MZ=tegak?1.16:.55,ms=tegak?1:1.55
  const meter=P.rakit(r=>{
    r.pasang('kayuGelap',tabung(.17,.15,.05,{sisi:28})).pasang('kuningan',tabung(.03,.03,.14,{sisi:14}),{y:.04}).pasang('tembaga',tali([[.0,.1,-.03],[.16,.07,-.1],[.34,.06,-.16],[.5,.07,-.3]],{r:.02,sisi:8,ruas:18}))
    r.di({y:.36,rx:-.16},q=>{q.pasang('kuningan',bubut([[0,-.05],[.22,-.05],[.25,-.02],[.25,.03],[.215,.045],[.205,.02],[0,.02]],{sisi:44}).rotateX(PI/2)).pasang('mainan',tabung(.21,.21,.01,{sisi:40,r:0}).rotateX(PI/2),{z:.016,warna:'#fff6e4',bahan:{pancar:'#ffeecb',terang:.3}})
      for(const [a,d,w] of [[210,-140,'#58ab62'],[70,-60,'#f3b83a'],[10,-40,'#e2553d']])q.pasang('mainan',juring(.19,a,d,.008,.135),{z:.03,warna:w,bahan:{pancar:w,terang:.25}})
      for(let i=0;i<=8;i++){const a=(210-30*i)*rad;q.pasang('mainan',kotak(.008,.03,.006,{r:0}).translate(0,-.015,0),{x:.118*cos(a),y:.118*sin(a),z:.032,rz:a-PI/2,warna:'#33505f'})}})
  },{x:MX,z:MZ,ry:tegak?.22:.3,s:ms})
  const jarum=P.rakit(r=>r.pasang('mainan',pahat([[-.014,-.045],[.014,-.045],[.004,.165],[-.004,.165]],.012,{r:.002}),{warna:'#c23a22',bahan:{pancar:'#a02a18',terang:.3}}).pasang('kuningan',bola(.022,{sisi:12}).translate(0,-.022,0)),{y:.36,z:.046,rx:-.16},meter);jarum.rotation.order='YXZ'
  const jar=pegas(0,{kaku:11,redam:.55})
  const BX=tegak?.97:1.86,bumi=P.rakit(r=>{
    r.pasang('kayuGelap',tabung(.16,.14,.05,{sisi:28})).pasang('kuningan',tabung(.028,.02,.1,{sisi:14}),{y:.04}).pasang('kuningan',tali(Array.from({length:13},(_,i)=>{const a=(-95-i*14)*rad;return [.275*cos(a),.38+.275*sin(a),0]}),{r:.013,sisi:8,ruas:30}))
  },{x:BX,z:MZ,ry:tegak?-.42:-.35,s:ms})
  const bola3=buatBumi(M,.24,bahan,biasa);bola3.position.y=.38;bola3.rotation.set(.12,0,.12);bumi.add(bola3)
  const papan=P.rakit(r=>r.pasang('kayu',kotak(.66,.17,.05,{r:.03,ruas:2}),{warna:'#d9a566'}).pasang('mainan',kotak(.58,.115,.012,{r:.02}),{y:.027,z:.026,warna:'#fff6e4',bahan:{pancar:'#ffeecb',terang:.25}}),tegak?{z:1.19,rx:-.3}:{x:1.0,z:1.02,rx:-.25,ry:.2,s:1.15}),tulisTahun=P.tulis('0 tahun',[0,.085,.036],{induk:papan,tinggi:.1,warna:'#12344a'})

  // --- Keadaan ---
  const z={tekan:0,tahan:false,kental:false,waktu:false,tahun:0,lava:0,lavaTuju:0,dingin:0,letus:null,deru:1,buka:1,bukaTuju:1,abu:0,getar:0,pernah:{encer:0,kental:0}}
  const letuskan=()=>{
    z.letus={jenis:z.kental?'kental':'encer',t:0,sisa:0};z.deru=1
    for(const x of aliran)x.lama=max(x.lama,x.u.uMaju.value)
    z.lava=0;z.lavaTuju=z.kental?.46:1;z.dingin=0
    if(z.tahun>0){const a=z.tahun;M.gerak.dari(1.1,k=>{z.tahun=a*(1-k)},{atas:papan})}
    P.main('letusan',{kuat:z.kental?.9:.55,laju:z.kental?.85:1.15});M.kam.hentak(z.kental?.05:.022);toleh(P,new Vector3(0,2.2,0))
    if(z.kental){abu.letus(26);for(const b of batuIsi)lontar(b)}
  }
  function lontar(b){const a=acak()*TAU,v=.5+.75*acak();Object.assign(b,{ada:true,x:.05*cos(a),z:.05*sin(a),y:YP,vx:v*cos(a),vz:v*sin(a)*.8,vy:2.1+1.5*acak(),s:.028+.03*acak(),t:0,r:acak()*6,vr:(acak()-.5)*16})}
  const tanah=(x,zz)=>{const r=hypot(x,zz),a=abs(atan2(x,zz));if(r>RB)return r>1.33?-YG:0;if(a<BUKA&&z.buka>.5)return r<RD[0]?DK[1]:0;const k=jepit((r-R0)/(RK-R0));return YT+(YP-YT)*(1-k)**1.55}
  // Meja, tokoh, dan isi percobaan tidak perlu digambar lagi di pantulan laut.
  const tanpaPantul=g=>g.traverse(x=>{if(x.isMesh)x.layers.set(1)})
  tanpaPantul(D.isi);for(const x of M.adegan.children)if(x.name.startsWith('meja')||x.name==='kila'||x.name==='tera')tanpaPantul(x)
  const belah=ya=>{z.bukaTuju=ya?1:0;P.main('gerus',{kuat:.4})}
  let dari=0
  P.seret(pintu,{bidang:'layar',mulai(){dari=z.buka;z.pegang=true;P.main('gerus',{kuat:.35})},gerak(p){z.buka=z.bukaTuju=jepit(dari+p.x/1.75)},lepas(){z.pegang=false;pintu.position.set(0,0,0);z.bukaTuju=z.buka>(dari>.5?.72:.28)?1:0;if(!sempit)P.atur('belah',{nilai:!!z.bukaTuju});P.main('taruh',{kuat:.35})}})

  return {
    bunyi:['letusan','didih','desis','gerus','daun','krak'],
    kendali:[
      {kode:'magma',jenis:'tahan',nama:'Magma',ikon:'gunung',warna:'#e2553d',ubah(ya){z.tahan=ya;if(ya&&z.letus)z.letus.sisa=min(5,z.letus.sisa+.6)}},
      {kode:'kental',jenis:'sakelar',nama:'Kental',ikon:'encer',warna:'#a8442c',ubah(ya){z.kental=ya;if(ya&&z.letus?.jenis==='encer')z.letus.sisa=-9}},
      // Di layar yang sangat sempit cukup digeser dengan tangan.
      ...sempit?[]:[{kode:'belah',jenis:'sakelar',nama:'Belah',ikon:'putar',nilai:true,warna:'#3f8b93',ubah:belah}],
      {kode:'waktu',jenis:'tahan',nama:'Waktu',ikon:'waktu',warna:'#58ab62',ubah(ya){z.waktu=ya}}],
    benda:{
      dapur:{g:dapur,titik:()=>new Vector3(0,YG+DK[1]+.13,ZG+.3),pin:()=>new Vector3(tegak?-.2:-.24,YG+DK[1]-.06,ZG+RD[0]),r:.43,angkat:9,jika:()=>z.buka>.6,
        // Makin naik, tekanannya berkurang; gas yang larut berkumpul dan gelembungnya membesar.
        lensa(K){magmaLensa(K,bahan,U)
          K.butir({n:60,r:.022,warna:'#ffd98a',terang:1.1,mula(b,i,a){b.x0=(a()-.5)*1.8;b.y=-1+a()*1.5;b.z=.05;b.f=a()*9;b.v=.1+.08*a()},gerak(b,dt,t){b.y+=b.v*dt;b.x=b.x0+.03*sin(t*2+b.f);b.s=lunak(.5,-.2,b.y);if(b.y>.5)b.y=-1}})
          K.butir({n:17,r:.2,sisi:18,warna:'#ffc46a',pancar:'#ff9a3a',terang:.7,bahan:'mainan',mula(b,i,a){b.x0=((i*.618)%1-.5)*1.7;b.y=-1.1+2.2*i/17;b.z=.12+.1*a();b.f=a()*9;b.v=.2+.08*a()},gerak(b,dt,t){b.y+=b.v*dt*(.6+.9*jepit((b.y+1)/2));if(b.y>1.15)b.y=-1.1;const k=jepit((b.y+1)/2);b.s=.12+.95*k*k;b.x=b.x0+.05*sin(t*1.5+b.f)}})}},
      pipa:{g:pipa,titik:()=>new Vector3(0,YG+.98,ZG+.1),pin:()=>new Vector3(.24,YG+1.0,ZG+.12),r:.5,angkat:8,jika:()=>z.buka>.6,
        // Butir magma lebih renggang daripada batu di kiri dan kanannya, jadi ia terdesak naik.
        lensa(K){K.latar('#7a5a50','#4a2f2e')
          const S=.17;for(const k of [-1,1])K.butir({n:60,r:.088,warna:'#8d7f86',terang:.16,sisi:10,mula(b,i,a){b.x0=k*(.37+(i%5)*S*.98+((i/5|0)&1)*.07);b.y0=-.95+(i/5|0)*S*1.08;b.warna=['#8d7f86','#a08f8c','#776b78'][i%3];b.f=a()*9},gerak(b,dt,t){b.x=b.x0+.005*sin(t*9+b.f);b.y=b.y0+.005*cos(t*8+b.f)}})
          K.butir({n:30,r:.088,warna:'#ff7a2a',pancar:'#ff5a14',terang:1.1,sisi:12,mula(b,i,a){b.x0=(a()-.5)*.56;b.y=-1.1+2.2*i/30;b.z=.02+.1*a();b.f=a()*9;b.v=.2+.1*a()},gerak(b,dt,t){b.y+=b.v*dt;if(b.y>1.1)b.y=-1.1;b.x=b.x0*(1-.1*sin(b.y*3))+.045*sin(t*1.9+b.f)}})
          for(const y of [-.62,0,.62])K.pendar(0,y,.05,.5,{warna:'#ff6a22',kuat:.35})
          const p=K.rakit(r=>r.pasang('mainan',pahat([[-.05,-.28],[.05,-.28],[.05,.06],[.14,.06],[0,.26],[-.14,.06],[-.05,.06]],.05,{r:.012}),{warna:'#fff6e4',bahan:{pancar:'#fff1c4',terang:.55}}),{z:.34});K.tiap((dt,t)=>{p.position.y=-.1+.2*((t*.45)%1);p.scale.setScalar(.75+.25*sin(((t*.45)%1)*PI))})}},
      kawah:{titik:()=>new Vector3(0,YG+YP,ZG),pin:()=>new Vector3(tegak?-.24:-.3,YG+YP+.02,ZG+.1),r:.42,angkat:24,
        // Pena mencatat getaran gunung saat ini, dan penghitung gas menyala bila gasnya banyak.
        lensa(K){K.latar('#eef7f2','#a9cfc4')
          K.rakit(r=>{r.pasang('mainan',kotak(1.66,.86,.05,{r:.03}),{y:-.14,z:-.08,warna:'#fffaf0',bahan:{pancar:'#fff6e0',terang:.35}});for(let i=0;i<9;i++)r.pasang('mainan',kotak(.008,.84,.01,{r:0}),{x:-.72+i*.18,y:-.13,z:-.05,warna:'#bcd8cf'});for(let i=0;i<5;i++)r.pasang('mainan',kotak(1.62,.008,.01,{r:0}),{y:-.02+i*.15,z:-.05,warna:'#bcd8cf'})
            for(const s of [-1,1])r.pasang('kuningan',tabung(.055,.055,.98,{sisi:14}),{x:s*.84,y:-.2})})
          const N=110,jejak=new Float32Array(N),garis=lembar(N-1,1,(i,j)=>[.62-i*1.34/(N-1),.28+j*.01,.0]),posisi=garis.attributes.position;let geser=0,jam=0
          const g0=new Mesh(garis,bahan(kacaV,'void main(){gl_FragColor=vec4(.75,.06,.04,1.);}',{},{side:DoubleSide}));g0.frustumCulled=false;g0.userData.tanpaPeta=true;K.wadah.add(g0)
          const pena=K.rakit(r=>r.pasang('besi',kotak(.5,.03,.03,{r:.01}).translate(.25,0,0),{warna:'#33505f'}).pasang('mainan',bola(.045,{sisi:12}),{y:-.03,warna:'#e2453a'}),{x:.62,z:.08})
          K.tiap(dt=>{geser+=dt*60;const g=.012+.24*max(z.getar,z.tekan*z.tekan*.8);while(geser>=1){geser--;jam+=1/60;for(let i=N-1;i>0;i--)jejak[i]=jejak[i-1];jejak[0]=g*sin(jam*26)*(.55+.45*sin(jam*7.3))*(.7+.3*sin(jam*3.1+1))}
            for(let i=0;i<N;i++){const m=abs(jejak[i]-jejak[max(0,i-1)])*.5+.011;posisi.setY(i,.28+jejak[i]-m);posisi.setY(i+N,.28+jejak[i]+m)}posisi.needsUpdate=true;pena.position.y=.28+jejak[0];pena.rotation.z=-jejak[0]*.6})
          K.rakit(r=>r.pasang('mainan',kotak(.52,.3,.1,{r:.05,ruas:2}),{y:-.72,z:.02,warna:'#3f8b93'}))
          const lampu=[0,1,2].map(i=>K.pendar(-.15+i*.15,-.57,.12,.1,{warna:['#8fe08a','#ffd24a','#ff6a3c'][i],kuat:0}))
          K.butir({n:20,r:.035,warna:'#ffb63d',terang:.6,mula(b,i,a){b.x=(a()-.5)*1.5;b.y=-.95+a()*.5;b.f=a()*9;b.z=.1},gerak(b,dt,t,i){b.y+=dt*.12;b.x+=.1*sin(t+b.f)*dt;if(b.y>-.35)b.y=-.98;b.s=i/20<.25+.75*z.tekan?1:0}})
          K.tiap(()=>lampu.forEach((l,i)=>{l.material.uniforms.uKuat.value=z.tekan+.34>i*.34+.3?1.3:.15}))}},
      lava:{g:aliran.map(x=>x.m),titik:()=>{const a=-63*rad,[r,y]=luar(a,.42);return G.localToWorld(new Vector3(r*sin(a),y,r*cos(a)))},pin:()=>{const a=-66*rad,[r,y]=luar(a,.3);return G.localToWorld(new Vector3(r*sin(a),y,r*cos(a)))},r:.36,putar:-18,angkat:16,jika:()=>z.lava>.16,lihat(){if(z.lava<.2)z.lavaTuju=max(z.lavaTuju,.55)},
        // Lava cair yang bergelembung, lalu mendingin: gelembungnya terjebak menjadi lubang.
        lensa(K){batuLensa(K,bahan,U)}},
      abu:{titik:()=>new Vector3(0,YG+YP+.55,ZG),pin:()=>new Vector3(tegak?.3:.34,YG+YP+.5,ZG),r:.6,angkat:10,jika:()=>z.abu>.15,lihat(){if(z.abu<.3){z.deru=.8;abu.letus(16)}},
        // Serpihan tajam berhenti di kain masker; yang menembus hanya udara.
        lensa(K){K.latar('#e9e2dc','#a79a98')
          const g=batu(.1,{biji:9,rincian:0,pipih:.5,kasar:.2}).translate(0,-.03,0)
          K.butir({n:26,bentuk:g,r:.1,warna:'#57505a',terang:.12,mula(b,i,a){b.warna=['#57505a','#7a6f74','#3f3a44','#8d8a96'][i%4];b.x=-1+a()*1.05;b.y=(a()-.5)*1.7;b.z=.34+.1*a();b.v=.16+.16*a();b.f=a()*9;b.w=(a()-.5)*3;b.henti=0;b.s0=.55+.75*a()},gerak(b,dt,t){
            const batas=.08-.09*b.s0;if(b.x<batas){b.x+=b.v*dt;b.y+=.06*sin(t*1.3+b.f)*dt;b.rx+=b.w*dt;b.rz+=b.w*.7*dt;b.s=b.s0}else{b.henti+=dt;if(b.henti>2.5)b.s=max(0,b.s-dt*.9);if(b.s<=.01){b.x=-1.05;b.henti=0;b.y=(K.acak()-.5)*1.7;b.s=b.s0}}}})
          const kain=(u,y,d=0)=>[.14+.36*u,y+.012*sin(u*40),.42-.7*u+d]
          K.rakit(r=>{for(let i=0;i<9;i++)r.pasang('kain',tali(Array.from({length:19},(_,j)=>kain(i/8,-1+j*.111,.03*((i+j)%2?1:-1))),{r:.026,sisi:6,ruas:36}),{warna:'#e8f6fd',bahan:{pancar:'#bfe0f0',terang:.35}})
            for(let j=0;j<18;j++)r.pasang('kain',tali([0,.25,.5,.75,1].map(u=>kain(u,-.945+j*.111)),{r:.024,sisi:6,ruas:8}),{warna:'#9fcfe6',bahan:{pancar:'#8fc4dc',terang:.35}})})
          K.butir({n:26,r:.032,warna:'#3fa9dc',terang:.5,mula(b,i,a){b.x=-1+2*a();b.y=(a()-.5)*1.7;b.z=.1+.1*a();b.v=.22+.12*a();b.f=a()*9},gerak(b,dt,t){b.x+=b.v*dt;b.y+=.12*sin(t*2+b.f)*dt;if(b.x>1)b.x=-1}})}},
      lapisan:{g:bumi,titik:()=>new Vector3(BX,.36*ms,MZ),pin:()=>new Vector3(BX+.16*ms,.13*ms,MZ+.2),r:.33*ms,angkat:10,
        // Belahan Bumi: kerak tipis, mantel yang berputar pelan, inti luar cair, inti dalam padat.
        lensa(K){K.latar('#2c4a86','#0e1c44');const b=buatBumi(M,.86,bahan,biasa,48);b.traverse(x=>{if(x.isMesh){x.frustumCulled=false;x.userData.tanpaPeta=true}});K.wadah.add(b);b.rotation.set(.3,-.5,.05);K.tiap((dt,t)=>{b.rotation.y=-.5+.16*sin(t*.5)})
          K.butir({n:30,r:.022,warna:'#ffffff',terang:1,mula(b,i,a){const t=a()*TAU,r=.9+.1*a();b.x=r*cos(t);b.y=r*sin(t);b.z=-.3;b.s=.4+.6*a()}})}}},
    misi:[
      {cek:()=>z.pernah.encer>2.6||z.pernah.kental>2.6,siap(){z.pernah.encer=z.pernah.kental=0},langkah:()=>z.letus?null:{tahan:'magma',lama:1400},titik:[0,2.1,ZG]},
      {cek:()=>z.pernah.kental>3.2,siap(){z.pernah.kental=0;if(z.letus?.jenis==='kental')z.letus.sisa=-9},langkah:()=>!z.kental?{sakelar:'kental'}:z.letus?null:{tahan:'magma',lama:1400},titik:[0,2.1,ZG]},
      {cek:()=>z.tahun>=.999,siap(){z.lavaTuju=max(z.lavaTuju,.75);if(z.tahun>.3)z.tahun=0},langkah:()=>z.letus||z.lava<.5?null:{tahan:'waktu',lama:1400},titik:[0,1.3,ZG+.6]}],
    bebas(){if(z.letus)return;z.tekan=min(z.tekan,.4)},
    tiap(dt,t){
      const L=z.letus
      // Tekanan: naik selagi ditahan, turun selama letusan.
      if(L){
        L.t+=dt;z.pernah[L.jenis]+=dt
        if(z.tahan)L.sisa=min(3,L.sisa+dt*1.5)
        if(L.sisa>0&&L.t>1)L.sisa-=dt;else z.tekan-=dt/(L.jenis==='kental'?5.2:7)*(L.sisa<-5?3:1)
        if(z.tekan<=0){z.tekan=0;z.letus=null}
      }else if(z.tahan){z.tekan+=dt/(z.kental?5.6:4.6);if(z.tekan>=1){z.tekan=1;letuskan()}}
      else z.tekan=max(0,z.tekan-dt*.012)
      const kuat=L?min(1,L.t*3)*min(1,z.tekan*2.4):0,encer=L?.jenis==='encer'?kuat:0,ledak=L?.jenis==='kental'?kuat:0
      z.getar=dekati(z.getar,L?(ledak?1:.45)*kuat:z.tahan?z.tekan*z.tekan*(z.kental?.9:.6):0,8,dt)
      U.uKental.value=dekati(U.uKental.value,z.kental?1:0,3,dt);U.uPanas.value=dekati(U.uPanas.value,max(z.tekan,kuat),4,dt)
      const g=diam?0:z.getar*.011;G.position.set(g*sin(t*47),YG+g*.5*abs(sin(t*53)),ZG+g*.6*sin(t*41+1))
      // Pintu geser.
      if(!z.pegang)z.buka=dekati(z.buka,z.bukaTuju,5,dt)
      pintu.rotation.y=z.buka*(2*BUKA+.12)
      // Magma naik di saluran.
      const level=campur(.5,puncakPipa+.02,L?1:z.tekan**.8);U.uLevel.value=level;pipa.position.y=level;pipa.scale.y=max(.01,level-dasarPipa+.02)
      const isiKawah=L?kuat:lunak(.9,1,z.tekan);telaga.visible=isiKawah>.02;telaga.position.y=campur(puncakPipa-.05,YP-.1,isiKawah)+.008*sin(t*9);telaga.scale.setScalar(.5+.5*isiKawah)
      const tutup=max(U.uKental.value*(L?0:1),0);sumbat.visible=tutup>.02&&!L;sumbat.scale.setScalar(max(.01,tutup*(.75+.4*z.tekan)));sumbat.position.y=YP-.17+.05*z.tekan+z.getar*.01*sin(t*60)
      // Gelembung gas: kecil di dapur, membesar ketika naik di saluran.
      const deras=.12+.88*max(z.tekan,kuat)
      for(const [i,b] of gasIsi.entries()){
        b.k+=dt*(.1+.34*max(z.tekan,kuat))*(z.kental?.6:1)*(.7+.6*b.g);if(b.k>=1)b.k=0
        const k=b.k,ya=b.g<deras?1:0
        if(k<.5){const q=k*2,ps=campur(-.7,1.25,q),a=b.a*(1-q*q*.8),c=cos(ps);gas.atur(i,{x:RD[0]*c*sin(a),y:DK[1]+RD[1]*sin(ps),z:RD[0]*c*cos(a),s:ya*(.006+.012*q)*min(1,k*12)})}
        else{const q=(k-.5)*2,y=campur(.46,level,q);gas.atur(i,{x:b.a*.045,y,z:LUBANG*.93,s:ya*(.013+.016*q)*min(1,(1-q)*8)})}
      }
      gas.tuntas()
      // Semburan lava encer.
      tabungB+=dt*(encer*42+ledak*14);while(tabungB>1){tabungB--;const b=bara[keB++%NB],a=acak()*TAU,v=(.1+.42*acak())*(ledak?1.5:1);Object.assign(b,{ada:true,x:.05*cos(a),z:.05*sin(a),y:YP-.06,vx:v*cos(a),vz:v*sin(a),vy:(1.75+.85*acak())*(.45+.55*kuat),s:.011+.014*acak()**2,t:0})}
      for(const [i,b] of bara.entries()){
        if(b.ada){b.t+=dt;b.vy-=3.1*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.vy<0&&b.y<tanah(b.x,b.z)+.01){b.vx*=.2;b.vz*=.2;b.vy=0;b.s-=dt*.06;if(b.s<=.002)b.ada=false}if(b.t>4)b.ada=false}
        const u=min(1,b.t*9);lempar.atur(i,b.ada?{x:b.x,y:b.y,z:b.z,rz:-atan2(b.vx,abs(b.vy)+.2)*(b.vy<0?-1:1),sx:b.s*u,sz:b.s*u,sy:b.s*u*(1+min(2.4,hypot(b.vx,b.vy)*1.1))}:{s:0})
      }
      lempar.tuntas()
      for(const [i,b] of batuIsi.entries()){
        if(b.ada){b.t+=dt;b.vy-=3.1*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=b.vr*dt;const y=tanah(b.x,b.z)+b.s*.3;if(b.y<y&&b.vy<0){b.y=y;b.vy*=-.32;const q=hypot(b.x,b.z)||1;b.vx=b.vx*.62+b.x/q*.14;b.vz=b.vz*.62+b.z/q*.14;b.vr*=.5}if(b.t>7)b.ada=false}
        kerikil.atur(i,b.ada?{x:b.x,y:b.y,z:b.z,rx:b.r,rz:b.r*.7,s:b.s*min(1,b.t*9)*lunak(7,5.6,b.t)}:{s:0})
      }
      kerikil.tuntas()
      // Asap dan abu.
      uap.deras(L?0:1.6+5*z.tekan+(z.waktu&&z.tahun<.35&&z.lava>.1?5:0))
      const lihatAbu=P.fokus==='abu'&&!L
      if(ledak)z.deru=.55+.45*kuat;abu.deras(ledak*23+encer*2.2+(lihatAbu?5:0));debu.deras(z.abu>.25?16*z.abu:0)
      z.abu=dekati(z.abu,ledak>0||lihatAbu?1:0,ledak?1.6:.28,dt)
      pijar.atur({kuat:.16*z.tekan*(L?0:1)+kuat*(.62+.08*sin(t*13)),r:.3+.34*kuat});pijarDapur.atur({kuat:z.buka*(.1+.22*U.uPanas.value)})
      // Lava merayap, lalu waktu mendinginkannya.
      if(L&&L.t<.3)z.lava=0
      if(z.lava<z.lavaTuju)z.lava=min(z.lavaTuju,z.lava+dt*(L?.jenis==='kental'||z.kental?.085:.2))
      if(z.waktu&&!L){const a=z.tahun;z.tahun=min(1,z.tahun+dt/5.2);if(a<.5&&z.tahun>=.5)P.main('daun',{kuat:.45});if(a<.999&&z.tahun>=.999)P.percik(new Vector3(0,1.2,ZG+.9),{jumlah:10,sebar:1.6,naik:1.2,warna:['#8fd06a','#ffe08a']})}
      z.dingin=max(lunak(0,.32,z.tahun),L?0:min(.3,z.dingin+dt*.012))
      for(const x of aliran){const u=x.u,maju=z.lava*(.55+.45*x.laju);u.uMaju.value=maju;u.uLama.value=max(0,x.lama);u.uDingin.value=z.dingin;u.uHijau.value=lunak(.4,.85,z.tahun);x.m.visible=max(maju,x.lama)>.02}
      for(const k of kebunan)k.tulis(z.tahun,t,diam?0:1+2*z.getar)
      tulisTahun.ganti(round(z.tahun*10)*10+' tahun')
      // Jarum melompat sedikit melewati tekanannya.
      jar.tuju=z.tekan;jarum.rotation.z=(120-240*jepit(jar.maju(dt)+(diam?0:z.getar*.016*sin(t*38)),-.03,1.04))*rad
      P.dengung('didih',z.tahan&&!L||encer>.1,{kuat:.34,laju:.7});P.dengung('desis',ledak>.1,{kuat:.35,laju:.6})
      if(L&&(t%3)<dt)toleh(P,new Vector3(0,2.1,0))
    }}
}

/** Bola Bumi yang seperempatnya dibuka. Dipakai kecil di meja dan besar di kaca. */
function buatBumi(M,R,bahan,biasa,sisi=36){
  const g=new Mesh(new SphereGeometry(R*.2,sisi/1.5|0,sisi/3|0),bahan(biasa,'varying vec3 vN,vP;void main(){float f=max(0.,dot(normalize(vN),normalize(cameraPosition-vP)));gl_FragColor=vec4(mix(vec3(1.3,.78,.3),vec3(1.9,1.55,.95),f*f),1.);}'))
  const u={uR:{value:R}}
  const muka=new Mesh(new SphereGeometry(R,sisi,sisi/2|0,0,TAU*.75).rotateY(PI*.75),bahan(biasa,`uniform float uR;varying vec3 vL,vN;void main(){vec3 d=vL/uR;vec2 q=vec2(atan(d.z,d.x)*.9,d.y*1.4);float h=fb(q*.28+.37,vec2(8.),4),h2=fb(q*.8,vec2(16.),3),a=fb(q*.5+.6+uWaktu*.004,vec2(8.),4);
    vec3 c=mix(vec3(.03,.2,.46),vec3(.06,.38,.62),smoothstep(.3,.5,h));c=mix(c,mix(vec3(.16,.36,.1),vec3(.5,.42,.2),h2),smoothstep(.52,.545,h));c=mix(c,vec3(.95),smoothstep(.84,.9,abs(d.y)+.1*(h2-.5)));c=mix(c,vec3(1.),smoothstep(.56,.7,a)*.75);gl_FragColor=vec4(sinari(c,normalize(vN))*1.05,1.);}`,u))
  g.add(muka)
  // Dua muka potongan setengah lingkaran. Mantel bergerak sangat pelan, inti luar mengalir.
  const irisan=bahan(biasa,`uniform float uR;varying vec2 vUv;varying vec3 vL;void main(){vec2 p=vUv/uR;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;
    float q=fb(vec2(a*.35,r*.7)+uWaktu*vec2(.004,.0),vec2(9.),4),l=fb(vec2(a*.5-uWaktu*.03,r*1.4+uWaktu*.012),vec2(11.),4);vec3 c;
    if(r>.955)c=mix(vec3(.30,.19,.11),vec3(.5,.34,.2),q);else if(r>.55){c=mix(vec3(.62,.13,.04),vec3(1.05,.34,.07),smoothstep(.3,.7,q)+.5*(.75-r));}
    else c=mix(vec3(1.25,.45,.05),vec3(2.1,1.15,.22),smoothstep(.32,.68,l));
    float g=min(abs(r-.955)/.012,abs(r-.55)/.012);c*=.55+.45*smoothstep(0.,1.,g);gl_FragColor=vec4(c,1.);}`,u,{side:DoubleSide})
  for(const s of [-1,1]){const m=new Mesh(new CircleGeometry(R,sisi,-PI/2,PI),irisan),p=m.geometry.attributes.position,uv=m.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),p.getY(i));m.rotation.y=s*PI/4-PI/2;g.add(m)}
  g.traverse(x=>{x.userData.tanpaPeta=true})
  return g
}
const kacaV='varying vec2 vQ;void main(){vQ=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const bidangKaca=(K,m,z=-.2)=>{const b=new Mesh(new CircleGeometry(1.02,48),m);b.position.z=z;b.renderOrder=1;b.frustumCulled=false;b.userData.tanpaPeta=true;K.wadah.add(b);return b}
const magmaLensa=(K,bahan)=>{K.latar('#a8300e','#4a0d06');bidangKaca(K,bahan(kacaV,`varying vec2 vQ;void main(){float r=length(vQ);if(r>1.)discard;float a=fb(vQ*.22+vec2(0.,-uWaktu*.012),vec2(7.),4),b=fb(vQ*.5+a*.5-vec2(0.,uWaktu*.02),vec2(11.),4);
  gl_FragColor=vec4(bara(.2+.75*(b-.2)-.18*vQ.y)*(1.-.45*smoothstep(.7,1.,r)),1.);}`))}
/** Satu daur sembilan detik: cair, mendingin, lalu batu berlubang. */
const batuLensa=(K,bahan)=>{
  K.latar('#5b3a34','#2b1a1c');const u={uD:{value:0},uG:{value:0}};let jam=0
  bidangKaca(K,bahan(kacaV,`varying vec2 vQ;uniform float uD,uG;
    void main(){float r=length(vQ);if(r>1.)discard;float n=fb(vQ*.45+uG*.02,vec2(9.),4),m=fb(vQ*1.6,vec2(31.),3),lb=0.,ld=9.;
      for(int l=0;l<2;l++){float s=l==0?3.1:6.3;vec2 q=vQ*s+float(l)*7.3-vec2(0.,uG*(l==0?.55:.8)),i=floor(q);
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 c=i+vec2(x,y),o=h2(c)*.5+.25;float j=(.16+.24*h1(c+3.1))*step(.28,h1(c+9.));vec2 d=q-c-o;d.y*=.86;float e=(length(d)-j)/s;ld=min(ld,e);}}
      float lubang=smoothstep(.006,-.004,ld),bibir=smoothstep(.028,.0,abs(ld));
      float k=.35+.75*(n-.3)-uD*1.25;vec3 batu=mix(vec3(.12,.1,.115),vec3(.27,.23,.235),.5*n+.6*m)*(.8+.35*vQ.y);
      vec3 cair=bara(k+.25),c=mix(cair,batu,smoothstep(.35,.95,uD+.35*(n-.5)));
      c=mix(c,mix(bara(.95)*.8,vec3(.03,.024,.03),smoothstep(.25,.8,uD)),lubang);c+=bibir*mix(vec3(.8,.35,.06),vec3(.13,.11,.11),uD)*(.5+.5*vQ.y);
      gl_FragColor=vec4(c*(1.-.4*smoothstep(.75,1.,r)),1.);}`,u))
  K.tiap(dt=>{jam=(jam+dt)%9.5;const d=jam<8.7?lunak(2,5.4,jam):lunak(9.5,8.7,jam);u.uD.value=d;u.uG.value+=dt*.5*(1-lunak(.15,.75,d))})
}
