// E31 · Berawan dan kering. Di atas, pipa-pipa tangki berkumpul melewati kolam lumut. Di bawah, satu talang
// terbagi menjadi pohon air mancur. Setiap pintu air terlihat bekerja sebanyak pipanya.
import {CircleGeometry,Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {bola,bubut,cincin,kotak,lembut,lengkungan,perakit,pulau,tabung,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,kerikil} from '../../mesin/hias.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import naskah from '../e31.mjs'
import {BESI,PATINA,RONA,akhirBabak,alatTetap,aliran,bantalLumut,bingkaiPintu,dekatSaja,deret,kejauhan,kembaran,kolam,kolomAir,kudaKuda,langitHujan,matriks,pakis,papanAngka,penadah,
  percikan,pipa,potong,rad,rangka,ribu,rumputTumbuh,sela,setengahPipa,talang,tanahHidup,tanggaBesi,tanpaCermin,teratai,tiraiHujan} from '../dunia.mjs'

const {PI,sin,cos,hypot,atan2,min,max,abs}=Math
const H=[0,7.4,-14],DOK=[-11.4,4.2,-5.4],SINGGAH=[-5.6,4.5,-5],POMPA=[[7.9,-3.6],[9.0,-2.1]]
const h=(x,y,z)=>[x+H[0],y+H[1],z+H[2]]
const LOGAM={lapuk:[.2,.2,.7,.9]},TALANG={lumut:'#77805c',lapuk:[.3,.25,.6,.9]},EMAS={pancar:'#ffb63a',terang:.55}
// Jalur air. Semua titiknya garis tengah bibir pipa, jadi pipa dan airnya memakai jalur yang sama.
const PIPA=[[0,2.86,-5.28],[0,2.64,-4.3],[0,2.42,-3.3],[0,2.18,-2.0]],UTAMA=[[0,1.62,-1.72],[0,1.44,-1.05],[0,1.3,-.04],[-.04,1.22,.42],[-.13,1.17,.66]]
const SIMPAN=[[2.02,1.84,-.52],[1.4,1.74,-.72],[.7,1.64,-.82],[.16,1.56,-.84]],CERAT=[[.16,2.42,-3.6],[.36,2.37,-3.58]]
const UNDAK=[[-2.6,6.36,-7.9],[-2.76,5.9,-4.75]],RUAS=[[0,0,0],[-.03,-.06,1],[-.09,-.14,2],[-.14,-.2,2.9]]
const INDUK=[[-2.96,5.52,-.92],[-2.72,5.5,-.5],[-1.95,5.46,-.2],[-.95,5.4,-.15],[.06,5.32,-.15]],SAMPING=[[.34,5.26,-.24],[1.5,5.15,-.35],[2.6,5.03,-.25],[3.2,4.96,.1]],LENGAN=[[.12,0,0],[.35,-.14,0],[.68,-.46,0],[1,-.82,0]]
const SANDAR=[-16.1,4.7,-5.0],CORONG=[[0,0,0],[0,-.06,.5],[0,-.15,1]],LUAPAN=[-3.42,5.5,-.9,-.7,.55]
const JALAN_TURUN=[[-3.7,7.42,-9.5],[SINGGAH[0]+.5,4.54,SINGGAH[2]-1.1],[SINGGAH[0]-.3,4.54,SINGGAH[2]+1.1],[-6.7,.52,1.0],[-5.4,.52,4.2]]
// Labu ukur: badan lebar lalu leher sempit. Isinya dalam liter, jadi tingginya tepat di kedua bagian.
const LABU={x:-1.95,z:.35,y:.3,badan:.58,leher:.34,isiBadan:4800,tinggiBadan:.95},PER_LITER=LABU.tinggiBadan/LABU.isiBadan*(LABU.badan/LABU.leher)**2
const tinggiLabu=L=>L<=LABU.isiBadan?L/LABU.isiBadan*LABU.tinggiBadan:LABU.tinggiBadan+(L-LABU.isiBadan)*PER_LITER

export default function bangun(M,{selesai}){
  const sudah=selesai('E31'),{gerak}=M
  langitHujan(M,{matahari:{putar:-122,angkat:38},awan:{lubang:[0,2,15]}})
  M.aturAir({jenis:'air',y:0,pusat:[0,2.7],bundar:7.6,petak:18,dangkal:'#5cb8ec',dalam:'#0a3f8c',buih:'#f2faff',ombak:.55,arus:[.12,.3]})
  const hidup={hulu:tanahHidup(M),bengkel:tanahHidup(M)}

  // Daratan --------------------------------------------------------------------------------------------
  const kolamHulu=(x,z)=>hypot((x-.3)/3.4,(z+2.5)/2.95),kolamBawah=(x,z)=>hypot(x/6.7,(z-2.8)/4.8)
  const A=pulau(6.9,{biji:12,tepi:.1,dalam:15,gelombang:.12,tinggi:(x,z)=>-.8*lembut(1.12,.84,kolamHulu(x,z-1.7))})
  const B=pulau(10.6,{biji:7,tepi:.1,dalam:9,gelombang:.14,tinggi:(x,z)=>.5-1.8*lembut(1.07,.88,kolamBawah(x,z+2.4))})
  const C=pulau(3.5,{biji:18,tepi:.12,dalam:12,gelombang:.12}),E=pulau(1.5,{biji:9,tepi:.1,dalam:7,gelombang:.06,cincinan:10,sisi:40})
  const letak=[[A,H[0],H[1],H[2]-1.7,'hulu'],[B,0,0,2.4,'bengkel'],[C,...DOK,'hulu'],[E,...SINGGAH,'hulu']]
  const tanah=(x,z)=>{let y=-9;for(const [I,a,t,b] of letak)if(hypot(x-a,z-b)<I.batas(atan2(z-b,x-a))*.97)y=max(y,t+I.tinggi(x-a,z-b));return y}
  for(const w of ['hulu','bengkel']){
    const T=hidup[w],G=perakit(M),K=perakit(M),batu=p.saring(K,()=>true,T.opsi)
    for(const [I,x,y,z,n] of letak)if(n===w){G.pasang('rumput',I.atas,{x,y,z,warna:T.warna,bahan:{unik:true,skala:.5,timbul:.7,lapuk:T.opsi.lapuk,lumut:T.opsi.lumut}});batu.pasang('batuKarang',I.tebing,{x,y,z,warna:'#6b707e'})}
    if(w==='hulu'){
      for(const [x,z,b,s] of [[-3.3,-2.6,.62,3],[3.95,-2.2,.6,5],[3.3,-4.7,.5,8],[-3.1,-4.6,.55,11],[-3.1,-.6,.34,14],[3.6,.6,.42,17],[-4.6,1.4,.4,19]])p.batuan(batu,{x,y:H[1]-.1,z:z+H[2],jumlah:5,sebar:.8,besar:b,biji:s,warna:'#7d838d'})
      p.batuan(batu,{x:-9.0,y:4.2,z:-7.4,jumlah:5,sebar:.8,besar:.6,biji:21,warna:'#7d838d'});p.batuan(batu,{x:-13.7,y:4.2,z:-6.9,jumlah:4,sebar:.6,besar:.5,biji:22,warna:'#7d838d'})
    }else for(const [x,z,b,s] of [[-6.7,1.2,.8,31],[6.4,.2,.9,33],[6.9,4.6,.7,35],[-6.6,6.4,.6,37],[4.4,-1.4,.7,39],[-4.6,-1.7,.75,41]])p.batuan(batu,{x,y:.1,z,jumlah:6,sebar:1,besar:b,biji:s,warna:'#767d86'})
    const a=T.daftar(G.jadi(M.adegan,{nama:'tanah '+w}),'tanah'),b=T.daftar(K.jadi(M.adegan,{nama:'karang '+w}))
    if(w==='hulu')tanpaCermin([...a,...b.filter(m=>!/Karang/.test(m.name))])
  }

  // Hulu: tangki, pipa kembar, bak kumpul, pipa hilir, labu ukur ---------------------------------------------
  const R=perakit(M)
  R.di({x:H[0],y:H[1],z:H[2]},r=>{
    r.pasang('bata',kotak(5.9,3.3,1.25,{r:.06}),{y:-.6,z:-6.0,warna:'#a7a497'})
    r.pasang('marmer',kotak(6.2,.16,1.5,{r:.05}),{y:2.6,z:-6.0,warna:'#d3c6ac'})
    for(const x of [-1.95,0,1.95]){r.pasang('marmer',lengkungan(1.0,1.5,.12,{bingkai:.13}),{x,y:.1,z:-5.37,warna:'#d3c6ac'});r.pasang('batu',lengkungan(1.0,1.5,.05,{isi:true,r:0}),{x,y:.1,z:-5.4,warna:'#41454a'})}
    // Gawang bingkai hulu melintangi semua pipa.
    for(const s of [-1,1]){r.pasang('kayuTua',tabung(.14,.12,3.85,{sisi:10,r:.03}),{x:s*2.88,y:-.8,z:-3.74});r.pasang('kuningan',tabung(.165,.165,.12,{sisi:12}),{x:s*2.88,y:2.52,z:-3.74,bahan:LOGAM})}
    r.pasang('kayuTua',kotak(6.1,.2,.24,{r:.04}),{y:2.74,z:-3.74})
    bingkaiPintu(r,{y:3.03,z:-3.64})
    // Bak kumpul melintang lalu satu pipa hilir.
    talang(r,[[-2.85,1.98,-1.75],[-1.4,1.88,-1.75],[0,1.8,-1.75],[1.4,1.88,-1.75],[2.85,1.98,-1.75]],{r:.29,sambung:1.42,patina:TALANG})
    for(const x of [-2.55,2.55])kudaKuda(r,{x,z:-1.75,ry:PI/2,atas:1.7,bawah:-.75,lebar:.24})
    talang(r,UTAMA,{r:.29,sambung:1.2,patina:TALANG})
    kudaKuda(r,{x:0,z:-1.05,atas:1.12,bawah:-.8});kudaKuda(r,{x:-.05,z:.42,atas:.9,bawah:-.05,lebar:.3})
    pipa(r,[[-.17,.96,.68],[-.38,.68,1.02],[-.95,.5,1.12],[-1.5,.48,.72]],{r:.17,sambung:.9})
    r.pasang('tembaga',tabung(.2,.33,.3,{sisi:18}),{x:-.16,y:.87,z:.7,bahan:TALANG})
    for(const s of [-1,1])r.pasang('kayuTua',tabung(.1,.09,2.35,{sisi:9,r:.02}),{x:s*.72,y:-.6,z:-.1})
    r.pasang('kayuTua',kotak(1.7,.16,.2,{r:.035}),{y:1.64,z:-.1});bingkaiPintu(r,{y:1.88,z:-.02})
    // Papan angka gabungan tergantung di lengan bingkai hilir.
    r.pasang('kuningan',kotak(1.2,.06,.06,{r:.015}),{x:1.3,y:1.62,z:-.06,bahan:LOGAM});for(const x of [.98,1.66])r.pasang('kuningan',tabung(.018,.018,.16,{sisi:6,r:0}),{x,y:1.48,z:-.04})
    // Penampung di atas dermaga batu.
    r.pasang('batu',tabung(.78,.7,1.25,{sisi:18}),{x:2.5,y:-.75,z:-.35,warna:'#7f858c'})
    r.pasang('tembaga',bubut([[0,0],[.42,0],[.5,.08],[.52,.3],[.52,1.15],[.48,1.32],[.3,1.42],[0,1.44]],{sisi:30}),{x:2.5,y:.5,z:-.35,warna:'#c0744a',bahan:TALANG})
    for(const y of [.72,1.6])r.pasang('kuningan',cincin(.53,.035,{sisi:30,ruas:7}),{x:2.5,y,z:-.35,bahan:LOGAM})
    r.pasang('kuningan',cincin(.2,.04,{sisi:20,ruas:7}),{x:2.5,y:1.96,z:-.35,bahan:LOGAM})
    talang(r,SIMPAN,{r:.16,sambung:1,patina:TALANG})
    // Kaki dan rangka labu ukur.
    const {x,z,y}=LABU
    r.pasang('batu',tabung(.86,.8,.26,{sisi:22}),{x,z,y:-.02,warna:'#7f858c'});r.pasang('kuninganTempa',tabung(.7,.66,.1,{sisi:30}),{x,z,y:y-.09})
    r.pasang('kuningan',bubut([[LABU.leher+.01,0],[LABU.badan+.07,0],[LABU.badan+.08,.05],[LABU.badan+.02,.1],[LABU.leher+.1,.15],[LABU.leher+.05,.2],[LABU.leher+.01,.2]],{sisi:32}),{x,z,y:y+LABU.tinggiBadan-.05,bahan:LOGAM})
    r.pasang('kuningan',bubut([[LABU.leher+.01,0],[LABU.leher+.07,0],[LABU.leher+.09,.05],[LABU.leher+.07,.1],[LABU.leher+.01,.1]],{sisi:28}),{x,z,y:y+LABU.tinggiBadan+1.85,bahan:LOGAM})
    for(const a of [.5,2.1,3.7,5.3])r.pasang('kuningan',tabung(.026,.026,LABU.tinggiBadan,{sisi:7,r:0}),{x:x+(LABU.badan+.05)*cos(a),z:z+(LABU.badan+.05)*sin(a),y,bahan:LOGAM})
    r.pasang('kayuGelap',kotak(.12,1.8,.05,{r:.015}),{x:x+LABU.leher+.16,z:z+.12,y:y+LABU.tinggiBadan+.1})
    for(let L=5000;L<=8000;L+=250)r.pasang('marmer',kotak(L%1000?.06:.12,.022,.02,{r:0}),{x:x+LABU.leher+.16,z:z+.155,y:y+tinggiLabu(L)-.011})
  })
  tanpaCermin(R.jadi(M.adegan,{nama:'hulu'}))
  const labuKaca=perakit(M,{ao:false})
  labuKaca.di({x:H[0]+LABU.x,y:H[1]+LABU.y,z:H[2]+LABU.z},r=>{
    r.pasang('kaca',bubut([[LABU.badan+.015,0],[LABU.badan+.015,LABU.tinggiBadan]],{sisi:32}),{bahan:{tanpaBayang:true}})
    r.pasang('kaca',bubut([[LABU.leher+.015,0],[LABU.leher+.015,1.86]],{sisi:28}),{y:LABU.tinggiBadan,bahan:{tanpaBayang:true}})
  })
  for(const m of tanpaCermin(labuKaca.jadi(M.adegan,{nama:'kaca labu'})))m.renderOrder=4
  // Garis panel: gelang emas di leher labu dengan panah yang menunjuk tepat ke garisnya.
  const garisPanel=new Group(),CE=perakit(M,{ao:false})
  CE.pasang('kuningan',cincin(LABU.leher+.05,.036,{sisi:34,ruas:8}),{y:-.036,bahan:EMAS})
  CE.pasang('kuningan',tabung(.001,.15,.26,{sisi:4,r:0}),{x:-LABU.leher-.09,rz:PI/2,sz:.35,bahan:EMAS})
  CE.pasang('kuningan',kotak(.22,.05,.05,{r:.01}),{x:-LABU.leher-.42,y:-.025,bahan:EMAS})
  tanpaCermin(CE.jadi(garisPanel,{diam:false,nama:'garis panel'}));M.adegan.add(garisPanel)
  const kilauPanel=buatPendar(M,{jari:1.0,warna:'#ffcf6a',kuat:0});garisPanel.add(kilauPanel)

  const tangki=deret(M,r=>{
    r.pasang('tembaga',bubut([[0,0],[.33,0],[.42,.07],[.445,.28],[.445,1.0],[.4,1.14],[.2,1.2],[0,1.2]],{sisi:26}),{warna:'#c0744a',bahan:PATINA})
    r.pasang('tembaga',penadah(.5),{y:1.16,warna:'#c0744a',bahan:PATINA})
    for(const y of [.2,.98])r.pasang('kuningan',cincin(.45,.03,{sisi:26,ruas:7}),{y,bahan:LOGAM})
    r.pasang('tembaga',tali([[0,.2,.4],[0,.2,.6],[0,.13,.72]],{r:.1,sisi:12,ruas:6}),{warna:'#c0744a',bahan:PATINA})
    r.pasang('kuningan',cincin(.12,.028,{sisi:16,ruas:6}).rotateX(PI/2),{y:.2,z:.62,bahan:LOGAM})
  },5,{nama:'tangki'})
  const pipaHulu=deret(M,r=>{
    r.pasang('tembaga',setengahPipa(PIPA,.2),{warna:'#c0744a',bahan:TALANG})
    for(const u of [.02,.3,.62,.97]){const [a,b]=potong(PIPA,max(0,u-.015),min(1,u+.015),2);r.pasang('kuningan',tabung(.27,.27,.07,{sisi:18,r:.015}).translate(0,-.035,0).scale(1,1,.52),{x:a.x,y:(a.y+b.y)/2-.125,z:(a.z+b.z)/2,rx:PI/2+.2,bahan:LOGAM})}
    r.pasang('tembaga',setengahPipa(CERAT,.085),{warna:'#c0744a',bahan:TALANG})
  },5,{nama:'pipa hulu'})

  const diHulu=L=>L.map(v=>(v.isVector3?v.clone():new Vector3(...v)).add(new Vector3(...H)))
  const airPipa=aliran(M,{jalur:potong(PIPA,0,.47),r:.2,banyak:5}),airLanjut=aliran(M,{jalur:potong(PIPA,.47,1),r:.2,banyak:5})
  const airKumpul=aliran(M,{jalur:[[2.75,1.97,0],[1.4,1.88,0],[.02,1.8,0]],r:.29,banyak:2}),airSimpan=aliran(M,{jalur:diHulu(SIMPAN),r:.16})
  const airGabung=aliran(M,{jalur:diHulu(potong(UTAMA,0,.62)),r:.29}),airPanel=aliran(M,{jalur:diHulu(potong(UTAMA,.62,1)),r:.29})
  const terjun=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[.08,-.01,0],[.16,-.2,.01],[.2,-1,.02],[.21,-2.62,.02]],r:.15,banyak:6,cepat:5}),cipratHulu=percikan(M,{banyak:6,jari:.42})
  const bakHulu=kolam(M,{geometri:new CircleGeometry(1,56).rotateX(-PI/2).scale(3.7,1,3.22),di:h(.3,0,-2.5)})
  const isiLabu=kolomAir(M,{geometri:tabung(1,1,1,{sisi:32,r:0}),banyak:2})
  isiLabu.tata([{x:H[0]+LABU.x,y:H[1]+LABU.y,z:H[2]+LABU.z,sx:LABU.badan,sz:LABU.badan},{x:H[0]+LABU.x,y:H[1]+LABU.y+LABU.tinggiBadan,z:H[2]+LABU.z,sx:LABU.leher,sz:LABU.leher}])
  const papanTangki=papanAngka(M,{banyak:5,l:.74,t:.3,tinggi:.24}),papanPipa=papanAngka(M,{banyak:5,l:.74,t:.3,tinggi:.24}),papanLain=papanAngka(M,{banyak:3,l:1.0,t:.36,tinggi:.3}),papanHulu=[papanTangki,papanPipa,papanLain]
  papanLain.tata([{x:2.5+H[0],y:.92+H[1],z:.24+H[2]},{x:1.32+H[0],y:1.12+H[1],z:-.02+H[2],s:.92},{x:LABU.x+H[0],y:.5+H[1],z:LABU.z+.68+H[2]}])
  const kembarHulu=kembaran(M,5),kembarHilir=kembaran(M,1)
  kembarHilir.tata({x:H[0],y:H[1]+2,z:H[2]},[{x:H[0],y:H[1]+1.12,z:H[2]-.06,s:1.25}])
  const rodaHulu=alatTetap(M,'roda',{di:h(.2,0,1.62)}),tuasHulu=alatTetap(M,'tuas',{di:h(2.4,.02,1.02),skala:1.15})
  tanpaCermin([...[airPipa,airLanjut,airKumpul,airSimpan,airGabung,airPanel,terjun,cipratHulu,bakHulu,isiLabu,kembarHulu,kembarHilir].map(o=>o.mesh),...tangki.daftar,...pipaHulu.daftar,...papanHulu.flatMap(o=>o.D.daftar)])
  for(const g of [...papanHulu.flatMap(o=>o.teks.map(t=>t.g)),rodaHulu.g,tuasHulu.g])g.traverse(m=>m.layers.set(1))

  let hulu,labuKini=0,kolamKini=0,giliran=0
  const isikanLabu=L=>{labuKini=L;const t=tinggiLabu(L);isiLabu.pasang(0,min(t,LABU.tinggiBadan));isiLabu.pasang(1,max(0,t-LABU.tinggiBadan))}
  const isikanKolam=n=>{kolamKini=n;const y=H[1]-.38+.22*n;bakHulu.mesh.position.y=y;cipratHulu.mesh.position.y=y+.02}
  const kilau=n=>{kilauPanel.material.uniforms.uKuat.value=n;kilauPanel.visible=n>.01}
  /** Jalankan air di hulu menurut angka naskah. Setiap bagian menunggu airnya datang dari bagian sebelumnya. */
  function alirHulu(b,{awal=false,warna:c={}}={}){
    const putar=++giliran,n=hulu.n,nanti=(t,f)=>awal||t<.02?f():void gerak.jeda(t).then(()=>{if(putar===giliran)f()})
    const alir=(o,i,k,t)=>awal?(o.pasang(i,k),0):o.atur(i,k,{tunda:t})
    let baru=0,tKumpul=0
    for(let i=0;i<n;i++){
      const a=b.pipa[i]
      if(a&&!airPipa.debit(i))baru++
      const t1=alir(airPipa,i,a/1900,max(0,baru-1)*.12),jatuh=min(1,b.ambilHulu[i]/1000)
      const t2=alir(airLanjut,i,b.lanjut[i]/1900,t1);tKumpul=max(tKumpul,t2)
      alir(terjun,i,jatuh,t1)
      nanti(t1+.42,()=>{cipratHulu.atur(i,jatuh,{detik:awal?0:.3});bakHulu.riak(i,[hulu.x[i]+.57+H[0],-3.58+H[2]],jatuh)})
      nanti(t2,()=>papanPipa.ganti(i,ribu(b.lanjut[i])))
    }
    const t3=max(alir(airKumpul,0,b.kumpul/9000,tKumpul),alir(airKumpul,1,b.kumpul/9000,tKumpul)),t4=alir(airSimpan,0,(b.gabung-b.kumpul)/3400,0)
    const t5=alir(airGabung,0,b.gabung/8200,b.kumpul?t3:t4),t6=alir(airPanel,0,b.panel/8200,t5),jatuh=min(1,b.ambilHilir/1000)
    alir(terjun,n,jatuh,t5)
    nanti(t5+.35,()=>{cipratHulu.atur(n,jatuh,{detik:awal?0:.3});bakHulu.riak(6,[.6+H[0],-.02+H[2]],jatuh)})
    nanti(t5,()=>papanLain.ganti(1,ribu(b.gabung)));nanti(t6,()=>papanLain.ganti(2,ribu(b.panel)))
    const pas=b.panel===b.target,kuat=min(1,b.lumut/(n*b.besar+b.kecil))
    if(awal){
      kembarHulu.pasang(c.hulu);kembarHilir.pasang(c.hilir)
      for(const o of [isiLabu,bakHulu,kilauPanel])gerak.hentikan(o)
      isikanLabu(b.panel);isikanKolam(kuat);kilau(pas?.8:0)
      return {detik:0,naik:null}
    }
    kembarHulu.atur(c.hulu);kembarHilir.atur(c.hilir)
    if(b.lumut&&!hulu.lumut)M.bunyi?.('cipratan',{kuat:.45,tunda:.5})
    hulu.lumut=b.lumut
    const a=labuKini,d=kolamKini,e=kilauPanel.material.uniforms.uKuat.value,lama=max(.5,abs(b.panel-a)/4200)
    const naik=gerak.dari(lama,k=>isikanLabu(a+(b.panel-a)*k),{ease:'halus',tunda:t6,atas:isiLabu})
    if(abs(kuat-d)>.001)gerak.dari(1.1,k=>isikanKolam(d+(kuat-d)*k),{tunda:.6,atas:bakHulu})
    if(!pas)gerak.dari(.3,k=>kilau(e*(1-k)),{atas:kilauPanel})
    else naik.then(ya=>{if(ya&&putar===giliran){M.bunyi?.('nyala');gerak.dari(.6,k=>kilau(.8*k+.9*sin(k*PI)),{atas:kilauPanel})}})
    return {detik:b.gabung||a?t6+lama*.8:0,naik}
  }
  const warnaPintu={besar:'jingga',kecil:'kuning'},warnaDi=(r,...w)=>Object.fromEntries(w.map(x=>[x,warnaPintu[r.isi(x)[0]]]))
  function susunHulu(v){
    const b=akhirBabak(naskah,'hulu',v),n=b.tangki,jarak=[0,0,0,1.62,1.24,1.04][n],x=Array.from({length:n},(_,i)=>(i-(n-1)/2)*jarak)
    hulu={n,x,b,lumut:0}
    const L=x.map(a=>({x:a+H[0],y:H[1],z:H[2]}))
    tangki.tata(L.map(l=>({...l,y:l.y+2.76,z:l.z-6})));pipaHulu.tata(L);airPipa.tata(L);airLanjut.tata(L)
    airKumpul.tata([{y:H[1],z:H[2]-1.75},{y:H[1],z:H[2]-1.75,ry:PI}])
    terjun.tata([...L.map(l=>({x:l.x+.36,y:l.y+2.36,z:l.z-3.58})),{x:H[0]+.4,y:H[1]+1.2,z:H[2]-.04,sy:.56}])
    cipratHulu.tata([...L.map(l=>[l.x+.57,0,l.z-3.56]),[H[0]+.6,0,H[2]-.02]])
    papanTangki.tata(L.map(l=>({x:l.x,y:l.y+3.3,z:l.z-5.5})));papanPipa.tata(L.map(l=>({x:l.x,y:l.y+2.24,z:l.z-1.99,s:n===5?.94:1})))
    x.forEach((_,i)=>papanTangki.ganti(i,ribu(b.isi)))
    papanLain.ganti(0,ribu(b.penampung))
    kembarHulu.tata({x:H[0],y:H[1]+3.1,z:H[2]-3.62},L.map(l=>({x:l.x,y:l.y+2.34,z:l.z-3.7})))
    garisPanel.position.set(H[0]+LABU.x,H[1]+LABU.y+tinggiLabu(b.target),H[2]+LABU.z)
  }
  const kosongHulu=b=>({...b,pipa:b.pipa.map(()=>0),ambilHulu:b.pipa.map(()=>0),lanjut:b.pipa.map(()=>0),kumpul:0,gabung:0,ambilHilir:0,panel:0,lumut:0})

  // Talang bertingkat dari tebing hulu ke bengkel ------------------------------------------------------------
  const S=perakit(M)
  for(const [x,y,z] of UNDAK)S.di({x,y,z},r=>{talang(r,RUAS,{r:.25,sambung:1.25,patina:TALANG})})
  S.pasang('tembaga',tabung(.4,.38,1.9,{sisi:20}),{x:-2.6,y:6.62,z:-9.9,rx:PI/2,bahan:PATINA});S.pasang('kuningan',cincin(.4,.05,{sisi:24,ruas:8}).rotateX(PI/2),{x:-2.6,y:6.62,z:-8.02,bahan:LOGAM})
  for(const [x,z,y] of [[-2.72,-5.4,5.92],[-2.9,-2.3,5.45]])kudaKuda(S,{x,z,atas:y,bawah:-3.2,lebar:.3})
  tanggaBesi(S,{dari:[-8.3,4.28,-7.5],ke:[-5.6,7.42,-12.3],biji:3});tanggaBesi(S,{dari:[SINGGAH[0]+.5,4.54,SINGGAH[2]-1.1],ke:[-3.7,7.42,-9.5],biji:5});tanggaBesi(S,{dari:[-6.7,.52,1.0],ke:[SINGGAH[0]-.3,4.54,SINGGAH[2]+1.1],biji:7})
  tanpaCermin(S.jadi(M.adegan,{nama:'jalan turun'}))

  // Bengkel: dinding, pohon talang, bak ------------------------------------------------------------------------
  const W=perakit(M)
  for(const [i,[x,t]] of [[-2.85,4.95],[-1.43,4.7],[0,4.86],[1.43,4.62],[2.88,4.98]].entries())W.pasang('bata',kotak(1.48,t+1.1,.5+.03*(i%2),{r:.05}),{x,y:-1.1,z:-1.0,warna:'#8fa39c',bahan:{lapuk:[.8,.2,1,.5]}})
  for(const x of [-3.62,3.68])W.pasang('batu',kotak(.44,5.5,.8,{r:.06}),{x,y:-1.1,z:-.98,warna:'#7f8a86'})
  W.pasang('marmer',kotak(7.5,.12,.66,{r:.04}),{y:1.86,z:-.98,warna:'#b9b7a2'})
  W.pasang('batu',kotak(6.35,.62,1.0,{r:.05}),{y:-.5,z:.45,warna:'#8b8f8a'})
  // Bak penerima, talang induk, dan kotak bagi.
  W.pasang('tembaga',bubut([[.36,0],[.5,.06],[.54,.5],[.58,.52],[.58,.56],[.5,.56],[.46,.1],[0,.1]],{sisi:26}),{x:-3.0,y:4.98,z:-1.35,bahan:TALANG})
  talang(W,INDUK,{r:.26,sambung:1.15,patina:TALANG});talang(W,SAMPING,{r:.13,sambung:1.2,patina:TALANG})
  const kotakBagi=(r,l,t,d)=>{r.pasang('tembaga',kotak(l,.05,d,{r:.01}),{bahan:PATINA,warna:'#c0744a'});for(const s of [-1,1]){r.pasang('tembaga',kotak(l,t,.05,{r:.012}),{z:s*(d/2-.025),bahan:PATINA,warna:'#c0744a'});r.pasang('tembaga',kotak(.05,t,d,{r:.012}),{x:s*(l/2-.025),bahan:PATINA,warna:'#c0744a'})}r.pasang('kuningan',kotak(l+.05,.05,d+.05,{r:.018}),{y:t-.05,bahan:LOGAM});r.pasang('tembaga',kotak(l-.1,.02,d-.1,{r:0}),{y:t-.02,warna:'#5f4a3a',bahan:{logam:.2,kasar:.5}})}
  W.di({y:4.66,z:-.15},r=>kotakBagi(r,.8,.42,.56))
  for(const s of [-1,1])W.pasang('besi',kotak(.09,1.0,.09,{r:.015}),{x:s*.33,y:5.02,z:-.02,bahan:BESI})
  bingkaiPintu(W,{y:5.86,z:.06});bingkaiPintu(W,{y:3.76,z:.22});bingkaiPintu(W,{y:2.86,z:.26})
  // Jalan papan di atas kolam, lampu, dan pintu ke galeri dengan dua pompanya.
  p.dermaga(W,{dari:[-6.1,4.75],ke:[5.9,4.75],y:.5,lebar:2.5,dasar:-1.3,biji:4,tiang:2.4})
  p.gapura(W,{x:6.6,z:-1.2,y:.45,ry:-.7,l:1.2,t:2.1})
  for(const [x,z] of POMPA)W.di({x,z,y:.42},r=>{r.pasang('batu',tabung(.72,.66,.3,{sisi:16}),{warna:'#8b8f8a'});r.pasang('tembaga',bubut([[0,0],[.5,0],[.56,.1],[.5,.7],[.34,.98],[.12,1.1],[0,1.12]],{sisi:20}),{y:.28,bahan:PATINA});r.pasang('kuningan',cincin(.54,.04,{sisi:20,ruas:6}),{y:.5,bahan:LOGAM});r.pasang('besi',tabung(.05,.05,.5,{sisi:8}),{y:1.36})})
  W.jadi(M.adegan,{nama:'bengkel'})

  const lengan=deret(M,r=>{r.pasang('tembaga',setengahPipa(LENGAN,.2),{warna:'#c0744a',bahan:TALANG})},2,{nama:'lengan'})
  const palung=deret(M,r=>kotakBagi(r,1,.42,.5),2,{nama:'palung'})
  const cerat=deret(M,r=>{r.pasang('tembaga',tali([[0,2.62,.02],[0,2.52,.3],[0,2.36,.45],[0,2.2,.46]],{r:.1,sisi:12,ruas:9}),{warna:'#c0744a',bahan:PATINA});r.pasang('kuningan',cincin(.11,.025,{sisi:16,ruas:6}),{y:2.2,z:.46,bahan:LOGAM})},6,{nama:'cerat'})
  const corong=deret(M,r=>{r.pasang('tembaga',setengahPipa(CORONG,.1),{warna:'#c0744a',bahan:TALANG})},9,{nama:'corong'})
  const palang=deret(M,r=>{r.pasang('besi',kotak(1,.09,.09,{r:.02}),{bahan:BESI})},2,{nama:'palang'})
  const bakKaca=deret(M,r=>{
    for(const x of [-1,1])for(const z of [-1,1])r.pasang('kuningan',kotak(.06,1.6,.06,{r:.015}),{x:x*.47,z:z*.35,bahan:LOGAM})
    for(const y of [0,1.55])for(const z of [-1,1])r.pasang('kuningan',kotak(1,.06,.06,{r:.015}),{y,z:z*.35,bahan:LOGAM})
    for(const y of [0,1.55])for(const x of [-1,1])r.pasang('kuningan',kotak(.06,.06,.7,{r:.015}),{y,x:x*.47,bahan:LOGAM})
    r.pasang('tembaga',kotak(.96,.05,.7,{r:.01}),{bahan:PATINA})
    r.pasang('kaca',kotak(.94,1.5,.7,{r:.01}),{y:.05,bahan:{tanpaBayang:true}})
  },6,{nama:'bak'})
  const airInduk=aliran(M,{jalur:INDUK,r:.26}),airSamping=aliran(M,{jalur:SAMPING,r:.13}),airLengan=aliran(M,{jalur:LENGAN,r:.2,banyak:2}),airCorong=aliran(M,{jalur:CORONG,r:.1,banyak:9})
  const isiBak=kolomAir(M,{geometri:kotak(.92,1,.66,{r:0}),banyak:6})
  const masuk=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[0,-.12,0],[0,-.55,.0],[0,-1,0]],r:.19,banyak:8,cepat:3}),buangan=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[0,-.01,.09],[0,-.12,.17],[0,-.5,.22],[0,-1,.23]],r:.15,banyak:10,cepat:2.4})
  const ciprat=percikan(M,{banyak:10,jari:.4}),papanInduk=papanAngka(M,{banyak:1,l:1.02,t:.38,tinggi:.31}),papanLengan=papanAngka(M,{banyak:2,l:.92,t:.34,tinggi:.28}),papanBak=papanAngka(M,{banyak:6,l:.62,t:.28,tinggi:.22})
  const kembar={induk:kembaran(M,1),cabang:kembaran(M,2),ujung:kembaran(M,6)}
  const garis=new Group(),GR=perakit(M,{ao:false})
  GR.pasang('kuningan',kotak(1,.05,.045,{r:.012}),{bahan:EMAS});GR.jadi(garis,{diam:false,nama:'garis bak'});M.adegan.add(garis)
  const tuasBengkel=alatTetap(M,'tuas',{di:[2.3,.5,4.1],skala:1.25})
  papanInduk.tata([{x:-1.5,y:5.78,z:.02}])

  let bkl,adaAir=0,giliranB=0
  const DASAR=.17
  // Pancuran ke bak selalu berakhir tepat di muka airnya.
  isiBak.saat=(i,t)=>{if(!bkl||i>=bkl.n)return;const m=masuk.mesh;m.setMatrixAt(2+i,matriks({x:bkl.x[i],y:2.2,z:.46,sy:2.2-DASAR-t}));m.instanceMatrix.needsUpdate=true}
  function susunBengkel(v){
    const b=akhirBabak(naskah,'bengkel',v),n=b.bak,jarak=n===4?1.4:.95,lebar=n===4?.96:.68,g=jarak/2,ujungLengan=n===4?1.4:1.9
    const x=Array.from({length:n},(_,i)=>(i-(n-1)/2)*jarak),tepi=(n/2-.5)*jarak,dalam=.5*jarak
    bkl={n,x,b,per:.72e-3*.96/lebar,jatuh:[],arus:new Array(10).fill(0)}
    const dua=[{y:4.94,z:-.15,sx:ujungLengan},{y:4.94,z:-.15,sx:ujungLengan,ry:PI}]
    lengan.tata(dua);airLengan.tata(dua)
    palung.tata([-1,1].map(s=>({x:s*(tepi+dalam)/2,y:2.56,z:-.12,sx:tepi-dalam+.52})))
    cerat.tata(x.map(a=>({x:a})))
    // Corong terakhir melimpahkan air bak penerima ke kolam selama keran induknya masih tertutup.
    const mulut=[...[-1,1].map(s=>[s*ujungLengan,4.06,.02,0,1.05]),...x.map(a=>[a,2.92,.12,atan2(Math.sign(a)*g,.95),hypot(g,.95)]),LUAPAN]
    const L=mulut.map(([x,y,z,ry,sz])=>({x,y,z,ry,sz}));corong.tata(L);airCorong.tata(L)
    palang.tata([{y:4.38,z:.1,sx:ujungLengan*2+.5},{y:3.02,z:.14,sx:tepi*2+.5}])
    // Air buangan: satu dari induk, dua dari cabang, sebanyak bak dari ujung. Semuanya jatuh ke kolam.
    const s=SAMPING.at(-1),turun=[[s[0]+.04,s[1]-.05,s[2],PI/2],...mulut.map(([x,y,z,ry,sz])=>[x+sin(ry)*sz,y-.2,z+cos(ry)*sz,ry])]
    bkl.jatuh=turun.map(([x,,z,ry])=>[x+.23*sin(ry),0,z+.23*cos(ry)]);bkl.luapan=turun.length-1
    buangan.tata(turun.map(([x,y,z,ry])=>({x,y,z,ry,sy:y+.02})));ciprat.tata(bkl.jatuh.map(([x,,z])=>[x,.02,z]))
    masuk.tata([...[-1,1].map(s=>({x:s*ujungLengan,y:4.02,z:-.13,sy:1.06})),...x.map(a=>({x:a,y:2.2,z:.46,sy:1.6}))])
    bakKaca.tata(x.map(a=>({x:a,y:.12,z:.45,sx:lebar})));isiBak.tata(x.map(a=>({x:a,y:DASAR,z:.45,sx:lebar})))
    papanBak.tata(x.map(a=>({x:a,y:.42,z:.84,s:n===4?1.28:1})));papanLengan.tata([-1,1].map(s=>({x:s*(ujungLengan+.72),y:4.2,z:.05})))
    garis.position.set(0,DASAR+b.garis*bkl.per-.025,.84);garis.scale.x=tepi*2+lebar+.24
    kembar.induk.tata({x:0,y:5.95,z:.05},[{x:.16,y:5.18,z:-.1,s:1.1}]);kembar.cabang.tata({x:0,y:3.85,z:.2},[-1,1].map(s=>({x:s*ujungLengan,y:4.02,z:.14})));kembar.ujung.tata({x:0,y:2.95,z:.25},x.map(a=>({x:a,y:2.74,z:.19,s:.85})))
    for(let i=0;i<n;i++)isiBak.saat(i,isiBak.tinggi(i))
  }
  function alirBengkel(b,{awal=false,warna:c={}}={}){
    const putar=++giliranB,{n}=bkl,nanti=(t,f)=>awal||t<.02?f():void gerak.jeda(t).then(()=>{if(putar===giliranB)f()})
    const alir=(o,i,k,t)=>awal?(o.pasang(i,k),0):o.atur(i,k,{tunda:t}),{induk,cabang,ujung}=b.ruas
    const buang=(i,k,t)=>nanti(alir(buangan,i,k,t),()=>{bkl.arus[i]=k;ciprat.atur(i,k,{detik:awal?0:.3})})
    const t1=alir(airInduk,0,b.alir/8200,0),kI=min(1,induk.keluar/1000),l=bkl.luapan,kL=adaAir&&!b.alir?.8:0
    buang(l,kL,alir(airCorong,l-1,kL*.7,0))
    buang(0,kI,alir(airSamping,0,induk.keluar/1500,t1))
    nanti(t1*.4,()=>papanInduk.ganti(0,ribu(b.alir)))
    let t4=0,t5=0,naik=null,lama=0
    for(const i of [0,1]){
      const t2=alir(airLengan,i,cabang.datang/4400,t1)
      nanti(t1+.2,()=>papanLengan.ganti(i,ribu(cabang.datang)))
      buang(1+i,min(1,cabang.keluar/1000),alir(airCorong,i,cabang.keluar/1300,t2))
      t4=alir(masuk,i,cabang.lanjut/4200,t2)
    }
    for(let i=0;i<n;i++){
      const t=b.isiBak*bkl.per
      buang(3+i,min(1,ujung.keluar/1000),alir(airCorong,2+i,ujung.keluar/1300,t4))
      t5=alir(masuk,2+i,ujung.lanjut/3600,t4)
      if(awal)isiBak.pasang(i,t);else{lama=max(.5,abs(t-isiBak.tinggi(i))*1.1);naik=isiBak.atur(i,t,{tunda:t5,detik:lama})}
      nanti(t5+.1,()=>papanBak.ganti(i,ribu(b.isiBak)))
    }
    for(const w of ['induk','cabang','ujung'])awal?kembar[w].pasang(c[w]):kembar[w].atur(c[w])
    if(!awal&&b.lumut&&!bkl.lumut)M.bunyi?.('cipratan',{kuat:.45,tunda:.5})
    bkl.lumut=b.lumut
    return {detik:awal||!b.alir?0:t5+lama*.8,naik}
  }
  const kosongBengkel=b=>({...b,alir:0,isiBak:0,lumut:0,ruas:Object.fromEntries(Object.entries(b.ruas).map(([w,x])=>[w,{...x,datang:0,keluar:0,lanjut:0}]))})

  // Air di talang bertingkat: keluar dari tebing, dua ruas, lalu bak penerima.
  const airTalang=aliran(M,{jalur:RUAS,r:.25,banyak:2,cepat:2.7}),lompatan=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[0,-.01,.1],[0,-.14,.2],[0,-.34,.25]],r:.17,banyak:3,cepat:2.7}),ujungRuas=UNDAK.map(([x,y,z])=>[x+RUAS.at(-1)[0],y+RUAS.at(-1)[1]-.05,z+RUAS.at(-1)[2]])
  airTalang.tata(UNDAK.map(([x,y,z])=>({x,y,z})));lompatan.tata([[-2.6,6.62,-8.1],...ujungRuas].map(([x,y,z])=>({x,y,z})));tanpaCermin([airTalang.mesh,lompatan.mesh])
  const isiTalang=k=>{adaAir=k;for(const i of [0,1,2])lompatan.pasang(i,k);for(const i of [0,1])airTalang.pasang(i,k*.62)}

  // Dermaga ------------------------------------------------------------------------------------------------
  const Dk=perakit(M)
  Dk.di({x:DOK[0],y:DOK[1],z:DOK[2]},r=>{
    p.dermaga(r,{dari:[-1.9,.2],ke:[-4.9,3.6],y:.06,lebar:1.7,dasar:-3.4,biji:6,tiang:2})
    p.krat(r,{x:1.9,z:1.0,ry:.4,s:.85});p.tong(r,{x:2.5,z:.1});p.tong(r,{x:2.45,z:.95,s:.8})
    pipa(r,[[3.0,1.0,-2.2],[2.1,.94,-1.6],[1.25,.92,-1.15],[.82,.9,-.75]],{r:.17,sambung:1.1})
    kudaKuda(r,{x:1.5,z:-1.28,ry:.6,atas:.78,lebar:.2});r.pasang('kuningan',cincin(.19,.035,{sisi:22,ruas:7}).rotateX(PI/2),{x:.8,y:.9,z:-.73,ry:-.75+PI/2,bahan:LOGAM})
    r.pasang('batu',bubut([[0,0],[.4,0],[.46,.12],[.47,.26],[.4,.26],[.34,.12],[0,.1]],{sisi:20}),{x:.72,z:-.62,warna:'#7d838d'})
  })
  const lampuDok=[p.tiangLentera(Dk,{x:DOK[0]-2.3,z:DOK[2]-1.2,y:DOK[1]-.02,ry:.5,nyala:null}),p.tiangLentera(Dk,{x:DOK[0]+2.6,z:DOK[2]-1.2,y:DOK[1]-.02,ry:2.7,nyala:null})]
  tanpaCermin(Dk.jadi(M.adegan,{nama:'dermaga'}))
  const Lk=perakit(M),lampuKerja=[p.tiangLentera(Lk,{x:-4.7,z:3.2,y:.48,ry:.1,nyala:null}),p.tiangLentera(Lk,{x:4.9,z:3.3,y:.48,ry:PI-.2,nyala:null})]
  Lk.jadi(M.adegan,{nama:'lampu kerja'})
  const lampu=[...lampuDok,...lampuKerja].map((di,i)=>buatLampu(M,{di,s:.78,pendar:1,nyala:sudah||i<2?1:0}))
  const tetes=new Mesh(bubut([[0,-.17],[.05,-.155],[.075,-.11],[.06,-.06],[.02,-.015],[0,0]],{sisi:14}),M.bahan('madu',{terang:1.8})),kilauTetes=buatPendar(M,{jari:.5,warna:'#ffcf7a',kuat:0}),mulutPipa=[DOK[0]+.77,DOK[1]+.69,DOK[2]-.7]
  tetes.add(kilauTetes);tetes.position.set(...mulutPipa);M.adegan.add(tetes)
  let detakTetes=0
  M.ambien((t,dt)=>{
    detakTetes=(detakTetes+dt)%3.4
    const a=detakTetes,j=max(0,a-2.2)
    tetes.scale.setScalar(a<2.2?.25+.75*lembut(0,2,a):j>.42?.001:1);tetes.position.y=mulutPipa[1]-min(.46,2.7*j*j)
    kilauTetes.material.uniforms.uKuat.value=a<2.2?.45*lembut(.5,2.1,a):j<.42?.5:0;kilauTetes.visible=true
  })

  // Di cakrawala lima menara sudah menyala. Yang keenam masih gelap, dan kincirnya diam.
  kejauhan(M,{selesai,letak:{kincir:[-31.4,.3,-24,1.35],menara:[-30.6,.1,-30.5,1.2],tangki:[25,-1,-38,1.6],karang1:[9,-2,-50,1.5],karang3:[-34,-4,-6,1.2],teras:[38,0,-20,1.5]}})
  const jauh=perakit(M,{ao:false}),suar=[]
  for(let i=0;i<5;i++){
    const a=(-47+i*4.6)*rad,x=-6+sin(a)*76,z=3-cos(a)*76,y=3.4+(i%2)*1.4
    jauh.di({x,y,z,s:1.7},r=>{r.pasang('batuKarang',tabung(.4,1.7,9,{sisi:9}),{y:-9,warna:'#636b7a'});r.pasang('bata',tabung(.8,.52,4,{sisi:12}),{warna:'#dfe4e6'});r.pasang('kuningan',tabung(.62,.62,.12,{sisi:12}),{y:3.95});r.pasang('genteng',bubut([[.75,0],[.5,.4],[0,.95]],{sisi:12}),{y:4.7})})
    suar.push([x,y+7.4,z])
  }
  tanpaCermin(jauh.jadi(M.adegan,{nama:'lima menara',bayang:false}))
  for(const q of suar){const l=buatPendar(M,{jari:4.6,warna:'#ffe6a8',kuat:1.3});l.position.set(...q);l.layers.set(1);M.adegan.add(l)}
  // Kaki menara tenggelam di awan, begitu juga tiang karang yang dekat.
  const awan=sela(M,{letak:[...suar.map(([x,y,z],i)=>[x+1.5*(i%2),-5.6,z+4,9]),[-34,-7.4,-20,4.6],[-27.5,-8,-27.5,4.4],[-17.5,-6,-13,3.6],[-19,-5,3,3.4],[9,-3,-24,4.2],[15,-5,-9,3.8],[24,0,-29,5],[13,7.5,-36,5]]})
  const mendung=sela(M,{letak:[[11,17,-33,5.2],[15,18.2,-35,4.4],[7.4,18,-35,4]],warna:'#c9d0da',teduh:'#4c5a72',biji:4}),hujanJauh=tiraiHujan(M,{di:[11,16.6,-33],lebar:11,tinggi:17,kuat:.55})
  tanpaCermin([awan,mendung,hujanJauh.mesh])

  // Hiasan ---------------------------------------------------------------------------------------------
  const boleh=(x,z)=>{
    const y=tanah(x,z)
    if(y<-5)return false
    if(y>6)return kolamHulu(x-H[0],z-H[2])>1.07&&!(abs(x)<3.1&&z<H[2]-5.2)&&!(abs(x)<2.9&&z>H[2]+.9&&z<H[2]+3.4)
    if(y>3)return hypot(x-DOK[0]-.7,z-DOK[2]+.7)>.6&&hypot(x-DOK[0]+.6,z-DOK[2]-.6)>1.3&&hypot(x-SINGGAH[0],z-SINGGAH[2])>.7
    return kolamBawah(x,z)>1.03&&!(abs(x)<4&&z<-.6&&z>-1.4)&&!(z>3.6&&z<6)
  }
  const luasHulu=[-15,-21,7.5,-1.5],luasBawah=[-10.5,-7.5,10.5,12.4],taman=[-4,-20,4.4,-13],jerami=['#8f8a50','#7c7a45','#a69c5e'],lumut=['#5f9a40','#78ad4c','#48803a','#92b956']
  M.adegan.add(rumput(M,{jumlah:480,luas:luasHulu,tinggi:tanah,boleh,warna:jerami,biji:3}),rumput(M,{jumlah:330,luas:luasBawah,tinggi:tanah,boleh,warna:jerami,biji:4}),
    kerikil(M,{jumlah:110,luas:luasHulu,tinggi:tanah,boleh:(x,z)=>tanah(x,z)>3,warna:['#7f8590','#98a0a8','#6b7078']}),kerikil(M,{jumlah:120,luas:luasBawah,tinggi:tanah,boleh:(x,z)=>tanah(x,z)>-3,warna:['#7f8590','#98a0a8','#6b7078'],biji:6}))
  const urut={hulu:(x,z)=>min(1,abs(kolamHulu(x-H[0],z-H[2])-1)*.55),bengkel:(x,z)=>min(1,abs(kolamBawah(x,z)-1)*1.5)},tumbuh={hulu:[],bengkel:[]}
  const tepian=(w,a,b)=>(x,z)=>{const y=tanah(x,z),k=w==='hulu'?kolamHulu(x-H[0],z-H[2]):kolamBawah(x,z);return (w==='hulu'?y>6:y>-3&&y<3)&&k>a&&k<b&&!(w==='hulu'?abs(x)<3&&z<H[2]-5.2:abs(x)<4&&z<-.4)}
  for(const [w,luas,biji] of [['hulu',luasHulu,5],['bengkel',luasBawah,8]]){
    const umum={luas:w==='hulu'?taman:luas,tinggi:tanah,urut:urut[w]}
    tumbuh[w].push(rumputTumbuh(M,{...umum,jumlah:560,luas,boleh,biji}),
      rumputTumbuh(M,{...umum,jumlah:90,boleh:tepian(w,.92,1.3),biji:biji+1,bentuk:bantalLumut(),bahan:'rumput',warna:lumut,nama:'lumut',opsi:{skala:.6}}),
      rumputTumbuh(M,{...umum,jumlah:34,boleh:tepian(w,1.05,1.35),biji:biji+2,bentuk:pakis(),warna:['#6fae4c','#528f40','#8cc05c'],nama:'pakis',opsi:{vertex:true}}))
  }
  tumbuh.hulu.push(rumputTumbuh(M,{jumlah:16,luas:[-3,-19,3.6,-14],tinggi:()=>H[1]-.12,boleh:(x,z)=>{const k=kolamHulu(x-H[0],z-H[2]);return k>.62&&k<.88&&abs(x)>.9},urut:urut.hulu,biji:15,bentuk:teratai(),warna:['#5f9f45','#7db556','#478a45'],nama:'teratai'}))
  for(const t of [...tumbuh.hulu,...tumbuh.bengkel])M.adegan.add(t.mesh)
  dekatSaja(M,[...papanHulu.flatMap(o=>o.teks.map(t=>t.g)),rodaHulu.g,tuasHulu.g,kembarHulu.mesh,kembarHilir.mesh,cipratHulu.mesh,...tumbuh.hulu.slice(1).map(t=>t.mesh)],H,24)
  const hijaukan=(w,n,detik=0)=>{for(const t of [hidup[w],...tumbuh[w]])detik?t.ke(n,detik):t.atur(n)}

  // Kolam bawah beriak di tempat air jatuh. Kedua lampu pompa di galeri menyala dengan irama yang berbeda.
  let jedaRiak=0,ke=0
  M.ambien((t,dt)=>{if(!bkl||(jedaRiak-=dt)>0)return;jedaRiak=.34;for(let i=0;i<10;i++){ke=(ke+1)%10;if(bkl.arus[ke]>.02&&bkl.jatuh[ke]){M.air.riak(bkl.jatuh[ke][0],bkl.jatuh[ke][2],.35+.6*bkl.arus[ke]);break}}})
  const pompa=POMPA.map(([x,z],i)=>{
    const warna=i?'#7fd8ff':'#ffc95e',l=buatPendar(M,{jari:1.1,warna,kuat:.15}),b=M.bahan('polos',{unik:true,warna:'#dfe6ea',pancar:warna,terang:0})
    l.position.set(x,2.36,z);l.visible=true
    const k=new Mesh(bola(.17,{sisi:14}).translate(0,-.17,0),b);k.position.copy(l.position);k.castShadow=true
    M.adegan.add(k,l)
    return n=>{l.material.uniforms.uKuat.value=.1+1.7*n;b.emissiveIntensity=.12+2.6*n}
  })
  M.ambien(t=>pompa.forEach((atur,i)=>{const s=(t%(i?2.4:1.8))/(i?2.4:1.8);atur(lembut(0,.08,s)*lembut(.42,.2,s))}))

  function mula(varian,n){
    isiTalang(n);susunHulu(varian);susunBengkel(varian)
    alirHulu(kosongHulu(hulu.b),{awal:true});alirBengkel(kosongBengkel(bkl.b),{awal:true})
    rodaHulu.atur(0,0);tuasHulu.atur(0,0);tuasBengkel.atur(0,0)
    hijaukan('hulu',n);hijaukan('bengkel',n);gerak.hentikan(hujanJauh);hujanJauh.atur(n)
    lampu.forEach((l,i)=>l.pasang(n||i<2?1:0))
  }
  mula(0,sudah?1:0)

  const pinjam=(...a)=>{for(const o of a)o.g.visible=false;return ()=>{for(const o of a)o.g.visible=true}}
  const D={
    rona:RONA,pasca:{pajanan:1.04},suasana:'awan',lantai:'batu',tanah,
    teduh:{pusat:new Vector3(-3,3,-6),jari:19},
    titik:{
      dermaga:{di:[-11.6,4.22,-4.7],hadap:34,nama:'dermaga awan',tera:[-12.75,4.22,-5.2,48],lipat:[-14.6,3.95,-8.6,38],lipatJauh:true,kamera:{putar:36,angkat:9,dekat:5.6,titik:[mulutPipa]}},
      hulu:{di:h(-1.95,.02,2.6),hadap:20,nama:'tangki hujan',tera:h(2.35,.02,3.0).concat(-22),lipat:h(-6.4,-1.2,4.6).concat(-30),lipatJauh:true,kamera:{putar:18,angkat:15,titik:[h(-1.2,3.6,-.5)],jelajah:{tegak:{putar:-42,angkat:20}},ikut:{putar:-50,angkat:20}}},
      bengkel:{di:[-2.1,.5,4.6],hadap:12,nama:'bengkel pipa',lantai:'kayu',tera:[-1.15,.5,5.6,24],lipat:[-6.6,2.2,2.2,-24],lipatJauh:true,kamera:{putar:10,angkat:13,titik:[[.6,3.1,-.2]],tegak:{putar:6,angkat:13}},
        tanda:{titik:[[-3.4,.4,4],[3.6,.2,1],[-3,6,-8],[10,15,-32]],putar:-4,angkat:7,longgar:1.06}}
    },
    jalan:[
      ['dermaga','hulu',[[-9.6,4.24,-6.0],[-8.3,4.3,-7.5],[-5.6,7.42,-12.3],[-4.3,7.4,-12.4]]],
      {dari:'hulu',ke:'bengkel',lewat:JALAN_TURUN,pintu:'E31/hulu'}
    ],
    peran:{'E31/buka':{lipat:[...SANDAR,46]}},
    tata({varian}){mula(varian,sudah?1:0)},
    babak:{
      'E31/hulu':{
        kamera:{angkat:34,wadah:['rak','tangki','penampung'],titik:[h(-2.75,0,2.7),h(-2.75,4.5,-6),h(2.75,4.5,-6),h(2.95,1,-.2)],tegak:{putar:5,angkat:35,longgar:1.03},rebah:{putar:9,angkat:27,longgar:1.03}},
        tinggal:true,
        wadah:{hulu:{slot:[h(0,3.03,-3.58)]},hilir:{slot:[h(0,1.88,.04)]},rak:{di:h(.2,.12,2.95),kolom:2,jarak:[1.16,.56],warna:'#8a6a4a'}},
        alat:{tangki:rodaHulu.konfig,penampung:tuasHulu.konfig},
        pasang(){
          let naik
          return {lepas:pinjam(rodaHulu,tuasHulu),beres:()=>naik,
            tampil(r,{awal,baca,s}){const x=alirHulu(baca,{awal,warna:warnaDi(r,'hulu','hilir')});naik=x.naik;rodaHulu.atur(s.a.tangki/hulu.n,s.a.tangki);tuasHulu.atur(s.a.penampung,s.a.penampung);return x.detik}}
        }
      },
      'E31/bengkel':{
        kamera:{putar:0,angkat:20,wadah:['rak','keran'],titik:[[-3.05,.4,1],[-2.9,5.9,-.3],[.6,6.75,.1],[3.4,4.9,.1],[3.3,0,.6],[-2.6,.5,5.2],[-1.1,.5,6]],tegak:{putar:0,angkat:20,longgar:1.03},rebah:{putar:-13,angkat:13,longgar:1.03}},
        tinggal:true,
        wadah:{induk:{slot:[[0,5.86,.12]]},cabang:{slot:[[0,3.76,.28]]},ujung:{slot:[[0,2.86,.32]]},rak:{di:[.5,.62,4.1],kolom:2,jarak:[1.16,.56],warna:'#8a6a4a'}},
        alat:{keran:tuasBengkel.konfig},
        pasang(){
          let naik
          return {lepas:pinjam(tuasBengkel),beres:()=>naik,
            tampil(r,{awal,baca,s}){const x=alirBengkel(baca,{awal,warna:warnaDi(r,'induk','cabang','ujung')});naik=x.naik;tuasBengkel.atur(s.a.keran,s.a.keran);return x.detik}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const w=k.split('/')[1],soal=naskah.alur.find(l=>l.id===w)?.soal
      if(!soal)return
      if(!langsung){
        hijaukan(w,1,3.4)
        if(w==='bengkel')for(const [i,l] of lampu.entries())l.atur(1,{tunda:.3+.3*i})
        return
      }
      const r=soal.pembaca(keadaan),b=soal.baca(keadaan)
      hijaukan(w,1)
      if(w==='hulu'){alirHulu(b,{awal:true,warna:warnaDi(r,'hulu','hilir')});rodaHulu.atur(1,hulu.n);tuasHulu.atur(1,1);isiTalang(1);alirBengkel(kosongBengkel(bkl.b),{awal:true})}
      else{alirBengkel(b,{awal:true,warna:warnaDi(r,'induk','cabang','ujung')});tuasBengkel.atur(1,1);hujanJauh.atur(1);for(const l of lampu)l.pasang(1)}
    },
    perjalanan:{
      // Air baru menyembur dari tebing dan berlari menuruni talang. Kila dan Tera mengejarnya lewat tangga.
      async 'E31>bengkel'({tokoh:{kila,tera}}){
        const mata={akar:new Group()},q=mata.akar.position,B=D.titik.bengkel,alur=rangka([[-2.6,6.6,-8.6],...UNDAK.flatMap(([x,y,z])=>RUAS.map(([a,b,c])=>[x+a,y+b,z+c])),[-3.0,5.5,-1.35]]).kurva
        isiTalang(0);alirBengkel(kosongBengkel(bkl.b),{awal:true})
        alur.getPointAt(0,q);M.kam.ikuti(mata,{putar:-62,angkat:14,jarak:8.4,naik:.1})
        const lari=[kila.jalan([...JALAN_TURUN,B.di],{cepat:3.7}),gerak.jeda(.35).then(()=>tera.jalan([...JALAN_TURUN.slice(0,-1),[-3.6,.52,5.2],B.tera.slice(0,3)],{cepat:3.7}))]
        await gerak.jeda(.7)
        M.kam.hentak(.05);M.bunyi?.('cipratan',{kuat:.9});M.percik(new Vector3(-2.6,6.6,-7.9),{jumlah:22,jenis:'debu',warna:['#dffcf4','#ffffff'],sebar:1.6,naik:1.6,umur:.8})
        let t=lompatan.atur(0,1)
        for(const i of [0,1]){t=airTalang.atur(i,.62,{tunda:t});t=lompatan.atur(i+1,1,{tunda:t})}
        await gerak.dari(t+.1,k=>alur.getPointAt(k,q),{ease:'rata'})
        adaAir=1;alirBengkel(kosongBengkel(bkl.b))
        const a=q.clone();gerak.dari(1,k=>q.copy(a).lerp(kila.akar.position,k))
        await gerak.jeda(1);M.kam.ikuti(kila,{putar:-24,angkat:17,jarak:9})
        await Promise.all(lari);kila.aturHadap(B.hadap*rad);tera.aturHadap(B.tera[3]*rad)
      }
    },
    adegan:{
      // Lipat datang sesudah pemandangannya terlihat, lalu merapat di dermaga.
      async 'E31/buka'({tokoh:{lipat}}){lipat.akar.position.set(-34,10,4);M.kam.bingkai([[-12.6,4.2,-4.2],[-11.2,6.0,-4.4],[-9.2,5,-5.2],suar[0],suar[4]],{putar:36,angkat:6,longgar:1.05,tegak:{putar:34,angkat:7}});await gerak.jeda(.5)},
      async 'E31/buka:1'({tokoh:{lipat,kila,tera}}){
        const a=new Vector3(-25,8.4,.5),b=new Vector3(...SANDAR)
        M.kam.bingkai([[-17.6,4.2,-3.6],[-15.2,7.4,-6],[-10.8,4.2,-4.4],[-10.8,6.1,-4.4]],{putar:42,angkat:9,longgar:1.06})
        kila.lihat(b);tera.lihat(b);M.bunyi?.('layar')
        await gerak.dari(1.9,k=>{lipat.akar.position.lerpVectors(a,b,k);lipat.akar.position.y+=.5*sin(k*PI)},{ease:'keluar',atas:lipat.akar})
        lipat.akar.position.copy(b);M.bunyi?.('ketuk',{bahan:'kayu',kuat:.6})
        for(const [o,h] of [[kila,D.titik.dermaga.hadap],[tera,D.titik.dermaga.tera[3]]])o.aturHadap(h*rad)
      },
      async 'E31/buka:2'(){M.kam.bingkai([[-13.2,4.2,-5],[-12.2,5.6,-5],[-9.4,4.2,-6.4],[-9.4,5.5,-6.4]],{putar:16,angkat:14,longgar:1.15});await gerak.jeda(.6)},
      async 'E31/buka:3'(){detakTetes=.4;M.kam.bingkai([[-12.0,4.2,-4.9],[-11.2,5.9,-4.9],mulutPipa,[mulutPipa[0]+.5,4.2,mulutPipa[2]]],{putar:22,angkat:12,longgar:1.2,dekat:3.4});await gerak.jeda(1.8);M.bunyi?.('ketuk',{bahan:'air',kuat:.8,nada:5})},
      async 'E31/bengkel:tutup:1'(){gerak.dari(2.4,k=>hujanJauh.atur(k),{atas:hujanJauh})},
      async 'E31/tutup:2'(){M.kam.bingkai(D.titik.bengkel.tanda.titik,{putar:8,angkat:10,longgar:1.05});await gerak.jeda(.8)},
      async 'E31/tutup:3'(){M.kam.bingkai([[5.6,.4,-.4],[6.2,3.6,-1.2],[7.4,.4,-4.2],[9.9,3.0,-2.1]],{putar:-6,angkat:9,longgar:1.05,rebah:{putar:8}});await gerak.jeda(1)}
    },
    sentuhan:[
      ...lampu.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:mulutPipa,jari:.6,bunyi:['ketuk',{bahan:'logam',nada:4}],saat(){detakTetes=2.1}}
    ],
    uji:{alirHulu,alirBengkel,hijaukan,hidup,tumbuh}
  }
  return D
}
