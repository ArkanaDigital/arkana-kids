// Daur Kupu-kupu: menyusun daur hidup searah panah, memutar hari, lalu membandingkannya dengan katak dan ayam.
import {bola,bubut,kotak,lengkungProfil,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {buatHewan} from '../robot-hewan.mjs'
import {helai} from './benda.mjs'
import {juring,loncat,papanNama,tokohDi} from './alat.mjs'

const {PI,abs,cos,sin,min,max}=Math,rad=PI/180
export const panggung=({tegak})=>({lapang:[1.75,-1.75],bawah:150,angkat:tegak?40:34,titik:tegak?[[-1.5,0,2],[1.5,0,2],[-1.4,.7,-1.35],[1.4,.7,-1.35]]:[[-2.5,0,2.45],[2.5,0,2.45],[-2.4,.7,-1.2],[2.4,.7,-1.2]]})
const daunBesar=(r,l={})=>r.di(l,q=>q.pasang('daun',helai(.78,.2,.12),{x:-.38,warna:'#5cae50'}).pasang('daun',tali([[-.4,.02,0],[-.05,.1,0],[.34,.05,0]],{r:.012,sisi:6,ruas:12}),{warna:'#3f8a3c'}))
const ulat=(r,l={})=>r.di(l,q=>{
  for(let i=0;i<6;i++){const x=-.26+i*.1,y=.02+.035*abs(sin(i*1.3));q.pasang('mainan',bola(.085-(i?0:.018),{sisi:14}),{x,y,warna:i%2?'#8fcf4f':'#6fb83a'});for(const s of [-1,1])q.pasang('mainan',bola(.02,{sisi:8}),{x,y:0,z:s*.05,warna:'#3a5a2a'})}
  q.pasang('mainan',bola(.09,{sisi:16}),{x:.34,y:.05,warna:'#f0a53a'});for(const s of [-1,1])q.pasang('mainan',tali([[.37,.2,s*.03],[.42,.28,s*.06]],{r:.01,sisi:6,ruas:4}),{warna:'#3a5a2a'})
})
const ranting=(r,l={})=>r.di(l,q=>q.pasang('kayuTua',tali([[-.34,.62,0],[-.1,.66,.01],[.14,.63,0],[.36,.68,.01]],{r:.03,sisi:8,ruas:12}),{warna:'#8a5f38'}).pasang('kayuTua',tabung(.035,.03,.66,{sisi:9}),{x:-.3,warna:'#8a5f38'}).pasang('daun',helai(.24,.07,.05),{x:.3,y:.67,ry:.5,warna:'#5cae50'}))
const kepompong=(r,l={})=>r.di(l,q=>q.pasang('mainan',bubut(lengkungProfil([[0,0],[.05,.03],[.095,.16],[.105,.28],[.06,.37],[.018,.42],[0,.43]],20),{sisi:22}),{warna:'#a9c95a',bahan:{kasar:.5}}).pasang('mainan',tabung(.1,.1,.014,{sisi:20,r:.005}),{y:.27,warna:'#f3b83a'}))
const kupu=(r,l={})=>r.di(l,q=>{
  for(const s of [-1,1])for(const [x,y,a,b,w,t] of [[.2,.14,.2,.16,'#ef8b3b',.02],[.15,-.13,.14,.12,'#f3b83a',.02],[.23,.17,.1,.07,'#fff6e4',.03],[.16,-.14,.06,.05,'#fff6e4',.03]])q.pasang('mainan',bola(1,{sisi:22}).translate(0,-1,0),{x:s*x,y:.36+y,z:t-.02,sx:a,sy:b,sz:.018,rz:s*.35,warna:w})
  q.pasang('mainan',bola(.045,{sisi:12}).translate(0,-.045,0),{y:.36,sy:4,z:.02,warna:'#2a3a48'}).pasang('mainan',bola(.055,{sisi:12}),{y:.53,z:.02,warna:'#2a3a48'})
  for(const s of [-1,1])q.pasang('mainan',tali([[s*.02,.62,.02],[s*.06,.72,.02],[s*.1,.75,.02]],{r:.009,sisi:6,ruas:8}),{warna:'#2a3a48'})
})
const wujud={
  telur(r){daunBesar(r);for(const [x,z] of [[-.05,.02],[.03,-.02],[.02,.07]])r.pasang('mainan',bola(.05,{sisi:14}),{x,y:.1,z,sy:1.25,warna:'#fffaf0'})},
  ulat(r){daunBesar(r);ulat(r,{y:.11,ry:.25})},
  kepompong(r){ranting(r);kepompong(r,{x:.02,y:.21})},
  kupu(r){kupu(r,{s:1.15,y:-.05,rx:-.35})},
  telurkatak(r){r.pasang('mainan',tabung(.32,.3,.04,{sisi:32}),{warna:'#5cb7cf'});for(let i=0;i<11;i++){const a=i*2.4,R=.07*Math.sqrt(i);r.pasang('mainan',bola(.072,{sisi:14}),{x:R*cos(a),z:R*sin(a),y:.03,warna:'#dff1f5',bahan:{kasar:.25}}).pasang('mainan',bola(.03,{sisi:10}),{x:R*cos(a),z:R*sin(a)+.02,y:.115,warna:'#22394a'})}},
  berudu(r){r.pasang('mainan',tabung(.32,.3,.04,{sisi:32}),{warna:'#5cb7cf'}).pasang('mainan',bola(.13,{sisi:20}),{x:.1,y:.05,sx:1.2,sy:.75,warna:'#4a5a3a'}).pasang('mainan',tali([[0,.13,0],[-.12,.14,.03],[-.24,.13,-.03],[-.34,.14,.02]],{r:.03,sisi:8,ruas:14}),{sz:.6,warna:'#4a5a3a'}).pasang('mainan',pahat([[0,0],[-.3,.06],[-.3,-.05]],.012,{r:0}),{x:-.06,y:.14,warna:'#6a7d52'})},
  telurayam(r){r.pasang('kayuMuda',bubut([[.14,0],[.27,.06],[.3,.14],[.26,.15],[.2,.08],[0,.06]],{sisi:28}),{warna:'#d3a257'});for(const [x,z] of [[-.09,0],[.09,.03]])r.pasang('mainan',bola(.1,{sisi:18}),{x,y:.07,z,sy:1.3,warna:'#f7e3cd'})}
}
const hewan={katak:.85,ayam:.68,anakayam:.95}
/** Satu tahap daur. Hewan dewasa memakai robot hewan, tahap lain benda kecil. */
function buatTahap(P,n,[x,y,z],o){
  if(hewan[n]){const h=buatHewan(P.M,n,{polos:P.D.polos,besar:hewan[n]});P.pakai(h,[x,y,z],null,o);h.rotation.y=.6;return h}
  return P.rakit(r=>wujud[n](r),{x,y,z},o)
}
const arti={telur:'telur',ulat:'ulat',kepompong:'kepompong',kupu:'kupu-kupu',telurkatak:'telur',berudu:'berudu',katak:'katak',telurayam:'telur',anakayam:'anak ayam',ayam:'ayam'}
/** Piring besar dengan n tempat yang dihubungkan panah searah jarum jam. */
function piring(P,n,zc,R,tetap){
  const di=i=>{const a=(90-360*i/n)*rad;return [R*cos(a),.1,zc-R*sin(a)]}
  P.rakit(r=>{
    r.pasang('mainan',tabung(R+.46,R+.4,.06,{sisi:56}),{warna:'#fff1d0'})
    for(let i=0;i<n;i++){
      const a=90-360*i/n,g=n===4?27:36,b=a-360/n+g,t=(a-g-b);r.pasang('mainan',juring(R+.045,b+6,t-6,.02,R-.045).rotateX(-PI/2),{y:.07,warna:'#2b9a9b'})
      r.di({x:R*cos(b*rad),y:.06,z:-R*sin(b*rad),ry:b*rad-PI/2},q=>q.pasang('mainan',pahat([[.17,0],[-.05,.14],[-.05,-.14]],.03,{rebah:true,r:.005}),{warna:'#2b9a9b'}))
      const [x,,z]=di(i);r.pasang('mainan',tabung(.38,.38,.03,{sisi:36}),{x,y:.055,z:z-zc,warna:'#ffe3a8'})
    }
  },{z:zc},{tetap})
  return di
}
const susun=async(P,s)=>{
  const {D,tegak}=P,n=s.daur.length,R=tegak?.98:1,zc=-.25,di=piring(P,n,zc,R,false),J=tegak?1:1.35
  for(let i=0;i<s.sudah;i++)buatTahap(P,s.daur[i],di(i))
  const barang=s.acak.map((n,i)=>{const x=(i-1)*J,g=buatTahap(P,n,[x,.03,1.62]);D.muncul(g,{tunda:i*.08});papanNama(P,arti[n],[x,.02,2.1],{tinggi:tegak?.13:.16});return {g,n}})
  P.kata(P.pembuka,s.kata)
  await P.seret({barang,bidang:'layar',tujuan:s.daur.slice(s.sudah).map((n,i)=>({n,di:di(i+s.sudah)})),cocok:(b,t)=>b.n===t.n||s.salah,async taruh(b,t){await D.ke(b.g,t.di,.45,{tinggi:.35});P.bunyi.main('plup',{kuat:.35})}})
  if(P.mati)return
  P.hore([0,.9,zc]);await P.jeda(400)
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(900)
}

export const babak=P=>[async s=>{
  const {D,tegak}=P
  P.sekali(()=>tokohDi(P,tegak?1.25:2.2,-1.5,tegak))
  if(s.daur)return susun(P,s)
  const utama=P.isi.babak[0].soal[0].daur,di=piring(P,4,-.25,tegak?.98:1,false),g=utama.map((n,i)=>buatTahap(P,n,di(i)))
  P.kata(P.pembuka,s.kata)
  await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:'salahulang'})
  if(P.mati)return
  for(const x of g){if(P.mati)return;loncat(P,x,.16);P.bunyi.main('plup',{kuat:.25});await P.jeda(330)}
  loncat(P,g[0],.25);P.hore([0,.9,-.9]);await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,tahap=P.isi.tahap,semua=P.isi.babak[1].soal,akhir=28,zr=1.28,R=.66,L=tegak?2.7:3.4
  const T=P.sekali(mulai=>{
    tokohDi(P,tegak?1.25:2.2,-1.5,tegak)
    P.rakit(r=>r.pasang('mainan',tabung(.95,.9,.08,{sisi:48}),{warna:'#9bd06a'}),{z:-.85},{tetap:true})
    const daun=P.rakit(r=>daunBesar(r,{s:1.55}),{y:.3,z:-.82},{tetap:true});P.rakit(r=>r.pasang('kayuTua',tali([[-.75,.06,-.12],[-.7,.5,-.1],[-.5,.5,0],[-.25,.36,0]],{r:.035,sisi:8,ruas:12}),{warna:'#8a5f38'}),{z:-.82},{tetap:true})
    const g={
      telur:P.rakit(r=>{for(const [x,z] of [[-.05,.02],[.05,-.04],[.04,.08]])r.pasang('mainan',bola(.06,{sisi:14}),{x,z,sy:1.25,warna:'#fffaf0'})},{y:.48,z:-.8},{tetap:true}),
      ulat:P.rakit(r=>ulat(r,{s:1.5}),{y:.47,z:-.78,ry:.25},{tetap:true}),
      kepompong:P.rakit(r=>{ranting(r,{s:1.5});kepompong(r,{x:.02,y:.16,s:1.9})},{y:.05,z:-.8},{tetap:true}),
      kupu:P.rakit(r=>kupu(r,{s:1.7,rx:-.3}),{y:.25,z:-.75},{tetap:true})}
    // Pita catatan: panjang tiap ruas sebanding dengan jumlah harinya.
    const X=h=>-L/2+L*h/akhir,w={telur:'#fff6e4',ulat:'#8fcf4f',kepompong:'#d9c35a'}
    P.rakit(r=>r.pasang('mainan',kotak(L+.16,.05,.62,{r:.03}),{warna:'#21436b'}),{y:.06,z:.25,rx:.35},{tetap:true})
    const pita=Object.keys(w).map(n=>{const [a,b]=tahap[n],l=X(b)-X(a)-.02,g=P.rakit(r=>r.pasang('mainan',kotak(l,.03,.24,{r:.012}),{warna:w[n]}),{x:(X(a)+X(b))/2,y:.14,z:.16,rx:.35},{tetap:true});const t=P.tulis(arti[n],[(X(a)+X(b))/2,.19,.17],{tetap:true,rx:-PI/2+.35,tinggi:.15,maks:l*.94,warna:'#17283a'});return {n,a,b,g,t}})
    const angka=[0,4,18,28].map(h=>({h,t:P.tulis(h,[X(h)+(h?h===28?-.06:0:.05),.075,.43],{tetap:true,rx:-PI/2+.35,tinggi:.17,warna:'#ffffff'})}))
    P.rakit(r=>{
      r.pasang('mainan',tabung(R+.1,R+.06,.08,{sisi:48}),{warna:'#2b9a9b'}).pasang('mainan',tabung(R,R,.02,{sisi:48}),{y:.08,warna:'#fff6e4'})
      for(let i=0;i<14;i++){const a=(90-i*24)*rad;r.pasang('mainan',kotak(.1,.008,.025,{r:0}),{x:(R-.09)*cos(a),y:.1,z:-(R-.09)*sin(a),ry:a,warna:i?'#7fa3a8':'#e2553d'})}
    },{z:zr},{tetap:true})
    const jarum=P.rakit(r=>r.pasang('mainan',pahat([[0,R-.12],[-.07,R-.34],[.07,R-.34]],.04,{rebah:true,r:.008}),{warna:'#e2553d'}).pasang('mainan',kotak(.05,.04,.16,{r:.01}),{z:-(R-.4),warna:'#e2553d'}),{y:.1,z:zr},{tetap:true})
    P.rakit(r=>r.pasang('mainan',tabung(.3,.3,.03,{sisi:32}),{warna:'#ffe3a8'}),{y:.1,z:zr},{tetap:true})
    const teks=P.tulis('',[0,.15,zr+.03],{tetap:true,rx:-PI/2+.3,tinggi:.2,warna:'#12344a'})
    const atur=h=>{
      const kini=Object.keys(tahap).filter(n=>h>=tahap[n][0]).at(-1);h=max(0,min(akhir,h))
      for(const n in g)g[n].visible=n===kini
      if(kini==='ulat')g.ulat.scale.setScalar(.4+.6*(h-4)/14)
      daun.scale.setScalar(kini==='telur'?1:max(.72,1-.28*(h-4)/14));daun.visible=kini==='telur'||kini==='ulat'
      jarum.rotation.y=-h/akhir*336*rad;teks.ganti('hari '+Math.round(h))
      for(const p of pita){const k=max(0,min(1,(h-p.a)/(p.b-p.a)));p.g.visible=k>0;p.g.scale.x=max(.001,k);p.g.position.x=X(p.a)+(X(p.b)-X(p.a))*k/2;p.t.visible=k>=1}
      for(const a of angka)a.t.visible=h>=a.h
      return kini
    }
    return {atur,hari:mulai?semua[mulai-1].hari||akhir:0}
  })
  let d=-T.hari*12,kini=T.atur(T.hari)
  P.kata(P.pembuka,s.kata)
  if(s.tanya)await P.pilih({opsi:s.opsi.map(n=>({teks:n+' hari'})),benar:s.opsi.indexOf(s.jawab),salah:'salahlama'})
  else{
    await P.putar({pusat:[0,.12,zr],sudut:()=>d,atur(x){d=x;const k=T.atur(-d/12);if(k!==kini){kini=k;P.bunyi.main('plup',{kuat:.35})}},langkah:24,batas:[-336,0],tombol:24,r:R*.8,pegangan:90,jangkau:110,
      sasaran:()=>-s.hari*12,benar:x=>x===-s.hari*12,salah:x=>x>-s.hari*12?'belumhari':'lewathari'})
    T.hari=s.hari
  }
  if(P.mati)return
  P.hore([0,.9,-.7]);if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1200)
},async s=>{
  const {D,tegak}=P,J=tegak?1.02:1.45
  P.sekali(()=>tokohDi(P,tegak?1.25:2.2,-1.5,tegak))
  if(s.daur)return susun(P,s)
  const induk={ulat:'kupu',anakayam:'ayam',berudu:'katak'},baris=s.dari.map((n,i)=>{
    const x=(i-1)*J
    P.rakit(r=>r.pasang('mainan',tabung(.47,.44,.06,{sisi:38}),{warna:'#ffe3a8'}).pasang('mainan',tabung(.44,.41,.06,{sisi:38}),{z:1.45,warna:'#fff6e4'}),{x,z:-.5})
    buatTahap(P,induk[n],[x,.07,-.5]);papanNama(P,'induk',[x,.02,.05],{tinggi:tegak?.13:.16})
    const g=buatTahap(P,n,[x,.07,.95]);D.muncul(g,{tunda:i*.08});papanNama(P,'anak',[x,.02,1.45],{tinggi:tegak?.13:.16});return {g,n,goyang(){loncat(P,g,.12)}}
  })
  P.kata(P.pembuka,s.kata)
  await P.ketuk({sasaran:baris,perlu:1,benar:b=>b.n===s.jawab,salah:'salahmirip',jangkau:95,kena:b=>{P.hore(D.pusat(b.g));loncat(P,b.g,.25)}})
  if(!P.mati)await P.cerita(s.umpan)
}]
