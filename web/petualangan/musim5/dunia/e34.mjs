// E34 · Kabut pucat sesudah hujan. Ruang mesin setengah terbuka dengan lampu hangat, lalu rel di belakang kincir yang
// naik setinggi isi tabungnya. Tinggi setiap cairan dihitung dari mililiternya.
import {Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,bola,cincin,gerigi,jepit,kotak,lembut,lengkungan,perakit,pulau,tabung,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatSuluh} from '../../mesin/lampu.mjs'
import naskah from '../e34.mjs'
import {BEJANA,BESI,DASAR_BEJANA,PATINA,RONA,akhirBabak,alatTetap,aliran,daratan,deret,kejauhan,kincir,kolomAir,kudaKuda,langitHujan,papanAngka,percikan,pipa,sela,taman,tanahHidup,tanpaCermin,tinggiCair} from '../dunia.mjs'

const {PI,sin,cos,min,max,abs,hypot}=Math
const X=13.5,SISI=[-1,1],LOGAM={lapuk:[.2,.2,.7,.9]},IDS=['jeriken1','jeriken2','gayung1','gayung2','mesin'],rupaDari=id=>id.replace(/\d/,'')
const DI={jeriken1:[-1.78,.7,.3],jeriken2:[1.78,.7,.3],gayung1:[-.74,.44,1.75],gayung2:[.74,.44,1.75],mesin:[0,.8,-1.5]}
const DUDUK=[0,1,2,3,4].map(i=>X+(i-2)*.95),LANTAI_REL=.95,PER_ML=.0019,PELUMAS={terang:'#ffab2e',dalam:'#b4570a',buih:'#fff0c4'}

export default function bangun(M,{selesai}){
  const sudah=selesai('E34'),{gerak}=M
  langitHujan(M,{zenit:'#8fa3b0',tengah:'#b9c6cb',ufuk:'#f3e6cc',bawah:'#93a3a8',mega:.6,matahari:{putar:-112,angkat:34,warna:'#fff0d2',kuat:3.3},cahayaLangit:1.5,awan:{y:-7,tinggi:6,terang:'#e3e8ea',teduh:'#8b9dab'},
    kabut:{jauh:.02,rendah:.011,surut:.35,mulai:15,warna:'#c3d0d5',cahaya:'#fff1d6'}})
  M.aturAir({jenis:'air',y:-.12,pusat:[X-3,1],petak:26,luas:30,dangkal:'#5fb4e6',dalam:'#1f62a8',buih:'#f2faff',ombak:.12,arus:[.03,.02]})
  M.basah(.8)
  // Cekungan di tepi rel terisi air yang sama tinggi, besar atau kecil.
  const CEKUNG=[[X-3.7,4.6,1.5,1],[X-1.5,6.1,.75,.6],[X+2.9,5.2,1.25,.9],[X+4.6,2.6,.8,.7],[X-5.2,1.6,.9,.8],[6.4,3.9,1.1,.9],[X+1.0,-3.6,1.6,.9]],lekuk=(x,z)=>min(...CEKUNG.map(([a,b,j,k])=>hypot((x-a)/j,(z-b)/(j*k)*1)))
  const T=tanahHidup(M),{tanah:karang}=daratan(M,T,[[pulau(8.8,{biji:33,tepi:.1,dalam:11,gelombang:.1}),0,-.03,.8],[pulau(10.4,{biji:37,tepi:.1,dalam:11,gelombang:.1,tinggi:(x,z)=>-.34*lembut(1.15,.7,lekuk(x+X-.5,z+1))}),X-.5,-.03,1]],{tebing:'#737d88',
    isi(b){for(const [x,z,s,n] of [[X-6.8,-1.6,.6,3],[X+5.6,-1.4,.8,5],[X-2.6,-4.6,.7,7],[X+4.4,-4.4,.8,9],[-6.2,2.6,.6,11],[X+5.4,5.4,.5,13]])p.batuan(b,{x,y:-.1,z,jumlah:5,sebar:.8,besar:s,biji:n,warna:'#7c8791'})}})
  const ruang=(x,z)=>abs(x)<4.8&&z>-3.9&&z<4.5,tanah=(x,z)=>ruang(x,z)?0:karang(x,z)

  // Ruang mesin ------------------------------------------------------------------------------------------------
  const W=perakit(M),A=perakit(M)
  W.pasang('batu',kotak(9.6,.4,8.5,{r:.05}),{y:-.4,z:.3,warna:'#59656e'})
  W.pasang('bata',kotak(9.6,4.6,.5,{r:.05}),{z:-3.75,warna:'#8a9a9c',bahan:{lapuk:[.6,.2,1,.5]}});W.pasang('marmer',kotak(9.9,.18,.8,{r:.05}),{y:4.55,z:-3.75,warna:'#b9c0bd'})
  W.pasang('bata',kotak(.5,3.2,4.4,{r:.05}),{x:-4.6,z:-1.6,warna:'#8a9a9c',bahan:{lapuk:[.6,.2,1,.5]}})
  p.bukaan(W,{jenis:'jendela',l:1.1,t:1.8,x:3.0,y:2.0,z:-3.47,tebal:.14});p.bukaan(W,{jenis:'jendela',l:.7,t:1.2,x:-3.9,y:2.7,z:-3.47,tebal:.14})
  for(const x of [-4.4,4.4])A.pasang('kayuGelap',kotak(.2,.24,3.4,{r:.03}),{x,y:4.7,z:-2.2})
  W.pasang('batu',tabung(.95,.82,.8,{sisi:20}),{y:0,z:-1.5,warna:'#6d7a84'})
  for(const s of SISI){W.pasang('kayuTua',kotak(1.55,.7,1.15,{r:.04}),{x:s*1.78,z:.3,warna:'#7a5f48'});pipa(A,[[s*.6,.95,-1.7],[s*1.2,1.1,-2.3],[s*2.0,1.7,-2.75],[s*2.1,2.25,-2.8]],{r:.09,sambung:1})}
  W.pasang('kayuTua',kotak(2.9,.44,.95,{r:.04}),{z:1.75,warna:'#8a6a4a'})
  A.pasang('besi',tabung(.12,.12,5.4,{sisi:14}).rotateZ(PI/2).translate(2.7,0,0),{y:2.4,z:-3.05,bahan:BESI});W.pasang('tembaga',tabung(.62,.62,1.5,{sisi:24}).rotateZ(PI/2).translate(.75,0,0),{x:2.1,y:1.2,z:-2.9,warna:'#c0744a',bahan:PATINA})
  p.tong(W,{x:3.9,z:1.6,s:1.1});p.tong(W,{x:4.1,z:.6,s:.9});p.krat(W,{x:-3.9,z:1.6,ry:.2})
  W.jadi(M.adegan,{nama:'ruang mesin'});A.jadi(M.adegan,{nama:'pipa mesin'})
  const putaran=[[2.1,-2.1,2.4,-2.75,1.5,18],[-1.4,2.0,2.4,-2.75,1.0,12]].map(([,x,y,z,j,n],i)=>{const g=new Group(),R=perakit(M,{ao:false});R.pasang(i?'kuningan':'besi',gerigi(n,j,.2,{gigi:j*.12,jari:6}),{bahan:i?LOGAM:{}});R.pasang('mainan',bola(.1,{sisi:12}),{y:j*.62,z:.12,warna:'#e2553d'});R.jadi(g,{nama:'roda mesin',diam:false});g.position.set(x,y,z);M.adegan.add(g);return g})
  const bahanCair=M.bahan('polos',{warna:'#ee8f16'}),bejana={}
  const garis=new Group(),GR=perakit(M,{ao:false}),EMAS={pancar:'#ffb63a',terang:.7}
  GR.pasang('kuningan',cincin(.58,.03,{sisi:34,ruas:7}),{y:-.03,bahan:EMAS});GR.pasang('kuningan',kotak(.5,.05,.05,{r:.01}),{x:.8,y:-.025,z:.1,bahan:EMAS});GR.jadi(garis,{nama:'garis takar',diam:false});M.adegan.add(garis)
  const papan=papanAngka(M,{banyak:6,l:1.12,t:.38,tinggi:.27})
  papan.tata([...['jeriken1','jeriken2'].map(id=>({x:DI[id][0],y:.2,z:.91})),...['gayung1','gayung2'].map(id=>({x:DI[id][0],y:.03,z:2.27})),{x:0,y:3.98,z:-1.3},{x:1.62,y:2.4,z:-1.36}])
  const semprot=new Mesh(tabung(.055,.075,1,{sisi:10,r:0}).translate(0,-1,0),bahanCair);semprot.visible=false;M.adegan.add(semprot)
  let isi={},daya={},geser={},miring={},laju=0
  const tinggi=id=>tinggiCair(rupaDari(id),daya[id])
  const isikan=(id,ml)=>{isi[id]=ml;const m=bejana[id].cair,h=tinggiCair(rupaDari(id),ml);m.scale.y=max(.0001,h);m.visible=ml>.5}
  function susunBejana(b){
    for(const id of IDS){
      bejana[id]?.g.removeFromParent()
      const r=rupaDari(id),g=new Group(),[l,d]=BEJANA[r],x=M.benda.benda({rupa:r,besar:b.daya[id]}),cair=new Mesh(r==='mesin'?tabung(.5,.5,1,{sisi:28,r:0}):kotak(l,1,d,{r:0}),bahanCair)
      cair.position.y=DASAR_BEJANA;cair.renderOrder=1;g.add(x.g||x,cair);g.position.set(...DI[id]);M.adegan.add(g);bejana[id]={g,cair}
    }
    daya=b.daya;garis.position.set(DI.mesin[0],DI.mesin[1]+DASAR_BEJANA+tinggiCair('mesin',b.garis),DI.mesin[2])
    papan.tata([...['jeriken1','jeriken2'].map(id=>({x:DI[id][0],y:.2,z:.91})),...['gayung1','gayung2'].map(id=>({x:DI[id][0],y:.03,z:2.27})),{x:0,y:3.98,z:-1.3},{x:1.62,y:garis.position.y-.19,z:-1.36}])
  }
  const tulisi=b=>{IDS.forEach((id,i)=>papan.ganti(i,b.label[id]));papan.ganti(5,b.labelGaris)}
  // Mesin tersendat selama takarannya belum pas, dan berputar halus begitu tepat di garis.
  M.ambien((t,dt)=>{const v=laju<0?-laju*(.5+.5*sin(t*9))*(sin(t*2.3)>.2?1:0):laju;putaran[0].rotation.z-=dt*1.5*v;putaran[1].rotation.z+=dt*2.25*v})
  /** Wadah asal terbang ke atas tujuannya, miring, dan isinya pindah. Dari mesin, wadah tujuannya yang menciduk. */
  function tuang(dari,ke,b){
    const ciduk=dari==='mesin',id=ciduk?ke:dari,lawan=ciduk?dari:ke,s=DI[id][0]>=DI[lawan][0]?1:-1,H=tinggi(id),l=BEJANA[rupaDari(id)][0]/2,q=1.15,atas=DI[lawan][1]+tinggi(lawan)+.3
    const tuju=ciduk?[DI[lawan][0],atas-.1,DI[lawan][2]]:[DI[lawan][0]+s*(l*cos(q)+H*sin(q)),atas+l*sin(q)-H*cos(q)+.1,DI[lawan][2]],a=isi[dari],c=isi[ke]
    M.bunyi?.('tuang',{lama:.8,tunda:.4})
    gerak.dari(1.45,(_,t)=>{
      const k=lembut(0,.28,t)*lembut(1,.76,t),m=lembut(.26,.4,t)*lembut(.78,.66,t),n=lembut(.34,.7,t)
      geser[id]=tuju.map((v,i)=>(v-DI[id][i])*k+(i===1?.5*sin(k*PI):0));miring[id]=ciduk?0:s*q*m
      isikan(dari,a+(b.isi[dari]-a)*n);isikan(ke,c+(b.isi[ke]-c)*n)
      semprot.visible=!ciduk&&n>.01&&n<.99
      if(semprot.visible){const y=DI[ke][1]+DASAR_BEJANA+tinggiCair(rupaDari(ke),isi[ke]);semprot.position.set(DI[ke][0],atas+.12,DI[ke][2]);semprot.scale.set(1,max(.05,atas+.12-y),1)}
      if(t>=1){geser[id]=null;miring[id]=0;for(const x of IDS)isikan(x,b.isi[x])}
    },{ease:'rata',atas:semprot})
    return 1.4
  }

  // Rel di belakang kincir ---------------------------------------------------------------------------------------
  const Q=perakit(M),MULAI=[X-2.95,3.35],UJUNG=[X+2.95,.62]
  for(const s of SISI)Q.pasang('besi',kotak(6.1,.1,.12,{r:.02}),{x:X,y:.3,z:s*.42-.1,bahan:BESI})
  Q.pasang('batu',kotak(5.6,.32,1.7,{r:.04}),{x:X,y:-.05,z:.25,warna:'#6d7a84'});Q.pasang('kayuTua',kotak(1.0,.12,1.1,{r:.02}),{x:X-3.3,y:3.2,z:-.1,warna:'#7a5f48'})
  for(const x of [X-3.6,X-3.0])for(const z of [-.5,.3])Q.pasang('besi',kotak(.1,3.3,.1,{r:.015}),{x,y:-.1,z,bahan:BESI})
  for(const x of DUDUK){
    for(const z of [-.44,.24])Q.pasang('besi',kotak(.07,3.1,.07,{r:.012}),{x,y:.2,z,bahan:BESI})
    Q.pasang('kuningan',tabung(.24,.24,.1,{sisi:20}),{x,y:LANTAI_REL-.1,z:-.1,bahan:LOGAM});Q.pasang('kuningan',cincin(.27,.035,{sisi:20,ruas:6}),{x,y:.28,z:.68,bahan:LOGAM})
    for(let ml=100;ml<=1100;ml+=100)Q.pasang('marmer',kotak(ml%500?.09:.17,.018,.02,{r:0}),{x:x+.17,y:LANTAI_REL+ml*PER_ML-.009,z:.13,warna:'#fffaf0'})
  }
  for(let i=0;i<4;i++)p.rel(Q,[[X+2.95+i*1.7,.42-.1*i,-.1-.5*i*i*.3],[X+4.65+i*1.7,.32-.1*i,-.1-.5*(i+1)*(i+1)*.3]],{lebar:.5})
  Q.jadi(M.adegan,{nama:'rel'})
  const kaca=deret(M,R=>R.pasang('kaca',tabung(.19,.19,2.25,{sisi:18,r:0}),{bahan:{tanpaBayang:true}}),5,{nama:'tabung ukur'});kaca.tata(DUDUK.map(x=>({x,y:LANTAI_REL,z:-.1})))
  const isiRel=kolomAir(M,{geometri:tabung(.165,.165,1,{sisi:18,r:0}),banyak:5,warna:PELUMAS});isiRel.tata(DUDUK.map(x=>({x,y:LANTAI_REL,z:-.1})))
  const ruas=deret(M,R=>{for(const s of SISI)R.pasang('kuningan',kotak(1,.07,.06,{r:.012}),{y:.06,z:s*.25,bahan:LOGAM});for(let i=0;i<4;i++)R.pasang('kayuTua',kotak(.11,.06,.72,{r:.01}),{x:(i+.5)/4-.5,warna:'#8a6a4a'})},6,{nama:'ruas rel'})
  const lori=new Group(),LR=perakit(M,{ao:false});LR.pasang('mainan',kotak(.62,.26,.5,{r:.05}),{y:.2,warna:'#e2553d'});LR.pasang('kuningan',kotak(.66,.05,.54,{r:.015}),{y:.43,bahan:LOGAM});for(const x of SISI)for(const z of SISI)LR.pasang('besi',tabung(.1,.1,.06,{sisi:14}).rotateX(PI/2),{x:x*.18,y:.21,z:z*.27-.03,bahan:BESI})
  LR.jadi(lori,{nama:'lori',diam:false});M.adegan.add(lori);const lampuLori=buatLampu(M,{di:[0,.46,0],s:.55,pendar:1.1,nyala:1,induk:lori})
  let joint=[],posisi=0
  const tinggiSendi=ml=>LANTAI_REL+ml*PER_ML+.02,tara=[0,0,0,0,0]
  /** Pasang ruas rel di antara sendi yang ada. Dudukan kosong membuat relnya putus. */
  function pasangRel(h){
    joint=[MULAI,...DUDUK.map((x,i)=>h[i]===null?null:[x,tinggiSendi(h[i])]),UJUNG]
    ruas.tata(joint.slice(1).map((b,i)=>{const a=joint[i];if(!a||!b)return null;const d=hypot(b[0]-a[0],b[1]-a[1]);return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:-.1,sx:d,rz:Math.atan2(b[1]-a[1],b[0]-a[0])}}))
  }
  /** Letak lori: 0 di peron, 1 di sendi pertama, 6 di ujung bawah. */
  function taruhLori(u){
    posisi=u;const i=min(5,Math.floor(u)),f=u-i,a=joint[i]||MULAI,b=joint[i+1]||a
    lori.position.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+.06,-.1);lori.rotation.z=b===a?0:Math.atan2(b[1]-a[1],b[0]-a[0])
  }
  // Kincir berputar samar di balik kabut, dan tangki kecil di sebelahnya kepenuhan.
  const roda=new Group(),RK=perakit(M,{ao:false});kincir(RK,{r:4.1,tebal:1,pelat:[[0,1]]});RK.jadi(roda,{nama:'kincir jauh',diam:false});roda.position.set(6.9,3.3,-7.2);M.adegan.add(roda);M.ambien((t,dt)=>{roda.rotation.z-=dt*.4})
  const B=perakit(M),TK=[8.6,0,-1.7]
  B.di({x:TK[0],z:TK[2]},r=>{r.pasang('batu',tabung(.95,.85,.3,{sisi:16}),{warna:'#6d7a84'});r.pasang('tembaga',tabung(.7,.72,1.25,{sisi:26}),{y:.28,warna:'#c0744a',bahan:PATINA});r.pasang('kuningan',cincin(.72,.05,{sisi:30,ruas:7}),{y:1.5,bahan:LOGAM})})
  B.pasang('bata',kotak(2.6,8,1.4,{r:.06}),{x:6.9,y:-1.5,z:-9,warna:'#94a2a5'});B.jadi(M.adegan,{nama:'tangki kecil'})
  const luap=aliran(M,{jenis:'jatuh',jalur:[[0,0,0],[.12,.03,0],[.26,-.3,0],[.3,-1.5,0]],r:.2,banyak:3,cepat:4}),ciprat=percikan(M,{banyak:3,jari:.4}),SUDUT=[.4,-.8,-1.9]
  luap.tata(SUDUT.map(ry=>({x:TK[0]+.68*cos(ry),y:1.55,z:TK[2]-.68*sin(ry),ry})));ciprat.tata(SUDUT.map(a=>[TK[0]+.98*cos(a),.05,TK[2]-.98*sin(a)]))
  const Lk=perakit(M),lampu=[[-4.0,3.6,.2],[X-4.3,2.9,.1],[X+4.0,1.4,2.9],[X+6.6,-1.4,2.9]].map(([x,z,ry])=>p.tiangLentera(Lk,{x,z,y:-.04,ry,nyala:null})).map((di,i)=>buatLampu(M,{di,s:.8,pendar:1.5,nyala:i?0:1}))
  Lk.jadi(M.adegan,{nama:'lentera'});buatSuluh(M,{di:[0,3.7,.6],warna:'#ffc98a',kuat:15,jarak:9})
  kejauhan(M,{selesai,tanpa:['kincir','mesin','karang2'],geser:[6,0,6]});tanpaCermin(sela(M,{letak:[[-8,-2.5,-9,4],[3,-1.6,-11,3.8],[13,-1.4,-10,4.2],[20,-2,-8,4.4],[24,-2.4,3,3.6]],warna:'#eef2f2',teduh:'#a9b8c0'}))
  const hijau=taman(M,{T,luas:[-9,-8,24,11],tanah:karang,boleh:(x,z)=>!ruang(x,z)&&karang(x,z)>-.13&&!(abs(x-X)<3.8&&abs(z)<1.6)&&hypot(x-TK[0],z-TK[2])>1.2,urut:(x,z)=>min(1,abs(lekuk(x,z)-1)*.3),rumput:560,lumut:120,paku:44,biji:9})
  const alatT=alatTetap(M,'roda',{di:[0,0,5.3]}),alatR=alatTetap(M,'roda',{di:[X+.3,0,6.3]})

  // Tabung tertutup dengan keping tulisan yang bisa berganti satuan.
  M.benda.daftarkan('kapsul',R=>{
    R.pasang('mainan',tabung(.25,.25,.62,{sisi:22,r:.07}),{warna:'#5f8fb8'});for(const y of [.03,.5])R.pasang('kuningan',tabung(.265,.265,.09,{sisi:22,r:.02}),{y,bahan:LOGAM})
    R.pasang('marmer',kotak(.88,.32,.05,{r:.02}),{y:.14,z:.27,warna:'#fff6e0'});return null
  })
  // Tabung yang sudah tersusun tetap berdiri di relnya sesudah babak selesai, lengkap dengan tulisannya.
  const tulisanTabung=()=>{const t=M.angka.tulisan('',{tinggi:.22,maks:.82,warna:'#22384a'});t.position.set(0,.3,.302);return t}
  const tersusun=DUDUK.map(x=>{const g=new Group(),b=M.benda.benda({rupa:'kapsul'}),t=tulisanTabung();g.add(b.g||b,t);g.position.set(x,.29,.68);g.visible=false;M.adegan.add(g);return {g,t}})
  const susunTabung=(s,label)=>tersusun.forEach(({g,t},i)=>{const id=s&&Object.keys(s.b).find(k=>s.b[k][0]==='rel'&&s.b[k][1]===i);g.visible=!!id;if(id)t.ganti(label[id])})
  function mula(varian){
    const b=akhirBabak(naskah,'tuang',varian),s=naskah.alur.find(l=>l.id==='tuang').soal,a=s.baca(s.awal(varian))
    gerak.hentikan(semprot);semprot.visible=false;geser={};miring={};susunBejana(b);for(const id of IDS)isikan(id,a.isi[id]);tulisi(a);laju=0
    pasangRel([null,null,null,null,null]);taruhLori(0);for(const i of [0,1,2,3,4])isiRel.pasang(i,0);susunTabung(null)
    for(const i of [0,1,2]){luap.pasang(i,0);ciprat.atur(i,0,{detik:0})}lampu.forEach((l,i)=>l.pasang(i?0:1));hijau.atur(sudah?1:0)
  }
  mula(0)
  const meluap=()=>{for(const i of [0,1,2]){luap.atur(i,1,{tunda:.2*i});ciprat.atur(i,.8,{tunda:.7})}}
  const pinjam=a=>{a.g.visible=false;return ()=>{a.g.visible=true}}

  const D={
    rona:{...RONA,jenuh:1.08},pasca:{pajanan:1.02},suasana:'awan',lantai:'batu',tanah,teduh:{pusat:new Vector3(6,1,0),jari:16},
    titik:{
      mesin:{di:[-1.9,0,3.0],hadap:24,nama:'ruang mesin',tera:[-.6,0,3.7,8],lipat:[6.6,.95,2.6,196],lipatJauh:true,kamera:{putar:16,angkat:13,titik:[[1.8,2.6,-1.5]],rebah:{putar:26}}},
      rel:{di:[X-2.75,0,2.4],hadap:28,nama:'rel di balik kincir',tera:[X+2.75,0,2.3,-26],lipat:[X+6.2,1.0,3.2,192],lipatJauh:true,kamera:{putar:8,angkat:12,titik:[[X+1.5,3.4,0]],rebah:{putar:18},jelajah:{tegak:{putar:-52,angkat:16},rebah:{putar:-30,angkat:16}}},
        tanda:{titik:[[X-4.8,-.1,5.4],[X+1.2,-.1,5.6],[X-2.6,3.6,0],[X+2.8,.6,0]],putar:14,angkat:13,longgar:1.03}}
    },
    jalan:[['mesin','rel',[[3.6,0,4.2],[7.6,0,1.8]]]],
    peran:{'E34/tuang':{kila:[-3.0,0,-1.0,34],tera:[3.0,0,-1.0,-34]},'E34/rel':{kila:[X-2.9,0,1.5,28],tera:[X+2.95,0,1.5,-26]}},
    tata({varian}){mula(varian)},
    babak:{
      'E34/tuang':{
        kamera:{putar:0,angkat:15,wadah:['jeriken1','jeriken2','gayung1','gayung2','skala'],titik:[[0,4.3,-1.5],[-2.45,.2,.9],[2.45,.2,.9]],tegak:{longgar:1.03},rebah:{putar:9,longgar:1.02}},
        tegak:true,wadah:Object.fromEntries(IDS.map(id=>[id,{slot:[DI[id]],soket:false}])),alat:{skala:{di:[0,0,5.3]}},
        pasang(P){
          const kembali=pinjam(alatT),lepasIkut=M.sebelumGambar(()=>{for(const id of IDS){const {g}=bejana[id],o=geser[id];g.position.copy(P.benda(id).position);if(o)g.position.set(DI[id][0]+o[0],DI[id][1]+o[1],DI[id][2]+o[2]);g.rotation.z=miring[id]||0}})
          for(const id of IDS)P.benda(id).traverse(o=>{if(o.isMesh)o.visible=false})
          return {lepas(){kembali();lepasIkut();for(const id of IDS){bejana[id].g.position.set(...DI[id]);bejana[id].g.rotation.z=0}},
            tampil(r,{awal,baca:b,kejadian=[]}){
              tulisi(b);laju=b.isi.mesin?b.isi.mesin===b.garis?1:-.7:0
              const k=kejadian.find(k=>k.jenis==='tuang')
              if(!awal&&k)return tuang(k.benda,k.ke,b)
              gerak.hentikan(semprot);semprot.visible=false;geser={};miring={};for(const id of IDS)isikan(id,b.isi[id])
              return 0
            },
            async beres(){laju=1.4;M.bunyi?.('mesin',{lama:2.2,kuat:.6});M.percik(new Vector3(DI.mesin[0],garis.position.y,-1),{jumlah:14,jenis:'bintang',warna:['#ffd98a','#fff3cf'],sebar:1,naik:.6,umur:.9});await gerak.jeda(1.1)}}
        }
      },
      'E34/rel':{
        kamera:{putar:0,angkat:17,wadah:['meja','skala'],titik:[[X-2.9,3.5,-.1],[X+2.7,.5,-.1],[X,3.4,-.1]],tegak:{longgar:1.03},rebah:{putar:9,longgar:1.02}},
        wadah:{rel:{slot:DUDUK.map(x=>[x,.29,.68])},meja:{di:[X,.14,3.65],kolom:5,jarak:[.95,.6],warna:'#8a6a4a'}},alat:{skala:{di:[X+.3,0,6.3]}},
        pasang(P){
          const kembali=pinjam(alatR),tulisan={}
          for(let i=1;i<=5;i++){const t=tulisanTabung();P.benda('tabung'+i).add(t);tulisan['tabung'+i]=t}
          let kini=[],lewat=0
          return {lepas:kembali,
            tampil(r,{awal,baca:b}){
              for(const id in tulisan)tulisan[id].ganti(b.label[id])
              const h=b.tinggi,sama=h.every((v,i)=>v===kini[i]);kini=h;lewat=b.lewat
              if(awal){h.forEach((v,i)=>isiRel.pasang(i,(v||0)*PER_ML));pasangRel(h);gerak.hentikan(lori);taruhLori(lewat);return 0}
              if(sama)return 0
              const a=[0,1,2,3,4].map(i=>isiRel.tinggi(i)/PER_ML);h.forEach((v,i)=>isiRel.atur(i,(v||0)*PER_ML,{detik:.6}))
              if(posisi>.01)gerak.dari(.25,k=>taruhLori(posisi*(1-k)),{atas:lori})
              gerak.dari(.6,k=>pasangRel(h.map((v,i)=>v===null?null:a[i]+(v-a[i])*k)),{atas:ruas,tunda:.1})
              if(!lewat)return .7
              const naik=b.henti==='tanjakan'?.28:0,lama=.35+.24*lewat
              gerak.dari(lama+.4,(_,t)=>{const k=t*(lama+.4)/lama;taruhLori(k<1?lewat*k*k*(3-2*k):lewat+naik*sin(min(1,(k-1)*lama/.4)*PI))},{ease:'rata',tunda:.75,atas:lori});M.bunyi?.('mesin',{lama,kuat:.3,tunda:.75})
              return .8+lama+(naik?.4:0)
            },
            // Lori meluncur sampai bawah, dan lampu di sepanjang relnya menyala satu demi satu.
            async beres(){M.bunyi?.('mesin',{lama:1.4,kuat:.5});lampu.forEach((l,i)=>i&&l.atur(1,{tunda:.35*i}));await gerak.dari(1.3,k=>taruhLori(lewat+(5.98-lewat)*k),{ease:'masuk',atas:lori})}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const w=k.split('/')[1],soal=naskah.alur.find(l=>l.id===w)?.soal
      if(!soal)return
      const b=soal.baca(keadaan)
      if(w==='tuang'){laju=1;if(langsung){for(const id of IDS)isikan(id,b.isi[id]);tulisi(b)}return}
      susunTabung(keadaan,b.label)
      if(!langsung)return void hijau.ke(1,3.6)
      b.tinggi.forEach((v,i)=>isiRel.pasang(i,v*PER_ML));pasangRel(b.tinggi);taruhLori(5.98);lampu.forEach(l=>l.pasang(1));hijau.atur(1)
    },
    adegan:{
      async 'E34/buka'(){M.kam.bingkai([[-3.6,0,1.4],[3.6,0,1.4],[0,4.6,-3]],{putar:20,angkat:10,longgar:1.04});await gerak.jeda(.6)},
      async 'E34/buka:1'(){M.kam.bingkai([[-2.6,.1,.9],[2.6,.1,.9],[0,3.9,-1.5]],{putar:6,angkat:13,longgar:1.05});await gerak.jeda(.5)},
      async 'E34/buka:2'({cerita}){cerita.bingkaiCerita()},
      async 'E34/tutup:1'(){meluap();M.bunyi?.('cipratan',{kuat:.5});M.kam.bingkai([[TK[0]-1.3,0,-.6],[X-2.2,.1,3],[TK[0],2.2,-1.7]],{putar:22,angkat:18,longgar:1.05});await gerak.jeda(.8)},
      async 'E34/tutup:2'(){meluap();M.kam.bingkai([[TK[0]-1.8,0,-1],[TK[0]+1.8,0,-1],[TK[0]-.6,5.2,-5]],{putar:12,angkat:9,longgar:1.05});await gerak.jeda(.8)}
    },
    sentuhan:lampu.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
    uji:{tuang,pasangRel,taruhLori}
  }
  return D
}
