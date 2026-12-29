// Kelas 1 · Pasar di Atas Cincin. Laut beku, gunung es, dan pita biru yang menghubungkan pasar di sekelilingnya.
import * as m from './mini.mjs'
import {buatCincin} from './angkasa.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,cincin,tali,kristal,TAU}=m
const {PI,sin,cos}=Math

const biru='#2f78cf',salju='#f2fbff'
/** Bongkah es bersalju dengan tepi patah. */
const es=(T,o={})=>m.pulauMini(T,{r:1.85,t:.36,dalam:1.5,atas:'marmer',warna:salju,tebing:'es',warnaTebing:'#8fcdf0',gelombang:.2,lapuk:[0,0,0,0],...o})
const gulung=(R,{r=.4,p=.5,warna=biru,...letak}={})=>R.di(letak,q=>{
  q.pasang('kain',tabung(r,r,p,{sisi:18,r:.04}).rotateX(PI/2),{z:-p/2,warna})
  for(const s of [-1,1])q.pasang('kayuMuda',tabung(r*1.12,r*1.12,.07,{sisi:18,r:0}).rotateX(PI/2),{z:s*p/2-.035})
  q.pasang('kayuGelap',tabung(r*.28,r*.28,p+.12,{sisi:10,r:0}).rotateX(PI/2),{z:-p/2-.06})
})
const cemara=(T,o)=>m.pohonMini(T,{jenis:'cemara',warna:'#bfe0e6',...o})

export default {
  latar:{gelap:'#081238',dalam:'#1c3f8c',nebula:['#6a7fe6','#35b9d0']},
  udara:'#a6e2ff',rona:'malam',badan:{jenis:'es',warna:['#3f7fc0','#a9dcf4','#ffffff'],biji:5},
  lampuKota:{lampu:'#ffd08a'},
  air:{jenis:'es',dangkal:'#bfeaf8',dalam:'#3f8fcf',buih:'#ffffff',ombak:1,jernih:1.4},
  bahan:{genteng:{lapuk:[0,.25,0,.4]},bata:{lapuk:[0,.3,0,.4]},cat:{lapuk:[0,.2,0,.8]}},
  ombak:{laguna:'#d6f6ff',garis:'#ffffff',jalin:.55,kuat:.8},tumpahan:{warna:'#eafaff',kuat:.85},
  bulan:{warna:'#cfe0ea',jari:.5},pijak:.14,serbuk:['#ffffff','#cfeeff','#ffe2a8'],
  dasar(R,{M,p}){
    p.grup.add(buatCincin(M,{pita:biru}).mesh)
    // Pita biru melingkari danau, melambai di atas tiang-tiang kecil.
    const t=[[-2.3,1.9],[-3.1,.2],[-1.9,-1.5],[.6,-1.7],[2.6,-.6],[2.5,1.6]]
    m.pitaMini(R,t.map(([x,z],i)=>[x,.5+.16*(i%2),z]),{lebar:.3,warna:biru,ombak:.07,tutup:true,ruas:54})
    for(const [x,z] of t){R.pasang('kayuMuda',tabung(.06,.05,.95,{sisi:6,r:0}),{x,z,y:-.05});R.pasang('kuningan',bola(.1,{sisi:8}),{x,z,y:.86})}
    for(const [x,z,s,b] of [[-7.7,1.6,.7,2],[7.6,3.2,.8,4],[-.2,-6.9,.9,6],[-6.6,-4.4,.8,3],[6.9,-3.6,.6,8],[.2,6.3,.5,9]])es(R,{x,z,r:s,t:.26,biji:b,dalam:.8,sisi:18,cincinan:5})
    for(const [x,z,s,b] of [[-7.7,1.6,.8,1],[7.6,3.3,.9,2],[-.3,-7,1.2,3],[-6.7,-4.5,1,4]])m.kristalMini(R,{x,z,y:.2,jumlah:3,sebar:.4,besar:s,biji:b,warna:['#bfeaff','#e4f8ff','#8fcff2'],terang:.12})
    cemara(R,{x:.2,z:-6.6,y:.2,s:.7})
  },
  tempat:[
    // 1 Pelampung: tiga pelampung belang di kolam yang belum beku.
    T=>{
      es(T,{r:1.9,x:0,z:-.3,biji:4})
      const p=(x,z,s,w)=>T.di({x,z,y:.34,s,rz:x*.06},r=>{
        r.pasang('mainan',bubut([[.5,0],[.62,.12],[.5,.26]],{sisi:16}),{warna:'#f6f0e2'})
        for(let i=0;i<3;i++){const a=.5-.13*i,b=.5-.13*(i+1);r.pasang('mainan',bubut([[a,0],[b,.34]],{sisi:16}),{y:.22+.34*i,warna:i%2?'#fff3da':w})}
        r.pasang('kuningan',tabung(.16,.16,.06,{sisi:10,r:0}),{y:1.22})
        r.pasang('lampu',bola(.17,{sisi:10}),{y:1.26})
        r.pasang('cat',bintang(.17,.05,{r:0}),{y:.5,z:.42,rx:-.2,warna:'#fff3da'})
      })
      p(-1.05,.1,.95,'#dd5140');p(.05,-.55,1.25,'#2f78cf');p(1.1,.2,.9,'#efa935')
      m.kratMini(T,{x:-.35,z:.75,y:.34,s:.42,ry:.4});m.kratMini(T,{x:1.35,z:-.85,y:.34,s:.55,ry:-.3})
    },
    // 2 Penggulung: roda pita raksasa di atas dudukan kayu.
    T=>{
      es(T,{r:2,biji:9})
      T.di({y:1.72,z:-.35},r=>{
        for(const z of [-.55,.55]){
          for(const s of [-1,1])r.pasang('kayu',tali([[s*.95,-1.45,z],[0,.1,z]],{r:.11,sisi:6,ruas:3}))
          r.pasang('kayuGelap',balok(1.5,.14,.14),{y:-.95,z})
        }
        r.pasang('kuningan',tabung(.17,.17,1.6,{sisi:12,r:.03}).rotateX(PI/2),{z:-.8,y:.1})
        r.gerak(q=>{
          q.pasang('kain',tabung(.98,.98,.62,{sisi:28,r:.05}).rotateX(PI/2),{z:-.31,warna:biru})
          for(const s of [-1,1]){
            q.pasang('kayuMuda',cincin(1.12,.1,{sisi:28,ruas:6}).rotateX(PI/2),{z:s*.36,y:0})
            for(let i=0;i<6;i++)q.pasang('kayu',balok(.13,1.05,.09),{z:s*.36,rz:TAU*i/6})
          }
          q.pasang('kuningan',bintang(.32,.08,{r:0}),{z:.44})
        },(g,t)=>{g.position.y=.1;g.rotation.z=-t*.35})
      })
      m.pitaMini(T,[[.98,1.5,-.35],[1.3,.8,.1],[1.05,.44,.7],[.2,.42,1.2],[-.7,.42,1.05]],{lebar:.42,rebah:true,warna:biru})
      gulung(T,{x:-1.45,z:.55,y:.72,r:.36,warna:'#efa935'})
      m.tiangMini(T,{x:1.5,z:.55,y:.33,t:1,s:.9})
    },
    // 3 Jembatan: dua menara es, busur, dan kait yang menggantung.
    T=>{
      for(const s of [-1,1]){
        es(T,{r:1.05,x:s*1.55,z:-.35,biji:12+s,dalam:1.4,sisi:24,cincinan:7})
        T.di({x:s*1.45,z:-.35,y:.3},r=>{
          r.pasang('bata',balok(.72,1.9,.86,{r:.05}),{warna:'#dcecf6'})
          r.pasang('marmer',balok(.92,.18,1.06),{y:1.86,warna:salju})
          r.pasang('genteng',bubut([[.68,0],[.6,.08],[.06,1],[0,1.05]],{sisi:4}),{y:2.02,ry:PI/4,warna:biru})
          r.pasang('kuningan',bola(.1,{sisi:8}),{y:2.98})
          m.jendela(r,{y:.95,z:.44,l:.24,t:.42})
        })
      }
      // Lantai jembatan melengkung, talinya pita.
      const n=9,y=u=>1.02+.42*(1-u*u)
      for(let i=0;i<n;i++){const u=(i+.5)/n*2-1;T.pasang('kayuMuda',balok(.24,.1,.95,{serat:'z'}),{x:u*1.15,y:y(u),z:-.35,rz:-.7*u*.5})}
      for(const z of [-.82,.12])m.pitaMini(T,[[-1.2,2.1,z],[-.6,1.72,z],[0,1.6,z],[.6,1.72,z],[1.2,2.1,z]],{lebar:.16,warna:biru})
      T.pasang('besi',tali([[0,3.05,-.35],[0,1.95,-.35]],{r:.035,sisi:5,ruas:2}))
      T.pasang('kayuGelap',balok(3.1,.17,.2),{y:3,z:-.35})
      T.pasang('kuningan',cincin(.19,.055,{sisi:14,ruas:6,busur:TAU*.74}).rotateX(PI/2),{y:1.95-.2,z:-.35,rz:-2.4})
      es(T,{x:0,z:1.05,r:.85,t:.2,biji:3,dalam:.7,sisi:18,cincinan:5})
    },
    // 4 Tangga Pola: anak tangga berselang dua warna naik ke bendera bintang.
    T=>{
      es(T,{r:2.05,biji:15})
      const w=[biru,'#f4b43d','#ffffff']
      for(let i=0;i<6;i++){
        const h=.42+.42*i,x=-1.3+.5*i
        T.pasang('mainan',balok(.49,h,1.05,{r:.05}),{x,z:-.45,y:.3,warna:w[i%3]})
        T.pasang('marmer',balok(.52,.08,1.1,{r:.02}),{x,z:-.45,y:.3+h,warna:salju})
      }
      T.pasang('kayuGelap',tabung(.05,.04,1.15,{sisi:6,r:0}),{x:1.2,z:-.45,y:2.95})
      m.pitaMini(T,[[1.22,3.9,-.45],[.85,3.95,-.35],[.45,3.82,-.45]],{lebar:.42,warna:'#dd5140'})
      T.pasang('lampu',bola(.13,{sisi:9}),{x:1.2,z:-.45,y:4.04})
      for(let i=0;i<5;i++)T.pasang('mainan',bola(.15,{sisi:9}),{x:-1.3+.52*i,z:.62,y:.32,warna:w[(i+1)%3]})
      m.tiangMini(T,{x:-1.62,z:.2,y:.33,t:.95,s:.85})
    },
    // 5 Gudang Gulung: atap lengkung dan tumpukan gulungan pita.
    T=>{
      es(T,{r:2.05,biji:20})
      T.di({y:.3,z:-.65},r=>{
        const busur=(j,n=14)=>Array.from({length:n+1},(_,i)=>[j*cos(PI*i/n),1.02+.78*j*sin(PI*i/n)])
        r.pasang('kayu',pahat([[-1.4,0],[1.4,0],...busur(1.4)],1.55,{r:.03,lubang:[]}),{warna:'#e6d3ae'})
        r.pasang('genteng',pahat([[1.6,.92],...busur(1.6),[-1.6,.92],[-1.4,.92],...busur(1.4).reverse(),[1.4,.92]],1.85,{r:.03}),{warna:'#4f8fd8'})
        r.pasang('kayuGelap',balok(1.9,1.35,.06),{z:.77,warna:'#51392f'})
        r.pasang('kuningan',bintang(.27,.06,{r:0}),{y:1.72,z:.82})
        for(const s of [-1,1])m.lenteraMini(r,{x:s*1.2,y:.95,z:.95,s:.8})
      })
      const k=[[-.62,.62,biru],[0,.62,'#dd5140'],[.62,.62,'#f4b43d'],[-.31,1.14,'#5aa86a'],[.31,1.14,biru],[0,1.66,'#f4b43d']]
      for(const [x,y,w] of k)gulung(T,{x,y,z:.45,r:.29,p:.5,warna:w})
    },
    // 6 Bazar: tiga kios beratap belang di ujung jembatan.
    T=>{
      es(T,{r:2.1,biji:23})
      const kios=(x,z,ry,w,isi)=>T.di({x,z,y:.3,ry},r=>{
        for(const a of [-.52,.52])for(const b of [-.3,.34])r.pasang('kayuGelap',balok(.09,b>0?1.05:1.3,.09,{serat:'y'}),{x:a,z:b})
        for(let i=0;i<6;i++)r.pasang('kain',balok(.215,.05,.98,{r:.01}),{x:-.54+.215*i,y:1.14,z:.02,rx:.3,warna:i%2?'#fff6e4':w})
        r.pasang('kayu',balok(1.12,.52,.5),{z:.12})
        r.pasang('kayuMuda',balok(1.22,.08,.6),{y:.52,z:.12})
        isi(r)
      })
      kios(-1.05,-.3,.32,'#dd5140',r=>{for(let i=0;i<4;i++)r.pasang('mainan',bola(.12,{sisi:9}),{x:-.36+.24*i,y:.6,z:.15,warna:['#efa935','#dd5140','#5aa86a','#efa935'][i]})})
      kios(.28,-.72,0,'#2f78cf',r=>{for(const x of [-.3,.05,.36])gulung(r,{x,y:.76,z:.15,r:.16,p:.3,warna:['#f4b43d','#dd5140',biru][Math.round(x*3)+1]||biru})})
      kios(1.32,.12,-.42,'#efa935',r=>{for(let i=0;i<3;i++)m.kratMini(r,{x:-.34+.34*i,y:.6,z:.15,s:.26})})
      m.untaian(T,[-1.7,1.5,-.35],[1.75,1.5,-.35],{jumlah:6,kendur:.25,s:.75})
      m.pitaMini(T,[[-.6,.35,.55],[-.3,.35,1.1],[.1,.32,1.7]],{lebar:.5,rebah:true,warna:biru})
    }
  ]
}
