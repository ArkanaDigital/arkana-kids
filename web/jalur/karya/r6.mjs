// Peta Empat Penjuru: Lipat dituntun dengan koordinat, pulau digeser dan dicerminkan, lalu diagram lingkaran muatan.
import {Group} from '../../petualangan/mesin/tiga.mjs'
import {bola,kotak,pahat,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {juring,petaKoordinat,putih,tulisTitik} from './alat.mjs'

const {PI,round,max,min,abs}=Math,Z0=.6
const atas=tegak=>tegak?{titik:[[-1.72,0,2.35],[1.72,0,2.35],[-1.72,.1,-1],[1.72,.1,-1]],angkat:62}:{titik:[[-2.2,0,2.1],[2.2,0,2.1],[-2.1,.1,-.9],[2.1,.1,-.9]],angkat:58}
export const panggung=({tegak})=>({bawah:150,...atas(tegak)})
const perahu=r=>r.pasang('mainan',pahat([[-.2,0],[-.13,-.1],[.12,-.1],[.24,0]],.16,{r:.02}),{y:.12,z:-.08,warna:'#e2553d'}).pasang('kayu',tabung(.012,.012,.34,{sisi:8}),{y:.12}).pasang('mainan',pahat([[.02,0],[.02,.28],[.2,.03]],.012,{r:0}),{y:.15,warna:'#fff6e4'}).pasang('mainan',pahat([[-.02,0],[-.02,.22],[-.15,.03]],.012,{r:0}),{y:.15,warna:'#f3b83a'})
const peti=r=>r.pasang('kayu',kotak(.3,.2,.22,{r:.03,ruas:2})).pasang('kuningan',kotak(.05,.21,.23,{r:.01})).pasang('kayuTua',kotak(.32,.05,.24,{r:.02}),{y:.18})
const meja=(P,u)=>P.sekali(()=>{const {D,tegak}=P;D.tokoh.kila.akar.position.set(tegak?-1.25:-2.1,0,tegak?-1.5:-.6);D.tokoh.tera.akar.position.set(tegak?1.25:2.1,0,tegak?-1.5:-.6);return petaKoordinat(P,{u,z:Z0})})
const panah=d=>`<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path transform="rotate(${d} 16 16)" d="M16 27V6M7 14l9-9 9 9"/></svg>`

export const babak=P=>[async s=>{
  const {D,tegak}=P,K=meja(P,tegak?.3:.27),{di,titik}=K
  if(s.baca){
    const g=P.rakit(peti,{x:di(...s.baca)[0],y:.09,z:di(...s.baca)[2],s:.95});D.muncul(g);P.pendar(di(...s.baca)[0],.1,di(...s.baca)[2],.36,{pola:'cincin',kuat:1.4})
    P.kata(P.pembuka,s.kata)
    await P.pilih({opsi:s.opsi.map(t=>({teks:tulisTitik(t)})),benar:s.opsi.findIndex(t=>t+''===s.baca+''),salah:'salahbaca'})
  }else{
    const g=P.rakit(perahu,{y:.07,z:Z0,s:1.1});D.muncul(g);P.kata(P.pembuka,s.kata)
    P.tulis(tulisTitik(s.ke),tegak?[0,.1,Z0+K.L/2+.27]:[-K.L/2-.6,.1,Z0],{rx:-PI/2+.25,tinggi:.34,warna:'#12344a'})
    let tanda=null
    await P.seret({barang:[{g}],tujuan:titik,bidang:'datar',angkat:.12,satuSatu:false,
      cocok(_,t){if(t.x===s.ke[0]&&t.y===s.ke[1])return true;tanda?.removeFromParent();tanda=P.tulis(tulisTitik([t.x,t.y]),[t.di[0],.16,t.di[2]-.16],{rx:-PI/2+.3,tinggi:.2,warna:'#b23422'});const m=tanda;P.jeda(1800).then(()=>{m.visible=false;P.M.bangun(1)});return 'bukantitik'},
      async taruh(_,t){const [x,,z]=t.di;await D.ke(g,[x,.07,z],.35);P.bunyi.main('cemplung',{kuat:.35})}})
  }
  if(P.mati)return
  P.hore([...di(...(s.ke||s.baca))]);if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1100)
},async s=>{
  const {D,M,tegak}=P,K=meja(P,tegak?.3:.27),{di,titik,u}=K,buat=(t,w,tipis)=>r=>{r.pasang(tipis?'kaca':'mainan',pahat(t.map(([x,y])=>[x*u,y*u]),tipis?.01:.05,{rebah:true,r:tipis?0:.01}),{warna:w,...(tipis?{bahan:{kaca:[.3,.6],kasar:.4}}:{})});if(!tipis)for(const [x,y] of t)r.pasang('mainan',bola(.055,{sisi:14}),{x:x*u,y:.0,z:-y*u,warna:'#fff6e4'})}
  const putaran=t=>{let a=0;t.forEach(([x,y],i)=>{const [p,q]=t[(i+1)%t.length];a+=x*q-p*y});return a>0?t:[...t].reverse()}
  const asli=putaran(s.bentuk)
  if(s.geser){
    const [gx,gy]=s.geser,g=P.rakit(buat(asli,'#58ab62'),{y:.075,z:Z0});P.rakit(buat(asli,'#58ab62',true),{y:.078,z:Z0})
    let kini=[0,0],usai=false
    const xs=asli.map(p=>p[0]),ys=asli.map(p=>p[1]),jepit=([a,b])=>[max(-5-min(...xs),min(5-max(...xs),a)),max(-5-min(...ys),min(5-max(...ys),b))],c=[(min(...xs)+max(...xs))/2,(min(...ys)+max(...ys))/2]
    P.kata(P.pembuka,s.kata)
    await P.giliran(beres=>{
      const cek=diam=>{if(kini[0]===gx&&kini[1]===gy){usai=true;D.atur(g,null);P.jeda(350).then(()=>!P.mati&&beres())}else if(!diam)P.keliru('salahgeser')}
      D.atur(g,{jangkau:70,ketuk(){P.sound.play('take')},tarik:{angkat:.06,batas(q){const n=jepit([round(q.x/u),round((Z0-q.z)/u)]);if(n+''!==kini+'')P.bunyi.main('klik',{kuat:.12});kini=n;q.x=n[0]*u;q.z=Z0-n[1]*u;return q},mulai(){P.sound.play('take')},
        lepas(p,{turun}){turun();P.sound.play('place');cek()}}})
      const arah={kiri:[-1,0],atas:[0,1],bawah:[0,-1],kanan:[1,0]}
      P.tombol([['kiri','Geser ke kiri',-90],['atas','Geser ke atas',0],['bawah','Geser ke bawah',180],['kanan','Geser ke kanan',90]].map(([kode,label,d])=>({kode,label,ikon:panah(d)})),async k=>{
        if(usai)return
        kini=jepit([kini[0]+arah[k][0],kini[1]+arah[k][1]]);P.bunyi.main('klik',{kuat:.25});M.gerak.hentikan?.(g);await D.ke(g,[kini[0]*u,.075,Z0-kini[1]*u],.2);if(!P.mati&&!usai)cek(true)
      })
      P.sisa(()=>D.atur(g,null))
      const dari=()=>di(c[0]+kini[0],c[1]+kini[1],.06)
      return {langkah:()=>usai?null:{dari:dari(),ke:di(c[0]+gx,c[1]+gy,.12)},keliru:()=>usai?null:{dari:dari(),ke:di(c[0]+gx-Math.sign(gx),c[1]+gy,.12)}}
    })
    if(P.mati)return
    P.hore(di(c[0]+gx,c[1]+gy));if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1000);return
  }
  const balik=([x,y])=>s.cermin==='y'?[-x,y]:[x,-y],L=K.L-.1
  P.rakit(buat(asli,'#3f83cf'),{y:.075,z:Z0})
  P.rakit(r=>r.pasang('kaca',s.cermin==='y'?kotak(.02,.34,L,{r:0}):kotak(L,.34,.02,{r:0}),{warna:'#dff4ff',bahan:{kaca:[.2,.6],kasar:.05}}).pasang('kuningan',s.cermin==='y'?kotak(.03,.03,L,{r:.01}):kotak(L,.03,.03,{r:.01}),{y:.34}),{y:.08,z:Z0})
  const barang=asli.map((p,i)=>({p,g:P.rakit(r=>r.pasang('mainan',tabung(.03,.05,.12,{sisi:14}),{warna:'#e2553d'}).pasang('mainan',bola(.1,{sisi:20}),{y:.1,warna:['#e2553d','#f3b83a','#8d66cf','#ef8b3b'][i]}),{x:di(...p)[0],y:.11,z:di(...p)[2]})}))
  barang.forEach((b,i)=>D.muncul(b.g,{tunda:i*.1}));P.kata(P.pembuka,s.kata)
  await P.seret({barang,tujuan:titik.map(t=>({...t})),bidang:'datar',angkat:.14,jangkau:44,cocok:(b,t)=>balik(b.p)+''===[t.x,t.y]+''?true:'salahcermin',async taruh(b,t){await D.ke(b.g,[t.di[0],.09,t.di[2]],.3);P.bunyi.main('balok',{kuat:.35})}})
  if(P.mati)return
  // Bayangan membalik melewati cermin dan jatuh tepat di ketiga titik.
  const h=new Group();h.position.set(0,.09,Z0);D.isi.add(h);P.sisa(()=>h.removeFromParent());P.rakit(buat(asli,'#7fb4ea'),{},{induk:h})
  await M.gerak.dari(1,k=>{h.rotation.set(s.cermin==='x'?-PI*k:0,0,s.cermin==='y'?-PI*k:0)},{ease:'sinus'});if(P.mati)return
  h.visible=false;P.rakit(buat(putaran(asli.map(balik)),'#7fb4ea'),{y:.075,z:Z0})
  P.hore(di(...balik(asli[0])));await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,g0=P.isi.babak[2].soal[0].muatan,total=g0.reduce((a,m)=>a+m[1],0),U=360/total,w=['#3f83cf','#e2553d','#f3b83a','#8d66cf'],R=.98,y=tegak?1.72:1.24,x0=tegak?0:-.75,z=-.6
  const T=P.sekali(mulai=>{
    P.bingkai(tegak?[[-1.45,0,1.35],[1.45,0,1.35],[-1.4,3.05,-.7],[1.4,3.05,-.7]]:[[-2.3,0,.3],[2.3,0,.3],[-2.2,2.65,-.7],[2.2,2.65,-.7]],{angkat:tegak?14:11})
    D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=false;P.sisaBabak(()=>{D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=true})
    P.rakit(r=>{r.pasang('kayu',tabung(R+.1,R+.1,.1,{sisi:60}).rotateX(PI/2),{z:-.14}).pasang('mainan',tabung(R+.02,R+.02,.05,{sisi:60}).rotateX(PI/2),{z:-.08,...putih})
      for(let i=0;i<total;i++)r.pasang('mainan',kotak(.014,i%6?.06:.12,.02,{r:0}).translate(0,R+.01,0),{z:-.03,rz:i*U*PI/180,warna:'#24435c'})
      for(const a of [-1,1])r.pasang('kayuTua',kotak(.09,y-.3,.09,{r:.02}),{x:a*.55,y:-y,z:-.2})},{x:x0,y,z},{tetap:true})
    // Satu juring untuk satu peti, searah jarum jam dari atas.
    const juringan=g0.map((_,k)=>Array.from({length:total},(_,i)=>{const g=P.rakit(r=>r.pasang('mainan',juring(R,90-(i+1)*U,U+.15,.03),{warna:w[k]}),{x:x0,y,z:z-.03},{tetap:true});g.visible=false;return g}))
    const batas=g0.map(()=>0),lukis=()=>juringan.forEach((g,k)=>{const a=k?batas[k-1]:0;g.forEach((j,i)=>{j.visible=i>=a&&i<batas[k]})})
    const jarum=P.rakit(r=>r.pasang('mainan',kotak(.04,R+.08,.03,{r:.01}),{warna:'#24435c'}).pasang('mainan',bola(.11,{sisi:22}).translate(0,-.11,0),{y:R+.1,warna:'#ffffff'}),{x:x0,y,z:z+.04},{tetap:true});jarum.visible=false
    const letak=i=>tegak?[-1.05+i*.7,.05,.5]:[1,1.95-i*.5,z]
    g0.forEach(([n,j],i)=>{const [a,b,c]=letak(i);P.rakit(r=>r.pasang('mainan',kotak(tegak?.64:1.3,tegak?.5:.4,.05,{r:.05,ruas:2}),{warna:w[i],bahan:{pancar:w[i],terang:.2}}),{x:a,y:b-.05,z:c-.06,rx:tegak?-.2:0},{tetap:true})
      P.tulis(tegak?n+'\n'+j:n+'  '+j,[a,b+(tegak?.19:.15),c+(tegak?-.02:.01)],{tetap:true,rx:tegak?-.2:0,tinggi:tegak?.18:.26,maks:tegak?.56:1.15,warna:i===2?'#3a2a00':'#ffffff'})})
    const penuh=()=>{let a=0;g0.forEach(([,j],k)=>{batas[k]=a+=j});lukis();jarum.visible=false}
    if(mulai)penuh()
    return {batas,lukis,jarum,penuh}
  })
  P.kata(P.pembuka,s.kata)
  if(s.muatan){
    // Yang terakhir mendapat sisanya, jadi tidak perlu ditarik.
    const hx=tegak?0:x0-R-.68,hy=tegak?y-R-.36:y
    let a=0
    for(let k=0;k<g0.length-1;k++){
      const [n,j]=g0[k],mula=a;let d=-(mula+1)*U
      if(k)P.kata(n);else P.kata(P.pembuka,s.kata,n)
      P.rakit(r=>r.pasang('mainan',kotak(.84,.3,.05,{r:.06,ruas:2}),putih),{x:hx,y:hy-.15,z:z+.12});const hitung=P.tulis('',[hx,hy,z+.16],{tinggi:.22,maks:.76,warna:'#12344a'})
      const atur=v=>{d=v;const i=round(-v/U);T.batas[k]=i;for(let m=k+1;m<g0.length;m++)T.batas[m]=i;T.lukis();T.jarum.visible=true;T.jarum.rotation.z=v*PI/180;hitung.ganti(i-mula+' peti')}
      atur(d)
      await P.putar({pusat:[x0,y,z+.1],sudut:()=>d,atur,langkah:U,batas:[-360,-(mula+1)*U],bidang:'tegak',tombol:U,r:R*.95,pegangan:90,jangkau:210,sasaran:()=>-(mula+j)*U,benar:v=>abs(v+(mula+j)*U)<.01,salah:()=>'salahbagi'})
      if(P.mati)return
      P.sound.play('right');a+=j;D.usap=null;hitung.visible=false;await P.jeda(350);if(P.mati)return
    }
    T.penuh();P.hore([x0,y,z]);await P.cerita(s.umpan);return
  }
  await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.jawab,salah:'salahpersen'})
  if(!P.mati)await P.cerita(s.umpan)
}]
