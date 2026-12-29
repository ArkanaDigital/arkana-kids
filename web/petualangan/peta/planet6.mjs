// Kelas 6 · Cahaya yang Pulang Terakhir. Laut malam yang luas. Enam pelampung berlampu menunjukkan jalan ke Kota Balok.
import * as m from './mini.mjs'
import {tempat} from './tata.mjs'
const {balok,tabung,bubut,bola,bintang,pahat,cincin,tali,kubah,kristal,TAU}=m
const {PI,sin,cos}=Math

const nila='#3a4f86',emas='#ffc65a',putih='#e8ecf6'
const karang=(T,o={})=>m.pulauMini(T,{r:1.9,t:.4,dalam:1.5,atas:'batu',warna:'#5f6c92',tebing:'batuKarang',warnaTebing:'#3f4a74',gelombang:.2,sisi:26,cincinan:7,...o})
/** Panggung logam terapung dengan pelampung di tiga sisinya. */
const panggung=(T,{r=1.7,y=.36}={})=>{
  T.pasang('besi',tabung(r,r*.96,.24,{sisi:6}),{y:y-.24,ry:PI/6});T.pasang('kayu',tabung(r*.86,r*.86,.05,{sisi:6,r:0}),{y,ry:PI/6,warna:'#8f7355'})
  for(let i=0;i<6;i++){const a=TAU*i/6;T.pasang('cat',bola(.27,{sisi:10}),{x:r*cos(a),z:r*sin(a),y:y-.5,warna:i%2?'#e8a23c':putih})}
}

export default {
  latar:{gelap:'#050920',dalam:'#1a2d66',nebula:['#4a72d0','#7a4ab0']},
  udara:'#7fb0ff',rona:'malam',badan:{jenis:'malam',warna:['#0a1a40','#1c4a7c','#ffb65c'],biji:7},
  lampuKota:{lampu:'#ffc27a'},
  air:{jenis:'air',dangkal:'#2f7fa8',dalam:'#0a2550',buih:'#cfe6ff',ombak:.55,jernih:.9},
  bahan:{batu:{lapuk:[.1,.1,1,.5]},batuKarang:{lapuk:[.1,.1,1,.5]},bata:{lapuk:[.12,.1,1,.5]},genteng:{lapuk:[.08,.1,0,.5]}},
  ombak:{laguna:'#2a6fb4',garis:'#9fd0ff',jalin:.85},tumpahan:{warna:'#a9c8ff',kuat:.6},
  bulan:{warna:'#e2deea',jari:.7},pijak:.12,serbuk:['#ffe2a8','#ffd08a','#ffb36b'],
  dasar(R,{p}){
    // Jalur pelampung dari laut lepas ke Kota Balok. Satu menyala untuk tiap cahaya yang sudah pulang.
    const nyala=p.keadaan.filter(k=>k==='tamat').length,[kx,kz]=tempat[6][5].bangunan
    for(let i=0;i<6;i++){
      const f=i/5,x=-3.1+(kx-1.5+3.1)*f+.55*sin(f*PI),z=.9-1.5*sin(f*PI)+(kz+.2-.9)*f
      R.di({x,z,s:.62+.1*f},r=>{
        r.pasang('cat',bubut([[.5,0],[.62,.16],[.5,.34],[.2,.5]],{sisi:14}),{y:-.12,warna:i%2?putih:'#e0683f'})
        r.pasang('besi',tabung(.05,.05,.62,{sisi:6,r:0}),{y:.34});r.pasang(i<nyala?'lampu':'polos',bola(.2,{sisi:10}),{y:.9,warna:i<nyala?'#ffd58a':'#7a86ae'})
        r.pasang('kuningan',bubut([[.24,0],[.2,.06],[0,.2]],{sisi:10}),{y:1.24})
      })
    }
    for(const [x,z,b] of [[-7.6,1.6,3],[7.6,2.8,5],[-.4,-7.2,7],[-6.4,-4.7,9],[6.6,-4.2,2],[-3,6.6,4]])m.batuanMini(R,{x,z,jumlah:4,sebar:.8,besar:.6,biji:b,warna:'#4f5c86'})
  },
  tempat:[
    // 1 Perekam: kotak pesan dengan dua gulungan dan piringan penerima.
    T=>{
      panggung(T)
      T.di({y:.4,z:-.35},r=>{
        r.pasang('kayu',balok(1.9,1.15,.85,{r:.06}),{warna:'#a5683c'});r.pasang('kuningan',balok(1.66,.92,.08),{y:.12,z:.42})
        for(const s of [-1,1])r.gerak(q=>{
          q.pasang('kayuGelap',tabung(.32,.32,.09,{sisi:20,r:0}).rotateX(PI/2));for(let i=0;i<3;i++)q.pasang('cat',balok(.12,.24,.05),{rz:TAU*i/3,y:.17*cos(TAU*i/3)-.12*cos(TAU*i/3),x:-.05*sin(TAU*i/3),z:.09,warna:putih})
        },(g,t)=>{g.position.set(s*.42,.66,.47);g.rotation.z=-t*.8})
        r.pasang('lampu',balok(.9,.14,.06,{r:.02}),{y:.2,z:.47,warna:'#ff9f6a'})
        r.di({x:.55,y:1.14,z:-.1,rx:.75,ry:-.4},q=>{q.pasang('besi',tabung(.05,.05,.4,{sisi:6,r:0}));q.pasang('marmer',bubut([[0,0],[.3,.06],[.56,.24],[.6,.3],[.5,.2],[.28,.1],[0,.05]],{sisi:18}),{y:.36,warna:putih});q.pasang('kuningan',tabung(.03,.03,.42,{sisi:5,r:0}),{y:.4});q.pasang('polos',bola(.08,{sisi:8}),{y:.78,warna:'#e0605a'})})
      })
      m.kratMini(T,{x:-1.05,z:.55,y:.4,s:.4,ry:.3})
    },
    // 2 Layar Surya: empat layar emas di atas tiang bersilang.
    T=>{
      panggung(T,{r:1.75})
      T.pasang('besi',tabung(.12,.1,1.1,{sisi:8,r:0}),{y:.36,z:-.4})
      T.gerak(r=>{
        for(let i=0;i<4;i++){
          const a=TAU*i/4+PI/4
          r.pasang('kayu',tabung(.055,.04,1.85,{sisi:6,r:0}),{rz:a,z:-.06})
          // Tiap layar segitiga dengan tepi luar melengkung ke dalam, dari tiga lembar yang makin lebar.
          r.di({rz:TAU*i/4},q=>{
            for(let j=0;j<3;j++){
              const y=[.32,.62,.94,1.3],a=y[j]+.03,b=y[j+1]-.02,c=j===2?.22:.05
              q.pasang('polos',pahat([[-a*.88,a],[a*.88,a],[b*.88,b],[b*.4,b-c*.8],[0,b-c],[-b*.4,b-c*.8],[-b*.88,b]],.035,{r:0}),{warna:j%2?'#ffe09a':'#f7b544',bahan:{kasar:.32,pancar:'#ff9a3a',terang:.34}})
            }
          })
        }
        r.pasang('cat',tabung(.3,.3,.3,{sisi:16}).rotateX(PI/2),{z:-.15,warna:nila});r.pasang('kuningan',bintang(.2,.06,{r:0}),{z:.17})
      },(g,t)=>{g.position.set(0,2.05,-.4);g.rotation.y=.28*sin(t*.3);g.rotation.z=.05*sin(t*.4)})
      m.lenteraMini(T,{x:-1.15,z:.5,y:.38,s:.85});m.lenteraMini(T,{x:1.15,z:.5,y:.38,s:.85})
    },
    // 3 Stasiun Bintang: gelang besar berputar di atas pilar.
    T=>{
      karang(T,{r:1.9,biji:12})
      T.lampuUtama([0,2.15,-.3],1.5)
      T.di({y:.38,z:-.4},r=>{
        r.pasang('batu',tabung(.72,.6,.26,{sisi:12}),{warna:'#8b95bb'});r.pasang('cat',bubut([[.32,0],[.2,.5],[.2,1],[.34,1.24]],{sisi:14}),{y:.22,warna:putih})
        r.pasang('cat',bola(.5,{sisi:18}),{y:1.28,warna:putih});r.pasang('lampu',cincin(.51,.06,{sisi:24,ruas:6}),{y:1.72})
        r.gerak(q=>{
          q.pasang('cat',cincin(1.42,.19,{sisi:36,ruas:9}),{y:-.19,warna:'#c8d2ea'});for(let i=0;i<4;i++)q.pasang('besi',tali([[.4*cos(TAU*i/4),0,.4*sin(TAU*i/4)],[1.3*cos(TAU*i/4),0,1.3*sin(TAU*i/4)]],{r:.07,sisi:6,ruas:1}))
          for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;q.pasang('polos',balok(.34,.17,.1,{r:.02}),{x:1.6*cos(a),z:1.6*sin(a),y:-.09,ry:-a+PI/2,warna:'#ffdf9e',bahan:{pancar:'#ffb65c',terang:.9}});q.pasang('cat',balok(.44,.3,.44),{x:1.42*cos(a+.39),z:1.42*sin(a+.39),y:-.15,ry:-a-.39,warna:i%2?'#e0683f':nila})}
        },(g,t)=>{g.position.y=1.78;g.rotation.set(.32,t*.25,0,'XYZ')})
        r.pasang('besi',tabung(.04,.03,.9,{sisi:6,r:0}),{y:2.2});r.pasang('lampu',bola(.12,{sisi:9}),{y:3.02})
      })
    },
    // 4 Ruang Daya: tiga tabung penyimpan cahaya di depan kubah.
    T=>{
      karang(T,{r:2,biji:15})
      T.di({y:.38,z:-.6},r=>{
        r.pasang('batu',balok(2.6,.24,1.5),{warna:'#8b95bb'});r.pasang('cat',tabung(.98,1.02,.95,{sisi:22}),{y:.2,z:-.1,warna:nila})
        r.pasang('cat',kubah(1.02,.78,{gembung:.12,sisi:22}),{y:1.14,z:-.1,warna:putih});r.pasang('kuningan',cincin(1,.07,{sisi:26,ruas:6}),{y:1.12,z:-.1})
        r.pasang('besi',tabung(.07,.05,.62,{sisi:7,r:0}),{y:1.9,z:-.1});r.pasang('lampu',bola(.16,{sisi:10}),{y:2.42,z:-.1})
        for(const [i,x] of [-.86,0,.86].entries()){
          r.pasang('besi',tabung(.3,.3,.14,{sisi:14}),{x,y:.22,z:.82});r.pasang('lampu',tabung(.23,.23,.5+.22*i,{sisi:14}),{x,y:.34,z:.82,warna:['#8ff0d8','#ffe08a','#ffb07a'][i]})
          r.pasang('polos',tabung(.235,.235,.9-.22*i-.24,{sisi:14,r:0}),{x,y:.84+.22*i,z:.82,warna:'#8b95bb',bahan:{kasar:.15}});r.pasang('besi',tabung(.3,.3,.14,{sisi:14}),{x,y:1.5-.02,z:.82})
        }
      })
      for(const s of [-1,1])m.pipaMini(T,[[s*1.2,.7,.2],[s*1.55,.62,.4],[s*1.6,.4,.9]],{r:.08})
    },
    // 5 Pintu Pasang: gerbang bundar yang membuka saat air laut naik.
    T=>{
      karang(T,{r:2.05,biji:21})
      T.di({y:.34,z:-.45},r=>{
        for(const s of [-1,1]){r.pasang('bata',balok(.72,2.45,1.05,{r:.05}),{x:s*1.42,warna:'#8b9ac8'});r.pasang('batu',balok(.9,.18,1.22),{x:s*1.42,y:2.42,warna:putih});m.lenteraMini(r,{x:s*1.42,y:2.58})}
        r.pasang('besi',cincin(1.12,.17,{sisi:34,ruas:8}).rotateX(PI/2),{y:1.18-.17});r.pasang('kuningan',cincin(1.12,.05,{sisi:34,ruas:6}).rotateX(PI/2),{y:1.18-.05,z:.17})
        for(let i=0;i<8;i++){const a=TAU*i/8;r.pasang('kuningan',bola(.08,{sisi:7}),{x:1.12*cos(a),y:1.1+1.12*sin(a),z:.19})}
        // Dua daun gerbang membuka sebagian. Cahaya dari baliknya baru terlihat saat bab ini selesai.
        for(const s of [-1,1])r.di({x:s*1.02,y:1.18,z:0,ry:s*.95},q=>q.pasang('cat',pahat(Array.from({length:13},(_,i)=>{const a=-PI/2+PI*i/12;return [-s*.98*cos(a)*.98+0,.98*sin(a)]}).map(([x,y])=>[x,y]),.14,{r:0}),{x:0,warna:'#2f8f96'}))
        r.pasang('lampu',tabung(.94,.94,.04,{sisi:28,r:0}).rotateX(PI/2),{y:1.18,z:-.32,warna:'#ffdc9a'})
        r.pasang('batu',balok(2.3,.3,1.3),{y:-.16,warna:'#8b95bb'})
      })
      T.pasang('polos',balok(1.7,.08,1.3,{r:.03}),{y:.36,z:.55,warna:'#6fb8e6',bahan:{kasar:.1,pancar:'#1f6fb0',terang:.5}})
    },
    // 6 Kota Balok yang ditinggalkan di episode pertama. Semua lampunya kembali menyala.
    T=>{
      m.pulauMini(T,{r:2.15,t:.42,biji:4,atas:'pasir',warna:'#d9b98a',tebing:'batuKarang',warnaTebing:'#5c5f86',dalam:1.6})
      T.lampuUtama([0,2.7,-.75],2.1)
      T.di({y:.4,z:-.3},r=>{
        m.rumahMini(r,{x:-1.05,z:-.15,l:1.05,t:.95,d:.95,warna:'#e0683f',warnaAtap:'#3f74c8',jendelaDi:[.24],pintuDi:-.18,ry:.18})
        m.rumahMini(r,{x:1.08,z:-.1,l:1,t:.85,d:.9,warna:'#f2bd52',warnaAtap:'#c9473a',jendelaDi:[-.24],pintuDi:.18,ry:-.2})
        m.menara(r,{x:0,z:-.6,t:1.9,r:.4,belang:2})
        for(const [x,y,z,w,s] of [[-.32,0,.55,'#5aa86a',.42],[.16,0,.62,'#4f8fd0',.42],[-.08,.42,.58,'#e0605a',.42]])m.balokMainan(r,{x,y,z,s,warna:w,ry:x})
      })
      m.untaian(T,[-1.5,1.75,.35],[1.5,1.75,.35],{jumlah:6,kendur:.32,s:.85})
      for(const s of [-1,1])T.pasang('kayuGelap',tabung(.055,.045,1.4,{sisi:6,r:0}),{x:s*1.5,z:.35,y:.38})
      m.dermagaMini(T,{dari:[0,1.5],ke:[0,2.35],y:.42,lebar:.8,dasar:-.5})
    }
  ]
}
