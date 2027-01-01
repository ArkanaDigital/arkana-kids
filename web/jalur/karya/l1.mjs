// Rumah Hewan Robot: mengantar hewan ke tempat hidupnya, memberi makan, lalu mengelompokkan menurut jumlah kaki.
import {bola,cincin,kotak,tabung,tali,bubut} from '../../petualangan/mesin/bentuk.mjs'
import {buatHewan} from '../robot-hewan.mjs'
import {buat} from './benda.mjs'
import {loncat,papanNama,tokohDi} from './alat.mjs'

const {PI,cos,sin}=Math
export const panggung=({tegak})=>({angkat:tegak?30:24,titik:tegak?[[-1.55,0,1.7],[1.55,0,1.7],[-1.5,1.5,-1.1],[1.5,1.5,-1.1]]:[[-2.5,0,1.5],[2.5,0,1.5],[-2.4,1.5,-1],[2.4,1.5,-1]]})
const alas=(r,R,w,w2)=>r.pasang('mainan',tabung(R,R*.94,.1,{sisi:40}),{warna:w2}).pasang('mainan',tabung(R*.93,R*.93,.03,{sisi:40}),{y:.09,warna:w})
// Tempat hidup, alas berjari-jari 0,5.
const rumah={
  laut(r){alas(r,.5,'#3f9fd0','#2b6f9e');for(const [x,z,a] of [[-.2,-.22,0],[.12,-.3,.3],[.22,.05,0]])r.pasang('mainan',cincin(.11,.02,{sisi:16,busur:PI}).rotateX(PI/2),{x,y:.13,z,ry:a,warna:'#e9f8ff'});for(const [x,z,t] of [[-.3,.02,.34],[-.36,.1,.22],[-.24,.12,.26]])r.pasang('mainan',tali([[x,.1,z],[x+.04,.1+t*.5,z],[x-.03,.1+t,z]],{r:.035,sisi:9,ruas:10}),{warna:'#f2779a'}).pasang('mainan',bola(.045,{sisi:10}),{x:x-.03,y:.07+t,z,warna:'#f2779a'})},
  pohon(r){alas(r,.5,'#8fc862','#5b8f3c');r.pasang('kayu',tabung(.1,.07,.62,{sisi:14}),{x:-.08,y:.1,z:-.18,warna:'#9a6537'});for(const [x,y,z,R,w] of [[-.08,.62,-.18,.32,'#4f9a45'],[.16,.72,-.16,.22,'#62b052'],[-.3,.76,-.14,.2,'#62b052'],[-.06,.98,-.2,.22,'#72bf5e']])r.pasang('mainan',bola(R,{sisi:18}),{x,y,z,warna:w});r.pasang('kayuMuda',cincin(.12,.045,{sisi:20}),{x:.2,y:.68,z:.06,warna:'#c98f50'})},
  padang(r){alas(r,.5,'#9bd06a','#5b8f3c');for(let i=0;i<7;i++)r.di({x:.36*cos(i*.9+2.6),y:.11,z:.34*sin(i*.9+2.6)-.02,s:.55+.1*(i%3)},q=>buat(q,'rumput'))},
  gurun(r){alas(r,.5,'#eccb8b','#c79a55');r.pasang('mainan',bola(.26,{sisi:20}),{x:.14,y:.05,z:-.2,sy:.45,sx:1.3,warna:'#e3bb74'});r.pasang('mainan',tabung(.07,.07,.52,{sisi:14,r:.06}),{x:-.26,y:.1,z:-.14,warna:'#4f9a6a'});for(const [s,y] of [[-1,.3],[1,.38]])r.pasang('mainan',tali([[-.26,y,-.14],[-.26+s*.14,y,-.14],[-.26+s*.15,y+.16,-.14]],{r:.04,sisi:10,ruas:12}),{warna:'#4f9a6a'}).pasang('mainan',bola(.04,{sisi:10}),{x:-.26+s*.15,y:y+.12,z:-.14,warna:'#4f9a6a'})},
  kolam(r){alas(r,.5,'#8fc862','#5b8f3c');r.pasang('mainan',tabung(.38,.38,.02,{sisi:36}),{y:.115,warna:'#5cb7cf'});for(const [x,z,R] of [[-.16,-.14,.12],[.17,-.18,.1],[-.2,.12,.09]])r.pasang('mainan',tabung(R,R,.018,{sisi:20}),{x,y:.135,z,warna:'#58a545'});r.pasang('mainan',bola(.045,{sisi:10}),{x:-.16,y:.15,z:-.14,warna:'#f2779a'});for(const [a,t] of [[2.5,.42],[2.8,.34],[.5,.38]])r.pasang('daun',tali([[.44*cos(a),.1,-.44*sin(a)],[.44*cos(a)+.02,.1+t,-.44*sin(a)]],{r:.014,sisi:6,ruas:5}),{warna:'#4f9a45'}).pasang('mainan',tabung(.03,.03,.12,{sisi:10,r:.025}),{x:.44*cos(a)+.02,y:t,z:-.44*sin(a),warna:'#8f5a30'})},
  kebun(r){alas(r,.5,'#8fc862','#5b8f3c');for(const [i,[x,z]] of [[-.28,-.2],[0,-.32],[.28,-.18],[-.36,.08],[.36,.1]].entries())r.di({x,y:.1,z,s:.72+.1*(i%2)},q=>buat(q,'bunga'))}
}
const arti={laut:'laut',pohon:'pohon',padang:'padang rumput',gurun:'gurun',kolam:'kolam',kebun:'kebun bunga'}
const besar={unta:.62,kambing:.7,burung:.78,ayam:.72,lebah:.85,katak:.9,ikan:.82,kucing:.85}

export const babak=P=>[async s=>{
  const {D,M,tegak}=P,J=tegak?1.02:1.45,S=tegak?.98:1.2
  P.sekali(()=>tokohDi(P,tegak?1.35:2.3,-1.6,tegak))
  const nama=Object.keys(s.rumah),tujuan=nama.map((n,i)=>{
    const jenis=s.rumah[n],x=(i-1)*J
    P.rakit(r=>rumah[jenis](r),{x,z:-.62,s:S});papanNama(P,arti[jenis],[x,.03,-.62+.66*S],{tinggi:tegak?.125:.17})
    return {n,di:[x+.06,.14*S,-.5],r:22}
  })
  const acak=[nama[2],nama[0],nama[1]],barang=acak.map((n,i)=>{const g=buatHewan(M,n,{polos:D.polos,besar:besar[n]});P.pakai(g,[(i-1)*J,0,tegak?1.05:1.3]);g.rotation.y=.75;D.muncul(g,{tunda:i*.08});return {g,n}})
  P.kata(P.pembuka,s.kata)
  await P.seret({barang,bidang:'layar',tujuan,cocok:(b,t)=>b.n===t.n||'salahrumah',async taruh(b,t){await D.ke(b.g,[t.di[0],t.di[1],t.di[2]+(b.n==='burung'?.02:0)],.45,{tinggi:.35});P.hore([t.di[0],.7,t.di[2]],{jumlah:8});b.g.userData.lonjak(.14)}})
  if(P.mati)return
  await P.jeda(500);await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,J=tegak?1:1.3
  P.sekali(()=>{
    tokohDi(P,tegak?1.3:2.1,-1.2,tegak)
    P.rakit(r=>alas(r,.95,'#9bd06a','#5b8f3c'),{z:-.5},{tetap:true})
    P.rakit(r=>r.pasang('mainan',bubut([[.24,0],[.34,.16],[.36,.17],[.33,.17],[.24,.05],[0,.05]],{sisi:34}),{warna:'#e2553d'}),{z:.42},{tetap:true})
  })
  const h=buatHewan(M,s.hewan,{polos:D.polos,besar:besar[s.hewan]*1.55});P.pakai(h,[-.05,.12,-.6]);h.rotation.y=.55;D.muncul(h)
  const isi=[...s.lebih,...s.makan].sort((a,b)=>a.length-b.length||(a<b?-1:1)),barang=isi.map((n,i)=>{
    P.rakit(r=>r.pasang('mainan',tabung(.38,.35,.04,{sisi:32}),{warna:'#fff6e4'}),{x:(i-1)*J,z:1.3})
    const g=P.rakit(r=>buat(r,n),{x:(i-1)*J,y:.04,z:1.3});D.muncul(g,{tunda:i*.08});return {g,n}})
  P.kata(P.pembuka,s.kata)
  await P.seret({barang,bidang:'layar',cukup:s.makan.length,satuSatu:false,tujuan:[{di:[0,.3,.35],r:42}],cocok:b=>s.makan.includes(b.n)||'salahmakan',
    async taruh(b,_,n){await D.ke(b.g,[s.makan.length>1?(n-1.5)*.26:0,.14,.42],.4,{tinggi:.35});b.g.scale.setScalar(.72);P.bunyi.main('taruh',{kuat:.5})}})
  if(P.mati)return
  P.hore([0,1.2,-.4]);h.userData.lonjak();await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,kandang=P.isi.babak[2].soal[0].kandang,isi=P.isi.babak[2].soal[0].isi,J=tegak?1.03:1.5,L=tegak?.94:1.25
  const di=(k,n)=>[(k-1)*J+[-.22,.22,0][n]*L/.94,.1,-.95+[0,.02,.5][n]]
  const T=P.sekali(mulai=>{
    tokohDi(P,tegak?1.35:2.3,-1.9,tegak);P.bingkai(tegak?[[-1.58,0,1.9],[1.58,0,1.9],[-1.5,1.1,-1.3],[1.5,1.1,-1.3]]:[[-2.5,0,1.7],[2.5,0,1.7],[-2.4,1.1,-1.3],[2.4,1.1,-1.3]],{angkat:tegak?42:34})
    const g=kandang.map((n,k)=>{
      const g=P.rakit(r=>{
        r.pasang('mainan',kotak(L,.08,1.25,{r:.05,ruas:2}),{warna:['#9bd06a','#f3d9a0','#a9d8ef'][k]})
        for(const [x,z,a,p] of [[0,-.6,0,L],[-L/2+.02,0,PI/2,1.2],[L/2-.02,0,PI/2,1.2]])r.pasang('mainan',kotak(p,.05,.04,{r:.015}),{x,z,ry:a,y:.28,warna:'#fff6e4'}).pasang('mainan',kotak(p,.05,.04,{r:.015}),{x,z,ry:a,y:.16,warna:'#fff6e4'})
        for(const x of [-L/2+.02,0,L/2-.02])r.pasang('mainan',kotak(.06,.36,.06,{r:.02}),{x,z:-.6,y:.06,warna:'#fff6e4'})
      },{x:(k-1)*J,z:-.75},{tetap:true})
      papanNama(P,n+' kaki',[(k-1)*J,.03,.06],{tetap:true,tinggi:tegak?.17:.21})
      return {g,n,k,jumlah:0}
    })
    const masuk=(n,t)=>{const h=buatHewan(M,n,{polos:D.polos,besar:besar[n]*.62});P.pakai(h,di(t.k,t.jumlah++),null,{tetap:true});h.rotation.y=.6;return h}
    if(mulai)for(const n of isi)masuk(n,g.find(t=>t.n===P.isi.kaki[n]))
    return {g}
  })
  P.kata(P.pembuka,s.kata)
  if(s.kandang){
    const barang=s.isi.map((n,i)=>{const h=buatHewan(M,n,{polos:D.polos,besar:besar[n]*.8});P.pakai(h,[(i%3-1)*J,0,(i<3?.72:1.55)+(tegak?0:.2)],null,{tetap:true});h.rotation.y=.75;D.muncul(h,{tunda:i*.05});return {g:h,n}})
    await P.seret({barang,bidang:'layar',satuSatu:false,tujuan:T.g.map(t=>({...t,asal:t,di:[(t.k-1)*J,.2,-.7],r:26})),cocok:(b,t)=>P.isi.kaki[b.n]===t.n||'salahkaki',
      async taruh(b,t){const a=t.asal,p=di(a.k,a.jumlah++),s0=b.g.scale.x;M.gerak.dari(.45,k=>b.g.scale.setScalar(s0*(1-.22*k)),{atas:b.g,saat:'ukuran'});await D.ke(b.g,p,.45,{tinggi:.35});P.bunyi.main('plup',{kuat:.3,laju:.9+a.jumlah*.12})}})
    if(P.mati)return
    P.hore([0,1,-.7]);await P.jeda(900);return
  }
  if(s.tanya==='kandang')await P.ketuk({sasaran:T.g.map(t=>({...t,sudah:false,titik:[(t.k-1)*J,.2,-.55]})),perlu:1,benar:t=>t.n===s.jawab,salah:'salahbanyak',jangkau:95,kena:t=>P.hore([(t.k-1)*J,.9,-.7])})
  else{
    const baris=s.dari.map((n,i)=>{const h=buatHewan(M,n,{polos:D.polos,besar:besar[n]});P.pakai(h,[(i-1)*J,0,1.15]);h.rotation.y=.75;D.muncul(h,{tunda:i*.08});return {g:h,n,goyang(){loncat(P,h,.1)}}})
    await P.ketuk({sasaran:baris,perlu:1,benar:b=>b.n===s.jawab,salah:'salahkaki',jangkau:95,kena:b=>{P.hore(D.pusat(b.g));b.g.userData.lonjak()}})
  }
  if(!P.mati)await P.cerita(s.umpan)
}]
