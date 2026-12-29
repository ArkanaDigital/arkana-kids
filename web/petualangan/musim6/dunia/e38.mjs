// E38 · Galangan malam. Lipat beristirahat di dudukan kayu, di bawah rusuk atap yang terbuka ke langit bulan perak.
// Di geladak sebelah, lembar surya yang sama dipilah, dipotong menjadi bilah, lalu pulang ke sini menjadi sayap.
import {Group,Mesh,PlaneGeometry} from '../../mesin/tiga.mjs'
import {perakit,kotak,bola,tabung,tali,cincin,papan} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {warnaCahaya,langitPulang,enamCahaya,kotaDiUjung,ruasCahaya,sayapLipat,sumbu,pelat,pembidik,deret,lampuTiang,menempel} from '../dunia.mjs'
import naskah from '../e38.mjs'

const {PI,sin,cos,max,min,abs,sqrt,floor}=Math,rad=PI/180
const soal=id=>naskah.alur.find(l=>l.id===id).soal,PERLU=[0,1,2].map(v=>soal('potong').baca(soal('potong').awal(v)).perlu)
// Lima meter lembar terbentang sepanjang LM di meja. Haluan Lipat menghadap kamera, jadi kedua sayapnya terlihat seimbang.
const YD=1,YA=.55,YT=1.42,YM=1.74,LM=4.1,PB=-8,B=sumbu(9.6,-1.4,PB)
const LIPAT=[0,1.3,-2.6],diLipat=(a,y,b)=>[LIPAT[0]-b,LIPAT[1]+y,LIPAT[2]+a]
const LS=1.6,TEPI=.86,GANTUNG=[[1.3,.5],[1.96,.5],[2.62,.5],[1.63,.04],[2.29,.04]]
const urut=(n,f)=>Array.from({length:max(0,n)},(_,i)=>f(i))
const diRangka=(i,n)=>[(-.5+(i%(n/2)+.5)/(n/2))*4,i<n/2?3.43:2.73,-2.33]

// Layar tegak yang pendek: benda dan tombolnya direnggangkan supaya tetap bisa disentuh satu per satu.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai,episode}){
  const R=perakit(M),bidik=pembidik(M)
  let v=0,bagian=2,potongan=0,ulurKini=0,kini=0,tokoh=null,lipat=null,rusak=null,utuh=null,layar=null,angin=0
  langitPulang(M,{zenit:'#091335',tengah:'#2c4a88',ufuk:'#8fb0da',bawah:'#121c42',nebula:['#4a6ad6','#37a3bd'],awan:.5,bintang:1.7,biji:38,
    matahari:{putar:-62,angkat:30,warna:'#d3deff',kuat:3.6},pantulTanah:'#46598f',kabut:{warna:'#5877ac',cahaya:'#d6e4ff'},
    planet:[{putar:-6,angkat:12,jari:15,jenis:'batu',warna:['#ccd4ea','#f6f8ff','#97a4ca'],laju:.0008,udara:'#dfe9ff'}]})
  M.aturAir({y:0,pusat:[4,-8],petak:54,dangkal:'#4c7cae',dalam:'#0b1a44',buih:'#e2edff',ombak:.75})

  // Galangan: lantai papan, rel, dudukan, dan lima rusuk atap ------------------------------------------------------
  for(let i=0;i<28;i++)R.pasang(i%5?'kayuTua':'kayu',papan(8.3+.22*sin(i*2.3),.46,.12,{biji:i}),{z:3.2-i*.475,y:YD-.12})
  for(const x of [-3.9,0,3.9])R.pasang('kayuGelap',kotak(.26,.34,13.3,{r:.03}),{x,z:-3.2,y:YD-.46})
  for(let i=0;i<6;i++)for(const x of [-3.9,3.9])R.pasang('kayuGelap',tabung(.19,.17,2.6,{sisi:10}),{x,z:3-i*2.5,y:-1.6})
  for(const x of [-.62,.62])R.pasang('besi',kotak(.1,.1,11.4,{r:.02}),{x,y:YD,z:-4.1})
  for(const a of [.3,-1.35]){R.pasang('kayuGelap',kotak(2.4,.2,.36,{r:.03}),{y:YD+.08,z:LIPAT[2]+a});for(const s of [-1,1])R.pasang('kayuGelap',kotak(.2,1.1,.32,{r:.03}),{x:s*.48,y:YD+.2,z:LIPAT[2]+a,rz:-s*.46})}
  for(const z of [.9,-2,-4.9,-7.8,-10.4])R.pasang('kayuTua',tali(urut(17,i=>[3.5*cos(PI*i/16),YD-.1+5.5*abs(sin(PI*i/16))**.8,z]),{r:.16,sisi:9,ruas:46}))
  for(const a of [26,58,90,122,154])R.pasang('kayuGelap',kotak(.13,.13,12,{r:.02}),{x:3.5*cos(a*rad),y:YD-.1+5.5*sin(a*rad)**.8,z:-4.75})
  R.pasang('kayuGelap',kotak(4.5,.36,.62,{r:.04}),{z:1.5,y:YD})
  p.krat(R,{x:-3.1,z:.4,y:YD,ry:.3});p.tong(R,{x:-3.3,z:-.8,y:YD});p.tong(R,{x:3.2,z:-6.2,y:YD});p.krat(R,{x:3.1,z:-7.3,y:YD,ry:-.3});p.krat(R,{x:-3.1,z:-6.4,y:YD,ry:.2})
  for(let i=0;i<4;i++)R.pasang('kain',cincin(.36-.02*i,.055,{sisi:22,ruas:6}),{x:3.2,z:-1.6,y:YD+.06+i*.09,warna:'#c9b48a'})
  const lentera=[[-2,3.5,-2],[2,3.5,-4.9],[-2,3.5,-7.8]].map(([x,y,z])=>{const q=p.lentera(R,{x,y,z,s:.95,gantung:1.3,nyala:true}),h=buatPendar(M,{jari:1.3,warna:'#ffc47a',kuat:.95});h.position.copy(q);M.adegan.add(h);return h})
  const ujung=B(-2.9,0,.2);p.dermaga(R,{dari:[4,.6],ke:[ujung[0],ujung[2]],y:YD,lebar:1.3,biji:3})

  // Geladak potong: meja berpenggaris, panggung kecil, rangka celah, dan kotak daur ulang -------------------------------
  R.di(B.letak,r=>{
    for(let i=0;i<11;i++)r.pasang(i%4?'kayu':'kayuTua',papan(6.1+.2*sin(i*1.9),.46,.12,{biji:60+i}),{z:2.1-i*.475,y:YD-.12});for(let i=0;i<3;i++)r.pasang('kayuTua',papan(6,.46,.12,{biji:90+i}),{z:2.6+i*.46,y:YA-.12})
    for(const x of [-2.8,2.8]){r.pasang('kayuGelap',kotak(.24,.3,5.6,{r:.03}),{x,y:YD-.42});for(const z of [-2.4,0,2.4])r.pasang('kayuGelap',tabung(.18,.16,2.6,{sisi:10}),{x,z,y:-1.62})}
    r.pasang('kayuGelap',kotak(5.4,YT-YD,1.2,{r:.03}),{z:-1.6,y:YD})
    r.pasang('kayuMuda',kotak(4.75,.1,1.36,{r:.03}),{y:YM-.1});r.pasang('kayuGelap',kotak(4.6,.26,.06,{r:.02}),{y:YM-.36,z:.63})
    for(const x of [-2.15,2.15])for(const z of [-.5,.5])r.pasang('kayuGelap',kotak(.16,YM-YD-.1,.16,{r:.02}),{x,z,y:YD})
    r.pasang('kuningan',kotak(LM+.1,.02,.1,{r:0}),{y:YM,z:.6});for(let i=0;i<=20;i++)r.pasang('kayuGelap',kotak(i%4?.014:.03,.012,i%4?.05:.1,{r:0}),{x:-LM/2+i*LM/20,y:YM+.02,z:.6})
    for(const x of [-2.18,2.18])r.pasang('kayuGelap',kotak(.16,3.2,.16,{r:.02}),{x,z:-2.35,y:YD});for(const y of [2.66,3.36,4.06])r.pasang('kuninganTempa',kotak(4.4,.06,.12,{r:.015}),{y,z:-2.35})
    r.di({x:1.95,z:1.65},q=>{for(const [x,z,l,d] of [[0,-.4,.95,.07],[0,.4,.95,.07],[-.44,0,.07,.8],[.44,0,.07,.8]])q.pasang('kayu',kotak(l,.6,d,{r:.02}),{x,z,y:YD,warna:'#6fae98'});q.pasang('kayuGelap',kotak(.86,.05,.76,{r:0}),{y:YD+.02});q.pasang('kuningan',cincin(.16,.03,{sisi:20,ruas:6}).rotateX(PI/2),{y:YD+.32,z:.45})})
  })
  for(let i=0;i<=5;i++){const n=M.angka.tulisan(String(i),{tinggi:.19,warna:'#ffe9bd',maks:.4});n.position.set(...B(-LM/2+i*LM/5,YM-.23,.67));n.rotation.y=PB*rad;M.adegan.add(n)}
  const lampu=[lampuTiang(M,R,{x:-3.4,y:YD,z:2.2}),lampuTiang(M,R,{x:3.5,y:YD,z:1.6}),(([x,y,z])=>lampuTiang(M,R,{x,y,z}))(B(-2.75,YD,-2.3)),(([x,y,z])=>lampuTiang(M,R,{x,y,z}))(B(2.75,YD,-2.3))]
  p.batuan(R,{x:-6.4,y:-.3,z:-5.5,jumlah:7,sebar:2.2,besar:1.3,biji:8});p.batuan(R,{x:6.2,y:-.3,z:-9.5,jumlah:7,sebar:2.4,besar:1.5,biji:12})
  R.jadi(M.adegan,{nama:'galangan'})
  buatSuluh(M,{di:[-.3,3.5,1.1],warna:'#ffc58a',kuat:15,jarak:10});buatSuluh(M,{di:B(-.2,3.3,1.5),warna:'#ffc58a',kuat:13,jarak:9})
  enamCahaya(M,{selesai,id:episode,letak:urut(6,i=>{const d=58+i*13,a=(-10.5+i*4.2)*rad;return [d*sin(a),-d*cos(a),1.1+i*.05]})});kotaDiUjung(M,{x:36,z:-132,s:1.8,ry:-.2})
  serbukBintang(M,{jumlah:90,luas:[-9,.6,-22,15,7,4],warna:['#dfe8ff','#ffe2b0','#bfe3ff'],besar:.8,kuat:.7})

  // Benda babak -------------------------------------------------------------------------------------------------------
  const film=M.bahan('kain',{warna:'#bcd3ff',pancar:'#6f9cff',terang:.25}),jingga=M.bahan('kain',{warna:'#f0866a',pancar:'#e2553d',terang:.35}),lubang=M.bahan('kayuGelap',{warna:'#2b2740'})
  M.benda.daftarkan('lembar',(r,b)=>{
    const [gosong,total]=String(b.corak).split('/').map(Number),k=LM/total,l=b.panjang*k-.04,g=min(l,gosong*k),a=l-g
    if(a>.03){r.pasang('kain',kotak(a,.05,.94,{r:.012}),{x:a/2-l/2,warna:'#bcd3ff',bahan:{pancar:'#6f9cff',terang:.25}});for(const z of [-.16,.16])r.pasang('kuningan',kotak(a,.008,.014,{r:0}),{x:a/2-l/2,y:.05,z})}
    if(g>.03){r.pasang('kain',kotak(g,.055,.9,{r:.012}),{x:l/2-g/2,warna:'#3a2722'});for(let i=0;i<5;i++)r.pasang('kain',bola(.05+.03*(i%3),{sisi:8,pipih:.25}),{x:l/2-g*(.15+.17*i),y:.045,z:.3*sin(i*2.4),warna:i%2?'#17100e':'#8a5236'})}
    return null
  })
  M.benda.daftarkan('ikatbilah',r=>{
    r.pasang('kain',tabung(.16,.16,.6,{sisi:18,r:.02}).rotateZ(PI/2),{x:.3,y:.16,warna:'#bcd3ff',bahan:{pancar:'#6f9cff',terang:.25}});for(const x of [-.2,.2])r.pasang('kuningan',cincin(.165,.022,{sisi:18,ruas:6}).rotateZ(PI/2),{x,y:.16})
    r.pasang('marmer',kotak(.74,.31,.04,{r:.03}),{y:.03,z:.2,rx:-.25,warna:'#fff4de',bahan:{pancar:'#ffe9bd',terang:.42}})
    return [0,.19,.2,0,-.25,.21,.68]
  })
  const gPotong=B.kelompok(M),gulung=new Mesh(tabung(1,1,.98,{sisi:28}).rotateX(PI/2).translate(0,0,-.49),film),lembaran=new Mesh(kotak(1,.03,.95,{r:0}),film),sisa=new Mesh(kotak(1,.02,.93,{r:0}),jingga)
  for(const m of [gulung,lembaran,sisa]){m.castShadow=m.receiveShadow=true;gPotong.add(m)}
  const garis=deret(M,kotak(.024,.014,.97,{r:0}),M.bahan('lampu',{pancar:'#ff8f5a',warna:'#fff0dc',terang:2}),40,gPotong)
  const celahR=deret(M,kotak(.27,.62,.03,{r:0}),lubang,24,gPotong),bilahR=deret(M,kotak(.23,.6,.06,{r:.01}),film,24,gPotong),salahR=deret(M,kotak(.22,.05,.5,{r:.01}),jingga,24,gPotong)
  const papanB=(l,di,o)=>pelat(M,{l,di,ry:PB,...o})
  const utuhP=papanB(1.4,B(-1.45,YM,-.63),{t:.44,tinggi:.27}),bagianP=papanB(1.3,B(-.45,YA,3),{t:.42,tinggi:.27,warna:'#8fd0ff'}),pisauP=papanB(.95,B(-1.55,4.14,-2.33),{t:.38,tinggi:.25,warna:'#ff9a6a'}),ulurP=papanB(.72,B(0,YM,-.63),{t:.4,tinggi:.26,warna:'#8fd0ff'}),jadiP=papanB(1.6,B(.5,4.14,-2.33),{t:.5,tinggi:.33}),gulungP=papanB(.66,B(-2.02,YM+.66,0),{t:.34,tinggi:.21})
  const sepi=()=>{for(const o of [utuhP,bagianP,pisauP,ulurP,jadiP,gulungP])o.ganti('')}
  const bentang=u=>{const w=max(.001,u*LM/5);ulurKini=u;lembaran.visible=u>.02;lembaran.scale.x=w;lembaran.position.set(-LM/2+w/2,YM+.01,0)}

  // Rangka sayap menempel di badan Lipat, jadi ikut miring kalau berat sebelah.
  const gRangka=new Group(),Q=perakit(M,{ao:false})
  for(const s of [-1,1]){
    for(const a of [-1.38,-.32])Q.pasang('kuninganTempa',kotak(.07,.07,LS+.12,{r:.015}),{x:a,y:.93,z:s*(TEPI+LS/2)})
    for(const b of [TEPI-.04,TEPI+LS+.04])Q.pasang('kuninganTempa',kotak(1.13,.07,.07,{r:.015}),{x:-.85,y:.93,z:s*b})
    Q.pasang('kuningan',tali([[-.1,1.1,s*.5],[-.2,1.02,s*1.4],[-.32,.98,s*(TEPI+LS)]],{r:.025,sisi:6,ruas:14}))
  }
  Q.jadi(gRangka,{nama:'rangka sayap',diam:false})
  // Bagian belakangnya terangkat, jadi celahnya terbaca dari depan.
  gRangka.rotation.z=-.5;gRangka.position.set(-.485,-.04,0)
  const celahS=deret(M,kotak(.98,.02,1,{r:0}),lubang,24,gRangka),bilahS=deret(M,kotak(.98,.06,1,{r:0}),film,24,gRangka),lebihS=deret(M,kotak(.98,.06,1,{r:0}),jingga,12,gRangka)
  const diSayap=(s,i,n,y=.95)=>[-.85,y,s*(TEPI+(i+.5)*LS/n),0,[1,1,LS/n*.86]],miring={}
  function miringkan(n,langsung){
    const a=lipat.akar.rotation.x,b=max(-11,min(11,n*1.7))*rad
    M.gerak.hentikan(miring)
    if(langsung||M.diam){lipat.akar.rotation.x=b;return}
    if(abs(a-b)>.002)M.gerak.dari(.6,k=>{lipat.akar.rotation.x=a+(b-a)*k},{tunda:.55,ease:'halus',atas:miring})
  }

  // Garis lintasan yang hilang, kilau enam menara di sayap baru, dan angin laut -------------------------------------------
  const jalur=[[0,-11.5],[1.1,-17],[1.3,-24],[.2,-32],[-1.2,-41],[-.7,-52],[2.6,-66]].slice(1).map((b,i,q)=>{const r=ruasCahaya(M,{warna:'#ffe2a0',tebal:.07,lebar:1.1});r.letakkan(i?q[i-1]:[0,-11.5],b);r.tumbuh(0);return r}),tumbuh={}
  const kilau=warnaCahaya.map((w,i)=>{const h=buatPendar(M,{jari:.34,warna:w,kuat:0});h.position.set(-.75,1.06,(i<3?1:-1)*(1.05+.5*(i%3)));return h})
  let garisKini=0
  const lintasan=n=>{garisKini=n;jalur.forEach((r,i)=>r.tumbuh(min(1,max(0,n*6-i))));kilau.forEach((h,i)=>{h.material.uniforms.uKuat.value=1.5*min(1,max(0,n*6-i))})}
  const desir=urut(5,i=>{const m=new Mesh(new PlaneGeometry(2.8,.06),M.pendar({warna:'#e4eeff',kuat:0}));m.userData.tanpaPeta=true;m.renderOrder=6;m.rotation.y=.5;M.adegan.add(m);return m})
  M.ambien(t=>{
    desir.forEach((m,i)=>{const f=(t*.16+i*.21)%1;m.position.set(-5.5+11*f,2+.55*i+.15*sin(t+i),-4.2+.55*i);m.material.uniforms.uKuat.value=angin*.8*sin(f*PI)})
    if(layar)layar.scale.z=1+angin*(1.3+.5*sin(t*1.15))
    lentera.forEach((h,i)=>{h.material.uniforms.uKuat.value=.95+.12*sin(t*1.3+i*2)})
  })

  function susun(n){
    kini=n;potongan=0
    const banyak=PERLU[v]
    sepi();gPotong.visible=n!==2;bentang(0);sisa.visible=false;garis.atur([]);salahR.atur([])
    gulung.visible=n<2||n===3;gulung.scale.set(.3,.3,1);gulung.position.set(n<2?-.7:-LM/2-.06,YM+.3,0)
    celahR.atur(urut(banyak,i=>diRangka(i,banyak)));bilahR.atur(n>3&&n<6?urut(banyak,i=>diRangka(i,banyak)):[])
    rusak.g.visible=n<5;gRangka.visible=n===5;utuh.g.visible=n>5;angin=n>5?1:0
    miringkan(0,true);lintasan(n>7?1:0)
  }

  const babak={
    'E38/pisah':({varian})=>{
      v=varian
      return {
        kamera:{putar:PB,tegak:{angkat:27},rebah:{angkat:22},titik:[B(-2.4,YA,3.4),B(2.4,YA,3.4),B(0,3,-1.5)]},
        wadah:{meja:{slot:(i,r,id)=>{const [n,k]=id?id.slice(5).split('-').map(Number):[bagian,min(bagian,i+1)];return B(-LM/2+(k-.5)*LM/n,YM+.01,0,0)},jarak:[.5,.9],soket:false},daur:{slot:i=>B(1.95+.05*(i%2),YD+.3+.07*i,1.65,12*i),skala:.3,jarak:[.8,.7],soket:false}},
        alat:{lipat:{di:B(-1.7,YA,2.9),ry:PB,skala:.95}},
        pasang(){
          gPotong.visible=false
          return {tampil(r,{baca:b}){bagian=b.bagian;utuhP.ganti(b.utuh.join('/')+' utuh');bagianP.ganti(b.bagian+' bagian');return 0},lepas:sepi}
        }
      }
    },
    'E38/potong':({varian})=>{
      v=varian
      return {
        kamera:{putar:PB,tegak:{angkat:25},rebah:{angkat:20},titik:[B(-2.4,YA,3.4),B(2.4,YA,3.4),B(-2,4.6,-2.35),B(2,4.6,-2.35)]},
        alat:{pisau:{di:B(pendek()?-2.15:-1.95,YA,2.9),ry:PB,skala:.95},ulur:{di:B(pendek()?-.15:-.42,YA+.1,3),ry:PB,panjang:1.2},potong:{di:B(pendek()?.98:.72,YA,3),ry:PB,warna:'#e2553d'},satukan:{di:B(pendek()?1.72:1.42,YA,3),ry:PB,warna:'#3f83cf',skala:.82}},
        pasang(){
          gPotong.visible=true
          return {lepas:sepi,tampil(r,{awal,baca:b}){
            const q=b.satuan,dari=ulurKini,potong=b.hasil.length>potongan,besar=.13+.17*sqrt(max(0,b.gulungan-b.ulur)/b.total),w=(b.ulur*q-(b.garis.at(-1)||0))/q*LM/5
            const tunjuk=()=>{garis.atur(b.garis.map(g=>[-LM/2+g/q*LM/5,YM+.045,0]));sisa.visible=w>.01;sisa.scale.x=max(.001,w);sisa.position.set(-LM/2+b.ulur*LM/5-w/2,YM+.045,0)}
            potongan=b.hasil.length;gulung.visible=b.gulungan>b.ulur;gulung.scale.set(besar,besar,1);gulung.position.set(-LM/2-.06,YM+besar,0)
            M.gerak.hentikan(lembaran);garis.atur([]);sisa.visible=false
            if(awal||potong){bentang(b.ulur);tunjuk()}else M.gerak.dari(.3,k=>bentang(dari+(b.ulur-dari)*k),{atas:lembaran}).then(ya=>{if(ya)tunjuk()})
            bilahR.ganti(urut(min(b.jadi,b.perlu),i=>diRangka(i,b.perlu)),{langsung:awal,detik:.7})
            salahR.ganti(urut(min(24,b.salahUkuran+b.potonganKecil.length),i=>[1.95+.07*sin(i*2),YD+.1+.055*i,1.65,i*35]),{langsung:awal})
            pisauP.ganti(`${b.pisau}/${q} m`);ulurP.ganti(b.ulur?b.ulur+' m':'');ulurP.g.position.set(...B(-LM/2+b.ulur*LM/5,YM,-.63));jadiP.ganti(`${b.jadi} / ${b.perlu}`);gulungP.ganti(b.gulungan>b.ulur?b.gulungan-b.ulur+' m':'')
            if(potong&&!awal){M.bunyi?.('letak');M.percik(gulung.getWorldPosition(gulung.position.clone()),{jumlah:10})}
            return awal?0:potong?.8:.34
          }}
        }
      }
    },
    'E38/pasang':({varian})=>{
      v=varian
      const gantung=s=>({slot:GANTUNG.map(([b,y])=>[...diLipat(.15,y,s*b),0]),jarak:[.62,.42],soket:false})
      return {
        kamera:{tegak:{angkat:21},rebah:{angkat:16},titik:[[-2.6,YD,1.95],[2.6,YD,1.95],[-2.6,3.2,-3.4],[2.6,3.2,-3.4],[0,4.4,-2.8]]},
        wadah:{rak:{slot:urut(5,i=>[-1.76+.88*i,YD+.36,1.5]),jarak:[.8,.6],soket:false},kiri:gantung(1),kanan:gantung(-1)},
        pasang(P){
          rusak.g.visible=utuh.g.visible=false;gRangka.visible=true;bilahR.atur([])
          P.ikut('kiri',lipat.badan);P.ikut('kanan',lipat.badan);menempel(P,Object.keys(P.s.b))
          return {tampil(r,{awal,baca:b}){
            const n=b.penuh
            celahS.atur([1,-1].flatMap(s=>urut(n,i=>diSayap(s,i,n,.93))))
            bilahS.ganti([...urut(min(n,b.kiri),i=>diSayap(1,i,n)),...urut(min(n,b.kanan),i=>diSayap(-1,i,n))],{langsung:awal})
            lebihS.ganti([...urut(min(6,b.kiri-n),i=>diSayap(1,n+i,n,.98)),...urut(min(6,b.kanan-n),i=>diSayap(-1,n+i,n,.98))],{langsung:awal})
            miringkan(b.miring,awal)
            return awal?0:1.2
          }}
        }
      }
    }
  }

  const adegan={
    'E38/buka:0'(){bidik([[-3.1,YD,-1],[-.1,YD,-1],[-1.6,3.3,-3.6]],{putar:-12,angkat:19},[6,0])},
    'E38/buka:1'(){bidik([[-1.3,1.1,-1],[1.3,1.1,-1],[0,3.3,-1.8]],{putar:32,angkat:8},[-8,0])},
    'E38/buka:2'(){bidik([B(-2.4,YD,.6),B(2.4,YD,.6),B(0,4.2,-2)],{putar:PB,angkat:17},[6,0])},
    'E38/buka:3'(){bidik([[-2.4,YD,-.6],[2.4,YD,-.6],[0,5,-3]],{angkat:9},[0,3])},
    async 'E38/pasang:beres'(){
      const y=lipat.akar.position.y
      M.bunyi?.('layar');await M.gerak.dari(1.4,k=>{lipat.akar.position.y=y+.34*sin(k*PI)},{ease:'sinus',atas:miring})
    },
    'E38/tutup:0'(){
      M.gerak.dari(3,k=>lintasan(k),{ease:'halus',atas:tumbuh}).then(ya=>{if(ya===false&&garisKini<1)lintasan(1)})
      bidik([[-2.7,YD,-2],[2.7,YD,-2],[0,3.6,-14]],{angkat:17},[0,2],12)
    },
    'E38/tutup:1'(){bidik.pada(tokoh.tera,.95,1.9,[-7,0],{putar:-22,angkat:8})},
    'E38/tutup:2'(){bidik([[-2.4,YD,-1.2],[2.4,YD,-1.2],[0,4.3,-2.6]],{putar:22,angkat:8},[-10,0])}
  }

  const lipatDi=[...LIPAT,-90]
  return {
    rona:'malam',pasca:{pajanan:1.22,vinyet:.32,mekar:.2},suasana:'malam',lantai:'kayu',
    tanah(x,z){
      if(abs(x)<4.15&&z<3.4&&z>-10)return YD
      const [a,b]=B.balik(x,z)
      if(abs(a)<3.05&&b<3.75&&b>-2.9)return b>2.34?YA:b<-1&&b>-2.2&&abs(a)<2.7?YT:YD
      return x>4&&x<7&&abs(z-.2)<.9?YD:-9
    },
    titik:{
      sayap:{di:[-1.8,YD,-.7],hadap:28,tera:[1.8,YD,-.7,-28],lipat:lipatDi,lipatJauh:true,nama:'galangan',lantai:'kayu',kamera:{angkat:13,titik:[[-2.5,YD,-1],[2.5,YD,-1],[0,3.8,-2.6]],jelajah:{tegak:{putar:-24,angkat:20},rebah:{putar:-20,angkat:16}}},
        tanda:{titik:[[-2.8,YD,-2],[2.8,YD,-2],[0,5,-2.8]],putar:13,angkat:12,rebah:{putar:13,angkat:9}}},
      meja:{di:B(-1.3,YT,-1.55),hadap:PB+8,tera:B(1.3,YT,-1.55,-8),lipat:lipatDi,lipatJauh:true,nama:'meja potong',lantai:'kayu',kamera:{putar:PB,angkat:18,jelajah:{tegak:{putar:-24,angkat:20},rebah:{putar:-20,angkat:16}}}}
    },
    jalan:[['sayap','meja',[[-1.3,YD,.3],[1.4,YD,.45],[3.8,YD,.6],[ujung[0],YD,ujung[2]],B(-2.6,YD,-.5),B(-2.5,YT,-1.5)]]],
    peran:{},babak,adegan,
    sentuhan:[...lampu.map(l=>({di:l.g.position,jari:.55,bunyi:'nyala',saat(){l.denyut(1)}})),{di:[-3.3,1.6,-.8],jari:.6,bunyi:'ketuk',saat(){M.percik([-3.3,1.9,-.8],{jumlah:8,jenis:'debu'})}}],
    siap(x){
      tokoh=x.tokoh;lipat=tokoh.lipat;lipat.akar.rotation.order='YXZ'
      rusak=sayapLipat(M,lipat,{robek:true,buka:1});utuh=sayapLipat(M,lipat,{buka:1});lipat.badan.add(gRangka,...kilau)
      layar=lipat.badan.children.find(o=>o.isGroup&&abs(o.position.x+.16)<.01&&abs(o.position.y-.75)<.01)
      susun(0)
    },
    tata({varian,langkah}){v=varian%3;susun(langkah)},
    tuntas(k,{langsung}){const n={'E38/pisah':3,'E38/potong':4,'E38/pasang':6}[k];susun(langsung?max(n,kini):n)}
  }
}
