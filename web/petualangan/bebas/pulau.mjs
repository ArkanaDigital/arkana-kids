// Pulau Kubus · Galangan Modul. Rakit kayu tertambat di laguna sebuah planet bercincin. Anak merakit stasiun dari
// kubus modul: panel logam bercat dalam rangka kayu, dengan sudut dan cincin magnet kuningan. Tiap kubus jatuh
// ke tempatnya, menempel, lalu rakitnya turun dan miring sedikit karena bebannya bertambah.
// createBoard() memakai antarmuka yang sama dengan src/papan.mjs, jadi web/pulau.mjs tidak tahu bedanya.
import {Box3,Color,Group,Matrix4,PlaneGeometry,Quaternion,Raycaster,Vector2,Vector3} from '../mesin/tiga.mjs'
import {TAU,batu,bola,bubut,campur,cincin,gerigi,gunung,jepit,kotak,lembut,papan,perakit,pulau,tabung,tali} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {buatMesin,mutuMesin,pilihMutu} from '../mesin/inti.mjs'
import {ingatLuring,modeUji,muatGaya} from '../lingkungan.mjs'
import {buatBunyi} from '../bunyi.mjs'
import {barisan} from './barisan.mjs'

const {PI,sin,cos,tan,abs,min,max,hypot,round,sign,sqrt}=Math
/** Muka air. Geladak rakit di y 0,08 dan kubus pertama berpusat di 0,54, sama dengan papan lama. */
const AIR=-.42,SISI=.92,LAPIS=.94,PISAH=2.15,FOV=36,TEGAK=PI/2-.0001
const WARNA=['#f89730','#0cb59d','#478bee','#eb6260'].map(c=>new Color(c)),TETAP=new Color('#488cec'),SATU=new Color('#0cafa0')
const KAYU=['#c08a58','#cc9763','#b57d4d']

// Dunia di sekeliling rakit. Semuanya di luar jari-jari 14, jadi kamera yang berputar tidak pernah terhalang. --------
function laguna(M){
  const S=perakit(M,{ao:false}),alas=new PlaneGeometry(110,110,80,80).rotateX(-PI/2),q=alas.attributes.position
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),z=q.getZ(i),r=hypot(x,z)
    q.setY(i,AIR-1.25-2.8*lembut(16,46,r)+.95*lembut(4,9,r)*lembut(22,12,r)*gunung(x*.17,3,z*.17,3)+.12*gunung(x*.8,5,z*.8,2))
  }
  alas.computeVertexNormals()
  S.pasang('pasir',alas,{warna:'#ffe7b8',bahan:{skala:.15,lapuk:[0,0,0,0]}})
  for(let i=0;i<22;i++){const a=i*2.4,r=5.2+(i*37%60)/9;S.pasang('batuKarang',batu(.28+(i*13%7)*.07,{biji:i+3,rincian:2,pipih:.6}),{x:r*cos(a),z:r*sin(a),y:AIR-1.2,ry:i,warna:i%3?'#6d8f94':'#c98f7a'})}
  for(const [x,z,r,b,t] of [[-25,-33,7.5,1,2.6],[15,-27,4.6,2,1.5],[33,-9,6.5,3,2.2],[29,22,6,4,1.9],[2,34,7,5,2.3],[-31,17,6.5,6,2],[-35,-9,4.6,7,1.5],[8,-62,13,8,5],[-62,-52,15,9,6]])S.di({x,z,y:AIR},d=>{
    const I=pulau(r,{biji:b+40,tepi:.02,dalam:2.6,sisi:46,cincinan:12,tinggi:(u,v)=>{const k=max(0,1-(u*u+v*v)/(r*r));return -.35+t*k*(.55+.6*gunung(u*.32,b,v*.32,3))}})
    d.pasang('rumput',I.atas,{warna:'#9cc468',bahan:{skala:.4}});d.pasang('batuKarang',I.tebing,{warna:'#b9a58c'})
    d.pasang('pasir',bubut([[r*1.12,-.5],[r*.93,.16],[r*.7,.2]],{sisi:40}),{warna:'#ffe9c4',bahan:{skala:.3}})
    for(let i=0;i<4;i++){const a=i*1.9+b,j=r*(.12+.13*i);d.di({x:j*cos(a),z:j*sin(a),y:I.tinggi(j*cos(a),j*sin(a))-.05},e=>p.pohon(e,{s:.8+(i*7%5)*.13,biji:b*5+i}))}
    d.pasang('batuKarang',batu(r*.2,{biji:b+9,rincian:2,pipih:1.2}),{x:-r*.45,z:r*.3,y:t*.25,warna:'#a89a8c'})
  })
  galangan(S)
  S.jadi(M.adegan,{nama:'laguna',bayang:false})
}

/** Galangan: dermaga, derek dengan modul yang tergantung, cincin stasiun yang setengah jadi, dan bengkelnya. */
function galangan(S){
  S.di({x:-10.5,z:-19,y:AIR,ry:.42},r=>{
    for(let i=0;i<30;i++)r.pasang('kayuTua',papan(3.4,.31,.1,{biji:i+80}),{x:(i-14.5)*.34,y:.62,ry:PI/2,warna:KAYU[i%3]})
    for(let i=0;i<7;i++)for(const z of [-1.45,1.45])r.pasang('kayuTua',tabung(.13,.15,2.6,{sisi:9}),{x:(i-3)*1.62,z,y:-1.7,warna:'#8a6446'})
    r.di({x:-3.5,y:.72},d=>{
      for(const s of [-1,1])d.pasang('kayu',kotak(.2,4.1,.2,{r:.03,serat:'y'}),{x:s*.72,rz:s*.17})
      d.pasang('kuningan',gerigi(14,.42,.1),{y:1.35,z:.24})
      d.pasang('kayu',kotak(5,.22,.22,{r:.03}),{x:1.7,y:3.92,rz:.14})
      d.pasang('kain',tali([[3.9,4.35,0],[3.9,2.35,0]],{r:.035,sisi:5,ruas:2}),{warna:'#d8bf8c'});d.pasang('kain',tali([[-.6,3.75,0],[0,1.4,.2]],{r:.03,sisi:5,ruas:2}),{warna:'#d8bf8c'})
      d.pasang('cat',kotak(1,1,1,{r:.05}),{x:3.9,y:1.3,ry:.4,warna:'#f89730'})
    })
    // Cincin stasiun di dudukannya, dan kubus modul yang menunggu giliran.
    r.di({x:1.6,y:.72,z:-.1},d=>{
      d.pasang('kuningan',cincin(1.25,.13,{sisi:44,ruas:10}),{y:1.5,rx:PI/2,z:0})
      for(let i=0;i<8;i++){const a=TAU*i/8;d.pasang('kuningan',kotak(.2,.34,.34,{r:.03}),{x:1.25*cos(a),y:1.33+1.25*sin(a),z:.06})}
      for(const s of [-1,1])d.pasang('kayu',kotak(.18,.95,.5,{r:.02}),{x:s*.75,rz:s*.5})
    })
    for(const [x,y,z,w] of [[4.1,.72,.5,'#0cb59d'],[4.1,1.68,.5,'#478bee'],[4.15,.72,-.65,'#eb6260']])r.pasang('cat',kotak(.94,.94,.94,{r:.05}),{x,y,z,warna:w})
    p.tiangLentera(r,{x:-5,y:.7,z:1.2,tinggi:2,lengan:.5})
  })
  S.di({x:-16.5,z:-21,y:AIR-.2,ry:.5},r=>{r.pasang('pasir',batu(3.6,{biji:77,rincian:3,pipih:.32}),{warna:'#ffe9c4'});r.di({y:.7},rumahPerahu)})
}

/** Rumah perahu dari papan yang sama dengan dermaganya, beratap kain layar. Lampunya selalu menyala. */
function rumahPerahu(d){
  for(let i=0;i<9;i++)for(const z of [-1.15,1.15])d.pasang('kayu',kotak(.36,2,.09,{r:.015,serat:'y'}),{x:(i-4)*.37,z,warna:KAYU[i%3]})
  for(const x of [-1.62,1.62])d.pasang('kayu',kotak(.09,2,2.3,{r:.015,serat:'y'}),{x,warna:KAYU[1]})
  for(const s of [-1,1])d.pasang('kain',kotak(3.8,.07,1.75,{r:.02}),{y:2.42,z:s*.72,rx:s*.62,warna:'#e8774f'})
  for(const x of [-.85,.85])d.pasang('lampu',kotak(.5,.55,.05,{r:0}),{x,y:.95,z:1.19,bahan:{terang:2.2,tanpaBayang:true}})
}

/** Rakit seukuran papannya. Papan geladak, drum pelampung, patok sudut, dan tali ke empat tiang tambat. */
function buatRakit(M,misi,jarak,lambung,tambat){
  const R=perakit(M,{ao:false}),T=perakit(M,{ao:false}),{cols,rows}=misi,W=cols+.62,D=(rows-1)*jarak+1.62,n=round(D/.27),m=max(2,round(D/1.1))
  for(let i=0;i<n;i++)R.pasang('kayu',papan(W,D/n-.022,.09,{biji:i*7+cols}),{y:-.11,z:(i+.5)*D/n-D/2,warna:KAYU[i*5%3]})
  for(const s of [-1,1]){R.pasang('kayuTua',kotak(W+.12,.17,.12,{r:.02}),{y:-.27,z:s*D/2,warna:'#8a6446'});R.pasang('kayuTua',kotak(.12,.17,D+.12,{r:.02}),{x:s*W/2,y:-.27,warna:'#8a6446'})}
  for(let i=0;i<m;i++){
    const z=campur(-D/2+.3,D/2-.3,i/(m-1))
    R.pasang('cat',tabung(.23,.23,W-.1,{sisi:16}),{x:(W-.1)/2,y:-.44,z,rz:PI/2,warna:'#2f8f96',bahan:{lapuk:[.3,.1,.8,.8]}})
    for(const s of [-.32,.32])R.pasang('kuningan',tabung(.245,.245,.06,{sisi:16,r:0}),{x:s*W+.03,y:-.44,z,rz:PI/2})
  }
  for(let i=0;i<cols*rows;i++)R.pasang('kayuMuda',kotak(.95,.1,.95,{r:.022}),{x:i%cols-(cols-1)/2,y:-.02,z:((i/cols|0)-(rows-1)/2)*jarak,warna:'#ffe6b4'})
  for(const x of [-1,1])for(const z of [-1,1]){
    const a=[x*(W/2-.02),.1,z*(D/2-.02)],b=[x*(W/2+.9),.34,z*(D/2+.75)]
    R.pasang('kayuTua',tabung(.075,.065,.26,{sisi:10}),{x:a[0],z:a[2],y:-.05});R.pasang('kuningan',bola(.07,{sisi:10}),{x:a[0],z:a[2],y:.2})
    T.pasang('kayuTua',tabung(.13,.1,2.5,{sisi:11}),{x:b[0],z:b[2],y:-1.9});T.pasang('kuningan',tabung(.125,.115,.07,{sisi:11}),{x:b[0],z:b[2],y:.58})
    T.pasang('kain',tali([a,[campur(a[0],b[0],.5),-.12,campur(a[2],b[2],.5)],b],{r:.026,sisi:6,ruas:12}),{warna:'#e3cb98'})
  }
  p.lentera(T,{x:-(W/2+.9),y:.65,z:-(D/2+.75),s:.62})
  for(const g of [lambung.getObjectByName('geladak'),tambat])if(g){g.traverse(x=>x.geometry?.dispose());g.removeFromParent()}
  const g=new Group();g.name='geladak';R.jadi(g,{nama:'rakit'});lambung.add(g)
  const t=new Group();T.jadi(t,{nama:'tambat'});M.adegan.add(t)
  return t
}

export function createBoard(canvas,context,change,fallback,project,{sound}={}){
  const uji=modeUji(),motion=matchMedia('(prefers-reduced-motion: reduce)')
  let hidup=true,bunyi
  try{bunyi=buatBunyi(globalThis,sound)}catch(e){console.warn('Bunyi magnet tidak tersedia',e)}
  // Kanvasnya hanya sebagian layar, jadi tekstur 256 sudah setajam layarnya dan dunianya lebih cepat siap.
  const mutu=mutuMesin[uji?.mutu||pilihMutu()]||mutuMesin.sedang
  mutuMesin.papan={...mutu,piksel:min(mutu.piksel,616000),tekstur:min(mutu.tekstur,256),fokus:false}
  const M=buatMesin(canvas,{mutu:'papan',uji,diam:motion.matches,hilang(){if(hidup)fallback()}})
  muatGaya(new URL('./pulau.css',import.meta.url).href)
  M.aturLangit({zenit:'#0b3c8c',tengah:'#2f8fd8',ufuk:'#c9f1f4',bawah:'#35b3bd',lebarUfuk:.13,nebula:['#ffffff','#ffe9d2'],awan:.42,bintang:1.4,biji:14,pantulTanah:'#d6efe2',
    matahari:{putar:132,angkat:47,warna:'#fff0d0',kuat:4.4},cahayaLangit:1.5,
    planet:[{putar:-15,angkat:14,jari:44,jenis:'gas',warna:['#ef9d72','#fff3dc','#b9624f'],udara:'#ffe6c4',biji:9,condong:.25,laju:.002,cincin:{dalam:1.35,luar:2.1,warna:'#fff0cc',miring:.42,guling:.3},bulan:[{jari:5,orbit:2.6,fase:.9,laju:.01,warna:'#ffe9cf'}]},
      {putar:150,angkat:16,jari:15,jenis:'es',warna:['#ffd9b8','#fff6e6','#d99f86'],biji:4}],
    kabut:{jauh:.0046,rendah:.002,surut:.4,mulai:26,warna:'#bfe8f2',cahaya:'#fff4d8'}})
  M.aturAir({y:AIR,pusat:[0,0],petak:30,dangkal:'#6cf0d8',dalam:'#118fb4',ombak:.42,jernih:2.6,kilap:.08,arus:[.3,.14]})
  M.pasca.warna('pagi',{pajanan:1.06})
  laguna(M)

  const lambung=new Group();M.adegan.add(lambung)
  const di={induk:lambung},h=SISI/2-.0375,badan=barisan(M,R=>R.pasang('cat',kotak(.86,.86,.86,{r:0}),{y:-.43,warna:'#ffffff',bahan:{skala:1.2,lapuk:[0,.05,0,.25]}}),52,di)
  const rangka=barisan(M,R=>{
    const b=.075,l=SISI-.15
    for(const s of [-1,1])for(const t of [-1,1]){
      R.pasang('kayuMuda',kotak(l,b,b,{r:0}),{y:s*h-b/2,z:t*h,warna:'#ffe3b0'})
      R.pasang('kayuMuda',kotak(b,l,b,{r:0,serat:'y'}),{x:s*h,y:-l/2,z:t*h,warna:'#ffe3b0'})
      R.pasang('kayuMuda',kotak(b,b,l,{r:0}),{x:s*h,y:t*h-b/2,warna:'#ffe3b0'})
      for(const u of [-1,1])R.pasang('kuningan',kotak(.125,.125,.125,{r:0}),{x:s*.4,y:t*.4-.0625,z:u*.4})
    }
    R.pasang('kuningan',cincin(.17,.02,{sisi:18,ruas:5}),{y:.427})
  },52,di)
  const kosong=barisan(M,R=>{
    R.pasang('kuningan',cincin(.27,.016,{sisi:22,ruas:5}));for(const ry of [0,PI/2])R.pasang('kuningan',kotak(.3,.016,.062,{r:0}),{ry})
  },24,{...di,bayang:false})
  const rak=barisan(M,R=>R.pasang('kuningan',kotak(1,1,1,{r:0}),{y:-.5}),28,di)
  const bidikan=barisan(M,R=>{for(let i=0;i<4;i++)R.pasang('lampu',kotak(1,.05,.06,{r:0}),{x:.47*sin(i*PI/2),z:.47*cos(i*PI/2),ry:i*PI/2,bahan:{pancar:'#ffd24a',warna:'#ffd24a',terang:2.6,tanpaBayang:true}})},1,{...di,bayang:false})
  // Perayaan: lentera apung muncul mengelilingi rakit, lalu kamera turun supaya stasiunnya terlihat di bawah planet bercincin.
  const apung=barisan(M,R=>{
    R.pasang('kayu',tabung(.17,.13,.09,{sisi:12}));R.pasang('lampu',bola(.12,{sisi:12,pipih:1.2}),{y:.08,bahan:{terang:3.4,tanpaBayang:true}});R.pasang('kuningan',tabung(.05,.03,.05,{sisi:8}),{y:.35})
  },16,{bayang:false})

  // Keadaan --------------------------------------------------------------------------------------------------
  const m=new Matrix4(),q0=new Quaternion(),v=new Vector3(),s=new Vector3(),pusat=new Vector3(),titik=new Vector3(),jari=new Vector2(),sinar=new Raycaster(),kolom=new Box3(),pt=new Vector3()
  const kubus=[],kirim=[],oleng={y:0,x:0,z:0,vy:0,vx:0,vz:0},acara=new AbortController(),on=(t,e,f,capture=false)=>t.addEventListener(e,f,{capture,signal:acara.signal})
  let misi,heights=[],aktif=false,pisah=false,atas=false,az=.47,miring=.7,kaz=az,kmi=miring,belok=null,baru=-1,sejak=0,lompat=0,lompatSejak=0,pesta=0,tilik=0,bidik=-1,bidikKe=0
  let raf=0,lalu=0,sampai=0,kotor=false,rakitKini='',tambat=null,lebar=0,tinggi=0,sentuh=null,lambat=0,hitung=0
  const jarak=()=>misi.fullRows?1.16:1,biasa=()=>misi.rows===1?.36:misi.max>1?.6:.76
  const letakX=i=>i%misi.cols-(misi.cols-1)/2,letakZ=i=>((i/misi.cols|0)-(misi.rows-1)/2)*jarak()
  const taruh=(baris,x,y,z,a=1,b=a,c=a,w)=>baris.taruh(m.compose(v.set(x,y,z),q0,s.set(a,b,c)),w)

  /** Semua kubus dihitung dari `heights`, jadi yang terlihat selalu sama dengan yang dihitung soal. */
  function susun(kini){
    const {cols,max:maks,rows,fullRows,initial}=misi,lapis=pisah?PISAH:LAPIS
    for(const b of [badan,rangka,kosong,rak,bidikan,apung])b.mulai()
    kubus.length=kirim.length=0
    const f=baru>=0?jepit((kini-sejak)/300):1,jatuh=min(1,f/.5),pantul=sin(PI*jepit((f-.5)/.5))*(1-f)
    for(let i=0;i<heights.length;i++){
      const x=letakX(i),z=letakZ(i),n=heights[i],t=lompat?jepit((kini-lompatSejak-(i%5)*34)/420):1
      for(let j=0;j<n;j++){
        const jatuhkan=i===baru&&j===n-1,y=.54+j*lapis+(jatuhkan?.8*(1-jatuh*jatuh)+.16*pantul:0)+(lompat>0?.24*sin(PI*t):0)
        const w=fullRows?WARNA[i/cols|0]:maks>1?WARNA[j]:initial[i]?TETAP:rows===1?WARNA[i%4]:SATU,xx=x+(lompat<0?.115*sin(4*PI*t)*(1-t):0)
        taruh(badan,xx,y,z,1,1,1,w);taruh(rangka,xx,y,z)
        const k={i,j,x:xx,y,z};kubus.push(k);kirim.push(k)
      }
      if(!n)taruh(kosong,x,.08,z)
    }
    // Saat lapisannya dipisah, tiap lapis duduk di rak kuningan supaya tidak ada kubus yang mengambang.
    if(pisah){
      const l=max(1,...heights),W=cols/2+.02,D=((rows-1)*jarak()+1)/2+.02
      for(const x of [-W,W])for(const z of [-D,D])taruh(rak,x,.08+(l-1)*lapis/2,z,.04,(l-1)*lapis,.04)
      for(let j=1;j<l;j++){const y=.06+j*lapis;for(const k of [-1,1]){taruh(rak,0,y,k*D,2*W,.035,.05);taruh(rak,k*W,y,0,.05,.035,2*D)}}
    }
    if(bidik>=0&&heights[bidik]<maks)taruh(bidikan,letakX(bidik),.1+heights[bidik]*LAPIS,letakZ(bidik))
    if(pesta){
      const W=cols/2+1.5,D=((rows-1)*jarak()+1)/2+1.4
      for(let i=0;i<14;i++){const a=TAU*(i+.5)/14,k=motion.matches?1:lembut(0,.5,(kini-pesta)/1000-i*.06);if(k>0)taruh(apung,W*cos(a),AIR-.4*(1-k)+.02*sin(M.waktu*1.6+i),D*sin(a),k)}
    }
    for(const b of [badan,rangka,kosong,rak,bidikan,apung])b.usai()
    M.bayangKotor=true
  }

  /** Kamera selalu memuat rakit dan tumpukan tertingginya, dari sudut mana pun. */
  function bidikKamera(a,mi,turun=0){
    const {cols,rows,max:maks}=misi,W=cols/2+.36,D=((rows-1)*jarak()+1)/2+.36,isi=pisah?(max(1,...heights)-1)*PISAH+.94:maks*LAPIS,y=(isi-.45)/2,k=M.kamera
    const sa=sin(a),ca=cos(a),sm=sin(mi),cm=cos(mi),tv=tan(FOV*PI/360)*.94,th=tan(FOV*PI/360)*(lebar/tinggi)*.95
    let d=0
    for(const x of [-W,W])for(const z of [-D,D])for(const t of [0,1]){
      const u=t?.93:1,px=x*u,pz=z*u,py=(t?isi+.08:-.35)-y,maju=pz*ca+px*sa,kx=abs(px*ca-pz*sa),ky=abs(py*cm-maju*sm),kz=maju*cm+py*sm
      d=max(d,kx/th+kz,ky/tv+kz)
    }
    d=max(d,3.6)*(1+.06*turun)
    // Saat merayakan, pandangannya melebar dan terangkat supaya planet bercincin terlihat utuh di atas stasiun.
    pusat.set(0,y+1.15*turun,0)
    k.fov=FOV+12*turun;k.aspect=lebar/tinggi
    k.position.set(d*sa*cm,y+d*sm,d*ca*cm);k.up.set(0,1,0);k.lookAt(pusat);k.updateProjectionMatrix();k.updateMatrixWorld()
  }

  /** Majukan semua gerak. Mengembalikan true selama masih ada yang bergerak. */
  function gerak(kini,dt){
    let g=false
    const diam=motion.matches
    if(belok){
      const t=diam?1:jepit((kini-belok.sejak)/belok.lama),e=1-(1-t)**3
      kaz=campur(belok.az,az,e);kmi=campur(belok.mi,miring,e)
      if(t===1)belok=null;else g=true
    }else{kaz=az;kmi=miring}
    if(baru>=0){if(diam||kini-sejak>=300)baru=-1;else g=true;kotor=true}
    if(lompat){if(diam||kini-lompatSejak>=590)lompat=0;else g=true;kotor=true}
    if(diam)oleng.y=oleng.x=oleng.z=oleng.vy=oleng.vx=oleng.vz=0
    else for(const k of ['y','x','z']){
      oleng['v'+k]+=(-85*oleng[k]-8.5*oleng['v'+k])*dt;oleng[k]+=oleng['v'+k]*dt
      if(abs(oleng[k])+abs(oleng['v'+k])<.0015)oleng[k]=oleng['v'+k]=0;else g=true
    }
    lambung.position.y=oleng.y;lambung.rotation.set(oleng.x,0,oleng.z)
    let turun=0
    if(tilik){const t=(kini-tilik)/1000;turun=lembut(.25,1.5,t)*(1-lembut(4.2,5.4,t));if(t>5.4)tilik=0;else g=true}
    if(pesta&&g)kotor=true
    if(kotor){kotor=false;susun(kini)}
    bidikKamera(kaz,campur(kmi,min(kmi,.17),turun),turun)
    return g
  }
  const bangun=(detik=0)=>{if(!motion.matches)sampai=max(sampai,performance.now()+detik*1000);if(!raf&&hidup&&aktif&&misi&&!document.hidden)raf=requestAnimationFrame(putar)}
  function putar(kini){
    raf=0
    if(!hidup||!aktif||document.hidden||!lebar)return
    const jeda=lalu?kini-lalu:0,dt=min(.04,jeda/1000||1/60),g=gerak(kini,dt),lanjut=g||kini<sampai
    // Bingkai terakhir digambar penuh dengan bayangan dan pantulannya, lalu mesin benar-benar berhenti.
    if(lanjut){M.detak(dt);M.gambar()}else M.maju(0)
    wajah()
    if(lanjut){if(jeda)ringankan(jeda);lalu=kini;raf=requestAnimationFrame(putar)}else lalu=0
  }
  /** Perangkat yang terengah-engah mendapat gambar lebih kecil, lalu pantulan yang diam. */
  function ringankan(jeda){
    if(uji||jeda>400)return
    lambat+=jeda>33?1:0
    if(++hitung<50)return
    if(lambat>34){if(M.mutu.piksel>300000){M.mutu.piksel*=.68;M.ukur(lebar,tinggi)}else if(M.mutu.cermin){M.mutu.cermin=0;M.air.aturPantulan(0)}}
    hitung=lambat=0
  }
  function diamkan(){gerak(performance.now(),0);M.maju(0);wajah()}

  /** Wajah HTML menempel di kubus yang benar-benar terlihat, tidak pernah di kubus yang tertutup baris depannya. */
  function wajah(){
    if(!project)return
    const k=M.kamera,satu=tinggi/(2*tan(k.fov*PI/360)),nx=abs(sin(kaz))>abs(cos(kaz)),arah=sign(nx?sin(kaz):cos(kaz)),tumpuk=misi.max>1&&!pisah
    for(const c of kubus){
      titik.set(c.x,c.y,c.z)
      if(tumpuk&&c.j<heights[c.i]-1){
        const tetangga=c.i+arah*(nx?1:misi.cols),sebaris=(c.i/misi.cols|0)===Math.floor(tetangga/misi.cols)
        if(atas||(!nx||sebaris)&&heights[tetangga]>c.j){c.size=0;continue}
        titik[nx?'x':'z']+=arah*SISI*.5
      }else if(tumpuk)titik.y+=.47*SISI
      else if(kmi>.65)titik.y+=.23*SISI
      titik.applyMatrix4(lambung.matrixWorld).applyMatrix4(k.matrixWorldInverse)
      c.size=SISI*satu/max(.1,-titik.z)*(tumpuk&&!atas?.84:1)
      titik.applyMatrix4(k.projectionMatrix)
      c.x2=(1+titik.x)*lebar/2;c.y2=(1-titik.y)*tinggi/2;c.depth=titik.z
    }
    project(kirim)
  }

  /** Tiap tumpukan satu sasaran sentuh, dihitung dari sudut pandang tujuan walaupun kameranya masih berputar. */
  function pick(e){
    const o=canvas.getBoundingClientRect()
    let pilih=-1,dekat=Infinity
    if(!misi||!lebar)return pilih
    bidikKamera(az,miring)
    sinar.setFromCamera(jari.set(2*(e.clientX-o.left)/o.width-1,1-2*(e.clientY-o.top)/o.height),M.kamera)
    for(let i=0;i<heights.length;i++){
      const x=letakX(i),z=letakZ(i)
      kolom.min.set(x-.48,-.08,z-.48);kolom.max.set(x+.48,.08+heights[i]*LAPIS,z+.48)
      if(sinar.ray.intersectBox(kolom,pt)){const d=pt.distanceToSquared(sinar.ray.origin);if(d<dekat){dekat=d;pilih=i}}
    }
    if(belok||tilik)bidikKamera(kaz,kmi)
    // Selama kubus diseret, bingkai cahaya memperlihatkan tempat jatuhnya.
    if(e.type==='pointermove'){bidikKe++;if(bidik!==pilih){bidik=pilih;kotor=true;bangun()}}else lepasBidik()
    return pilih
  }
  function putarKe(a,mi,lama=320){
    belok=motion.matches?null:{az:kaz,mi:kmi,sejak:performance.now(),lama}
    az=a;miring=mi;tilik=0
    bangun(2.5)
  }
  /** Klik magnet tepat saat kubusnya menempel, sesudah bunyi pasang dari permainan. */
  const klik=()=>{try{bunyi?.main('kemas',{bahan:'logam',kuat:.35,nada:4})}catch(e){console.warn(e)}}
  const lepasBidik=()=>{if(bidik>=0){bidik=-1;kotor=true;bangun()}}
  // Jari yang keluar dari kanvas tidak lagi memanggil pick(), jadi bingkainya dilepas sesudah peristiwanya lewat.
  for(const n of ['pointermove','pointerup','pointercancel'])on(document,n,()=>{const ke=bidikKe;if(bidik>=0)setTimeout(()=>{if(ke===bidikKe)lepasBidik()})},true)
  const batalTilik=()=>{if(tilik){tilik=0;putarKe(az,miring)}}

  on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!misi)return
    canvas.setPointerCapture(e.pointerId)
    batalTilik()
    sentuh={x:e.clientX,y:e.clientY,id:e.pointerId,az,geser:false}
  })
  // Chrome menganggap seretan cepat sebagai lemparan dan menelan ketukan berikutnya, kecuali geraknya ditahan di sini.
  canvas.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
  on(canvas,'pointermove',e=>{
    if(sentuh?.id!==e.pointerId)return
    const dx=e.clientX-sentuh.x
    if(hypot(dx,e.clientY-sentuh.y)>7)sentuh.geser=true
    if(sentuh.geser){belok=null;az=sentuh.az-dx*4.8/canvas.clientWidth;bangun(2)}
  })
  on(canvas,'pointerup',e=>{
    if(sentuh?.id!==e.pointerId)return
    const {geser,x,y}=sentuh
    sentuh=null
    if(!pisah&&!geser&&hypot(e.clientX-x,e.clientY-y)<=7){const sel=pick(e);if(sel>=0)change(sel)}
  })
  on(canvas,'lostpointercapture',()=>{sentuh=null})
  on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else bangun()})
  const ukur=()=>{
    const l=canvas.clientWidth,t=canvas.clientHeight
    if(!hidup||!aktif||!l||!t||l===lebar&&t===tinggi)return false
    lebar=l;tinggi=t;M.ukur(l,t)
    return true
  }
  const pengamat=new ResizeObserver(()=>{if(ukur())bangun()})
  pengamat.observe(canvas)

  const papanUji=uji?globalThis.papanUji={M,get kubus(){return kubus},statistik:M.statistik}:null
  return {
    siap:M.hangatkan().then(()=>{ingatLuring()}),
    pick,
    react(berhasil){
      if(motion.matches||pisah||!aktif)return
      baru=-1;lompat=berhasil?1:-1;lompatSejak=performance.now();kotor=true
      if(berhasil){pesta=lompatSejak;if(!atas)tilik=lompatSejak;for(let i=0;i<4;i++)M.air.riak((i%2-.5)*(misi.cols+1.4),((i>>1)-.5)*(misi.rows+1.4),.5)}
      bangun(berhasil?7:1)
    },
    pause(){aktif=false;cancelAnimationFrame(raf);raf=lalu=0;sentuh=belok=null;tilik=0},
    setup(next,values){
      aktif=true;misi=next;heights=[...values];pisah=atas=false
      baru=bidik=-1;lompat=pesta=tilik=sampai=0;belok=sentuh=null
      kaz=az=next.fullRows?0:.47;kmi=miring=biasa()
      const kunci=[next.cols,next.rows,jarak()].join()
      if(kunci!==rakitKini){
        rakitKini=kunci;tambat=buatRakit(M,next,jarak(),lambung,tambat)
        M.adegan.updateMatrixWorld();M.air.petakan();M.langit.sorot(new Vector3(0,.6,0),max(next.cols,next.rows)*.75+2.6)
      }
      ukur();kotor=true
      // Bingkai pertama langsung jadi. Sesudahnya laguna tenang sampai anak menyentuhnya.
      if(lebar)diamkan()
    },
    update(values,index){
      const beda=values.reduce((n,x,i)=>n+x-(heights[i]||0),0),sama=index===undefined&&values.every((x,i)=>x===heights[i]),i=index??values.findIndex((x,j)=>x!==heights[j])
      if(sama&&!pesta)return
      heights=[...values];lompat=pesta=0;kotor=true;bidik=-1;batalTilik()
      baru=values[index]&&!motion.matches?index:-1;sejak=performance.now()
      if(i>=0&&!motion.matches){
        // Beban baru menekan rakit di sisi tempat kubusnya mendarat. Kubus yang diangkat membuatnya naik.
        const x=letakX(i),z=letakZ(i),k=beda<0?-.6:1
        setTimeout(()=>{if(!hidup||!aktif)return;if(k>0&&index!==undefined)klik();oleng.vy-=.42*k;oleng.vx+=.11*z*k;oleng.vz-=.11*x*k;M.air.riak(x,z+sign(z||1)*.6,.8);bangun(3)},baru>=0?150:0)
      }
      bangun(3)
    },
    layers(aktifkan){sentuh=belok=null;lompat=pesta=0;baru=-1;pisah=aktifkan;atas=false;kotor=true;putarKe(az,aktifkan?.19:biasa(),380)},
    overhead(aktifkan){sentuh=null;atas=aktifkan;putarKe(aktifkan||misi.fullRows?0:.47,aktifkan?TEGAK:biasa(),380)},
    rotate(arah){putarKe(arah?az+arah*PI/2:0,miring)},
    destroy(){
      if(!hidup)return
      hidup=false
      cancelAnimationFrame(raf);pengamat.disconnect();acara.abort()
      if(papanUji&&globalThis.papanUji===papanUji)delete globalThis.papanUji
      M.bongkar()
    }
  }
}
