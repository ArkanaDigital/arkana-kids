// E35 · Mendung tebal di atas danau. Umpak tangki di tengah kolam balik, lalu tangki kaca berdinding geser di teras.
// Satu sentimeter selalu CM satuan, jadi alas, dinding dan tinggi airnya tepat menurut bilangan naskah.
import {Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,bola,cincin,kotak,lembut,perakit,pulau,tabung} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatSuluh} from '../../mesin/lampu.mjs'
import naskah from '../e35.mjs'
import {BESI,CM,PATINA,RONA,alatTetap,aliran,daratan,deret,kejauhan,kolomAir,langitHujan,papanAngka,percikan,pipa,taman,tanahHidup,tanpaCermin} from '../dunia.mjs'

const {PI,sin,cos,min,abs,hypot,ceil}=Math
const K=-12,Z0=.1,ATAS=1.1,ISI=ATAS+.08,LAPIS=5*CM,BAKI=[K,3.55,-1.55],LUAS_BAKI=1500,KERAN=[K-2.25,.25,-.3],TUB=[K+3.3,0,-2.5]
const KIRI=-1.6,TENGAH=KIRI+30*CM,BELAKANG=-1.45,LT=2,TINGGI=61*CM,GARIS=LT+.03+20*CM,GESER=[[-.93,0,2.8],[1.47,0,2.8]],BIRU={terang:'#38a2f6',dalam:'#0a49a8',buih:'#e8f6ff'},SISI=[-1,1],EMAS={pancar:'#ffb63a',terang:.7},SALURAN=[[5.4,18],[6.6,24],[7.8,30]]

export default function bangun(M,{selesai}){
  const sudah=selesai('E35'),{gerak}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.2
  langitHujan(M,{zenit:'#2a394c',tengah:'#54697d',ufuk:'#d3ab7c',bawah:'#33424f',mega:1.3,matahari:{putar:-118,angkat:30,warna:'#ffdcae',kuat:3},cahayaLangit:1.45,awan:false,kabut:{jauh:.012,rendah:.006,surut:.5,mulai:14,warna:'#7f8f9c',cahaya:'#f0cfa2'}})
  M.aturAir({jenis:'air',y:-.16,pusat:[-6,-6],petak:90,luas:130,dangkal:'#3f9be0',dalam:'#0c3a78',buih:'#eaf6ff',ombak:.35,arus:[.05,.03]})
  M.basah(.45)
  const kolam=(x,z)=>hypot((x-K)/2.6,(z-Z0)/2),T=tanahHidup(M),{tanah}=daratan(M,T,[[pulau(9.4,{biji:51,tepi:.1,dalam:7,gelombang:.1,tinggi:(x,z)=>-1.1*lembut(1.1,.8,kolam(x+K,z+.8))}),K,-.03,.8],[pulau(9.6,{biji:57,tepi:.1,dalam:7,gelombang:.1}),.8,-.03,.4]],{tebing:'#4f5966',
    isi(b){for(const [x,z,s,n] of [[K-2.9,-1.1,.5,3],[K+2.9,-.6,.55,5],[K-1.7,-2.2,.5,7],[K+1.6,-2.3,.45,8],[K-6,-3,.9,9],[K+5.6,-3.4,.8,11],[-3.8,-4.2,.8,13],[4.4,-4.4,.9,15],[8.4,1.6,.6,17],[-5.4,.6,.5,19]])p.batuan(b,{x,y:-.12,z,jumlah:5,sebar:.8,besar:s,biji:n,warna:'#5f6a75'})}})

  // Umpak, kolam balik, baki penampung, dan rak ----------------------------------------------------------------
  const W=perakit(M),A=perakit(M),LOGAM={lapuk:[.2,.2,.7,.9]}
  W.di({x:K},r=>{
    r.pasang('batu',tabung(.8,.62,.95,{sisi:18}),{y:-.75,z:Z0,warna:'#5b6670'});r.pasang('tembaga',tabung(.32,.32,.8,{sisi:20}),{y:.18,z:Z0,warna:'#b5663f',bahan:PATINA});r.pasang('kuningan',tabung(.28,.56,.18,{sisi:28}),{y:ATAS-.18,z:Z0,bahan:LOGAM})
    r.pasang('kayuTua',kotak(4.7,.72,.5,{r:.04}),{z:2.4,warna:'#6b533f'});for(const z of [4.05,5.75])r.pasang('batu',kotak(4.4,.22,1.15,{r:.04}),{y:-.04,z,warna:'#5b6670'});r.pasang('batu',kotak(4.4,.2,2.8,{r:.04}),{x:4.9,y:-.05,z:.9,warna:'#5b6670'})
    r.pasang('batu',kotak(.95,.85,.85,{r:.05}),{x:KERAN[0]-K,y:-.6,z:KERAN[2],warna:'#5b6670'})
    for(const s of SISI)for(const z of [-2.5,-.6])r.pasang('besi',kotak(.15,3.95,.15,{r:.02}),{x:s*1.66,y:-.45,z,bahan:BESI})
    r.pasang('tembaga',kotak(3.3,.12,2.1,{r:.03}),{y:3.42,z:BAKI[2],warna:'#b5663f',bahan:PATINA})
  })
  A.pasang('kaca',kotak(3.08,.86,1.88,{r:0}),{x:K,y:3.54,z:BAKI[2],bahan:{tanpaBayang:true}});for(const s of SISI){A.pasang('kuningan',kotak(3.2,.07,.07,{r:.015}),{x:K,y:4.38,z:BAKI[2]+s*.95,bahan:LOGAM});A.pasang('kuningan',kotak(.07,.07,1.95,{r:.015}),{x:K+s*1.56,y:4.38,z:BAKI[2],bahan:LOGAM});for(const z of SISI)A.pasang('kuningan',kotak(.08,.9,.08,{r:.015}),{x:K+s*1.56,y:3.52,z:BAKI[2]+z*.95,bahan:LOGAM})}
  pipa(A,[[K,3.45,-.9],[K,3.3,-.5],[K,3.28,-.15],[K,3.05,Z0]],{r:.15,sambung:9})
  pipa(A,[[K+.6,.3,-2.3],[K+3,.3,-3],[-5,.3,-2.9],[-2.6,.3,-2.3],[-2.25,.9,-1.9],[-2.25,LT+TINGGI-.2,-1.9],[-2.0,LT+TINGGI+.35,-1.6],[-1.5,LT+TINGGI+.3,-1.2]],{r:.12,sambung:2.2})
  W.di({x:TUB[0],z:TUB[2]},r=>{r.pasang('batu',tabung(.75,.65,.25,{sisi:16}),{warna:'#5b6670'});r.pasang('tembaga',tabung(.52,.54,.85,{sisi:24}),{y:.22,warna:'#b5663f',bahan:PATINA});r.pasang('kuningan',cincin(.54,.045,{sisi:28,ruas:7}),{y:1.06,bahan:LOGAM})})
  p.tong(W,{x:K-3.6,z:-2.6,s:1.1});p.krat(W,{x:K-3.5,z:3.4,ry:.3,s:.9})

  // Meja kaca di teras. Lantainya tembus, jadi alasnya bisa diterangi dari kolong.
  for(const x of SISI)for(const z of [-1.62,.52]){W.pasang('besi',kotak(.16,LT,.16,{r:.02}),{x:TENGAH+x*2.02,z,bahan:BESI});W.pasang('batu',kotak(.44,.2,.44,{r:.04}),{x:TENGAH+x*2.02,y:-.05,z,warna:'#5b6670'})}
  for(const z of [-1.62,.52])W.pasang('besi',kotak(4.2,.12,.12,{r:.02}),{x:TENGAH,y:LT-.13,z,bahan:BESI});for(const x of SISI)W.pasang('besi',kotak(.12,.12,2.2,{r:.02}),{x:TENGAH+x*2.02,y:LT-.13,z:-.55,bahan:BESI})
  for(let i=1;i<6;i++){W.pasang('besi',kotak(.03,.04,2.1,{r:0}),{x:KIRI+i*10*CM,y:LT-.07,z:-.55,bahan:BESI});W.pasang('besi',kotak(4,.04,.03,{r:0}),{x:TENGAH,y:LT-.07,z:BELAKANG+i*5*CM,bahan:BESI})}
  for(const s of SISI){W.pasang('kuningan',kotak(1.7,1.14,.06,{r:.03}),{x:s*1.42,y:.64,z:.72,bahan:LOGAM});W.pasang('kertas',kotak(1.56,1,.03,{r:.01}),{x:s*1.42,y:.71,z:.755,warna:'#f7eed6'});for(const x of SISI)W.pasang('besi',kotak(.07,.7,.07,{r:.01}),{x:s*1.42+x*.6,z:.7,bahan:BESI})}
  // Menara air: tengara episode ini.
  W.di({x:-7.8,z:-10.5},r=>{
    for(let i=0;i<6;i++)r.pasang('besi',kotak(.26,5.6,.26,{r:.03}),{x:2.1*cos(i*TAU/6),y:-1,z:2.1*sin(i*TAU/6),bahan:BESI})
    r.pasang('tembaga',tabung(2.5,2.6,3.4,{sisi:40}),{y:4.4,warna:'#a35a3a',bahan:PATINA});for(const y of [4.5,6.1,7.65])r.pasang('kuningan',cincin(2.62,.08,{sisi:44,ruas:7}),{y,bahan:LOGAM});r.pasang('tembaga',tabung(2.95,.2,1.7,{sisi:40}),{y:7.8,warna:'#4f9a86',bahan:PATINA});r.pasang('kuningan',bola(.24,{sisi:14}),{y:9.6})
  })
  W.jadi(M.adegan,{nama:'umpak'});A.jadi(M.adegan,{nama:'baki'})

  // Dinding tangki rakitan. Lapisnya tepat 5 cm.
  const batang=(l,t,d,b='perak')=>R=>R.pasang(b,kotak(l,t,d,{r:0}),{bahan:b==='kuningan'?EMAS:{}}),kaca=(l,t,d)=>R=>R.pasang('kaca',kotak(l,t,d,{r:0}),{bahan:{tanpaBayang:true}})
  const kacaX=deret(M,kaca(1,1,.03),2,{nama:'kaca'}),kacaZ=deret(M,kaca(.03,1,1),2,{nama:'kaca'}),tiang=deret(M,batang(.07,1,.07),4,{nama:'tiang'}),relX=deret(M,batang(1,.05,.07),10,{nama:'lapis'}),relZ=deret(M,batang(.07,.05,1),10,{nama:'lapis'})
  function dindingkan(u,h){
    const ada=!!u&&h>.01;for(const d of [kacaX,kacaZ,tiang,relX,relZ])d.tampak(ada)
    if(!ada)return
    const [a,b]=u.map(v=>v*CM),n=ceil(h/LAPIS-.01),y=ISI-.02,sy=h+.02,atas=Array.from({length:5},(_,i)=>i<n?ISI+min(h,(i+1)*LAPIS)-.05:null)
    kacaX.tata(SISI.map(s=>({x:K,y,z:Z0+s*b/2,sx:a,sy})));kacaZ.tata(SISI.map(s=>({x:K+s*a/2,y,z:Z0,sz:b,sy})));tiang.tata(SISI.flatMap(i=>SISI.map(j=>({x:K+i*a/2,y,z:Z0+j*b/2,sy}))))
    relX.tata(atas.flatMap(y=>SISI.map(s=>y===null?null:{x:K,y,z:Z0+s*b/2,sx:a})));relZ.tata(atas.flatMap(y=>SISI.map(s=>y===null?null:{x:K+s*a/2,y,z:Z0,sz:b})))
  }
  const kol=new Group();kol.position.set(K,ISI,Z0);M.adegan.add(kol)
  const airK=kolomAir(M,{geometri:kotak(1,1,1,{r:0}),banyak:1,induk:kol,warna:BIRU}),waduk=kolomAir(M,{geometri:kotak(2.98,1,1.78,{r:0}),banyak:1,warna:BIRU});airK.tata([{x:0,y:0,z:0}]);waduk.tata([{x:K,y:BAKI[1],z:BAKI[2]}])
  const curah=aliran(M,{jenis:'jatuh',jalur:[[K,3.05,Z0],[K,2.6,Z0],[K,1.8,Z0],[K,ATAS+.03,Z0]],r:.2,cepat:7}),luap=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[.1,.03,0],[.24,-.26,0],[.3,-1.3,0],[.32,-2.9,0]],r:.24,banyak:3,cepat:6}),ciprat=percikan(M,{banyak:3,jari:.5}),TIGA=[0,1,2]
  const papanL=papanAngka(M,{banyak:1,l:1.1,t:.42,tinggi:.32});papanL.tata([{x:K,y:3.72,z:-.56}])
  const meluap=(x,z,a,b,y)=>{luap.tata([{x:x+a/2,y,z,ry:0},{x:x-a/2,y,z,ry:PI},{x:x-a*.18,y,z:z+b/2,ry:-PI/2}]);ciprat.tata([[x+a/2+.3,-.1,z],[x-a/2-.3,-.1,z],[x-a*.18,-.1,z+b/2+.3]])}
  let susun={u:null,h:0},giliran=0,vol=12000
  const matikan=()=>{curah.atur(0,0);for(const i of TIGA){luap.atur(i,0);ciprat.atur(i,0)}}
  /** Semua air baki dicurahkan ke tangki. Yang tidak muat meluap dan kembali ke kolam. */
  function alirkan(b,buka,awal){
    const g=++giliran,[a,l]=(b.ukuran||[17,17]).map(v=>v*CM),t=b.ukuran?b.tinggiAir.p/b.tinggiAir.q*CM:0,penuh=vol/LUAS_BAKI*CM
    kol.scale.set(a-.04,1,l-.04);meluap(K,Z0,a,l,b.ukuran?ISI+b.tinggi*CM:ATAS)
    if(awal||!buka){
      matikan();if(awal){waduk.pasang(0,buka?0:penuh);airK.pasang(0,buka?t:0);curah.pasang(0,0);for(const i of TIGA)luap.pasang(i,0);return 0}
      waduk.atur(0,penuh,{detik:.6});airK.atur(0,0,{detik:.5});return .6
    }
    const lama=1.7*b.air/vol
    M.bunyi?.('tuang',{lama:1.8});curah.atur(0,1);waduk.atur(0,0,{detik:2});airK.atur(0,t,{detik:.2+lama,tunda:.3})
    if(b.luap)for(const i of TIGA){luap.atur(i,1,{tunda:.35+lama});ciprat.atur(i,1,{tunda:.6+lama})}
    gerak.jeda(b.luap?2.9:2.1).then(()=>{if(g===giliran)matikan()})
    return b.luap?2.6:2.2
  }

  // Tangki kaca berdinding geser. Banyak airnya tetap, jadi tingginya selalu isi dibagi luas alas ---------------------
  const kolT=new Group(),dasar=new Mesh(kotak(1,.025,1,{r:0}),M.bahan('polos',{warna:'#ffd27a',pancar:'#ffab3a',terang:1.1})),apung=new Group(),AR=perakit(M,{ao:false});M.adegan.add(kolT,dasar,apung)
  const airT=kolomAir(M,{geometri:kotak(1,1,1,{r:0}),banyak:1,induk:kolT,warna:BIRU});airT.tata([{x:0,y:0,z:0}])
  AR.pasang('mainan',bola(.17,{sisi:18}),{y:-.17,warna:'#e2553d'});AR.pasang('marmer',tabung(.176,.176,.07,{sisi:20}),{y:-.035,warna:'#fff6e0'});AR.pasang('kuningan',tabung(.02,.02,.3,{sisi:8}),{y:.12});AR.jadi(apung,{nama:'pelampung',diam:false})
  const kacaTX=deret(M,kaca(1,TINGGI,.03),2,{nama:'kaca'}),kacaTZ=deret(M,kaca(.03,TINGGI,1),2,{nama:'kaca'}),tiangT=deret(M,batang(.08,TINGGI,.08),4,{nama:'tiang'}),relTX=deret(M,batang(1,.07,.09),2,{nama:'bibir'}),relTZ=deret(M,batang(.09,.07,1),2,{nama:'bibir'}),emasX=deret(M,batang(1,.05,.03,'kuningan'),2,{nama:'garis emas'}),emasZ=deret(M,batang(.03,.05,1,'kuningan'),2,{nama:'garis emas'})
  let ukur=[50,25],isiT=0,napas=0
  function bentuk(u){
    ukur=u;const [a,b]=u.map(v=>v*CM),h=vol*isiT/(u[0]*u[1])*CM,x=KIRI+a/2,z=BELAKANG+b/2
    kolT.position.set(x,LT+.03,z);kolT.scale.set(a-.03,1,b-.03);airT.pasang(0,h);dasar.position.set(x,LT,z);dasar.scale.set(a,1,b);apung.position.set(KIRI+.32,LT+.03+h,BELAKANG+b-.24)
    tiangT.tata(SISI.flatMap(i=>SISI.map(j=>({x:x+i*a/2,y:LT,z:z+j*b/2}))))
    for(const [X,Z,y,o] of [[kacaTX,kacaTZ,LT,0],[relTX,relTZ,LT+TINGGI,.08],[emasX,emasZ,GARIS-.025,.1]]){X.tata(SISI.map(s=>({x,y,z:z+s*(b/2+(o===.1?.04:0)),sx:a+o})));Z.tata(SISI.map(s=>({x:x+s*(a/2+(o===.1?.04:0)),y,z,sz:b+o})))}
  }
  const papanG=papanAngka(M,{banyak:1,l:.8,t:.32,tinggi:.23}),papanB=papanAngka(M,{banyak:2,l:1.44,t:.3,tinggi:.22}),ukurG=new Group(),UR=perakit(M,{ao:false}),papanU=papanAngka(M,{banyak:2,l:1.84,t:.36,tinggi:.24,induk:ukurG})
  papanG.tata([{x:KIRI-.5,y:GARIS-.16,z:BELAKANG+30*CM+.06}]);papanG.ganti(0,'20 cm');papanB.tata(SISI.map(s=>({x:s*1.42,y:.73,z:.8})));papanU.tata(GESER.map(([x])=>({x,y:.74,z:2.4})))
  for(const [x] of GESER)UR.pasang('besi',kotak(.07,.8,.05,{r:.01}),{x,z:2.33,bahan:BESI});UR.jadi(ukurG,{nama:'papan ukuran',diam:false});ukurG.visible=false;M.adegan.add(ukurG)
  const catatan=SISI.map(s=>{const m=new Mesh(kotak(1,1,.03,{r:0}),M.bahan('polos',{warna:'#2f8fe6'}));m.position.set(s*1.42,1.06,.78);M.adegan.add(m);return m})
  const bingkai=L=>catatan.forEach((m,i)=>{const c=L[i];m.visible=!!c;if(c)m.scale.set(c[0]*.022,c[1]*.02,1);papanB.ganti(i,c?c[0]+' × '+c[1]+' cm':'')})
  let mulaiNapas=0;M.ambien(t=>{if(!napas)return void(mulaiNapas=t);const q=lembut(.12,.88,.5-.5*cos((t-mulaiNapas)*.75));bentuk([napas[0]*(1-.3*q),napas[1]])})
  // Tiga saluran di ujung teras, isinya belum rata.
  deret(M,R=>{R.pasang('tembaga',kotak(1.02,.5,1.02,{r:.03}),{y:-.4,warna:'#b5663f',bahan:PATINA});R.pasang('kaca',kotak(.92,2.5,.92,{r:0}),{y:.1,bahan:{tanpaBayang:true}});R.pasang('kuningan',kotak(1,.07,1,{r:.015}),{y:2.6,bahan:LOGAM})},3,{nama:'saluran'}).tata(SALURAN.map(([x])=>({x,y:0,z:-1.5})))
  const airS=kolomAir(M,{geometri:kotak(.84,1,.84,{r:0}),banyak:3,warna:BIRU}),papanS=papanAngka(M,{banyak:3,l:.9,t:.38,tinggi:.28});airS.tata(SALURAN.map(([x])=>({x,y:.11,z:-1.5})));papanS.tata(SALURAN.map(([x])=>({x,y:2.8,z:-1.4})));SALURAN.forEach(([,n],i)=>{airS.pasang(i,n*.07);papanS.ganti(i,n+' L')})

  const hijau=taman(M,{T,luas:[-21,-7.5,10,9],tanah,boleh:(x,z)=>kolam(x,z)>1.02&&!(abs(x-K)<2.6&&z>1.8&&z<6.1)&&!(abs(x)<2.6&&z>-2.4&&z<3.3)&&!(abs(x-6.6)<2&&abs(z+1.5)<.8)&&hypot(x-TUB[0],z-TUB[2])>.9,urut:(x,z)=>min(1,min(abs(kolam(x,z)-1)*.4,hypot(x,z)*.12)),rumput:600,lumut:130,paku:50,biji:12})
  const Lk=perakit(M),lampu=[[K-3.3,2.6,.2],[-4.7,1.6,.1],[3.5,2.4,2.9]].map(([x,z,ry])=>p.tiangLentera(Lk,{x,z,y:-.04,ry,nyala:null})).map(di=>buatLampu(M,{di,s:.85,pendar:1.5,nyala:1}));Lk.jadi(M.adegan,{nama:'lentera'})
  buatSuluh(M,{di:[K-1.6,3,2.4],warna:'#ffc98a',kuat:13,jarak:9});const suluh=buatSuluh(M,{di:[0,1.35,-.3],warna:'#ffbf70',kuat:17,jarak:8})
  kejauhan(M,{selesai,tanpa:['tangki','karang1'],geser:[3,-1,0]})
  const alatK=alatTetap(M,'tuas',{di:KERAN}),alatG=GESER.map(di=>alatTetap(M,'geser',{di,nilai:.5,skala:.85})),pinjam=(...a)=>{for(const o of a)o.g.visible=false;return ()=>{for(const o of a)o.g.visible=true}}
  M.benda.daftarkan('pita',R=>{R.pasang('perak',kotak(.84,.275,.07,{r:.02}));for(const x of SISI)R.pasang('besi',tabung(.035,.035,.275,{sisi:10}),{x:x*.42,z:.02,bahan:BESI});R.pasang('marmer',kotak(.66,.235,.03,{r:.01}),{y:.02,z:.045,warna:'#fff6e0'});return [0,.137,.064,0,0,.2,.62]})
  // Perabot kecil di daratan tidak perlu dipantulkan danau.
  const lembaran=L=>L.flatMap(o=>{const h=[];o.traverse(x=>x.isMesh&&h.push(x));return h})
  tanpaCermin([...[kacaX,kacaZ,relX,relZ,kacaTX,kacaTZ,tiangT,relTX,relTZ,emasX,emasZ].flatMap(d=>d.daftar),...[papanL,papanG,papanB,papanU,papanS].flatMap(q=>[...q.D.daftar,...lembaran(q.teks.map(t=>t.g))]),airT.mesh,airS.mesh,...lembaran([ukurG,...catatan,...alatG.map(a=>a.g)])])
  const terangi=(n,detik=.9)=>{dasar.visible=!!n;detik?suluh.atur(n,{detik}):suluh.pasang(n)}
  const baca=(id,s)=>naskah.alur.find(l=>l.id===id).soal.baca(s)
  function mula(varian){
    const {soal}=naskah.alur.find(l=>l.id==='rakit'),g=naskah.alur.find(l=>l.id==='geser').soal,b=soal.baca(soal.awal(varian)),c=g.baca(g.awal(varian))
    vol=b.volume;papanL.ganti(0,vol/1000+' L');susun={u:null,h:0};dindingkan(null,0);alirkan(b,false,true);meluap(TUB[0],TUB[2],1.02,1.02,1.1);napas=0;isiT=0;bentuk([c.panjang,c.lebar]);bingkai([]);terangi(0,0);hijau.atur(sudah?1:0)
  }
  mula(0)

  const D={
    rona:{...RONA,jenuh:1.1},pasca:{pajanan:1.08},suasana:'awan',lantai:'batu',tanah,teduh:{pusat:new Vector3(-6,1,0),jari:17},
    titik:{
      tangki:{di:[K-2.9,0,2.6],hadap:30,nama:'umpak tangki',tera:[K+2.9,0,2.6,-28],lipat:[K+6.2,1.0,2.4,192],lipatJauh:true,kamera:{putar:14,angkat:11,titik:[[K,4.7,-1.5]],rebah:{putar:24},jelajah:{tegak:{putar:40,angkat:16},rebah:{putar:26,angkat:16}}}},
      teras:{di:[-2.9,0,2.2],hadap:30,nama:'teras kaca',tera:[2.9,0,2.2,-30],lipat:[5.9,1.05,3.2,192],lipatJauh:true,kamera:{putar:16,angkat:10,titik:[[0,LT+2.6,-.5],[-2.4,1,.8],[2.4,1,.8]],rebah:{putar:24},jelajah:{tegak:{putar:-46,angkat:16},rebah:{putar:-28,angkat:16}}},
        tanda:{titik:[[-2.2,.5,.6],[2.2,.5,.6],[0,LT+2.4,-.6]],putar:17,angkat:12,longgar:1.05}}
    },
    jalan:[['tangki','teras',[[K+4.6,0,3.9],[-5.2,0,3.4]]]],
    peran:{'E35/rakit':{kila:[K-2.85,0,-2.1,28],tera:[K+2.8,0,-.9,-32],lipat:[K+8.6,1.0,.6,192]},'E35/geser':{kila:[0,0,-.5,0],tera:[3.05,0,.9,-28]},'E35/tutup':{lipat:[-5.6,1.1,-1.8,-12]}},
    tata({varian,langkah}){mula(varian);if(langkah>1){isiT=1;bentuk(ukur)}},
    babak:{
      'E35/rakit':{
        get kamera(){const R=rebah();return {putar:R?8:0,angkat:R?19:23,wadah:['rakAlas','rakDinding','keran'],titik:[[K-1.6,4.5,-1.6],[K+1.6,4.5,-1.6],...R?[[K+7.1,.7,1.2]]:[[K+2.45,2,.5],[K,0,6.9]]],longgar:1.02}},
        wadah:{
          rakAlas:{slot:i=>rebah()?[K+4.9+(i%2-.5)*2.05,.76,.35+1.45*(i>>1),0,26]:[K+(i%2-.5)*2.05,.76,4+1.7*(i>>1),0,26],skala:.6,soket:false},rakDinding:{slot:i=>[K+(i-2)*.9,.74,2.4,0,-14],soket:false},
          dudukan:{slot:[[K,ATAS,Z0]],skala:1},dinding:{slot:(i,r)=>{const a=r?.isi('dudukan')[0];return [K+(a?r.benda(a).panjang:30)/2*CM+.58,ISI+.01+LAPIS*i,Z0+.3,0,0]},soket:false,skala:1}
        },
        alat:{keran:{di:KERAN}},tinggal:true,
        pasang(){
          const kembali=pinjam(alatK)
          return {lepas:kembali,
            tampil(r,{awal,baca:b,s}){
              const buka=!!s.a.keran,dari=String(b.ukuran)===String(susun.u)?susun.h:0,ke=b.ukuran?b.tinggi*CM:0,tetap=dari===ke&&String(b.ukuran)===String(susun.u)
              susun={u:b.ukuran,h:ke};gerak.hentikan(kol)
              if(awal||tetap)dindingkan(b.ukuran,ke);else gerak.dari(.45,k=>dindingkan(b.ukuran,dari+(ke-dari)*k),{ease:'keluar',atas:kol})
              return alirkan(b,buka,awal)
            },
            async beres(){M.bunyi?.('penuh');M.percik(new Vector3(K,ISI+susun.h+.15,Z0),{jumlah:18,jenis:'bintang',warna:['#ffe7a8','#a9ddff'],sebar:1.3,naik:.7,umur:1});await gerak.jeda(.9)}}
        }
      },
      'E35/geser':{
        kamera:{putar:13,angkat:13,wadah:['panjang','lebar'],titik:[[-2.3,LT+TINGGI,-.5],[2.3,LT+TINGGI,-.5],[-2.5,GARIS,-.5],[-2.15,.9,2.4],[2.15,.9,2.4],[.2,0,4.7]],tegak:{longgar:1.02},rebah:{putar:22,longgar:1.02}},
        alat:{panjang:{di:GESER[0],panjang:1.9,tanda:4,skala:.85},lebar:{di:GESER[1],panjang:1.9,tanda:5,skala:.85}},
        pasang(){
          const kembali=pinjam(...alatG);ukurG.visible=true;napas=0;isiT=1;terangi(1,0)
          return {lepas(){kembali();ukurG.visible=false},
            tampil(r,{awal,baca:b}){
              papanU.ganti(0,'panjang '+b.panjang+' cm');papanU.ganti(1,'lebar '+b.lebar+' cm')
              const a=[...ukur],n=[b.panjang,b.lebar];gerak.hentikan(apung)
              if(awal){bentuk(n);bingkai(b.catat);return 0}
              if(a[0]===n[0]&&a[1]===n[1]){bingkai(b.catat);return .1}
              M.bunyi?.('seret',{bahan:'kaca',kuat:.5})
              gerak.dari(.9,(k,t)=>{bentuk(a.map((v,i)=>v+(n[i]-v)*k));if(t>=1){bentuk(n);bingkai(b.catat);if(!b.selisih)M.percik(new Vector3(KIRI+.32,GARIS,BELAKANG+n[1]*CM),{jumlah:10,jenis:'bintang',warna:['#ffe7a8'],sebar:.7,naik:.4,umur:.8})}},{atas:apung})
              return 1.1
            },
            async beres(){M.bunyi?.('nyala');await gerak.jeda(.7)}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const w=k.split('/')[1]
      if(w==='rakit'){
        if(!langsung)return void gerak.dari(1.8,k=>{isiT=k;bentuk(ukur)},{atas:apung})
        const b=baca('rakit',keadaan);susun={u:b.ukuran,h:b.tinggi*CM};dindingkan(b.ukuran,b.tinggi*CM);alirkan(b,true,true);isiT=1;bentuk(ukur)
      }else if(w==='geser'){
        const b=baca('geser',keadaan);isiT=1;bentuk([b.panjang,b.lebar]);bingkai(b.catat);terangi(1,0);napas=[b.panjang,b.lebar];langsung?hijau.atur(1):hijau.ke(1,3.6)
      }
    },
    adegan:{
      async 'E35/buka'(){for(const i of TIGA)luap.atur(i,1);M.bunyi?.('cipratan',{kuat:.4});M.kam.bingkai([[TUB[0]-1.4,0,-1.4],[TUB[0]+1.2,0,-1.4],[K+1.6,4.4,-1.6]],{putar:-8,angkat:11,longgar:1.06});await gerak.jeda(.7)},
      async 'E35/buka:1'({cerita}){cerita.bingkaiCerita()},
      async 'E35/rakit:buka:0'(){matikan()},
      async 'E35/geser:buka:0'(){terangi(1);M.bunyi?.('nyala');M.kam.bingkai([[-2.1,0,.6],[2.1,0,.6],[0,LT+2,-.6]],{putar:10,angkat:7,longgar:1.04});await gerak.jeda(.9)},
      async 'E35/geser:buka:1'({cerita}){cerita.bingkaiCerita()},
      async 'E35/tutup:2'(){M.kam.bingkai([[4.7,0,-1],[8.5,0,-1],[6.6,3.3,-1.5]],{putar:-10,angkat:11,longgar:1.06});await gerak.jeda(.8)}
    },
    sentuhan:lampu.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
    uji:{bentuk,alirkan}
  }
  return D
}
