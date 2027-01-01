// Menara Sinar: busur derajat raksasa dengan lampu, sudut garis lurus dan segitiga, lalu peluang dari kelereng.
import {Group} from '../../petualangan/mesin/tiga.mjs'
import {bola,bubut,cincin,kotak,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {acak} from '../../bonus/game/alat.mjs'
import {juring,kelereng,warnaNama} from './alat.mjs'

const {PI,sin,cos}=Math,rad=PI/180
export const panggung=({tegak})=>({suasana:'malam',bawah:150,angkat:tegak?12:9,titik:tegak?[[-1.6,0,.3],[1.6,0,.3],[-1.6,2.1,-.3],[1.6,2.1,-.3]]:[[-2.6,0,.5],[2.6,0,.5],[-2.5,2.1,-.3],[2.5,2.1,-.3]]})
const papanDatar=(P,l,t,z)=>P.rakit(r=>r.pasang('mainan',kotak(l,t,.08,{r:.05,ruas:2}),{z:-.1,warna:'#21436b',bahan:{pancar:'#2a5a94',terang:.3}}).pasang('kuningan',kotak(l+.1,.09,.2,{r:.03}),{z:-.06}),{z},{tetap:true})
const pinggir=(P,tegak)=>{const {D}=P;D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=!tegak;D.tokoh.kila.akar.position.set(-2.3,0,-.5);D.tokoh.tera.akar.position.set(2.3,0,-.5);P.sisaBabak(()=>{D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=true})}

export const babak=P=>[async s=>{
  const {D,tegak}=P,R=1.34,y=.42,z=-.2
  const T=P.sekali(()=>{
    pinggir(P,tegak)
    P.rakit(r=>{
      r.pasang('mainan',juring(R,0,180,.05),{warna:'#f5f0df',bahan:{kasar:.5,pancar:'#f3e6c4',terang:.42}}).pasang('mainan',juring(R+.05,0,180,.04,R-.02),{z:-.01,warna:'#2b9a9b',bahan:{pancar:'#2b9a9b',terang:.3}})
      for(let d=0;d<=180;d+=5){const p=d%30?d%10?.06:.12:.19;r.pasang('mainan',kotak(.014+(d%30?0:.01),p,.01,{r:0}).translate(0,R-.03-p,0),{z:.05,rz:(d-90)*rad,warna:d===90?'#c8402c':'#24435c'})}
      r.pasang('mainan',kotak(R*2,.02,.01,{r:0}),{y:-.01,z:.05,warna:'#24435c'}).pasang('mainan',kotak(R*2+.2,.16,.34,{r:.05,ruas:2}),{y:-.2,warna:'#2b9a9b',bahan:{pancar:'#2b9a9b',terang:.25}})
      for(const x of [-1,1])r.pasang('mainan',kotak(.16,.26,.3,{r:.04}),{x:x*R*.8,y:-.43,warna:'#1f7277'})
    },{y,z},{tetap:true})
    for(let d=0;d<=180;d+=30)P.tulis(d,[(R-.35)*cos(d*rad)+(d?d===180?.03:0:-.03),y+(R-.35)*sin(d*rad)+(d%180?0:.09),z+.066],{tetap:true,tinggi:.17,warna:d===90?'#b23422':'#24435c'})
    const lampu=new Group();lampu.position.set(0,y,z+.12);D.isi.add(lampu);P.sisaBabak(()=>lampu.removeFromParent())
    P.rakit(r=>r.pasang('mainan',tabung(.13,.13,.1,{sisi:28}).rotateX(PI/2),{warna:'#e2553d'}).pasang('mainan',tabung(.06,.11,.24,{sisi:24}).rotateZ(-PI/2),{x:.08,z:.05,warna:'#f3b83a'}).pasang('lampu',bola(.075,{sisi:18}).translate(0,-.075,0),{x:.33,z:.05,bahan:{terang:2.2}}),{},{tetap:true,induk:lampu})
    P.rakit(r=>r.pasang('lampu',kotak(R-.2,.03,.02,{r:0}),{x:.36+(R-.2)/2,y:-.015,z:.05,bahan:{warna:'#fff0b0',pancar:'#ffd76a',terang:1.9}}),{},{tetap:true,induk:lampu})
    return {lampu}
  })
  let d=s.ukur||90,isi=null
  const atur=x=>{d=x;T.lampu.rotation.z=x*rad}
  atur(d);P.kata(P.pembuka,s.kata)
  const tandai=x=>{isi=P.rakit(r=>r.pasang('mainan',juring(.62,0,x,.012),{warna:'#ffc44d',bahan:{pancar:'#ffb020',terang:.35}}),{y,z:z+.055})}
  if(s.ukur)await P.pilih({opsi:s.opsi.map(n=>({teks:n+'°'})),benar:s.opsi.indexOf(s.ukur),salah:'salahukur'})
  else await P.putar({pusat:[0,y,z+.15],sudut:()=>d,atur,langkah:5,batas:[0,180],bidang:'tegak',tombol:10,r:R*.86,jangkau:230,sasaran:()=>s.arah,benar:x=>x===s.arah,salah:()=>'belumarah'})
  if(P.mati)return
  tandai(s.ukur||s.arah);P.tulis((s.ukur||s.arah)+'°',[.36*cos((s.ukur||s.arah)/2*rad),y+.36*sin((s.ukur||s.arah)/2*rad)+.02,z+.3],{tinggi:.2,warna:'#5b3a00'})
  P.hore([0,y+R,z]);await P.cerita(s.umpan)
},async s=>{
  const {D,M,tegak}=P,z=-.3,w=['#f2a72c','#4f9be0','#58b873']
  P.sekali(()=>{pinggir(P,tegak);papanDatar(P,tegak?3.1:3.9,2.3,z)})
  const garis=(a,b,c='#fff3d0',tebal=.03)=>P.rakit(r=>r.pasang('lampu',kotak(Math.hypot(b[0]-a[0],b[1]-a[1])+tebal,tebal,.02,{r:0}).translate(0,-tebal/2,0),{bahan:{warna:c,pancar:c,terang:.9}}),{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:z+.03,rz:Math.atan2(b[1]-a[1],b[0]-a[0])})
  const sudut=(p,a,d,c,R=.42)=>P.rakit(r=>r.pasang('mainan',juring(R,0,d,.02),{warna:c,bahan:{pancar:c,terang:.25}}),{x:p[0],y:p[1],z,rz:a*rad})
  const label=(t,p,a,d,R=.62,o)=>P.tulis(t,[p[0]+R*cos((a+d/2)*rad),p[1]+R*sin((a+d/2)*rad),z+.06],{tinggi:.24,warna:'#ffffff',...o})
  // Segitiga dengan alas mendatar dari dua sudut alas; sudut ketiga di puncak.
  const segitiga=([A,B],lebar)=>{const a=[-lebar/2,.42],b=[lebar/2,.42],c=180-A-B,ac=lebar*sin(B*rad)/sin(c*rad);return [a,b,[a[0]+ac*cos(A*rad),a[1]+ac*sin(A*rad)]]}
  if(s.sobek){
    const [A,B,C]=s.sobek,t=segitiga([A,B],1.7).map(([x,y])=>[x,y+.28]),O=[0,.3],mula=[0,180-B,180+A],R=.46
    t.forEach((p,i)=>garis(p,t[(i+1)%3],'#9fc3e6',.022));garis([-1.25,O[1]],[1.25,O[1]])
    P.rakit(r=>r.pasang('mainan',bola(.05,{sisi:14}).translate(0,-.05,0),{warna:'#ffffff'}),{x:O[0],y:O[1],z:z+.06})
    const barang=s.sobek.map((n,i)=>{const g=P.rakit(r=>r.pasang('mainan',juring(R,0,n,.05),{warna:w[i],bahan:{pancar:w[i],terang:.15}}),{x:t[i][0],y:t[i][1],z:z+.04,rz:mula[i]*rad});P.tulis(n+'°',[R*.62*cos(n/2*rad),R*.62*sin(n/2*rad),.06],{induk:g,tinggi:.17,warna:'#17283a'}).rotation.z=-mula[i]*rad;return {g,n,i}})
    let jumlah=0;P.kata(P.pembuka,s.kata)
    await P.seret({barang,bidang:'layar',tujuan:barang.map(()=>({di:[O[0],O[1]+.12,z+.05]})),cocok:()=>true,async taruh(b){
      const a=b.g.rotation.z,c=jumlah*rad;jumlah+=b.n
      const t=b.g.children.find(x=>x.userData.teks!==undefined),putar=c-a-2*PI*Math.round((c-a)/2/PI)
      M.gerak.dari(.5,k=>{b.g.rotation.z=a+putar*k;if(t)t.rotation.z=-b.g.rotation.z},{atas:b.g,saat:'putar'})
      await D.ke(b.g,[O[0],O[1],z+.05],.5,{tinggi:.1});P.bunyi.main('balok',{kuat:.4})
    }})
    if(P.mati)return
    P.hore([0,1,z]);await P.cerita(s.umpan);return
  }
  const pilih=()=>P.pilih({opsi:s.opsi.map(n=>({teks:n+'°'})),benar:s.opsi.indexOf(s.jawab),salah:'salahsudut'})
  let tanya,p,a
  if(s.garis){
    p=[0,.5];garis([-1.35,.5],[1.35,.5]);garis(p,[1.35*cos(s.garis*rad),.5+1.35*sin(s.garis*rad)])
    sudut(p,0,s.garis,w[0]);label(s.garis+'°',p,0,s.garis,.68);sudut(p,s.garis,180-s.garis,w[1],.36);a=[s.garis,180-s.garis];tanya=label('?',p,...a,.62,{tinggi:.34,warna:'#ffe08a'})
  }else{
    const [A,B]=s.segitiga,C=180-A-B,t=segitiga(s.segitiga,A===90?2:1.9);if(A===90)for(const q of t)q[1]+=.15
    t.forEach((q,i)=>garis(q,t[(i+1)%3]));sudut(t[0],0,A,w[0],.34);label(A+'°',t[0],0,A,.56);sudut(t[1],180-B,B,w[1],.34);label(B+'°',t[1],180-B,B,B<40?.74:.58)
    p=t[2];a=[180+A,C];sudut(p,...a,w[2],.34);tanya=label('?',p,...a,.56,{tinggi:.32,warna:'#ffe08a'})
  }
  P.kata(P.pembuka,s.kata);await pilih();if(P.mati)return
  tanya.ganti(s.jawab+'°');P.hore([p[0],p[1],z]);await P.cerita(s.umpan)
},async s=>{
  const {D,tegak}=P,z=.1
  P.sekali(()=>{pinggir(P,false);P.bingkai(tegak?[[-1.35,0,.9],[1.35,0,.9],[-1.3,1.7,-.8],[1.3,1.7,-.8]]:[[-2.4,0,1],[2.4,0,1],[-2.3,1.7,-.8],[2.3,1.7,-.8]],{angkat:20});D.tokoh.kila.akar.position.set(tegak?-1.25:-1.9,0,-.95);D.tokoh.tera.akar.position.set(tegak?1.25:1.9,0,-.95)
    P.rakit(r=>r.pasang('kayu',tabung(.95,.9,.12,{sisi:44})).pasang('mainan',tabung(.86,.86,.02,{sisi:44}),{y:.12,warna:'#f4e3c0',bahan:{pancar:'#e8cf9a',terang:.35}}),{z},{tetap:true});P.sisaBabak(D.pendar(0,.16,z,1.3,{kuat:.8}))})
  // Kantong kain tipis: isinya terlihat, jadi anak bisa menghitung sebelum menjawab.
  const isi=Object.entries(s.isi).flatMap(([n,j])=>Array(j).fill(n)),L=[[0,0],[-.27,.02],[.27,0],[-.13,.24],[.14,.25],[0,-.26],[-.14,.12,.24],[.15,.1,.24]],urut=acak(isi.length,P.semuaKe+2)
  const butir=isi.map((n,i)=>{const [x,zz,y=0]=L[urut[i]],g=P.rakit(r=>kelereng(r,warnaNama[n],{bahan:{kasar:.18,pancar:warnaNama[n],terang:.35}}),{x:x*.95,y:.18+y,z:z+zz*.9});return {g,n}})
  const kantong=P.rakit(r=>r.pasang('kaca',bubut([[.3,0],[.5,.06],[.56,.24],[.5,.5],[.34,.68],[.3,.74],[.4,.86]],{sisi:40}),{warna:'#e6dcff',bahan:{kaca:[.3,.85],kasar:.2,pancar:'#b9a6f0',terang:.3}}).pasang('mainan',cincin(.31,.028,{sisi:32}),{y:.7,warna:'#e2553d'}),{y:.14,z})
  D.muncul(kantong);P.kata(P.pembuka,s.kata)
  const warna=Object.keys(s.isi),pilihan=s.sering?warna:['pasti','mungkin','mustahil'],besar=t=>t[0].toUpperCase()+t.slice(1)
  await P.pilih({opsi:pilihan.map(n=>({teks:besar(n),gambar:s.sering?`<i class="kr-butir" style="background:${warnaNama[n]}"></i>`:''})),benar:pilihan.indexOf(s.sering||s.jawab),salah:'salahpeluang'})
  if(P.mati)return
  P.hore([0,1.1,z])
  if(s.umpan){await P.cerita(s.umpan);return}
  await P.jeda(900);if(P.mati)return
  P.kata('ambil')
  // Kelereng yang keluar benar-benar acak.
  await P.ketuk({sasaran:[{g:kantong,titik:[0,.5,z]}],jangkau:110,async kena(){
    const b=butir[Math.floor(Math.random()*butir.length)];P.bunyi.main('plup',{kuat:.5})
    await D.ke(b.g,[0,1.05,z+.1],.5);if(P.mati)return;await D.ke(b.g,[0,.14,z+.72],.55,{tinggi:.3});P.bunyi.main('kelereng',{kuat:.4});P.pendar(0,.16,z+.72,.4,{kuat:1.2})
  }})
  if(!P.mati)await P.jeda(1100)
}]
