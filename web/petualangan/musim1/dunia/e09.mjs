// Gudang kait, jembatan ritsleting, dan dinding bayangan, menjelang siang. Lengkung jembatannya bergigi dua baris kait.
// Begitu semuanya berpasangan, papan yang menganggur menyambung tepian dengan geladak.
import {CatmullRomCurve3,Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bintang,pahat,cincin,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {angka} from '../e09.mjs'
import {kerangka,bertiga,langitCincin,busurCincin,kejauhan,perakitBeku,bongkahan,kios,gugusKristal,deretLampu,pasangPeluncur,iringan,
  tegakkanSoket,gandeng,papanAngka,kaitHias,bentukKait,kumpulan,warnaBayang} from '../dunia.mjs'

const {PI,sin,cos,abs,max,min,floor}=Math,rad=PI/180
// Tinggi tepian salju, tinggi geladak, pusat lengkung, lalu jari-jari kedua baris kait.
const YB=.5,YD=.95,A0=1.42,R1=2.46,R2=1.76
const PG=-18,G=kerangka(PG,-10.5,5),PP=22,L=kerangka(PP,7.5,-12),J=kerangka(0)
const PUCAT='#c4b08a',EMAS='#e9a92a',KD=G(0,-1.9,YB)
const relY=(i,k)=>(k?2.3:4)-floor(i/5)*.72,rel=(i,k)=>[...G((i%5-2)*.8,-.2,relY(i,k)),PG]
const dok=i=>[(i%5-2)*.6+.15,.86-floor(i/5)*.64,.15]
const gigi=(i,n,r)=>{const a=PI-i*PI/(n-1);return [r*cos(a),A0+r*sin(a)-.25,.16]}
const kaitUjung=i=>[(i-2.5)*.46,YD-.43,.32]
const sel=(i,d=-.1)=>L((i%5-2)*.82-.35,d,3.95-floor(i/5)*.8)
const TG=bertiga(G,PG,6.2,-1.5,YB),TJ=bertiga(J,0,.3,-4.7,YB)

export default function bangun(M,{selesai}){
  langitCincin(M,{zenit:'#1b5db6',tengah:'#76bff0',ufuk:'#f7f1de',bawah:'#bcd8e8',lebarUfuk:.17,bintang:.12,awan:.75,
    matahari:{putar:138,angkat:43,warna:'#fff0cd',kuat:4.4},cahayaLangit:.92,pantulTanah:'#dbe6ea',
    kabut:{jauh:.0025,rendah:.0012,surut:.5,mulai:26,warna:'#dcebf4',cahaya:'#fff6df'},planet:{putar:-9,angkat:15,jari:30,condong:.3}})
  busurCincin(M,{putar:-9,rebah:24,guling:12,jari:[205,268],kuat:.55})
  M.aturAir({jenis:'es',y:0,pusat:[0,0],petak:56,dangkal:'#c9ecf1',dalam:'#2b86a8'})
  const R=perakitBeku(M)
  const tepi=[bongkahan(R,7.5,{x:-10,z:7.5,y:YB,biji:3,dalam:2.2}),bongkahan(R,5.6,{x:0,z:5.9,y:YB,biji:6,dalam:2}),bongkahan(R,7.5,{x:5.5,z:-10.5,y:YB,biji:11,dalam:2.4})]
  const tanah=(x,z)=>abs(x)<1.3&&z<.3&&z>-6.6?YD:max(0,...tepi.map(t=>t.di(x,z)))

  // Rak gudang: dua panel, masing-masing sepuluh tempat -------------------------------------------------------------
  R.di({x:G(0,0)[0],y:YB,z:G(0,0)[2],ry:PG*rad},r=>{
    for(const s of [-1,1]){r.pasang('kayuGelap',kotak(.24,4.8,.24,{r:.04,serat:'y'}),{x:s*2.36});r.pasang('kuningan',kotak(.32,.12,.32,{r:.03}),{x:s*2.36,y:4.78})}
    r.pasang('kayuGelap',kotak(5.4,.2,.36,{r:.05}),{y:4.5});r.pasang('kayuGelap',kotak(4.6,.12,.3,{r:.03}),{y:.72})
    for(let i=0;i<9;i++)r.pasang('genteng',kotak(.62,.08,1,{r:.03}),{x:(i-4)*.63,y:4.86,z:-.1,rx:.34,warna:i%2?'#e0662f':'#f4e6cb'})
    for(const [k,w] of [[0,'#2b7f8f'],[1,'#cf7a3c']]){
      r.pasang('cat',kotak(4.46,1.54,.08,{r:.04}),{y:k?.92:2.62,z:-.06,warna:w})
      for(const b of [0,5])r.pasang('kuningan',tabung(.032,.032,4.4,{sisi:8}).rotateZ(PI/2).translate(2.2,0,0),{y:relY(b,k)-YB+.5,z:.13})
    }
  })
  const lampuKios=[]
  for(const [r,d,l,w,b,isi] of [[-5,2.4,2.8,['#e2553d','#f7ead0'],2,'kain'],[5.3,3.6,2.6,['#2b9a9b','#f3f0e2'],5,'gulung']]){const [x,,z]=G(r,d);lampuKios.push(kios(R,{x,y:YB,z,ry:PG*rad,l,d:1.9,t:2.3,tingkat:2,warna:w,isi,biji:b}))}
  for(const [r,d,s] of [[-3.5,.3,1],[-3.6,1.3,.8],[3.6,.9,.9]]){const [x,,z]=G(r,d);p.krat(R,{x,y:YB,z,ry:r,s})}

  // Lengkung ritsleting ----------------------------------------------------------------------------------------------
  const bidang=(a,b,n=32)=>{const t=[];for(let i=0;i<=n;i++)t.push([b*cos(PI*i/n),b*sin(PI*i/n)]);for(let i=n;i>=0;i--)t.push([a*cos(PI*i/n),a*sin(PI*i/n)]);return t}
  const alur=(r,m)=>tali(Array.from({length:25},(_,i)=>[r*cos(PI*i/24),r*sin(PI*i/24),0]),{r:m,sisi:6,ruas:64})
  R.pasang('cat',pahat(bidang(2.13,3.02),.26,{r:.03}),{y:A0,z:-.06,warna:'#d9703a'});R.pasang('cat',pahat(bidang(1.36,2.09),.26,{r:.03}),{y:A0,z:-.06,warna:'#1f7f8d'})
  for(const [r,m] of [[1.38,.05],[2.11,.06],[3.02,.06]])R.pasang('kuningan',alur(r,m),{y:A0,z:.08})
  for(const s of [-1,1]){
    R.pasang('batu',kotak(1.8,A0+.02,.8,{r:.07}),{x:s*2.2,z:-.06,warna:'#a9bfce'});R.pasang('kuningan',kotak(1.88,.1,.88,{r:.03}),{x:s*2.2,y:A0-.12,z:-.06})
    p.tiangLentera(R,{x:s*3.4,y:0,z:-.5,tinggi:2.6,ry:s>0?0:PI,s:1})
    R.pasang('kain',tali([[s*1.3,A0+.75,.05],[s*1.28,YD+.05,.18]],{r:.022,sisi:5,ruas:6}),{warna:'#f2e2bd'})
    p.pagarTali(R,[[s*1.18,YD,-1.9],[s*1.18,YD,-3.4],[s*1.18,YD,-4.9],[s*1.18,YD,-6.4]],{tinggi:.7})
  }
  R.pasang('kuningan',bintang(.42,.12,{r:.02}),{y:A0+3.35,z:-.06});R.pasang('kuningan',tabung(.05,.07,.36,{sisi:10}),{y:A0+2.98,z:-.06})
  p.dermaga(R,{dari:[0,-1.75],ke:[0,-6.5],y:YD,lebar:2.4,dasar:0,biji:3})
  // Tiga papan terpasang seperti anak tangga, dua tiang berikutnya masih kosong.
  for(let k=0;k<5;k++){
    const x=2.7+k*.78,t=.34*(k+1)
    for(const z of [3.75,4.4])R.pasang('kayuGelap',kotak(.1,t,.1,{r:.02,serat:'y'}),{x,y:YB,z,warna:'#7c5736'})
    if(k<3)R.pasang('kayu',kotak(.74,.09,1,{r:.02}),{x,y:YB+t,z:4.08,warna:['#e2553d','#f3b83a','#58ab62'][k]})
  }

  // Dinding bayangan dan meja cahaya, sengaja tanpa atap supaya matahari menjatuhkan bayangan kait -------------------------
  R.di({x:L(0,0)[0],y:YB,z:L(0,0)[2],ry:PP*rad},r=>{
    r.pasang('kayu',kotak(4.5,3.7,.14,{r:.04}),{x:-.35,y:.62,z:-.12,warna:'#8a5d39'})
    for(const s of [-1,1]){r.pasang('kayuGelap',kotak(.24,4.5,.24,{r:.04,serat:'y'}),{x:-.35+s*2.36,z:-.1});r.pasang('kuningan',tabung(.11,.15,.16,{sisi:12}),{x:-.35+s*2.36,y:4.5,z:-.1})}
    r.pasang('kayuGelap',kotak(5.2,.18,.3,{r:.05}),{x:-.35,y:4.3,z:-.12})
    r.pasang('kayu',kotak(5.1,.3,1,{r:.05}),{y:0,z:2.3,warna:'#9a6a40'});r.pasang('lampu',kotak(4.9,.05,.84,{r:.02}),{y:.3,z:2.3,bahan:{warna:'#fff6dc',pancar:'#ffd994',terang:.7}})
  })
  {const [x,,z]=L(-4.4,-.4),[x2,,z2]=L(3.9,1.6);p.tiangLentera(R,{x,y:YB,z,tinggi:2.7,s:1.05});kios(R,{x:x2+.6,y:YB,z:z2-1.4,ry:PP*rad,l:2.8,d:1.9,t:2.3,tingkat:3,warna:['#8d66cf','#f3f0e2'],isi:'lampu',biji:8})}
  for(const [x,z,s,b] of [[-15.6,3.4,1.6,1],[-13.4,1.9,1.2,2],[10.6,-15,1.7,3],[1.2,-14.6,1.4,4],[4.6,8.9,1.1,6]])p.pohon(R,{x,y:YB,z,s,jenis:'cemara',biji:b,warna:'#8fb8b4'})
  gugusKristal(R,{x:-5.4,y:0,z:-4.6,jumlah:7,besar:1.7,sebar:1,biji:4});gugusKristal(R,{x:5.8,y:0,z:1,jumlah:6,besar:1.4,sebar:.8,biji:7})
  R.jadi(M.adegan,{nama:'gudang kait'})
  kejauhan(M,{selesai,putar:0,pusat:[0,-2],jauh:1.2,biji:3})
  M.adegan.add(rumput(M,{jumlah:220,luas:[-17,-17,13,13],tinggi:()=>YB,boleh:(x,z)=>tepi.some(t=>t.di(x,z)>.4)&&!(abs(x)<4&&z<6&&z>-1),warna:['#f2f8f8','#d5e6e6','#e2efef'],besar:.6}))

  // Yang bergerak -----------------------------------------------------------------------------------------------------
  const kelompok=isi=>{const g=new Group(),r=perakit(M,{ao:false});isi(r);r.jadi(g,{diam:false});M.adegan.add(g);return g}
  const kereta=kelompok(r=>{
    for(const z of [-.32,.42])r.pasang('kuningan',tali([[-2.7,.34,z],[-2.45,.06,z],[-1.6,.04,z],[1.6,.04,z],[1.95,.1,z]],{r:.04,sisi:7,ruas:24}))
    r.pasang('kayu',kotak(4.3,.1,1,{r:.03}),{x:-.35,y:.12,z:.04,warna:'#a87342'});r.pasang('cat',kotak(3.3,1.34,.1,{r:.04}),{x:.15,y:.2,z:-.06,warna:'#2d6fb8'})
    for(const s of [-1,1])r.pasang('kayuGelap',kotak(.12,1.42,.16,{r:.03,serat:'y'}),{x:.15+s*1.66,y:.2,z:-.04})
    for(const y of [1.28,.64])r.pasang('kuningan',tabung(.028,.028,3.1,{sisi:8}).rotateZ(PI/2).translate(1.55,0,0),{x:.15,y,z:.09})
    r.pasang('kayuGelap',kotak(.1,1.5,.1,{r:.02,serat:'y'}),{x:-2,y:.2,z:-.04});kaitHias(r,{x:-2,y:.3,z:.1,s:1})
  })
  kereta.rotation.order='YXZ'
  const papanPesanan=papanAngka(M,6,{di:[-2,1.72,.06],l:.72,t:.7,tinggi:.5,induk:kereta})
  const palang=kelompok(r=>{r.pasang('kayuGelap',tabung(.09,.11,.42,{sisi:12}));for(let i=0;i<6;i++)r.pasang('cat',kotak(.62,.11,.08,{r:.02}),{x:.31+i*.62,y:.08,warna:i%2?'#fbf3e2':'#d8432f'})})
  palang.rotation.order='YXZ';palang.rotation.y=PG*rad;palang.position.set(...G(-2.3,-3,YB))
  const ujung=kelompok(r=>{
    for(let i=0;i<5;i++)r.pasang('kayu',kotak(2.3,.09,.33,{r:.02}),{y:YD-.09,z:-.1-i*.36,warna:i%2?'#b98350':'#a87342'})
    r.pasang('kayuGelap',kotak(2.66,.3,.16,{r:.04}),{y:YD-.2,z:.14})
    for(let i=0;i<6;i++)r.pasang('kuningan',tabung(.03,.03,.16,{sisi:8}).rotateX(PI/2),{x:(i-2.5)*.46,y:YD-.02,z:.2})
  })
  const kepala=kelompok(r=>{r.pasang('kuninganTempa',kotak(.34,.62,.2,{r:.05}).translate(0,-.31,0));r.pasang('kuningan',cincin(.13,.035,{sisi:18,ruas:7}).rotateX(PI/2),{y:-.02,z:.16})})
  let goyang=1,tujuGoyang=1,sudut=PI
  const letakKepala=a=>{sudut=a;kepala.position.set(2.11*cos(a),A0+2.11*sin(a),.2);kepala.rotation.z=a-PI/2}
  M.simpanBuang(M.tiapTokoh((dt,t)=>{goyang+=(tujuGoyang-goyang)*min(1,dt*3);ujung.rotation.z=(M.diam?.03:.042*sin(t*2.3))*goyang}))
  const datar=bentukKait(M,{pipih:.25}),bay=kumpulan(M,datar,M.bahan('polos',{warna:'#ffffff'}),42,{bayang:false,nama:'bayangan kait'})
  const tempat=kumpulan(M,datar,M.bahan('polos',{warna:'#ffffff'}),10,{bayang:false,induk:kereta,nama:'tempat pesanan'})
  const asli=kumpulan(M,bentukKait(M),M.bahan('besi',{warna:'#8ea0b2'}),48,{nama:'kait asli'})
  const ubin=kumpulan(M,kotak(.77,.75,.05,{r:.02}),M.bahan('marmer',{warna:'#e6d2a8',lapuk:[0,0,0,0]}),17,{bayang:false,nama:'ubin dinding'})
  const mata=kumpulan(M,cincin(.11,.034,{sisi:16,ruas:6}).rotateX(PI/2),M.bahan('kuningan'),8,{nama:'mata ritsleting'})
  const rampa=kumpulan(M,kotak(2.1,.09,.34,{r:.02}),M.bahan('kayu',{warna:'#c08a55'}),5,{nama:'papan'})
  const rangkai=deretLampu(M,{jumlah:11,pendar:.5,kuat:.6});for(let i=0;i<11;i++)rangkai.letak(i,...L((i-5)*.46-.35,-.25,4.72))

  let data=angka[0],dindingKini=[]
  const isiRak=n=>{for(let i=0;i<17;i++)i<n?asli.taruh(i,rel(i%10,i<10?0:1),{ry:PG,s:1.2}):asli.sembunyi(i)}
  const isiLengkung=ya=>{
    const n=data.kait-data.pesanan,m=data.rakKedua
    for(let i=0;i<8;i++)for(const [k,r] of [[17,R1-.13],[25,R2+.13]])ya&&i<m?asli.taruh(k+i,gigi(i,n,r)):asli.sembunyi(k+i)
    for(let i=0;i<6;i++)ya&&i<n-m?asli.taruh(33+i,kaitUjung(i)):asli.sembunyi(33+i)
    rapat(ya?m:0,n,true)
  }
  function rapat(k,n,langsung){
    for(let i=0;i<8;i++){const q=gigi(min(i,n-1),n,2.11);i<k?mata.taruh(i,[q[0],q[1]+.25,.24]):mata.sembunyi(i)}
    const a=PI-max(-.45,k-.5)*PI/(n-1),b=sudut
    if(langsung){M.gerak.hentikan?.(kepala);return letakKepala(a)}
    M.gerak.dari(.5,f=>letakKepala(b+(a-b)*f),{ease:'halus',atas:kepala,saat:'geser'})
  }
  const warnaDinding=(jajar,gulir)=>Array.from({length:25},(_,i)=>{
    if(i<data.rakKedua)return ''
    const j=jajar.find(q=>i>=q.mulai&&i<q.mulai+q.panjang)
    return j?(gulir||(i<data.kait?warnaBayang(j.panjang):'#d8322b')):i<data.kait?PUCAT:''
  })
  const jajarPenuh=()=>{const a=data.kait-data.pesanan-data.rakKedua;return [{mulai:data.rakKedua,panjang:a},{mulai:data.rakKedua+a,panjang:data.pesanan}]}
  function warnai(tuju,langsung){
    let j=0
    for(let i=0;i<25;i++){
      const w=tuju[i]
      if(w===dindingKini[i]&&!langsung)continue
      const q=sel(i,-.15),di=[q[0],q[1]-.29,q[2]]
      M.gerak.hentikan?.(bay.m,'sel'+i)
      if(!w)bay.sembunyi(i)
      else if(langsung||w===PUCAT)bay.taruh(i,di,{ry:PP,s:1.15,warna:w})
      else M.gerak.dari(.34,k=>bay.taruh(i,di,{ry:PP,s:1.15*(.4+.6*k),warna:w}),{ease:'lenting',tunda:j++*.07,atas:bay.m,saat:'sel'+i})
    }
    dindingKini=tuju
    return j*.07
  }
  const tumpuk=i=>[[2.3,YB+.02+i*.1,3.1],22,0],landai=i=>[[0,YD-.16-i*.085,.5+i*.36],0,13]
  const sambung=ya=>{for(let i=0;i<5;i++){const [q,ry,rx]=(ya?landai:tumpuk)(i);rampa.taruh(i,q,{ry,rx})}}

  return {
    rona:{angkat:[-.012,-.004,.012],tengah:[1.01,1.005,.995],terang:[1.04,1.01,.965],jenuh:1.16,kontras:1.12},pasca:{pajanan:.9},suasana:'cincin',lantai:'es',
    tanah,teduh:{pusat:new Vector3(-1,1,-2),jari:19},
    titik:{
      gudang:{di:G(3.25,-1,YB),hadap:PG-14,nama:'gudang kait',tera:[...G(4.1,-.3,YB),PG-18],lipat:[...G(6,1,YB+.47),PG+196],lipatJauh:true,kamera:{putar:PG+4,angkat:11,rebah:{angkat:9}}},
      jembatan:{di:[-3.2,YB,2.3],hadap:18,nama:'jembatan ritsleting',tera:[3.3,YB,2.2,-18],lipat:[-5.8,.47,-1.8,-16],lipatJauh:true,kamera:{putar:0,angkat:12,rebah:{angkat:9}}},
      pengembalian:{di:L(-3.3,-1,YB),hadap:PP+16,nama:'ruang pengembalian',tera:[...L(3.3,-.8,YB),PP-16],lipat:[...L(-4.9,2,YB+.47),PP-16],lipatJauh:true,kamera:{putar:PP,angkat:11,rebah:{angkat:9}},
        tanda:{titik:[L(-2.6,-.3,2.5),L(1.9,-.3,4.6)],putar:PP+13,angkat:7}}
    },
    jalan:[['gudang','jembatan',[[-5,YB,7]]],['jembatan','pengembalian',[[0,YD,-1],[0,YD,-6]]]],
    peran:{'E09/buka':TG,'E09/tutup':TJ},
    siap({tokoh}){pasangPeluncur(M,tokoh.lipat)},
    tata({varian=0,langkah=0}){
      data=angka[((varian%3)+3)%3]
      const {kait:n,pesanan:q,rakKedua:m}=data
      isiRak(langkah>1?n-q:n);isiLengkung(langkah>3)
      for(let i=0;i<8;i++){const c=sel(i,-.44);i<m?asli.taruh(40+i,[c[0],c[1]-.29,c[2]],{ry:PP,s:1.15}):asli.sembunyi(40+i)}
      for(let i=0;i<17;i++){const c=sel(i);i<n?ubin.taruh(i,[c[0],c[1]-.375,c[2]],{ry:PP}):ubin.sembunyi(i)}
      for(let i=0;i<17;i++){const k=i<10?0:1,b=k?i-10:i;i<n?bay.taruh(25+i,G((b%5-2)*.8,-.015,relY(b,k)),{ry:PG,s:1.2,warna:k?'#8f4c20':'#174f5c'}):bay.sembunyi(25+i)}
      for(let i=0;i<10;i++){const c=dok(i);i<q?tempat.taruh(i,[c[0],c[1],.01],{s:1.05,warna:'#ffe39a'}):tempat.sembunyi(i)}
      warnai(warnaDinding(langkah>5?jajarPenuh():[],EMAS),true);papanPesanan.ganti(q)
      for(let i=0;i<11;i++)rangkai.atur(i,langkah>5?1:0,{langsung:true})
      kereta.position.set(...langkah>1?G(-9,-4.4,YB):KD);kereta.rotation.set(0,PG*rad,0);palang.rotation.z=langkah>1?1.3:0
      goyang=tujuGoyang=langkah>3?0:1;sambung(langkah>3)
    },
    babak:{
      'E09/muat':()=>({
        tinggal:true,
        kamera:{putar:PG+3,angkat:13,titik:[G(-2.45,-2,.55),G(2.75,-2,.55),G(0,0,4.75)],rebah:{angkat:11}},
        wadah:{
          atas:{slot:Array.from({length:10},(_,i)=>rel(i,0)),soket:false,skala:1.2},bawah:{slot:Array.from({length:10},(_,i)=>rel(i,1)),soket:false,skala:1.2},
          gerobak:{slot:Array.from({length:10},(_,i)=>{const [x,y,z]=dok(i);return [...G(x,-1.9-z,YB+y),PG]}),soket:false,skala:1.05}
        },
        alat:{tuas:{di:G(2.4,-2.1,YB),ry:PG,skala:1.1}},
        pasang(P){
          isiRak(0);P.ikut('gerobak',kereta)
          gandeng(M,P,{wadah:['atas','bawah','gerobak'],tinggi:.4,jauh:.93,warna:'#e9c272'})
          return {tampil(r,{awal,baca,kejadian=[]}){
            const a=kereta.rotation.z,b=-.035*min(4,baca.miring)
            if(awal){kereta.rotation.z=b;return}
            if(kejadian.some(k=>k.jenis==='tertahan')){const x=kereta.position.clone();M.bunyi?.('tolak');M.gerak.dari(.5,k=>{kereta.position.x=x.x+.05*sin(k*PI*5)*(1-k)},{ease:'rata',atas:kereta,saat:'letak'});return .5}
            if(abs(a-b)>.001){if(b)M.bunyi?.('seret',{bahan:'kayu'});M.gerak.dari(.5,k=>{kereta.rotation.z=a+(b-a)*k},{ease:'pantul',tunda:.25,atas:kereta,saat:'miring'});return .75}
          }}
        }
      }),
      'E09/selisih':()=>{
        const n=data.kait-data.pesanan,m=data.rakKedua,pasang=r=>r?min(r.alat('ritsleting'),r.banyak('rak1'),m):0
        return {
          tinggal:true,
          kamera:{putar:0,angkat:13,wadah:['rak1','jembatan'],titik:[[-2.8,1,.2],[2.8,1,.2],[0,4.2,0]],rebah:{angkat:10}},
          wadah:{
            rak1:{slot:(i,r)=>gigi(i,n,i<pasang(r)?R1-.13:R1),kolom:n,soket:false},rak2:{slot:(i,r)=>gigi(i,n,i<pasang(r)?R2+.13:R2),kolom:m,soket:false},
            jembatan:{slot:Array.from({length:6},(_,i)=>kaitUjung(i))}
          },
          alat:{ritsleting:{di:[0,YB,2],skala:1.15}},
          pasang(P){
            isiLengkung(false);P.ikut('jembatan',ujung);tegakkanSoket(P,{dy:.2,dz:-.04})
            return {tampil(r,{awal,baca,kejadian=[]}){
              rapat(baca.pasang,n,awal)
              if(awal)return
              if(kejadian.some(k=>k.jenis!=='pindah'))M.bunyi?.('ketuk',{bahan:'logam',nada:baca.pasang/2})
              if(baca.pasang<m)return .4
              const sepi=[...baca.sendiri1,...baca.sendiri2]
              for(const id of sepi)M.gerak.goyang(P.benda(id),{kuat:.16,detik:.9})
              return sepi.length?.9:.4
            }}
          }
        }
      },
      'E09/kembali':()=>({
        kamera:{putar:PP,angkat:12,titik:[L(-2.7,0,.9),L(2.8,0,.9),L(-2.7,0,4.8),L(2.8,-2.4,.5)],rebah:{angkat:10}},
        wadah:{
          meja:{slot:Array.from({length:4},(_,i)=>[...L((i-1.5)*1.2,-2.3,YB+.35),PP]),soket:false},
          // Kartu yang sudah terpasang menepi ke kanan. Bayangannya sendiri mengisi petak dinding.
          dinding:{slot:(i,r,id)=>id?[...L(2.42,-.3,3.62-i*.86),PP]:[...L(i%2?.5:-1.2,-.3,i<2?2.9:1.4),PP],soket:false,skala:.78}
        },
        pasang(){
          return {tampil(r,{awal,baca}){
            const n=warnai(warnaDinding(baca.jajar),awal)
            if(!awal&&n)for(let i=0;i<4;i++)M.bunyi?.('ketuk',{bahan:'kayu',nada:i,kuat:.4,tunda:i*.1})
            return awal?0:n+.3
          }}
        }
      })
    },
    tuntas(k,{langsung}){
      if(k==='E09/muat'&&langsung){isiRak(data.kait-data.pesanan);kereta.position.set(...G(-9,-4.4,YB));palang.rotation.z=1.3}
      if(k==='E09/selisih'){tujuGoyang=0;if(langsung){goyang=0;isiLengkung(true);sambung(true)}}
      if(k==='E09/kembali'&&langsung){warnai(warnaDinding(jajarPenuh(),EMAS),true);for(let i=0;i<11;i++)rangkai.atur(i,1,{langsung:true})}
    },
    adegan:{
      async 'E09/buka:0'(){
        const b=new Vector3(...KD),a=new Vector3(...G(-7.5,-2.3,YB))
        M.kam.bingkai([G(-2.7,-2,.4),G(2.6,-2,.4),G(0,0,5)],{putar:PG-5,angkat:10,longgar:1.05})
        kereta.position.copy(a);M.bunyi?.('layar')
        await M.gerak.dari(2.1,k=>{kereta.position.lerpVectors(a,b,k)},{ease:'keluar',atas:kereta,saat:'letak'})
        M.bunyi?.('letak',{bahan:'kayu'})
      },
      async 'E09/buka:1'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)},
      async 'E09/muat:beres'(){
        M.kam.bingkai([G(-4.6,-3,.4),G(2.2,-3,.4),G(0,0,4.6)],{putar:PG-7,angkat:13,longgar:1.04})
        M.bunyi?.('pintu');M.gerak.dari(.8,k=>{palang.rotation.z=1.3*k},{ease:'pantul',atas:palang})
        await M.gerak.jeda(.7);M.bunyi?.('layar')
        const jalur=new CatmullRomCurve3([kereta.position.clone(),new Vector3(...G(-.9,-3.2,YB)),new Vector3(...G(-4,-4.2,YB)),new Vector3(...G(-9,-4.4,YB))],false,'centripetal')
        await M.gerak.dari(2.7,k=>{jalur.getPointAt(k,kereta.position)},{ease:'masuk',atas:kereta,saat:'letak'})
      },
      async 'E09/selisih:beres'(){
        // Goyangnya berhenti, lalu papan yang tadi menganggur menyambung tepian dengan geladak.
        M.kam.bingkai([[-2.9,.4,1.6],[2.9,.4,1.6],[0,4.6,0]],{putar:-9,angkat:15,longgar:1.05})
        tujuGoyang=0;M.bunyi?.('kemas');await M.gerak.jeda(.5)
        await Promise.all([0,1,2,3,4].map(async i=>{
          const [a,ra]=tumpuk(4-i),[b,,rb]=landai(i)
          await M.gerak.dari(.55,k=>rampa.taruh(4-i,[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+1.3*sin(PI*k),a[2]+(b[2]-a[2])*k],{ry:ra*(1-k),rx:rb*k}),{ease:'halus',tunda:i*.24,atas:rampa.m,saat:'papan'+i})
          M.bunyi?.('letak',{bahan:'kayu',nada:i})
        }))
        await M.gerak.jeda(.4)
      },
      async 'E09/kembali:beres'(){
        M.kam.bingkai([L(-2.9,0,.7),L(2.4,0,5)],{putar:PP+4,angkat:8,longgar:1.05})
        const w=warnaDinding(jajarPenuh(),EMAS)
        for(let i=0;i<data.kait;i++){
          const q=sel(i,-.15)
          if(w[i])bay.taruh(i,[q[0],q[1]-.29,q[2]],{ry:PP,s:1.15,warna:w[i]})
          rangkai.atur(floor(i*11/data.kait),1);M.bunyi?.('ketuk',{bahan:'kaca',nada:i/2,kuat:.4})
          if(i%4===1)M.percik(new Vector3(...sel(i,-.5)),{jumlah:5,sebar:.6,naik:.8})
          await M.gerak.jeda(.075)
        }
        dindingKini=w;await M.gerak.jeda(.5)
      },
      async 'E09/tutup:1'(){M.kam.bingkai([[2.1,YB,4],[6.3,YB+2,4]],{putar:-14,angkat:13,longgar:1.1});await M.gerak.jeda(.3)},
      async 'E09/tutup:2'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)}
    },
    perjalanan:{
      'E09>jembatan':({tokoh})=>iringan(M,tokoh,{
        kila:[[-5.6,YB,7.9],[-3.9,YB,5.4],[-3.2,YB,2.3,18]],tera:[[-3.6,YB,8],[1.4,YB,6],[3.3,YB,2.2,-18]],lipat:[[-6.6,.8,3.2],[-6.9,.47,.4],[-5.8,.47,-1.8,-16]]
      },{detik:4.4,dari:PG,ke:0,angkat:19,jarak:9.5}),
      'E09>pengembalian':({tokoh})=>iringan(M,tokoh,{
        kila:[[-.5,YB+.1,2.1],[-.3,YD,-.4],[-.3,YD,-6],[2,YB,-8.4],[...L(-3.3,-1,YB),PP+16]],tera:[[.7,YB+.1,2.4],[.4,YD,-.3],[.4,YD,-5.9],[4.6,YB,-7.6],L(1.9,-3.7,YB),[...L(3.3,-.8,YB),PP-16]],
        lipat:[[-4.8,.47,-4.6],[-2.6,.75,-7.6],[...L(-4.9,2,YB+.47),PP-16]]
      },{detik:5.6,dari:0,ke:PP,angkat:18,jarak:9.5})
    },
    sentuhan:[{di:[0,A0+3.35,0],jari:.8,bunyi:['ketuk',{bahan:'logam',nada:6}],saat(){M.percik(new Vector3(0,A0+3.4,.3),{jumlah:7,sebar:1.2,naik:.9})}}],
    uji:{kereta,ujung,rapat}
  }
}
