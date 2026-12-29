// Kelas 2 · Kereta Kargo Nebula. Daratan hijau dengan satu rel melingkar tepat di garis edar, dan kereta yang tidak pernah
// keluar dari jalurnya.
import * as m from './mini.mjs'
import {tempat} from './tata.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,cincin,tali,TAU}=m
const {PI,sin,cos,hypot,exp,atan2}=Math

const merah='#c9473a',hijau='#92b85a',gelap='#33566b'
// Garis edar titik-titiknya elips yang sama dengan rel ini.
const rel=a=>[5.7*sin(a),4.5*cos(a)+.7]
const danau=(x,z)=>exp(-(((x-.2)/2.6)**2+((z-1)/1.9)**2)*1.5)
const tanah=(x,z)=>.46+.5*exp(-((x+1)**2+(z+6.6)**2)/3.2)+.42*exp(-((x-7.6)**2+(z-3.4)**2)/2)+.4*exp(-((x+7.8)**2+(z-2)**2)/2)-1.5*danau(x,z)

export default {
  latar:{gelap:'#0a1a34',dalam:'#2a4a86',nebula:['#4fb0a0','#7f6ad0']},
  udara:'#a8ecc4',rona:'malam',badan:{jenis:'daratan',warna:['#3f7f3a','#1f6f9a','#f6fbff'],biji:8},
  air:{jenis:'air',dangkal:'#58cfc0',dalam:'#1a5f96',buih:'#f4fff6',ombak:1.2,jernih:1.8,arus:[.35,.3]},
  bahan:{genteng:{lapuk:[.1,.15,0,.5]}},
  ombak:{laguna:'#4fd0b8'},tinggiEdar:.95,pijak:.52,serbuk:['#ffe2a8','#c9ff9f','#bfe9ff'],
  dasar(R){
    const t=m.pulauMini(R,{r:8.35,biji:31,tinggi:tanah,dalam:2.6,landai:.28,gelombang:.1,tepi:.1,cincinan:30,sisi:76,warna:hijau,skala:.62})
    const n=40,p=Array.from({length:n},(_,i)=>rel(TAU*i/n))
    for(let i=0;i<n;i++){
      const a=p[i],b=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])
      R.di({x:a[0],z:a[1],y:.44,ry:-atan2(b[1]-a[1],b[0]-a[0])},r=>{
        r.pasang('kayuTua',balok(.17,.1,.86,{serat:'z'}),{x:l*.25});r.pasang('kayuTua',balok(.17,.1,.86,{serat:'z'}),{x:l*.75})
        for(const s of [-1,1])r.pasang('besi',balok(l+.05,.1,.08,{r:.015}),{x:l/2,y:.09,z:s*.26})
      })
    }
    // Kereta berjalan searah titik-titik episode, tiap gerbong mengikuti rel sendiri-sendiri.
    const jalan=(isi,mundur)=>R.gerak(isi,(g,t)=>{
      const a=2.5-t*.05+mundur,[x,z]=rel(a),[u,w]=rel(a-.02)
      g.position.set(x,.58,z);g.rotation.y=-atan2(w-z,u-x)
    })
    jalan(r=>m.gerbong(r,{jenis:'loko',warna:merah,s:.72}),0)
    jalan(r=>m.gerbong(r,{jenis:'bak',warna:'#2f8f8a',s:.72,isi:q=>{for(let i=0;i<3;i++)q.pasang('cat',balok(.34,.34,.34,{r:.04}),{x:-.42+i*.42,y:.68,warna:['#f2bd52','#8a63c0','#e0683f'][i]})}}),.235)
    jalan(r=>m.gerbong(r,{jenis:'penumpang',warna:'#e0a53a',warna2:merah,s:.72}),.47)
    const pohon=[[-7,-1.6,1,'bundar'],[-7.4,-.4,.8,'cemara'],[7,-2,1,'cemara'],[7.6,-.8,.8,'bundar'],[-3.4,-5.8,.95,'cemara'],[2,-5.7,.9,'cemara'],[1.1,-6.1,.7,'bundar'],[-7.6,2.7,.9,'bundar'],[7.6,3.9,.9,'cemara'],[-1.2,-6.4,1.1,'cemara'],[-1.9,6.2,.7,'bundar'],[3,6.1,.6,'bundar'],[-.6,-2.6,.75,'bundar'],[1.9,-2.2,.6,'cemara']]
    for(const [x,z,s,j] of pohon)m.pohonMini(R,{x,z,s,jenis:j,y:t(x,z)-.06,biji:Math.round(x*3)&7})
    m.batuanMini(R,{x:1.9,z:2.2,y:.02,jumlah:3,sebar:.4,besar:.3,biji:4});m.batuanMini(R,{x:-6.4,z:4.6,y:.4,jumlah:3,sebar:.5,besar:.36,biji:6})
    // Dermaga kecil di danau.
    m.dermagaMini(R,{dari:[-1.6,.2],ke:[-.3,.8],y:.5,lebar:.55,dasar:-.5})
  },
  tempat:[
    // 1 Lokomotif di atas meja putar.
    T=>{
      T.pasang('batu',tabung(1.62,1.56,.22,{sisi:28}),{y:.4,z:-.25,warna:'#aaa59c'})
      T.pasang('kuningan',cincin(1.5,.05,{sisi:30,ruas:5}),{y:.58,z:-.25})
      T.di({y:.6,z:-.25,ry:-.32},r=>{
        for(const z of [-.32,.32])r.pasang('besi',balok(2.9,.09,.09,{r:.015}),{z})
        m.gerbong(r,{jenis:'loko',warna:'#3f7fc4',s:1.42,y:.07})
      })
      T.di({x:-1.45,z:-1.05,y:.42},r=>{
        r.pasang('besi',tabung(.1,.1,1.25,{sisi:8,r:0}));r.pasang('tembaga',tabung(.44,.44,.62,{sisi:16}),{y:1.15})
        r.pasang('genteng',bubut([[.56,0],[.06,.34],[0,.36]],{sisi:14}),{y:1.76,warna:merah})
      })
      m.tiangMini(T,{x:1.35,z:.72,y:.42,t:.8,s:.8})
    },
    // 2 Gudang Inti: lumbung merah dengan inti cahaya di dalamnya.
    T=>{
      T.di({y:.4,z:-.45},r=>{
        const l=2.5,d=1.8,rumah=[[-l/2,0],[l/2,0],[l/2,1.25],[l*.32,1.95],[0,2.45],[-l*.32,1.95],[-l/2,1.25]]
        r.pasang('kayu',pahat(rumah,d,{r:.03}),{warna:'#b8463a'})
        // Atap patah dua di tiap sisi, khas lumbung.
        for(const s of [-1,1])for(const [a,b] of [[[l/2+.16,1.14],[l*.32,1.99]],[[l*.33,1.98],[0,2.52]]]){
          const dx=a[0]-b[0],dy=b[1]-a[1]
          r.pasang('genteng',balok(hypot(dx,dy)+.1,.12,d+.4,{serat:'z'}),{x:s*(a[0]+b[0])/2,y:(a[1]+b[1])/2-.05,rz:-s*atan2(dy,dx),warna:gelap})
        }
        r.pasang('marmer',pahat([[-.72,0],[.72,0],[.72,1.1],[.5,1.35],[-.5,1.35],[-.72,1.1]],.1,{r:.01}),{z:d/2+.02,warna:'#f7ead0'})
        r.pasang('kayuGelap',pahat([[-.6,0],[.6,0],[.6,1.05],[.42,1.23],[-.42,1.23],[-.6,1.05]],.1,{r:.01}),{z:d/2+.05,warna:'#3d2a28'})
        r.pasang('lampu',bola(.36,{sisi:16}),{y:.28,z:d/2+.18,warna:'#ffdf8f'})
        r.pasang('kuningan',cincin(.46,.045,{sisi:20,ruas:5}).rotateX(PI/2),{y:.64,z:d/2+.2,rx:.35})
        r.pasang('kuningan',cincin(.46,.045,{sisi:20,ruas:5}).rotateX(PI/2),{y:.64,z:d/2+.2,ry:1.15})
        m.jendela(r,{y:1.68,z:d/2+.02,l:.34,t:.34})
      })
      for(const [x,z] of [[-1.62,.75],[1.6,.8]])m.kratMini(T,{x,z,y:.4,s:.55,ry:x*.2,lambang:'#ffcf70'})
    },
    // 3 Peti Cadangan: tumpukan peti, satu terbuka dan berisi kubus.
    T=>{
      T.pasang('kayuTua',balok(3.1,.16,1.9),{y:.4,z:-.35})
      const w=['#cf9150','#b87b45','#d9a764']
      for(const [x,y,z] of [[-1,.56,-.6],[0,.56,-.7],[1,.56,-.6],[-.5,1.38,-.62],[.52,1.38,-.66],[0,2.2,-.64]])m.kratMini(T,{x,y,z,s:.92,ry:(x*7+y*3)%.2-.1,warna:w[Math.round(x+y*2)%3],lambang:'#ffcf70'})
      T.di({x:.95,z:.42,y:.56,ry:-.3},r=>{
        r.pasang('kayu',balok(.92,.5,.72),{warna:'#cf9150'});r.pasang('kayuGelap',balok(.8,.06,.6),{y:.5})
        for(let i=0;i<4;i++)r.pasang('mainan',balok(.25,.25,.25,{r:.03}),{x:-.27+.18*i,y:.52+.1*(i%2),z:.12-.2*(i%2),ry:i*.4,warna:['#e0683f','#f2bd52','#4f8fd0','#5aa86a'][i]})
        r.pasang('lampu',balok(.7,.05,.5,{r:.01}),{y:.5})
      })
      m.tiangMini(T,{x:-1.5,z:.55,y:.42,t:.9,s:.85})
    },
    // 4 Derek Panel: lengan derek mengangkat panel biru.
    T=>{
      T.pasang('batu',balok(1.7,.3,1.4),{x:-.55,y:.38,z:-.5,warna:'#a8a39b'})
      T.di({x:-.6,z:-.5,y:.66},r=>{
        for(const x of [-.24,.24])for(const z of [-.24,.24])r.pasang('kuningan',balok(.1,3.1,.1,{serat:'y',r:.02}),{x,z})
        for(let i=0;i<5;i++)for(const [a,b,c,d] of [[-1,1,1,1],[1,-1,1,1]])r.pasang('kuningan',tali([[a*.24,.1+.6*i,.24*d],[b*.24,.1+.6*(i+1),.24*c]],{r:.035,sisi:4,ruas:1}))
        r.pasang('cat',balok(.82,.66,.74),{y:3.05,warna:merah});m.jendela(r,{x:.05,y:3.22,z:.38,l:.4,t:.3})
        r.pasang('kuningan',balok(3.5,.18,.2,{r:.03}),{x:.85,y:3.78});r.pasang('kuningan',balok(.14,.62,.14),{y:3.7})
        r.pasang('besi',balok(.6,.5,.5),{x:-1.05,y:3.42})
        for(const x of [2.3,-.95])r.pasang('besi',tali([[0,4.28,0],[x,3.92,0]],{r:.03,sisi:4,ruas:1}))
      })
      T.gerak(r=>{
        for(const x of [-.5,.5])r.pasang('besi',tali([[0,0,0],[x,-.62,0]],{r:.028,sisi:4,ruas:1}))
        r.pasang('besi',tali([[0,.62,0],[0,0,0]],{r:.028,sisi:4,ruas:1}))
        m.panelMini(r,{l:1.45,t:.95,y:-1.6})
      },(g,t)=>{g.position.set(1.42,3.78,-.5);g.rotation.z=.05*sin(t*1.1);g.rotation.y=.12*sin(t*.5)})
      m.panelMini(T,{x:1.05,z:.35,y:.45,l:1.3,t:.7,rx:-1.15})
      m.kratMini(T,{x:-1.5,z:.55,y:.42,s:.5,ry:.3})
    },
    // 5 Stasiun dengan peron dan jam di atas pintunya.
    T=>{
      T.pasang('batu',balok(3.4,.24,1.5),{y:.4,z:.15,warna:'#b7b0a4'})
      T.di({y:.6,z:-.55},r=>{
        r.pasang('bata',balok(2.8,1.1,1.1,{r:.04}),{warna:'#ead2ac'})
        r.pasang('genteng',m.limas([[2.16,0],[2,.08],[1,.82],[0,.86]]),{y:1.1,sz:.5,warna:'#2f8790'})
        for(const x of [-.98,.98])m.jendela(r,{x,y:.42,z:.57,l:.42,t:.5});m.pintu(r,{y:.02,z:.57,l:.5,t:.8,warna:merah})
        r.di({y:1.06,z:.28},q=>{q.pasang('bata',balok(.92,1.02,.62),{warna:'#ead2ac'});m.atapPelana(q,{l:.96,d:.62,h:.42,y:1,warna:merah,dinding:'bata',warnaDinding:'#ead2ac',lebih:.14});m.jamMini(q,{y:.6,z:.33,r:.27})})
      })
      for(const x of [-1.5,-.5,.5,1.5])T.pasang('kayuGelap',tabung(.06,.05,1.05,{sisi:7,r:0}),{x,z:.72,y:.62})
      T.pasang('kain',balok(3.5,.07,.85),{y:1.64,z:.5,rx:.13,warna:'#f7ead0'})
      m.untaian(T,[-1.55,1.62,.88],[1.55,1.62,.88],{jumlah:6,kendur:.1,s:.7})
    },
    // 6 Menara Jam di tepi rel.
    T=>{
      T.lampuUtama([0,2.5,.2],1.5)
      T.di({y:.42,z:-.35},r=>{
        r.pasang('batu',balok(1.55,.3,1.45),{warna:'#a8a39b'})
        r.pasang('bata',balok(1.08,2.35,1.02,{r:.04}),{y:.28,warna:'#ead2ac'})
        r.pasang('marmer',balok(1.3,.14,1.24),{y:2.6})
        r.pasang('genteng',bubut([[.98,0],[.86,.1],[.06,1.25],[0,1.3]],{sisi:4}),{y:2.72,ry:PI/4,warna:'#3f8a50'})
        r.pasang('kuningan',bintang(.2,.06,{r:0}),{y:4.16})
        m.jamMini(r,{y:2.02,z:.54,r:.4,pukul:[3,12]});m.pintu(r,{y:.3,z:.53,l:.42,t:.76})
      })
      T.di({x:1.28,z:.05,y:.42},r=>{m.kratMini(r,{s:.52,ry:.3});m.kratMini(r,{x:.1,y:.47,s:.4,ry:-.2,warna:'#d9a764'})})
      m.pohonMini(T,{x:-1.25,z:-.3,y:.4,s:.95,biji:3});m.tiangMini(T,{x:-.95,z:.85,y:.42,t:.75,s:.8})
    }
  ]
}
