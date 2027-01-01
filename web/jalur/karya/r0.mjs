// Lubang Bentuk: kotak berlubang, papan miring, lalu grafik dari benda sungguhan.
import {Shape,Path,cincin,kotak,lingkaran,pahat,tabung,titikBintang} from '../../petualangan/mesin/bentuk.mjs'
import {buatBangun,warnaBangun} from './alat.mjs'

const {PI,abs,cos,sin}=Math
const warna={lingkaran:'#e2553d',persegi:'#3f83cf',segitiga:'#58ab62','persegi panjang':'#f3b83a',bintang:'#8d66cf',...warnaBangun}
const segi=(n,r,mula=PI/2)=>Array.from({length:n},(_,i)=>[r*cos(mula+2*PI*i/n),r*sin(mula+2*PI*i/n)])
const garis={lingkaran:r=>lingkaran(r*.86,36),persegi:r=>segi(4,r*1.06,PI/4),segitiga:r=>segi(3,r*1.12),'persegi panjang':r=>[[-r,-r*.5],[r,-r*.5],[r,r*.5],[-r,r*.5]],bintang:r=>titikBintang(r*1.1,5,r*.55)}
const langkahPutar={lingkaran:0,persegi:45,segitiga:60,'persegi panjang':45,bintang:36}
// Setelah diputar sebesar ini bentuknya kembali sama.
const ulang={lingkaran:1,persegi:90,segitiga:120,'persegi panjang':180,bintang:72}
const letak={lingkaran:[-.86,-.42],persegi:[0,-.42],segitiga:[.86,-.42],'persegi panjang':[-.5,.42],bintang:[.5,.42]}

export const panggung=({tegak})=>({angkat:tegak?50:44,titik:tegak?[[-1.55,0,.8],[1.55,0,.8],[-1.3,.9,-1.3],[1.3,.9,-1.3],[0,0,2.1]]:[[-2.6,0,2.1],[2.6,0,2.1],[-2.6,.6,-1.4],[2.6,.6,-1.4]]})

export const babak=P=>[async s=>{
  const {D,M,tegak}=P,T=.62,S=tegak?1:1.06
  P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-1.25:-2.05,0,-1.35);D.tokoh.tera.akar.position.set(tegak?1.25:2.05,0,-1.35)
    P.rakit(r=>{
      // Bagian atas kotak benar-benar berlubang.
      const papan=new Shape();[[-1.38,-.92],[1.38,-.92],[1.38,.92],[-1.38,.92]].forEach(([x,y],i)=>i?papan.lineTo(x,y):papan.moveTo(x,y));papan.closePath()
      const lubang=Object.entries(letak).map(([n,[x,z]])=>{const t=garis[n](.375).map(([a,b])=>[a+x,b-z]).reverse(),p=new Path();t.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b));p.closePath();return p})
      r.pasang('mainan',pahat(papan,.09,{rebah:true,lubang,r:.018}),{y:T-.09,warna:'#fff1d0'})
      for(const z of [-.9,.9])r.pasang('mainan',kotak(2.76,T-.07,.08,{r:.02}),{z,warna:'#2b9a9b'})
      for(const x of [-1.34,1.34])r.pasang('mainan',kotak(.08,T-.07,1.8,{r:.02}),{x,warna:'#2b9a9b'})
      r.pasang('polos',kotak(2.66,.03,1.76,{r:0}),{warna:'#123a44'})
      for(const [n,[x,z]] of Object.entries(letak))r.pasang('mainan',pahat(garis[n](.43),.012,{rebah:true,r:.003,lubang:[garis[n](.385).reverse()]}),{x,y:T,z,warna:warna[n]})
    },{z:-.25,s:S},{tetap:true})
  })
  const g=P.rakit(r=>r.pasang('mainan',pahat(garis[s.bentuk](.34),.24,{rebah:true,r:.03,ruas:3}),{warna:warna[s.bentuk]}),{y:.02,z:1.55,s:S*1.15}),b={g,bentuk:s.bentuk,putar:s.putar}
  g.rotation.y=s.putar*PI/180;D.muncul(g);P.bunyi.main('plup',{kuat:.35})
  P.kata(P.pembuka,s.kata)
  const pas=()=>abs(((b.putar%ulang[s.bentuk])+ulang[s.bentuk])%ulang[s.bentuk])<1
  let putar=false
  const ubah=async()=>{
    if(!langkahPutar[s.bentuk]||putar){P.D.ke(g,[g.position.x,.02,g.position.z],.3,{tinggi:.2});return}
    putar=true;const a=b.putar;b.putar-=langkahPutar[s.bentuk];P.bunyi.main('klik',{kuat:.3})
    await M.gerak.dari(.28,k=>{g.rotation.y=(a+(b.putar-a)*k)*PI/180},{atas:g,saat:'putar'});putar=false
  }
  P.sebelum=()=>putar?null:pas()?null:{dari:D.pusat(g)}
  await P.seret({barang:[b],bidang:'datar',angkat:.75,ketukBarang:ubah,tujuan:Object.entries(letak).map(([n,[x,z]])=>({bentuk:n,di:[x*S,T*S,(z*S)-.25]})),
    cocok:(b,t)=>b.bentuk!==t.bentuk?'lain':pas()?true:'arah',
    async taruh(b,t){
      P.sebelum=null
      const [x,y,z]=t.di,s0=g.scale.x
      await D.ke(g,[x,y+.35,z],.35,{tinggi:.15})
      await M.gerak.dari(.34,k=>{g.position.y=y+.35-(.35+T*S-.05)*k;g.scale.setScalar(s0*(1-.1*k))},{ease:'masuk',atas:g})
      P.bunyi.main('balok',{kuat:.6});P.hore([x,y+.2,z]);await P.jeda(900)
    }})
},async s=>{
  const {D,M,tegak}=P,z0=-.55,miring=.3,X=tegak?1.25:1.7
  const {nampan}=P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-1.35:-2.25,0,-1.2);D.tokoh.tera.akar.position.set(tegak?1.35:2.25,0,-1.2)
    P.rakit(r=>{
      r.di({x:-1.1,y:.84,z:z0,rz:-miring},q=>q.pasang('kayu',kotak(2.3,.07,.95,{r:.02}).translate(1.15,0,0),{warna:'#d9a566'}).pasang('mainan',kotak(2.3,.1,.05,{r:.02}).translate(1.15,0,0),{y:.05,z:.47,warna:'#2b9a9b'}).pasang('mainan',kotak(2.3,.1,.05,{r:.02}).translate(1.15,0,0),{y:.05,z:-.47,warna:'#2b9a9b'}))
      r.pasang('kayuTua',kotak(.1,.86,.8,{r:.02}),{x:-1.02,z:z0}).pasang('mainan',kotak(.62,.07,.95,{r:.02}),{x:-1.35,y:.85,z:z0,warna:'#fff1d0'}).pasang('kayuTua',kotak(.1,.86,.8,{r:.02}),{x:-1.6,z:z0})
    },{},{tetap:true})
    const nampan=[['#3f83cf',true],['#ef8b3b',false]].map(([w,gulir],i)=>{
      const x=i?X*.62:-X*.62
      P.rakit(r=>r.pasang('mainan',tabung(.56,.52,.08,{sisi:40}),{warna:w}).pasang('mainan',tabung(.46,.46,.02,{sisi:36}),{y:.08,warna:'#fff6e4'}),{x,z:1.45},{tetap:true})
      P.tulis(gulir?'menggelinding':'diam',[x,.12,2.08],{tetap:true,rx:-PI/2+.5,tinggi:tegak?.16:.21,warna:'#12344a'})
      return {gulir,di:[x,.1,1.45],x}
    })
    return {nampan}
  })
  const g=P.rakit(r=>{if(s.benda==='tabung')r.pasang('mainan',tabung(.23,.23,.52,{sisi:32,r:.03}).rotateX(PI/2).translate(0,.23,-.26),{warna:warna.tabung}).pasang('mainan',tabung(.1,.1,.02,{sisi:20}).rotateX(PI/2).translate(0,.23,.26),{warna:'#fff6e4'});else buatBangun(r,s.benda);if(s.benda==='bola')r.pasang('mainan',cincin(.262,.022,{sisi:36}).rotateX(PI/2).translate(0,.26,0),{warna:'#fff6e4'})},{x:0,z:.62}),b={g}
  const R=s.benda==='bola'?.26:.23
  D.muncul(g);P.bunyi.main('plup',{kuat:.35});P.kata(P.pembuka,s.kata)
  const atas=[-1.33,.92,z0]
  await P.seret({barang:[b],bidang:'layar',tujuan:[{di:[atas[0],atas[1]+.2,atas[2]],r:20}],cocok:()=>true,async taruh(){await D.ke(g,atas,.35,{tinggi:.2})}})
  if(P.mati)return
  P.bunyi.main(s.gulir?'kelereng':'balok',{kuat:.5})
  if(s.gulir){
    // Benda berputar tepat sejauh yang ditempuh: sudut = jarak / jari-jari.
    const poros=new P.Vector3(0,R,0),L=3.1
    await M.gerak.dari(1.5,k=>{
      const d=L*k,turun=Math.min(d,2.45)-.22,di=Math.max(0,turun)
      const x=atas[0]+(d<.22?d:.22+di*cos(miring)+Math.max(0,d-2.45)),y=d<.22?atas[1]:d<2.45?.915-di*sin(miring):.1-Math.min(.1,(d-2.45)*.5)
      g.rotation.z=-d/R
      // Putaran mengelilingi sumbu di tengah benda, bukan di alasnya.
      const c=cos(g.rotation.z),q=sin(g.rotation.z);g.position.set(x+poros.y*q,y+poros.y-poros.y*c,z0)
    },{ease:'masuk',atas:g})
    const x=g.position.x-R*sin(g.rotation.z)
    g.rotation.z=0;g.position.set(x,0,z0)
  }else{
    await M.gerak.dari(.5,k=>{g.position.x=atas[0]+.42*k;g.position.y=atas[1]-.06*k*k;g.rotation.z=-miring*k},{atas:g})
    await M.gerak.dari(.5,k=>{g.rotation.z=-miring+.05*sin(k*12)*(1-k)},{atas:g})
  }
  await P.jeda(s.gulir?300:700);if(P.mati)return
  g.rotation.z=0;b.selesai=false;await D.ke(g,[0,.02,.62],.5,{tinggi:.4});if(P.mati)return
  P.kata('taruh')
  await P.seret({barang:[b],bidang:'datar',tujuan:nampan,ketukBarang:()=>{P.D.ke(g,[g.position.x,.02,g.position.z],.3,{tinggi:.25})},cocok:(b,t)=>t.gulir===s.gulir?true:'salahtaruh',
    async taruh(b,t){const n=t.ada=(t.ada||0)+1;t.isi=null;await D.ke(g,[t.x+(n>1?.24:-.22),.1,1.45],.4,{tinggi:.35});g.scale.setScalar(.74);P.hore([t.x,.5,1.45])}})
  if(P.mati)return
  await P.cerita(s.umpan)
  // Benda yang sudah ditaruh tetap di nampan sampai babaknya selesai.
  const h=P.rakit(r=>{if(s.benda==='tabung')r.pasang('mainan',tabung(.23,.23,.52,{sisi:32,r:.03}).rotateX(PI/2).translate(0,.23,-.26),{warna:warna.tabung});else buatBangun(r,s.benda)},{s:.74},{tetap:true});h.position.copy(g.position)
},async s=>{
  const {D,tegak}=P,nama=['bola','kubus','kerucut'],U=.5,X=i=>(i-1)*(tegak?.86:1.05),z0=-.75
  const {kolom}=P.sekali(n=>{
    D.tokoh.kila.akar.position.set(tegak?-1.55:-2.3,0,-.9);D.tokoh.tera.akar.position.set(tegak?1.55:2.3,0,-.9)
    P.bingkai(tegak?[[-1.6,0,2.3],[1.6,0,2.3],[-1.6,2.5,-.9],[1.6,2.5,-.9]]:[[-2.7,0,2],[2.7,0,2],[-2.7,2.5,-.9],[2.7,2.5,-.9]],{angkat:tegak?24:20})
    const kolom=nama.map((n,i)=>{
      const g=P.rakit(r=>{
        r.pasang('mainan',kotak(.74,.14,.62,{r:.04,ruas:2}),{warna:warna[n]}).pasang('mainan',kotak(.72,2.25,.06,{r:.03}),{y:.1,z:-.3,warna:'#fff6e4'})
        for(let k=1;k<5;k++)r.pasang('mainan',kotak(.66,.018,.02,{r:0}),{y:.12+k*U,z:-.262,warna:'#cfdcd2'})
        r.di({y:.02,z:.33,s:.3},q=>buatBangun(q,n,'#fffaf0'))
      },{x:X(i),z:z0},{tetap:true})
      return {g,nama:n,i,isi:null,jumlah:0}
    })
    if(n)for(const k of kolom)for(let j=0;j<P.isi.babak[2].soal[0].susun[k.nama];j++)P.rakit(r=>buatBangun(r,k.nama),{x:X(k.i),y:.14+j*U,z:z0+.02,s:.86},{tetap:true})
    return {kolom}
  })
  P.kata(P.pembuka,s.kata)
  if(s.susun){
    const daftar=['bola','kerucut','bola','kubus','kerucut','bola','kubus','bola','kerucut'],L=tegak?[[-1.2,.5],[-.4,.45],[.4,.5],[1.2,.45],[-1,1.25],[0,1.2],[1,1.25],[-.5,1.95],[.5,1.95]]:[[-2.1,.4],[-1.4,1],[-.7,.5],[0,1],[.7,.5],[1.4,1],[2.1,.4],[-.7,1.6],[.7,1.6]]
    const barang=daftar.map((n,i)=>{const g=P.rakit(r=>buatBangun(r,n),{x:L[i][0],z:L[i][1],s:.86},{tetap:true});D.muncul(g,{tunda:i*.05});return {g,nama:n}})
    await P.seret({barang,bidang:'layar',satuSatu:false,tujuan:kolom.map(k=>({...k,r:14,di:()=>[X(k.i),.3+(k.jumlah+.5)*U,z0],kolom:k})),cocok:(b,t)=>b.nama===t.nama?true:'bukanitu',
      async taruh(b,t){const j=t.kolom.jumlah++;await D.ke(b.g,[X(t.i),.14+j*U,z0+.02],.4,{tinggi:.3});P.bunyi.main('balok',{kuat:.35,laju:.9+j*.12})}})
    if(P.mati)return
    P.hore([0,1.6,z0]);await P.jeda(900);return
  }
  await P.ketuk({sasaran:kolom.map(k=>({...k,sudah:false,titik:[X(k.i),.35,z0+.2]})),perlu:1,benar:k=>k.nama===s.jawab,salah:'salahbaca',jangkau:90,async kena(k){P.hore([X(k.i),1.6,z0])}})
  if(!P.mati)await P.cerita(s.umpan)
}]
