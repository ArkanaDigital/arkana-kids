// Benda 3D untuk game Tauhid, Ibadah, dan kisah para nabi serta sahabat. Hanya benda mati, bangunan dan tumbuhan. Robot mainan hanya untuk Ibadah.
// Tiap model(T,varian) boleh memasang T.atur(k) untuk tahapnya dari 0 ke 1, dan T.slot untuk tempat benda yang ditaruh di atasnya.
import {PlaneGeometry,Vector3} from '../petualangan/mesin/tiga.mjs'
import {TAU,bola,bubut,batu,bintang,cincin,helai,kotak,lembut,lengkungProfil,pahat,papan,tabung,tali} from '../petualangan/mesin/bentuk.mjs'
import {lentera} from '../petualangan/mesin/perabot.mjs'
import {buatMainan,bunyiMainan,punyaModel,rakitMainan} from '../bonus/mainan.mjs'
import {buatRobot,lengkap,putarBahu,putarPaha} from './robot.mjs'

const {PI,sin,cos,abs,min,max,sqrt,atan2,hypot}=Math
const pulang=k=>sin(PI*k),jepit=k=>min(1,max(0,k)),kecil=k=>max(.001,k)
const tanah='#d8a877',tanahTua='#b98455',jerami='#e4c98f',putih='#fbf4e6',warnaRobot=['#3f83cf','#e2553d','#58ab62','#8d66cf','#ef8b3b']

/** Pohon kurma: batang bersisik, pelepah melengkung, tandan buah. */
export function palem(r,{s=1,biji=1,buah=true,...letak}={}){
  r.di({...letak,s},r=>{
    const b=.16*sin(biji*2.1),n=9,ti=i=>[b*(i/n)**2,i*.2,0]
    for(let i=0;i<n;i++){const [x,y]=ti(i);r.pasang('kayuTua',bubut([[.085-.003*i,0],[.115-.004*i,.17],[.09-.003*i,.21],[0,.21]],{sisi:10}),{x,y,ry:i*.7,warna:i%2?'#9a7449':'#86623b'})}
    const [px,py]=ti(n)
    for(let j=0;j<2;j++)for(let i=0;i<(j?6:9);i++){
      const a=TAU*(i+j*.5)/(j?6:9)+biji,p=j?.72:1,t=j?.34:.14,titik=[],pinggir=[]
      for(let k=0;k<=7;k++){const f=k/7;titik.push([p*f*.95,t*sin(f*PI*.72)-f*f*(j?.18:.42)])}
      for(const [x,y] of titik)pinggir.push([x,y+.012]);for(const [x,y] of titik.toReversed())pinggir.push([x,y-.012])
      const w=['#4f8a3c','#5d9b45','#6aa94f'][(i+j)%3]
      r.di({x:px,y:py-.02,ry:a},r=>{
        r.pasang('kayuMuda',pahat(pinggir,.03,{r:.004}),{warna:'#a9b45f'})
        for(let k=1;k<7;k++)for(const z of [-1,1]){const [x,y]=titik[k],l=.24*(1-.55*(k/7));r.pasang('daun',pahat([[0,-.028],[l,0],[0,.028]],.008,{r:0,rebah:true}),{x,y:y-.01,ry:-z*1.02,rx:z*.12,rz:-.22,warna:w})}
      })
    }
    if(buah)for(const a of [.6,2.8,4.9])for(let i=0;i<7;i++)r.pasang('mainan',bola(.03,{sisi:7}),{x:px+.13*cos(a)+.03*cos(i*2.4),z:.13*sin(a)+.03*sin(i*2.4),y:py-.1-i*.024,warna:i%2?'#a85424':'#c8742d'})
  })
}
/** Rumah tanah liat beratap pelepah, seperti rumah di Madinah dahulu. */
export function rumahTanah(r,{s=1,l=1.05,t=.78,d=.86,warna=tanah,tangga=false,nyala=false,...letak}={}){
  r.di({...letak,s},r=>{
    r.pasang('pasir',pahat([[-l/2,0],[l/2,0],[l/2-.05,t],[-l/2+.05,t]],d,{r:.05,ruas:3}),{warna})
    for(const z of [-1,1])r.pasang('pasir',kotak(l-.08,.09,.09,{r:.035}),{y:t-.02,z:z*(d/2-.07),warna:'#e3b88a'})
    for(const x of [-1,1])r.pasang('pasir',kotak(.09,.09,d-.08,{r:.035}),{x:x*(l/2-.09),y:t-.02,warna:'#e3b88a'})
    for(let i=0;i<5;i++)r.pasang('kayuTua',tabung(.026,.026,d+.2,{sisi:7}).rotateX(PI/2),{x:-l*.38+i*l*.19,y:t-.13,z:-(d+.2)/2})
    for(let i=0;i<7;i++)r.pasang('daun',kotak(l/7.6,.025,d-.16,{r:.008}),{x:-l*.41+i*l*.137,y:t+.0,ry:.04*(i%2?1:-1),warna:i%2?'#a98f52':'#bba363'})
    r.pasang('polos',kotak(.27,.5,.04,{r:.02}),{x:-.16,z:d/2-.005,warna:'#4a3120'}).pasang('kayuTua',kotak(.23,.46,.05,{r:.015}),{x:-.16,z:d/2,warna:'#94683d'}).pasang('kayuGelap',kotak(.36,.05,.08,{r:.012}),{x:-.16,y:.49,z:d/2})
    r.pasang(nyala?'lampu':'polos',kotak(.16,.17,.03,{r:.01}),{x:.24,y:.34,z:d/2,warna:nyala?undefined:'#4a3120',bahan:nyala?{terang:1.6}:{}})
    for(const x of [-.05,.05])r.pasang('kayuGelap',kotak(.018,.17,.04,{r:0}),{x:.24+x,y:.34,z:d/2+.005})
    if(tangga)for(let i=0;i<5;i++)r.pasang('pasir',kotak(.16,.12+i*.13,.26,{r:.02}),{x:l/2+.08,z:.25-i*.15,warna:'#cf9f6d'})
  })
}
const guci=(p,w,sisi=26)=>r=>r.pasang('bata',bubut(lengkungProfil(p,22),{sisi}),{warna:w,bahan:{tekstur:'polos',kasar:1.3,skala:.6,lapuk:[0,.1,1,.5]}})
/** Balik arah segitiga geometri berindeks supaya sisi luarnya menghadap ke atas. */
const balikSisi=g=>{const i=g.index.array;for(let k=0;k<i.length;k+=3){const a=i[k];i[k]=i[k+1];i[k+1]=a}g.computeVertexNormals();return g}
/** Benda yang mengecil dari pangkalnya saat tahapnya 0. */
const tumbuh=(T,g,mula=.001)=>{T.atur=k=>g.scale.setScalar(kecil(mula+(1-mula)*k))}
const nyalaApi=(T,x,y,z,s=1)=>{
  const luar=T.b(r=>r.pasang('lampu',bubut([[.02,0],[.1,.08],[.09,.2],[.03,.36],[0,.46]],{sisi:12}),{bahan:{terang:4.2,warna:'#ff9a2a',pancar:'#ff7414'}}),{x,y,z,s}),dalam=T.b(r=>r.pasang('lampu',bubut([[.01,0],[.055,.06],[.04,.17],[0,.28]],{sisi:10}),{bahan:{terang:6,warna:'#ffdc7a',pancar:'#ffc23c'}}),{x,y:y+.01,z:z+.02,s}),g=T.pendar(x,y+.2*s,z+.05,.7*s,{kuat:1.3,tegak:true,warna:'#ff9d3c'}),b=T.pendar(x,.03,z,1.2*s,{kuat:1.4,warna:'#ff9d3c'})
  let k=1
  const lukis=w=>{luar.scale.set(s*k*(1+.08*sin(w*11)),s*k*(1+.16*sin(w*8.3)+.06*sin(w*17)),s*k*(1+.08*cos(w*10)));dalam.scale.setScalar(kecil(s*k*(1+.1*sin(w*13))));g.scale.setScalar(kecil(.7*s*k*(1+.06*sin(w*9))));b.scale.setScalar(kecil(1.2*s*k))}
  T.tiap(w=>lukis(w));lukis(0)
  return n=>{k=kecil(n);lukis(0)}
}
const bercahaya=(T,isi,y,pendar,warna)=>{
  // Bola langit: tahap 0 di bawah cakrawala, 1 di puncak lintasannya. Naskah menaruhnya jauh di belakang.
  const g=T.b(isi,{y}),c=T.pendar(0,y+.5,-.2,pendar,{kuat:.85,tegak:true,warna})
  T.atur=k=>{const n=k*3.3-1.5;g.position.y=y+n;c.position.y=y+n+.62;const s=k<=.02?.001:1;g.scale.setScalar(s);c.scale.setScalar(kecil(pendar*s))}
  return ()=>T.m(1.4,k=>{const n=1+.14*pulang(k);g.scale.setScalar(n);c.scale.setScalar(pendar*(1+.35*pulang(k)))})
}
const lompat=T=>()=>T.lompat(),goyang=(T,a=.09)=>()=>T.m(.8,k=>{T.isi.rotation.z=a*(1-k)*sin(k*26)},{ease:'rata'})
const denyut=T=>()=>T.m(.6,k=>{const n=1+.1*pulang(k);T.isi.scale.setScalar(n);if(k>=1)T.isi.scale.setScalar(1)})
const kelopak=(r,x,y,z,s=.1)=>{for(let i=0;i<5;i++)r.pasang('polos',bola(s*.6,{sisi:8,pipih:.35}),{x:x+s*cos(TAU*i/5),z:z+s*sin(TAU*i/5),y,warna:'#ffd44d'})}

const model={
  // Kebun Kila
  tunas(T){
    T.d('kayuTua',bola(.36,{sisi:18,pipih:.3}),{warna:'#7a4f30',bahan:{skala:1.2}}).d('kayuTua',bola(.1,{sisi:10,pipih:.4}),{y:.17,warna:'#5d3a22'})
    // Batangnya meliuk dan mengecil ke atas. Daun tomat bertangkai, tiap tangkai membawa tiga helai.
    const angin={angin:.022},hijau=['#5aa148','#6cb255','#7cc063']
    const batang=T.b(r=>{r.pasang('daun',tali([[0,0,0],[.06,.24,.02],[-.05,.52,0],[.05,.8,-.02],[0,1.06,0]],{r:.036,sisi:8,ruas:22,lancip:.4}),{warna:'#4f8f3f',bahan:angin})
      for(const [y,ry,s,w] of [[.2,.2,1,1],[.34,3.5,1,0],[.5,1.9,.92,1],[.62,5.1,.86,0],[.78,.7,.72,1],[.9,3.1,.6,2],[1.03,1.5,.5,2]])r.di({x:.035*sin(y*12),y,ry,s},q=>{
        q.pasang('daun',tali([[0,0,0],[.12,.09,0],[.24,.1,0]],{r:.011,sisi:5,ruas:7,lancip:.5}),{warna:'#4f8f3f',bahan:angin}).pasang('daun',helai(.25,.07,.05),{x:.22,y:.095,rz:-.25,warna:hijau[w],bahan:angin})
        for(const k of [-1,1])q.pasang('daun',helai(.18,.05,.045),{x:.13,y:.085,ry:k*1.05,rz:-.12,warna:hijau[(w+1)%3],bahan:angin})
      })},{y:.1})
    const daun=T.b(r=>{for(const s of [-1,1])r.pasang('daun',helai(.19,.062,.07),{y:.15,ry:s>0?0:PI,rz:.35,warna:'#7cc063'});r.pasang('daun',tali([[0,0,0],[.02,.08,0],[0,.16,0]],{r:.018,sisi:7,ruas:7,lancip:.7}),{warna:'#7cc063'})},{y:.13})
    const buah=[[.16,.42,.1],[-.17,.55,.08],[.1,.74,.1]].map(([x,y,z])=>T.b(r=>r.pasang('mainan',bola(.085,{sisi:14,pipih:.92}),{warna:'#e2452f'}).pasang('mainan',bintang(.05,.012,{r:0,n:5,dalam:.02,rebah:true}),{y:.15,warna:'#4c8f3a'}),{x,y,z}))
    T.atur=k=>{daun.scale.setScalar(kecil(k<.05?0:k<.5?jepit(k*4):jepit(3-k*4)));batang.scale.setScalar(kecil(jepit((k-.3)/.4)));buah.forEach((g,i)=>g.scale.setScalar(kecil(jepit((k-.78)*6-i*.2))))}
    T.atur(0);T.tiap(w=>{batang.rotation.z=.03*sin(w*1.3)})
    return ()=>T.m(.8,k=>{batang.rotation.z=.12*(1-k)*sin(k*22);daun.rotation.z=.2*(1-k)*sin(k*22)},{ease:'rata',utama:true})
  },
  biji(T){T.p('mainan',bubut(lengkungProfil([[0,0],[.12,.05],[.15,.16],[.08,.3],[0,.36]],14),{sisi:18}),{rz:.5,x:.08,warna:'#b5763a',bahan:{kasar:.5}}).p('mainan',bola(.05,{sisi:10,pipih:.5}),{x:.02,y:.0,warna:'#f0dcae'});return lompat(T)},
  tomat(T){T.p('mainan',bola(.19,{sisi:20,pipih:.88}),{warna:'#e2452f',bahan:{kasar:.4}}).p('mainan',bintang(.12,.02,{r:.004,n:5,dalam:.045,rebah:true}),{y:.325,warna:'#4c8f3a'}).p('mainan',tabung(.014,.012,.07,{sisi:6}),{y:.33,warna:'#4c8f3a'});return lompat(T)},
  roti(T){
    T.p('mainan',bola(.3,{sisi:20,pipih:.52}),{sx:1.35,warna:'#c98242',bahan:{kasar:.9}})
    for(let i=-1;i<2;i++)T.p('mainan',kotak(.05,.03,.24,{r:.015}),{x:i*.18,y:.285-.03*abs(i),ry:.45,rz:-i*.2,warna:'#f3d29b'})
    return lompat(T)
  },
  stoples(T){
    T.p('kaca',bubut([[.4,0],[.46,.05],[.47,.82],[.4,.95],[.36,.98],[.36,1.04],[.33,1.04],[.33,.97],[.44,.8],[.43,.06],[0,.05]],{sisi:32}),{warna:'#dff3f8',bahan:{kaca:[.12,.7],kasar:.05}}).p('kain',tabung(.4,.4,.05,{sisi:30}),{y:.86,warna:'#e2553d'}).p('kuningan',cincin(.345,.022,{sisi:30,ruas:7}),{y:1.02})
    T.slot=[[-.18,.08,.1,.42],[.18,.08,.05,.42],[0,.3,-.1,.4],[-.15,.48,.1,.42],[.17,.52,.05,.42]]
    return ()=>T.m(1.2,k=>{T.isi.position.y=.16*pulang(k)*abs(sin(k*9));T.isi.rotation.z=.07*sin(k*26)*(1-k)},{ease:'rata'})
  },
  batujalan(T){T.p('batu',batu(.3,{biji:3+(+T.varian||1),rincian:3,pipih:.72}),{warna:'#9a968f'});return lompat(T)},
  gerobak(T){
    T.p('kayu',kotak(1.05,.06,.66,{r:.015}),{y:.32})
    for(const z of [-1,1])T.p('kayu',kotak(1.05,.2,.05,{r:.012}),{y:.36,z:z*.31,warna:'#d39a5a'}).p('kayuTua',tali([[-.5,.36,z*.26],[-.86,.5,z*.24]],{r:.028,sisi:7,ruas:3})).b(r=>{r.pasang('kayuGelap',cincin(.24,.035,{sisi:26,ruas:7}).translate(0,-.035,0).rotateX(PI/2)).pasang('kuningan',tabung(.05,.05,.08,{sisi:10}).rotateX(PI/2),{z:-.04});for(let i=0;i<4;i++)r.pasang('kayuGelap',kotak(.44,.035,.03,{r:.008}),{y:-.018,rz:PI*i/4})},{x:.1,y:.275,z:z*.41})
    for(const x of [-.5,.5])T.p('kayu',kotak(.05,.2,.62,{r:.012}),{x,y:.36})
    T.p('kayuTua',kotak(.05,.32,.05,{r:.01}),{x:-.42})
    T.slot=[[-.28,.4,.02,.72],[.05,.4,.05,.72],[.32,.4,-.02,.66]]
    return goyang(T,.05)
  },
  papannama(T){
    for(const x of [-.62,.62])T.p('kayuTua',kotak(.09,1.15,.09,{r:.02}),{x})
    const b=T.b(r=>{for(let i=0;i<3;i++)r.pasang('kayu',papan(1.6,.24,.07,{biji:i+2}).rotateX(PI/2),{y:.13+i*.25,z:-.03,warna:i%2?'#d9a464':'#c98f50'})},{y:.42,z:.06}),h=T.M.angka.tulisan('KILA',{tinggi:.46,warna:'#a02f1c'})
    h.position.set(0,.4,.055);b.add(h)
    T.atur=k=>{b.rotation.z=-.5*k;b.position.y=.42-.3*k}
    return goyang(T,.05)
  },
  batutegak(T){T.p('batu',batu(.62,{biji:9,rincian:3,pipih:1.75}),{warna:'#8f9098'}).p('batu',batu(.2,{biji:4,pipih:.7}),{x:.6,z:.2}).p('batu',batu(.15,{biji:6,pipih:.7}),{x:-.58,z:.25});T.slot=[];return ()=>T.t(.4)},
  jimat(T){
    T.p('kain',cincin(.26,.022,{sisi:34,ruas:7}),{y:.0,warna:'#7a2f3a'})
    for(let i=0;i<9;i++){const a=TAU*i/9;T.p('polos',bola(.045,{sisi:9}),{x:.26*cos(a),z:.26*sin(a),y:-.02,warna:i%3?'#2c3a4d':'#b5383a'})}
    T.p('kayuGelap',kotak(.2,.05,.15,{r:.02}),{z:.32}).p('kain',kotak(.14,.055,.1,{r:.01}),{z:.32,warna:'#5a4a36'})
    return lompat(T)
  },

  // Kapal, laut dan air
  bahtera(T){
    const sis=(l,b,t)=>{const p=[];for(let i=0;i<=8;i++){const f=i/8;p.push([-l/2+l*f,b*sin(PI*(.12+.76*f))**.6])}return p.concat(p.toReversed().map(([x,y])=>[x,-y]))}
    // Rangka terlihat lebih dulu, lalu papannya terpasang baris demi baris.
    for(const z of [-1,1])T.p('kayuGelap',tali([[-1.2,.62,0],[-1.05,.18,z*.12],[0,.05,z*.18],[1.05,.18,z*.12],[1.25,.68,0]],{r:.05,sisi:7,ruas:18}))
    for(let i=0;i<7;i++){const x=-.9+i*.3,b=.5*sin(PI*(.14+.72*(i/6)));T.p('kayuTua',tali([[x,.66,-b],[x,.3,-b*.95],[x,.08,0],[x,.3,b*.95],[x,.66,b]],{r:.032,sisi:6,ruas:14}))}
    T.ganjal=T.b(r=>{for(const x of [-.95,0,.95])r.pasang('kayuTua',kotak(.09,.18,.95,{r:.02}),{x,y:-.04})})
    const bagian=[]
    for(let i=0;i<5;i++){const f=i/4,l=2.05+.44*f,b=.3+.26*sin((.25+.75*f)*PI/2);bagian.push(T.b(r=>r.pasang('kayu',pahat(sis(l,b),.145,{rebah:true,r:.02}),{warna:i%2?'#b87c43':'#a86d38'}),{y:.1+i*.135}))}
    bagian.push(T.b(r=>r.pasang('kayuMuda',pahat(sis(2.36,.5),.05,{rebah:true,r:.01}),{warna:'#d9a868'}).pasang('kayuGelap',pahat(sis(2.56,.61),.05,{rebah:true,r:.015}),{y:-.06}),{y:.79}))
    bagian.push(T.b(r=>{r.pasang('kayu',kotak(1.3,.4,.66,{r:.03}),{warna:'#c08a4e'});for(let i=0;i<4;i++)r.pasang('polos',kotak(.14,.15,.02,{r:.01}),{x:-.45+i*.3,y:.13,z:.335,warna:'#4a3120'});r.pasang('kayu',kotak(1.3,.36,.6,{r:.03}),{y:.4,sx:.72,warna:'#b27b41'});for(let i=0;i<3;i++)r.pasang('polos',kotak(.13,.13,.02,{r:.01}),{x:-.27+i*.27,y:.51,z:.305,warna:'#4a3120'})},{y:.84}))
    bagian.push(T.b(r=>{for(const s of [-1,1])r.pasang('kayuTua',kotak(1.12,.05,.44,{r:.015}),{z:s*.17,rx:s*.5,y:.08,warna:'#8f5f34'})},{y:1.58}))
    T.atur=k=>bagian.forEach((g,i)=>g.scale.setScalar(kecil(jepit(k*bagian.length-i))))
    T.atur(0)
    return goyang(T,.035)
  },
  palu(T){T.p('kayu',tabung(.045,.04,.72,{sisi:10}),{y:.0,rz:-.0}).p('besi',kotak(.42,.17,.17,{r:.03}),{y:.62}).p('besi',kotak(.06,.2,.2,{r:.02}),{x:.2,y:.605});return ()=>T.m(.42,k=>{T.isi.rotation.z=k<.45?-.55*k/.45:-.55+1.25*pulang((k-.45)/1.1);if(k>=1)T.isi.rotation.z=0},{ease:'rata'})},
  papan(T){for(let i=0;i<3;i++)T.p('kayu',papan(1.05,.26,.075,{biji:i+4}),{y:i*.08,z:(i-1)*.05,ry:(i-1)*.09,warna:['#c98f50','#b87c43','#d6a05e'][i]});return lompat(T)},
  kapallayar(T){
    const p=[[-1,.0],[-.86,-.3],[-.3,-.4],[.5,-.36],[1.15,0],[.5,.36],[-.3,.4],[-.86,.3]]
    for(let i=0;i<4;i++)T.p('kayu',pahat(p.map(([x,y])=>[x*(.8+.07*i),y*(.7+.1*i)]),.13,{rebah:true,r:.02}),{y:-.1+i*.12,warna:i%2?'#a86d38':'#93602f'})
    T.p('kayuMuda',pahat(p.map(([x,y])=>[x*.92,y*.86]),.04,{rebah:true,r:.01}),{y:.36}).p('kayuTua',tabung(.045,.03,1.75,{sisi:9}),{y:.36,x:.08}).p('kayuTua',tabung(.028,.028,1.3,{sisi:8}).rotateZ(PI/2),{x:.73,y:1.86})
    const l=T.b(r=>r.pasang('kain',pahat([[-.6,1.44],[.6,1.44],[.52,.3],[-.52,.3]],.035,{r:.01}),{warna:'#f3e4c2'}).pasang('kain',kotak(1.02,.13,.05,{r:.01}),{y:.86,warna:'#c86a45'}),{x:.08,y:.4,z:.06})
    for(const [x,z] of [[-.55,.12],[-.42,-.14],[.6,.06]])T.p('kayu',kotak(.22,.2,.22,{r:.02}),{x,z,y:.4})
    T.slot=[[-.5,.4,0,.6]]
    T.tiap(w=>{T.isi.rotation.z=.05*sin(w*1.1);T.isi.position.y=.05*sin(w*1.4);l.rotation.y=.08*sin(w)})
    return ()=>T.m(2.6,k=>{T.isi.rotation.z=.26*sin(k*TAU*2)*pulang(k);T.isi.position.y=.18*sin(k*TAU*2.3)*pulang(k)},{utama:true})
  },
  perahukayu(T){
    const p=[[-.95,-.22],[-.4,-.37],[.4,-.35],[1.05,0],[.4,.35],[-.4,.37],[-.95,.22]]
    for(let i=0;i<3;i++)T.p('kayu',pahat(p.map(([x,y])=>[x*(.84+.08*i),y*(.76+.12*i)]),.12,{rebah:true,r:.02}),{y:-.12+i*.11,warna:['#3a7f8c','#f3ecdd','#3a7f8c'][i]})
    T.p('kayuMuda',pahat(p.map(([x,y])=>[x*.86,y*.8]),.03,{rebah:true,r:.01}),{y:.2}).p('kayu',kotak(.13,.06,.6,{r:.02}),{x:-.1,y:.23}).p('kayuTua',tabung(.032,.024,1.2,{sisi:8}),{x:.3,y:.2})
    const l=T.b(r=>r.pasang('kain',pahat([[.03,.04],[.03,1],[-.72,.1]],.03,{r:.008}),{warna:'#fff3d6'}),{x:.3,y:.34})
    T.slot=[[-.66,.2,.02,.5],[-.36,.2,.1,.5],[.02,.2,-.06,.5],[.62,.2,.02,.5]]
    T.tiap(w=>{T.isi.rotation.z=.035*sin(w*1.2);T.isi.position.y=.04*sin(w*1.5);l.rotation.y=.12*sin(w*.9)})
    return ()=>T.m(2,k=>{T.isi.rotation.z=.16*sin(k*TAU*2)*(1-k)},{utama:true})
  },
  patok(T){
    T.p('kayuTua',tabung(.11,.09,.72,{sisi:12})).p('kayuTua',tabung(.12,.12,.06,{sisi:12}),{y:.66,warna:'#a5794a'})
    const t=T.b(r=>{for(let i=0;i<3;i++)r.pasang('kain',cincin(.115,.026,{sisi:18,ruas:7}),{y:.24+i*.052,warna:'#dcbf86'});r.pasang('kain',tali([[.1,.3,-.03],[.5,.16,-.25],[1,.18,-.6]],{r:.024,sisi:6,ruas:10}),{warna:'#dcbf86'})})
    T.atur=k=>{t.visible=k>.5};T.atur(0);T.terima=()=>T.atur(1)
    return goyang(T,.04)
  },
  gulungantali(T){for(let i=0;i<4;i++)T.p('kain',cincin(.25-.018*i,.045,{sisi:26,ruas:8}),{y:i*.075,x:i%2*.015,warna:i%2?'#cfae72':'#dcbf86'});T.p('kain',tali([[.24,.26,.02],[.36,.14,.18],[.46,.02,.3]],{r:.04,sisi:7,ruas:8}),{warna:'#dcbf86'});return lompat(T)},
  tali(T){
    // Tali yang mengikat, dibuka simpul demi simpul.
    const q=[0,1,2].map(i=>T.b(r=>{r.pasang('kain',cincin(.36,.05,{sisi:30,ruas:9}),{warna:i%2?'#c9a467':'#dcbf86'}).pasang('kain',bola(.09,{sisi:12}),{x:.36*cos(1.2+i),z:.36*sin(1.2+i),y:-.02,warna:'#b98f52'}).pasang('kain',tali([[.36*cos(1.2+i),.07,.36*sin(1.2+i)],[.5*cos(1.3+i),.03,.5*sin(1.3+i)],[.6*cos(1.1+i),-.02,.6*sin(1.1+i)]],{r:.035,sisi:6,ruas:6}),{warna:'#dcbf86'})},{y:.04+i*.14}))
    T.p('kayuTua',tabung(.24,.24,.6,{sisi:18}),{warna:'#a5794a'})
    let n=0
    return ()=>{const g=q[2-(n++%3)];return T.m(.6,k=>{g.scale.setScalar(1+k*.7);g.position.y+=.012;g.rotation.y=k*2;if(k>=1)g.visible=false})}
  },
  tongkat(T){T.p('kayuTua',tali([[0,0,0],[.02,.6,0],[-.01,1.2,0],[.02,1.62,0]],{r:.05,sisi:9,ruas:16}),{warna:'#8a5f38'}).p('kayuTua',bola(.075,{sisi:12}),{x:.02,y:1.56,warna:'#7a522f'});return ()=>T.m(.7,k=>{T.isi.rotation.z=-.4*pulang(k)})},
  belahan(T){
    // Dua gunung air dengan jalan pasir kering di antaranya. Panjangnya menjauh dari kamera.
    const jalan=T.b(r=>r.pasang('pasir',kotak(2.1,.1,7.4,{r:.04}),{z:-3,warna:'#e2c08e'})),kerikil=[[-.5,-.8,2],[.55,-1.9,4],[-.35,-3.4,6],[.4,-4.6,3]].map(([x,z,b])=>T.b(r=>r.pasang('batu',batu(.09,{biji:b,rincian:1})),{x,y:.08,z}))
    const puncak=(x,z)=>lembut(.5,1.5,-z)*(2.5+.42*sin(z*1.3+x*.8)+.3*sin(z*2.9-x*1.7)-.14*x)
    const sisi=[-1,1].map(s=>T.b(r=>{
      const n=34,badan=new PlaneGeometry(6.4,7,26,n).rotateX(-PI/2),p=badan.attributes.position
      for(let i=0;i<p.count;i++){const x=p.getX(i)+3.2,z=p.getZ(i)-3.4;p.setXYZ(i,s*x,puncak(x,z)-.34*lembut(.35,0,x),z)}
      badan.computeVertexNormals()
      const dinding=new PlaneGeometry(7,1,n,8).rotateY(-s*PI/2),w=dinding.attributes.position
      for(let i=0;i<w.count;i++){const z=w.getZ(i)-3.4,v=w.getY(i)+.5;w.setXYZ(i,s*(.05*sin(v*7+z*2.2)+.1*v*v),v*(puncak(0,z)-.34),z)}
      dinding.computeVertexNormals()
      r.pasang('kaca',(s<0?balikSisi(badan):badan).toNonIndexed(),{warna:'#1f86ad',bahan:{kaca:[.86,.98],kasar:.1}}).pasang('kaca',dinding.toNonIndexed(),{warna:'#3fb3cf',bahan:{kaca:[.8,.96],kasar:.08}})
      for(let i=0;i<46;i++){const z=-.75-i*.135,x=.1+.22*abs(sin(i*2.3))+(i%5===0?.5:0);r.pasang('polos',bola(.075+.05*abs(sin(i*1.7)),{sisi:8,pipih:.6}),{x:s*x,y:puncak(x,z)-.34*lembut(.35,0,x)-.03,z,warna:'#f1fbfb'})}
      for(let i=0;i<26;i++)r.pasang('polos',bola(.06+.03*sin(i*2.1),{sisi:7,pipih:.6}),{x:s*(.02+.05*sin(i*3)),z:-.2-i*.25,warna:'#dff4f6'})
      for(let i=0;i<4;i++)r.pasang('polos',tali(Array.from({length:7},(_,k)=>{const z=-1-k*.95;return [s*(.02*i-.03),(.3+i*.48)*(1+.1*sin(k*1.9+i)),z]}),{r:.011,sisi:5,ruas:20}),{warna:'#c4eff5'})
    },{x:s*1.02}))
    T.atur=k=>{sisi.forEach((g,i)=>{g.scale.set(1,kecil(k),1);g.position.x=(i?1:-1)*(.08+.94*k)});jalan.scale.set(kecil(k),1,1);jalan.position.y=-.3+.32*k;for(const g of kerikil)g.visible=k>.7;T.isi.visible=k>.01}
    T.atur(0);T.tiap(w=>{sisi.forEach((g,i)=>{g.position.y=.03*sin(w*1.6+i)})})
    return ()=>T.t(.3)
  },
  kendi(T){
    guci([[.13,0],[.27,.12],[.3,.3],[.2,.5],[.1,.6],[.11,.7],[.14,.74]],'#c9744a')(T.S);T.p('mainan',cincin(.225,.02,{sisi:26,ruas:7}),{y:.42,warna:putih}).p('mainan',tali([[.1,.66,0],[.32,.62,0],[.34,.4,0],[.26,.3,0]],{r:.032,sisi:8,ruas:14}),{warna:'#b5623b'}).p('mainan',tali([[-.2,.42,0],[-.36,.56,0],[-.42,.66,0]],{r:.04,sisi:8,ruas:8}),{warna:'#b5623b'})
    const n=10,t=Array.from({length:n},()=>T.b(r=>r.pasang('polos',bola(.03,{sisi:7}),{sy:1.5,warna:'#4fb4ea',bahan:{kasar:.15}}),{s:.001})),a=T.b(r=>r.pasang('polos',tabung(.1,.12,.02,{sisi:16}),{warna:'#3fa6dd',bahan:{kasar:.1}}),{y:.66,s:.001})
    T.atur=k=>{a.scale.setScalar(kecil(k))}
    T.tuang=()=>T.m(1.15,k=>{const n=min(1,pulang(k)*2.2);T.isi.rotation.z=.85*n;T.isi.position.y=.42*n;t.forEach((g,i)=>{const u=(k*3+i*.13)%1;g.position.set(-.45-.25*u,.6-1.05*u*u,.03*sin(i*3));g.scale.setScalar(n>.9&&k<.8?1:.001)})},{ease:'rata',utama:true})
    return ()=>T.m(.7,k=>{T.isi.rotation.z=.14*(1-k)*sin(k*24)},{ease:'rata'})
  },
  timba(T){
    T.p('kayu',bubut([[.18,0],[.25,.36],[.22,.36],[.16,.03],[0,.03]],{sisi:18})).p('besi',tabung(.215,.225,.035,{sisi:18,r:0}),{y:.2}).p('kain',tali([[-.23,.34,0],[-.14,.6,0],[0,.68,0],[.14,.6,0],[.23,.34,0]],{r:.022,sisi:7,ruas:16}),{warna:'#cfae72'}).p('polos',tabung(.2,.21,.02,{sisi:18,r:0}),{y:.28,warna:'#3fa6dd',bahan:{kasar:.08}})
    const t=Array.from({length:9},()=>T.b(r=>r.pasang('polos',bola(.035,{sisi:7}),{sy:1.5,warna:'#4fb4ea',bahan:{kasar:.15}}),{s:.001}))
    T.tuang=()=>T.m(1.15,k=>{const n=min(1,pulang(k)*2.2);T.isi.rotation.z=1.1*n;T.isi.position.y=.62*n;t.forEach((g,i)=>{const u=(k*3+i*.13)%1;g.position.set(-.3-.18*u,.75-1.05*u*u,.05*sin(i*3));g.scale.setScalar(n>.9&&k<.8?1:.001)})},{ease:'rata',utama:true})
    return goyang(T,.12)
  },
  sumurbatu(T){
    for(let j=0;j<3;j++)for(let i=0;i<13;i++){const a=TAU*(i+j*.5)/13;T.p('batu',kotak(.27,.17,.2,{r:.045,ruas:2}),{x:.52*cos(a),z:.52*sin(a),y:j*.165,ry:-a+PI/2,warna:['#a79f92','#b8afa0','#978f83'][(i*7+j)%3]})}
    T.p('polos',tabung(.46,.46,.03,{sisi:26,r:0}),{y:.12,warna:'#10202c'})
    for(const s of [-1,1])T.p('kayuTua',tali([[s*.6,0,0],[s*.52,.9,0],[s*.4,1.34,0]],{r:.05,sisi:8,ruas:6}))
    T.p('kayuTua',tabung(.05,.05,1.16,{sisi:10}).rotateZ(PI/2),{x:.58,y:1.2})
    const e=T.b(r=>r.pasang('kayu',bubut([[.12,0],[.17,.24],[.145,.24],[.1,.02],[0,.02]],{sisi:14})).pasang('kain',cincin(.15,.014,{busur:PI,sisi:14,ruas:5}).rotateX(PI/2),{y:.23,warna:'#cfae72'}),{y:.56}),l=T.b(r=>r.pasang('kain',tabung(.014,.014,1,{sisi:5,r:0}),{y:-1,warna:'#cfae72'}),{y:1.2})
    const turun=y=>{e.position.y=y;l.scale.y=max(.01,1.2-y-.38)};turun(.56)
    return ()=>T.m(1.3,k=>turun(.56-.5*pulang(k)))
  },
  zamzam(T){
    for(let i=0;i<9;i++){const a=TAU*i/9+.2;T.d('batuKarang',batu(.15+.04*sin(i*2),{biji:i+2,rincian:2,pipih:.6}),{x:.62*cos(a),z:.5*sin(a),warna:'#c9a27a'})}
    const m=T.b(r=>r.pasang('kaca',tabung(.56,.56,.035,{sisi:34,r:0}),{warna:'#4ec3ea',bahan:{kaca:[.72,.95],kasar:.06}}),{y:.03}),n=16,t=Array.from({length:n},()=>T.b(r=>r.pasang('polos',bola(.035,{sisi:7}),{sy:1.35,warna:'#9be2f7',bahan:{kasar:.1}}),{s:.001}))
    const c=T.pendar(0,.05,0,1,{kuat:.5,warna:'#9fe8ff'})
    let k=0
    const alir=w=>t.forEach((g,i)=>{const u=(w*.8+i/n)%1,a=i*2.4;g.position.set(cos(a)*.42*u,.06+k*3*u*(1-u),sin(a)*.34*u);g.scale.setScalar(kecil(k*(.6+.7*pulang(u))))})
    T.atur=v=>{k=v;m.scale.set(kecil(v),1,kecil(v*.82));c.scale.setScalar(kecil(v));alir(0)};T.atur(0);T.tiap(alir)
    return ()=>T.t(.4)
  },
  gundukan(T){T.p('pasir',bola(.36,{sisi:18,pipih:.6}),{sx:1.2,warna:'#d3a873'}).p('pasir',bola(.2,{sisi:14,pipih:.6}),{x:.26,z:.12,warna:'#c9995f'});return lompat(T)},
  bukit(T){T.p('batuKarang',batu(.72,{biji:T.varian==='safa'?3:7,rincian:3,pipih:.95}),{warna:'#b08a68'}).p('batuKarang',batu(.42,{biji:5,rincian:2,pipih:.7}),{x:T.varian==='safa'?.5:-.5,z:.28,warna:'#c19a75'}).p('batuKarang',batu(.3,{biji:8,rincian:2,pipih:.7}),{x:T.varian==='safa'?-.55:.55,z:.2,warna:'#a37d5c'});return denyut(T)},
  kirbat(T){
    T.p('kain',bubut(lengkungProfil([[0,0],[.26,.06],[.31,.24],[.2,.44],[.07,.54],[.09,.62]],20),{sisi:24}),{sz:.8,warna:'#8d5a35',bahan:{tekstur:'polos',kasar:1.2}}).p('kain',cincin(.085,.022,{sisi:18,ruas:6}),{y:.52,warna:'#dcbf86'}).p('kain',tali([[-.08,.56,0],[-.34,.5,0],[-.38,.2,0],[-.28,.12,0]],{r:.022,sisi:6,ruas:14}),{warna:'#dcbf86'})
    T.atur=k=>{T.isi.scale.set(1-.12*k,1-.45*k,1-.5*k)}
    return ()=>T.m(.6,k=>{T.isi.rotation.z=.2*(1-k)*sin(k*22)},{ease:'rata'})
  },
  kantong(T){
    T.p('kain',bubut(lengkungProfil([[0,0],[.27,.04],[.33,.2],[.22,.38],[.1,.45],[.17,.56]],20),{sisi:22}),{warna:'#c9a467'}).p('kain',cincin(.12,.024,{sisi:18,ruas:6}),{y:.42,warna:'#8d5a35'})
    for(let i=0;i<4;i++)T.p('mainan',bola(.05,{sisi:9}),{x:.08*cos(i*1.6),z:.08*sin(i*1.6),y:.49,sx:1.4,ry:i,warna:'#7b3f22'})
    return lompat(T)
  },

  // Gurun, langit dan perjalanan
  patung(T){
    // Tugu batu polos tanpa wajah dan tanpa bentuk makhluk.
    T.p('batu',kotak(.8,.2,.62,{r:.03}),{warna:'#a59b8c'}).p('batu',kotak(.62,.14,.48,{r:.025}),{y:.2,warna:'#b5ab9a'}).p('batu',pahat([[-.22,0],[.22,0],[.17,1.0],[.08,1.16],[-.08,1.16],[-.17,1]],.3,{r:.03}),{y:.34,warna:'#9c9284'})
    for(const y of [.5,.78,1.06])T.p('batu',kotak(.36,.05,.335,{r:.01}),{y:y+.06,warna:'#857b6e'})
    return ()=>T.t(.4)
  },
  bintang(T){return bercahaya(T,r=>{r.pasang('lampu',bintang(.34,.1,{r:.02,n:5,dalam:.15}),{y:.62,bahan:{terang:6,warna:'#fff4cf',pancar:'#ffe28a'}})},0,1.15,'#fff0b0')},
  rembulan(T){return bercahaya(T,r=>{r.pasang('polos',bola(.62,{sisi:30}),{warna:'#f5edd2',bahan:{pancar:'#fff0c0',terang:2.1}});for(const [x,y,s] of [[-.2,.85,.1],[.22,.6,.14],[-.05,.42,.09],[.25,.95,.07]])r.pasang('polos',bola(s,{sisi:12,pipih:.25}).rotateX(PI/2),{x,y,z:sqrt(max(0,.36-x*x-(y-.62)**2)),warna:'#d8cda8',bahan:{pancar:'#e6d59c',terang:1.3}})},0,1.7,'#ffeebc')},
  matahari(T){return bercahaya(T,r=>r.pasang('lampu',bola(.72,{sisi:30}),{y:-.1,bahan:{terang:3.6,warna:'#ffd24a',pancar:'#ffa51f'}}),0,2.5,'#ffc24a')},
  debu(T){
    const q=Array.from({length:8},(_,i)=>[T.pendar((i%4-1.5)*.42,.3+(i>>2)*.42,-.1*(i%3),1,{kuat:.17,tegak:true,warna:'#f2cf98'}),.8+.25*(i%3)])
    T.tiap(w=>q.forEach(([g,r],i)=>{g.scale.setScalar(r*(.85+.2*sin(w*1.3+i*1.9)));g.position.y=.3+(i>>2)*.42+.07*sin(w*1.1+i)}))
    return ()=>T.t(.4)
  },
  sandal(T){
    const q=[-1,1].map(s=>T.b(r=>r.pasang('kain',pahat([[-.13,-.3],[.12,-.3],[.15,0],[.13,.24],[.02,.36],[-.11,.26],[-.12,0]],.06,{rebah:true,r:.015}),{sx:s,warna:'#8d5a35',bahan:{tekstur:'polos'}}).pasang('kain',tali([[-.13,.05,.04],[-.05,.17,-.06],[.02,.07,-.2]],{r:.024,sisi:6,ruas:10}),{sx:s,warna:'#5f3b22'}).pasang('kain',tali([[.14,.05,.04],[.08,.17,-.06],[.02,.07,-.2]],{r:.024,sisi:6,ruas:10}),{sx:s,warna:'#5f3b22'}),{x:s*.22,z:s*.05,ry:-s*.08}))
    let n=0
    return ()=>{const g=q[n++%2];return T.m(.34,k=>{g.position.y=.26*pulang(k);g.rotation.x=-.3*pulang(k)},{ease:'rata'})}
  },
  kayubakar(T){for(const [x,y,z,ry] of [[0,0,-.1,.1],[0,0,.1,-.12],[0,.14,0,.06]])T.p('kayuTua',tabung(.08,.075,.72,{sisi:10}).rotateZ(PI/2),{x:.36,y:y+.08,z,ry}).p('kayuMuda',tabung(.062,.062,.012,{sisi:10,r:0}).rotateZ(PI/2),{x:.372,y:y+.08,z,ry});return lompat(T)},
  api(T){
    for(let i=0;i<9;i++){const a=TAU*i/9;T.p('batu',batu(.14,{biji:i+3,rincian:2,pipih:.75}),{x:.5*cos(a),z:.42*sin(a)})}
    for(let i=0;i<4;i++)T.p('kayuGelap',tabung(.06,.055,.6,{sisi:8}),{x:.24*cos(TAU*i/4+.4),z:.24*sin(TAU*i/4+.4),ry:-TAU*i/4-.4,rz:.75,y:.02})
    const f=nyalaApi(T,0,.08,0,1.35);T.atur=k=>f(.45+.55*k);T.kerja=0;T.terima=()=>{T.kerja++;f(.6+.18*T.kerja)};f(.6)
    return ()=>T.m(.8,k=>f(.7+.35*pulang(k)),{utama:true})
  },
  obor(T){T.p('kayuTua',tabung(.05,.06,1.15,{sisi:9})).p('besi',bubut([[.06,0],[.13,.16],[.11,.16],[.05,.02]],{sisi:12}),{y:1.08});const f=nyalaApi(T,0,1.16,0,1);T.atur=k=>{f(1-.9*k);T.isi.position.set(k*(T.varian==='1'?-1.6:1.6),0,-k*1.3)};return ()=>T.t(.3)},
  tanda(T){
    T.p('kayuTua',tabung(.055,.05,1.05,{sisi:9})).p('batu',batu(.2,{biji:4,pipih:.5}))
    const n=T.varian||'',l=max(.72,n.length*.115+.2)
    T.p('kayu',pahat([[-l/2,-.15],[l/2-.08,-.15],[l/2+.08,0],[l/2-.08,.15],[-l/2,.15]],.07,{r:.015}),{y:.9,z:.06,warna:'#d9a868'})
    const h=T.M.angka.tulisan(n,{tinggi:.2,warna:'#4a3120'});h.position.set(-.02,.9,.105);T.isi.add(h)
    return goyang(T,.05)
  },
  pelana(T){
    // Pelana kosong di atas palang kayu, tempat menaruh bekal.
    for(const x of [-.42,.42])for(const z of [-1,1])T.p('kayuTua',tali([[x,.62,0],[x,0,z*.34]],{r:.036,sisi:7,ruas:2}))
    T.p('kayuTua',tabung(.05,.05,1.1,{sisi:9}).rotateZ(PI/2),{x:.55,y:.62}).p('kain',pahat([[-.42,-.36],[-.12,.05],[.12,.05],[.42,-.36],[.36,-.4],[.08,-.03],[-.08,-.03],[-.36,-.4]],.86,{r:.02}).rotateY(PI/2),{y:.66,warna:'#a9443a'})
      .p('kain',pahat([[-.44,-.38],[-.42,-.3],[-.34,-.36]],.88,{r:.004}).rotateY(PI/2),{y:.66,warna:'#e4c98f'}).p('kayu',bubut([[.2,0],[.26,.05],[.15,.1],[0,.1]],{sisi:18}),{y:.68,sx:1.4})
    T.slot=[[-.3,.72,.05,.62],[.32,.72,.05,.62],[0,.8,.02,.6]]
    return goyang(T,.04)
  },
  mulutgua(T){
    for(const [x,y,z,s,b] of [[-1.05,0,0,.85,3],[1.1,0,0,.8,5],[-.7,.85,-.05,.72,7],[.72,.9,-.05,.7,9],[0,1.28,-.05,.78,11],[-1.5,0,.25,.5,4],[1.6,0,.2,.48,6]])T.p('batuKarang',batu(s,{biji:b,rincian:3,pipih:.9}),{x,y,z,warna:b%2?'#8f7c6c':'#9f8b79'})
    T.p('polos',pahat([[-.62,0],[.62,0],[.6,.7],[.36,1.1],[0,1.24],[-.36,1.1],[-.6,.7]],.12,{r:.02}),{z:.2,warna:'#0d1119'})
    return ()=>T.t(.4)
  },
  lubang(T){T.d('pasir',bola(.36,{sisi:18,pipih:.24}),{warna:'#b98455'}).d('polos',tabung(.2,.2,.02,{sisi:20,r:0}),{y:.16,warna:'#5d3a22'});T.slot=[[0,.12,0,1]];return denyut(T)},
  bibit(T){T.p('kayuTua',bola(.13,{sisi:12,pipih:.9}),{warna:'#7a4f30'});for(let i=0;i<9;i++)T.p('daun',helai(.36+.06*(i%3),.045,.1),{y:.2,ry:i*2.4,rz:.45+.22*(i%3),warna:i%2?'#5d9b45':'#75b158',bahan:{angin:.05}});return goyang(T,.12)},

  // Rumah dan hidangan
  rumahtanah(T){rumahTanah(T.S,{s:1,nyala:T.varian==='besar'});T.slot=[];return denyut(T)},
  palem(T){palem(T.S,{biji:+T.varian||2});return ()=>T.m(1.4,k=>{T.isi.rotation.z=.05*(1-k)*sin(k*20)},{ease:'rata'})},
  alas(T){
    T.p('kain',kotak(1.7,.03,1.05,{r:.012}),{warna:'#b5493d'}).p('kain',kotak(1.5,.034,.86,{r:.01}),{warna:'#e8d3a4'}).p('kain',kotak(1.38,.038,.74,{r:.01}),{warna:'#c25a48'})
    for(let i=0;i<5;i++)T.p('kain',pahat([[0,-.12],[.12,0],[0,.12],[-.12,0]],.042,{r:.004,rebah:true}),{x:-.5+i*.25,warna:i%2?'#2f7f86':'#e8d3a4'})
    for(const s of [-1,1])for(let i=0;i<9;i++)T.p('kain',kotak(.09,.015,.03,{r:0}),{x:s*.89,z:-.44+i*.11,warna:'#e8d3a4'})
    T.slot=[[0,.04,0,.95]]
    return ()=>T.t(.2)
  },
  nampan(T){
    T.p('kuninganTempa',bubut([[.5,0],[.56,.02],[.66,.08],[.68,.1],[.64,.1],[.54,.045],[0,.04]],{sisi:40}),{y:.04})
    const butir=[];T.b(r=>{r.pasang('polos',bola(.42,{sisi:26,pipih:.42}),{warna:'#f3dfae'});for(let i=0;i<60;i++){const a=i*2.4,q=.05*sqrt(i);r.pasang('polos',bola(.022,{sisi:5}),{x:q*cos(a),z:q*sin(a),y:.345*sqrt(max(.05,1-(q/.43)**2))-.02,sx:1.6,ry:a,warna:i%5?'#fff0c6':'#e0a64f'})}},{y:.07})
    for(let i=0;i<9;i++){const a=TAU*i/9;butir.push(T.b(r=>r.pasang('mainan',i%3?bola(.065,{sisi:10}):kotak(.12,.09,.1,{r:.025}),{sx:i%3?1.4:1,ry:a,warna:i%3?(i%2?'#7b3f22':'#5b9a48'):'#a2603a'}),{x:.4*cos(a),z:.36*sin(a),y:.13}))}
    let n=0
    return ()=>{n++;return T.m(.6,k=>{T.isi.rotation.y=.12*(1-k)*sin(k*24);butir.forEach((g,i)=>{if(i%4===n%4){const a=TAU*i/9,j=.4+.36*k;g.position.set(j*cos(a),.13+.4*pulang(k)-.08*k,j*sin(a));g.rotation.x=k*5}})},{ease:'rata'})}
  },
  mangkuk(T){guci([[.12,0],[.16,.03],[.34,.18],[.38,.27],[.34,.27],[.2,.08],[0,.07]],'#a9683f')(T.S);T.p('polos',tabung(.33,.34,.05,{sisi:26}),{y:.17,warna:'#eac987'});for(let i=0;i<5;i++)T.p('mainan',bola(.055,{sisi:9}),{x:.17*cos(i*1.26),z:.17*sin(i*1.26),y:.19,warna:i%2?'#c8742d':'#7b9a48'});return lompat(T)},
  pelita(T){
    T.p('kayuTua',tabung(.05,.045,.95,{sisi:9})).p('kayuTua',tabung(.24,.2,.06,{sisi:18})).p('kayuTua',tabung(.13,.15,.04,{sisi:16}),{y:.93})
    guci([[.09,0],[.15,.04],[.14,.1],[.05,.13],[0,.13]],'#b5623b')(T.S.di?{pasang:(b,g,l)=>T.S.pasang(b,g,{...l,y:.97})}:T.S);T.p('mainan',tali([[.1,1.05,0],[.2,1.09,0],[.24,1.12,0]],{r:.03,sisi:8,ruas:6}),{warna:'#b5623b'})
    const f=nyalaApi(T,.24,1.1,0,.5);T.atur=k=>f(1-k)
    return ()=>T.t(.3)
  },
  lentera(T){
    T.s(r=>lentera(r,{s:1.15,nyala:T.varian?null:false}))
    // lentera:1 dan seterusnya mulai dalam keadaan padam, lalu dinyalakan anak.
    if(T.varian){
      const [mati,hidup]=['lampuMati','lampu'].map(b=>T.b(r=>r.pasang(b,bubut(lengkungProfil([[.115,0],[.172,.115],[.172,.37],[.138,.495]],8),{sisi:10}),{bahan:{tanpaBayang:true}}),{y:.15})),a=T.pendar(0,.42,.22,.01,{kuat:1.2,tegak:true}),b=T.pendar(0,.035,0,.01,{kuat:1.5})
      T.atur=k=>{mati.visible=k<.5;hidup.visible=k>=.5;a.scale.setScalar(kecil(.95*k));b.scale.setScalar(kecil(1.25*k))}
      T.atur(0)
      return denyut(T)
    }
    const f=nyalaApi(T,0,.2,0,.62)
    return ()=>T.m(1.5,k=>f(k<.15?.05:1+.5*pulang(k)),{utama:true})
  },
  lonceng(T){
    const w={besar:'#e4b04e',kecil:'#dbe3ea',kain:'#c9a467'}[T.varian]||'#e4b04e',kain=T.varian==='kain'
    for(const s of [-1,1])T.p('kayuTua',tali([[s*.42,0,0],[s*.34,1.06,0]],{r:.045,sisi:8,ruas:2}))
    T.p('kayuTua',tabung(.045,.045,.86,{sisi:9}).rotateZ(PI/2),{x:.43,y:1.05})
    const b=T.b(r=>{r.pasang(kain?'kain':'kuningan',bubut(lengkungProfil([[.29,-.52],[.24,-.44],[.19,-.24],[.14,-.1],[0,-.05]],18),{sisi:26}),{warna:w});if(kain){r.pasang('kain',bubut(lengkungProfil([[.36,-.58],[.31,-.44],[.26,-.24],[.17,-.08],[.05,-.02],[.09,.05]],18),{sisi:14}),{warna:'#7f6aa0'}).pasang('kain',cincin(.07,.02,{sisi:16,ruas:6}),{y:-.04,warna:'#e4c98f'})}else r.pasang('kuningan',bola(.06,{sisi:10}),{y:-.62}).pasang('kuningan',cincin(.05,.014,{sisi:14,ruas:6}).rotateX(PI/2),{y:-.05})},{y:1.02})
    const g=kain?[]:[0,1,2].map(()=>T.b(r=>r.pasang('lampu',cincin(.3,.012,{sisi:28,ruas:5}).rotateX(PI/2),{bahan:{terang:1.3,warna:'#ffe7a8',pancar:'#ffcf6a'}}),{y:.7,z:.12,s:.001}))
    const luas=T.varian==='besar'?5:1.6
    return ()=>T.m(kain?.9:1.9,k=>{b.rotation.z=(kain?.1:.42)*(1-k)*sin(k*TAU*3);g.forEach((q,i)=>{const u=jepit(k*1.6-i*.2);q.scale.setScalar(u<=0||u>=1?.001:.4+luas*u)})},{ease:'rata'})
  },
  gulungan(T){
    const b=T.b(r=>{r.pasang('kertas',pahat([[-.42,-.5],[.42,-.5],[.42,.5],[-.42,.5]],.02,{r:.004}),{warna:'#f4e6c3'});for(let i=0;i<4;i++)r.pasang('polos',kotak(.56-.1*(i%2),.028,.024,{r:.008}),{y:.24-i*.17,x:-.02,warna:'#8a6a3c'})},{y:.66,s:.001})
    const at=T.b(r=>r.pasang('kertas',tabung(.09,.09,.9,{sisi:16}).rotateZ(PI/2),{x:.45,warna:'#ead6a6'}).pasang('kayu',tabung(.045,.045,1.12,{sisi:10}).rotateZ(PI/2),{x:.56}).pasang('kuningan',bola(.065,{sisi:10}),{x:-.58,y:-.065}).pasang('kuningan',bola(.065,{sisi:10}),{x:.58,y:-.065}),{y:.62}),bw=T.b(r=>r.pasang('kertas',tabung(.085,.085,.9,{sisi:16}).rotateZ(PI/2),{x:.45,warna:'#ead6a6'}).pasang('kayu',tabung(.045,.045,1.06,{sisi:10}).rotateZ(PI/2),{x:.53}),{y:.5})
    const c=T.pendar(0,.6,-.12,.9,{kuat:.45,tegak:true}),buka=k=>{at.position.y=.6+.6*k;bw.position.y=.5-.38*k;b.scale.set(1,kecil(k),1)}
    buka(0);T.tiap(w=>c.scale.setScalar(.85+.06*sin(w*2.2)))
    return ()=>T.m(.9,buka,{utama:true})
  },
  kerikil(T){T.p('batu',batu(.2,{biji:(+T.varian||1)+2,rincian:2,pipih:.7}),{warna:['#a39a8c','#8b8f96','#b5a48c'][(+T.varian||0)%3]});return lompat(T)},
  undian(T){
    guci([[.16,0],[.24,.06],[.26,.24],[.2,.4],[.22,.46],[.18,.46],[.17,.38],[0,.34]],'#a9683f')(T.S)
    const q=Array.from({length:6},(_,i)=>T.b(r=>r.pasang('kayuMuda',kotak(.05,.56,.03,{r:.012}),{warna:'#e2bd8a'}).pasang('mainan',kotak(.052,.09,.032,{r:.008}),{y:.46,warna:i?'#c98f50':'#c2402f'}),{x:.1*cos(i*1.05),y:.2,z:.08*sin(i*1.05),rz:-.35*cos(i*1.05),rx:.3*sin(i*1.05)}))
    let n=0
    return ()=>{n++;return T.m(.6,k=>{T.isi.rotation.z=.2*sin(k*30)*(1-k);q.forEach((g,i)=>{g.position.y=.2+.08*abs(sin(k*20+i));if(n%3===0&&!i)g.position.y=.2+.42*k})},{ease:'rata'})}
  },
  peti(T){
    T.p('kayu',kotak(.86,.42,.56,{r:.02}),{warna:'#a86d38'}).p('polos',kotak(.76,.02,.46,{r:0}),{y:.41,warna:'#3a2415'})
    for(const x of [-.36,.36])T.p('kuningan',kotak(.07,.43,.58,{r:.01}),{x})
    const t=T.b(r=>r.pasang('kayu',pahat([[-.28,0],[.28,0],[.26,.12],[.14,.2],[-.14,.2],[-.26,.12]],.86,{r:.015}).rotateY(PI/2),{z:.28,warna:'#b87c43'}).pasang('kuningan',pahat([[-.29,0],[.29,0],[.27,.13],[.145,.215],[-.145,.215],[-.27,.13]],.07,{r:.005}).rotateY(PI/2),{z:.28,x:-.36}).pasang('kuningan',pahat([[-.29,0],[.29,0],[.27,.13],[.145,.215],[-.145,.215],[-.27,.13]],.07,{r:.005}).rotateY(PI/2),{z:.28,x:.36}),{y:.42,z:-.28,rx:-.95})
    T.p('kuningan',kotak(.12,.14,.05,{r:.02}),{y:.26,z:.28});T.terima=()=>T.m(.5,k=>{t.rotation.x=-.95+.5*pulang(k)})
    return ()=>T.m(.7,k=>{t.rotation.x=-.95+.9*pulang(k)})
  },
  koin(T){for(let i=0;i<4;i++)T.p('kuningan',tabung(.17,.17,.05,{sisi:22}),{y:i*.052,x:.012*sin(i*3),z:.012*cos(i*5),warna:i%2?'#f0c257':'#e0ac42'});T.p('kuningan',bintang(.09,.012,{r:0,rebah:true}),{y:.212,warna:'#b98428'});return lompat(T)},
  gandum(T){
    T.d('kayuTua',bola(.3,{sisi:18,pipih:.3}),{warna:'#7a4f30'})
    const q=[]
    for(let i=0;i<7;i++){const a=TAU*i/7,l=i?.46:0,y=i?.95:1.2;q.push(T.b(r=>{r.pasang('mainan',tali([[0,0,0],[l*.3*cos(a),y*.5,l*.3*sin(a)],[l*cos(a),y,l*sin(a)]],{r:.018,sisi:6,ruas:10}),{warna:'#c9a23f'});r.di({x:l*cos(a),y,z:l*sin(a),rx:.3*sin(a)*(i?1:0),rz:-.3*cos(a)*(i?1:0)},r=>{for(let k=0;k<6;k++)for(let s=0;s<3;s++)r.pasang('mainan',bola(.042,{sisi:7}),{x:.05*cos(TAU*s/3+k),z:.05*sin(TAU*s/3+k),y:-.05+k*.055,sy:1.5,warna:k%2?'#f0c257':'#e0ac42'});r.pasang('mainan',tabung(.01,.002,.16,{sisi:4,r:0}),{y:.32,warna:'#e0ac42'})})},{y:.12}))}
    T.atur=k=>q.forEach((g,i)=>g.scale.setScalar(kecil(jepit(k*2.2-i*.17))));T.atur(0);T.tiap(w=>q.forEach((g,i)=>{g.rotation.z=.03*sin(w*1.2+i)}))
    return ()=>T.m(1,k=>q.forEach((g,i)=>{g.rotation.z=.1*(1-k)*sin(k*22+i)}),{ease:'rata',utama:true})
  },
  labu(T){
    T.d('kayuTua',bola(.3,{sisi:18,pipih:.25}),{warna:'#a8875c'})
    const g=T.b(r=>{r.pasang('mainan',tali([[0,0,0],[.1,.5,0],[-.05,.95,.05],[.3,1.25,.1]],{r:.05,sisi:8,ruas:20,lancip:.45}),{warna:'#5b9a48'}).pasang('mainan',tali([[0,.7,0],[-.4,.95,.1],[-.7,.85,.2]],{r:.034,sisi:7,ruas:12,lancip:.5}),{warna:'#5b9a48'})
      for(const [x,y,z,s,a,w] of [[.35,1.3,.12,1.15,.2,'#5aa148'],[-.05,1.12,.2,1.05,2.6,'#6cb255'],[-.66,.95,.22,1,3.4,'#5aa148'],[-.3,.75,.3,.85,4,'#7cc063'],[.25,.62,.2,.9,.6,'#6cb255'],[.1,1.42,-.1,.9,1.6,'#7cc063']])for(const [b,p] of [[-.75,.34],[0,.44],[.75,.34]])r.pasang('daun',helai(p,.14,.08,{lipat:.18}),{x,y,z,s,ry:a+b,rx:.3,rz:-.12,warna:w})
      r.pasang('mainan',bubut(lengkungProfil([[0,0],[.17,.04],[.19,.17],[.09,.32],[.07,.42],[0,.45]],16),{sisi:20}),{x:-.36,y:.0,z:.32,warna:'#c9cf6a'}).pasang('mainan',bubut(lengkungProfil([[0,0],[.13,.04],[.14,.13],[.07,.24],[.05,.32],[0,.34]],14),{sisi:18}),{x:.42,y:.02,z:.3,warna:'#a9bf52'});kelopak(r,.16,.98,.2,.07)},{y:.06})
    tumbuh(T,g);T.atur(0)
    return ()=>T.m(1.2,k=>{g.rotation.z=.08*(1-k)*sin(k*20)},{ease:'rata',utama:true})
  },
  peta(T){T.p('kertas',papan(.72,.5,.03,{biji:3,lenting:.05}),{warna:'#f0dfb4'}).p('polos',tali([[-.26,.045,.12],[-.1,.045,-.08],[.08,.045,.06],[.24,.045,-.12]],{r:.012,sisi:5,ruas:16}),{warna:'#b5493d'}).p('mainan',bintang(.06,.02,{r:.003,rebah:true}),{x:.25,y:.035,z:-.12,warna:'#b5493d'}).p('polos',bola(.08,{sisi:12,pipih:.15}),{x:-.1,y:.035,z:.1,warna:'#6fb0c4'});return lompat(T)},
  pelampung(T){for(let i=0;i<8;i++)T.p('mainan',cincin(.26,.09,{busur:TAU/8,sisi:6,ruas:12}),{ry:TAU*i/8,warna:i%2?putih:'#e2553d'});return lompat(T)},
  kain(T){for(let i=0;i<3;i++)T.p('kain',kotak(.56-.03*i,.075,.38-.02*i,{r:.03,ruas:2}),{y:i*.075,ry:.03*(i-1),warna:['#c9a467','#e8d3a4','#b5493d'][i]});return lompat(T)},
  jeruji(T){
    T.p('batu',kotak(2,.24,.3,{r:.03}),{warna:'#8e857a'}).p('batu',kotak(2,.26,.3,{r:.03}),{y:1.42,warna:'#8e857a'})
    for(const x of [-.86,.86])T.p('batu',kotak(.28,1.24,.3,{r:.03}),{x,y:.22,warna:'#9b9185'})
    T.p('polos',kotak(1.5,1.24,.04,{r:0}),{y:.22,z:-.14,warna:'#141a24'})
    const g=T.b(r=>{for(let i=0;i<6;i++)r.pasang('besi',tabung(.032,.032,1.24,{sisi:8}),{x:-.6+i*.24});for(const y of [.35,.85])r.pasang('besi',kotak(1.44,.05,.05,{r:.01}),{y})},{y:.22})
    T.atur=k=>{g.position.y=.22+1.1*k;g.scale.y=1-.75*k}
    return goyang(T,.02)
  },
  lumbung(T){
    T.p('pasir',bubut([[.86,0],[.9,.05],[.84,.7],[.62,1.18],[.3,1.46],[0,1.52]],{sisi:32}),{warna:'#d3a06a'}).p('kayuTua',tabung(.1,.08,.18,{sisi:12}),{y:1.46})
    for(const y of [.32,.68])T.p('pasir',cincin(.87-.05*(y>.5),.03,{sisi:36,ruas:7}),{y,warna:'#e3b88a'})
    T.p('polos',pahat([[-.27,0],[.27,0],[.25,.46],[0,.62],[-.25,.46]],.06,{r:.01}),{z:.85,warna:'#3a2415'}).p('kain',bola(.24,{sisi:14,pipih:.5}),{z:.86,warna:'#e6b94f'})
    T.terima=()=>T.m(.4,k=>{T.isi.scale.setScalar(1+.05*pulang(k))},{utama:true})
    return denyut(T)
  },
  karung(T){T.p('kain',bubut(lengkungProfil([[0,0],[.24,.03],[.29,.22],[.22,.44],[.1,.52],[.16,.62]],20),{sisi:20}),{warna:'#d9bd86'}).p('kain',cincin(.115,.022,{sisi:18,ruas:6}),{y:.49,warna:'#8d5a35'}).p('mainan',bola(.13,{sisi:12,pipih:.5}),{y:.53,warna:'#e6b94f'});return lompat(T)},
  baju(T){
    T.p('kain',pahat([[-.2,.5],[-.12,.54],[0,.47],[.12,.54],[.2,.5],[.5,.3],[.42,.12],[.25,.2],[.29,-.42],[-.29,-.42],[-.25,.2],[-.42,.12],[-.5,.3]],.07,{r:.025,rebah:true}),{warna:'#eadfc4'}).p('kain',kotak(.05,.02,.34,{r:.005}),{y:.065,z:-.3,warna:'#b5493d'})
    for(const s of [-1,1])T.p('kain',kotak(.56,.02,.045,{r:.005}),{y:.065,z:.38-.02*(s>0),warna:'#b5493d'})
    return ()=>T.m(.9,k=>{T.isi.position.y=.35*pulang(k);T.isi.rotation.x=.2*sin(k*TAU)})
  },

  // Ibadah. Robot hanya alat peraga gerakan. Sikapnya ditentukan naskah.
  robot(T){
    const r=buatRobot(T.M,{warna:warnaRobot[(+T.varian||1)-1],aksen:+T.varian===5?'#3f83cf':'#f3b83a',polos:T.polos})
    T.isi.add(r)
    T.sikap=(s,detik)=>detik?r.userData.ke(s,detik):r.userData.atur(s)
    return denyut(T)
  },
  bagian(T){
    // Lapisan air di bagian badan robot yang sedang dibasuh. Letaknya dihitung dari sikap siapwudu robot itu.
    const k=lengkap('siapwudu'),air={warna:'#6cc8ff',bahan:{kaca:[.42,.85],kasar:.04}},titik=[]
    const tetes=(x,y,z,jatuh=.3)=>titik.push([x,y,z,min(jatuh,y)]),sendi=(x,y,z,putar,fn)=>{const g=T.b(()=>{},{x,y,z});putar(g);T.isi.add(g);return fn(g)}
    const anak=(induk,fn,x=0,y=0,z=0,rx=0)=>{const g=T.b(fn,{x,y,z,rx});induk.add(g);g.updateWorldMatrix(true,false);return g}
    const lengan=(i,fn)=>sendi((i?1:-1)*.265,.895,0,g=>putarBahu(g,k,i),g=>{const b=anak(g,fn,0,-.2,0,k.siku[i]*PI/180),p=b.localToWorld(new Vector3(0,-.25,0));tetes(p.x,p.y,p.z)})
    const kaki=i=>sendi((i?1:-1)*.105,.505,0,g=>putarPaha(g,k,i),g=>{const b=anak(g,r=>r.pasang('kaca',kotak(.19,.15,.28,{r:.06,ruas:3}),{y:-.28,z:.035,...air}),0,-.25,0),p=b.localToWorld(new Vector3(0,-.2,.08));tetes(p.x,p.y,p.z)})
    const telapak=r=>r.pasang('kaca',bola(.095,{sisi:16}),{y:-.27,...air})
    ;({
      tangan(){lengan(0,telapak);lengan(1,telapak);T.tanda=titik[0].slice(0,3);T.nomor=[titik[1][0]+.2,titik[1][1],0]},
      mulut(){T.p('kaca',bola(.085,{sisi:16}),{y:1.045,z:.175,sz:.6,sx:1.25,...air});tetes(0,1.08,.24,.14)},
      wajah(){T.p('kaca',kotak(.37,.27,.07,{r:.03,ruas:3}),{y:1.045,z:.165,...air});tetes(-.1,1.06,.24,.1);tetes(.1,1.06,.24,.1);T.nomor=[.38,1.12,0]},
      sikukanan(){lengan(0,r=>r.pasang('kaca',tabung(.085,.09,.3,{sisi:18,r:.04}),{y:-.31,...air}))},
      sikukiri(){lengan(1,r=>r.pasang('kaca',tabung(.085,.09,.3,{sisi:18,r:.04}),{y:-.31,...air}))},
      kepala(){T.p('kaca',kotak(.5,.16,.36,{r:.07,ruas:3}),{y:1.25,...air});tetes(-.22,1.24,.1,.06);tetes(.22,1.24,.1,.06);T.nomor=[-.38,1.36,0]},
      kakikanan(){kaki(0);T.nomor=[titik[0][0]-.26,.1,0]},kakikiri(){kaki(1)}
    })[T.varian]()
    const g=titik.flatMap(([x,y,z,j])=>[0,1,2].map(i=>[T.b(r=>r.pasang('polos',bola(.022,{sisi:7}),{sy:1.5,warna:'#4fb4ea',bahan:{kasar:.15}}),{x,y,z,s:.001}),x+.05*(i-1),y,z,i/3,j]))
    T.tiap(w=>{for(const [b,x,y,z,a,j] of g){const u=(w*.7+a)%1;b.position.set(x,y-u*u*j,z+.02);b.scale.setScalar(kecil(1-u))}})
    return ()=>{for(const [x,y,z] of titik)T.percik(x,y,z,{jumlah:6,sebar:.7,naik:1.1});return T.m(.5,k=>T.isi.scale.setScalar(1+.05*pulang(k)),{utama:true})}
  },
  keran(T){
    T.p('batu',kotak(.5,1.05,.3,{r:.04,ruas:2}),{z:-.22,warna:'#cfd8d6'}).p('batu',bubut([[.28,0],[.36,.06],[.38,.2],[.33,.2],[.3,.1],[0,.08]],{sisi:28}),{z:.24,warna:'#b9c4c3'})
      .p('kuningan',tabung(.05,.05,.3,{sisi:14}).rotateX(PI/2),{y:.82,z:-.1}).p('kuningan',tali([[0,.82,.18],[0,.82,.28],[0,.74,.31],[0,.68,.31]],{r:.045,sisi:10,ruas:10}))
    const putar=T.b(r=>{r.pasang('kuningan',tabung(.03,.03,.1,{sisi:10})).pasang('mainan',kotak(.24,.045,.06,{r:.02,ruas:2}),{y:.09,warna:'#e2553d'})},{y:.86,z:.12})
    const alir=T.b(r=>r.pasang('polos',tabung(.028,.036,.5,{sisi:10,r:0}),{warna:'#58b9ec',bahan:{kasar:.08}}),{y:.18,z:.31}),genang=T.b(r=>r.pasang('polos',tabung(.29,.29,.02,{sisi:26,r:0}),{warna:'#3fa6dd',bahan:{kasar:.08}}),{y:.12,z:.24})
    let buka=1
    T.tiap(w=>{if(buka)alir.scale.set(1+.12*sin(w*21),1,1+.12*cos(w*17))})
    return ()=>{buka=0;return T.m(.7,k=>{putar.rotation.y=PI/2*k;alir.scale.set(kecil(1-k),kecil(1-k*.2),kecil(1-k));genang.scale.y=kecil(1-.5*k)},{utama:true})}
  },
  umpak(T){
    // Lantai rumah dengan lima alas tiang. Tiang pertama di tengah, yang lain di empat sudut. Tempat keenam untuk atap.
    T.p('batu',kotak(2.05,.1,1.35,{r:.03,ruas:2}),{warna:'#b9ad99'}).p('pasir',kotak(1.9,.08,1.2,{r:.03,ruas:2}),{y:.09,warna:'#e0c49a'})
    const q=[[0,0],[-.74,.42],[.74,.42],[-.74,-.42],[.74,-.42]]
    for(const [x,z] of q)T.p('batu',tabung(.16,.19,.06,{sisi:22}),{x,y:.16,z,warna:'#a79a86'})
    T.slot=[...q.map(([x,z])=>[x,.21,z,.926]),[0,1.16,0,1.543]]
    T.terima=()=>T.m(.35,k=>{T.isi.position.y=-.03*pulang(k)},{utama:true})
    return ()=>T.t(.3)
  },
  tiang(T){
    const n=+T.varian||1,w=['#3f83cf','#58ab62','#f3b83a','#e2553d','#8d66cf'][n-1]
    T.p('mainan',tabung(.125,.14,.07,{sisi:22}),{warna:w}).p('kayu',tabung(.085,.1,.8,{sisi:18}),{y:.06}).p('mainan',kotak(.28,.1,.28,{r:.03,ruas:2}),{y:.85,warna:w})
      .p('mainan',cincin(.1,.022,{sisi:22,ruas:7}),{y:.2,warna:w}).p('mainan',cincin(.095,.022,{sisi:22,ruas:7}),{y:.76,warna:w}).p('mainan',tabung(.105,.105,.03,{sisi:22}).rotateX(PI/2),{y:.5,z:.075,warna:'#fff6e4'})
    const a=T.M.angka.tulisan(String(n),{tinggi:.17,warna:'#3a2b20'});a.position.set(0,.5,.112);T.isi.add(a)
    return goyang(T,.05)
  },
  atap(T){
    const l=2.1,d=1.45,t=.56,a=atan2(t,d/2),p=hypot(t,d/2)+.08
    T.p('kayu',pahat([[-d/2+.1,0],[d/2-.1,0],[0,t-.07]],l-.22,{r:.01}).rotateY(PI/2),{x:0,warna:'#e7c695'}).p('kayuTua',kotak(l,.07,.1,{r:.02}),{y:t-.02})
    for(const s of [-1,1])for(let i=0;i<4;i++)T.p('bata',kotak(l,.05,p/4+.05,{r:.015,ruas:2}),{y:t-(i+.5)*(t/4)-.02,z:s*(i+.5)*(d/8),rx:s*a,warna:i%2?'#c9633f':'#b9553a'})
    return goyang(T,.04)
  },
  sajadah(T){
    const s=T.varian==='kecil'?.6:1,w=T.varian==='2'?'#7a3550':'#2c6a5c'
    T.s(r=>r.di({s},r=>{
      r.pasang('kain',kotak(.68,.022,1.5,{r:.008}),{warna:w}).pasang('kain',kotak(.58,.006,1.34,{r:.002}),{y:.021,warna:'#e8cf97'}).pasang('kain',kotak(.53,.006,1.29,{r:.002}),{y:.0245,warna:w})
        .pasang('kain',pahat([[-.2,-.5],[.2,-.5],[.2,.2],[.12,.36],[0,.47],[-.12,.36],[-.2,.2]],.006,{r:.001,rebah:true}).rotateY(PI),{y:.0285,warna:'#d9b873'}).pasang('kain',pahat([[-.165,-.465],[.165,-.465],[.165,.19],[.1,.33],[0,.425],[-.1,.33],[-.165,.19]],.006,{r:.001,rebah:true}).rotateY(PI),{y:.032,warna:'#3f8a74'})
      for(const z of [-1,1])for(let i=0;i<13;i++)r.pasang('kain',kotak(.016,.008,.07,{r:0}),{x:-.3+i*.05,y:.006,z:z*.78,warna:'#e8cf97'})
    }))
    return ()=>T.m(.5,k=>{T.isi.position.y=.1*pulang(k)})
  },
  panahkiblat(T){
    T.p('kayuTua',kotak(.09,1.2,.09,{r:.02})).p('batu',batu(.17,{biji:5,pipih:.6}),{x:.12,z:.05})
    const b=T.b(r=>r.pasang('kayu',pahat([[-.56,-.16],[.3,-.16],[.3,-.28],[.64,0],[.3,.28],[.3,.16],[-.56,.16]],.07,{r:.015}),{warna:'#e3b063'}),{y:.98,z:.07}),h=T.M.angka.tulisan('KIBLAT',{tinggi:.17,warna:'#1f5a4b'})
    h.position.set(-.1,0,.04);b.add(h)
    T.tiap(w=>{b.position.x=.05*sin(w*2.2)})
    return ()=>T.m(.8,k=>{b.position.x=.22*pulang(k)})
  }
}
export const punyaBenda=nama=>!!model[nama]||punyaModel(nama)
/** 'kendi:2' menjadi benda. Yang tidak ada di sini diambil dari koleksi mainan. */
export function buatBenda(M,kode,besar=1,{polos=false}={}){
  const [nama,varian='']=kode.split(':')
  if(!model[nama])return buatMainan(M,nama,{besar:besar*(ukuranMainan[nama]||.8)})
  let t
  const g=rakitMainan(M,nama,T=>{t=T;T.varian=varian;T.polos=polos;return model[nama](T)},{besar})
  Object.assign(g.userData,{tuang:t.tuang,terima:t.terima,ganjal:t.ganjal,sikap:t.sikap,tanda:t.tanda,nomor:t.nomor})
  return g
}
const ukuranMainan={meja:1,keranjang:.8,kurma:.8,kue:.75,cangkir:.8,teko:.7,awan:.75,bulan:.7,apel:.95,buku:.95,bunga:.85,mobil:.75,topi:.8,kunci:.95,lentera:1,rumah:1.05,pohon:1.15}
/** Tempat menaruh benda di atas mainan koleksi. */
export const slotMainan={meja:[[-.22,.84,.1,.9],[.24,.84,.06,.9]],keranjang:[[-.2,.18,.08,.8],[.2,.18,.06,.8],[0,.3,-.1,.8]],alas:null}
const bunyiBenda={palu:'balok',papan:'balok',bahtera:'balok',kendi:'tuang',timba:'tuang',sumurbatu:'timba',zamzam:'mancur',lonceng:'bel',sandal:'balok',tunas:'daun',biji:'plup',tomat:'gerus',palem:'daun',bibit:'daun',labu:'daun',gandum:'daun',roti:'krak',stoples:'gelas',koin:'gelas',peti:'pintu',undian:'balok',gulungan:'kepak',peta:'kepak',tali:'derit',gulungantali:'derit',patok:'derit',kapallayar:'perahu',perahukayu:'perahu',belahan:'mancur',kirbat:'tuang',kantong:'taruh',jeruji:'derit',pelita:'klik',obor:'semprot',api:'semprot',papannama:'balok',nampan:'taruh',kain:'kepak',baju:'kepak',rumahtanah:'pintu',lumbung:'taruh',karung:'taruh',jimat:'gelas',robot:'pegas',bagian:'tuang',keran:'pintu',umpak:'balok',tiang:'balok',atap:'balok',sajadah:'kepak',panahkiblat:'balok'}
/** Bunyi pendek satu benda. Yang tidak terdaftar memakai bunyi mainannya atau bunyi taruh. */
export const bunyiUntuk=kode=>{const n=kode.split(':')[0];return bunyiBenda[n]||bunyiMainan[n]||'taruh'}
