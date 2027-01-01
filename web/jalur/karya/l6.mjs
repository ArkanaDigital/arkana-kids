// Kota Listrik: menutup celah rangkaian, membandingkan seri dan paralel, lalu menyalakan kota dari denahnya.
import {bola,bubut,cincin,kotak,lengkungProfil,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {papanNama,tokohDi} from './alat.mjs'

const {PI,atan2,hypot}=Math
export const panggung=({tegak})=>({suasana:'malam',lapang:[1.75,-1.75],bawah:150,angkat:tegak?50:42,titik:tegak?[[-1.55,0,1.75],[1.55,0,1.75],[-1.5,.4,-1.4],[1.5,.4,-1.4]]:[[-2.6,0,1.6],[2.6,0,1.6],[-2.5,1.05,-1.3],[2.5,1.05,-1.3]]})
const Y=.1,tembaga='#ef8b3b'
const alas=(P,l,d,z)=>P.rakit(r=>r.pasang('mainan',kotak(l,.07,d,{r:.06,ruas:2}),{warna:'#21436b',bahan:{pancar:'#2a5a94',terang:.25}}).pasang('kayu',kotak(l+.14,.05,d+.14,{r:.03}),{y:-.01,warna:'#c98f52'}),{z},{tetap:true})
/** Kawat lurus bersiku lewat titik [x,z]. lompat: nomor ruas yang melompati kawat lain di titik x-nya. */
function kawat(r,titik,{warna=tembaga,lompat}={}){
  const o={warna,bahan:{pancar:warna,terang:.25}}
  titik.forEach(([x,z],i)=>{
    r.pasang('mainan',bola(.03,{sisi:10}).translate(0,-.03,0),{x,y:Y,z,...o})
    if(!i)return
    const [a,b]=titik[i-1],l=hypot(x-a,z-b)
    if(lompat?.ruas===i){const d=.1;r.pasang('mainan',tali([[a,Y,z],[lompat.x-d-.02,Y,z],[lompat.x-d*.6,Y+.1,z],[lompat.x,Y+.14,z],[lompat.x+d*.6,Y+.1,z],[lompat.x+d+.02,Y,z],[x,Y,z]],{r:.027,sisi:8,ruas:60}),o)}
    else r.pasang('mainan',tabung(.027,.027,l,{sisi:10}).rotateZ(-PI/2),{x:a,y:Y,z:b,ry:-atan2(z-b,x-a),...o})
  })
}
const benda={
  // Kutub positif di kanan, ditandai tutup kuning dan tonjolan.
  baterai(r){r.pasang('mainan',tabung(.13,.13,.4,{sisi:26}).rotateZ(-PI/2).translate(0,.13,0),{x:-.3,warna:'#3f83cf'}).pasang('mainan',tabung(.131,.131,.17,{sisi:26}).rotateZ(-PI/2).translate(0,.13,0),{x:.1,warna:'#f3b83a'}).pasang('besi',tabung(.05,.05,.05,{sisi:16}).rotateZ(-PI/2).translate(0,.13,0),{x:.27,warna:'#dfe7ec'})
    for(const [x,t] of [[.19,1],[-.2,0]]){r.pasang('mainan',kotak(.11,.012,.028,{r:0}),{x,y:.262,warna:'#ffffff'});if(t)r.pasang('mainan',kotak(.028,.012,.11,{r:0}),{x,y:.262,warna:'#ffffff'})}},
  paku(r){r.pasang('besi',tabung(.035,.035,.48,{sisi:16}).rotateZ(-PI/2).translate(0,.06,0),{x:-.24,warna:'#c9d3da',bahan:{pancar:'#9fb0bb',terang:.25}}).pasang('besi',tabung(.09,.09,.03,{sisi:20}).rotateZ(-PI/2).translate(0,.06,0),{x:-.28,warna:'#c9d3da',bahan:{pancar:'#9fb0bb',terang:.25}}).pasang('besi',bubut([[.035,0],[0,.1]],{sisi:16}).rotateZ(-PI/2).translate(0,.06,0),{x:.24,warna:'#c9d3da'})},
  kayu(r){r.pasang('kayu',kotak(.56,.1,.13,{r:.02}),{warna:'#d9a566'})},
  penghapus(r){r.pasang('mainan',kotak(.3,.14,.22,{r:.04,ruas:2}),{x:.1,warna:'#fff6e4'}).pasang('mainan',kotak(.24,.15,.23,{r:.02}),{x:-.12,warna:'#e2553d'})},
  kabel(r){for(let i=0;i<3;i++)r.pasang('mainan',cincin(.17-.012*i,.026,{sisi:30}),{y:i*.045,warna:tembaga});r.pasang('mainan',tali([[.16,.03,0],[.25,.03,.08],[.32,.03,.03]],{r:.025,sisi:8,ruas:10}),{warna:tembaga})},
  sakelar(r){r.pasang('mainan',kotak(.52,.06,.3,{r:.03,ruas:2}),{warna:'#fff6e4'});for(const x of [-.18,.18])r.pasang('kuningan',tabung(.045,.045,.05,{sisi:16}),{x,y:.05});r.pasang('kuningan',kotak(.4,.03,.06,{r:.01}).translate(.2,0,0),{x:-.18,y:.11,rz:.42}).pasang('mainan',bola(.05,{sisi:14}).translate(0,-.05,0),{x:.2,y:.31,warna:'#e2553d'})}
}
const dudukan=r=>r.pasang('mainan',tabung(.15,.13,.07,{sisi:28}),{warna:'#22394a'}).pasang('besi',tabung(.075,.075,.09,{sisi:20}),{y:.06,warna:'#c9d3da'})
/** Bola lampu. atur(k): 0 padam, 1 paling terang. lepas() mengangkat bolanya dari dudukan. */
function lampu(P,x,z,k0=0,o){
  const alasnya=P.rakit(dudukan,{x,y:Y-.03,z},o),g=P.rakit(()=>{},{x,y:Y+.1,z},o)
  let kaca=null,cahaya=[]
  const buang=()=>{if(kaca)P.D.hapus(kaca);kaca=null;cahaya.forEach(f=>f());cahaya=[]}
  const atur=k=>{
    buang();kaca=P.D.rakit(r=>{
      r.pasang('mainan',bubut(lengkungProfil([[.06,0],[.075,.05],[.15,.16],[.155,.25],[.1,.34],[0,.37]],20),{sisi:28}),k?{warna:'#ffe9a8',bahan:{pancar:'#ffc848',terang:.35+k}}:{warna:'#9fb3bf',bahan:{kasar:.25}})
    },{},g)
    if(k)cahaya=[P.pendar(x,Y+.01,z,.3+.5*k,{kuat:.35+k*.8}),P.pendar(x,Y+.3,z+.16,.2+.34*k,{tegak:true,kuat:.3+k*.7})]
  }
  P.sisa(buang);atur(k0)
  return {g,alas:alasnya,atur,x,z,async lepas(ke){atur(0);P.bunyi.main('klik',{kuat:.4});await P.D.ke(g,ke,.7,{tinggi:.3})}}
}
/** Butir cahaya yang mengalir di sepanjang jalur tertutup. Mengembalikan penghentinya. */
function arus(P,jalur,{laju=.7,n=7}={}){
  const t=[...jalur,jalur[0]],l=t.slice(1).map(([x,z],i)=>hypot(x-t[i][0],z-t[i][1])),semua=l.reduce((a,b)=>a+b),butir=Array.from({length:n},()=>P.rakit(r=>r.pasang('mainan',bola(.045,{sisi:10}).translate(0,-.045,0),{warna:'#fff3c4',bahan:{pancar:'#ffe27a',terang:1.4}}),{y:Y+.03}))
  const henti=P.M.ambien(w=>butir.forEach((g,i)=>{let d=(w*laju+semua*i/n)%semua,k=0;while(d>l[k]&&k<l.length-1)d-=l[k++];const q=d/l[k];g.position.x=t[k][0]+(t[k+1][0]-t[k][0])*q;g.position.z=t[k][1]+(t[k+1][1]-t[k][1])*q}))
  P.sisa(henti)
  return ()=>{henti();for(const g of butir)g.visible=false}
}
const depan=.38,belakang=-1,sisi=1.15,kotakJalur=[[-sisi,depan],[-sisi,belakang],[sisi,belakang],[sisi,depan]]
const bingkaiKawat=(P,celah)=>P.rakit(r=>{
  if(!celah)return kawat(r,[...kotakJalur,kotakJalur[0]])
  kawat(r,[[celah[0]-.3,belakang],[-sisi,belakang],[-sisi,depan],[sisi,depan],[sisi,belakang],[celah[0]+.3,belakang]])
  for(const s of [-1,1])r.pasang('kuningan',tabung(.05,.05,.07,{sisi:16}),{x:celah[0]+s*.3,y:Y-.03,z:belakang})
})
const taruhBaterai=(P,x,z=depan)=>P.rakit(benda.baterai,{x,y:Y-.03,z})
const nampan=(P,daftar,J)=>daftar.map((n,i)=>{
  const x=(i-(daftar.length-1)/2)*J
  P.rakit(r=>r.pasang('mainan',tabung(.38,.35,.05,{sisi:36}),{warna:'#fff6e4',bahan:{pancar:'#fff6e4',terang:.12}}),{x,z:1.4})
  const g=P.rakit(r=>n==='lampu'?r.di({},q=>{dudukan(q);q.pasang('mainan',bubut(lengkungProfil([[.06,0],[.075,.05],[.15,.16],[.155,.25],[.1,.34],[0,.37]],20),{sisi:28}),{y:.12,warna:'#9fb3bf',bahan:{kasar:.25}})}):benda[n](r),{x,y:.05,z:1.4})
  P.D.muncul(g,{tunda:i*.08});return {g,n}
})
const skema=(...d)=>`<svg viewBox="0 0 92 52" width="92" height="52" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${d.map(p=>`<path d="${p}"/>`).join('')}</g></svg>`
const lampuSkema=(x,y)=>`M${x-7} ${y}a7 7 0 1 0 14 0a7 7 0 1 0-14 0M${x-5} ${y-5}l10 10M${x+5} ${y-5}l-10 10`
const gambarSkema={
  Seri:skema('M42 42H10V12H23M37 12H55M69 12H82V42H49','M42 35V49M49 31V53',lampuSkema(30,12),lampuSkema(62,12)),
  Paralel:skema('M42 44H10V10H39M53 10H82V44H49M10 27H39M53 27H82','M42 38V50M49 34V52',lampuSkema(46,10),lampuSkema(46,27))
}
/** Simbol rangkaian di kartu tegak, berpusat di (0,0). */
const simbol={
  baterai(r,o){for(const s of [-1,1])r.pasang('mainan',kotak(.26,.03,.03,{r:0}),{x:s*.2,y:-.015,...o});r.pasang('mainan',kotak(.03,.36,.03,{r:0}),{x:.06,y:-.18,...o}).pasang('mainan',kotak(.055,.2,.03,{r:0}),{x:-.06,y:-.1,...o})},
  lampu(r,o){for(const s of [-1,1])r.pasang('mainan',kotak(.16,.03,.03,{r:0}),{x:s*.25,y:-.015,...o}).pasang('mainan',kotak(.32,.03,.03,{r:0}).translate(0,-.015,0),{rz:s*PI/4,...o});r.pasang('mainan',cincin(.17,.016,{sisi:40}).rotateX(PI/2),o)},
  sakelar(r,o){for(const s of [-1,1])r.pasang('mainan',kotak(.2,.03,.03,{r:0}),{x:s*.24,y:-.015,...o}).pasang('mainan',bola(.032,{sisi:12}).translate(0,-.032,0),{x:s*.14,...o});r.pasang('mainan',kotak(.3,.03,.03,{r:0}).translate(.15,-.015,0),{x:-.14,rz:.5,...o})}
}
const bangunan={
  rumah(r){r.pasang('mainan',kotak(.52,.34,.42,{r:.02}),{warna:'#e9d3ad'}).pasang('mainan',pahat([[-.33,0],[.33,0],[0,.26]],.48,{r:.02}),{y:.33,warna:'#e2553d'}).pasang('mainan',kotak(.12,.2,.02,{r:.01}),{x:-.13,z:.215,warna:'#8a5f38'});return [[.12,.14,.22,.15,.13]]},
  mercusuar(r){r.pasang('mainan',tabung(.24,.22,.08,{sisi:26}),{warna:'#9a968f'});for(let i=0;i<4;i++)r.pasang('mainan',tabung(.19-.02*i,.17-.02*i,.17,{sisi:26,r:0}),{y:.07+.17*i,warna:i%2?'#e2553d':'#fff6e4'});r.pasang('mainan',tabung(.17,.17,.035,{sisi:26}),{y:.74,warna:'#22394a'}).pasang('mainan',bubut([[.15,0],[.1,.08],[0,.15]],{sisi:26}),{y:.95,warna:'#2b9a9b'});return [[0,.775,.03,.2,.17]]},
  gudang(r){r.pasang('mainan',kotak(.6,.26,.44,{r:.02}),{warna:'#8fb7c9'}).pasang('mainan',tabung(.3,.3,.46,{sisi:30}).rotateX(PI/2),{y:.24,sy:.55,z:-.23,warna:'#4f7f95'}).pasang('mainan',kotak(.24,.2,.02,{r:.01}),{x:-.1,z:.225,warna:'#33566a'});return [[.17,.1,.23,.13,.11]]}
}

export const babak=P=>[async s=>{
  const {D,tegak}=P,J=tegak?1:1.35
  P.sekali(()=>{tokohDi(P,tegak?1.3:2.3,-1,tegak);alas(P,2.75,1.85,-.31)})
  if(s.celah){
    const c=[.5];bingkaiKawat(P,c);taruhBaterai(P,0);const L=lampu(P,-.5,belakang);P.pendar(.5,Y+.02,belakang,.34,{pola:'cincin',kuat:1.5,warna:'#8fe3ff'})
    const barang=nampan(P,s.celah,J);P.kata(P.pembuka,s.kata)
    await P.seret({barang,tujuan:[{di:[.5,Y,belakang]}],cukup:1,cocok:b=>P.isi.hantar[b.n]||'salahcelah',async taruh(b){await D.ke(b.g,[.5,Y,belakang],.45);P.bunyi.main('kunci',{kuat:.4});L.atur(.55);arus(P,kotakJalur)}});if(P.mati)return
    P.hore([-.5,.7,belakang])
  }else if(s.tambah){
    bingkaiKawat(P);taruhBaterai(P,-.42);const L=lampu(P,0,belakang,.4);let henti=arus(P,kotakJalur,{laju:.45});P.pendar(.42,Y+.03,depan,.36,{pola:'cincin',kuat:1.5,warna:'#8fe3ff'})
    const barang=nampan(P,s.tambah,J);P.kata(P.pembuka,s.kata)
    await P.seret({barang,tujuan:[{di:[.42,Y,depan]}],cukup:1,cocok:b=>b.n===s.jawab||'salahtambah',async taruh(b){await D.ke(b.g,[.42,Y-.03,depan],.45);P.bunyi.main('kunci',{kuat:.4});L.atur(1);henti();henti=arus(P,kotakJalur,{laju:1})}});if(P.mati)return
    P.hore([0,.7,belakang])
  }else{
    bingkaiKawat(P);taruhBaterai(P,0);const a=lampu(P,-.5,belakang,.8);let henti=arus(P,kotakJalur,{laju:.8})
    P.kata(P.pembuka,s.kata);await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:s.salah});if(P.mati)return
    henti();a.atur(0);const b=lampu(P,.5,belakang);for(const g of [b.alas,b.g])D.muncul(g);P.bunyi.main('taruh',{kuat:.4});await P.jeda(500);if(P.mati)return
    a.atur(.25);b.atur(.25);arus(P,kotakJalur,{laju:.4});P.hore([.5,.7,belakang])
  }
  await P.cerita(s.umpan)
},async s=>{
  const {M,tegak}=P
  P.sekali(()=>{tokohDi(P,tegak?1.3:2.3,-1,tegak);alas(P,2.75,2.1,-.31)})
  if(s.lepas==='seri'){
    bingkaiKawat(P);taruhBaterai(P,0);const a=lampu(P,-.5,belakang,.55),b=lampu(P,.5,belakang,.55),henti=arus(P,kotakJalur)
    P.kata(P.pembuka,s.kata);await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:s.salah});if(P.mati)return
    henti();a.atur(0);await b.lepas([.72,Y,-.35]);if(P.mati)return
  }else if(s.lepas){
    const tengah=-.34,d=depan+.1,luar=[[-sisi,d],[-sisi,belakang-.1],[sisi,belakang-.1],[sisi,d]],dalam=[[-sisi,d],[-sisi,tengah],[sisi,tengah],[sisi,d]]
    P.rakit(r=>{kawat(r,[...luar,luar[0]]);kawat(r,[[-sisi,tengah],[sisi,tengah]])});taruhBaterai(P,0,d)
    const a=lampu(P,0,tengah,.55),b=lampu(P,0,belakang-.1,.55);arus(P,dalam);const henti=arus(P,luar)
    P.kata(P.pembuka,s.kata);await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:s.salah});if(P.mati)return
    henti();await b.lepas([.62,Y,-.72]);if(P.mati)return
    a.atur(.55)
  }else{
    // Rumah boneka dua lantai dilihat dari depan, tiap kamar punya lampunya sendiri.
    const T=panggung({tegak});P.bingkai(tegak?[[-1.5,0,.8],[1.5,0,.8],[-1.4,2.5,-.6],[1.4,2.5,-.6]]:[[-2.6,0,.9],[2.6,0,.9],[-2.5,2.3,-.6],[2.5,2.3,-.6]],{angkat:tegak?16:12});P.sisa(()=>P.bingkai(T.titik,{angkat:T.angkat}))
    const kamar=[[-.56,.12,'#f2c9b0'],[.56,.12,'#bfe0c8'],[-.56,.94,'#bcd6ee'],[.56,.94,'#ead2ee']]
    P.rakit(r=>{
      for(const [x,y,w] of kamar)r.pasang('mainan',kotak(1.04,.76,.05,{r:0}),{x,y,z:-.4,warna:w})
      for(const x of [-1.11,0,1.11])r.pasang('mainan',kotak(.08,1.62,.84,{r:.02}),{x,y:.1,warna:'#fff1d0'});for(const y of [.06,.86,1.68])r.pasang('mainan',kotak(2.3,.07,.86,{r:.02}),{y,warna:'#fff1d0'})
      r.pasang('mainan',pahat([[-1.3,0],[1.3,0],[0,.62]],.9,{r:.03}),{y:1.74,warna:'#e2553d'})
      r.pasang('kayu',kotak(.5,.2,.3,{r:.02}),{x:-.62,y:.12,warna:'#c98f52'}).pasang('mainan',kotak(.5,.3,.26,{r:.04,ruas:2}),{x:.6,y:.12,z:-.2,warna:'#3f83cf'}).pasang('mainan',kotak(.62,.14,.34,{r:.04,ruas:2}),{x:-.6,y:.93,warna:'#58ab62'}).pasang('mainan',kotak(.18,.1,.3,{r:.04,ruas:2}),{x:-.8,y:1.06,warna:'#fff6e4'}).pasang('kayu',kotak(.4,.34,.16,{r:.02}),{x:.62,y:.93,z:-.28,warna:'#b98049'})
    },{z:-.5})
    const nyala=kamar.map(([x,y])=>{const g=P.rakit(r=>r.pasang('mainan',bola(.08,{sisi:16}).translate(0,-.08,0),{warna:'#ffe9a8',bahan:{pancar:'#ffc848',terang:1.2}}),{x,y:y+.62,z:-.42});let f=null;const atur=ya=>{g.visible=ya;f?.();f=ya?P.pendar(x,y+.5,-.06,.46,{tegak:true,kuat:.75}):null};atur(true);return atur})
    P.kata(P.pembuka,s.kata);await P.pilih({opsi:s.opsi.map(teks=>({teks,gambar:gambarSkema[teks]})),benar:s.opsi.indexOf(s.jawab),salah:s.salah});if(P.mati)return
    P.bunyi.main('klik',{kuat:.45});let t0,ya=true
    P.sisa(M.ambien(t=>{if(t-(t0??=t-2)<1.6)return;t0=t;ya=!ya;nyala[1](ya)}))
  }
  P.hore([0,.9,-.5]);await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,J=tegak?.95:1.1
  P.sekali(()=>{tokohDi(P,tegak?1.3:2.4,-1,tegak)})
  if(s.simbol){
    const o={warna:'#ffe27a',bahan:{pancar:'#ffd75e',terang:.9}},n=s.simbol.length
    const tujuan=s.simbol.map((nama,i)=>{const x=(i-1)*J;P.rakit(r=>r.pasang('mainan',kotak(.86,.07,1.35,{r:.05,ruas:2}),{z:-.1,warna:'#21436b',bahan:{pancar:'#2a5a94',terang:.25}}),{x,z:-.5});P.rakit(r=>simbol[nama](r,o),{x,y:.1,z:-.92,rx:-PI/2});P.rakit(r=>r.pasang('mainan',tabung(.33,.33,.02,{sisi:36}),{y:.06,warna:'#3a6ca3',bahan:{pancar:'#3a6ca3',terang:.3}}),{x,z:-.28});return {nama,di:[x,.09,-.28]}})
    const barang=nampan(P,[s.simbol[1],s.simbol[2],s.simbol[0]],tegak?1:1.35);P.kata(P.pembuka,s.kata)
    await P.seret({barang,tujuan,cocok:(b,t)=>b.n===t.nama||'salahsimbol',async taruh(b,t){await D.ke(b.g,t.di,.45);P.bunyi.main('plup',{kuat:.35})}});if(P.mati||n<1)return
    P.hore([0,.6,-.5]);await P.jeda(1200);return
  }
  alas(P,3.06,2.95,.08)
  const zb=-.62,zBus=1,zs=.56,balik=-1.2,kanan=1.4,zBat=1.36,garis='#9cc4ea'
  // Kawat B menyeberangi kawat A, jadi anak harus mengikuti garisnya, bukan menebak dari letaknya.
  const sak={B:{x:-J,jalur:[[-J,zs-.2],[-J,.1],[.16,.1],[.16,zb]],lompat:{ruas:2,x:0}},A:{x:0,jalur:[[0,zs-.2],[0,-.2],[-J,-.2],[-J,zb]]},C:{x:J,jalur:[[J,zs-.2],[J,zb]]}},letak={rumah:-J,mercusuar:0,gudang:J}
  P.rakit(r=>{
    const w={warna:garis};kawat(r,[[-.3,zBat],[-1.36,zBat],[-1.36,zBus],[J,zBus]],w);kawat(r,[[.3,zBat],[kanan,zBat],[kanan,balik],[-J,balik]],w)
    for(const k in sak){kawat(r,[[sak[k].x,zBus],[sak[k].x,zs+.2]],w);kawat(r,sak[k].jalur,{...w,lompat:sak[k].lompat})}
    for(const n in letak)kawat(r,[[letak[n],zb],[letak[n],balik]],w)
  })
  const bat=P.rakit(benda.baterai,{y:Y-.03,z:zBat});bat.rotation.y=PI;bat.position.y=Y-.03
  const gedung=Object.fromEntries(Object.keys(letak).map(n=>{let jendela;P.rakit(r=>{jendela=bangunan[n](r)},{x:letak[n],y:.07,z:zb-.06});const g=P.rakit(r=>{for(const [x,y,z,l,t] of jendela)r.pasang('mainan',n==='mercusuar'?tabung(l/2,l/2,t,{sisi:22}):kotak(l,t,.02,{r:.01}),{x,y,z:n==='mercusuar'?0:z,warna:'#ffe9a8',bahan:{pancar:'#ffc848',terang:1.3}})},{x:letak[n],y:.07,z:zb-.06}),m=P.rakit(r=>{for(const [x,y,z,l,t] of jendela)r.pasang('mainan',n==='mercusuar'?tabung(l/2*.98,l/2*.98,t,{sisi:22}):kotak(l,t,.018,{r:.01}),{x,y,z:n==='mercusuar'?0:z-.002,warna:'#33475a'})},{x:letak[n],y:.07,z:zb-.06});g.visible=false;return [n,{nyala(){g.visible=true;m.visible=false;const [x,y,z]=jendela[0];P.pendar(letak[n]+x,y+.18,zb+z+.05,n==='mercusuar'?.75:.42,{tegak:true,kuat:1});P.pendar(letak[n],.09,zb+.2,.75,{kuat:.8})}}]}))
  const sasaran=Object.keys(sak).map(k=>{
    const {x}=sak[k],untuk=Object.keys(P.isi.denah).find(n=>P.isi.denah[n]===k)
    const g=P.rakit(r=>{r.pasang('mainan',kotak(.5,.05,.56,{r:.04,ruas:2}),{warna:'#fff6e4',bahan:{pancar:'#fff6e4',terang:.15}});for(const z of [-.2,.2])r.pasang('kuningan',tabung(.05,.05,.05,{sisi:16}),{y:.045,z})},{x,y:.07,z:zs})
    const tuas=P.rakit(r=>r.pasang('mainan',kotak(.07,.04,.42,{r:.015}).translate(0,0,-.2),{warna:'#e2553d'}),{x,y:.17,z:zs+.2});tuas.rotation.y=-.62
    P.tulis(k,[x-.13,.13,zs+.05],{rx:-PI/2,tinggi:.25,warna:'#12344a'})
    return {g,k,untuk,tuas,titik:[x,.15,zs],goyang(){M.gerak.dari(.4,(_,q)=>{tuas.rotation.y=-.62+.14*Math.sin(q*PI*3)},{atas:tuas})}}
  })
  P.kata(P.pembuka,s.kata)
  await P.ketuk({sasaran,benar:b=>s.nyala.includes(b.untuk),salah:'salahdenah',jangkau:95,async kena(b){
    P.bunyi.main('kunci',{kuat:.5});await M.gerak.dari(.25,k=>{b.tuas.rotation.y=-.62*(1-k)},{atas:b.tuas});if(P.mati)return
    gedung[b.untuk].nyala();arus(P,[[0,zBat],[-1.36,zBat],[-1.36,zBus],[b.g.position.x,zBus],...sak[b.k].jalur,[letak[b.untuk],zb],[letak[b.untuk],balik],[kanan,balik],[kanan,zBat]],{laju:1,n:10})}})
  if(P.mati)return
  P.hore([0,.9,zb]);await P.cerita(s.umpan)
}]
