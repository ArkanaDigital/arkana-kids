// TK B · Langit Kota Balok. Samudra nila, kota dari balok kayu, tenda, layar, mercusuar, dan pulau harta.
import * as m from './mini.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,batu,tali,kubah,cincin,TAU}=m
const {PI,sin,cos,hypot,exp}=Math

const kecil={r:.03}
export default {
  latar:{gelap:'#0b1240',dalam:'#2c2a7c',nebula:['#d0688f','#2f9fc8']},
  udara:'#8fd6ff',rona:'malam',badan:{jenis:'laut',warna:['#0c3f86','#1b8fb4','#f6fbff'],biji:3},
  air:{jenis:'air',dangkal:'#4fd8cf',dalam:'#12479a',buih:'#f2fffb',ombak:1.6,jernih:2.6,arus:[.5,.35]},
  dasar(R){
    // Batu karang dan dua perahu kertas di laguna tengah.
    m.batuanMini(R,{x:.4,z:.6,jumlah:4,sebar:.7,besar:.34,biji:3,warna:'#8f8a93'})
    m.batuanMini(R,{x:-7.4,z:2.6,jumlah:3,sebar:.6,besar:.42,biji:5,warna:'#857f8c'})
    m.batuanMini(R,{x:7.2,z:3.6,jumlah:3,sebar:.6,besar:.4,biji:7,warna:'#857f8c'})
    for(const [x,z,ry,w] of [[-.9,.3,.5,'#fff6e2'],[1.9,-.7,-.7,'#ffd9a6'],[-3,-.2,2.2,'#d8ecff']])R.di({x,z,ry,y:-.04},r=>{
      r.pasang('kertas',pahat([[-.42,.3],[-.2,0],[.2,0],[.42,.3]],.3,{r:0}),{warna:w})
      r.pasang('kertas',pahat([[-.2,.1],[.2,.1],[0,.62]],.06,{r:0}),{warna:w})
    })
  },
  tempat:[
    // 1 Dermaga: rumah balok, tumpukan balok berbintang, dan papan sampai ke titiknya.
    T=>{
      const t=m.pulauMini(T,{r:1.75,x:-.35,z:-.25,t:.42,biji:4,dalam:1.6})
      T.di({y:t(-.4,-.4)-.02,x:-.75,z:-.65},r=>m.rumahMini(r,{l:1.25,t:.85,d:1,warna:'#f2bd52',warnaAtap:'#d9603c',pintuDi:-.18,jendelaDi:[.24]}))
      T.di({y:t(.5,-.6)-.02,x:.62,z:-.85},r=>m.rumahMini(r,{l:.95,t:1.15,d:.9,warna:'#4f8fd0',atap:'kubah',warnaAtap:'#e8a33c',pintuDi:null,jendelaDi:[0]}))
      m.balokMainan(T,{x:.85,z:.3,y:.36,s:.42,warna:'#5aa86a',ry:.3})
      m.balokMainan(T,{x:1.24,z:.12,y:.34,s:.42,warna:'#8a63c0',ry:-.2})
      m.balokMainan(T,{x:1.02,z:.2,y:.76,s:.4,warna:'#e0683f',ry:.1})
      m.dermagaMini(T,{dari:[.1,.75],ke:[.1,3.1],y:.5,lebar:1.05,dasar:-.6})
      m.tiangMini(T,{x:-.62,z:1.15,y:.3,t:1.05,s:.9})
    },
    // 2 Depo Gerbong: rel, dua gerbong, dan garasi beratap lengkung.
    T=>{
      m.pulauMini(T,{r:2.15,x:0,z:0,t:.42,biji:9,dalam:1.8,bentuk:a=>1+.12*cos(2*a)})
      T.di({y:.4,x:-.35,z:-.72},r=>{
        // Muka depo berupa setengah lingkaran besar yang menyembul di atas gerbong.
        const busur=(j,n=14)=>Array.from({length:n+1},(_,i)=>[j*cos(PI*i/n),.62+j*sin(PI*i/n)])
        r.pasang('bata',pahat([[-1.12,0],[1.12,0],...busur(1.12)],1.5,{r:.04}),{warna:'#ead9b8'})
        r.pasang('genteng',pahat([[1.3,.5],...busur(1.3),[-1.3,.5],[-1.12,.5],...busur(1.12).reverse(),[1.12,.5]],1.75,{r:.03}),{warna:'#3f86bd'})
        r.pasang('kuningan',cincin(.4,.05,{sisi:20,ruas:6}).rotateX(PI/2),{y:1.12,z:.78})
        r.pasang('lampu',tabung(.36,.36,.05,{sisi:20,r:0}).rotateX(PI/2),{y:1.12,z:.76,warna:'#ffe6b0'})
        r.pasang('kayuGelap',bintang(.2,.04,{r:0}),{y:1.12,z:.83})
        r.pasang('kayuGelap',balok(1.15,.62,.06,kecil),{z:.76,warna:'#5a4238'})
      })
      m.relMini(T,[[-2,.55],[2,.55]],{y:.44})
      m.gerbong(T,{x:.98,z:.55,y:.5,jenis:'loko',warna:'#d0493b'})
      m.gerbong(T,{x:-.62,z:.55,y:.5,jenis:'bak',warna:'#2f8f8a',isi:r=>{for(let i=0;i<3;i++)r.pasang('mainan',balok(.34,.34,.34,{r:.04}),{x:-.42+i*.42,y:.68,warna:['#f2bd52','#8a63c0','#e0683f'][i]})}})
    },
    // 3 Bukit Tenda: bukit hijau dengan tiga tenda dan untaian lentera.
    T=>{
      const naik=(x,z)=>.42+1.05*exp(-(x*x+(z+.35)*(z+.35))/1.7)
      const t=m.pulauMini(T,{r:2.2,t:.42,tinggi:naik,biji:6,dalam:1.8,cincinan:14})
      const [a,b]=[[-1.35,t(-1.35,.35),.35],[1.35,t(1.35,.3),.3]]
      m.tenda(T,{x:0,z:-.4,y:t(0,-.4)-.06,r:.86,t:1.45,warna:'#e2583f'})
      m.tenda(T,{x:a[0],z:a[2],y:a[1]-.05,r:.62,t:1,warna:'#3f8fc4'})
      m.tenda(T,{x:b[0],z:b[2],y:b[1]-.05,r:.62,t:1,warna:'#f0ab3a'})
      m.untaian(T,[a[0],a[1]+1.1,a[2]],[0,t(0,-.4)+1.42,-.4],{jumlah:3,kendur:.3,s:.75})
      m.untaian(T,[0,t(0,-.4)+1.42,-.4],[b[0],b[1]+1.1,b[2]],{jumlah:3,kendur:.3,s:.75})
      m.tiangMini(T,{x:.55,z:1.05,y:t(.55,1.05)-.04,t:.85,s:.9})
      m.pohonMini(T,{jenis:'cemara',x:-.95,z:-1.35,y:t(-.95,-1.35)-.05,s:.95})
      m.pohonMini(T,{jenis:'cemara',x:1.2,z:-1.2,y:t(1.2,-1.2)-.05,s:.75})
    },
    // 4 Layar Lipat: galangan kayu dan kapal lipat dengan layar yang mengembang.
    T=>{
      m.pulauMini(T,{r:1.5,x:.75,z:-.6,t:.4,biji:12,dalam:1.6})
      m.dermagaMini(T,{dari:[-1.7,.95],ke:[1.7,.95],y:.5,lebar:.9})
      T.di({x:-.1,z:-.35,y:.02,ry:-.12},r=>{
        const l=(s,x)=>pahat([[-1.55,.95],[-1,.1],[1,.1],[1.65,1.1],[.9,.62],[-.8,.6]],x,{r:0})
        r.pasang('perak',l(1,.62),{bahan:{kasar:1.3}})
        r.pasang('kayuMuda',balok(1.7,.1,.5),{y:.56})
        for(const z of [-.32,.32])r.pasang('kuningan',tali([[-1.5,.93,z],[-.8,.63,z],[.9,.65,z],[1.6,1.08,z]],{r:.045,sisi:5,ruas:12}))
        r.pasang('kayu',tabung(.085,.05,3.7,{sisi:7,r:0}),{y:.5,x:-.05})
        // Dua layar segitiga menggembung.
        const kain=(b,t,f)=>{const g=pahat([[0,0],[b,.12],[0,t]],.03,{r:0}),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/b,v=p.getY(i)/t;p.setZ(i,p.getZ(i)+f*sin(Math.min(1,u*1.2)*PI*.5)*(1-v))}g.computeVertexNormals();return g}
        r.pasang('kain',kain(-1.35,3.1,.28),{x:-.12,y:.85,warna:'#fff3da'})
        r.pasang('kain',kain(1.3,2.5,.3),{x:.05,y:.85,warna:'#ffd08a'})
        r.pasang('cat',bintang(.34,.05,{r:0}),{x:-.55,y:1.62,z:.2,warna:'#2f8f97'})
        r.pasang('lampu',bola(.13,{sisi:8}),{x:-.05,y:4.12})
      })
      m.tiangMini(T,{x:1.45,z:.6,y:.45,t:1,s:.9})
      m.kratMini(T,{x:-1.35,z:.85,y:.5,s:.5,ry:.3})
    },
    // 5 Mercusuar di atas karang.
    T=>{
      const t=m.pulauMini(T,{r:1.75,t:.62,biji:15,dalam:1.8,atas:'batuKarang',warna:'#9a948f',lapuk:[1,.2,.6,.3]})
      T.lampuUtama(m.menara(T,{y:t(0,-.1)-.1,z:-.1,t:3.75,r:.66}))
      T.di({x:1.02,z:.55,y:t(1,.55)-.03,ry:-.35},r=>m.rumahMini(r,{l:.95,t:.62,d:.8,warna:'#f2e6cf',warnaAtap:'#d9603c',pintuDi:0}))
      m.batuanMini(T,{x:-1.3,z:.9,jumlah:3,sebar:.4,besar:.32,biji:2,warna:'#8d8791'})
      m.dermagaMini(T,{dari:[-.1,1.1],ke:[-.1,2.7],y:.46,lebar:.8})
    },
    // 6 Pulau Harta: pasir, palem, dan peti terbuka.
    T=>{
      const t=m.pulauMini(T,{r:2.05,x:-.1,z:-.05,t:.34,biji:18,dalam:1.4,atas:'pasir',tebing:'pasir',warnaTebing:'#c79a63',landai:.65})
      m.pohonMini(T,{jenis:'kurma',x:-1.15,z:-.55,y:t(-1.1,-.5)-.06,s:.98,biji:1})
      m.pohonMini(T,{jenis:'kurma',x:1.12,z:-.8,y:t(1.1,-.7)-.06,s:.8,biji:2,ry:2.4})
      T.di({x:.1,z:-.15,y:t(.1,-.15)-.02,ry:-.18},r=>{
        r.pasang('kayu',balok(1.25,.55,.8),{warna:'#a9683a'})
        for(const x of [-.5,0,.5])r.pasang('kuningan',balok(.13,.6,.86,{r:.02}),{x})
        r.di({y:.55,z:-.38,rx:-1.05},q=>{
          q.pasang('kayu',bubut([[.42,0],[.42,1.25]],{sisi:8,mulai:-PI/2,busur:PI}).rotateZ(PI/2),{x:.625,z:.4,warna:'#a9683a'})
          for(const x of [-.5,0,.5])q.pasang('kuningan',bubut([[.45,0],[.45,.13]],{sisi:8,mulai:-PI/2,busur:PI}).rotateZ(PI/2),{x:x+.065,z:.4})
        })
        r.pasang('lampu',kubah(.42,.34,{gembung:0,sisi:10,puncak:false}),{y:.5,sx:1.25,sz:.8,warna:'#ffd25e'})
        for(let i=0;i<6;i++)r.pasang('kuningan',tabung(.1,.1,.05,{sisi:8,r:0}),{x:-.5+.21*i,y:.6+.05*(i%2),z:.18-.1*(i%3),rx:.5,rz:i})
      })
      m.balokMainan(T,{x:-.95,z:.62,y:.28,s:.34,warna:'#e0683f',ry:.5})
    }
  ]
}
