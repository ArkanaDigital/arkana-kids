// E33 · Hujan deras. Kincir raksasa di atas kolam, satu cakram tembaga, dan meja potong. Semua sudutnya berasal dari
// bilangan bulat naskah: sekian dari `utuh` bagian satu lingkaran, searah jarum jam dari garis nol di atas.
import {Color,Euler,Group,Mesh,Quaternion,Vector3} from '../../mesin/tiga.mjs'
import {TAU,jepit,kotak,lembut,lengkungan,perakit,pulau,tabung} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatHujan} from '../../mesin/cuaca.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import naskah from '../e33.mjs'
import {BESI,PATINA,RJ,RONA,akhirBabak,alatTetap,aliran,daratan,deret,juring,kejauhan,kincir,kudaKuda,langitHujan,papanAngka,percikan,rad,sela,talang,taman,tanahHidup,tanpaCermin,titikJuring} from '../dunia.mjs'

const {PI,sin,cos,min,max,abs,floor,hypot}=Math
const C=[0,2.05,-2.2],P=[-12.4,2.15,-.3],MIRING=-.46,WARNA=['#f3a24a','#58b9cb','#b5663f'],ALIR=[[-15,6.5,-4.6],[-8,6.2,-3.8],[-3,5.85,-2.6],[.5,5.62,-2.2]],GARIS=[2.6,0,2.2],SKALA=.62
const PISAU=[[P[0]+1.32,.42,2.2],[P[0]-1.32,.42,2.2]],GARIS_POTONG=[P[0],0,4.35]

export default function bangun(M,{selesai}){
  const sudah=selesai('E33'),{gerak}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.2
  langitHujan(M,{zenit:'#1d3652',tengah:'#567893',ufuk:'#cfd4c6',bawah:'#43586a',mega:1,matahari:{putar:112,angkat:46,warna:'#edf0ee',kuat:3.2},cahayaLangit:1.55,awan:{y:-8.5,tinggi:6.5,terang:'#b4c2d0',teduh:'#2f4766'},kabut:{jauh:.0105,warna:'#8aa3b7',cahaya:'#dde6e4'}})
  M.aturAir({jenis:'air',y:-.55,pusat:[0,-1.4],bundar:8.4,petak:20,dangkal:'#46a6e2',dalam:'#0a3a82',buih:'#eef9ff',ombak:.75,arus:[.25,.2]})
  M.basah(1)
  const kolam=(x,z)=>hypot(x/6.3,(z+1.7)/3.5),T=tanahHidup(M),dermaga=(x,z)=>abs(x)<5.6&&z>1.7&&z<7.7
  const {tanah:karang}=daratan(M,T,[[pulau(10.8,{biji:14,tepi:.1,dalam:12,gelombang:.12,tinggi:(x,z)=>-1.7*lembut(1.08,.86,kolam(x,z+.6))}),0,-.06,.6],[pulau(7.4,{biji:21,tepi:.1,dalam:11,gelombang:.1}),P[0],-.06,1]],{tebing:'#5d6675',
    isi(b){for(const [x,z,s,n] of [[-6.6,-2.6,.8,3],[6.7,-2.2,.9,5],[5.9,1.4,.5,8],[-6.0,1.2,.45,9],[-4.4,-5.2,.7,11],[4.6,-5.3,.8,13],[P[0]-4.2,-2.4,.9,15],[P[0]+4.4,-3,.7,17]])p.batuan(b,{x,y:-.2,z,jumlah:5,sebar:.9,besar:s,biji:n,warna:'#69737f'})}})
  const tanah=(x,z)=>dermaga(x,z)?0:karang(x,z)

  // Menara penyangga, talang, dermaga, dan meja potong ------------------------------------------------------------
  const W=perakit(M),A=perakit(M)
  W.pasang('bata',kotak(4.6,6.6,1.8,{r:.06}),{y:-1.4,z:-5.2,warna:'#6d8288',bahan:{lapuk:[.85,.05,1,.5]}});W.pasang('marmer',kotak(4.9,.18,2.1,{r:.05}),{y:5.15,z:-5.2,warna:'#a9b5b3'})
  p.bukaan(W,{jenis:'jendela',l:.8,t:1.3,x:-1.3,y:3.1,z:-4.28});W.pasang('batu',kotak(1.5,2.6,1.3,{r:.05}),{y:-1.4,z:-3.9,warna:'#6d7a84'})
  W.pasang('besi',tabung(.17,.17,2.5,{sisi:16}).rotateX(PI/2),{y:C[1],z:-4.3,bahan:BESI})
  p.dermaga(W,{dari:[-5.5,4.7],ke:[5.5,4.7],y:0,lebar:5.9,dasar:-1.6,biji:4,tiang:3.4})
  talang(A,ALIR,{r:.36,sambung:2.4});for(const [x,z,y] of [[-13,-4.35,6],[-8,-3.8,5.75],[-3.9,-2.85,5.5]])kudaKuda(A,{x,z,ry:PI/2,atas:y,bawah:-1.2,lebar:.4})
  W.di({x:P[0]},r=>{
    r.pasang('kayuTua',kotak(5.4,.34,1.0,{r:.04}),{y:.06,z:2.2,warna:'#6b533f'});r.pasang('batu',tabung(1.5,1.2,.5,{sisi:14}),{y:-.1,z:-.6,warna:'#6d7a84'})
    for(const s of [-1,1])r.pasang('besi',kotak(.2,2.4,.2,{r:.03}),{x:s*.9,y:.1,z:-.75,rx:MIRING*.7,bahan:BESI})
  })
  // Undakan rak bilah: rendah di depan untuk layar tegak, rak besi di sisi kanan untuk layar rebah.
  W.pasang('batu',kotak(4.5,.42,.8,{r:.03}),{y:0,z:3.1,warna:'#6d7a84'});W.pasang('batu',kotak(4.2,.14,.8,{r:.03}),{y:0,z:5.25,warna:'#6d7a84'})
  for(const x of [3.35,6.3])A.pasang('besi',kotak(.12,5.2,.12,{r:.02}),{x,y:-.3,z:1.6,bahan:BESI});for(const y of [-.1,1.45,3.0])A.pasang('besi',kotak(3.1,.07,.3,{r:.015}),{x:4.82,y,z:1.66,bahan:BESI})
  p.tong(W,{x:P[0]+3.1,z:-1.6,s:1.1});p.krat(W,{x:P[0]-3.2,z:-1.5,ry:.4});p.krat(W,{x:-4.7,z:6.6,ry:.3,s:.9})
  for(const x of [-2.35,-1.15])A.pasang('besi',kotak(.045,.95,.045,{r:0}),{x,y:5.0,z:-1.95,bahan:BESI})
  W.jadi(M.adegan,{nama:'dermaga'});tanpaCermin(A.jadi(M.adegan,{nama:'talang'}))

  // Kincir. Sisi dekatnya bercelah, dan bilah-bilah di sisi jauh datang dari meja potong -------------------------------
  const roda=new Group(),RK=perakit(M,{ao:false}),TB=M.bahan('tembaga',{warna:'#b5663f',...PATINA,lapuk:[.4,.05,.4,.8]})
  kincir(RK,{r:2.35,dayung:12,tebal:.9,pelat:[]});RK.jadi(roda,{nama:'kincir',diam:false});roda.position.set(...C);M.adegan.add(roda)
  const dekat=new Mesh(juring(RJ,.3,.5,1,.08),TB);dekat.position.z=.53;dekat.castShadow=dekat.receiveShadow=true;roda.add(dekat)
  const kecil=Array.from({length:6},()=>{const m=new Mesh(dekat.geometry,TB);m.position.z=.55;m.castShadow=true;m.visible=false;roda.add(m);return m})
  const kisiG=new Group();kisiG.position.set(C[0],C[1],C[2]+.73);M.adegan.add(kisiG)
  const kisi=deret(M,R=>R.pasang('polos',kotak(.026,RJ-.28,.014,{r:0}).translate(0,.28,0),{warna:'#fff3cf'}),48,{induk:kisiG,nama:'garis bagi',bayang:false})
  const papanGaris=papanAngka(M,{banyak:1,l:.84,t:.44,tinggi:.36}),papanBagian=papanAngka(M,{banyak:1,l:1.62,t:.46,tinggi:.33});papanGaris.tata([{x:GARIS_POTONG[0],y:1.24,z:GARIS_POTONG[2]-.1}]);papanBagian.tata([{x:-1.75,y:4.66,z:-1.85}])
  const datang=aliran(M,{jalur:ALIR,r:.36,cepat:9}),lolos=aliran(M,{jenis:'jatuh',jalur:[[.5,5.58,-2.2],[.92,5.4,-2.2],[1.14,4.4,-2.2],[1.2,-.5,-2.2]],r:.3,cepat:7}),dorong=aliran(M,{jenis:'jatuh',jalur:[[.5,5.58,-2.2],[1.0,5.35,-2.2],[1.32,4.35,-2.2]],r:.32,cepat:6}),tumpah=aliran(M,{jenis:'jatuh',jalur:[[2.5,1.6,-2.2],[2.62,.8,-2.2],[2.6,-.5,-2.2]],r:.34,cepat:5})
  const ciprat=percikan(M,{banyak:2,jari:.7});ciprat.tata([[1.2,-.52,-2.2],[2.6,-.52,-2.2]])
  let laju=0,jedaRiak=0
  M.ambien((t,dt)=>{roda.rotation.z-=dt*.62*laju;if((jedaRiak-=dt)<0){jedaRiak=.5;M.air.riak(laju>.5?2.6:1.2,-2.2,.9)}})

  // Meja potong: cakram dari satuan terkecilnya, jadi setiap potongan tepat --------------------------------------------
  const meja=new Group(),cat=new Color();meja.position.set(...P);meja.rotation.x=MIRING;M.adegan.add(meja)
  const RM=perakit(M,{ao:false});RM.pasang('kayuTua',tabung(2.5,2.5,.16,{sisi:48}).rotateX(PI/2),{z:-.24,warna:'#5a4a3c'});RM.pasang('kuningan',kotak(.05,.42,.06,{r:.01}),{y:RJ+.02,z:.06,bahan:{pancar:'#ffb63a',terang:.6}})
  RM.jadi(meja,{nama:'meja potong',diam:false})
  const soalP=naskah.alur.find(l=>l.id==='potong').soal,satuan={}
  for(const v of [0,1,2]){const {utuh:u}=soalP.baca(soalP.awal(v));satuan[u]??=deret(M,R=>R.pasang('tembaga',juring(RJ,.16,0,1/u,.1,{r:0}),{warna:'#ffffff',bahan:{lapuk:[.06,.04,.1,.3]}}),u,{induk:meja,nama:'cakram'})}
  const alur=deret(M,R=>R.pasang('kayuGelap',kotak(.024,RJ-.2,.016,{r:0}).translate(0,.2,0),{warna:'#3a2a20'}),48,{induk:meja,nama:'alur',bayang:false})
  const pisau=[0,1].map(i=>{
    const g=new Group(),R=perakit(M,{ao:false})
    R.pasang('perak',kotak(.05,RJ+.02,.12,{r:.012}),{x:i?-.03:.03,y:.1});R.pasang('mainan',tabung(.1,.1,.34,{sisi:12}).rotateX(PI/2),{y:RJ+.28,z:-.1,warna:WARNA[i]});R.pasang('besi',kotak(.09,.3,.1,{r:.02}),{y:RJ+.05,bahan:BESI})
    R.jadi(g,{nama:'pisau',diam:false});g.position.z=.13;meja.add(g);return g
  })
  const cetakG=new Group(),besarG=[0,1,2].map(()=>{const g=new Group();g.visible=false;M.adegan.add(g);return g}),cakram=new Group();meja.add(cetakG)
  {const m=new Mesh(juring(RJ,.16,0,1,.1),TB);m.castShadow=m.receiveShadow=true;cakram.add(m);const R=perakit(M,{ao:false});R.pasang('kuningan',kotak(.08,1.4,.03,{r:.01}),{y:.25,z:.06});R.jadi(cakram,{nama:'tanda cakram',diam:false});M.adegan.add(cakram)}
  let utuh=24,nKini=[0,0],akhir
  function sayat([a,b],lepas=.05){
    const S=satuan[utuh],m=S.daftar[0]
    for(let i=0;i<utuh;i++){
      const k=i+.5<a?0:i+.5>utuh-b?1:2,t=TAU*(k===0?a/2:k===1?utuh-b/2:(a+utuh-b)/2)/utuh,d=a||b?lepas:0
      S.satu(i,{x:d*sin(t),y:d*cos(t),z:k<2?d*.7:0,rz:-TAU*i/utuh});m.setColorAt(i,cat.set(WARNA[k]))
    }
    m.instanceColor.needsUpdate=true;pisau[0].rotation.z=-TAU*a/utuh;pisau[1].rotation.z=TAU*b/utuh
  }
  const garisi=(D,n,z=0,saring=()=>true)=>D.tata(Array.from({length:n},(_,i)=>i).filter(saring).map(i=>({rz:-TAU*i/n,z})))
  const DI_MEJA=[new Vector3(...P),new Quaternion().setFromEuler(new Euler(MIRING,0,0))],DI_RODA=[new Vector3(C[0],C[1],C[2]-.53),new Quaternion()],TEPI=[new Vector3(-3.5,RJ+.02,2.6),new Quaternion()]
  const letakkan=(g,[a,b])=>{g.position.copy(a);g.quaternion.copy(b)}
  /** Cakramnya ada di satu tempat saja: utuh di dermaga, di meja potong, atau sudah menjadi tiga bilah di kincir. */
  function keadaanCakram(n){
    cakram.visible=n==='tepi';for(const u in satuan)satuan[u].tampak(n==='meja'&&+u===utuh);alur.tampak(n==='meja');for(const g of pisau)g.visible=n==='meja'
    for(const g of besarG){g.visible=n==='roda';if(n==='roda'){roda.attach(g);g.position.set(0,0,-.53);g.quaternion.identity()}}
    if(n==='tepi')letakkan(cakram,TEPI)
  }
  const pecah=q=>q[0]+'/'+q[1]
  function mula(varian){
    akhir={potong:akhirBabak(naskah,'potong',varian),celah:akhirBabak(naskah,'celah',varian)}
    const a=akhir.potong,c=akhir.celah,n=[a.s.a.pisau1,a.s.a.pisau2]
    utuh=a.utuh;laju=0;roda.rotation.z=0
    satuan[utuh].tata(Array.from({length:utuh},()=>({})));nKini=[0,0];sayat(nKini);garisi(alur,a.pilihan[0],.065)
    cetakG.clear()
    const R=perakit(M,{ao:false})
    for(const [i,q] of a.cetak.entries()){
      const w=q[0]/q[1],s=i?-1:1
      R.pasang('mainan',juring(2.14,1.88,i?1-w:0,i?1:w,.12),{warna:WARNA[i]});R.di({rz:-s*TAU*w},r=>r.pasang('mainan',kotak(.05,.62,.16,{r:.01}),{x:s*.025,y:1.6,z:.04,warna:WARNA[i]}))
      const t=M.angka.tulisan(pecah(q),{tinggi:.42,warna:'#22384a'}),x=s*2.4*sin(PI*w),y=2.4*cos(PI*w);t.position.set(x,y,.165);cetakG.add(t);R.pasang('marmer',kotak(.86,.58,.06,{r:.04}),{x,y:y-.29,z:.12,warna:'#fff6e0'})
    }
    R.jadi(cetakG,{nama:'cetakan',diam:false})
    for(const [i,[x,y]] of [[0,n[0]],[n[0],utuh-n[1]],[utuh-n[1],utuh]].entries()){besarG[i].clear();const m=new Mesh(juring(RJ,.16,x/utuh,y/utuh,.1),TB);m.castShadow=true;besarG[i].add(m)}
    dekat.geometry=juring(RJ,.3,c.buka.p/c.utuh,1,.08);c.bilah.forEach(([x,y],i)=>{kecil[i].geometry=juring(RJ,.3,0,x/y,.08);kecil[i].visible=false})
    kisi.tampak(false);papanBagian.ganti(0,c.pilihan[0]+' bagian');papanGaris.ganti(0,a.pilihan[0])
    datang.pasang(0,.9);lolos.pasang(0,1);dorong.pasang(0,0);tumpah.pasang(0,0);ciprat.atur(0,1,{detik:0});ciprat.atur(1,0,{detik:0})
    keadaanCakram('tepi');hijau.atur(sudah?1:0)
  }
  /** Bilah kecil berpindah dari babaknya ke kincir, supaya ikut berputar. */
  const rapatkan=b=>{for(const m of kecil)m.visible=false;for(const {id,mulai} of b.susun){const m=kecil[+id.slice(5)-1];m.visible=true;m.rotation.z=-TAU*mulai.p/mulai.q}kisi.tampak(false)}
  function berputar(detik){
    lolos.atur(0,0);dorong.atur(0,1);tumpah.atur(0,1,{tunda:.7});ciprat.atur(0,0);ciprat.atur(1,1,{tunda:1})
    if(detik)return gerak.dari(detik,k=>{laju=k},{atas:roda})
    laju=1;lolos.pasang(0,0);dorong.pasang(0,1);tumpah.pasang(0,1)
  }

  const hijau=taman(M,{T,luas:[-9.5,-9,9.5,11],tanah:karang,boleh:(x,z)=>!dermaga(x,z)&&kolam(x,z)>1.03&&!(abs(x)<2.6&&z<-3.4),urut:(x,z)=>min(1,abs(kolam(x,z)-1)*.9),jumlah:0,rumput:620,lumut:170,paku:60,biji:6})
  const Lk=perakit(M),lampu=[p.tiangLentera(Lk,{x:P[0]-3.3,z:.8,ry:.2,nyala:null}),p.tiangLentera(Lk,{x:-5.0,z:2.3,ry:0,nyala:null})].map(di=>buatLampu(M,{di,s:.78,pendar:1,nyala:1}));Lk.jadi(M.adegan,{nama:'lentera'})
  kejauhan(M,{selesai,tanpa:['kincir'],geser:[0,-1,-4]})
  tanpaCermin(sela(M,{letak:[[-9,-4,-12,4.4],[9,-3.6,-11,4.6],[-6,8.2,-24,6],[8,9.4,-26,6.6],[16,-3,-3,4],[-22,-3,-6,4.4]],warna:'#c3cfd9',teduh:'#51667f'}))
  buatHujan(M,{jumlah:2000,luas:[16,12,16],laju:12,miring:.13,titik:r=>r()<.55?[r.antara(-5.2,5.2),-.5,r.antara(-4.4,1.2)]:[r.antara(-5.4,5.4),.03,r.antara(1.9,7.4)],percikan:170}).atur(.95)
  const alatG=alatTetap(M,'roda',{di:GARIS}),alatP=alatTetap(M,'roda',{di:GARIS_POTONG}),alatS=PISAU.map((di,i)=>alatTetap(M,'geser',{di,nilai:0}))
  const pinjam=(...a)=>{for(const o of a)o.g.visible=false;return ()=>{for(const o of a)o.g.visible=true}}
  mula(0)
  let langkahKini=0

  // Rak bilah: tempat tetap untuk tiap bilah, dirapatkan menurut lebarnya.
  function rumah(r,id){
    const n=+id.slice(5)-1,lebar=i=>{const b=r.benda('bilah'+(i+1));return max(.95,2*RJ*sin(min(PI/2,PI*b.panjang/b.besar)))*SKALA+.16},R=rebah(),per=R?2:3,mulai=floor(n/per)*per,baris=n/per|0
    let x=0,total=0
    for(let i=mulai;i<mulai+per;i++){if(i<n)x+=lebar(i);total+=lebar(i)}
    x+=lebar(n)/2-total/2
    return R?[4.82+x,3.72-1.55*baris,1.9,0,74]:baris?[x,.74,5.3,0,62]:[x,1.02,3.15,0,62]
  }
  /** Tempat bilah di celah. Ditulis mendatar, lalu seluruh rodanya ditegakkan bersama lewat P.ikut. */
  function diCelah(i,r,id){
    const isi=r.isi('celah'),k=isi.indexOf(id);let a=0
    for(const x of k<0?isi:isi.slice(0,k))a+=r.benda(x).panjang
    const b=id&&r.benda(id),u=akhir.celah.utuh,w=b?b.panjang/u:max(1,akhir.celah.buka.p-a)/u,f=TAU*(a/u+w/2),c=titikJuring(w),keluar=b&&a+b.panjang>akhir.celah.buka.p
    return [C[0]+c*sin(f),C[1]+(keluar?.13:0),C[2]+.59-c*cos(f),-f/rad,0]
  }

  const D={
    rona:RONA,pasca:{pajanan:1.08},suasana:'hujan',lantai:'kayu',tanah,teduh:{pusat:new Vector3(-5,1,0),jari:15},
    titik:{
      kincir:{di:[-2.5,0,2.35],hadap:26,nama:'kincir hujan',tera:[3.85,0,2.8,-32],lipat:[5.9,.75,-.2,196],lipatJauh:true,kamera:{putar:10,angkat:9,titik:[[0,4.9,-2.2],[2.4,.2,-2]],rebah:{putar:20},jelajah:{tegak:{putar:46,angkat:16},rebah:{putar:30,angkat:16}}},
        tanda:{titik:[[-7.4,-.3,-1],[-2.8,-.5,1.5],[.8,3.4,-2.2]],putar:24,angkat:12,longgar:1.02}},
      pemotong:{di:[P[0]-2.35,0,1.35],hadap:22,nama:'meja potong',lantai:'batu',tera:[P[0]+2.35,0,1.35,-22],lipat:[P[0]+5.6,1.0,-1.2,190],lipatJauh:true,kamera:{putar:0,angkat:14,titik:[[P[0],4.4,-1]],rebah:{putar:10},jelajah:{tegak:{putar:-44,angkat:18},rebah:{putar:-26,angkat:18}}}}
    },
    jalan:[['kincir','pemotong',[[-5.9,0,3.4],[P[0]+3.4,0,2.8]]]],
    tata({varian,langkah}){langkahKini=langkah;mula(varian);if(langkah>1)keadaanCakram(langkah>3?'roda':'meja')},
    babak:{
      'E33/potong':{
        kamera:{putar:0,angkat:27,wadah:['pisau1','pisau2','garis'],titik:[[P[0]-2.5,2.1,-.3],[P[0]+2.5,2.1,-.3],[P[0],4.35,-1.4]],tegak:{longgar:1.03},rebah:{putar:7,longgar:1.02}},
        alat:{garis:{di:GARIS_POTONG},pisau1:{di:PISAU[0],panjang:2,warna:WARNA[0]},pisau2:{di:PISAU[1],panjang:2,warna:WARNA[1]}},
        pasang(){
          keadaanCakram('meja')
          const kembali=pinjam(alatP,...alatS)
          return {lepas:kembali,
            tampil(r,{awal,baca:b,s}){
              const n=[s.a.pisau1,s.a.pisau2],a=nKini
              garisi(alur,b.garis,.065);papanGaris.ganti(0,b.garis);nKini=n
              if(awal){gerak.hentikan(meja);sayat(n);return 0}
              if(n[0]===a[0]&&n[1]===a[1]){alur.daftar.forEach(m=>gerak.goyang?.(m,{kuat:.01,detik:.3}));return .35}
              M.bunyi?.('seret',{bahan:'logam',kuat:.5});gerak.dari(.5,k=>sayat([a[0]+(n[0]-a[0])*k,a[1]+(n[1]-a[1])*k]),{atas:meja});return .55
            },
            async beres(){M.bunyi?.('ketuk',{bahan:'logam',kuat:.7});await gerak.dari(.8,k=>sayat(nKini,.05+.3*k),{ease:'keluar',atas:meja})}}
        }
      },
      'E33/celah':{
        tegak:true,
        kamera:{putar:0,angkat:18,wadah:['rak','garis'],titik:[[-2.6,2,-2.2],[2.6,2,-2.2],[0,4.85,-2.2]],tegak:{longgar:1.02},rebah:{putar:8,angkat:13,longgar:1.02,wadah:['rak'],titik:[[-2.7,2,-2.2],[0,4.85,-2.2],[0,-.5,-2.2],[2.9,.1,2.8],[6.7,2.2,1.9]]}},
        wadah:{rak:{slot:(i,r,id)=>rumah(r,id||'bilah'+(i+1)),soket:false,skala:SKALA},celah:{slot:diCelah,skala:1}},
        alat:{garis:{di:GARIS}},
        pasang(P){
          const poros=new Group(),kembali=pinjam(alatG);poros.position.set(C[0],C[1],C[2]+.59);M.adegan.add(poros);poros.updateMatrixWorld()
          const tegakkan=P.ikut('celah',poros);poros.rotation.x=PI/2;poros.updateMatrixWorld();tegakkan()
          let b
          return {lepas(){kembali();poros.removeFromParent()},
            tampil(r,{awal,baca}){
              const lebih=baca.lebih.p,bocor=baca.kurang.p/baca.buka.p;b=baca
              kisi.tampak(true);garisi(kisi,b.garis);papanBagian.ganti(0,b.garis+' bagian')
              const k=bocor?.3+.7*bocor:lebih?.25:0;awal?lolos.pasang(0,k):lolos.atur(0,k);ciprat.atur(0,k,{detik:awal?0:.4})
              if(!awal&&lebih){M.bunyi?.('ketuk',{bahan:'logam',kuat:.8,nada:-4});gerak.dari(.6,(_,t)=>{roda.rotation.z=-.05*sin(t*PI*3)*(1-t)},{ease:'rata',atas:roda,tunda:.3})}
              return awal?0:.6
            },
            async beres(){rapatkan(b);for(const {id} of b.susun)P.benda(id).visible=false;M.bunyi?.('mesin',{lama:2,kuat:.6});berputar(2);await gerak.jeda(1.5)}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const w=k.split('/')[1],soal=naskah.alur.find(l=>l.id===w)?.soal
      if(!soal)return
      if(w==='potong'){nKini=[keadaan.a.pisau1,keadaan.a.pisau2];sayat(nKini,.35);keadaanCakram(langsung&&langkahKini>3?'roda':'meja')}
      else if(langsung){keadaanCakram('roda');rapatkan(soal.baca(keadaan));berputar();hijau.atur(1)}
      else hijau.ke(1,3.6)
    },
    perjalanan:{
      // Cakramnya menggelinding di samping Kila, lalu naik ke meja.
      async 'E33>pemotong'({tokoh:{kila,tera}}){
        keadaanCakram('tepi');const B=D.titik.pemotong,a=TEPI[0].x,x=P[0]+3.1
        M.kam.ikuti(kila,{putar:-22,angkat:15,jarak:9.5})
        const lari=[kila.jalan([[-4.4,0,3.9],[-6.4,0,3.8],[P[0]+1,0,3.6],[P[0]-2.35,0,3],B.di],{cepat:3.3}),gerak.jeda(.35).then(()=>tera.jalan([[-1,0,4.2],[-6.4,0,4.4],[P[0]+2.4,0,3.2],B.tera.slice(0,3)],{cepat:3.6}))]
        M.bunyi?.('mesin',{lama:2.4,kuat:.35})
        await gerak.dari(2.7,k=>{cakram.position.x=a+(x-a)*k;cakram.position.z=2.6-.3*k;cakram.rotation.z=(a-cakram.position.x)/RJ},{ease:'halus',tunda:.3})
        const q=cakram.position.clone(),r=cakram.quaternion.clone()
        await gerak.dari(.7,k=>{cakram.position.lerpVectors(q,DI_MEJA[0],k);cakram.position.y+=1.1*sin(k*PI);cakram.quaternion.slerpQuaternions(r,DI_MEJA[1],k)})
        M.bunyi?.('ketuk',{bahan:'logam',kuat:.9});M.kam.hentak(.03);keadaanCakram('meja');nKini=[0,0];sayat(nKini)
        await Promise.all(lari);kila.aturHadap(B.hadap*rad);tera.aturHadap(B.tera[3]*rad)
      },
      // Ketiga bilah terpasang di sisi jauh kincir satu demi satu.
      async 'E33>kincir'({tokoh:{kila,tera}}){
        const B=D.titik.kincir;keadaanCakram('');meja.visible=true
        for(const g of besarG){M.adegan.attach(g);letakkan(g,DI_MEJA);g.visible=true}
        M.kam.ikuti(kila,{putar:24,angkat:15,jarak:9.5})
        const lari=[kila.jalan([[P[0]+3.2,0,3.4],[-6.2,0,3.8],[-4,0,3.4],B.di],{cepat:3.4}),gerak.jeda(.35).then(()=>tera.jalan([[P[0]+3.6,0,4],[-6,0,4.5],[1,0,3.9],B.tera.slice(0,3)],{cepat:3.7}))]
        const jalur=k=>{const q=new Vector3().lerpVectors(DI_MEJA[0],DI_RODA[0],k);q.y+=3.4*sin(k*PI);q.z+=2.4*sin(k*PI)-2.2*lembut(.5,1,k)*(1-k)*2;return q}
        await Promise.all(besarG.map((g,i)=>gerak.dari(2.5,k=>{g.position.copy(jalur(k));g.quaternion.slerpQuaternions(DI_MEJA[1],DI_RODA[1],lembut(.2,.9,k))},{tunda:.35*i}).then(()=>M.bunyi?.('letak',{kuat:.8}))))
        M.kam.hentak(.03);keadaanCakram('roda');await Promise.all(lari);kila.aturHadap(B.hadap*rad);tera.aturHadap(B.tera[3]*rad)
      }
    },
    adegan:{
      async 'E33/buka'(){M.kam.bingkai([[-2.7,-.5,-2.2],[2.9,5.9,-2.2],[-2.6,0,2.4]],{putar:30,angkat:7,longgar:1.05});await gerak.jeda(.6)},
      async 'E33/buka:1'(){M.kam.bingkai([[-5.2,0,2.6],[-1.6,3.5,2.6],[-2.5,0,3]],{putar:16,angkat:10,longgar:1.08});await gerak.jeda(.6)},
      async 'E33/buka:2'({cerita}){cerita.bingkaiCerita()},
      async 'E33/tutup:0'(){M.kam.bingkai([[-3,-.5,-2],[3.2,5.7,-2.2],[-2.5,0,2.6]],{putar:-16,angkat:9,longgar:1.05});await gerak.jeda(.6)}
    },
    sentuhan:lampu.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
    uji:{sayat,berputar}
  }
  return D
}
