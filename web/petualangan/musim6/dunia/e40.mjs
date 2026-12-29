// E40 · Stasiun daya. Planet gelap menutupi langit dan matahari hanya menyisakan tepinya yang tipis.
// Tangki Lipat berdiri di depan tandon raksasa. Dari ruang mesin tembaga di sebelahnya, suar darurat terlihat langsung.
import {CylinderGeometry,Group,Mesh} from '../../mesin/tiga.mjs'
import {perakit,kotak,bola,tabung,bubut,tali,cincin,gerigi} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {langitPulang,enamCahaya,kotaDiUjung,kapalPengangkut,sayapLipat,sumbu,pelat,pembidik,deret,lampuTiang,tandon} from '../dunia.mjs'
import naskah from '../e40.mjs'

const {PI,sin,cos,max,min,abs}=Math,rad=PI/180
const soal=id=>naskah.alur.find(l=>l.id===id).soal,awal=(id,v)=>soal(id).baca(soal(id).awal(v))
const DATA=[0,1,2].map(v=>({...soal('tangki').param({v}),terisi:awal('suar',v).terisi}))
const YD=.6,TZ=-2,Y0=1.2,TT=4.5,B=sumbu(10,-.8),Y1=1.5
const KU=DATA.map(d=>(TT-.1)/d.pita[1]),KS=DATA.map(d=>3/d.penuh)
const urut=(n,f)=>Array.from({length:max(0,n)},(_,i)=>f(i))

// Layar tegak yang pendek: benda dan tombolnya direnggangkan supaya tetap bisa disentuh satu per satu.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai,episode}){
  const R=perakit(M),bidik=pembidik(M)
  let v=0,kini=0,tokoh=null
  langitPulang(M,{zenit:'#04161f',tengah:'#11505e',ufuk:'#a6ece0',bawah:'#0a2630',lebarUfuk:.1,nebula:['#1f8f8a','#2c5f9a'],awan:.5,bintang:1.2,biji:40,
    matahari:{putar:9,angkat:1.6,warna:'#ffe9c4',kuat:2.6},cahayaLangit:1.5,pantulTanah:'#2f6f78',kabut:{jauh:.005,rendah:.01,warna:'#2f7480',cahaya:'#8fc9c6'},
    planet:[{putar:2,angkat:17,jari:50,jenis:'samudra',warna:['#0d3a48','#14606c','#071f2a'],laju:.001,udara:'#8ff5e8'}]})
  M.aturAir({y:0,pusat:[4,-10],petak:56,dangkal:'#2f8f96',dalam:'#06222c',buih:'#cff8f0',ombak:.45})
  const suar=tandon(R,{x:3,z:-30})

  // Geladak pelat besi dan tangki Lipat -----------------------------------------------------------------------------------
  const lantai=(r,kolom,baris,x0,z0)=>{for(let i=0;i<kolom;i++)for(let j=0;j<baris;j++)r.pasang('besi',kotak(1.1,.1,1.04,{r:.02}),{x:x0+i*1.15,z:z0-j*1.09,y:YD-.1,warna:(i+j)%2?'#7d9a9e':'#66868c'})}
  lantai(R,7,6,-3.45,1.5)
  R.pasang('kuninganTempa',kotak(8.2,.3,.16,{r:.03}),{z:2.08,y:YD-.3});R.pasang('kuninganTempa',kotak(8.2,.3,.16,{r:.03}),{z:-4.55,y:YD-.3});for(const x of [-4,4]){R.pasang('kuninganTempa',kotak(.16,.3,6.7,{r:.03}),{x,z:-1.2,y:YD-.3});for(const z of [-4.3,-1.2,1.9])R.pasang('besi',tabung(.2,.2,2.4,{sisi:12}),{x,z,y:-1.8})}
  R.pasang('besi',kotak(5.2,.16,1.0,{r:.03}),{z:2.65,y:.06,warna:'#66868c'})
  R.pasang('tembaga',bubut([[0,0],[1.3,0],[1.25,.2],[1.02,.36],[1,.62],[0,.62]],{sisi:40}),{z:TZ,y:YD-.02});R.pasang('kaca',tabung(.86,.86,TT,{sisi:40}),{z:TZ,y:Y0});R.pasang('tembaga',bubut([[.98,0],[1,.16],[.86,.3],[.5,.72],[.13,.86],[.13,1.3],[0,1.3]],{sisi:40}),{z:TZ,y:Y0+TT})
  for(const a of [60,120])R.pasang('tembaga',tabung(.06,.06,TT+.1,{sisi:9}),{x:.95*cos(a*rad),z:TZ-.95*sin(a*rad),y:Y0-.03})
  R.pasang('tembaga',tali([[.4,Y0+TT+.6,TZ-.3],[1.6,Y0+TT+.3,-3.4],[2.1,3.4,-4.2],[2.1,YD,-4.2]],{r:.12,sisi:10,ruas:36}));R.pasang('tembaga',tali([[-.8,1.0,TZ-.6],[-1.4,.95,-3.6],[-1.3,.8,-4.7],[-1.2,.5,-5.6]],{r:.11,sisi:10,ruas:26}))
  R.pasang('kuninganTempa',kotak(.1,TT,.1,{r:.02}),{x:1.08,z:TZ+.55,y:Y0});R.pasang('kayuGelap',kotak(4.5,.46,.6,{r:.04}),{z:1.25,y:YD});R.pasang('kuningan',kotak(4.54,.05,.64,{r:.01}),{z:1.25,y:YD+.46})
  R.di({x:3.2,z:.5,ry:-.35},r=>{r.pasang('kayuGelap',kotak(.9,.9,.6,{r:.04}),{y:YD});r.pasang('tembaga',kotak(.76,.56,.44,{r:.05}),{y:YD+.92});r.pasang('kuningan',cincin(.17,.03,{sisi:22,ruas:6}).rotateX(PI/2),{x:-.16,y:YD+1.2,z:.23});r.pasang('besi',tabung(.02,.03,1.5,{sisi:6}),{x:.28,y:YD+1.48})})
  const radio=buatPendar(M,{jari:.55,warna:'#ff9a5c',kuat:.3});radio.position.set(3.15,YD+1.2,.78);M.adegan.add(radio)
  const lampu=[[-3.6,1.6],[3.6,-3.9],[-3.6,-3.9]].map(([x,z])=>lampuTiang(M,R,{x,y:YD,z}))
  const lampuBahan=(warna,terang=1.6)=>M.bahan('lampu',{pancar:warna,warna:'#ffffff',terang}),balok=(l,t,d,bahan)=>{const m=new Mesh(kotak(l,t,d,{r:0}),bahan);M.adegan.add(m);return m}
  const cahaya=M.bahan('lampu',{pancar:'#ffae34',warna:'#ffe3a4',terang:1.15}),cair=new Mesh(tabung(.76,.76,1,{sisi:36}),cahaya);cair.position.set(0,Y0,TZ);M.adegan.add(cair)
  // Pita persen lentur di kiri, tongkat ukur unit di kanan. Skala unitnya tetap, pitanya yang merenggang.
  const pitaA=deret(M,kotak(.22,1,.05,{r:0}),M.bahan('kain',{warna:'#2fa79b',pancar:'#2fa79b',terang:.3}),5),pitaB=deret(M,kotak(.22,1,.05,{r:0}),M.bahan('kain',{warna:'#f3ead2',pancar:'#ffe9bd',terang:.25}),5)
  const garisP=balok(2.2,.035,.03,lampuBahan('#35e0c8')),garisS=balok(2.2,.035,.03,lampuBahan('#ffc24d')),garisU=balok(.62,.04,.04,lampuBahan('#ff8a5a'))
  garisP.position.set(-.12,0,TZ+.93);garisS.position.set(-.12,0,TZ+.93);garisU.position.set(1.05,0,TZ+.93)
  const tik=deret(M,kotak(.12,.016,.03,{r:0}),M.bahan('marmer',{warna:'#fff4de'}),40),tik5=deret(M,kotak(.22,.03,.03,{r:0}),M.bahan('marmer',{warna:'#fff4de'}),10)
  const angka=urut(8,i=>{const n=M.angka.tulisan(String(i*50),{tinggi:.19,warna:'#fff1cf',maks:.5});n.position.set(1.4,0,TZ+.62);M.adegan.add(n);return n})
  // Angka pada kapsul dan sel harus terbaca di telepon, jadi pelatnya selebar badannya.
  M.benda.daftarkan('kapsul',r=>{
    r.pasang('kuninganTempa',tabung(.2,.23,.1,{sisi:20,r:.03}));r.pasang('cat',tabung(.2,.2,.42,{sisi:22,r:.05}),{y:.08,warna:'#ffc94a',bahan:{pancar:'#ffab2e',terang:.55}});r.pasang('kuningan',tabung(.21,.12,.12,{sisi:20,r:.03}),{y:.48})
    r.pasang('marmer',kotak(.44,.32,.04,{r:.05}),{y:.12,z:.225,warna:'#fff4de',bahan:{pancar:'#ffe9bd',terang:.4}});return [0,.28,.255,0,0,.27,.38]
  })
  M.benda.daftarkan('sel',r=>{
    for(const y of [0,.36])r.pasang('kuningan',tabung(.15,.15,.07,{sisi:18,r:.02}),{y});r.pasang('cat',tabung(.13,.13,.32,{sisi:18,r:.02}),{y:.05,warna:'#ffc94a',bahan:{pancar:'#ffab2e',terang:.55}});r.pasang('kuningan',tabung(.05,.05,.05,{sisi:10}),{y:.43})
    r.pasang('marmer',kotak(.32,.22,.03,{r:.04}),{y:.145,z:.135,warna:'#fff4de',bahan:{pancar:'#ffe9bd',terang:.4}});return [0,.255,.16,0,0,.2,.28]
  })
  const persenP=pelat(M,{terang:.5,l:.74,t:.32,tinggi:.22,warna:'#35e0c8'}),sasaranP=pelat(M,{terang:.5,l:.74,t:.32,tinggi:.22,warna:'#ffc24d'}),penuhP=pelat(M,{terang:.5,l:.82,t:.32,tinggi:.22}),isiP=pelat(M,{terang:.5,l:1.0,t:.34,tinggi:.23,warna:'#ff8a5a'})
  const tangki={puncak:100,isi:90,g:{}}
  function gambarTangki(puncak,isi){
    const k=KU[v],h=puncak*k/10,d=DATA[v],z=TZ+.7
    tangki.puncak=puncak;tangki.isi=isi;cair.scale.y=max(.02,isi*k)
    pitaA.atur(urut(5,i=>[-1.24,Y0+2*i*h,z,0,[1,h*.97,1]]));pitaB.atur(urut(5,i=>[-1.24,Y0+(2*i+1)*h,z,0,[1,h*.97,1]]))
    garisP.position.y=Y0+d.persen/10*h;garisS.position.y=Y0+8*h;garisU.position.y=Y0+isi*k
    persenP.g.position.set(-1.8,garisP.position.y-.15,z);sasaranP.g.position.set(-1.8,garisS.position.y-.15,z);penuhP.g.position.set(-1.8,Y0+10*h-.15,z);isiP.g.position.set(1.98,garisU.position.y-.16,z+.1)
  }
  function ukuran(){const k=KU[v],n=DATA[v].pita[1];tik.atur(urut(n/10+1,i=>[1.08,Y0+i*10*k,TZ+.62]));tik5.atur(urut(n/50+1,i=>[1.1,Y0+i*50*k,TZ+.63]));angka.forEach((a,i)=>{a.visible=i*50<=n;a.position.y=Y0+i*50*k})}

  // Ruang mesin: rusuk tembaga, roda gigi, kolom daya, dan tabung suar ----------------------------------------------------------
  p.dermaga(R,{dari:[4,-.7],ke:[7.1,-1],y:YD,lebar:1.5,biji:4})
  R.di(B.letak,r=>{
    lantai(r,5,6,-2.3,2.2)
    for(const z of [.9,-1.5,-3.9])r.pasang('tembaga',tali(urut(15,i=>[3.05*cos(PI*i/14),YD+4.9*abs(sin(PI*i/14))**.7,z]),{r:.17,sisi:10,ruas:40}))
    for(const a of [48,90,132])r.pasang('tembaga',tabung(.09,.09,4.8,{sisi:9}).rotateX(PI/2),{x:3.05*cos(a*rad),y:YD+4.9*sin(a*rad)**.7,z:-3.9})
    for(const [x,z,d] of [[-3.05,-3.1,1.8],[3.05,-1.6,4.8]]){r.pasang('tembaga',kotak(.12,2.7,d,{r:.03}),{x,z,y:YD,warna:'#b0785a'});for(let i=0;i<d*2.4;i++)for(const y of [.35,2.4])r.pasang('kuningan',bola(.045,{sisi:7}),{x:x-Math.sign(x)*.07,y:YD+y,z:z-d/2+.2+i*.4})}
    for(const s of [-1,1])r.pasang('tembaga',tali([[s*2.7,YD,-3.9],[s*2.7,2.4,-3.9],[s*2.3,3.2,-3.9],[s*2.3,5,-3.9]],{r:.11,sisi:10,ruas:26}))
    r.pasang('kuninganTempa',kotak(6,.12,.12,{r:.02}),{z:-3.9,y:YD+.75});for(const x of [-2,-1,0,1,2])r.pasang('kuninganTempa',tabung(.03,.03,.75,{sisi:6}),{x,z:-3.9,y:YD})
    for(const [x,w] of [[-1.33,'#3a4c50'],[1.34,'#2f8f88']]){r.pasang('kayuGelap',kotak(1.96,.55,.58,{r:.04}),{x,z:.9,y:YD});r.pasang('kayuGelap',kotak(1.96,.15,.58,{r:.03}),{x,z:1.5,y:YD});r.pasang('cat',kotak(1.86,.02,.5,{r:0}),{x,z:.9,y:YD+.55,warna:w});r.pasang('cat',kotak(1.86,.02,.5,{r:0}),{x,z:1.5,y:YD+.15,warna:w})}
    for(const [x,q,t] of [[-2,.27,3.04],[1.95,.26,2.3]]){r.pasang('tembaga',bubut([[0,0],[.42,0],[.4,.7],[.3,.9],[0,.9]],{sisi:24}),{x,z:-1.2,y:YD});r.pasang('kaca',tabung(q,q,t,{sisi:24}),{x,z:-1.2,y:Y1});r.pasang('tembaga',bubut([[.32,0],[.32,.12],[.1,.3],[0,.3]],{sisi:24}),{x,z:-1.2,y:Y1+t})}
  })
  lampu.push(...[B(-2.6,YD,2.4),B(2.75,YD,2.4)].map(([x,y,z])=>lampuTiang(M,R,{x,y,z,s:.7})))
  R.jadi(M.adegan,{nama:'stasiun daya'})
  const giri=[[-2.6,3.9,.62,15,1],[2.62,3.6,.7,17,-.88]].map(([x,y,j,n,s])=>{const m=new Mesh(gerigi(n,j,.14),M.bahan('kuningan'));m.position.set(...B(x,y,-3.7));m.castShadow=true;M.adegan.add(m);return [m,s]})
  const kolom=new Mesh(tabung(.21,.21,1,{sisi:24}),cahaya),isiSuar=new Mesh(tabung(.2,.2,1,{sisi:24}),cahaya);kolom.position.set(...B(-2,Y1,-1.2));isiSuar.position.set(...B(1.95,Y1,-1.2));M.adegan.add(kolom,isiSuar)
  const pitaS=deret(M,kotak(.24,1,.06,{r:0}),M.bahan('kain',{warna:'#f3ead2',pancar:'#ffe9bd',terang:.25}),3),seperempat=balok(.26,1,.07,M.bahan('kain',{warna:'#ffb63a',pancar:'#ffae34',terang:.7})),sinar=balok(2.5,.045,.04,lampuBahan('#ffc24d'))
  seperempat.position.set(...B(-.82,Y1,-1.2));sinar.position.set(...B(.45,Y1,-.95))
  const kapasitasP=pelat(M,{terang:.5,l:1.14,t:.42,tinggi:.29}),terisiP=pelat(M,{terang:.5,l:1.14,t:.42,tinggi:.29,warna:'#ff8a5a'}),bagianP=pelat(M,{terang:.5,l:.8,t:.4,tinggi:.28,warna:'#ffc24d'}),keSuarP=pelat(M,{terang:.5,l:1.14,t:.42,tinggi:.29,warna:'#35e0c8',di:B(1.42,Y1+2.66,-1.1)})
  const daya={sisa:120,suar:0,dasar:150,g:{}}
  function gambarDaya(sisa,ke,dasar){
    const k=KS[v],q=dasar*k/4,d=DATA[v]
    daya.sisa=sisa;daya.suar=ke;daya.dasar=dasar;kolom.scale.y=max(.01,sisa*k);isiSuar.scale.y=max(.01,ke*k)
    seperempat.scale.y=q*.97;pitaS.atur(urut(3,i=>B(-.82,Y1+(i+1)*q,-1.2,0).concat([[1,q*.96,1]])));sinar.position.y=Y1+q-.02
    kapasitasP.g.position.set(...B(-.1,Y1+d.penuh*k-.21,-1.05));terisiP.g.position.set(...B(-.1,Y1+d.terisi*k-.21,-1.05));bagianP.g.position.set(...B(-.33,Y1+q/2-.16,-1.05))
  }

  // Suar darurat di menara, dan lentera kapal pengangkut yang baru terlihat di akhir --------------------------------------------
  const pendarSuar=buatPendar(M,{jari:5,warna:'#ffe0a0',kuat:0});pendarSuar.position.copy(suar);M.adegan.add(pendarSuar)
  const berkas=[0,PI].map(a=>{const m=new Mesh(new CylinderGeometry(1.9,.14,22,16,1,true).translate(0,11,0).rotateZ(-PI/2),M.pendar({warna:'#ffe6b0',kuat:0,pola:'kerucut'}));m.position.copy(suar);m.userData={tanpaPeta:true,a};m.renderOrder=7;M.adegan.add(m);return m}),nyala={n:0}
  function nyalakan(n,detik=0){const a=nyala.n,di=x=>{nyala.n=x;pendarSuar.material.uniforms.uKuat.value=2.1*x;for(const m of berkas){m.visible=x>.02;m.material.uniforms.uKuat.value=.62*x}};M.gerak.hentikan(nyala);if(!detik||M.diam)di(n);else M.gerak.dari(detik,k=>di(a+(n-a)*k),{ease:'halus',atas:nyala})}
  const jauh=new Group(),kj=perakit(M,{ao:false}),lj=kapalPengangkut(kj,{nyala:true}),hj=buatPendar(M,{jari:3,warna:'#ffc47a',kuat:1.3});kj.jadi(jauh,{nama:'kapal jauh',diam:false,bayang:false});hj.position.copy(lj);jauh.add(hj);jauh.position.set(-7.5,0,-52);jauh.rotation.y=.3;M.adegan.add(jauh)
  enamCahaya(M,{selesai,id:episode,letak:urut(6,i=>{const d=62+i*12,a=(-12+i*4.6)*rad;return [d*sin(a),-d*cos(a),1.05+i*.05]})});kotaDiUjung(M,{x:44,z:-124,s:2,ry:-.2})
  buatSuluh(M,{di:[-.2,3.6,1.4],warna:'#ffc58a',kuat:15,jarak:10});buatSuluh(M,{di:B(-.1,3.8,1.2),warna:'#ffb877',kuat:17,jarak:10})
  serbukBintang(M,{jumlah:90,luas:[-8,.5,-20,15,7,4],warna:['#c8fff4','#ffe6b8','#cfe6ff'],besar:.8,kuat:.7})
  let siaran=0
  M.ambien(t=>{
    for(const [m,s] of giri)m.rotation.z=t*.3*s
    for(const m of berkas)m.rotation.y=m.userData.a+t*.22
    radio.material.uniforms.uKuat.value=.3+siaran*(.7+.6*sin(t*2.4))
    hj.material.uniforms.uKuat.value=1.3+.25*sin(t*1.1)
  })

  const sepi=()=>{for(const o of [persenP,sasaranP,penuhP,isiP,kapasitasP,terisiP,bagianP,keSuarP])o.ganti('')}
  function susun(n){
    const d=DATA[v],isi=n>1?d.penuh*.8:d.ada,s=soal('suar').awal(v),b=soal('suar').baca(s),dipakai=n>3?d.terisi*.25:0
    kini=n;sepi();ukuran();gambarTangki(n>1?d.penuh:d.pita[0],isi);gambarDaya(d.terisi-dipakai,dipakai,n>3?d.terisi:b.dasar)
    nyalakan(n>3?1:0);jauh.visible=n>5;siaran=n>5?1:0
  }
  const babak={
    'E40/tangki':({varian})=>{
      v=varian
      return {
        kamera:{tegak:{angkat:14},rebah:{angkat:10},titik:[[-2.4,.1,2.4],[2.4,.1,2.4],...pendek()?[[0,0,3.5]]:[],[-2.3,Y0+TT+.5,TZ],[2.3,Y0+TT+.5,TZ]]},
        wadah:{rak:{slot:urut(DATA[v].kapsul.length,i=>[(i-(DATA[v].kapsul.length-1)/2)*.74,YD+.51,1.25]),jarak:[.7,.6],soket:false},tangki:{slot:i=>[-.62+.25*i,Y0+.02,TZ+1.12],skala:.4,jarak:[1.4,1.4],soket:false}},
        alat:{puncak:{di:[0,.22,2.6],panjang:2.2}},
        pasang(){
          ukuran()
          return {lepas:sepi,tampil(r,{awal,baca:b}){
            const [a,c]=[tangki.puncak,tangki.isi],ubah=a!==b.puncak||c!==b.isi
            persenP.ganti(b.persen+'%').warnai(b.cocok?'#5fe39a':'#35e0c8');sasaranP.ganti('80%');penuhP.ganti('100%');isiP.ganti(b.isi+' unit')
            M.gerak.hentikan(tangki.g)
            if(awal||!ubah||M.diam){gambarTangki(b.puncak,b.isi);return 0}
            M.gerak.dari(.42,k=>gambarTangki(a+(b.puncak-a)*k,c+(b.isi-c)*k),{ease:'halus',atas:tangki.g})
            return .45
          }}
        }
      }
    },
    'E40/suar':({varian})=>{
      v=varian
      const rak=x=>({slot:urut(6,i=>B(x+.62*(i%3-1),i<3?YD+.57:YD+.17,i<3?.9:1.5)),jarak:[.58,.5],skala:1.45,soket:false})
      return {
        kamera:{tegak:{angkat:16},rebah:{angkat:12},titik:[B(-2.4,YD,2),B(2.4,YD,2),B(-2.4,4.9,-1.2),B(2.4,4.9,-1.2)]},
        wadah:{tangki:rak(-1.33),suar:rak(1.34)},
        alat:{kait:{di:B(.01,YD,1.55),skala:.9}},
        pasang:()=>({lepas:sepi,tampil(r,{awal,baca:b}){
          const a=daya.sisa,c=daya.suar,d=daya.dasar,ubah=a!==b.tersisa||d!==b.dasar
          kapasitasP.ganti(b.penuh+' unit');terisiP.ganti(b.terisi+' unit');bagianP.ganti('25%');keSuarP.ganti(b.keSuar+' unit').warnai(b.silau?'#ff7a5c':b.nyala>=100?'#5fe39a':'#35e0c8')
          nyalakan(b.silau?1.25:min(1,b.nyala/100),awal?0:.7);M.gerak.hentikan(daya.g)
          if(awal||!ubah||M.diam){gambarDaya(b.tersisa,b.keSuar,b.dasar);return 0}
          M.gerak.dari(.5,k=>gambarDaya(a+(b.tersisa-a)*k,c+(b.keSuar-c)*k,d+(b.dasar-d)*k),{ease:'halus',atas:daya.g})
          return .55
        }})
      }
    }
  }
  const adegan={
    'E40/buka:0'(){bidik([[-2.8,YD,-1.6],[2.8,YD,-1.6],[.4,9,-9]],{angkat:7},[-5,2])},
    'E40/buka:1'(){bidik.pada(tokoh.lipat,2.4,2.8,[-7,0],{putar:16,angkat:8})},
    'E40/buka:2'(){bidik([[-2.6,YD,-.4],[2.6,YD,-.4],[0,4.4,-2]],{putar:-8,angkat:8},[7,0])},
    'E40/suar:beres':async()=>{M.bunyi?.('nyala');bidik([B(-3.1,YD,-3.4),B(3.1,YD,-3.4),B(-.4,8,-9)],{putar:3,angkat:5});await M.gerak.jeda(1.6)},
    'E40/tutup:0'(){jauh.visible=true;siaran=1;bidik([[-3.6,YD,-3.4],[2.6,YD,-3.4],[-1.6,5.4,-9]],{putar:6,angkat:6},[-4,0])},
    'E40/tutup:1'(){bidik.pada(tokoh.kila,1,1.9,[6,0],{putar:-14})},
    'E40/tutup:2'(){bidik.pada(tokoh.lipat,2.4,2.8,[7,0],{putar:-12,angkat:8})},
    'E40/tutup:3'(){bidik.pada(tokoh.tera,1,1.9,[-6,0],{putar:16})}
  }
  const lipatDi=[-1.1,0,-6.2,0],dek={lipat:lipatDi,lipatJauh:true,lantai:'logam'}
  return {
    rona:'malam',pasca:{pajanan:1.14,vinyet:.34,mekar:.22},suasana:'orbit',lantai:'logam',
    tanah(x,z){const [a,b]=B.balik(x,z);return abs(x)<4&&z<2.1&&z>-4.6||abs(a)<2.9&&b<2.7&&b>-4.1||x>3.9&&x<7.3&&abs(z+.85)<.8?YD:-9},
    titik:{
      stasiun:{di:[-2,YD,-.3],hadap:16,tera:[2,YD,-.3,-16],...dek,nama:'stasiun daya',kamera:{angkat:11,titik:[[-2.6,YD,-.4],[2.6,YD,-.4],[0,5,TZ]],jelajah:{tegak:{putar:12,angkat:20},rebah:{putar:10,angkat:16}}}},
      mesin:{di:B(.15,YD,-2.5),hadap:4,tera:B(1.12,YD,-2.5,-10),...dek,nama:'ruang mesin',kamera:{angkat:11,titik:[B(-2.5,YD,-1),B(2.5,YD,-1),B(0,4.6,-2.5)],jelajah:{tegak:{putar:-20,angkat:20},rebah:{putar:-16,angkat:16}}},
        tanda:{titik:[B(-3.1,YD,-4.4),B(3.1,YD,-4.4),B(-.5,8.2,-9)],putar:3,angkat:4,rebah:{putar:3,angkat:3}}}
    },
    jalan:[['stasiun','mesin',[[-1.7,YD,.45],[1.6,YD,.45],[3.4,YD,-.4],[4.2,YD,-.75],[7,YD,-1],B(-2.6,YD,-.1),B(-.1,YD,-.2),B(.5,YD,-1.1)]]],
    peran:{},babak,adegan,
    sentuhan:[...lampu.map(l=>({di:l.g.position,jari:.55,bunyi:'nyala',saat(){l.denyut(1)}})),{di:[3.2,YD+1.2,.5],jari:.6,bunyi:'ketuk',saat(){siaran=1;M.gerak.jeda(1.5).then(()=>{siaran=kini>5?1:0})}}],
    siap(x){tokoh=x.tokoh;sayapLipat(M,tokoh.lipat,{buka:.5});susun(0)},
    tata({varian,langkah}){v=varian%3;susun(langkah)},
    tuntas(k,{langsung}){const n=k==='E40/tangki'?2:4;susun(langsung?max(n,kini):n)}
  }
}
