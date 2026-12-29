// E41 · Pintu pasang. Langit hampir fajar, segaris merah muda di ufuk. Menara jam menghadap laut, lalu tiga talang mengisi bak.
// Waktu di kedua babak sungguh berjalan: jarum jam, kapal, dan muka air membaca menit yang sama.
import {Group,Mesh} from '../../mesin/tiga.mjs'
import {perakit,kotak,bola,tabung,tali,papan,pahat,batu} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {langitPulang,enamCahaya,kotaDiUjung,kapalPengangkut,sayapLipat,sumbu,pelat,pembidik,deret,lampuTiang} from '../dunia.mjs'
import naskah from '../e41.mjs'

const {PI,sin,cos,hypot,atan2,max,min,abs,floor,round}=Math,rad=PI/180
const soal=id=>naskah.alur.find(l=>l.id===id).soal,DATA=[0,1,2].map(v=>soal('tiba').param({v}))
const YD=1,YW=2,B=sumbu(11,-.6),YR=1.3,C=sumbu(23,-2),X=m=>-1.95+3.9*m/60
const ASAL=[6.5,-46],GERBANG=[1.15,-11.4],HULU=B(2.6,0,-46),MUARA=B(0,0,-8.6),KATUP=[-1.35,0,1.35]
const urut=(n,f)=>Array.from({length:max(0,n)},(_,i)=>f(i)),pukul=m=>String(floor(m/60)).padStart(2,'0')+'.'+String(round(m)%60).padStart(2,'0'),jarakTeks=m=>m>=1000?String(m/1000).replace('.',',')+' km':m+' m'
const antara=(a,x,f=q=>q)=>{const i=min(a.length-1,floor(x)),j=min(a.length-1,i+1),k=x-floor(x);return f(a[i])*(1-k)+f(a[j])*k}

export default function bangun(M,{selesai,episode}){
  const R=perakit(M),bidik=pembidik(M)
  let v=0,kini=0,tokoh=null
  langitPulang(M,{zenit:'#1b3273',tengah:'#5f78bd',ufuk:'#f6a9b6',bawah:'#28376f',lebarUfuk:.1,nebula:['#8a7fd6','#7fb0d6'],awan:.9,bintang:.75,biji:41,
    matahari:{putar:14,angkat:.3,warna:'#ff9fb0',kuat:3.4},cahayaLangit:1.8,pantulTanah:'#6f78b4',kabut:{warna:'#8a8fc6',cahaya:'#ffc2c6'},
    planet:[{putar:-15,angkat:14,jari:9,jenis:'batu',warna:['#c9cbe6','#f3f1fb','#a1a5cc'],laju:.0008,udara:'#e3e0f6'}]})
  M.aturAir({y:0,pusat:[6,-10],petak:58,dangkal:'#6a97c6',dalam:'#1b2d66',buih:'#ffe3e9',ombak:.5})
  const batuan={warna:'#b8b6d8'},tiang=(r,x,z,t,l=.7)=>{r.pasang('marmer',kotak(l,t,l,{r:.05}),{x,z,...batuan});r.pasang('marmer',kotak(l+.2,.2,l+.2,{r:.04}),{x,z,y:t,...batuan})}

  // Dermaga menara: rel waktu di depan, menara jam dan gerbang di laut -----------------------------------------------------
  for(let i=0;i<9;i++)R.pasang(i%3?'kayuTua':'kayu',papan(8.1+.2*sin(i*2.1),.46,.12,{biji:i}),{z:.95-i*.475,y:YD-.12})
  R.pasang('marmer',kotak(8,.5,4,{r:.05}),{z:-.95,y:YD-.62,...batuan});R.pasang('kayuGelap',kotak(5.4,.14,1.5,{r:.03}),{z:1.95,y:.36});for(const x of [-3.7,-1.3,1.3,3.7])R.pasang('marmer',kotak(.6,2.6,3.4,{r:.05}),{x,z:-.95,y:-2,...batuan})
  for(const x of [-1.9,1.9])R.pasang('kuninganTempa',tabung(.05,.07,YW-YD,{sisi:9}),{x,z:.2,y:YD});R.pasang('kayuGelap',kotak(4.2,.09,.2,{r:.02}),{z:.2,y:YW-.09});R.pasang('kuningan',kotak(3.96,.03,.05,{r:0}),{z:.2,y:YW})
  for(let i=0;i<=12;i++)R.pasang('marmer',kotak(i%3?.02:.035,i%3?.09:.15,.03,{r:0}),{x:X(i*5),z:.3,y:YW-.05,warna:'#fff4de'})
  R.di({x:-2.7,z:-6.6},r=>{
    r.pasang('batuKarang',batu(2.6,{biji:91,rincian:3,pipih:.5}),{y:-1.6,warna:'#8480ad'});r.pasang('bata',kotak(1.8,6,1.8,{r:.05}),{y:.2,warna:'#c98f86'});for(const y of [2.3,4.1,6.1])r.pasang('marmer',kotak(2.02,.2,2.02,{r:.04}),{y,...batuan})
    r.pasang('marmer',kotak(1.7,1.7,1.72,{r:.06}),{y:6.3,...batuan});r.pasang('genteng',tabung(1.45,.05,1.5,{sisi:4}).rotateY(PI/4),{y:8.0,warna:'#4a5fa6'});r.pasang('kuningan',bola(.13,{sisi:12}),{y:9.45})
    r.pasang('marmer',tabung(.72,.72,.08,{sisi:40}).rotateX(PI/2),{y:7.15,z:.86,warna:'#fff6e4',bahan:{pancar:'#ffe6b0',terang:.45}});for(let i=0;i<12;i++)r.pasang('kayuGelap',kotak(.05,i%3?.09:.16,.02,{r:0}).translate(0,.5,0),{y:7.15,z:.95,rz:i*PI/6})
  })
  const jarum=[[.34,.075],[.55,.045]].map(([t,l])=>{const m=new Mesh(kotak(l,t,.03,{r:.01}),M.bahan('kayuGelap',{warna:'#23305c'}));m.position.set(-2.7,7.15,-5.6);M.adegan.add(m);return m})
  const putarJam=m=>{jarum[0].rotation.z=-m/720*2*PI;jarum[1].rotation.z=-(m%60)/60*2*PI}
  const papanJarak=pelat(M,{terang:.42,l:1.5,t:.52,tinggi:.36,di:[-2.7,3.35,-5.64]}),papanLaju=pelat(M,{terang:.42,l:1.7,t:.52,tinggi:.34,di:[-2.7,2.62,-5.6],warna:'#ffd27a'})
  for(const x of [-1.7,1.7])tiang(R,GERBANG[0]+x,-9.4,3.3);R.pasang('marmer',kotak(4.4,.45,.7,{r:.05}),{x:GERBANG[0],z:-9.4,y:3.5,...batuan})
  const lampu=[lampuTiang(M,R,{x:-3.6,y:YD,z:.5}),lampuTiang(M,R,{x:3.6,y:YD,z:.5})]

  // Bak: dinding marmer, gerbang di belakang, dan tiga talang yang turun dari bukit karang -----------------------------------------
  const talang=(r,[x0,z0],[x1,z1],y0,y1)=>{
    const L=hypot(x1-x0,z1-z0),n=max(2,round(L/2.7))
    r.di({x:(x0+x1)/2,z:(z0+z1)/2,ry:atan2(-(z1-z0),x1-x0)},q=>{
      const y=a=>y0+(y1-y0)*(a/L+.5),miring=atan2(y1-y0,L)
      q.pasang('marmer',kotak(L,.24,.8,{r:.03}),{y:y(0)-.24,rz:miring,...batuan});for(const s of [-1,1])q.pasang('marmer',kotak(L,.26,.1,{r:.02}),{y:y(0),z:s*.35,rz:miring,...batuan})
      q.pasang('lampu',kotak(L,.05,.58,{r:0}),{y:y(0)+.09,rz:miring,bahan:{pancar:'#5fc4e8',warna:'#d4f3ff',terang:.7,tanpaBayang:true}})
      for(let i=0;i<=n;i++){const a=-L/2+.4+i*(L-.8)/n;q.pasang('marmer',kotak(.42,y(a)+.6,.62,{r:.04}),{x:a,y:-.8,...batuan});if(i<n)q.pasang('marmer',tali(urut(9,j=>[a+(L-.8)/n*(j/8),y(a)-1.15+.86*sin(j*PI/8),0]),{r:.15,sisi:7,ruas:16}),batuan)}
    })
  }
  R.di(B.letak,r=>{
    r.pasang('marmer',kotak(6.2,YR+.7,.5,{r:.04}),{z:-1.0,y:-.7,...batuan});for(const s of [-1,1]){r.pasang('marmer',kotak(1.2,YR+.7,4.3,{r:.04}),{x:s*2.5,z:-3.2,y:-.7,...batuan});r.pasang('marmer',kotak(.85,YR+.7,.42,{r:.04}),{x:s*1.5,z:-5.15,y:-.7,...batuan});tiang(r,s*2.15,-5.5,3.4,.62)}
    r.pasang('marmer',kotak(5.2,.5,.8,{r:.05}),{z:-5.5,y:3.55,...batuan});for(const x of KATUP)r.pasang('kuninganTempa',kotak(.56,.14,.9,{r:.03}),{x,z:-4.95,y:3.6})
    r.pasang('marmer',kotak(3.9,.1,3.9,{r:0}),{z:-3.1,y:-.02,warna:'#5d6a9c'});r.pasang('kuningan',kotak(.03,.035,3.6,{r:0}),{x:-1.89,z:-3.1,y:1.17});r.pasang('kuningan',kotak(.03,.035,3.6,{r:0}),{x:1.89,z:-3.1,y:1.17})
    for(let i=0;i<4;i++)r.pasang(i%2?'kayuTua':'kayu',papan(6,.46,.1,{biji:30+i}),{z:-.5+i*.4,y:.25});for(let i=0;i<4;i++)r.pasang(i%2?'kayuTua':'kayu',papan(6,.46,.1,{biji:36+i}),{z:1.15+i*.44,y:-.02})
    for(const x of [-2.8,2.8])for(const z of [0,2.3])r.pasang('kayuGelap',tabung(.16,.16,1.8,{sisi:9}),{x,z,y:-1.7})
    for(const z of [-1.05])for(const x of [-2.35])r.pasang('kaca',tabung(.15,.15,2.0,{sisi:16}),{x,z,y:YR});for(let i=0;i<=6;i++)r.pasang('marmer',kotak(i%3?.1:.18,.02,.02,{r:0}),{x:-2.12,z:-.95,y:YR+i/3,warna:'#fff4de'})
    talang(r,[-10,-19],[-2.1,-5.6],5.2,4.1);talang(r,[10,-19],[2.1,-5.6],5.2,4.1);talang(r,[-13,-7.6],[-2.3,-5.3],4.8,4.1)
  })
  p.batuan(R,{x:.5,y:-.4,z:-21,jumlah:6,sebar:2,besar:1.6,biji:5});p.batuan(R,{x:21.5,y:-.4,z:-20.5,jumlah:7,sebar:2.6,besar:2,biji:9})
  p.dermaga(R,{dari:[4,-1.2],ke:[B(-3,0,0)[0],-2.6],y:YD+.12,lebar:1.4,biji:6});lampu.push(...[B(-2.9,YR,-4.9),B(2.9,YR,-4.9),B(2.9,.35,.9)].map(([x,y,z])=>lampuTiang(M,R,{x,y,z,s:.7})))
  const daun=[-1,1].map(s=>{const g=new Group(),r=perakit(M,{ao:false});for(let i=0;i<4;i++)r.pasang('kayuTua',kotak(.25,1.5,.1,{r:.02}),{x:-s*(.14+i*.265)});for(const y of [.3,1.1])r.pasang('besi',kotak(1.06,.1,.14,{r:.02}),{x:-s*.54,y});r.jadi(g,{nama:'daun pintu',diam:false});g.position.set(...B(s*1.1,-.1,-5.05));M.adegan.add(g);return [g,s]})
  const bukaPintu=n=>daun.forEach(([g,s])=>{g.rotation.y=s*n*1.75})
  const air=new Mesh(kotak(3.8,.05,3.75,{r:0}),M.bahan('es',{warna:'#7cc6e2',pancar:'#2f86b0',terang:.35})),ukur=new Mesh(tabung(.1,.1,1,{sisi:14}),M.bahan('lampu',{pancar:'#45b8e6',warna:'#d4f3ff',terang:1.2})),curahB=M.bahan('es',{warna:'#d6f3ff',pancar:'#8fdcff',terang:.6})
  air.receiveShadow=true;ukur.position.set(...B(-2.35,YR,-1.05));M.adegan.add(air,ukur)
  const curah=KATUP.map(x=>{const m=new Mesh(tabung(1,1,1,{sisi:12}),curahB),h=buatPendar(M,{jari:.75,warna:'#d6f3ff',kuat:.7});m.position.set(...B(x,1,-4.6));h.position.copy(m.position);m.visible=h.visible=false;M.adegan.add(m,h);return {m,h}}),luap=[-.68,.68].map(x=>{const m=new Mesh(kotak(.9,.95,.05,{r:0}),curahB);m.position.set(...B(x,.36,-.71));m.visible=false;M.adegan.add(m);return m})
  const literP=pelat(M,{terang:.42,l:1.75,t:.4,tinggi:.27,tiang:2.12,di:B(-2.2,YR,-1.2),warna:'#ffd27a'}),tibaP=pelat(M,{terang:.42,l:1.62,t:.44,tinggi:.27,di:B(-1.0,4.07,-5.4),warna:'#ff8a6a'}),kiniP=pelat(M,{terang:.42,l:1.62,t:.44,tinggi:.27,di:B(1.0,4.07,-5.4)}),debitP=KATUP.map(x=>pelat(M,{terang:.42,l:1.22,t:.34,tinggi:.215,di:B(x,YR,-.85)}))
  let muka=0
  function isiBak(k,penuh){
    muka=.12+1.05*min(1,k);air.position.set(...B(0,muka-.05,-3.08));ukur.scale.y=max(.01,2*min(1,k))
    if(penuh)literP.ganti(round(k*penuh)+' / '+penuh+' L')
    for(const {m,h} of curah){m.scale.y=3.6-muka;m.position.y=muka;h.position.y=muka+.12}
  }

  // Kapal pengangkut yang sama dipakai di kedua tempat ------------------------------------------------------------------------
  const kapal=new Group(),dalam=new Group(),kr=perakit(M,{ao:false}),lk=kapalPengangkut(kr,{y:.1,nyala:true}),hk=buatPendar(M,{jari:1.6,warna:'#ffcf86',kuat:1.2});kr.jadi(dalam,{nama:'kapal pengangkut',diam:false});hk.position.copy(lk);dalam.add(hk);kapal.add(dalam);M.adegan.add(kapal)
  const layarkan=(a,b,k,s=1)=>{kapal.position.set(a[0]+(b[0]-a[0])*k,0,a[1]+(b[1]-a[1])*k);kapal.rotation.y=atan2(-(b[1]-a[1]),b[0]-a[0]);kapal.scale.setScalar(s)},datar=q=>[q[0],q[2]]
  const km=deret(M,bola(.16,{sisi:12}),M.bahan('lampu',{pancar:'#ff9f6a',warna:'#fff0dc',terang:2.4}),8)
  const bendera=new Group(),br=perakit(M,{ao:false}),manik=new Group(),mr=perakit(M,{ao:false}),hm=buatPendar(M,{jari:.5,warna:'#ffcf86',kuat:1})
  br.pasang('kuninganTempa',tabung(.022,.028,.86,{sisi:7}));br.pasang('kain',pahat([[0,0],[.46,.15],[0,.3]],.03,{r:.006}),{x:.01,y:.54,warna:'#e2553d',bahan:{pancar:'#e2553d',terang:.3}});br.jadi(bendera,{nama:'bendera',diam:false});mr.pasang('lampu',bola(.09,{sisi:14}),{y:-.07,bahan:{pancar:'#ffb64a',warna:'#fff3d6',terang:3}});mr.jadi(manik,{nama:'manik waktu',diam:false,bayang:false});manik.add(hm)
  bendera.position.set(0,YW,.2);manik.position.set(0,YW+.05,.24);M.adegan.add(bendera,manik)
  const benderaP=pelat(M,{terang:.42,l:.86,t:.34,tinggi:.24,warna:'#ff8a6a'}),jamT=urut(5,i=>{const n=M.angka.tulisan('',{tinggi:.18,warna:'#fff1cf',maks:.7});n.position.set(X(i*15),YW-.24,.33);M.adegan.add(n);return n}),catatP=urut(3,()=>pelat(M,{terang:.42,l:.8,t:.32,tinggi:.22,warna:'#ffd27a'}))
  const waktu={m:0}
  function jalankan(ke,f,langsung){
    const dari=waktu.m,di=x=>{waktu.m=x;f(x)}
    M.gerak.hentikan(waktu)
    if(langsung||M.diam||dari===ke){di(ke);return 0}
    const t=ke<dari?.6:min(3,.6+.06*(ke-dari))
    M.gerak.dari(t,k=>di(dari+(ke-dari)*k),{ease:'sinus',atas:waktu});return t
  }

  // Dermaga haluan, dan asteroid gelap yang menutupi jalan sesudah gerbang --------------------------------------------------------
  R.di(C.letak,r=>{for(let i=0;i<6;i++)r.pasang(i%3?'kayuTua':'kayu',papan(6.4,.46,.12,{biji:70+i}),{z:1.6-i*.475,y:YD-.12});for(const x of [-2.9,0,2.9])for(const z of [-.6,1.5])r.pasang('kayuGelap',tabung(.17,.17,2.6,{sisi:9}),{x,z,y:-1.6})})
  R.pasang('batuKarang',batu(9.5,{biji:88,rincian:4,pipih:.8}),{x:21,z:-50,y:-6,warna:'#3a3760'});lampu.push(...[C(-2.8,YD,-.5),C(2.8,YD,1.3)].map(([x,y,z])=>lampuTiang(M,R,{x,y,z})))
  R.jadi(M.adegan,{nama:'pintu pasang'})
  enamCahaya(M,{selesai,id:episode,letak:urut(6,i=>{const d=62+i*11,a=(-13+i*4.4)*rad;return [d*sin(a),-d*cos(a),1.1+i*.05]})});kotaDiUjung(M,{x:46,z:-112,s:2.1,ry:-.25})
  const suluh=new Group();M.adegan.add(suluh);buatSuluh(M,{di:[-.2,3.5,1.5],warna:'#ffc58a',kuat:13,jarak:9});buatSuluh(M,{induk:suluh,warna:'#ffc58a',kuat:15,jarak:10})
  serbukBintang(M,{jumlah:80,luas:[-8,.5,-20,26,7,4],warna:['#ffe0ea','#ffe6b8','#d6e0ff'],besar:.75,kuat:.6})
  M.ambien(t=>{
    dalam.position.y=.04*sin(t*.9);dalam.rotation.x=.018*sin(t*1.1)
    curah.forEach(({m,h},i)=>{if(!m.visible)return;const l=m.userData.lebar*(1+.05*sin(t*9+i));m.scale.x=m.scale.z=l;h.material.uniforms.uKuat.value=.7+.2*sin(t*5+i*2)})
    air.position.y=muka-.05+.008*sin(t*1.3)
  })

  const sepi=()=>{for(const o of [benderaP,papanJarak,papanLaju,literP,tibaP,kiniP,...debitP,...catatP])o.ganti('')},DUDUK=B(0,1.02,-3.05)
  function masuk(){const q=DUDUK;kapal.position.set(q[0],q[1],q[2]);kapal.rotation.y=-PI/2;kapal.scale.setScalar(.84)}
  function susun(n){
    const d=DATA[v]
    kini=n;sepi();waktu.m=0;putarJam(d.mulai);bendera.position.x=manik.position.x=X(0);jamT.forEach((t,i)=>t.ganti(pukul(d.mulai+i*15)))
    km.atur(urut(d.jarak/1000+1,i=>{const k=i*1000/d.jarak;return [ASAL[0]+(GERBANG[0]-ASAL[0])*k+1.7,.1,ASAL[1]+(GERBANG[1]-ASAL[1])*k]}))
    curah.forEach(({m,h},i)=>{m.userData.lebar=.011*d.pipa[i];m.visible=h.visible=false});luap.forEach(m=>{m.visible=false})
    suluh.position.set(...(n>4?C(.6,3.4,.2):B(-.2,3.7,.4)));isiBak(n>3?1:0);bukaPintu(n>3?1:0)
    if(n>3)masuk();else if(n>1)layarkan(datar(HULU),datar(MUARA),0);else layarkan(ASAL,GERBANG,0)
  }
  const babak={
    'E41/tiba':({varian})=>{
      v=varian
      return {
        kamera:{tegak:{angkat:16},rebah:{angkat:12},titik:[[-2.4,.5,2.3],[2.4,.5,2.3],[-2.6,3,.2],[2.4,3,.2],[-1.8,6.6,-6]]},
        alat:{bendera:{di:[-1.3,.5,1.85],skala:.95},jalan:{di:[.45,.5,1.95],warna:'#2f9e8f'},mundur:{di:[1.4,.5,1.95],warna:'#3f83cf',skala:.86}},
        pasang:()=>({lepas:sepi,tampil(r,{awal,baca:b}){
          const x=X(b.bendera-b.mulai),t=jalankan(b.kini-b.mulai,m=>{manik.position.x=X(m);putarJam(b.mulai+m);layarkan(ASAL,GERBANG,antara(b.letakPerMenit,m)/b.jarak)},awal)
          papanJarak.ganti(jarakTeks(b.jarak));papanLaju.ganti(b.laju+' km/jam');bendera.position.x=x;benderaP.ganti(b.pukulBendera);benderaP.g.position.set(x,YW+.9,.2)
          const tunjuk=()=>catatP.forEach((o,i)=>{const q=b.catatan.slice(-3)[i];o.ganti(q?jarakTeks(q.meter):'');if(q)o.g.position.set(X(q.menit),YW-.7,.24)})
          if(t)M.gerak.jeda(t).then(tunjuk);else tunjuk()
          return t?t+.2:0
        }})
      }
    },
    'E41/bak':({varian})=>{
      v=varian
      return {
        kamera:{tegak:{angkat:27},rebah:{angkat:21},titik:[B(-2.6,0,2.3),B(2.6,0,2.3),B(-2.6,3.6,-1.5),B(2.6,3.6,-1.5),B(0,4.55,-5.4)]},
        alat:{...Object.fromEntries(KATUP.map((x,i)=>['katup'+(i+1),{di:B(x,.35,-.2),skala:.95}])),waktu:{di:B(-1.35,.08,1.75),skala:.9},jalan:{di:B(.62,.08,1.85),warna:'#2f9e8f'},mundur:{di:B(1.6,.08,1.85),warna:'#3f83cf',skala:.86}},
        pasang(){
          const d=DATA[v]
          suluh.position.set(...B(-.2,3.7,.4));bukaPintu(0);waktu.m=0;layarkan(datar(HULU),datar(MUARA),0)
          debitP.forEach((o,i)=>o.ganti(d.pipa[i]+' L/menit'))
          return {lepas:sepi,tampil(r,{awal,s,baca:b}){
            tibaP.ganti('tiba '+b.pukulTiba);kiniP.ganti('kini '+b.pukulKini)
            curah.forEach(({m,h},i)=>{m.userData.lebar=.011*d.pipa[i];const ya=!!s.a['katup'+(i+1)];if(ya&&!m.visible&&!awal)M.bunyi?.('tuang');m.visible=h.visible=ya})
            const t=jalankan(b.kini-b.mulai,m=>{
              isiBak(antara(b.perMenit,m,q=>q.air)/b.penuh,b.penuh);layarkan(datar(HULU),datar(MUARA),min(1,antara(b.perMenit,m,q=>q.letak)/b.jarak))
              const lebih=antara(b.perMenit,m,q=>q.tumpah)>.5;for(const g of luap)g.visible=lebih
            },awal)
            return t?t+.2:0
          }}
        }
      }
    }
  }
  const adegan={
    'E41/buka:0'(){bidik([[-3.8,YD,-1.5],[2.6,YD,-1.5],[-.6,8.6,-7]],{putar:-3,angkat:8},[6,1])},
    'E41/buka:1'(){bidik([[-1.6,YD,-2.4],[4.4,YD,-2.4],[1.4,5,-9]],{putar:2,angkat:9},[-5,0])},
    'E41/buka:2'(){bidik.pada(tokoh.tera,1,1.9,[-6,0],{putar:14})},
    async 'E41/bak:beres'(){
      const a=kapal.position.clone(),h=kapal.rotation.y,q=DUDUK
      curah.forEach(({m,h})=>{m.visible=h.visible=false});M.bunyi?.('pintu')
      await M.gerak.dari(.9,k=>bukaPintu(k),{ease:'halus',atas:daun})
      await M.gerak.dari(2.4,k=>{const n=min(1,k*1.5);kapal.position.set(a.x+(q[0]-a.x)*k,q[1]*n*n*(3-2*n),a.z+(q[2]-a.z)*k);kapal.rotation.y=h+(-PI/2-h)*k;kapal.scale.setScalar(1-.16*k)},{ease:'halus',atas:kapal})
    },
    'E41/tutup:0'(){suluh.position.set(...C(.6,3.4,.2));bidik([C(-3.2,YD,-1),C(3.2,YD,-1),C(0,6,-12)],{putar:4,angkat:9},[5,0])},
    'E41/tutup:1'(){bidik([C(.2,1,-1.9),C(2.2,1,-1.9),C(1.2,2.5,-1)],{putar:166,angkat:19},[-8,0])},
    'E41/tutup:2'(){bidik.pada(tokoh.lipat,2.4,2.8,[7,0],{putar:152,angkat:9})},
    'E41/tutup:3'(){bidik([C(.1,1,-1),C(2.4,1,-1),C(1.2,2.9,-1.2)],{putar:146,angkat:12,longgar:1.25},[-10,0],12)}
  }
  const lipatDi=C(-1,0,-2.05,0),dek={lipat:lipatDi,lipatJauh:true}
  return {
    rona:'senja',pasca:{pajanan:1.2,vinyet:.3,mekar:.2},suasana:'teluk',lantai:'kayu',
    tanah(x,z){
      const [a,b]=B.balik(x,z),[c,d]=C.balik(x,z)
      if(abs(x)<4.05&&z<1.2&&z>-2.95)return YD
      if(abs(a)<3.1&&abs(a)>1.9&&b<-.75&&b>-5.4||abs(a)<3.1&&b<=-.75&&b>-1.25)return YR
      if(abs(a)<3&&b>-.75&&b<2.6)return b<.95?.35:.08
      return abs(c)<3.2&&d<1.85&&d>-1?YD:x>4&&x<8.2&&abs(z+1.9)<1.3?YD+.12:-9
    },
    titik:{
      menara:{di:[-2.8,YD,-1.1],hadap:16,tera:[2.8,YD,-1.1,-16],...dek,nama:'dermaga menara',lantai:'kayu',kamera:{angkat:12,titik:[[-2.6,YD,-1.2],[2.6,YD,-1.2],[-1,6.4,-6]],jelajah:{tegak:{putar:12,angkat:20},rebah:{putar:10,angkat:16}}}},
      bak:{di:B(-2.45,YR,-2.9),hadap:24,tera:B(2.45,YR,-2.9,-24),...dek,nama:'bak pintu pasang',lantai:'batu',kamera:{angkat:19,titik:[B(-2.7,YR,-1.4),B(2.7,YR,-1.4),B(0,4,-5.4)],jelajah:{tegak:{putar:-18,angkat:20},rebah:{putar:-14,angkat:16}}},
        tanda:{titik:[B(-2.7,YR-.2,-1.6),B(2.7,YR-.2,-1.6),B(0,4,-5.4)],putar:20,angkat:17,rebah:{putar:18,angkat:13}}},
      haluan:{di:C(1.55,YD,-.75),hadap:196,tera:C(.2,YD,-.55,150),...dek,nama:'haluan Lipat',lantai:'kayu',kamera:{angkat:12}},
      tepi:{di:C(2.7,YD,.6),nama:'tepi dermaga'}
    },
    jalan:[['menara','bak',[[-1.7,YD,-.35],[2.2,YD,-.35],[3.9,YD,-1.1],[B(-3,0,0)[0],YR,-2.6]]],['haluan','tepi',[]]],
    peran:{},babak,adegan,
    sentuhan:[...lampu.map(l=>({di:l.g.position,jari:.55,bunyi:'nyala',saat(){l.denyut(1)}})),{get di(){return kapal.position},jari:1.1,bunyi:'cipratan',saat(){M.gerak.goyang(dalam,{kuat:.12,detik:.7})}}],
    siap(x){tokoh=x.tokoh;sayapLipat(M,tokoh.lipat,{buka:.3});susun(0)},
    tata({varian,langkah}){v=varian%3;susun(langkah)},
    tuntas(k,{langsung}){if(langsung)susun(max(k==='E41/tiba'?2:4,kini))}
  }
}
