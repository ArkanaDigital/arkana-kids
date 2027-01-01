// Lima Indra Robot: memasang mata, telinga, hidung, lidah dan tangan, memakainya, lalu menebak isi kotak dari petunjuknya.
import {bola,bubut,cincin,kotak,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {buat} from './benda.mjs'
import {loncat,tokohDi} from './alat.mjs'

const {PI,cos,sin}=Math
export const panggung=({tegak})=>({angkat:tegak?17:13,titik:tegak?[[-1.55,0,1.3],[1.55,0,1.3],[-1.3,2.35,-.6],[1.3,2.35,-.6]]:[[-2.5,0,1.2],[2.5,0,1.2],[-2.4,2.35,-.6],[2.4,2.35,-.6]]})
const urut=['mata','telinga','hidung','lidah','tangan'],abu='#22394a'
// Bagian robot. Titik (0,0,0) menempel di badan, menghadap ke depan.
const bagian={
  mata(r,polos){for(const s of polos?[0]:[-1,1])r.pasang('mainan',tabung(.19,.19,.1,{sisi:32}).rotateX(PI/2),{x:s*.27,warna:'#fff6e4'}).pasang('mainan',tabung(.13,.13,.03,{sisi:28}).rotateX(PI/2),{x:s*.27,z:.1,warna:'#3f83cf'}).pasang('mainan',tabung(.065,.065,.03,{sisi:22}).rotateX(PI/2),{x:s*.27,z:.12,warna:abu}).pasang('lampu',bola(.022,{sisi:8}),{x:s*.27+.03,y:.02,z:.15,bahan:{terang:2}});if(!polos)r.pasang('besi',kotak(.2,.05,.05,{r:.02}),{y:-.025})},
  telinga(r){r.pasang('mainan',tabung(.07,.07,.1,{sisi:18}).rotateZ(-PI/2),{warna:abu}).pasang('mainan',bubut([[.06,0],[.2,.13],[.22,.15],[.19,.15],[.05,.03],[0,.03]],{sisi:30}).rotateZ(-PI/2),{x:.08,warna:'#f3b83a'}).pasang('mainan',bola(.035,{sisi:12}).translate(0,-.035,0),{x:.16,warna:'#e2553d'})},
  hidung(r){r.pasang('mainan',bola(.15,{sisi:24}).translate(0,-.15,0),{z:.06,sy:.9,warna:'#ef8b3b'});for(const s of [-1,1])r.pasang('mainan',bola(.03,{sisi:12}).translate(0,-.03,0),{x:s*.055,y:-.055,z:.175,warna:abu})},
  lidah(r){r.pasang('mainan',kotak(.52,.2,.06,{r:.09,ruas:3}),{y:-.1,warna:abu}).pasang('mainan',bola(.15,{sisi:22}).translate(0,-.15,0),{y:-.07,z:.07,sx:1.05,sz:.75,sy:.72,warna:'#f2779a'}).pasang('mainan',kotak(.012,.12,.02,{r:0}),{y:-.14,z:.178,warna:'#d6587f'})},
  tangan(r){r.pasang('mainan',tabung(.07,.08,.16,{sisi:18}),{y:-.22,warna:abu}).pasang('mainan',kotak(.24,.22,.1,{r:.045,ruas:2}),{y:-.08,warna:'#58ab62'});for(const [x,t] of [[-.085,.15],[-.03,.19],[.03,.18],[.085,.14]])r.pasang('mainan',tabung(.026,.026,t,{sisi:12,r:.02}),{x,y:.11,warna:'#58ab62'});r.pasang('mainan',tabung(.028,.028,.15,{sisi:12,r:.02}),{x:.11,y:-.01,rz:-.9,warna:'#58ab62'})}
}
// Tempat tiap indra di robot. Tanpa wajah: indranya berjajar di papan dada, tidak membentuk wajah.
const tempat={mata:[0,1.76,-.13],telinga:[.9,1.42,-.5],hidung:[0,1.32,-.14],lidah:[0,.86,-.14],tangan:[-1.02,.82,-.35]}
const tempatPolos={mata:[-.45,1.66,-.13],telinga:[.3,1.66,-.12],hidung:[.5,1.1,-.14],lidah:[-.4,1.02,-.14],tangan:[-1.02,.82,-.35]}
const letak=P=>P.D.polos?tempatPolos:tempat

function badan(P){
  P.rakit(r=>{
    r.pasang('mainan',kotak(1.66,1.66,.7,{r:.26,ruas:4}),{y:.48,warna:'#3f83cf'}).pasang('mainan',kotak(1.36,1.38,.03,{r:.18,ruas:3}),{y:.62,z:.345,warna:'#dbeefb'})
      .pasang('mainan',kotak(1.1,.3,.6,{r:.1,ruas:3}),{y:.02,warna:'#2b5f9e'}).pasang('mainan',tabung(.28,.3,.2,{sisi:28}),{y:.3,warna:abu})
      .pasang('besi',tabung(.02,.02,.24,{sisi:8}),{y:2.1}).pasang('mainan',bola(.07,{sisi:16}),{y:2.3,warna:'#e2553d'}).pasang('mainan',tabung(.05,.05,.5,{sisi:14}).rotateZ(PI/2),{x:-.5,y:.52,warna:'#c9d3da'})
  },{z:-.5},{tetap:true})
}
function pasangKe(P,nama,{tetap=true}={}){
  const [x,y,z]=letak(P)[nama],g=P.rakit(r=>bagian[nama](r,P.D.polos),{x,y,z},{tetap})
  if(nama==='telinga'&&!P.D.polos)P.rakit(r=>bagian.telinga(r),{x:-x,y,z,ry:PI},{tetap})
  return g
}
const benda=(P,n,l,o)=>P.rakit(r=>buat(r,n),l,o)

export const babak=P=>[async s=>{
  const {D,tegak}=P,ke=urut.indexOf(s.pasang)
  const T=P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.2,-1.15,tegak);badan(P)
    P.rakit(r=>r.pasang('kayu',kotak(tegak?3:3.5,.06,.5,{r:.03}),{warna:'#d9a566'}),{z:1},{tetap:true})
    for(const n of urut.slice(0,ke))pasangKe(P,n)
    const sisa=urut.slice(ke),acak=[2,0,4,1,3].map(i=>urut[i]).filter(n=>sisa.includes(n))
    return {barang:acak.map((nama,i)=>({nama,g:P.rakit(r=>r.di({y:.27,rx:-.35},q=>bagian[nama](q,D.polos)),{x:(i-(acak.length-1)/2)*(tegak?.62:.74),y:.06,z:1.02,s:.72},{tetap:true})}))}
  })
  const b=benda(P,s.benda,{x:tegak?1.22:1.5,y:0,z:.15,s:1.1});D.muncul(b)
  if(s.benda==='bel')P.sisa(P.bunyi.main('bel',{kuat:.5}))
  P.kata(P.pembuka,s.kata)
  await P.seret({barang:T.barang.filter(b=>!b.selesai),bidang:'layar',cukup:1,tujuan:[{di:[0,1.3,-.1],r:70}],cocok:b=>b.nama===s.pasang||'salahpasang',
    async taruh(b){
      const [x,y,z]=letak(P)[b.nama]
      await D.ke(b.g,[x,y-.1,z+.25],.35,{tinggi:.1});D.hapus(b.g)
      pasangKe(P,b.nama);P.bunyi.main('balok',{kuat:.5});P.hore([x,y,z+.3])
    }})
  if(P.mati)return
  loncat(P,b);await P.cerita(s.umpan)
},async s=>{
  const {D,tegak}=P
  P.sekali(()=>{tokohDi(P,tegak?1.3:2.2,-1.15,tegak);badan(P);for(const n of urut)pasangKe(P,n);P.rakit(r=>r.pasang('mainan',tabung(.42,.38,.06,{sisi:36}),{warna:'#fff6e4'}),{z:1},{tetap:true})})
  const b={g:benda(P,s.benda,{y:.06,z:1,s:1.05})};D.muncul(b.g);P.bunyi.main('plup',{kuat:.35})
  P.kata(P.pembuka,s.kata)
  const T=letak(P),tujuan=urut.map(n=>({nama:n,di:T[n],r:n==='tangan'?18:4}))
  if(!D.polos)tujuan.push({nama:'telinga',di:[-T.telinga[0],T.telinga[1],T.telinga[2]],r:4})
  await P.seret({barang:[b],bidang:'layar',tujuan,ketukBarang:b=>loncat(P,b.g),cocok:(b,t)=>t.nama===s.indra||'salahindra',
    async taruh(b,t){const [x,y,z]=t.di;await D.ke(b.g,[x*1.12,y-.28,z+.42],.4,{tinggi:.1});if(s.benda==='jam')P.bunyi.main('jam',{kuat:.5});P.hore([x,y,z+.4]);loncat(P,b.g,.1)}})
  if(P.mati)return
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1300)
},async s=>{
  const {D,M,tegak}=P,J=tegak?1.02:1.35
  P.sekali(()=>{tokohDi(P,tegak?1.15:1.9,-1,false);P.bingkai(tegak?[[-1.55,0,1.4],[1.55,0,1.4],[-1.4,1.7,-.9],[1.4,1.7,-.9]]:[[-2.4,0,1.3],[2.4,0,1.3],[-2.3,1.8,-.9],[2.3,1.8,-.9]],{angkat:tegak?20:16})})
  P.rakit(r=>{for(const [x,z,l,d] of [[0,.44,.96,.06],[0,-.44,.96,.06],[.45,0,.06,.88],[-.45,0,.06,.88]])r.pasang('mainan',kotak(l,.78,d,{r:.025}),{x,z,warna:'#8d66cf'});r.pasang('polos',kotak(.86,.02,.86,{r:0}),{warna:'#3a2563'})},{z:-.35})
  const tutup=P.rakit(r=>r.pasang('mainan',kotak(1.04,.12,1.04,{r:.05,ruas:2}),{warna:'#f3b83a'}).pasang('mainan',bola(.09,{sisi:16}),{y:.11,warna:'#e2553d'}),{y:.78,z:-.35})
  P.tulis('?',[0,.4,.14],{tinggi:.5,warna:'#fff6e4'})
  const isi=s.tebak.map((n,i)=>({nama:n,g:benda(P,n,{x:(i-1)*J,y:.04,z:1.05})}))
  for(const [i,b] of isi.entries()){P.rakit(r=>r.pasang('mainan',tabung(.4,.37,.04,{sisi:34}),{warna:'#fff6e4'}),{x:(i-1)*J,z:1.05});D.muncul(b.g,{tunda:i*.08})}
  const goyang=()=>M.gerak.dari(.7,(_,k)=>{tutup.rotation.z=.05*sin(k*34)*(1-k)},{atas:tutup})
  goyang();if(s.jawab==='bel')P.sisa(P.bunyi.main('bel',{kuat:.35}))
  P.kata(P.pembuka,s.kata)
  await P.ketuk({sasaran:isi.map(b=>({...b,goyang(){loncat(P,b.g,.12)}})),perlu:1,benar:b=>b.nama===s.jawab,salah:'salahtebak',jangkau:90})
  if(P.mati)return
  const dalam=benda(P,s.jawab,{y:.1,z:-.35})
  D.ke(tutup,[.75,1.05,-.6],.6,{tinggi:.35});M.gerak.dari(.6,k=>{tutup.rotation.z=-.5*k},{atas:tutup,saat:'putar'});P.bunyi.main('gandeng',{kuat:.4})
  await D.ke(dalam,[0,.95,-.3],.8);P.hore([0,1.3,-.2]);loncat(P,isi.find(b=>b.nama===s.jawab).g)
  if(P.mati)return
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1300)
}]
