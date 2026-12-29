// Kelas 5 · Kincir di Planet Hujan. Awan tembaga menurunkan hujan ke laut hijau, dan pipa membawanya ke kincir dan tangki.
import * as m from './mini.mjs'
import {buatAwan,buatHujanMini} from './angkasa.mjs'
const {balok,tabung,bubut,bola,bintang,cincin,tali,kubah,TAU}=m
const {PI,sin,cos,abs}=Math

const bata='#c9764e',air='#6fe0e6',papan='#a9713f'
const pulau=(T,o={})=>m.pulauMini(T,{r:1.95,t:.42,dalam:1.5,atas:'batu',warna:'#b08a70',tebing:'batuKarang',warnaTebing:'#8a5c4c',gelombang:.18,sisi:26,cincinan:7,...o})
/** Air yang mengalir atau tertampung: bening kehijauan dan sedikit berpijar supaya terbaca dari jauh. */
const alir=(R,g,o={})=>R.pasang('polos',g,{...o,warna:o.warna||air,bahan:{kasar:.1,pancar:'#1f8fa0',terang:.5}})

export default {
  latar:{gelap:'#120f2c',dalam:'#5c3354',nebula:['#e08a4c','#3f9fae']},
  udara:'#ffc58e',rona:'malam',badan:{jenis:'gas',warna:['#7e4030','#d98a50','#f9d7a8'],biji:3,pita:6},
  air:{jenis:'air',dangkal:'#4fc4b4',dalam:'#12506a',buih:'#fff0dc',ombak:1.4,jernih:1.2,arus:[.4,.5]},
  ombak:{laguna:'#3fc0b4',garis:'#dffff2'},tumpahan:{warna:'#ffe2c2'},kabut:'#6a4a68',
  bahan:{batu:{lapuk:[.3,.15,1,.5]},batuKarang:{lapuk:[.35,.15,1,.4]},genteng:{lapuk:[.12,.15,0,.5]},bata:{lapuk:[.25,.15,1,.5]}},
  bulan:{warna:'#f0cfa8'},pijak:.12,serbuk:['#ffe2a8','#ffb36b','#bff2ff'],
  dasar(R,{M,p}){
    const awan=[[-7.3,3.7,-4.3,1.5],[-.7,5,-8,1.9],[7.5,3.9,-4,1.6],[3.6,4.6,-7.4,1.3]]
    p.grup.add(buatAwan(M,{letak:[...awan,[-8.6,.35,2.4,1.5],[8.7,.35,2.8,1.4],[-4.6,.1,7.6,1.2],[5.4,.1,7.3,1.2]],warna:['#ffcf9a','#d98a52','#6e3a3e'],laju:.15}).mesh)
    p.grup.add(buatHujanMini(M,{awan:awan.map(([x,y,z,j])=>[x,y-.4,z,j*1.05])}).mesh)
    // Pipa besar menghubungkan enam tempat, setengah terendam, dengan roda keran di beberapa sambungan.
    const t=[[-4.3,1.7],[-4.2,-.5],[-1.6,-2.2],[2.6,-1.6],[4.2,.2],[2.4,2.1]]
    R.pasang('tembaga',tali([...t,t[0]].map(([x,z],i)=>[x,.16+.1*(i%2),z]),{r:.15,sisi:9,ruas:64}))
    for(const [i,[x,z]] of t.entries()){
      R.pasang('kuningan',tabung(.24,.24,.16,{sisi:12}),{x,z,y:.1+.1*(i%2)})
      if(i%2){R.pasang('besi',tabung(.035,.035,.5,{sisi:6,r:0}),{x,z,y:.3});R.pasang('cat',cincin(.22,.045,{sisi:16,ruas:6}),{x,z,y:.76,warna:'#d4553f'})}
    }
    m.batuanMini(R,{x:-.4,z:.6,jumlah:4,sebar:.6,besar:.42,biji:5,warna:'#8f7464'});m.batuanMini(R,{x:-6.7,z:5,jumlah:3,sebar:.5,besar:.4,biji:7,warna:'#8f7464'});m.batuanMini(R,{x:6.9,z:4.9,jumlah:3,sebar:.5,besar:.4,biji:9,warna:'#8f7464'})
  },
  tempat:[
    // 1 Pintu Air: dua pilar bata, daun pintu yang naik turun, dan air yang lolos di bawahnya.
    T=>{
      pulau(T,{biji:4})
      T.di({y:.4,z:-.4},r=>{
        for(const s of [-1,1]){r.pasang('bata',balok(.66,1.45,1.05,{r:.05}),{x:s*1.12,warna:bata});r.pasang('batu',balok(.8,.15,1.2),{x:s*1.12,y:1.42,warna:'#c2ab98'});m.lenteraMini(r,{x:s*1.12,y:1.56,s:.8})}
        r.pasang('kayuGelap',balok(1.75,.18,.3),{y:1.42})
        r.gerak(q=>{
          for(let i=0;i<4;i++)q.pasang('cat',balok(.37,1.02,.14,{serat:'y'}),{x:-.58+.385*i,warna:i%2?'#2f8f96':'#37a3a8'})
          for(const y of [.14,.74])q.pasang('besi',balok(1.54,.12,.2),{y})
          q.pasang('besi',balok(.09,.9,.09),{y:1})
        },(g,t)=>{g.position.y=.12+.36*(.5-.5*cos(t*.6))})
        alir(r,balok(1.52,.12,2.1,{r:.03}),{z:.62,y:-.02});alir(r,balok(1.52,.5,.6,{r:.03}),{z:-.7,y:0})
        r.pasang('cat',cincin(.3,.055,{sisi:18,ruas:6}).rotateX(PI/2),{x:1.12,y:.7,z:.62,warna:'#d4553f'})
      })
    },
    // 2 Dua Pompa: dua silinder berbeda besar, engkolnya naik turun bergantian.
    T=>{
      pulau(T,{r:2,biji:9})
      const pompa=(x,j,h,w,f)=>T.di({x,z:-.5,y:.4},r=>{
        r.pasang('batu',tabung(j*1.35,j*1.3,.2,{sisi:18}),{warna:'#b59d8a'})
        r.pasang('tembaga',tabung(j,j,h,{sisi:20}),{y:.16});r.pasang('cat',tabung(j*1.03,j*1.03,h*.3,{sisi:20,r:.01}),{y:.16+h*.34,warna:w})
        for(const y of [.2,h+.06])r.pasang('kuningan',cincin(j*1.02,.07,{sisi:20,ruas:6}),{y})
        r.pasang('tembaga',tali([[0,h*.75,j*.8],[0,h*.75,j+.42],[0,h*.4,j+.5]],{r:.12,sisi:8,ruas:8}))
        alir(r,tabung(.07,.09,h*.4+.2,{sisi:7,r:0}),{y:.02,z:j+.5})
        r.gerak(q=>{q.pasang('besi',tabung(.08,.08,.95,{sisi:8,r:0}));q.pasang('kuningan',tabung(j*.6,j*.6,.14,{sisi:16}),{y:.9});q.pasang('polos',bola(.13,{sisi:9}),{y:1.02,warna:'#d4553f'})},(g,t)=>{g.position.y=h-.45+.34*(.5+.5*sin(t*1.5+f))})
      })
      pompa(-.82,.62,1.5,'#2f8f96',0);pompa(.95,.42,1.02,'#e0a03c',PI)
      T.di({y:.36,z:.72},r=>{r.pasang('batu',balok(2.7,.24,.6),{x:.02,warna:'#b59d8a'});alir(r,balok(2.4,.06,.4,{r:.02}),{x:.02,y:.2})})
    },
    // 3 Kincir air besar di antara dua rangka kayu, digerakkan talang di atasnya.
    T=>{
      pulau(T,{r:2.05,biji:12})
      T.lampuUtama([-1.5,3.4,.3],1.1)
      T.di({y:.36,z:-.45},r=>{
        for(const z of [-.66,.66])for(const s of [-1,1])r.pasang('kayuGelap',tali([[s*1.02,0,z],[0,2.02,z]],{r:.1,sisi:6,ruas:2}))
        r.gerak(q=>{
          for(const z of [-.38,.38]){
            q.pasang('kayu',cincin(1.62,.09,{sisi:32,ruas:6}).rotateX(PI/2),{z,y:-.09,warna:papan});q.pasang('kayu',cincin(1.16,.06,{sisi:28,ruas:5}).rotateX(PI/2),{z,y:-.06,warna:papan})
            for(let i=0;i<4;i++)q.pasang('kayu',balok(.12,3.1,.1,{serat:'y'}),{z,rz:PI*i/4,x:1.55*sin(PI*i/4),y:-1.55*cos(PI*i/4),warna:papan})
          }
          for(let i=0;i<12;i++){const a=TAU*i/12;q.pasang('kayuMuda',balok(.62,.08,.86,{serat:'z'}),{rz:a+PI/2,x:-1.44*sin(a),y:1.44*cos(a)})}
          q.pasang('kuningan',tabung(.2,.2,1.7,{sisi:12}).rotateX(PI/2),{z:-.85})
        },(g,t)=>{g.position.y=2.02;g.rotation.z=-t*.45})
        // Talang membawa air ke puncak kincir.
        r.pasang('kayu',balok(1.8,.1,.62),{x:-1.05,y:3.92,rz:-.05,warna:papan});for(const z of [-.3,.3])r.pasang('kayu',balok(1.8,.26,.08),{x:-1.05,y:3.94,z,rz:-.05,warna:papan})
        alir(r,balok(1.78,.1,.46,{r:.02}),{x:-1.02,y:4.02,rz:-.05});alir(r,tali([[-.16,4.02,0],[.12,3.92,0],[.2,3.62,0]],{r:.17,sisi:8,ruas:5}))
        r.pasang('kayuGelap',balok(.16,3.95,.16,{serat:'y'}),{x:-1.82});m.lenteraMini(r,{x:-1.82,y:4.05,s:.85})
      })
    },
    // 4 Ruang Mesin: rumah bata dengan cerobong tembaga dan roda gigi di dindingnya.
    T=>{
      pulau(T,{r:2.05,biji:15})
      T.di({y:.38,z:-.6},r=>{
        r.pasang('bata',balok(2.5,1.4,1.35,{r:.05}),{warna:bata});r.pasang('batu',balok(2.7,.18,1.55),{warna:'#b59d8a'})
        m.atapPelana(r,{l:1.4,d:2.45,h:.62,y:1.38,ry:PI/2,warna:'#2f7f8c',dinding:'bata',warnaDinding:bata,lebih:.14})
        r.pasang('tembaga',bubut([[.26,0],[.22,1.25],[.34,1.45],[.34,1.55],[0,1.55]],{sisi:14}),{x:.78,y:1.5,z:-.2});r.pasang('kuningan',cincin(.25,.04,{sisi:14,ruas:5}),{x:.78,y:2.2,z:-.2})
        m.pintu(r,{x:.72,y:.12,z:.7,l:.5,t:.82,warna:'#7a4630'});m.jendela(r,{x:.08,y:.56,z:.7,l:.32,t:.4})
        r.gerak(q=>m.roda(q,{r:.52,gigi:12,tebal:.14}),(g,t)=>{g.position.set(-.72,.86,.76);g.rotation.z=t*.5})
        r.gerak(q=>m.roda(q,{r:.3,gigi:8,tebal:.14,bahan:'tembaga'}),(g,t)=>{g.position.set(-1.12,.2,.78);g.rotation.z=-t*.75+.2})
        m.pipaMini(r,[[1.3,1.1,.2],[1.65,1.1,.2],[1.66,.2,.6]],{r:.1})
      })
    },
    // 5 Tangki: silinder kaca berisi air dengan garis ukur di depannya.
    T=>{
      pulau(T,{r:2,biji:21})
      T.di({y:.4,z:-.4},r=>{
        r.pasang('batu',tabung(1.36,1.3,.24,{sisi:24}),{warna:'#b59d8a'});r.pasang('kuningan',cincin(1.18,.09,{sisi:28,ruas:6}),{y:.22})
        alir(r,tabung(1.08,1.08,1.5,{sisi:28,r:.02}),{y:.24});r.pasang('polos',tabung(1.1,1.1,.72,{sisi:28,r:.02}),{y:1.74,warna:'#dff3f0',bahan:{kasar:.12}})
        for(let i=0;i<6;i++){const a=TAU*(i+.5)/6;r.pasang('kuningan',balok(.12,2.3,.12,{serat:'y'}),{x:1.13*cos(a),z:1.13*sin(a),y:.22})}
        r.pasang('tembaga',bubut([[1.26,0],[1.2,.12],[.62,.5],[.16,.62],[.16,.8],[0,.8]],{sisi:26}),{y:2.44});r.pasang('kuningan',cincin(1.2,.07,{sisi:28,ruas:6}),{y:2.42})
        // Garis ukur: sepuluh tingkat, seperti persen yang dihitung anak di bab ini.
        for(let i=0;i<6;i++)r.pasang('kayuGelap',balok(i%5?.26:.42,.06,.05,{r:.01}),{x:-.1+(i%5?0:.06),y:.42+.38*i,z:1.1})
        r.pasang('lampu',balok(.13,2,.07,{r:.02}),{x:.26,y:.34,z:1.08,warna:'#8ff0f0'})
      })
      m.pipaMini(T,[[-1.1,.62,.1],[-1.62,.7,.2],[-1.66,1.7,.1],[-1.3,2.4,-.2]],{r:.1});m.tiangMini(T,{x:1.6,z:.45,y:.38,t:.8,s:.8})
    },
    // 6 Menara Air: tong kayu tinggi di atas empat kaki.
    T=>{
      pulau(T,{r:2,biji:26})
      T.lampuUtama([0,3.2,.1],1.6)
      T.di({y:.4,z:-.4},r=>{
        for(const x of [-.68,.68])for(const z of [-.55,.55])r.pasang('kayuGelap',tali([[x*1.25,0,z*1.25],[x*.85,1.5,z*.85]],{r:.09,sisi:6,ruas:2}))
        for(const y of [.55,1.05])for(const z of [-.62,.62])r.pasang('kayuGelap',balok(1.45,.1,.1),{y,z})
        r.pasang('kayu',tabung(1.02,1.02,.16,{sisi:20}),{y:1.46,warna:papan})
        r.pasang('kayu',bubut([[.9,0],[.98,.5],[.9,1.05]],{sisi:16}),{y:1.6,warna:'#c08450'});for(const y of [1.78,2.42])r.pasang('besi',cincin(.95,.045,{sisi:24,ruas:5}),{y})
        r.pasang('genteng',bubut([[1.16,0],[1.06,.08],[.06,.78],[0,.8]],{sisi:18}),{y:2.62,warna:'#2f7f8c'});r.pasang('lampu',bola(.15,{sisi:10}),{y:3.36})
        r.pasang('tembaga',tali([[0,1.5,.3],[0,.75,.36],[0,.55,.75],[0,.3,.85]],{r:.12,sisi:8,ruas:10}));alir(r,tabung(.07,.1,.32,{sisi:7,r:0}),{y:0,z:.86})
        r.pasang('kayu',tabung(.4,.34,.34,{sisi:14}),{z:1.2,warna:papan});alir(r,tabung(.33,.33,.04,{sisi:14,r:0}),{z:1.2,y:.31})
        m.jendela(r,{y:1.94,z:.95,l:.26,t:.32})
      })
      m.kratMini(T,{x:-1.4,z:.5,y:.38,s:.48,ry:.3})
    }
  ]
}
