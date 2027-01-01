// Tempat meja percobaan berdiri. Mejanya sama, tempatnya mengikuti pelajaran: bengkel dermaga, rumah kaca,
// dapur percobaan dan pelataran bintang. Lantainya di y -1,16, Kila dan Tera duduk di z -1,34.
import {TAU,batu,bintang,bola,bubut,cincin,gugusKristal,helai,kotak,lengkungan,lengkungProfil,papan,perakit,pulau,tabung,tali} from '../petualangan/mesin/bentuk.mjs'
import {krat,lentera,mercusuar,pagarTali,rumah,tiangLentera,tong} from '../petualangan/mesin/perabot.mjs'
import {pengacak} from '../petualangan/logika.mjs'

const {PI,sin,cos}=Math,LANTAI=-1.16
const pagi={zenit:'#2b7fce',tengah:'#74c2ec',ufuk:'#cdeaf4',bawah:'#3f97a0',awan:.18,bintang:0,cahayaLangit:1.3,nebula:['#ffffff','#bfe6ff'],
  matahari:{putar:-46,angkat:47,warna:'#fff0d2',kuat:3.5}},
sore={zenit:'#2b4f94',tengah:'#c98fae',ufuk:'#ffc887',bawah:'#4b7d92',awan:.3,bintang:.3,cahayaLangit:1.15,nebula:['#ff9f8a','#8f7fe0'],
  matahari:{putar:-52,angkat:36,warna:'#ffdca6',kuat:3.8}},
// Langitnya malam, tetapi mejanya tetap diterangi lampu supaya warna dan bayangan percobaan terbaca.
malam={zenit:'#0a1440',tengah:'#24397f',ufuk:'#6a79bd',bawah:'#1a2f5a',awan:.14,bintang:1.35,cahayaLangit:1.2,nebula:['#5a62c4','#3a86b0'],
  matahari:{putar:-46,angkat:47,warna:'#ffe9c8',kuat:2.7}}
export const rona={
  pagi:{angkat:[0,.001,.006],tengah:[1.05,1.03,1],terang:[1.07,1.03,.97],jenuh:1.24,kontras:1.08},
  senja:{angkat:[-.002,.004,.016],tengah:[1.03,1.02,1],terang:[1.05,1.01,.95],jenuh:1.12,kontras:1.05}
}
const cerah={warna:'#bfe3f0',cahaya:'#fff3dc'},hangat={warna:'#e3c9c4',cahaya:'#ffe2b4'},biru={warna:'#4f68a8',cahaya:'#a9bdf0'}
export const tempat={
  F:{bangun:dermaga,langit:pagi,kabut:cerah,rona:'pagi',taplak:'#e9ac3f',tepi:'#fff1cf'},
  B:{bangun:rumahKaca,langit:pagi,kabut:cerah,rona:'pagi',taplak:'#4fa66a',tepi:'#eaf6d4'},
  K:{bangun:dapur,langit:sore,kabut:hangat,rona:'senja',taplak:'#7a61b8',tepi:'#eadfff'},
  E:{bangun:pelataran,langit:pagi,kabut:cerah,rona:'pagi',taplak:'#2f7fb4',tepi:'#dff1ff',malam:{langit:malam,kabut:biru,rona:'senja',air:['#2f7f9c','#12345c']}},
  T:{bangun:dermaga,langit:sore,kabut:hangat,rona:'senja',taplak:'#25808a',tepi:'#ffe9b8'}
}

/** Lantai papan di depan laut, pagar tali dan barang bengkel. */
function dermaga(R){
  for(let i=0;i<9;i++)R.pasang('kayuTua',papan(15,.5,.1,{biji:i+20}),{y:-1.26,z:-3.5+i*.54})
  for(let i=0;i<8;i++)R.pasang('kayuTua',tabung(.14,.12,1.2,{sisi:9}),{x:-7+i*2,y:-2.4,z:-3.6})
  pagarTali(R,[-6.4,-4.2,-2.1,0,2.1,4.2,6.4].map(x=>[x,LANTAI,-3.55]),{tinggi:.7})
  tong(R,{x:-3.7,y:LANTAI,z:-2.3,s:.95});krat(R,{x:3.75,y:LANTAI,z:-2.35,s:1.15,ry:.2});krat(R,{x:3.65,y:-.36,z:-2.4,s:.7,ry:-.2})
  tiangLentera(R,{x:-4.6,y:LANTAI,z:-2.9,tinggi:2.7,lengan:.6});tiangLentera(R,{x:4.9,y:LANTAI,z:-2.9,tinggi:2.7,lengan:-.6})
}

const pot=(R,s,letak,warna='#c96f4a')=>R.di({...letak,s},r=>{
  r.pasang('mainan',bubut([[0,0],[.15,0],[.2,.26],[.235,.26],[.235,.33],[.19,.33],[.18,.29],[0,.29]],{sisi:12}),{warna,bahan:{kasar:1.3}})
  r.pasang('kayuTua',tabung(.18,.18,.02,{sisi:14,r:0}),{y:.28,warna:'#5d3a22'})
})
/** Rumpun daun dari satu titik. `rebah` mendekati 0 berarti tegak, mendekati 1 menjuntai. */
const rimbun=(R,x,y,z,{n=9,p=.5,l=.07,rebah=.4,warna=['#5aa148','#7cc063'],biji=1}={})=>{
  const g=pengacak(biji*131+7)
  for(let i=0;i<n;i++)R.pasang('daun',helai(p*g.antara(.75,1.15),l,p*(.5-rebah*.3),{ruas:5}),{x,y,z,ry:i*2.4+g(),rz:1.15-rebah*1.5-g()*.3,warna:warna[i%warna.length],bahan:{angin:.012}})
}
/** Rumah kaca: rangka putih berlengkung, rak pot di kiri dan kanan, kebun di baliknya. */
function rumahKaca(R){
  for(let i=0;i<5;i++)for(let j=0;j<9;j++)R.pasang('marmer',kotak(1.24,.1,.96,{r:.03}),{x:-5+j*1.27+(i%2)*.3,y:-1.26,z:-3.1+i*.99,warna:(i+j)%2?'#d8cdb6':'#e6dcc6'})
  const z=-3.55,putih='#f4f7ee',ringan={tanpaBayang:true}
  for(const [y,w] of [[0,'#cf8a68'],[.17,'#c57c5b'],[.34,'#d3926f']])for(let i=0;i<13;i++)R.pasang('mainan',kotak(.9,.155,.22,{r:.03}),{x:-5.7+i*.93+(y===.17?.45:0),y:LANTAI+y,z,warna:w,bahan:{kasar:1.3}})
  R.pasang('marmer',kotak(12.6,.09,.34,{r:.03}),{y:LANTAI+.51,z})
  // Rusuknya menyambung dari dinding ke atap yang melengkung ke arah penonton.
  for(let i=-3;i<=3;i++){
    const x=i*1.62
    R.pasang('mainan',tali([[x,LANTAI+.55,z],[x,1.5,z],[x,3.2,z+.02],[x,4.15,z+.5],[x,4.75,z+1.5],[x,4.95,z+2.7]],{r:.045,sisi:7,ruas:22}),{warna:putih,bahan:ringan})
    if(i<3)R.pasang('mainan',tali([[x+.05,2.45,z],[x+.5,2.98,z],[x+.81,3.12,z],[x+1.12,2.98,z],[x+1.57,2.45,z]],{r:.026,sisi:6,ruas:14}),{warna:putih,bahan:ringan})
  }
  for(const [y,d] of [[.75,0],[2.45,0],[4.15,.5],[4.75,1.5]])R.pasang('mainan',kotak(9.9,.06,.06,{r:.02}),{y,z:z+d,warna:putih,bahan:ringan})
  for(const s of [-1,1]){
    for(const y of [-.32,.62])R.pasang('kayu',kotak(1.9,.07,.5,{r:.02}),{x:s*3.55,y,z:-2.95,warna:'#d9ab72'})
    for(const x of [2.7,4.4])R.pasang('kayuGelap',kotak(.08,2.2,.08,{r:.015}),{x:s*x,y:LANTAI,z:-3.1})
    pot(R,1,{x:s*3.05,y:-.25,z:-2.9});rimbun(R,s*3.05,.05,-2.9,{biji:3+s,p:.55})
    pot(R,.9,{x:s*3.85,y:-.25,z:-2.9},'#4f9aa0');rimbun(R,s*3.85,.02,-2.9,{biji:6+s,p:.42,l:.09,rebah:.7,warna:['#74bd5e','#a5d37a']})
    pot(R,.85,{x:s*2.95,y:.69,z:-2.9},'#e0b04c');rimbun(R,s*2.95,.94,-2.9,{biji:9+s,p:.46,l:.05,rebah:.15,warna:['#4f9a45','#86c868']})
    pot(R,1,{x:s*3.75,y:.69,z:-2.9});R.pasang('daun',tali([[0,0,0],[.05,.3,0],[-.03,.62,0],[.02,.9,0]],{r:.03,sisi:7,ruas:14,lancip:.5}),{x:s*3.75,y:.97,z:-2.9,warna:'#5b9a48'})
    for(let i=0;i<6;i++)R.pasang('daun',helai(.34,.08,.08,{ruas:5}),{x:s*3.75,y:1.1+i*.13,z:-2.9,ry:i*2.3,rz:.2,warna:i%2?'#6cb255':'#4f9a45'})
    // Pot gantung dengan sulur menjuntai.
    R.pasang('kain',tali([[s*1.62,4.15,z+.55],[s*1.62,3.02,z+.55]],{r:.012,sisi:5,ruas:3}),{warna:'#cdb07a'})
    pot(R,.95,{x:s*1.62,y:2.72,z:z+.55},'#e07a5f');rimbun(R,s*1.62,2.98,z+.55,{biji:20+s,n:13,p:.62,l:.06,rebah:1,warna:['#7cc063','#5aa148']})
  }
  // Kebun di luar kaca: gundukan hijau dengan pohon membulat.
  const k=pulau(7.5,{biji:12,tinggi:(x,z)=>.55+.12*sin(x*1.3),dalam:2,landai:.5,cincinan:10,sisi:34})
  R.di({y:-1.9,z:-11.5,sz:.62},r=>{
    r.pasang('rumput',k.atas,{warna:'#8cbf58'}).pasang('batuKarang',k.tebing)
    for(const [x,z,s,w] of [[-5.2,1,1.15,0],[-3.2,-1.4,1.5,1],[-1.2,.8,.95,2],[1.1,-1.2,1.35,0],[3,.9,1.05,1],[5,-.6,1.4,2]])r.di({x,y:.55,z,s,sz:s*1.5},q=>{
      q.pasang('kayuTua',tali([[0,0,0],[.06,.5,0],[0,1.05,0]],{r:.13,sisi:8,ruas:8,lancip:.6}))
      for(const [a,b,c,d] of [[0,1.25,0,.72],[-.5,1.05,.2,.5],[.52,1.1,.1,.52],[.1,1.75,-.1,.5]])q.pasang('daun',bola(d,{sisi:11}),{x:a,y:b-d*.3,z:c,warna:['#5fa84d','#79bd59','#4f9a55'][(w+(a>0))%3]})
    })
  })
}

const stoples=(R,x,y,z,isi,{r=.13,t=.32}={})=>{
  R.pasang('mainan',tabung(r*.9,r*.9,t*.62,{sisi:10,r:0}),{x,y:y+.015,z,warna:isi}).pasang('kaca',tabung(r,r,t,{sisi:12,r:0}),{x,y,z}).pasang('kayuMuda',tabung(r*.95,r*.88,.06,{sisi:10,r:0}),{x,y:y+t,z})
}
/** Dapur percobaan: dinding hangat dengan jendela besar ke laut, rak stoples, dan panci tembaga. */
function dapur(R){
  const z=-3.3,W='#f1d9b4',dinding={tanpaBayang:true}
  for(let i=0;i<9;i++)R.pasang('kayu',papan(13,.52,.1,{biji:i+40}),{y:-1.26,z:-3.1+i*.54,warna:['#b98252','#c58e5c','#ad7748'][i%3]})
  // Matahari sore datang dari balik dinding ini, jadi dindingnya tidak menghalangi cahaya ke meja.
  // Dindingnya empat bidang di sekeliling jendela, lalu bingkai lengkung menutup sudutnya.
  for(const s of [-1,1])R.pasang('marmer',kotak(4.4,7.2,.24,{r:.02}),{x:s*3.9,y:LANTAI,z,warna:W,bahan:dinding})
  R.pasang('marmer',kotak(3.5,1.62,.24,{r:.02}),{y:LANTAI,z,warna:W,bahan:dinding}).pasang('marmer',kotak(3.5,2.75,.24,{r:.02}),{y:3.3,z,warna:W,bahan:dinding})
  R.pasang('marmer',lengkungan(3.16,2.9,.34,{bingkai:.2}),{y:.44,z:z+.06,warna:'#fff3dc',bahan:dinding})
  for(const s of [-1,1])R.pasang('marmer',kotak(.34,1.3,.22,{r:.02}),{x:s*1.66,y:2.2,z:z-.02,warna:W,bahan:dinding})
  R.pasang('kayu',kotak(3.7,.1,.5,{r:.03}),{y:.4,z:z+.16,warna:'#a86e42'})
  for(const x of [-.53,.53])R.pasang('kayuGelap',kotak(.06,2.55,.07,{r:.01}),{x,y:.46,z})
  R.pasang('kayuGelap',kotak(3.1,.06,.07,{r:.01}),{y:1.72,z})
  // Sabuk ubin berseling di bawah jendela.
  for(let j=0;j<2;j++)for(let i=0;i<24;i++)R.pasang('mainan',kotak(.38,.38,.05,{r:0}),{x:-4.6+i*.4,y:-.5+j*.4,z:z+.13,warna:(i+j)%2?'#4f9aa0':'#fdf3de',bahan:{kasar:.45}})
  const warna=['#d8553f','#f3b83a','#7fae52','#8d66cf','#e58a5c','#3f83cf','#c9a06a','#e9e2d2']
  for(const s of [-1,1]){
    for(const [k,y] of [[0,.62],[1,1.5]]){
      R.pasang('kayu',kotak(1.75,.08,.42,{r:.02}),{x:s*2.95,y,z:z+.3,warna:'#a86e42'})
      for(const x of [-.7,.7])R.pasang('kuningan',tali([[0,-.22,-.18],[0,-.04,-.1],[0,0,.14]],{r:.018,sisi:6,ruas:8}),{x:s*2.95+x,y,z:z+.3})
      for(let i=0;i<4;i++)if(k*7+i!==(s>0?9:1))stoples(R,s*2.95-.62+i*.41,y+.08,z+.3,warna[(i+k*3+(s>0?4:0))%8],{t:.26+.1*((i+k)%2)})
    }
    // Panci dan sendok tembaga di palang gantung.
    R.pasang('kuningan',tali([[s*3.9,2.72,z+.34],[s*2,2.72,z+.34]],{r:.024,sisi:7,ruas:3}))
    for(const [x,r] of [[2.3,.2],[2.85,.26],[3.42,.18]]){
      R.pasang('besi',tali([[s*x,2.72,z+.34],[s*x+.02,2.58,z+.36],[s*x,2.5,z+.34]],{r:.011,sisi:5,ruas:6}))
      R.di({x:s*x,y:2.5-r*2.1,z:z+.36,rx:PI/2-.1},q=>q.pasang('tembaga',bubut(lengkungProfil([[0,0],[r*.8,.01],[r,.07],[r*1.02,.15],[r*.96,.15],[r*.9,.08],[0,.04]],10),{sisi:16})).pasang('tembaga',kotak(.05,.02,r*1.3,{r:.008}),{z:-r*1.5,y:.1}))
    }
  }
  pot(R,.8,{x:-1.05,y:.5,z:z+.2},'#4f9aa0');rimbun(R,-1.05,.74,z+.2,{biji:5,n:10,p:.3,l:.045,rebah:.5})
  lentera(R,{x:0,y:3.05,z:z+.5,gantung:true,s:.9})
}

/** Pelataran bintang: lantai batu berhias bintang, pagar marmer, teropong dan bola cincin langit. */
function pelataran(R){
  for(let i=0;i<6;i++)for(let j=0;j<10;j++)R.pasang('batu',kotak(1.2,.1,.86,{r:.025}),{x:-5.6+j*1.23+(i%2)*.4,y:-1.26,z:-3.2+i*.88,warna:['#7f8bb0','#8c97ba','#7480a6'][(i*2+j)%3],bahan:{lapuk:[0,.1,0,.5]}})
  for(const x of [-3.5,3.5])R.pasang('kuningan',bintang(.42,.02,{rebah:true,r:.004}),{x,y:LANTAI+.005,z:-1.9})
  const z=-3.6
  R.pasang('marmer',kotak(13,.16,.42,{r:.04}),{y:LANTAI,z,warna:'#dfe4f4'}).pasang('marmer',kotak(13,.14,.4,{r:.05}),{y:LANTAI+.86,z,warna:'#eef1fb'})
  const balus=bubut(lengkungProfil([[.1,0],[.07,.07],[.13,.24],[.06,.46],[.06,.52],[.1,.6],[.1,.7]],9),{sisi:8})
  for(let i=0;i<23;i++)R.pasang('marmer',balus,{x:-5.5+i*.5,y:LANTAI+.16,z,warna:'#dfe4f4'})
  for(const x of [-2.05,2.05]){
    R.pasang('marmer',kotak(.46,1.16,.5,{r:.04}),{x,y:LANTAI,z,warna:'#eef1fb'})
    lentera(R,{x,y:0,z,s:.95})
  }
  // Teropong di kiri.
  R.di({x:-3.35,y:LANTAI,z:-2.55,ry:-.5,s:1.25},r=>{
    for(let i=0;i<3;i++)r.pasang('kayuGelap',tabung(.045,.035,1.3,{sisi:8}),{x:.34*cos(TAU*i/3+.5),z:.34*sin(TAU*i/3+.5),rz:.26*cos(TAU*i/3+.5),rx:-.26*sin(TAU*i/3+.5)})
    r.pasang('kuningan',bola(.11,{sisi:16}),{y:1.2})
    r.di({y:1.36,rx:.75},q=>{
      q.pasang('biru',tabung(.13,.15,1.15,{sisi:22}),{y:-.42}).pasang('kuningan',cincin(.15,.026,{sisi:24}),{y:.68}).pasang('kuningan',cincin(.135,.024,{sisi:24}),{y:-.1}).pasang('kuningan',tabung(.08,.07,.26,{sisi:16}),{y:-.66})
    })
  })
  // Bola cincin langit di kanan: cincin meridian, ekuator dan jalur miring.
  R.di({x:3.3,y:LANTAI,z:-2.6,s:1.2},r=>{
    r.pasang('marmer',bubut([[0,0],[.34,0],[.34,.08],[.2,.16],[.13,.5],[.13,.86],[.24,.98],[.24,1.04],[0,1.04]],{sisi:24}),{warna:'#dfe4f4'})
    r.di({y:1.6},q=>{
      for(const [rx,rz,j] of [[PI/2,0,.52],[0,.2,.49],[0,.62,.46],[PI/2,PI/2,.5]])q.di({rx,rz},k=>k.pasang('kuningan',cincin(j,.018,{sisi:32,ruas:5}),{y:-.018}))
      q.pasang('biru',bola(.15,{sisi:18}),{y:-.15}).pasang('kuningan',tabung(.012,.012,1.1,{sisi:6}),{y:-.55,rz:0})
    })
  })
}

/** Meja, tempatnya, lalu teluk di kejauhan. */
export function bangunTempat(M,T){
  M.aturLangit({...T.langit,biji:5,pantulTanah:'#d9b98c',kabut:{jauh:.005,rendah:.005,surut:.4,mulai:16,...T.kabut}})
  const [dangkal,dalam]=T.air||['#4fc4bb','#1c6f8c']
  M.aturAir({y:-1.75,pusat:[0,-14],petak:52,dangkal,dalam,ombak:.55,jernih:.9})
  const R=perakit(M)
  // Meja kerja dari papan tebal, dengan taplak sesuai pelajarannya.
  for(let i=0;i<6;i++)R.pasang('kayu',papan(6.6,.53,.13,{biji:i+3}),{y:-.13,z:-1.5+i*.55,warna:['#c8925c','#bd8650','#cf9b66'][i%3]})
  R.pasang('kayuGelap',kotak(6.3,.26,.1,{r:.03}),{y:-.4,z:1.42}).pasang('kayuGelap',kotak(6.3,.26,.1,{r:.03}),{y:-.4,z:-1.62})
  for(const x of [-2.9,2.9])for(const z of [-1.5,1.3])R.pasang('kayuGelap',kotak(.24,1.05,.24,{r:.04}),{x,y:LANTAI,z})
  R.pasang('kain',kotak(4.7,.024,2.3,{r:.008}),{y:0,z:.02,warna:T.tepi}).pasang('kain',kotak(4.5,.026,2.1,{r:.008}),{y:.004,z:.02,warna:T.taplak})
  T.bangun(R)
  // Tumpukan peti tempat Kila dan Tera menonton percobaan.
  for(const k of [-1,1]){krat(R,{x:k*1.72,z:-1.34,s:.74,ry:-k*.12});krat(R,{x:k*1.7,y:.52,z:-1.34,s:.6,ry:k*.1})}
  R.jadi(M.adegan,{nama:'meja'})
  // Teluk di kejauhan: mercusuar, dua pulau, dan rumah berkubah.
  const J=perakit(M),daratan=(r,R,biji,atas)=>{const p=pulau(R,{biji,tinggi:()=>.45,dalam:2.4,landai:.7,cincinan:12,sisi:36});r.pasang(atas,p.atas).pasang('batuKarang',p.tebing)}
  J.di({x:-9.5,y:-1.95,z:-25},r=>{
    daratan(r,4.6,3,'pasir');mercusuar(r,{tinggi:5.4,r:.95,x:.6,y:.4});rumah(r,{l:2.2,t:1.6,d:1.8,x:-2.2,y:.45,z:.6,atap:'kubah'})
    for(const [x,z,s,b] of [[-3.4,-.9,1.1,2],[2.6,.8,.9,4],[2.2,-1.4,1.3,6]])gugusKristal(r,{x,y:.45,z,s,biji:b})
  })
  J.di({x:11,y:-1.95,z:-30},r=>{
    daratan(r,6,8,'rumput')
    rumah(r,{l:2.6,t:2,d:2,x:-1.4,y:.55,z:.8});rumah(r,{l:2,t:1.5,d:1.8,x:1.8,y:.55,z:1.4,warna:'#efc9a0'})
    for(const [x,z,s,b] of [[-4,.4,1.4,3],[3.8,-.4,1.6,5],[.4,-2.4,1.8,7]])gugusKristal(r,{x,y:.5,z,s,biji:b})
  })
  for(const [x,z,s,b] of [[-3.5,-15,.7,2],[5.6,-13,.9,6],[1.5,-21,.6,9]])J.pasang('batu',batu(s,{biji:b}),{x,y:-2.2,z})
  J.jadi(M.adegan,{nama:'teluk'})
}
