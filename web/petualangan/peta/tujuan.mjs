// Sembilan pulau tujuan Main bebas, urutannya sama dengan daftar permainan di arena.mjs. Tanahnya di y=0, lebarnya
// sekitar 5.4 satuan, dan tebingnya turun sampai -1.7.
import * as m from './mini.mjs'
import {buatAwan} from './angkasa.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,cincin,tali,kubah,kristal,TAU}=m
const {PI,sin,cos,atan2,max,round}=Math

const bersih=[0,.1,0,.5],merah='#e2553f',kuning='#f0a53a',toska='#2f8f96',krem='#fff3da'
const tanah=(X,o={})=>m.pulauMini(X,{r:2.5,t:0,dalam:1.5,gelombang:.16,sisi:40,cincinan:9,...o})
/** Panggung logam melayang untuk tempat yang tidak bertanah. */
const dek=(X,{r=2.4,sisi=8,warna='#5a54a8'}={})=>{
  X.pasang('besi',tabung(r,r*.96,.26,{sisi}),{y:-.26,ry:PI/sisi})
  X.pasang('cat',tabung(r*.9,r*.9,.04,{sisi,r:0}),{ry:PI/sisi,warna})
  X.pasang('besi',bubut([[0,-1.35],[r*.3,-1.2],[r*.66,-.62],[r*.84,-.24]],{sisi}),{ry:PI/sisi})
}
/** Bahan bening yang sedikit berpijar dari dalam. */
const cerah=(warna,pancar,terang=.4)=>({warna,bahan:{kasar:.14,pancar,terang}})
const perahu=(X,letak)=>X.di(letak,r=>{
  r.pasang('kertas',pahat([[-.62,0],[.62,0],[1.02,.5],[-1.02,.5]],.66,{r:.03}),{warna:'#fff8e8'})
  r.pasang('kertas',pahat([[-.5,0],[.5,0],[0,1.05]],.07,{r:.01}),{y:.42,warna:'#ffe6bb'})
  r.pasang('mainan',balok(1.86,.09,.7),{y:.36,warna:merah})
})
const guci=(X,letak)=>X.di(letak,r=>{
  r.pasang('polos',bubut([[.16,0],[.25,.07],[.27,.24],[.2,.38],[.19,.42]],{sisi:16}),cerah('#f2a428','#ff8a1f'))
  r.pasang('kayu',tabung(.21,.21,.08,{sisi:14}),{y:.41,warna:'#a9713f'})
})
const gigi=(X,l,d,{y,z,warna})=>{const n=max(2,round(l/.34));for(let i=0;i<n;i++)for(const s of [-1,1])X.pasang('bata',balok(.18,.2,.18),{x:-l/2+.09+(l-.18)*i/(n-1),y,z:z+s*(d/2-.09),warna})}

export const tujuan=[
  {nama:'Samudra Orbit',tinggi:5.2,isi(X){
    tanah(X,{atas:'pasir',warna:'#ecd0a0',warnaTebing:'#6f74a4',gelombang:.05})
    X.pasang('polos',tabung(2.26,2.26,.1,{sisi:48,r:0}),{y:-.02,...cerah('#2f9fd8','#1668b4')})
    for(const [j,a,b] of [[.95,.3,1.5],[1.35,2.2,1.2],[1.7,4.1,1.4],[2.02,.9,1.1],[2.05,3.1,.9]])X.pasang('marmer',cincin(j,.022,{sisi:26,ruas:4,busur:b}),{y:.07,ry:a,warna:'#e9fbff'})
    m.pulauMini(X,{x:-1.35,z:-1,r:.78,t:.2,dalam:.3,atas:'pasir',warna:'#f2d8a8',sisi:22,cincinan:5,biji:3})
    m.pohonMini(X,{x:-1.45,z:-1.05,y:.16,jenis:'kurma',s:1.15,biji:4})
    for(const [x,z,s,w] of [[1.5,-.75,1.15,merah],[-1.5,.75,.95,kuning],[1.35,1.15,.9,toska]])X.di({x,z,y:.04,s},r=>{
      r.pasang('mainan',bubut([[.4,0],[.46,.12],[.3,.3],[.14,.62]],{sisi:16}),{warna:w});r.pasang('mainan',bubut([[.38,.2],[.3,.32],[.25,.4]],{sisi:16}),{s:1.04,warna:krem})
      r.pasang('kuningan',tabung(.1,.1,.06,{sisi:10,r:0}),{y:.62});r.pasang('lampu',bintang(.26,.12,{r:0}),{y:.94})
    })
    X.gerak(r=>perahu(r,{s:1.2}),(g,t)=>{g.position.set(.05,.04+.045*sin(t*1.3),.25);g.rotation.set(0,.32,.05*sin(t*1.1))})
    // Lintasan yang ditempuh perahu dari satu pelampung ke pelampung lain.
    for(let i=0;i<=12;i++){const f=i/12;X.pasang('kuningan',bola(.05,{sisi:6}),{x:-1.5+3*f,y:1.05+1.15*sin(f*PI),z:.75-1.5*f})}
  }},
  {nama:'Lintasan Komet',tinggi:5.9,isi(X){
    tanah(X,{atas:'batu',warna:'#8d93bf',warnaTebing:'#565f96',lapuk:bersih,biji:4})
    X.pasang('besi',tabung(1.42,1.36,.18,{sisi:28}),{x:-.25,y:-.02});X.pasang('kuningan',cincin(1.3,.05,{sisi:34,ruas:5}),{x:-.25,y:.14})
    X.di({x:-.25,y:.55},r=>{
      r.pasang('besi',bubut([[.46,-.3],[.3,.02]],{sisi:18}))
      r.pasang('cat',bubut([[.4,0],[.6,.42],[.66,1.05],[.56,1.75],[.42,2.15]],{sisi:26}),{warna:'#f6f1e6'})
      r.pasang('cat',bubut([[.43,2.13],[.26,2.5],[.08,2.82],[0,2.86]],{sisi:26}),{warna:merah})
      r.pasang('kuningan',cincin(.44,.045,{sisi:26,ruas:6}),{y:2.09});r.pasang('kuningan',cincin(.6,.05,{sisi:28,ruas:6}),{y:.37})
      for(let i=0;i<4;i++)r.di({ry:TAU*i/4+PI/4},q=>q.pasang('cat',pahat([[.5,.2],[1.02,-.5],[1.06,-.1],[.64,.95]],.1,{r:.02}),{warna:merah}))
      r.di({y:1.32,z:.56},q=>{q.pasang('kuningan',tabung(.27,.27,.12,{sisi:22}).rotateX(PI/2));q.pasang('lampu',bola(.21,{sisi:14}),{y:-.21,z:.1,sz:.45,warna:'#ffe6ac'})})
    })
    for(const [x,z,h,w] of [[1.55,-.55,1.25,toska],[1.6,.45,.85,kuning]])X.di({x,z},r=>{
      r.pasang('cat',tabung(.42,.42,h,{sisi:20}),{y:.06,warna:w});r.pasang('kuningan',kubah(.42,.26,{sisi:20}),{y:h+.04});for(const y of [.2,h-.12])r.pasang('besi',cincin(.43,.035,{sisi:22,ruas:5}),{y})
    })
    m.pipaMini(X,[[1.2,.42,-.4],[.95,.3,-.2],[.7,.3,-.05]],{r:.08})
    for(let i=0;i<3;i++)X.pasang('mainan',balok(.42,.2+.2*i,.42),{x:-2+.36*i,z:1.05+.12*i,y:-.02,warna:[kuning,toska,merah][i]})
    X.di({x:1.35,y:3.05,z:-.6,rz:-.95},r=>{
      r.pasang('lampu',bola(.3,{sisi:16}),{y:-.3,warna:'#ffe9b0'})
      r.pasang('polos',bubut([[.27,0],[.2,.55],[.1,1.15],[0,1.6]],{sisi:14}),cerah('#9fe0ff','#4fa8ff',.85))
    })
    X.lampuUtama([1.35,3.05,-.6],1.5)
  }},
  {nama:'Kios Kargo',tinggi:5.2,isi(X){
    tanah(X,{atas:'rumput',warna:'#9cc063',skala:.8,biji:7})
    X.pasang('kayuTua',balok(3.8,.12,2.1),{y:-.03,z:-.1})
    X.di({y:.08,z:-.35},r=>{
      for(const x of [-1.45,1.45])for(const z of [-.7,.66])r.pasang('kayuGelap',balok(.13,z>0?1.62:2.05,.13,{serat:'y'}),{x,z})
      for(let i=0;i<8;i++){const w=i%2?krem:merah,x=-1.47+.42*i;r.pasang('kain',balok(.42,.07,1.75,{r:.01}),{x,y:1.8,z:-.02,rx:.28,warna:w});r.pasang('kain',balok(.42,.26,.05,{r:.01}),{x,y:1.36,z:.82,warna:w})}
      r.pasang('kayu',balok(2.7,.78,.7),{z:.35,warna:'#c98f55'});r.pasang('kayuMuda',balok(3,.1,.92),{y:.78,z:.35})
      for(const [x,w] of [[-.95,'#e0483c'],[0,'#f2a53a'],[.95,'#6fae4a']]){
        r.pasang('kayu',balok(.82,.16,.62),{x,y:.86,z:.35,warna:'#a9713f'})
        for(let i=0;i<6;i++)r.pasang('mainan',bola(.15,{sisi:9}),{x:x-.23+.23*(i%3),y:.94,z:.23+.25*(i>2),warna:w})
      }
      r.pasang('kayuGelap',balok(1.15,.52,.1),{y:2.12,z:-.1});r.pasang('lampu',bintang(.2,.09,{r:0}),{y:2.38,z:-.02})
    })
    m.kratMini(X,{x:-1.95,z:.95,s:.62,ry:.3,lambang:'#ffcf70'});m.kratMini(X,{x:1.85,z:.95,s:.7,ry:-.25,lambang:'#ffcf70'});m.kratMini(X,{x:1.8,z:.95,y:.62,s:.46,ry:.2})
    for(const s of [-1,1])X.pasang('kayuGelap',tabung(.06,.05,2.2,{sisi:6,r:0}),{x:s*2.05,z:.35})
    m.untaian(X,[-2.05,2.18,.35],[2.05,2.18,.35],{jumlah:7,kendur:.34,s:.95})
  }},
  {nama:'Rel Saturnus',tinggi:5,isi(X){
    X.di({y:.1},r=>{
      const w=['#b9784a','#e0a866','#f1d39c','#d5914f','#f6e2b8','#dca260','#c4824c'],n=w.length
      for(let i=0;i<n;i++){const a=-PI/2+PI*i/n;r.pasang('polos',bubut(Array.from({length:6},(_,j)=>{const s=a+PI/n*j/5;return [max(0,1.4*cos(s)),1.4*sin(s)]}),{sisi:40}),{y:.9,warna:w[i],bahan:{kasar:.6}})}
      r.di({y:.9,rx:.2,rz:-.17},q=>{
        for(const j of [2.1,2.52])q.pasang('besi',cincin(j,.05,{sisi:64,ruas:5}),{y:.02})
        for(let i=0;i<44;i++)q.di({ry:TAU*i/44},p=>p.pasang('kayu',balok(.66,.07,.13),{x:2.31,y:-.05}))
        for(const [k,jenis,warna,warna2] of [[0,'loko',merah],[1,'bak',toska],[2,'penumpang',kuning,'#fff0d0'],[3,'penumpang','#6a5cc8','#fff0d0']])
          q.gerak(p=>m.gerbong(p,{jenis,warna,...(warna2&&{warna2}),s:.56,y:.08,isi:b=>{for(let i=0;i<3;i++)b.pasang('mainan',bola(.19,{sisi:9}),{x:-.42+.42*i,y:.7,warna:krem})}}),
            (g,t)=>{const a=1.15-t*.2+k*.4;g.position.set(2.31*cos(a),0,2.31*sin(a));g.rotation.y=-atan2(-cos(a),sin(a))})
      })
    })
    X.pasang('polos',bola(.27,{sisi:16}),{x:-1.95,y:2.35,z:-.6,warna:'#dcd6cc',bahan:{kasar:.6}});X.pasang('lampu',bintang(.15,.06,{r:0}),{x:1.9,y:2.75,z:-.5})
  }},
  {nama:'Gudang Tanpa Bobot',tinggi:5.7,isi(X){
    dek(X)
    X.di({y:.04,z:-.1},r=>{
      for(const s of [-1,1]){
        r.pasang('kayu',balok(2.1,1.15,.16),{z:s*.97,warna:'#c98f55'});r.pasang('kayu',balok(.16,1.15,1.8,{serat:'z'}),{x:s*.97,warna:'#c98f55'})
        for(const k of [-1,1])r.pasang('kuningan',balok(.26,1.24,.26,{serat:'y'}),{x:s*.97,z:k*.97})
      }
      r.pasang('lampu',balok(1.74,.06,1.74,{r:.01}),{y:.86,warna:'#ffe2a0'});r.pasang('kuningan',bintang(.36,.1,{r:0}),{y:.6,z:1.08})
    })
    X.lampuUtama([0,1.3,-.1],1.9)
    // Tidak ada yang berat di sini: tutup kotak dan isinya melayang pelan.
    X.gerak(r=>{r.pasang('kayu',balok(2.3,.2,2.3),{warna:'#b87b45'});r.pasang('kuningan',balok(2.36,.1,.3),{y:.13});r.pasang('kuningan',balok(.3,.1,2.36,{serat:'z'}),{y:.13})},(g,t)=>{g.position.set(-.5,2.55+.09*sin(t*.8),-.55);g.rotation.set(.34,.2,.36)})
    X.gerak(r=>{m.balokMainan(r,{x:1.4,y:1.6,z:.3,s:.58,warna:'#e0605a',ry:.5,rz:.3});r.pasang('mainan',bola(.3,{sisi:16}),{x:.5,y:1.6,z:.6,warna:'#4f8fd0'});r.pasang('mainan',bintang(.34,.14,{r:0}),{x:1.75,y:2.8,z:-.3,rz:.3,warna:'#ffc94a'})},(g,t)=>{g.position.y=.1*sin(t*.9+1);g.rotation.y=.05*sin(t*.5)})
    X.gerak(r=>{m.kratMini(r,{x:-1.75,y:1.3,z:.55,s:.58,ry:.4,rz:-.25});m.balokMainan(r,{x:-.4,y:1.7,z:.55,s:.44,warna:'#5aa86a',rz:.5});r.pasang('mainan',bubut([[.32,0],[.32,.06],[0,.66]],{sisi:16}),{x:.95,y:2.75,z:-.5,rz:-.4,warna:'#8a63c0'})},(g,t)=>{g.position.y=.1*sin(t*.7+3);g.rotation.y=-.05*sin(t*.45)})
    m.kratMini(X,{x:1.75,z:.55,y:.03,s:.55,ry:-.3});m.kratMini(X,{x:-1.7,z:-.5,y:.03,s:.62,ry:.2})
  }},
  {nama:'Benteng Awan',tinggi:5.9,isi(X,{M,grup}){
    grup.add(buatAwan(M,{letak:[[0,-.62,.1,1.62],[-1.55,-.66,-.2,1.05],[1.6,-.62,-.25,1.1],[-.95,-.5,1.05,.85],[1.05,-.55,1.1,.8]],warna:['#ffffff','#c4cff6','#7082d0'],laju:.3,goyang:.05}).mesh)
    const batu='#dfe2f0'
    X.di({y:.05,z:-.15},r=>{
      r.pasang('bata',balok(1.5,1.9,1.15,{r:.04}),{z:-.35,warna:batu});gigi(r,1.5,1.15,{y:1.88,z:-.35,warna:batu})
      r.pasang('bata',balok(2.5,1.05,.36,{r:.04}),{z:.62,warna:batu});gigi(r,2.2,.36,{y:1.03,z:.62,warna:batu})
      for(const s of [-1,1])r.pasang('bata',balok(.34,1.05,1.4,{serat:'z',r:.04}),{x:s*1.22,z:-.1,warna:batu})
      for(const [x,z,h,j] of [[-1.25,.62,1.65,.42],[1.25,.62,1.65,.42],[-.98,-.75,2.45,.38],[.98,-.75,2.45,.38]]){
        r.pasang('bata',tabung(j*1.06,j,h,{sisi:16}),{x,z,warna:batu});r.pasang('marmer',tabung(j*1.1,j*1.24,.2,{sisi:16}),{x,z,y:h-.04})
        r.pasang('genteng',bubut([[j*1.42,0],[j*1.26,.1],[.05,1.02],[0,1.05]],{sisi:18}),{x,z,y:h+.14,warna:'#3f74c8',bahan:{lapuk:bersih}})
        r.pasang('kuningan',bola(.08,{sisi:8}),{x,z,y:h+1.12});m.jendela(r,{x,z:z+j*.98,y:h*.62,l:.16,t:.3})
      }
      m.pintu(r,{z:.82,l:.62,t:.86,warna:'#8a5a3a'});for(const s of [-1,1])m.jendela(r,{x:s*.38,y:1.3,z:.24,l:.22,t:.34})
      r.pasang('kayuGelap',tabung(.04,.03,.95,{sisi:6,r:0}),{y:1.95,z:-.35});m.pitaMini(r,[[.02,2.72,-.35],[.32,2.78,-.28],[.66,2.68,-.35]],{lebar:.34,warna:merah})
    })
    X.lampuUtama([0,1.1,.9],1.4)
  }},
  {nama:'Galangan Bulan Madu',tinggi:5.3,isi(X){
    tanah(X,{atas:'batu',warna:'#eddba6',tebing:'batu',warnaTebing:'#b8945c',lapuk:bersih,biji:11})
    for(const [x,z,r] of [[-1.6,-1,.36],[1.75,-.9,.28],[.2,1.65,.3],[1.9,.55,.2]])X.pasang('batu',cincin(r,r*.3,{sisi:20,ruas:6}),{x,z,y:-r*.2,sy:.6,warna:'#e0c98c',bahan:{lapuk:bersih}})
    X.di({z:-.3},r=>{
      r.pasang('kuningan',bubut([[.86,0],[.78,.16],[.3,.34],[.15,.66],[.12,2.5],[.2,2.62],[0,2.7]],{sisi:22}));r.pasang('lampu',bintang(.28,.12,{r:0}),{y:3.02})
      r.gerak(q=>{
        q.pasang('kuningan',balok(3.3,.15,.18,{r:.05}),{y:-.07})
        for(const s of [-1,1])q.di({x:s*1.55},p=>{
          for(const [a,b] of [[-.5,0],[.5,0],[0,.5],[0,-.5]])p.pasang('besi',tali([[0,0,0],[a,-1.25,b]],{r:.022,sisi:4,ruas:1}))
          p.pasang('kuningan',bubut([[0,-1.46],[.4,-1.44],[.66,-1.3],[.7,-1.24]],{sisi:24}));p.pasang('kuningan',tabung(.66,.66,.04,{sisi:24,r:0}),{y:-1.3})
          if(s<0)for(const [x,z] of [[-.26,.1],[.26,.1],[0,-.22]])guci(p,{x,z,y:-1.26})
          else for(const [x,z,h] of [[-.24,.08,.5],[.22,.12,.34],[.04,-.26,.42]]){p.pasang('tembaga',tabung(.2,.2,h,{sisi:16}),{x,z,y:-1.26});p.pasang('kuningan',bola(.1,{sisi:9}),{x,z,y:-1.26+h})}
        })
      },(g,t)=>{g.position.set(0,2.5,0);g.rotation.z=.06*sin(t*.7)})
    })
    guci(X,{x:-1.65,z:.75,s:1.7});guci(X,{x:-1,z:1.3,s:1.25});guci(X,{x:1.45,z:1.1,s:1.5})
  }},
  {nama:'Sabuk Kristal',tinggi:5,isi(X){
    tanah(X,{atas:'batu',warna:'#7080cc',warnaTebing:'#454f9c',lapuk:bersih,biji:15})
    // Polanya berulang tiga-tiga, dan tingginya ikut berulang supaya terbaca tanpa warna.
    const w=['#ff6f9f','#4fb0ff','#ffc53d'],pancar=['#ff3f7f','#2f7fff','#ff9a1f'],h=[1.3,.72,1]
    for(let i=0;i<9;i++){
      const a=(205-28.75*i)*PI/180,x=1.85*cos(a),z=.35-1.4*sin(a),k=h[i%3]
      X.pasang('polos',kristal(.34*k,1.65*k,{biji:i+2}),{x,z,y:-.06,rz:-x*.05,...cerah(w[i%3],pancar[i%3],.5)});X.pasang('marmer',tabung(.27,.24,.09,{sisi:9}),{x:x*.6,z:.5+(z-.35)*.55,y:-.02,ry:i})
    }
    X.di({z:.95},r=>{r.pasang('marmer',tabung(.56,.5,.24,{sisi:18}));r.pasang('lampu',cincin(.36,.05,{sisi:22,ruas:6}),{y:.24})})
    X.gerak(r=>r.pasang('polos',kristal(.3,1,{biji:21}),{y:-.5,...cerah(w[0],pancar[0],.5)}),(g,t)=>{g.position.set(0,1.05+.07*sin(t*1.2),.95);g.rotation.y=t*.6})
  }},
  {nama:'Galangan Modul',tinggi:5.9,isi(X){
    dek(X,{r:2.95,sisi:4,warna:'#4a6a9a'})
    const susun=[[3,2,1],[2,2,1],[1,1,0]],w=['#4f8fd0','#f2bd52','#e0605a']
    susun.forEach((b,i)=>b.forEach((n,j)=>{for(let k=0;k<n;k++)X.pasang('mainan',balok(.66,.66,.66,{r:.05}),{x:-1.35+.68*j,y:.04+.68*k,z:-.9+.68*i,warna:w[k]})}))
    X.di({x:1.45,z:-1,y:.03},r=>{
      r.pasang('batu',balok(.8,.24,.8),{warna:'#a8a39b'});r.pasang('kuningan',balok(.26,3.25,.26,{serat:'y'}),{y:.1})
      r.pasang('kuningan',balok(2.8,.2,.24),{x:-.72,y:3.28});r.pasang('besi',balok(.46,.46,.5),{x:.62,y:3});r.pasang('kuningan',tali([[-.1,2.4,0],[-.8,3.3,0]],{r:.05,sisi:5,ruas:1}));r.pasang('lampu',bola(.13,{sisi:9}),{y:3.48})
    })
    X.gerak(r=>{r.pasang('besi',tali([[0,0,0],[0,-.85,0]],{r:.03,sisi:5,ruas:1}));r.pasang('mainan',balok(.66,.66,.66,{r:.05}),{y:-1.5,warna:'#5aa86a'})},(g,t)=>{g.position.set(-.05,3.35,-1);g.rotation.z=.06*sin(t*1.1)})
    m.kratMini(X,{x:1.45,z:.95,y:.03,s:.62,ry:-.3});m.lenteraMini(X,{x:-1.75,z:1.2,y:.03,s:1.1});m.lenteraMini(X,{x:.6,z:1.35,y:.03,s:.9})
  }}
]
