// Benda di meja Tauhid. Setiap tahap dibangun dari keadaan yang sama dengan bengkel-model. Benda yang bisa dipakai
// membawa `aksi` milik tombolnya, jadi menyentuh benda sama dengan menekan tombol itu. K.geser membuat bendanya bisa
// dipindahkan dengan tangan. Meletakkannya menekan tombol yang sama.
import {Mesh,Quaternion} from '../petualangan/mesin/tiga.mjs'
import {TAU,kotak,tabung,bubut,bola,cincin,pahat,gerigi,tali,bintang} from '../petualangan/mesin/bentuk.mjs'
import {krat,lentera,rumah} from '../petualangan/mesin/perabot.mjs'
import {gelas,kacaGelas} from './alat-ipa.mjs'
import {posisi,baru,bocor,salinan,segel,arsip,aman,meja as tugas} from './bengkel-model.mjs'

const {PI,sin,cos,min,max,atan2}=Math
const bata='#e2553d',kuning='#f3b83a',teal='#2b9a9b',laut='#3f83cf',krem='#f6eedd',hijau='#58ab62',tua='#24384c'
const bersih={kasar:1.2},tegak={s:1,q:new Quaternion()}
/** Piringan yang diputar dengan jari. Tiap seperempat putaran sama dengan satu tekanan tombol. */
const putarTangan=(K,g,j,arah,r,aksi)=>{
  const {x,y,z}=g.position,ujung=n=>[x+r*sin(n*PI/2),y+r*cos(n*PI/2),z]
  K.geser(g,[1,2,3].map(n=>[Array(n).fill(aksi),...ujung(arah+n)]),{dari:ujung(arah),ikut:q=>{j.rotation.z=-atan2(q.x-x,q.y-y)}})
}

const kartu=(b,l,t,warna=krem,letak={})=>b.di(letak,r=>r.pasang('kayu',kotak(l,t,.06,{r:.03})).pasang('mainan',kotak(l-.1,t-.1,.02,{r:.02}),{y:.05,z:.034,warna,bahan:bersih}))
const panah=r=>pahat([[-.05,-.3],[.05,-.3],[.05,.06],[.17,.06],[0,.34],[-.17,.06],[-.05,.06]].map(([x,y])=>[x*r,y*r]),.05)
const piringan=(b,r,warna=krem)=>b.pasang('kuningan',tabung(r+.06,r+.06,.08,{sisi:40}),{rx:PI/2,z:-.05}).pasang('mainan',tabung(r,r,.03,{sisi:40}),{rx:PI/2,z:.02,warna,bahan:bersih})
/** Penunjuk arah: 0 ke atas, lalu searah jarum jam. */
function penunjuk(K,arah,letak,{r=.42,warna=bata,dari,aksi,dial=krem,induk,putar}={}){
  const g=K.benda(b=>piringan(b,r,dial),{...letak,aksi},induk)
  for(let i=0;i<4;i++)K.benda(b=>b.pasang('mainan',kotak(.03,.09,.02,{r:0}),{y:r-.12,warna:tua}),{z:.055,rz:i*PI/2},g)
  const j=K.benda(b=>b.pasang('mainan',panah(r*2),{z:.03,warna}).pasang('kuningan',tabung(.05,.05,.05,{sisi:14}),{rx:PI/2,z:.05}),{z:.05,rz:-arah*PI/2},g)
  if(putar)putarTangan(K,g,j,arah,r,aksi)
  if(dari!==undefined&&dari!==arah&&!K.tangan(aksi)){let a=dari;if(arah-a<-1.5)a-=4;K.main(.45,k=>{j.rotation.z=-(a+(arah-a)*k)*PI/2},{ease:'lenting'})}
  return g
}
const stoples=(b,penuh,l={})=>b.di(l,r=>{
  r.pasang('kaca',kacaGelas(.17,.36),{bahan:{kaca:[.2,.8]}})
  if(penuh){for(let i=0;i<7;i++)r.pasang('mainan',bola(.062,{sisi:10}),{x:.075*cos(i*2.1),z:.075*sin(i*2.1),y:.03+Math.floor(i/3)*.095,warna:[hijau,kuning,'#ef8b3b'][i%3]});r.pasang('kuningan',tabung(.185,.185,.07,{sisi:22}),{y:.35}).pasang('kain',kotak(.07,.16,.02,{r:.004}),{y:.24,z:.18,warna:bata})}
  else r.pasang('kuningan',cincin(.165,.014,{sisi:22}),{y:.33})
})
const jatuh=(K,g,ada)=>{if(!ada){const y=g.position.y;K.main(.42,k=>{g.position.y=y+.7*(1-k)},{ease:'pantul'})}}

function kendi(K,s,s0){
  const g=K.benda(b=>{
    b.pasang('kaca',bubut([[0,0],[.26,0],[.36,.1],[.4,.28],[.34,.48],[.2,.64],[.2,.8],[.25,.88],[.23,.88],[.18,.8],[.18,.64],[.32,.47],[.38,.28],[.34,.11],[.24,.03],[0,.03]],{sisi:30}),{bahan:{kaca:[.24,.85]}})
    b.pasang('kuningan',cincin(.2,.03,{sisi:26}),{y:.68}).pasang('kuningan',tabung(.27,.29,.05,{sisi:26})).pasang('kuningan',tali([[-.2,.74,0],[-.48,.74,0],[-.56,.46,0],[-.4,.24,0]],{r:.04,sisi:10,ruas:22})).pasang('kuningan',tali([[.2,.82,0],[.3,.86,0],[.38,.94,0]],{r:.05,sisi:10,ruas:10}))
  },{x:-.95,y:.1,z:-.05,s:1.05,aksi:s.beres?undefined:tugas(s).sorot==='tegak'?'tegak':'tuang'})
  const air=new Mesh(bubut([[0,0],[.23,0],[.33,.1],[.37,.27],[.36,.34],[0,.34]],{sisi:26}),K.cair());air.userData.cair=true;air.position.y=.04;g.add(air)
  const di=n=>{air.visible=n>.02;air.scale.y=max(.01,n*.66)};di(s0?s0.kendi:s.kendi)
  return {g,di}
}
function T0(K,s){
  const s0=K.sebelum?.id==='T0'&&K.sebelum.tahap===s.tahap?K.sebelum:null
  K.p('kayu',kotak(3.4,.1,1.2,{r:.04}))
  K.p('mainan',kotak(2.3,.05,.8,{r:.03}),{x:.5,y:.1,warna:teal});for(const [x,z,l,d] of [[.5,-.38,2.3,.05],[.5,.38,2.3,.05],[-.63,0,.05,.8],[1.63,0,.05,.8]])K.p('mainan',kotak(l,.13,d,{r:.02}),{x,z,y:.1,warna:teal})
  const luber=new Mesh(kotak(2.2,.04,.7,{r:.01}),K.cair());luber.position.set(.5,.15,0);luber.visible=!!s.baki;luber.userData.cair=true;K.ke.add(luber)
  if(s.baki)luber.userData.aksi='balik'
  const k=kendi(K,s,s0),n=s.tahap?2:1,urutan=s.varian===1?[1,0]:[0,1],kotakBekal=s.varian===2,r=kotakBekal?.38:.33,t=kotakBekal?.52:.78
  const g=Array.from({length:n},(_,i)=>{
    const x=n===1?.55:i?1.12:.06,w=n===1?0:urutan[i],nama=w?'b':'a',ada=s0?s0[nama]:s[nama]
    const c=gelas(K,{x,y:.16,r,t,isi:ada*.72,aksi:'gelas'+w})
    K.benda(b=>b.pasang('mainan',cincin(r*1.0,.02,{sisi:30,ruas:6}),{y:.05+.72*(t-.08)-.02,warna:s[nama]?hijau:bata}),{},c.g)
    if(s.cerat===w&&!s.beres&&s.tahap)K.pendar(x,.155,0,.5,{kuat:.9})
    return {x,nama,c}
  })
  K.geser(k.g,g.map((q,i)=>{const w=q.nama==='b'?1:0;return [s.tahap&&s.cerat!==w?['gelas'+w,'tuang']:'tuang',q.x-.6,.86,-.05]}))
  if(s.baki)K.geser(luber,[['balik',-.95,.95,0]])
  const penuh=g.find(q=>s0&&s[q.nama]>s0[q.nama]),luap=s0&&s.baki>s0.baki,tujuan=penuh||luap&&(g.find(q=>q.nama===(s.cerat===1?'b':'a'))||g[0])
  if(tujuan){
    const sx=tujuan.x-.72,arus=K.benda(b=>b.pasang('kaca',tabung(.045,.03,1,{sisi:10,r:0}),{warna:'#48b4ec',bahan:{kaca:[.85,.95]}}),{x:tujuan.x-.02,y:.3});arus.visible=false
    K.main(1.7,(_,q)=>{
      const naik=min(1,K.tangan('tuang')?1:q/.28,(1-q)/.22),h=naik*naik*(3-2*naik)
      k.g.position.set(-.95+(sx+.95)*h,.1+.72*h,-.05);k.g.rotation.z=-1.02*max(0,min(1,(h-.55)/.45))
      arus.visible=q>.3&&q<.76
      const a=max(0,min(1,(q-.32)/.42));k.di(s0.kendi+(s.kendi-s0.kendi)*a);arus.scale.y=.98
      if(penuh)penuh.c.atur(.72*a);else{luber.visible=a>.1;luber.scale.set(max(.05,a),1,max(.05,a))}
    },{ease:'rata'})
  }else if(s0&&s0.baki>s.baki)K.main(.8,a=>{k.di(s0.kendi+(s.kendi-s0.kendi)*a)})
  return ()=>K.main(.4,(_,q)=>{k.g.position.y=.1+.1*sin(q*PI)},{ease:'rata'})
}

function T10(K,s){
  const s0=K.sebelum
  K.p('kayu',kotak(3.4,.14,1.5,{r:.05}))
  K.p('kayuGelap',kotak(.86,.05,.42,{r:.02}),{x:-.95,y:.12,z:-.1}).p('kuningan',kotak(.07,.2,.3,{r:.01}),{x:-1.4,y:.14,z:-.1}).p('kuningan',kotak(.07,.2,.3,{r:.01}),{x:-.5,y:.14,z:-.1})
  for(const x of [-.22,.38])K.p('kuningan',tabung(.09,.09,.1,{sisi:16}),{x,y:.14,z:-.1})
  const kawat={r:.035,sisi:8,ruas:16},w=s.beres?'#ffb52e':'#c77a45'
  K.p('tembaga',tali([[-.5,.22,-.1],[-.36,.28,-.1],[-.22,.22,-.1]],kawat),{warna:w}).p('tembaga',tali([[.38,.22,-.1],[.6,.26,-.1],[.85,.2,-.1]],kawat),{warna:w}).p('tembaga',tali([[-1.4,.2,-.25],[-1.4,.2,-.6],[0,.17,-.66],[1.45,.18,-.6],[1.5,.2,.2]],{...kawat,ruas:36}),{warna:w})
  const bat=K.benda(b=>b.pasang('mainan',tabung(.17,.17,.72,{sisi:24}),{x:.36,rz:PI/2,warna:hijau}).pasang('kuningan',tabung(.07,.07,.07,{sisi:14}),{x:.41,rz:PI/2}).pasang('mainan',tabung(.172,.172,.14,{sisi:24}),{x:.36,rz:PI/2,warna:krem}),s.daya?{x:-.95,y:.34,z:-.1,aksi:'daya'}:{x:-1.0,y:.32,z:.48,ry:.12,aksi:'daya'})
  const hub=K.benda(b=>b.pasang('tembaga',kotak(.72,.07,.17,{r:.02})).pasang('mainan',kotak(.34,.12,.2,{r:.03}),{y:-.02,warna:bata}),s.kabel?{x:.08,y:.24,z:-.1,aksi:'kabel'}:{x:.1,y:.16,z:.48,ry:-.14,aksi:'kabel'})
  K.geser(bat,[['daya',...s.daya?[-1,.32,.48]:[-.95,.34,-.1]]]);K.geser(hub,[['kabel',...s.kabel?[.1,.16,.48]:[.08,.24,-.1]]])
  if(s0&&s0.daya!==s.daya&&!K.tangan('daya'))jatuh(K,bat);if(s0&&s0.kabel!==s.kabel&&!K.tangan('kabel'))jatuh(K,hub)
  K.benda((b,g)=>{lentera(b,{s:1.35,nyala:s.beres})},{x:1.02,y:.14,z:-.1,aksi:'uji'})
  const tuas=K.benda(b=>b.pasang('mainan',tabung(.04,.05,.3,{sisi:12}),{warna:bata}).pasang('mainan',bola(.075,{sisi:14}),{y:.26,warna:bata}),{x:1.5,y:.2,z:.36,rx:s.beres?-.5:.5,aksi:'uji'})
  K.p('besi',kotak(.3,.09,.42,{r:.03}),{x:1.5,y:.13,z:.36})
  if(s.beres){K.pendar(1.02,.16,-.1,1.1,{kuat:1.3});K.pendar(1.02,.62,-.34,1.1,{kuat:1.3,tegak:true})}
  return ()=>K.main(.4,k=>{tuas.rotation.x=.5-k})
}
function T11(K,s){
  const s0=K.sebelum
  K.p('kayu',kotak(3.4,.12,1.3,{r:.04}))
  const jam=K.benda(b=>{piringan(b,.62);b.pasang('kayuGelap',kotak(.9,.2,.4,{r:.04}),{y:-.82});for(let i=0;i<12;i++)b.pasang('mainan',kotak(.03,i%3?.07:.13,.02,{r:0}),{x:.52*sin(i*TAU/12),y:.52*cos(i*TAU/12)-(i%3?.035:.065),z:.055,rz:-i*TAU/12,warna:tua})},{x:-.95,y:.94,z:-.15})
  const jarum=(l,t)=>K.benda(b=>b.pasang('mainan',kotak(t,l,.03,{r:.01}),{y:-.04,warna:tua}),{z:.075},jam),pj=jarum(.5,.05),pd=jarum(.34,.075);pd.rotation.z=-2.1
  K.benda(b=>b.pasang('kuningan',tabung(.05,.05,.05,{sisi:14}),{rx:PI/2}),{z:.08},jam)
  // Kotak mesin di kanan: penutupnya dilepas supaya kedua roda terlihat.
  K.p('kayuTua',kotak(1.75,1.35,.12,{r:.05}),{x:.75,y:.1,z:-.38});for(const x of [-.07,1.57])K.p('kayuTua',kotak(.12,1.35,.36,{r:.04}),{x,y:.1,z:-.2});K.p('kayuTua',kotak(1.75,.12,.36,{r:.04}),{x:.75,y:.1,z:-.2}).p('kayuTua',kotak(1.75,.12,.36,{r:.04}),{x:.75,y:1.36,z:-.2})
  if(s.terbuka){
    const roda=(r,n,warna)=>b=>{b.pasang('kuningan',gerigi(n,r,.12),{warna}).pasang('besi',tabung(.05,.05,.24,{sisi:12}),{rx:PI/2,z:-.1});for(let i=0;i<4;i++)b.pasang('kayuGelap',tabung(r*.16,r*.16,.14,{sisi:14}),{x:r*.52*cos(i*PI/2+.4),y:r*.52*sin(i*PI/2+.4),z:-.07,rx:PI/2})}
    const A=K.benda(roda(.4,14),{x:.46,y:.74,z:-.12}),B=K.benda(roda(.27,10,'#e08a4a'),{x:s.roda?1.09:1.24,y:s.roda?.74:1.0,z:-.12,rz:.1,aksi:s.roda?undefined:'roda'})
    if(!s.roda)K.geser(B,[['roda',1.09,.74,-.12]])
    if(s0?.terbuka&&s0.roda!==s.roda&&!K.tangan('roda'))K.main(.5,k=>{B.position.set(1.24-.15*k,1-.26*k,-.12)},{ease:'lenting'})
    const kunci=K.benda(b=>b.pasang('kuningan',tabung(.045,.045,.34,{sisi:12}),{rx:PI/2,z:-.1}).pasang('kuningan',cincin(.11,.035,{sisi:18}),{x:-.12,z:.26,rx:PI/2,y:-.035}).pasang('kuningan',cincin(.11,.035,{sisi:18}),{x:.12,z:.26,rx:PI/2,y:-.035}),s.kunci?{x:.46,y:.74,z:.02,aksi:'putar'}:{x:.5,y:.2,z:.46,rx:-PI/2+.2,aksi:'kunci'})
    if(!s.kunci)K.geser(kunci,[['kunci',.46,.74,.02]],{penuh:tegak})
    if(s0?.terbuka&&s0.kunci!==s.kunci&&!K.tangan('kunci'))K.main(.45,k=>{kunci.position.z=.02+.4*(1-k)})
    if(!s.beres)K.geser(K.benda(b=>b.pasang('mainan',tabung(.12,.12,.46,{sisi:20}),{x:.23,rz:PI/2,warna:hijau}).pasang('kuningan',tabung(.05,.05,.05,{sisi:12}),{x:.28,rz:PI/2}),{x:1.2,y:.24,z:.46,ry:-.2,aksi:'daya'}),[['daya',.46,.74,.2]])
    return ()=>K.main(3.2,k=>{A.rotation.z=-k*5;kunci.rotation.z=-k*5;B.rotation.z=.1+k*5*14/10;pj.rotation.z=-k*TAU;pd.rotation.z=-2.1-k*.5})
  }
  K.geser(K.benda(b=>b.pasang('cat',kotak(1.62,1.24,.08,{r:.05}),{warna:teal}).pasang('kuningan',bola(.07,{sisi:14}),{x:.62,y:.54,z:.06}).pasang('kuningan',bintang(.24,.05),{y:.62,z:.05}),{x:.75,y:.16,z:.0,aksi:'buka'}),[['buka',-.45,.14,.5]])
}
function T20(K,s){
  const s0=K.sebelum?.tahap===s.tahap?K.sebelum:null,sisa=4-s.a-s.b
  K.p('kayu',kotak(3.4,.09,1.5,{r:.04})).p('kayuTua',kotak(1.9,.34,.4,{r:.03}),{y:.08,z:-.52})
  for(let i=0;i<sisa;i++)K.geser(K.benda(b=>stoples(b,true),{x:(i-(sisa-1)/2)*.45,y:.42,z:-.52}),[['a',-.86,.3,.3],['b',.86,.3,.3]])
  ;['a','b'].forEach((n,i)=>{
    const x=i?.86:-.86,isi=s[n],g=K.benda(b=>{
      const w=i?teal:bata
      b.pasang('kayu',kotak(1.24,.06,.62,{r:.02}))
      for(const [X,Z,l,d] of [[0,-.29,1.24,.06],[0,.29,1.24,.06],[-.6,0,.06,.62],[.6,0,.06,.62],[0,0,.05,.56]])b.pasang('cat',kotak(l,.26,d,{r:.02}),{x:X,z:Z,warna:w})
    },{x,y:.09,z:.3,aksi:n})
    for(let j=0;j<isi;j++){const m=K.benda(b=>stoples(b,true),{x:j%2?.3:-.3,y:j<2?.06:.5,z:0},g);if(!sisa)K.geser(m,[[n,-x,.33,-.82],[[n,i?'a':'b'],-2*x,.3,0]]);if(s0&&j>=s0[n]&&!K.tangan(n))jatuh(K,m)}
    if(!s.beres)K.tulis(i?'B':'A',{x:0,y:.14,z:.325,tinggi:.24,warna:'#ffffff'},g)
    const tutup=K.benda(b=>b.pasang('kayuMuda',kotak(1.3,.07,.68,{r:.03})).pasang('kuningan',tali([[-.16,.06,0],[-.1,.16,0],[.1,.16,0],[.16,.06,0]],{r:.025,sisi:8,ruas:14})),s.beres?{x,y:.55,z:.3}:{x:i?1.5:-1.5,y:.43,z:-.48,rz:i?.0:0,rx:-1.25,s:.62,aksi:'tutup'})
    if(!s.beres)K.geser(tutup,[['tutup',x,.55,.3]],{penuh:tegak})
    else if(!K.tangan('tutup'))jatuh(K,tutup)
  })
}
function T21(K,s){
  const s0=K.sebelum?.tahap===s.tahap?K.sebelum:null
  K.p('kayu',kotak(3.4,.09,1.6,{r:.04}))
  K.benda(b=>{for(const y of [0,.52])b.pasang('kayuTua',kotak(1.36,.07,.42,{r:.02}),{y});for(const x of [-.65,.65])b.pasang('kayuTua',kotak(.07,1.0,.42,{r:.02}),{x})},{x:-.95,y:.09,z:-.5,aksi:'rak'})
  K.benda(b=>{b.pasang('cat',kotak(1.36,.3,.5,{r:.04}),{warna:teal});for(const x of [-.5,.5])b.pasang('kuningan',kotak(.08,.32,.52,{r:.01}),{x});b.pasang('kayuMuda',kotak(1.36,.6,.06,{r:.03}),{y:.28,z:-.27,rx:-.2})},{x:.95,y:.09,z:-.5,aksi:'simpan'})
  K.papanNama('Rak wadah',{x:-.95,y:1.0,z:-.32,l:1.1,t:.24,tinggi:.18});K.papanNama('Bekal',{x:.95,y:1.0,z:-.62,l:.9,t:.24,tinggi:.18})
  const taruh=(n,n0,penuh,letak)=>{for(let i=0;i<n;i++){const g=K.benda(b=>stoples(b,penuh,{s:.86}),letak(i));if(s0&&i>=n0&&!K.tangan(penuh?'simpan':'rak'))jatuh(K,g)}}
  taruh(s.rak,s0?.rak,false,i=>({x:-1.3+(i%3)*.4,y:i<3?.68:.17,z:-.46}));taruh(s.simpan,s0?.simpan,true,i=>({x:.55+i*.4,y:.4,z:-.46}))
  for(let i=0;i<4;i++){
    if(s.dipindah&(1<<i))continue
    const x=-1.2+i*.8,p=s.pilih===i
    if(p)K.pendar(x,.1,.42,.4,{kuat:1.1})
    const g=K.benda(b=>stoples(b,segel(s,i)),{x,y:p?.24:.09,z:.42,s:1.15,aksi:'wadah'+i}),bawa=a=>p?a:['wadah'+i,a]
    K.geser(g,[[bawa('rak'),-.95,.4,-.3],[bawa('simpan'),.95,.5,-.3]])
    if(p&&s0?.pilih!==i)K.main(.3,k=>{g.position.y=.09+.15*k},{ease:'lenting'})
  }
}
function T30(K,s){
  const s0=K.sebelum?.tahap===s.tahap?K.sebelum:null
  K.p('kayuTua',kotak(3.4,.1,.8,{r:.03}),{z:-.1})
  for(let i=0;i<2;i++){
    const x=i?1.02:-1.02,g=K.benda(b=>{kartu(b,1.24,1.36,s.peta===i?'#c4f0d8':krem);b.pasang('mainan',tali([[-.5,.34,.05],[-.24,.5,.05],[.06,.36,.05],[.42,.46,.05]],{r:.022,sisi:6,ruas:20}),{warna:'#7cc8d8'})},{x,y:.1,z:-.2,rx:-.12,aksi:'peta'+i})
    if(s.cap&&s.sorot&&s.peta<0)K.geser(g,[['peta'+i,0,.1,.5]])
    K.tulis('Peta '+(i?'B':'A'),{x:-.26,y:1.2,z:.06,tinggi:.19},g)
    const t=K.benda(b=>b.pasang('mainan',kotak(.72,.22,.03,{r:.02}),{warna:s.cap?'#ffe39a':'#5d6f7e'}),{x:-.17,y:.08,z:.05,aksi:s.cap?undefined:'cap'},g)
    K.tulis(s.cap?(i===baru(s)?'14 Jun':'12 Jun'):'• • •',{y:.11,z:.035,tinggi:.18,warna:s.cap?tua:'#ffffff'},t)
    if(s.sorot)penunjuk(K,i===baru(s)?1+s.varian:0,{x:.2,y:.76,z:.06},{r:.28,induk:g})
    else K.benda(b=>b.pasang('mainan',tabung(.32,.32,.05,{sisi:30}),{rx:PI/2,warna:'#42566b'}).pasang('kuningan',cincin(.05,.02,{sisi:14}),{rx:PI/2,z:.06}),{x:.2,y:.76,z:.05,aksi:'cap-dermaga'},g)
  }
  // Senter untuk menerangi tanggal dan dermaga di kedua peta.
  if(!s.cap||!s.sorot)K.geser(K.benda(b=>b.pasang('besi',tabung(.085,.085,.42,{sisi:16}),{y:-.21}).pasang('kuningan',tabung(.13,.09,.14,{sisi:18}),{y:.2}).pasang('lampu',tabung(.11,.11,.02,{sisi:18}),{y:.33,bahan:{terang:2.2,pancar:'#ffb02e'}}),{x:0,y:.22,z:.5,rx:-1.1}),
    [-1.02,1.02].flatMap(x=>[!s.cap&&['cap',x-.17,.24,.14],!s.sorot&&['cap-dermaga',x+.2,.8,.06]]))
  else if(s.peta<0)K.benda(b=>b.pasang('kayu',kotak(1.1,.05,.4,{r:.02})),{y:.0,z:.62})
  if(s.peta>=0){K.p('kuningan',tabung(.2,.16,.08,{sisi:20}),{z:.42}).p('kuningan',tabung(.04,.04,.3,{sisi:10}),{z:.38});penunjuk(K,s.putaran,{x:0,y:.7,z:.42,rx:-.12},{r:.38,warna:teal,dari:s0?.putaran,aksi:'putar',putar:true})}
}
function T31(K,s){
  const s0=K.sebelum?.tahap===s.tahap?K.sebelum:null
  K.p('kayu',kotak(3.4,.1,1.4,{r:.04}));for(const x of [-1.0,1.05])K.p('kuningan',tabung(.34,.3,.07,{sisi:24}),{x,y:.1,z:-.24})
  const g=K.benda(b=>piringan(b,.52),{x:-1,y:.78,z:-.2,rx:-.16,aksi:'arah'}),arah=(j,a,b)=>{if(a!==undefined&&a!==b&&!K.tangan('arah')){if(b-a<-1.9)a-=4;K.main(.6,k=>{j.rotation.z=-(a+(b-a)*k)*PI/2},{ease:'lenting'})}}
  const tanda=K.benda(b=>b.pasang('mainan',pahat([[-.07,.02],[.07,.02],[0,-.13]],.05),{y:.55,warna:bata}),{z:.04,rz:-s.arah*PI/2},g)
  const jr=x=>x.arah+(x.jauh?0:.7),jarum=K.benda(b=>b.pasang('mainan',pahat([[-.09,0],[.09,0],[0,.4]],.05),{z:.05,warna:bata}).pasang('mainan',pahat([[-.09,0],[0,-.36],[.09,0]],.05),{z:.05,warna:laut}).pasang('kuningan',tabung(.05,.05,.05,{sisi:14}),{rx:PI/2,z:.07}),{rz:-jr(s)*PI/2},g)
  putarTangan(K,g,tanda,s.arah,.5,'arah')
  arah(tanda,s0?.arah,s.arah);arah(jarum,s0&&jr(s0),jr(s))
  penunjuk(K,s.varian+1,{x:1.05,y:.72,z:-.2,rx:-.16},{r:.44,warna:teal,aksi:'cocok'})
  K.papanNama('Kompas',{x:-1.14,y:.1,z:.42,l:.8,t:.24,tinggi:.18,rx:-.2});K.papanNama('Peta',{x:1.05,y:.1,z:.42,l:.6,t:.24,tinggi:.18,rx:-.2})
  const m=K.benda(b=>b.pasang('mainan',kotak(.3,.2,.2,{r:.03}),{x:-.15,warna:laut}).pasang('mainan',kotak(.3,.2,.2,{r:.03}),{x:.15,warna:bata}),{x:s.jauh?.36:-.3,y:.1,z:.42,aksi:'laci'})
  K.tulis('S',{x:-.15,y:.1,z:.105,tinggi:.16,warna:'#ffffff'},m);K.tulis('U',{x:.15,y:.1,z:.105,tinggi:.16,warna:'#ffffff'},m)
  K.geser(m,[['laci',s.jauh?-.3:.36,.1,.42]])
  if(s0&&s0.jauh!==s.jauh&&!K.tangan('laci'))K.main(.5,k=>{m.position.x=s.jauh?-.3+.66*k:.36-.66*k})
}
const isyarat=(b,segitiga,{r=.3,warna=kuning,lampu,...l}={})=>b.pasang(lampu?'lampu':'mainan',segitiga?pahat([[-r,-r*.8],[r,-r*.8],[0,r]],.07):pahat([[-r*.82,-r*.82],[r*.82,-r*.82],[r*.82,r*.82],[-r*.82,r*.82]],.07),{...l,warna,...(lampu?{bahan:{terang:1.7,pancar:'#ffb52e'}}:{})})
function T32(K,s){
  const tiga=!!baru(s)
  K.p('kayuTua',kotak(3.4,.1,1.5,{r:.04}))
  const p=K.benda(b=>{kartu(b,1.0,1.1);isyarat(b,tiga,{y:.5,z:.08})},{x:-1.1,y:.1,z:-.35,rx:-.1});K.tulis('Peta',{y:.96,z:.06,tinggi:.18},p)
  K.p('batu',tabung(.4,.3,.3,{sisi:12}),{x:.55,y:.1,z:-.4}).p('mainan',tabung(.12,.1,.9,{sisi:14}),{x:.55,y:.35,z:-.4,warna:krem})
  K.benda(b=>{b.pasang('kayuGelap',kotak(.9,.84,.1,{r:.06}),{y:-.42});if(s.pantul)isyarat(b,tiga,{z:.09,r:.32,lampu:true});else isyarat(b,tiga,{z:.05,r:.02,warna:'#42566b'})},{x:.55,y:1.2,z:-.32,aksi:'sorot'})
  const senter=K.benda(b=>b.pasang('besi',tabung(.09,.12,.34,{sisi:16}),{rx:-1.1}).pasang('lampu',tabung(.11,.11,.03,{sisi:16}),{rx:-1.1,y:.15,z:-.3,bahan:{terang:s.pantul?3:.3}}),{x:-.15,y:.22,z:.5,ry:-.45,aksi:'sorot'})
  if(!s.pantul)K.geser(senter,[['sorot',.35,.72,.2]])
  if(s.pantul){const c=new Mesh(tabung(.06,.42,1.15,{sisi:20,r:0}),K.M.pendar({warna:'#ffe6a0',kuat:.8,pola:'kerucut'}));c.position.set(-.05,.36,.34);c.rotation.set(-.72,0,-.55);K.ke.add(c)}
  for(let i=0;i<2;i++)K.geser(K.benda(b=>b.pasang('kayu',tabung(.035,.035,.42,{sisi:8})).pasang('kayuTua',tabung(.2,.16,.07,{sisi:14})).pasang('mainan',tabung(.29,.29,.06,{sisi:28}),{y:.66,z:-.03,rx:PI/2,warna:s.beres&&i===baru(s)?'#c4f0d8':krem,bahan:bersih}).di({y:.65,z:.06},r=>isyarat(r,!!i,{r:.17,warna:i?teal:bata})),{x:.62+i*.68,y:.1,z:.42,aksi:'jalan'+i}),[['jalan'+i,-1.1,.1,.2]])
}
function gulungan(K,x,isi,aksi,ganti){
  const g=K.benda(b=>{b.pasang('mainan',kotak(1.34,1.0,.03,{r:.01}),{y:.12,warna:krem,bahan:bersih});for(const y of [.12,1.14])b.pasang('kayu',tabung(.085,.085,1.44,{sisi:18}),{x:.72,y,z:.02,rz:PI/2}).pasang('kuningan',bola(.1,{sisi:14}),{x:-.75,y:y-.1,z:.02}).pasang('kuningan',bola(.1,{sisi:14}),{x:.75,y:y-.1,z:.02})},{x,y:.12,z:-.2,rx:-.12,aksi})
  isi.forEach(([t,y,tinggi,warna])=>K.tulis(t,{y,z:.03,tinggi,maks:1.22,warna},g))
  if(ganti)K.main(.5,(_,t)=>{g.scale.y=1-.55*sin(t*PI)},{ease:'rata'})
}
function T40(K,s){
  const s0=K.sebelum?.tahap===s.tahap?K.sebelum:null
  K.p('kayuTua',kotak(3.4,.12,1.3,{r:.04}))
  ;[s.asli,salinan(s)].forEach((n,i)=>gulungan(K,i?.9:-.9,n<0?[['Tidak\ntersedia',.63,.22,'#8a5a3c']]:[[i?'Salinan':'Arsip',.92,.16,'#8a5a3c'],[arsip[n][0]+' · Alat '+arsip[n][1],.68,.17],[!i&&!n&&!s.salin?'… cm':arsip[n][2]+' cm',.4,.32,'#00675f']],i?'salinan':'asli',s0&&(i?s0.salinan!==s.salinan:s0.asli!==s.asli)))
  K.geser(K.benda(b=>b.pasang('mainan',tabung(.05,.05,.62,{sisi:12}),{rz:PI/2,x:.31,warna:laut}).pasang('kayuMuda',tabung(.05,.005,.12,{sisi:12}),{rz:PI/2,x:-.31}),{x:0,y:.2,z:.5,ry:.2,aksi:s.varian===2?'kosong':'salin'}),[[s.varian===2?'kosong':'salin',.8,.62,.1]])
}
function T41(K,s){
  K.p('kayu',kotak(3.4,.1,1.5,{r:.04}))
  const papan=(x,t1,t2,warna,aksi)=>{const g=K.benda(b=>kartu(b,1.18,.92,warna),{x,y:.1,z:-.3,rx:-.12,aksi});K.tulis(t1,{y:.72,z:.06,tinggi:.19},g);K.tulis(t2,{y:.36,z:.06,tinggi:t2.includes('\n')?.17:.28,maks:1,warna:'#00675f'},g);return g}
  papan(-.98,'12 Jun',s.belum?'Belum\ndiketahui':'…',s.belum?'#c4f0d8':krem,'belum')
  if(s.ukur){const g=papan(.3,'13 Jun','24 °C','#fff0bf','baru');K.geser(g,[['baru',-.7,.34,.42],['lama',-.98,.1,-.1]]);if(!K.sebelum?.ukur&&!K.tangan('ukur'))jatuh(K,g)}
  // Tanda tanya untuk data yang memang belum ada, dan termometer ruangan.
  if(!s.belum){const g=K.benda(b=>kartu(b,.36,.38,'#ffe39a'),{x:.62,y:.1,z:.6,rx:-.3,aksi:'belum'});K.tulis('?',{y:.19,z:.06,tinggi:.26},g);K.geser(g,[['belum',-.98,.3,-.12]])}
  const T=K.benda(b=>{b.pasang('kayuMuda',kotak(.42,1.36,.08,{r:.04})).pasang('kaca',tabung(.06,.06,1.0,{sisi:14}),{y:.22,z:.08,bahan:{kaca:[.25,.85]}}).pasang('mainan',bola(.1,{sisi:16}),{y:.08,z:.08,warna:bata}).pasang('mainan',tabung(.036,.036,s.ukur?.62:.2,{sisi:12}),{y:.2,z:.08,warna:bata});for(let i=0;i<5;i++)b.pasang('mainan',kotak(.1,.014,.02,{r:0}),{x:.13,y:.4+i*.17,z:.045,warna:tua})},{x:1.35,y:.1,z:-.3,aksi:'ukur'});if(!s.ukur)K.geser(T,[['ukur',.4,.1,.05]])
  const a=K.benda(b=>{b.pasang('kayuTua',kotak(.9,.05,.5,{r:.01}));for(const [X,Z,l,d] of [[0,-.23,.9,.05],[0,.23,.9,.05],[-.43,0,.05,.5],[.43,0,.05,.5]])b.pasang('kayuTua',kotak(l,.3,d,{r:.02}),{x:X,z:Z})},{x:-.7,y:.1,z:.42,aksi:'arsip'})
  const t=K.benda(b=>b.pasang('kayu',kotak(.96,.06,.56,{r:.02}),{}),s.arsip?{x:1.0,y:0,z:.04,ry:-.12}:{y:.3},a);K.tulis('Arsip',{y:.16,z:.262,tinggi:.18,warna:'#ffe9b0'},a)
  if(!s.arsip)K.geser(t,[['arsip',1,0,.04]])
  if(s.arsip&&K.sebelum&&!K.sebelum.arsip&&!K.tangan('arsip'))K.main(.55,k=>{t.position.set(k,.3*(1-k)+.4*sin(k*PI),.04*k);t.rotation.y=-.12*k})
}
function T42(K){
  K.p('kayu',kotak(3,.1,1.4,{r:.04}));K.R.di({x:1.1,y:.1,z:-.3},b=>lentera(b,{s:1.15}));K.pendar(1.1,.12,-.3,.9,{kuat:1.1})
  for(const s of [-1,1])K.benda(b=>{b.pasang('cat',kotak(.86,.05,.98,{r:.02}),{x:s*.43,warna:teal}).pasang('mainan',kotak(.8,.09,.9,{r:.03}),{x:s*.41,y:.04,warna:krem,bahan:bersih});for(let i=0;i<5;i++)b.pasang('mainan',kotak(i===4?.34:.58,.008,.035,{r:0}),{x:s*.41-(i===4?.12:0),y:.13,z:-.28+i*.14,warna:'#b7a888'})},{x:-.3,y:.14,z:.05,rz:s*.12})
}

function pipa(K,s,i,{y,z}){
  const s0=K.sebelum?.tahap===s.tahap?K.sebelum:null,rapat=s.cincin===i,lihat=!i||s.panel||s.tahap>0,lubang=i===bocor(s)&&!rapat,aksi=s.tahap===1?(i?'balik':'depan'):undefined
  K.p('cat',tabung(.1,.1,2.4,{sisi:18}),{x:1.2,y:y+.0,z,rz:PI/2,warna:laut})
  for(const x of [-1.1,1.1])K.p('kayuTua',kotak(.1,y,.14,{r:.02}),{x:x*.72,z})
  const meter=(x,t)=>{const g=K.benda(b=>b.pasang('kuningan',tabung(.29,.29,.12,{sisi:30}),{rx:PI/2,z:-.02}).pasang('mainan',tabung(.24,.24,.03,{sisi:30}),{rx:PI/2,z:.1,warna:krem,bahan:bersih}),{x,y,z:z+.05,aksi});K.tulis(t,{y:0,z:.14,tinggi:.2,warna:t==='2 L'?'#c03a24':tua},g)}
  meter(-1.25,'4 L');meter(1.25,s.cincin!==-1&&!s.cek?'…':lubang?'2 L':'4 L')
  if(lihat){
    K.benda(b=>b.pasang('besi',tabung(.15,.15,.2,{sisi:20}),{x:.1,rz:PI/2}),{y,z,aksi:i?'balik':'depan'})
    const c=K.benda(b=>b.pasang('mainan',cincin(.15,.055,{sisi:26}),{rz:PI/2,x:.055,warna:kuning}),{y:rapat?y:y+.32,x:rapat?0:.36,z:z+(rapat?0:.05),aksi:rapat?i?'balik':'depan':undefined})
    c.visible=rapat||!i&&!s.tahap&&s.cincin<0
    if(c.visible&&!s.tahap)K.geser(c,[!(rapat&&!i)&&['depan',0,.52,.3],s.panel&&!(rapat&&i)&&['balik',0,1.2,-.42]])
    if(rapat&&s0&&s0.cincin!==i&&!K.tangan(i?'balik':'depan'))K.main(.45,k=>{c.position.set(.36*(1-k),y+.32*(1-k),z)},{ease:'lenting'})
    if(lubang){K.hujan([[0,y-.12,z+.04]],.1,{kali:5,jeda:.35,detik:.5});const g=new Mesh(tabung(.3,.29,.015,{sisi:24}),K.cair());g.userData.cair=true;g.position.set(0,i?.1:.1,z+.05);g.scale.z=.6;K.ke.add(g)}
  }
  if(i&&s.tahap===0){
    const t=K.benda(b=>b.pasang('kayuMuda',kotak(.72,.56,.06,{r:.03}),{y:-.28}).pasang('kuningan',bola(.05,{sisi:12}),{x:.25,y:-.05,z:.05}),{x:s.panel?.56:0,y,z:z+.24,aksi:'panel'})
    K.geser(t,[['panel',s.panel?0:.56,y,z+.24]],{dari:[s.panel?.56:0,y,z+.24],ikut:q=>{t.position.x=max(0,min(.56,q.x))}})
    if(s0&&s0.panel!==s.panel&&!K.tangan('panel'))K.main(.45,k=>{t.position.x=.56*(s.panel?k:1-k)})
  }
  K.papanNama(i?'Belakang · 13 Jun':'Depan · 12 Jun',{x:0,y:i?y+.24:y-.42,z:z+(i?.02:.22),l:1.32,t:.24,tinggi:.165})
}
function T5(K,s){
  K.p('kayu',kotak(3.4,.1,1.5,{r:.04})).p('bata',kotak(3.3,1.62,.12,{r:.03}),{y:.08,z:-.62})
  pipa(K,s,1,{y:1.2,z:-.42});pipa(K,s,0,{y:.52,z:.3})
  if(s.tahap===2){const g=K.benda(b=>kartu(b,.86,.62,s.laporan===4?'#c4f0d8':'#ffe39a'),{x:.95,y:.1,z:.62,rx:-.3,aksi:s.laporan===4?'kembali':'nilai'});K.tulis('Salinan',{y:.46,z:.06,tinggi:.14},g);K.tulis(s.laporan+' L',{y:.22,z:.06,tinggi:.26,warna:'#00675f'},g)}
  if(s.tahap===1){
    // Dua catatan dibawa ke papan laporan, atau dikembalikan ke dekat pipanya.
    K.p('kayuMuda',kotak(1.24,.05,.44,{r:.02}),{y:.09,z:.8})
    ;['depan','balik'].forEach((n,i)=>{
      const k=i?1:-1,di=[[k*1.2,.1,.72],[k*.3,.14,.82]],[x,y,z]=di[+s[n]],g=K.benda(b=>kartu(b,.56,.4,s[n]?'#c4f0d8':'#ffe39a'),{x,y,z,rx:s[n]?-1:-.35,aksi:n})
      K.tulis(i?'13 Jun':'12 Jun',{y:.26,z:.06,tinggi:.1},g);K.tulis('4 L',{y:.1,z:.06,tinggi:.15,warna:'#00675f'},g)
      K.geser(g,[[n,...di[+!s[n]]]])
    })
  }
  if(s.tahap===0)return ()=>K.main(.2,()=>{})
}

const jalur=[t=>[-.1+1.4*t,.3-.72*t],t=>[-.1+1.4*t+.12*sin(t*PI),.3-.72*t+.72*sin(t*PI)]]
function T6(K,s){
  const s0=K.sebelum,pilih=s.jalur>=0?s.jalur:s.rencana
  K.p('kayu',kotak(3.5,.12,1.75,{r:.05})).p('mainan',kotak(3.34,.03,1.59,{r:.01}),{y:.11,warna:'#4fb9d0',bahan:{...bersih,kasar:.5}})
  const pulau=(x,z,r,w='pasir')=>K.p('pasir',tabung(r,r*.86,.1,{sisi:22}),{x,y:.12,z}).p(w==='pasir'?'pasir':'rumput',tabung(r*.82,r*.74,.05,{sisi:20}),{x,y:.21,z,warna:w==='pasir'?'#f0d29c':undefined})
  pulau(-1.35,.3,.34);pulau(-.1,.42,.3,'rumput');pulau(1.36,-.5,.36,'rumput')
  for(let j=0;j<2;j++){const f=jalur[j],terhalang=s.ukur&&s.tahap===1&&j!==aman(s);K.benda(b=>{for(let i=1;i<9;i++){const [x,z]=f(.1+i*.09);b.pasang('mainan',tabung(.05,.05,.03,{sisi:10}),{x,y:.14,z,warna:terhalang?'#e2553d':pilih===j?kuning:'#e6f6f8'})}},{aksi:'rute'+j});K.papanNama(j?'Luar':'Dekat',j?{x:.98,y:.13,z:.62,l:.56,t:.2,tinggi:.15,rx:-.25}:{x:.42,y:.16,z:-.44,l:.6,t:.2,tinggi:.15,rx:-.1})
    if(terhalang){const [x,z]=f(.5);K.benda(b=>{for(const q of [-1,1])b.pasang('mainan',kotak(.34,.07,.07,{r:.02}),{y:-.035,rz:q*PI/4,warna:bata})},{x,y:.36,z})}}
  // Penanda jalur dekat, bendera angin di pos, dan dermaga tujuan.
  const nyala=s.tanda&&(s.tahap!==1||!s.ukur||s.angin)
  K.benda(b=>b.pasang('mainan',tabung(.1,.06,.36,{sisi:12}),{warna:bata}).pasang('mainan',tabung(.082,.075,.1,{sisi:12}),{y:.12,warna:krem}).pasang(nyala?'lampu':'lampuMati',bola(.075,{sisi:12}),{y:.35,...(nyala?{warna:'#ffd257',bahan:{terang:2.4,pancar:'#ffb02e'}}:{})}),{x:.7,y:.13,z:-.32,aksi:'tanda'})
  if(nyala)K.pendar(.7,.145,-.32,.34,{kuat:1.1})
  K.benda(b=>rumah(b,{l:.9,t:.66,d:.7,s:.36}),{x:-.18,y:.25,z:.36,aksi:'pos'})
  const angin=s.ukur&&s.angin,bendera=K.benda(b=>b.pasang('kain',pahat([[0,0],[.34,-.09],[0,-.18]],.015,{r:0}),{warna:bata}),{x:.1,y:.82,z:.44,rz:angin?0:-1.25,aksi:'ukur'});K.p('kayu',tabung(.02,.02,.62,{sisi:8}),{x:.1,y:.24,z:.44})
  if(angin)K.main(2.4,(_,t)=>{bendera.rotation.y=.35*sin(t*TAU*4)},{ease:'rata'})
  K.benda(b=>b.pasang('kayuTua',kotak(.52,.08,.3,{r:.02}),{x:-.16,z:.16}).pasang('kayu',tabung(.02,.02,.6,{sisi:8}),{x:.12,z:-.1}).pasang('kain',kotak(.3,.2,.015,{r:.004}),{x:.28,y:.42,z:-.1,warna:s.izin?(s.tertutup?bata:hijau):'#f4f1e6'}),{x:1.3,y:.24,z:-.46,aksi:s.izin?s.tertutup?'titip':'antar':'izin'})
  if(s.izin)K.papanNama(s.tertutup?'Tutup':'Buka',{x:1.3,y:1.0,z:-.6,l:.66,t:.24,tinggi:.17})
  K.papanNama('Pangkal',{x:-1.32,y:.13,z:.7,l:.72,t:.2,tinggi:.14,rx:-.25});K.papanNama('Pos',{x:-.12,y:.13,z:.78,l:.46,t:.2,tinggi:.14,rx:-.25});K.papanNama('Dermaga',{x:1.36,y:.13,z:-.12,l:.74,t:.2,tinggi:.14,rx:-.25})
  if(!s.pos||s.bekal){const g=K.benda(b=>krat(b,{s:.3}),{x:-1.44,y:.26,z:.12,aksi:'bekal'});if(!s.bekal)K.geser(g,[['bekal',-1.02,.3,.42]])}if(s.bekal)K.benda(b=>b.pasang('mainan',tabung(.12,.12,.03,{sisi:16}),{rx:PI/2,warna:hijau}),{x:-1.44,y:.68,z:.12})
  // Kapal kecil membawa peti dari pangkal ke pos, lalu ke dermaga.
  const tempat=q=>q.peti&&!q.tertutup?2:q.tahap===2||q.jalur>=0&&q.beres?(q.tertutup?1:2):q.pos?1:0,T=[[-1.02,.42],[-.42,.56],[1.0,-.24]],n=tempat(s),n0=s0?.id==='T6'?tempat(s0):n
  const kapal=K.benda(b=>{b.pasang('mainan',pahat([[-.24,.12],[.26,.12],[.17,-.03],[-.16,-.03]],.2,{r:.02}),{y:.03,warna:krem}).pasang('kayuGelap',kotak(.42,.02,.2,{r:.005}),{y:.12}).pasang('kayu',tabung(.016,.016,.46,{sisi:6}),{x:.06,y:.12}).pasang('kain',pahat([[.0,.18],[.2,.2],[.0,.55]],.012,{r:0}),{x:.07,warna:'#ff9d4d'})},{x:T[n][0],y:.14,z:T[n][1],s:1.2})
  if(!s.peti){
    const g=K.benda(b=>b.pasang('kuningan',kotak(.14,.12,.14,{r:.02})),{x:-.12,y:.13},kapal),di=(x,y,z)=>[(x-T[n][0])/1.2,(y-.14)/1.2,(z-T[n][1])/1.2]
    if(s.tahap===2&&s.izin)K.geser(g,[['antar',...di(1.16,.34,-.36)],['titip',...di(.12,.3,.26)]])
  }
  if(s.tahap<2){
    const tengah=j=>{const [x,z]=jalur[j](.5);return ['rute'+j,x,.14,z]}
    K.geser(kapal,[(s.tahap||s.rencana!==0)&&tengah(0),(s.tahap||s.rencana!==1)&&tengah(1),!s.tahap&&['pos',T[1][0],.14,T[1][1]]])
  }
  if(n!==n0){const f=n===2&&n0===1?jalur[max(0,s.jalur)]:t=>[T[n0][0]+(T[n][0]-T[n0][0])*t,T[n0][1]+(T[n][1]-T[n0][1])*t];K.main(1.6,k=>{const [x,z]=f(k),d=1-k;kapal.position.set(x*(1-(k>.9?(k-.9)*10:0))+T[n][0]*(k>.9?(k-.9)*10:0),.14+.02*sin(k*20)*d,z*(1-(k>.9?(k-.9)*10:0))+T[n][1]*(k>.9?(k-.9)*10:0))})}
  if(s.peti)jatuh(K,K.benda(b=>b.pasang('mainan',kotak(.26,.2,.2,{r:.03}),{warna:kuning}).pasang('kuningan',kotak(.27,.04,.21,{r:.01}),{y:.12}),s.tertutup?{x:.12,y:.25,z:.26,aksi:s.alat?'kirim':'alat'}:{x:1.16,y:.32,z:-.36,aksi:'kirim'}),s0?.peti||K.tangan('antar')||K.tangan('titip'))
}

const susun={'T0-0':T0,'T0-1':T0,'T1-0':T10,'T1-1':T11,'T2-0':T20,'T2-1':T21,'T3-0':T30,'T3-1':T31,'T3-2':T32,'T4-0':T40,'T4-1':T41,'T4-2':T42,'T5-0':T5,'T5-1':T5,'T5-2':T5,'T6-0':T6,'T6-1':T6,'T6-2':T6}
/** Isi panggung untuk satu keadaan meja Tauhid. */
export const meja=s=>({kunci:JSON.stringify({...s,bantuan:0}),sejenis:s.id,keadaan:s,w:1.75,uji:s.beres,coba:!s.beres,bangun:K=>susun[posisi(s)](K,s)||(()=>Promise.resolve())})
