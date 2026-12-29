// Kelas 4 · Observatorium di Atas Awan. Teras batu putih berdiri di atas lautan awan, dengan kubah biru dan kuningan.
import * as m from './mini.mjs'
import {tempat} from './tata.mjs'
import {buatAwan} from './angkasa.mjs'
import {lautAwan} from '../mesin/cuaca.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,cincin,tali,kubah,TAU}=m
const {PI,sin,cos}=Math

const putih='#f6f3ea',biru='#3f6fc0',emas='#ffc65a'
/** Teras bundar di atas pilar yang masuk ke awan. Lingkaran kuningan di lantainya menandai tengahnya. */
function teras(T,{r=1.85,y=.42,x=0,z=0}={}){
  T.di({x,z},q=>{
    q.pasang('marmer',tabung(r,r*.97,.26,{sisi:34,r:.05}),{y:y-.26,warna:putih})
    q.pasang('kuningan',cincin(r*.985,.05,{sisi:40,ruas:5}),{y:y-.2})
    q.pasang('batu',bubut([[0,-2.2],[r*.34,-1.5],[r*.62,-.5],[r*.86,0]],{sisi:22}),{y:y-.24,warna:'#c4c3cf'})
    q.pasang('marmer',tabung(r*.82,r*.82,.03,{sisi:32,r:0}),{y,warna:'#c9cfe8'})
    q.pasang('kuningan',cincin(r*.82,.022,{sisi:36,ruas:4}),{y:y+.02})
  })
}
/** Jembatan batu yang melengkung dari teras tengah ke satu tempat. */
function jembatan(R,[x0,z0],[x1,z1],y=.36){
  const p=Math.hypot(x1-x0,z1-z0),n=5
  R.di({x:x0,z:z0,y,ry:-Math.atan2(z1-z0,x1-x0)},r=>{
    for(let i=0;i<n;i++){const u=(i+.5)/n;r.pasang('marmer',balok(p/n+.03,.13,.68,{serat:'z',r:.02}),{x:p*u,y:.24*sin(PI*u)-.09,rz:.24*PI*cos(PI*u)/p,warna:'#e6e6f4'})}
    for(const s of [-1,1])r.pasang('kuningan',tali([[0,.2,s*.31],[p/2,.46,s*.31],[p,.2,s*.31]],{r:.032,sisi:5,ruas:8}))
  })
}
const pagar=(R,{r=1.6,dari=0,ke=PI,n=9,y=.42})=>{
  for(let i=0;i<=n;i++){const a=dari+(ke-dari)*i/n;R.pasang('marmer',bubut([[.07,0],[.1,.12],[.05,.2],[.08,.32],[.06,.42]],{sisi:8}),{x:r*cos(a),z:-r*sin(a),y,warna:putih})}
  R.pasang('marmer',cincin(r,.055,{sisi:n*3,ruas:5,busur:ke-dari}),{y:y+.4,ry:dari,warna:putih})
}
const semak=(R,x,z,s=.3,y=.42,b=1)=>R.di({x,z,y,s},r=>r.pasang('rumput',m.batu(1,{biji:b,rincian:1,pipih:.9,kasar:.25}),{y:-.2,warna:b%2?'#7fa850':'#94b85e',bahan:{lapuk:[0,0,0,0],skala:.7}}))

export default {
  latar:{gelap:'#0b1238',dalam:'#3f4fa6',nebula:['#8f7fe6','#5fb0e6']},
  udara:'#cfe2ff',rona:'malam',badan:{jenis:'gas',warna:['#8fa4dc','#dfe8ff','#ffffff'],biji:6,pita:5},
  bahan:{genteng:{lapuk:[0,.1,0,.4]},marmer:{lapuk:[0,.1,0,.3]},batu:{lapuk:[0,.1,0,.4]}},
  tumpahan:{warna:'#ffffff',kuat:.9,panjang:2.2},ombak:false,kabut:'#5866b4',
  bulan:{warna:'#e6e0ee',jari:.75},pijak:.42,serbuk:['#ffe2a8','#ffffff','#cfe2ff'],
  dasar(R,{M,p}){
    p.grup.add(lautAwan(M,{y:-.82,tinggi:1.4,skala:.062,jauh:10.4,terang:'#dfe4fb',teduh:'#4f62bd',laju:.5}).mesh)
    p.grup.add(buatAwan(M,{letak:[[-7.7,.1,-2.6,1.9],[7.8,.1,-2.2,1.8],[-1.2,.1,-7.3,2.2],[8,0,3,1.7],[-8,0,3,1.7],[2.8,.1,-7.4,1.7],[-4.4,-.05,5.9,1.7],[4.7,-.05,6,1.6],[.3,-.35,7.7,1.2],[-7.2,0,.2,1.1],[7.4,0,.5,1.1],[-2.6,-.1,3.4,.9],[2.9,-.1,2.6,.8]],warna:['#fbf6ff','#bcc8f2','#6476cc'],laju:.14}).mesh)
    // Teras tengah dengan bola langit kuningan. Jembatan pendek menuju tiap tempat.
    teras(R,{r:1.35,y:.3,z:.35})
    R.di({y:.3,z:.35},r=>{
      m.pilarMini(r,{t:.62,r:.2})
      r.gerak(q=>{
        for(const [rx,rz,j] of [[0,0,.62],[1.2,0,.56],[1.2,1.05,.56]])q.pasang('kuningan',cincin(j,.04,{sisi:26,ruas:5}),{rx,rz,y:-.04})
        q.pasang('polos',bola(.24,{sisi:14}),{y:-.24,warna:'#6fa8f0',bahan:{kasar:.3}})
      },(g,t)=>{g.position.y=1.22;g.rotation.y=t*.3})
    })
    for(const {bangunan:[x,z]} of tempat[4]){const d=Math.hypot(x,z-.35),a=[x/d,(z-.35)/d];jembatan(R,[a[0]*1.28,.35+a[1]*1.28],[a[0]*(d-1.8),.35+a[1]*(d-1.8)])}
  },
  tempat:[
    // 1 Lift: rangka empat tiang dengan kereta lift yang naik turun.
    T=>{
      teras(T)
      T.di({y:.42,z:-.35},r=>{
        for(const x of [-.55,.55])for(const z of [-.45,.45])r.pasang('kuningan',balok(.11,1.75,.11,{serat:'y',r:.02}),{x,z})
        r.pasang('marmer',balok(1.42,.16,1.22),{y:1.72,warna:putih});r.pasang('genteng',kubah(.52,.42,{gembung:.2,sisi:18}),{y:1.86,warna:biru})
        for(const [x,s] of [[-1.1,.62],[1.12,.95]]){r.pasang('marmer',balok(.62,s,.75),{x,warna:putih});r.pasang('kuningan',balok(.68,.08,.8),{x,y:s})}
        m.roda(r,{r:.24,gigi:9,tebal:.08,x:.3,y:1.98,z:.56})
        r.gerak(q=>{
          q.pasang('cat',balok(.84,.76,.7),{warna:biru});q.pasang('kuningan',balok(.9,.08,.76),{y:.74})
          q.pasang('kain',balok(.5,.4,.05,{r:.01}),{y:.2,z:.35,warna:'#ffe6a8'})
        },(g,t)=>{g.position.y=.1+.42*(.5-.5*cos(t*.55))})
      })
      for(const s of [-1,1])semak(T,s*1.35,.62,.27,.42,s+3)
    },
    // 2 Mesin Hitung: lemari putih penuh roda gigi dan jendela angka.
    T=>{
      teras(T,{r:1.95})
      T.di({y:.42,z:-.5},r=>{
        r.pasang('marmer',balok(2.5,1.75,1,{r:.06}),{warna:putih});r.pasang('kayu',balok(2.7,.2,1.2),{warna:'#a5683c'});r.pasang('kayu',balok(2.7,.18,1.2),{y:1.72,warna:'#a5683c'})
        r.pasang('kayuGelap',balok(2.1,.42,.08),{y:1.18,z:.5})
        for(let i=0;i<4;i++)r.pasang('lampu',balok(.36,.28,.06,{r:.02}),{x:-.72+.48*i,y:1.25,z:.54,warna:'#ffe6a8'})
        for(const [x,j,w] of [[-.72,.42,0],[.05,.32,1],[.72,.46,0]])r.gerak(q=>m.roda(q,{r:j,gigi:w?9:12,tebal:.1,bahan:w?'tembaga':'kuningan'}),(g,t)=>{g.position.set(x,.62,.56);g.rotation.z=(w?-1.3:1)*t*.4})
        m.pipaMini(r,[[1.2,1.8,-.2],[1.45,2.3,-.2],[1.5,1.2,.1],[1.42,.2,.3]],{r:.07})
        r.pasang('kuningan',tabung(.16,.24,.42,{sisi:12}),{x:-.8,y:1.88});r.pasang('lampu',bola(.15,{sisi:10}),{x:-.8,y:2.26})
      })
    },
    // 3 Roda Kembar: dua roda gigi besar yang bertemu.
    T=>{
      teras(T,{r:1.95})
      T.di({y:.42,z:-.55},r=>{
        for(const [x,h,k] of [[-.72,1.62,.62],[1.12,1.02,.44]])for(const z of [-.22,.38]){
          for(const s of [-1,1])r.pasang('marmer',tali([[x+s*k,0,z],[x,h,z]],{r:.085,sisi:7,ruas:2}),{warna:putih})
          r.pasang('kuningan',bola(.13,{sisi:9}),{x,y:h-.13,z})
        }
        r.gerak(q=>{m.roda(q,{r:1.28,gigi:18,tebal:.22});q.pasang('polos',bola(.17,{sisi:10}),{y:-.17,z:.12,warna:'#e0605a'})},(g,t)=>{g.position.set(-.72,1.62,.08);g.rotation.z=t*.24})
        r.gerak(q=>{m.roda(q,{r:.86,gigi:12,tebal:.22,bahan:'tembaga'});q.pasang('polos',bola(.14,{sisi:10}),{y:-.14,z:.12,warna:biru})},(g,t)=>{g.position.set(1.12,1.02,.08);g.rotation.z=-t*.36-.13})
      })
      for(const s of [-1,1])m.tiangMini(T,{x:s*1.5,z:.7,y:.42,t:.6,s:.75})
    },
    // 4 Jendela: lengkung raksasa berpetak kaca warna. Warnanya tetap terbaca saat cahaya datang dari baliknya.
    (T,{nyala})=>{
      teras(T,{r:1.95})
      T.di({y:.42,z:-.5},r=>{
        r.pasang('marmer',m.lengkungan(1.75,2.72,.5,{bingkai:.3,r:.03}),{warna:putih})
        r.pasang('kuningan',m.lengkungan(1.7,2.66,.56,{bingkai:.07,r:0}))
        const w=['#ffcf52','#58b4ff','#ff8a6a','#6fd08a'],kaca={kasar:.15,pancar:'#ffd9a0',terang:nyala?.42:0}
        for(let i=0;i<3;i++)for(let j=0;j<4;j++)r.pasang('polos',balok(.5,.52,.07,{r:.01}),{x:-.56+.56*i,y:.06+.58*j,warna:w[(i+j*2)%4],bahan:kaca})
        r.pasang('lampu',pahat([[-.82,0],[.82,0],[.5,.42],[0,.72],[-.5,.42]],.06,{r:0}),{y:2.38,z:-.02,warna:'#ffe6a8'})
        r.pasang('kuningan',bintang(.24,.07,{r:0}),{y:3.5,z:.05})
        for(const s of [-1,1])m.pilarMini(r,{x:s*1.5,t:1.7,r:.15,z:.1})
      })
      semak(T,-1.45,.6,.26,.42,3);semak(T,1.45,.6,.26,.42,4)
    },
    // 5 Teras: taman bertingkat dengan pagar batu.
    T=>{
      teras(T,{r:2.05})
      pagar(T,{r:1.82,dari:-.35,ke:PI+.35,n:13})
      T.pasang('marmer',balok(2,.3,1.15),{y:.42,z:-.6,warna:putih});T.pasang('rumput',balok(1.78,.1,.95),{y:.7,z:-.6,warna:'#94b85e',bahan:{lapuk:[0,0,0,0],skala:.7}})
      m.pohonMini(T,{x:-.5,z:-.65,y:.76,s:1.15,biji:4});m.pohonMini(T,{x:.55,z:-.6,y:.76,s:.85,biji:2,warna:'#a9c46a'})
      for(let i=0;i<4;i++)T.pasang('mainan',bola(.1,{sisi:7}),{x:-.75+.5*i,z:-.2,y:.78,warna:['#e0605a',emas,'#f6f3ea','#c58ae0'][i]})
      T.pasang('marmer',balok(.9,.1,.36),{x:0,z:.62,y:.72,warna:putih});for(const s of [-1,1])T.pasang('marmer',balok(.14,.32,.3),{x:s*.3,z:.62,y:.42,warna:putih})
      m.tiangMini(T,{x:1.42,z:.35,y:.42,t:.85,s:.85});m.tiangMini(T,{x:-1.42,z:.35,y:.42,t:.85,s:.85})
    },
    // 6 Teleskop: kubah biru terbuka dengan teropong kuningan.
    T=>{
      teras(T,{r:2})
      T.di({y:.42,z:-.35},r=>{
        r.pasang('marmer',tabung(1.22,1.16,.95,{sisi:26,r:.05}),{warna:putih});r.pasang('kuningan',cincin(1.18,.06,{sisi:30,ruas:5}),{y:.94})
        r.pasang('genteng',bubut([[1.15,0],[1.1,.4],[.88,.76],[.52,1],[0,1.1]],{sisi:26,mulai:.62,busur:TAU-1.24}),{y:1,warna:biru})
        r.pasang('kayuGelap',bubut([[1.1,.02],[1.05,.38],[.84,.72],[.5,.95],[0,1.04]],{sisi:22}),{y:.99,s:.97,warna:'#2a2540'})
        m.pintu(r,{y:.04,z:1.18,l:.44,t:.7,warna:biru});for(const s of [-1,1])m.jendela(r,{x:s*.82,z:.86,y:.32,l:.22,t:.36,ry:s*.76})
        r.di({y:1.42,z:.35,rx:-.72,ry:.42},q=>{
          q.pasang('kuningan',tabung(.3,.3,.9,{sisi:16,r:.02}).rotateX(PI/2),{z:-.3});q.pasang('kuningan',tabung(.38,.4,.62,{sisi:16,r:.02}).rotateX(PI/2),{z:.55})
          q.pasang('tembaga',cincin(.4,.05,{sisi:18,ruas:5}).rotateX(PI/2),{z:1.17,y:-.05});q.pasang('polos',bola(.34,{sisi:16}),{z:1.13,y:-.34,sz:.35,warna:'#8fd0ff',bahan:{kasar:.12,pancar:'#3f7fff',terang:.5}})
        })
      })
      semak(T,-1.5,.35,.3,.42,5);semak(T,1.5,.35,.3,.42,6)
    }
  ]
}
