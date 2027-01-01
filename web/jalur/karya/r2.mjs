// Taman Cermin: ubin yang dicerminkan, sisi dan sudut pagar, lalu diagram batang dari bunga yang dihitung.
import {Group} from '../../petualangan/mesin/tiga.mjs'
import {bola,kotak,pahat,tabung,titikBintang} from '../../petualangan/mesin/bentuk.mjs'
import {acak} from '../../bonus/game/alat.mjs'
import {diagramBatang,warnaNama} from './alat.mjs'

const {PI,sin,cos,hypot,atan2}=Math
export const panggung=({tegak})=>({angkat:tegak?56:50,titik:tegak?[[-1.5,0,2.15],[1.5,0,2.15],[-1.5,.2,-1.55],[1.5,.2,-1.55]]:[[-2.3,0,2],[2.3,0,2],[-2.2,.2,-1.5],[2.2,.2,-1.5]]})
const ubin=(r,w)=>{r.pasang('mainan',kotak(.4,.09,.4,{r:.03,ruas:2}),{warna:'#fffaf0'}).pasang('mainan',pahat(titikBintang(.16,6,.085),.03,{rebah:true,r:.008}),{y:.085,warna:warnaNama[w]}).pasang('mainan',bola(.04,{sisi:12,pipih:.5}),{y:.11,warna:w==='kuning'?'#e2553d':'#f3b83a'})}
const kuntum=(r,w)=>{r.pasang('mainan',tabung(.018,.014,.2,{sisi:7}),{warna:'#4f9a45'}).pasang('mainan',pahat(titikBintang(.14,6,.08),.04,{rebah:true,r:.012}),{y:.2,rx:.25,warna:warnaNama[w]}).pasang('mainan',bola(.045,{sisi:12,pipih:.6}),{y:.225,z:.005,warna:w==='kuning'?'#c9742c':'#ffd66b'})}

export const babak=P=>[async s=>{
  const {D,M,tegak}=P,U=.44,z0=-.9,X=(k,sisi)=>sisi*(.27+k*U),Z=b=>z0+b*U,kolom=3
  P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-1.15:-2.2,0,tegak?-1.65:-.9);D.tokoh.tera.akar.position.set(tegak?1.15:2.2,0,tegak?-1.65:-.9)
    P.rakit(r=>{
      r.pasang('batu',kotak(3,.08,2,{r:.04}),{z:z0+1.5*U,warna:'#b9c4b0'})
      for(const a of [-1,1])for(let b=0;b<4;b++)for(let k=0;k<kolom;k++)r.pasang('mainan',kotak(.41,.03,.41,{r:.02}),{x:X(k,a),y:.07,z:Z(b),warna:a<0?'#d9ead3':'#cfe4ee'})
      r.pasang('kuningan',kotak(.05,.06,1.96,{r:.02}),{y:.08,z:z0+1.5*U})
      for(const z of [-.98,.98])r.pasang('kuningan',tabung(.035,.035,.62,{sisi:12}),{y:.08,z:z0+1.5*U+z})
      r.pasang('kuningan',kotak(.04,.04,1.96,{r:.015}),{y:.68,z:z0+1.5*U}).pasang('kaca',kotak(.02,.58,1.9,{r:0}),{y:.1,z:z0+1.5*U,warna:'#dff4ff',bahan:{kaca:[.14,.6],kasar:.03}})
    },{},{tetap:true})
  })
  s.petak.forEach(([b,k,w],i)=>{const g=P.rakit(r=>ubin(r,w),{x:X(k,-1),y:.1,z:Z(b)});D.muncul(g,{tunda:i*.1})})
  const tujuan=[];for(let b=0;b<4;b++)for(let k=0;k<kolom;k++)tujuan.push({b,k,w:s.petak.find(p=>p[0]===b&&p[1]===k)?.[2],di:[X(k,1),.12,Z(b)]})
  const n=s.petak.length,barang=acak(n,P.semuaKe+2).map((j,i)=>{const w=s.petak[j][2],g=P.rakit(r=>ubin(r,w),{x:(i-(n-1)/2)*(tegak?.56:.68),y:.02,z:1.62});D.muncul(g,{tunda:.3+i*.08});return {g,w}})
  P.kata(P.pembuka,s.kata)
  await P.seret({barang,tujuan,bidang:'datar',jangkau:50,cocok:(b,t)=>b.w===t.w?true:'bukanpasangan',async taruh(b,t){await D.ke(b.g,[X(t.k,1),.1,Z(t.b)],.35,{tinggi:.3});P.bunyi.main('balok',{kuat:.4})}})
  if(P.mati)return
  // Bukti: ubin kiri melipat melewati garis cermin dan jatuh tepat di pasangannya.
  const lipat=new Group();lipat.position.set(0,.13,0);D.isi.add(lipat);P.sisa(()=>lipat.removeFromParent())
  const salinan=s.petak.map(([b,k,w])=>P.rakit(r=>r.pasang('mainan',kotak(.4,.02,.4,{r:.01}),{warna:warnaNama[w],bahan:{pancar:warnaNama[w],terang:.5}}),{x:X(k,-1),y:.06,z:Z(b)},{induk:lipat}))
  P.bunyi.main('kepak',{kuat:.5})
  await M.gerak.dari(1.1,k=>{lipat.rotation.z=-PI*k},{ease:'sinus'});if(P.mati)return
  for(const g of salinan)g.visible=false
  P.hore([.7,.5,0]);if(s.umpan)await P.cerita(s.umpan);else await P.jeda(900)
},async s=>{
  const {D,M,tegak}=P,n=s.segi,R=tegak?1.12:1.25,zc=.05
  P.sekali(()=>{D.tokoh.kila.akar.position.set(tegak?-1.15:-2.1,0,-1.6);D.tokoh.tera.akar.position.set(tegak?1.15:2.1,0,-1.6);P.bingkai(tegak?[[-1.45,0,1.6],[1.45,0,1.6],[-1.3,.4,-1.7],[1.3,.4,-1.7]]:[[-2.2,0,1.5],[2.2,0,1.5],[-2.1,.4,-1.5],[2.1,.4,-1.5]],{angkat:tegak?54:48})})
  // Segi empatnya persegi panjang, yang lain beraturan.
  const titik=n===4?[[-1.15,-.7],[1.15,-.7],[1.15,.7],[-1.15,.7]]:Array.from({length:n},(_,i)=>[R*sin(2*PI*i/n+(n===6?PI/6:0)),-R*cos(2*PI*i/n+(n===6?PI/6:0))])
  const redup='#c9b79a',nyala='#f2a72c'
  P.rakit(r=>r.pasang('rumput',pahat(titik.map(([x,z])=>[x*.97,-z*.97]),.03,{rebah:true,r:.01}),{warna:'#a9d36f'}),{z:zc})
  const buatSisi=(i,w,terang)=>{const [a,b]=titik[i],[c,d]=titik[(i+1)%n],l=hypot(c-a,d-b)-.2;return P.rakit(r=>{for(const y of [.12,.3])r.pasang('mainan',kotak(l,.09,.07,{r:.03,ruas:2}),{y,warna:w,bahan:terang?{pancar:w,terang:.35}:{}})},{x:(a+c)/2,z:(b+d)/2+zc,ry:-atan2(d-b,c-a)})}
  const buatTiang=(i,w,terang)=>P.rakit(r=>r.pasang('mainan',tabung(.1,.09,.46,{sisi:20}),{warna:w,bahan:terang?{pancar:w,terang:.35}:{}}).pasang('mainan',bola(.12,{sisi:20}),{y:.42,warna:w,bahan:terang?{pancar:w,terang:.35}:{}}),{x:titik[i][0],z:titik[i][1]+zc})
  const sisi=titik.map((_,i)=>buatSisi(i,'#fff6e4')),tiang=titik.map((_,i)=>buatTiang(i,redup)),pilih=s.hitung==='sisi'?sisi:tiang
  pilih.forEach((g,i)=>D.muncul(g,{tunda:i*.06}))
  P.kata(P.pembuka,s.kata)
  await P.ketuk({sasaran:pilih.map((g,i)=>({g,i})),jangkau:56,async kena(b,k){
    b.g.visible=false;(s.hitung==='sisi'?buatSisi:buatTiang)(b.i,nyala,true)
    const [a,c]=titik[b.i],[d,e]=titik[(b.i+1)%n],p=s.hitung==='sisi'?[(a+d)/2,(c+e)/2]:[a,c]
    P.tulis(k,[p[0]*.72,.08,p[1]*.72+zc],{rx:-PI/2+.35,tinggi:.34,warna:'#0c5450'});P.bunyi.main('balok',{kuat:.4,laju:.9+k*.08})
  }})
  if(P.mati)return
  P.kata('berapa')
  await P.pilih({opsi:[n-1,n,n+1].map(teks=>({teks})),benar:1,salah:'hitungulang'})
  if(P.mati)return
  P.hore([0,.6,zc]);await P.cerita(s.umpan)
},async s=>{
  const {D,tegak}=P,data=P.isi.babak[2].soal[0].bunga,nama=Object.keys(data),lebar=tegak?2.4:2.9
  const {G}=P.sekali(mulai=>{
    D.tokoh.kila.akar.position.set(tegak?-1.35:-2.25,0,tegak?-1.3:-.8);D.tokoh.tera.akar.position.set(tegak?1.35:2.25,0,tegak?-1.3:-.8)
    P.bingkai(tegak?[[-1.5,0,.6],[1.5,0,.6],[-1.5,2.3,-.9],[1.5,2.3,-.9],[0,0,2.2]]:[[-2.5,0,1.9],[2.5,0,1.9],[-2.4,2.3,-.9],[2.4,2.3,-.9]],{angkat:tegak?30:24})
    const G=diagramBatang(P,{kolom:nama.map(n=>({nama:n,warna:warnaNama[n]})),maks:6,skala:1,lebar,tinggi:1.9,balok:true})
    nama.forEach((n,i)=>P.rakit(r=>kuntum(r,n),{x:G.X(i),y:.12,z:-.48,s:.85},{tetap:true}))
    const isi=nama.flatMap(n=>Array(data[n]).fill(n)),L=[],kol=tegak?6:8;for(let b=0;b<3;b++)for(let k=0;k<kol;k++)L.push([(k-(kol-1)/2)*(tegak?.46:.56)+(b%2?.14:-.14),.3+b*.62])
    const pakai=acak(L.length,4);isi.forEach((n,i)=>{const [x,z]=L[pakai[i]],g=P.rakit(r=>kuntum(r,n),{x,z,s:1.25},{tetap:true});D.muncul(g,{tunda:i*.04});D.atur(g,{sambil:true,jangkau:20,ketuk(){P.bunyi.main('plup',{kuat:.3});P.M.gerak.dari(.4,(_,k)=>{g.rotation.z=.3*sin(k*PI*3)*(1-k)},{atas:g})}})})
    if(mulai)nama.forEach((n,i)=>G.atur(i,data[n]))
    return {G}
  })
  P.kata(P.pembuka,s.kata)
  if(s.bunga){await G.isi(nama.map(n=>data[n]),{salah:'belumpas'});if(!P.mati)await P.jeda(700);return}
  if(s.beda)await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:'hitungulang'})
  else await P.ketuk({sasaran:nama.map((n,i)=>({g:G.batang[i].g,n,titik:[G.X(i),G.Y(data[n])*.6+.1,-.6]})),perlu:1,benar:b=>b.n===s.jawab,salah:'belumpas',jangkau:80,async kena(b){const i=nama.indexOf(b.n);P.hore([G.X(i),G.Y(data[b.n])+.2,-.5])}})
  if(!P.mati)await P.cerita(s.umpan)
}]
