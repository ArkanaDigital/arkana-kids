// Kelas 3 · Bengkel Prisma. Asteroid safir yang mukanya sebening kaca, rumpun kristal, dan bengkel lensa.
import * as m from './mini.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,cincin,tali,kristal,TAU}=m
const {PI,sin,cos}=Math

const ungu='#7a5cc8',safir='#3f74e0',langit='#8fd2ff',emas='#ffc65a'
const batu=(T,o={})=>m.pulauMini(T,{r:1.9,t:.4,dalam:1.6,atas:'batu',warna:'#6d7fc0',tebing:'batuKarang',warnaTebing:'#4a5aa6',gelombang:.24,sisi:26,cincinan:7,...o})
/** Prisma segitiga bening berwarna. */
const prisma=(R,{s=.4,p=.5,warna=safir,...letak}={})=>R.pasang('polos',pahat([[-s/2,0],[s/2,0],[0,s*.9]],p,{r:0}),{...letak,warna,bahan:{kasar:.12,pancar:'#3f7fff',terang:.42}})
/** Lensa cembung berbingkai kuningan, menghadap +z. Kacanya biru bening, cahayanya berkumpul di tengah. */
const lensa=(R,{r=.6,...letak}={})=>R.di(letak,q=>{
  q.pasang('kuningan',cincin(r,r*.13,{sisi:28,ruas:7}).rotateX(PI/2),{y:-r*.13})
  q.pasang('polos',bola(r*.97,{sisi:24}),{y:-r*.97,sz:.24,warna:'#8fd4ff',bahan:{kasar:.08,pancar:'#3f7fff',terang:.55}})
  q.pasang('lampu',bola(r*.4,{sisi:16}),{y:-r*.4,z:r*.16,sz:.4,warna:'#fff0cc'})
})
const berkas=(R,w,o)=>R.pasang('polos',balok(1.25,.08,.1,{r:.02}),{...o,warna:w,bahan:{pancar:w,terang:.75}})

export default {
  latar:{gelap:'#070a30',dalam:'#2a2a8a',nebula:['#6a5cf0','#a45cd0']},
  udara:'#8fb4ff',rona:'malam',badan:{jenis:'kristal',warna:['#1a2a78','#3f6fe6','#a5dcff'],biji:4},
  lampuKota:{lampu:'#9fd8ff'},
  air:{jenis:'es',dangkal:'#4a74e6',dalam:'#17227c',buih:'#7fa2ff',ombak:1,jernih:1.2},
  bahan:{batu:{lapuk:[0,.1,0,.6]},batuKarang:{lapuk:[0,.1,0,.5]},bata:{lapuk:[0,.1,0,.5]},genteng:{lapuk:[0,.1,0,.4]}},
  ombak:{laguna:'#4f86ff',garis:'#a9dcff',jalin:.8,ubin:6.5,kuat:.7},tumpahan:{warna:'#a9c8ff',kuat:.5},
  bulan:{warna:'#c9c4ea'},pijak:.12,serbuk:['#bfe6ff','#d6b8ff','#ffe2a8'],
  dasar(R){
    // Kristal besar di tepi asteroid memberi siluet yang berbeda dari planet lain.
    for(const [x,z,s,b,j] of [[-7.6,-2.6,1.7,1,5],[7.4,-3.4,1.9,2,5],[-.4,-7.4,2.3,3,6],[-7.9,2,1.2,4,4],[8,2.2,1.4,5,4],[-3.7,-6.6,1.5,6,4],[3.4,-7,1.3,7,4],[.3,.2,.85,8,4],[-3.4,6.5,.8,9,3],[4.6,6.2,.9,10,3]])m.kristalMini(R,{x,z,y:-.05,jumlah:j,sebar:.75*s*.7,besar:s,biji:b,warna:[safir,'#6fb4ff',ungu]})
    for(const [x,z,b] of [[-2.2,.9,2],[2.4,.2,5],[-6.2,4.6,7],[6.7,4.8,3]])m.batuanMini(R,{x,z,jumlah:3,sebar:.5,besar:.36,biji:b,warna:'#5f70b8'})
  },
  tempat:[
    // 1 Rak Prisma: rak kayu tiga tingkat dengan prisma berjajar.
    T=>{
      batu(T,{r:1.85,biji:4})
      T.di({y:.38,z:-.4},r=>{
        for(const x of [-1.2,1.2])r.pasang('kayuGelap',balok(.14,2,.6,{serat:'y'}),{x})
        for(let j=0;j<3;j++)r.pasang('kayu',balok(2.5,.1,.62),{y:.06+.64*j,warna:'#b9824c'})
        r.pasang('kayuGelap',balok(2.7,.14,.72),{y:1.94})
        const w=[safir,emas,'#e0605a','#54b98a',ungu,langit]
        for(let j=0;j<3;j++)for(let i=0;i<5;i++)prisma(r,{x:-.92+.46*i,y:.16+.64*j,z:.05,s:.38,p:.34,warna:w[(i+j*2)%6]})
      })
      prisma(T,{x:-.95,z:.72,y:.38,s:.5,p:.46,ry:.5,warna:emas});prisma(T,{x:1.05,z:.62,y:.38,s:.42,p:.5,ry:-.6,warna:'#e0605a'})
      m.tiangMini(T,{x:1.5,z:.1,y:.36,t:.95,s:.85})
    },
    // 2 Pemoles: roda gerinda besar dan permata di dudukannya.
    T=>{
      batu(T,{r:2,biji:9})
      T.pasang('besi',balok(1.7,.22,1.05),{y:.38,z:-.4})
      for(const z of [-.78,.02])for(const s of [-1,1])T.pasang('besi',tali([[s*.62,.55,z],[0,1.62,z]],{r:.09,sisi:6,ruas:2}))
      T.gerak(r=>{
        r.pasang('batu',tabung(1.02,1.02,.4,{sisi:30,r:.04}).rotateX(PI/2),{z:-.2,warna:'#c9cfe6'})
        for(const s of [-1,1])r.pasang('kuningan',cincin(.62,.05,{sisi:22,ruas:5}).rotateX(PI/2),{z:s*.22,y:-.05})
        for(let i=0;i<8;i++)r.pasang('kuningan',balok(.1,.2,.44),{rz:TAU*i/8,y:.82*cos(TAU*i/8),x:-.82*sin(TAU*i/8)})
        r.pasang('kuningan',tabung(.18,.18,1.1,{sisi:12,r:.02}).rotateX(PI/2),{z:-.55})
      },(g,t)=>{g.position.set(0,1.62,-.38);g.rotation.z=t*.5})
      T.di({x:1.28,z:.4,y:.38},r=>{r.pasang('kayu',tabung(.4,.34,.5,{sisi:12}));r.pasang('polos',kristal(.34,.62,{sisi:8,biji:3}),{y:.62,warna:langit,bahan:{kasar:.08,pancar:'#3f7fff',terang:.9}})})
      m.kristalMini(T,{x:-1.4,z:.5,y:.32,jumlah:4,sebar:.4,besar:.6,biji:6})
    },
    // 3 Roda Cermin: kincir besar dengan cermin di setiap lengannya.
    T=>{
      batu(T,{r:2,biji:12})
      for(const z of [-.85,.1])for(const s of [-1,1])T.pasang('kayuGelap',tali([[s*.8,.35,z],[0,2.05,z]],{r:.1,sisi:6,ruas:2}))
      T.gerak(r=>{
        for(const z of [-.24,.24])r.pasang('kuningan',cincin(1.36,.07,{sisi:36,ruas:6}).rotateX(PI/2),{z,y:-.07})
        for(let i=0;i<8;i++){
          const a=TAU*i/8
          r.pasang('kayu',balok(.1,2.6,.1,{serat:'y'}),{rz:a,y:-1.3*cos(a),x:1.3*sin(a),z:i%2?.2:-.2})
          r.pasang('perak',balok(.62,.5,.07,{r:.02}),{rz:a,x:-1.55*sin(a)+.25*sin(a),y:1.55*cos(a)-.25*cos(a),z:.02,bahan:{kasar:.25}})
        }
        r.pasang('kuningan',tabung(.24,.24,.8,{sisi:14,r:.03}).rotateX(PI/2),{z:-.4});r.pasang('mainan',bintang(.3,.08,{r:0}),{z:.44,warna:emas})
      },(g,t)=>{g.position.set(0,2.05,-.38);g.rotation.z=-t*.22})
      m.tiangMini(T,{x:-1.45,z:.6,y:.36,t:.9,s:.85});prisma(T,{x:1.35,z:.6,y:.38,s:.5,p:.5,ry:.4,warna:ungu})
    },
    // 4 Kios Kaca: rumah kaca kecil dengan kerai belang.
    T=>{
      batu(T,{r:2,biji:15})
      T.di({y:.38,z:-.55},r=>{
        r.pasang('marmer',balok(2.5,.2,1.5),{warna:'#cfd6ee'})
        for(const x of [-1.1,-.38,.38,1.1])for(const z of [-.6,.6])r.pasang('cat',balok(.1,1.35,.1,{serat:'y',r:.02}),{x,z,y:.18,warna:'#e8ecfa'})
        r.pasang('lampu',balok(2.1,1.2,1.05,{r:.02}),{y:.2,warna:'#a9d4ff'})
        for(const y of [.18,1.48])r.pasang('cat',balok(2.36,.1,1.36),{y,warna:'#e8ecfa'})
        r.pasang('genteng',m.limas([[1.86,0],[1.72,.08],[.62,.78],[0,.82]]),{y:1.56,sz:.62,warna:ungu})
        r.pasang('kuningan',bintang(.22,.06,{r:0}),{y:2.56})
        for(let i=0;i<7;i++)r.pasang('kain',balok(.34,.05,.62,{r:.01}),{x:-1.02+.34*i,y:1.12,z:.92,rx:.5,warna:i%2?'#fff4e2':'#e0605a'})
      })
      for(const [x,w] of [[-.72,emas],[0,langit],[.72,'#54b98a']])prisma(T,{x,z:.62,y:.38,s:.34,p:.36,warna:w})
    },
    // 5 Meja Lensa: lensa besar membagi satu berkas menjadi tiga warna.
    T=>{
      batu(T,{r:2.05,biji:21})
      T.di({y:.38,z:-.35},r=>{
        r.pasang('kayu',balok(3,.16,1.1),{y:.66,warna:'#b9824c'})
        for(const x of [-1.25,1.25])for(const z of [-.38,.38])r.pasang('kayuGelap',balok(.15,.68,.15,{serat:'y'}),{x,z})
        lensa(r,{r:.86,y:1.78,ry:.5});r.pasang('kuningan',tabung(.32,.16,.22,{sisi:14}),{y:.8})
        // Tiga berkas dari satu cahaya: bilah berwarna yang menyebar di sisi kanan.
        for(const [i,w] of ['#ff5f4c','#ffc53d','#3ed08c'].entries())berkas(r,w,{x:1.12,y:1.72+(1-i)*.3,z:.2,rz:(1-i)*.26})
        r.pasang('lampu',balok(.72,.07,.09,{r:.01}),{x:-1,y:1.74,z:-.1,warna:'#fff3d0'})
        r.pasang('kayuGelap',tabung(.24,.24,.36,{sisi:12}).rotateZ(PI/2),{x:-1.4,y:1.78,z:-.1})
      })
      m.kristalMini(T,{x:1.5,z:.75,y:.3,jumlah:3,sebar:.3,besar:.6,biji:3})
    },
    // 6 Menara Lensa: menara batu safir dengan lensa di puncaknya.
    T=>{
      batu(T,{r:2,biji:26})
      T.lampuUtama([0,3.2,-.2],1.9)
      T.di({y:.36,z:-.3},r=>{
        r.pasang('batu',tabung(1,.92,.3,{sisi:8}),{warna:'#8f9fd8'})
        r.pasang('bata',bubut([[.78,0],[.6,1.75]],{sisi:8}),{y:.28,warna:'#8ea6ea'})
        r.pasang('kuningan',cincin(.74,.07,{sisi:16,ruas:5}),{y:1.98});r.pasang('marmer',tabung(.82,.78,.16,{sisi:16}),{y:1.94,warna:'#dfe6fb'})
        m.pintu(r,{y:.3,z:.72,l:.42,t:.74,warna:ungu});m.jendela(r,{y:1.28,z:.66,l:.2,t:.34})
        for(const s of [-1,1])r.pasang('kuningan',tali([[s*.52,2.08,0],[s*.86,2.8,0],[s*.76,3.25,0]],{r:.065,sisi:6,ruas:6}))
        lensa(r,{r:.7,y:2.86})
      })
      m.kristalMini(T,{x:-1.35,z:.1,y:.3,jumlah:5,sebar:.5,besar:.95,biji:5});m.kristalMini(T,{x:1.35,z:-.1,y:.3,jumlah:4,sebar:.45,besar:.8,biji:7})
    }
  ]
}
