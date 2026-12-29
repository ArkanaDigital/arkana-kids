// E29 · Teras dua bentuk. Teras batu di tengah kolam dangkal, gerbang bulan di belakangnya, daratan jauh di bawah.
// Lantai selalu dihampar di tengah fondasi (0,ZC). Landasan Lipat punya ruang sendiri yang diputar FI derajat.
import {Group,InstancedMesh,Mesh,Object3D,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bubut,bola,cincin,pahat} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {rad,latar,awalBabak,sifatAwan,daratan,teleskopTegak,pelat,diBusur,pagarTipis,jembatanTipis,tamanGantung,ubinLangit,ubinMalam} from '../dunia.mjs'
import naskah from '../e29.mjs'

const {PI,ceil,floor,min,max,abs,sign,sqrt,sin,cos}=Math
// C ukuran satu meter di fondasi, D di landasan. Pojok tali yang tetap ada di (X0,Z0).
const C=.5,ZC=-.5,D=.6,X0=-3.3,Z0=2.4,FI=50,LD=[13,0,10.9]
const K=(x,y,z)=>[LD[0]+x*cos(FI*rad)+z*sin(FI*rad),y,LD[2]-x*sin(FI*rad)+z*cos(FI*rad)],arahJ=(t,y)=>[t*sin(FI*rad),y,t*cos(FI*rad)]
const MENDARAT=[...K(-1.8,.55,1),FI]

export default function bangun(M,{selesai}){
  latar(M,{selesai,awan:false,biji:11,gumpal:18,jarak:[22,64],warna:'#fbf3e6',teduh:'#9fb8cc',langit:{zenit:'#145a92',tengah:'#66b4c6',ufuk:'#ffdf9e',bawah:'#c3cfa6',nebula:['#6fb3d2','#e8c08e'],bintang:.2,lebarUfuk:.2,cahayaLangit:1.15,matahari:{putar:-98,angkat:32,warna:'#ffe3ac',kuat:3.9},
    planet:[{putar:12,angkat:13,jari:16,jenis:'gas',warna:['#f0c58c','#fff1d6','#c98d68'],cincin:{dalam:1.35,luar:2,warna:'#fff0d0',miring:.32,guling:-.3},biji:4},{putar:-58,angkat:12,jari:12,jenis:'batu',warna:['#d9c7b8','#a99aa8','#f4e8da'],biji:9}],
    kabut:{jauh:.0036,rendah:0,surut:.2,mulai:32,warna:'#c0d5cf',cahaya:'#fff2cc'}}})
  daratan(M,{y:-32,putar:-70})
  M.aturAir({jenis:'air',y:-.16,pusat:[0,0],bundar:9.25,petak:20,dangkal:'#74d6cf',dalam:'#1d7198',buih:'#f4fffb',ombak:.45,arus:[.5,.1]})
  const R=perakit(M),adegan=M.adegan,o=new Object3D(),RP=6.5
  // Teras utama dan kolamnya.
  R.pasang('marmer',pelat(0,RP,.9),{y:-.9,warna:'#dcd2dc'});R.pasang('ubin',pelat(0,RP-.36,.02),{y:-.006,bahan:ubinLangit});for(const j of [2.95,RP-.36])R.pasang('kuningan',pelat(j-.035,j+.035,.02),{y:0})
  for(const a of [0,45,90,135])R.pasang('kuningan',kotak(5.8,.015,.05,{r:0}),{ry:a*rad,y:0})
  R.pasang('marmer',pelat(0,9.7,.3),{y:-1.2,warna:'#93aebf'});R.pasang('marmer',pelat(9.2,9.8,1.34),{y:-1.2,warna:'#dcd2dc'});R.pasang('kuningan',pelat(9.17,9.22,.06),{y:.09})
  R.pasang('batuKarang',bubut([[.4,-8],[3.2,-5.6],[7,-3],[9.6,-1.1]],{sisi:32}),{warna:'#b7abb4'})
  pagarTipis(R,{r:9.5,dari:FI+11,ke:FI+349,y:.14})
  tamanGantung(M,{jumlah:110,biji:5,besar:2,titik:g=>{const [a,,b]=diBusur(9.86,g.antara(0,360));return [a,.05,b]}})
  // Gerbang bulan: tengara teras ini.
  R.pasang('marmer',cincin(4.3,.46,{sisi:60,ruas:12}),{y:3.7,z:-7.9,rx:PI/2,warna:'#e6dce2'});R.pasang('kuningan',cincin(3.86,.07,{sisi:60,ruas:7}),{y:3.7,z:-7.9,rx:PI/2})
  for(const s of [-1,1]){R.pasang('marmer',kotak(1.5,1.5,1.5,{r:.08}),{x:s*3.6,y:-1,z:-7.9});R.pasang('kuningan',bola(.24,{sisi:14}),{x:s*4.3,y:3.6,z:-7.4})}
  // Umbul-umbul memperlihatkan arah angin.
  const umbul=(r,x,z,w,y=0)=>{r.pasang('kuningan',tabung(.06,.045,3.6,{sisi:8}),{x,z,y});r.pasang('kuningan',bola(.1,{sisi:10}),{x,z,y:y+3.58});r.pasang('kain',pahat([[0,0],[1.7,.33],[0,.7]],.02,{r:0}),{x,z,y:y+2.75,warna:w,bahan:{angin:.14,sisi:2}})}
  for(const [a,w] of [[-128,'#e4573f'],[-158,'#ffc44d'],[152,'#4aa6f2'],[118,'#e4573f'],[-88,'#4aa6f2']]){const [x,,z]=diBusur(9.5,a);umbul(R,x,z,w)}
  for(const [a,s,b] of [[-112,1.5,3],[-72,1.3,5],[100,1.5,2],[134,1.3,7]]){const [x,,z]=diBusur(7.9,a);R.pasang('marmer',tabung(.62,.56,1.16,{sisi:18}),{x,z,y:-.95});p.pohon(R,{x,z,y:.2,s,biji:b,jenis:b%2?'cemara':'bundar'})}
  const tiangL=[[-5.6,1.6],[5.7,-1.2]].map(([x,z],i)=>p.tiangLentera(R,{x,z,ry:i?PI:0,tinggi:2.3,nyala:null}))
  // Troli teleskop, gulungan pagar, dan layar rekaman.
  const troli=(r,x,z,l=1.1)=>{r.pasang('kayu',kotak(l,.14,.95,{r:.04}),{x,z,y:.24});for(const a of [-1,1])for(const b of [-1,1])r.pasang('kuninganTempa',tabung(.17,.17,.08,{sisi:16}).rotateX(PI/2),{x:x+a*(l/2-.16),z:z+b*.5,y:.17})}
  troli(R,2.75,2);R.pasang('kuninganTempa',tabung(.62,.62,.08,{sisi:24}),{x:-2.8,z:1.9});R.pasang('kuningan',tabung(.07,.07,1,{sisi:9}),{x:-2.8,z:1.9})
  R.di({x:-4.5,z:-3.1,ry:42*rad},r=>{r.pasang('kayuGelap',kotak(2.9,1.9,.18,{r:.06}),{y:.7});r.pasang('cat',kotak(2.66,1.66,.06,{r:.04}),{y:.82,z:.1,warna:'#141b47'});for(const s of [-1,1])r.pasang('kuningan',tabung(.08,.07,2.7,{sisi:9}),{x:s*1.5});r.pasang('kuningan',kotak(3.2,.1,.3,{r:.03}),{y:2.62})})
  jembatanTipis(R,{dari:arahJ(6.2,0),ke:arahJ(12,0),naik:.35,lebar:1.8,tebal:.22,pagar:true})
  R.jadi(adegan,{nama:'teras angin'})
  const lampu=tiangL.map(t=>buatLampu(M,{di:t,s:.75,nyala:1,pendar:.6}))

  M.benda.daftarkan('teleskop',r=>{teleskopTegak(r)})
  M.benda.daftarkan('tumpukanUbin',r=>{for(let i=0;i<5;i++)r.pasang('mainan',kotak(.62,.12,.62,{r:.03}),{y:i*.125,ry:.06*(i%2?1:-1),warna:i%2?'#f3bf6b':'#eeb05a'});r.pasang('kuningan',kotak(.66,.64,.07,{r:.02}));r.pasang('mainan',kotak(.5,.34,.05,{r:.05}),{y:.14,z:.33,warna:'#fff6e2'});return [0,.31,.37,0,0,.3,.42]})

  // Lantai yang mengalir dan pagarnya ----------------------------------------------------------------------
  const buat=(geo,bahan,n,induk=adegan)=>{const m=new InstancedMesh(geo,bahan,n);m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;induk.add(m);return m}
  const emas=M.bahan('mainan',{warna:'#f3bf6b'}),ubin=buat(kotak(1,.14,1,{r:.05}),emas,36),tiang=buat(tabung(.04,.035,.56,{sisi:8}),M.bahan('mainan',{warna:'#fff6ea'}),30),rel=buat(kotak(C,.04,.04,{r:0}).translate(C/2,0,0),M.bahan('kuningan',{}),60)
  const gulung=new Mesh(tabung(.52,.52,.62,{sisi:26}),M.bahan('mainan',{warna:'#fff6ea'}));gulung.position.set(-2.8,.1,1.9);gulung.castShadow=true;adegan.add(gulung)
  const huruf=(t,w,i=adegan)=>{const h=M.angka.tulisan(t,{tinggi:.44,warna:w});h.rotation.x=-.8;i.add(h);return h},tulisL=huruf('8','#ffe9bd'),tulisB=huruf('3','#9fe0ff'),tulisG=huruf('20 m','#fff3d6')
  tulisG.position.set(-2.8,1.35,1.9)
  const angka=n=>{for(const h of [tulisL,tulisB,tulisG])h.visible=n}
  let letak=[],ruas=[],pasangan=0,L=0,terbuka=1,goyang=0,tegak=null
  const X=(x,l)=>(x-l/2)*C,Z=(y,b)=>ZC+(b/2-y)*C
  const tulisUbin=a=>{a.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.set(C*.94,1,C*.94);o.updateMatrix();ubin.setMatrixAt(i,o.matrix)});ubin.count=a.length;ubin.instanceMatrix.needsUpdate=true}
  const susurTepi=b=>b.tepi.flatMap(([x,y],i)=>{const [u,v]=b.tepi[(i+1)%b.tepi.length],n=abs(u-x)+abs(v-y),a=sign(u-x),c=sign(v-y);return Array.from({length:n},(_,k)=>[X(x+a*k,b.lebar),Z(y+c*k,b.baris),a>0?0:a<0?PI:c>0?PI/2:-PI/2])})
  function aturPagar(n){
    pasangan=n
    ruas.slice(0,n).forEach(([x,z,ry],i)=>{o.rotation.set(0,ry,0);o.scale.setScalar(1);o.position.set(x,.12,z);o.updateMatrix();tiang.setMatrixAt(i,o.matrix);[.22,.42].forEach((y,j)=>{o.position.y=.12+y;o.updateMatrix();rel.setMatrixAt(i*2+j,o.matrix)})})
    tiang.count=min(n,ruas.length);rel.count=tiang.count*2;tiang.instanceMatrix.needsUpdate=rel.instanceMatrix.needsUpdate=true
  }
  function aturLantai(b,langsung){
    const ganti=b.lebar!==L,ke=Array.from({length:b.luas},(_,i)=>[X(i%b.lebar+.5,b.lebar),0,Z(floor(i/b.lebar)+.5,b.baris)]),dari=letak.length===ke.length?letak:ke,mulai=ganti?0:pasangan
    L=b.lebar;ruas=susurTepi(b);terbuka=b.terbuka
    tulisL.ganti(b.lebar);tulisL.position.set(0,.2,Z(0,b.baris)+.42);tulisB.ganti(b.baris);tulisB.position.set(X(b.lebar,b.lebar)+.42,.2,ZC);tulisG.ganti(b.gulungan+' m')
    const s=.3+.7*sqrt(b.gulungan/b.persediaan);gulung.scale.set(s,1,s)
    if(langsung){letak=ke;tulisUbin(ke);aturPagar(b.terpasang);return 0}
    let lama=0
    if(ganti){
      lama=.65;aturPagar(0);M.bunyi?.('seret',{bahan:'batu',kuat:.6})
      M.gerak.dari(.62,(k,t)=>{letak=ke.map((q,i)=>{const e=min(1,max(0,t*1.5-.5*i/ke.length)),u=e*e*(3-2*e),a=dari[i];return [a[0]+(q[0]-a[0])*u,sin(e*PI)*.22,a[2]+(q[2]-a[2])*u]});tulisUbin(letak)},{ease:'rata',atas:ubin}).then(()=>{letak=ke;tulisUbin(ke)})
    }
    if(b.terpasang!==mulai){
      const d=min(1.5,.06*abs(b.terpasang-mulai)+.15)
      M.gerak.dari(d,k=>aturPagar(Math.round(mulai+(b.terpasang-mulai)*k)),{ease:'rata',tunda:lama,atas:tiang});if(!ganti)M.bunyi?.('rantai',{kuat:.5});lama+=d
      if(b.rapat)M.gerak.jeda(lama).then(()=>M.bunyi?.('letak',{bahan:'logam'}))
    }
    return lama
  }
  // Angin: menyapu lantai selama masih ada tepi yang terbuka, melompati pagar sesudah rapat.
  const angin=buat(kotak(1.7,.016,.045,{r:0}),M.bahan('lampu',{warna:'#ffffff',pancar:'#f2fbff',terang:.5,tanpaBayang:true}),10);angin.castShadow=false;angin.count=10
  M.ambien(t=>{
    for(let i=0;i<10;i++){const x=(t*(3.2+.35*(i%3))+i*2.9)%16-8,q=min(1,max(0,2.4-abs(x)*.62));o.position.set(x,.5+(i%3)*.24+(terbuka?0:1.45*q*q*(3-2*q)),ZC+(i%5-2)*1.05+.3*sin(t+i));o.rotation.set(0,0,0);o.scale.set(.35+.65*sin(i*1.7+t*.6)**2,1,1);o.updateMatrix();angin.setMatrixAt(i,o.matrix)}
    angin.instanceMatrix.needsUpdate=true
    if(tegak)tegak.rotation.z=goyang===1?.1*sin(t*4.6):goyang===2?.2:0
  })

  // Landasan tali ---------------------------------------------------------------------------------------------
  const landas=new Group();landas.position.set(...LD);landas.rotation.y=FI*rad;adegan.add(landas)
  const Q=perakit(M)
  Q.pasang('marmer',pelat(0,5.75,.4),{y:-.4,warna:'#dcd2dc'});Q.pasang('ubin',pelat(0,5.4,.02),{y:-.006,bahan:ubinMalam});Q.pasang('kuningan',pelat(5.36,5.44,.03),{y:0});Q.pasang('kuninganTempa',pelat(5.72,5.86,.3),{y:-.36})
  Q.pasang('batuKarang',bubut([[.3,-5.4],[1.8,-3.8],[4,-1.8],[5.6,-.4]],{sisi:28}),{warna:'#b7abb4'})
  for(let i=0;i<=12;i++){Q.pasang('kertas',kotak(.03,.012,(12-i||.4)*D,{r:0}),{x:X0+i*D,z:Z0-(12-i||.4)*D/2,y:.012});Q.pasang('kertas',kotak((12-i||.4)*D,.012,.03,{r:0}),{x:X0+(12-i||.4)*D/2,z:Z0-i*D,y:.012})}
  pagarTipis(Q,{r:5.55,dari:12,ke:150,y:0});pagarTipis(Q,{r:5.55,dari:210,ke:318,y:0})
  umbul(Q,-4.4,-3.3,'#ffc44d');umbul(Q,4.9,-2.6,'#e4573f');troli(Q,2.6,3.75,1.3)
  Q.jadi(landas,{nama:'landasan'})
  tamanGantung(M,{jumlah:60,biji:8,besar:1.8,induk:landas,titik:g=>{const [a,,b]=diBusur(5.9,g.antara(0,360));return [a,-.05,b]}})
  const talian=[0,1,2,3].map(()=>{const m=new Mesh(tabung(.06,.06,1,{sisi:8}).rotateZ(-PI/2),M.bahan('kain',{warna:'#fff3d6'}));m.castShadow=true;landas.add(m);return m})
  const patok=buat(tabung(.1,.07,.6,{sisi:10}),M.bahan('mainan',{warna:'#e4573f'}),4,landas),isian=buat(kotak(1,.13,1,{r:.05}),emas,36,landas),sisa=buat(kotak(.44,.1,.44,{r:.03}),emas,36,landas)
  const tulisP=huruf('8','#ffe9bd',landas),tulisQ=huruf('2','#9fe0ff',landas)
  let S=10,tl=0,terisi=[0,1]
  function aturTali(l){
    const w=l*D,h=(S-l)*D
    tl=l
    ;[[X0,Z0,w,0],[X0+w,Z0,h,PI/2],[X0+w,Z0-h,w,PI],[X0,Z0-h,h,-PI/2]].forEach(([x,z,n,ry],i)=>{talian[i].position.set(x,.42,z);talian[i].rotation.y=ry;talian[i].scale.x=n;o.position.set(x,0,z);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();patok.setMatrixAt(i,o.matrix)})
    patok.count=4;patok.instanceMatrix.needsUpdate=true
    tulisP.position.set(X0+w/2,.2,Z0+.36);tulisQ.position.set(X0+w+.36,.2,Z0-h/2)
  }
  const isi=(n,l,k=1)=>{for(let i=0;i<n;i++){o.position.set(X0+(i%l+.5)*D,.02,Z0-(floor(i/l)+.5)*D);o.rotation.set(0,0,0);const q=min(1,max(0,k*(1+.03*n)-.03*i));o.scale.set(D*.93*q+.001,1,D*.93*q+.001);o.updateMatrix();isian.setMatrixAt(i,o.matrix)}isian.count=n;isian.instanceMatrix.needsUpdate=true}
  function aturLandas(b,langsung){
    S=b.tali/2;tulisP.ganti(b.lebar);tulisQ.ganti(b.panjang)
    sisa.count=b.terpasang?b.sisa:0;for(let i=0;i<sisa.count;i++){o.position.set(2.36+(i%2)*.48,.38+floor(i/4)*.105,3.5+(floor(i/2)%2)*.48);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();sisa.setMatrixAt(i,o.matrix)}
    sisa.instanceMatrix.needsUpdate=true
    const a=tl,baru=a!==b.lebar,dulu=terisi;terisi=[b.terpasang,b.lebar]
    if(langsung){aturTali(b.lebar);isi(b.terpasang,b.lebar);return 0}
    let lama=0
    if(baru){lama=.55;isi(0,1);M.bunyi?.('seret',{bahan:'kain',kuat:.7});M.gerak.dari(.55,k=>aturTali(a+(b.lebar-a)*k),{ease:'halus',atas:landas})}
    if(b.terpasang&&(baru||!dulu[0])){M.gerak.dari(.7,k=>isi(b.terpasang,b.lebar,k),{ease:'rata',tunda:lama,atas:isian});lama+=.7;M.bunyi?.('tuang',{tunda:lama-.7,kuat:.5})}else if(!b.terpasang)isi(0,1)
    return lama
  }

  // Layar dua rekaman.
  const titik=buat(bola(.085,{sisi:10}),M.bahan('lampu',{warna:'#ffd98a',pancar:'#ffb84a',terang:2,tanpaBayang:true}),18)
  for(let i=0;i<18;i++){const a=42*rad,x=-1+(i%9)*.25,z=.2;o.position.set(-4.5+x*cos(a)+z*sin(a),1.35+(i<9?.62:0)+.16*abs(sin(i*2.3)),-3.1-x*sin(a)+z*cos(a));o.rotation.set(0,0,0);o.scale.setScalar(i%3?.7:1.15);o.updateMatrix();titik.setMatrixAt(i,o.matrix)}
  titik.instanceMatrix.needsUpdate=true

  const dasar=v=>({a:awalBabak(naskah,'pagar',v).b,b:awalBabak(naskah,'tali',v).b})
  return {
    ...sifatAwan,pasca:{...sifatAwan.pasca,pajanan:.88},teduh:{pusat:new Vector3(4,0,3),jari:16},
    titik:{
      fondasi:{di:[-2.6,0,-2.6],hadap:16,nama:'jejak fondasi',tera:[-1.1,0,-3.1,4],kamera:{putar:-12,angkat:8,dekat:7.4,titik:[[1,6.6,-7.9]]}},
      landasan:{di:K(2.5,0,-3.3),hadap:FI-24,nama:'landasan Lipat',tera:[...K(3.7,0,-2.2),FI-34],lipat:[...K(-1.2,1.5,-7.6),FI],kamera:{putar:FI,angkat:13,dekat:8,titik:[K(-1,4.6,-7)],jelajah:{tegak:{putar:FI-22,angkat:30},rebah:{putar:FI-14,angkat:26}}},ikut:{putar:FI-16,angkat:24,jarak:10},
        tanda:{titik:[[30.1,-4,-.6],[33.5,-4,8.8],[31.8,9,4.1]],putar:-70,angkat:15}},
      teleskop:{di:[-2.9,0,-2.1],hadap:8,nama:'layar teleskop',tera:[-3.7,0,-.8,26],kamera:{putar:32,angkat:11,dekat:6.6,titik:[[-4.4,2.7,-3.2],[-.6,1.6,-1.6]],jelajah:{tegak:{putar:26,angkat:32},rebah:{putar:20,angkat:28}}},ikut:{putar:30,angkat:24,jarak:10}}
    },
    jalan:[['fondasi','landasan',[[-3.7,0,.4],[-3.7,0,3],[1.6,0,4.9],arahJ(6.2,0),arahJ(7.8,.24),arahJ(9.2,.35),arahJ(10.6,.24),arahJ(12,0),K(3.6,0,2.2),K(3.9,0,-1)]],['landasan','teleskop',[K(3.9,0,-1),K(3.6,0,2.2),arahJ(12,0),arahJ(10.6,.24),arahJ(9.2,.35),arahJ(7.8,.24),arahJ(6.2,0),[1.6,0,4.9],[-3.7,0,3],[-3.7,0,.4]]]],
    peran:{'E29/pagar':{kila:[-2.7,0,-3.3,18],tera:[2.7,0,-3.3,-18]},'E29/4':{lipat:MENDARAT}},
    babak:{
      'E29/pagar':()=>({
        tinggal:true,
        kamera:{putar:0,angkat:44,wadah:['troli','lebar','pagar'],titik:[[-3.1,1.2,-3.4],[3.1,1.2,-3.4],[-3.2,0,3.9],[3.2,0,3.9]],rebah:{angkat:38}},
        wadah:{troli:{slot:[[2.75,.38,2]]},tengah:{slot:[[0,.14,ZC]]}},
        alat:{lebar:{di:[.95,0,3.6],panjang:2},pagar:{di:[-2.35,0,3.5],skala:.95}},
        pasang:P=>({tampil(r,{awal,baca:b}){
          tegak=P.benda('teleskop');angka(true);goyang=b.teleskop==='tengah'?!b.rapat?1:b.penuh?0:2:0
          return aturLantai(b,awal)
        },lepas(){tegak&&(tegak.rotation.z=0);tegak=null;angka(false)}})
      }),
      'E29/tali':()=>({
        kamera:{putar:FI,angkat:46,wadah:['troli','lebar'],titik:[K(X0-.2,.6,Z0-6.4),K(3.6,1.2,-3.4),K(X0-.2,0,4),K(3.5,0,4)],rebah:{angkat:40}},
        wadah:{troli:{di:LD,ry:FI,slot:[[2.6,.38,3.75]]},landasan:{di:LD,ry:FI,slot:[[X0+D/2,.05,Z0-D/2]]}},
        alat:{lebar:{di:K(-.7,0,3.95),ry:FI,panjang:2.2}},
        pasang:P=>({tampil(r,{awal,baca:b}){return aturLandas(b,awal)}})
      })
    },
    tata({varian}){const {a,b}=dasar(varian);letak=[];L=0;aturLantai(a,true);tl=0;aturLandas(b,true);goyang=0;titik.count=0;angka(false)},
    tuntas(k,{keadaan,varian}){
      const {soal}=awalBabak(naskah,k.split('/')[1],varian),b=soal.baca(keadaan)
      if(k==='E29/pagar')aturLantai(b,true)
      if(k==='E29/tali')aturLandas(b,true)
    },
    adegan:{
      async 'E29/pagar:beres'(){M.kam.bingkai([[-2.4,0,1],[2.4,0,1],[0,5.6,-7.9]],{putar:-10,angkat:12});M.percik(new Vector3(0,2,ZC),{jumlah:26,sebar:2,naik:2});for(const l of lampu)l.denyut(1);await M.gerak.jeda(1.2)},
      async 'E29/tali:beres'({tokoh}){
        const a=tokoh.lipat?.akar;if(!a)return
        const d=a.position.clone(),k=new Vector3(...MENDARAT)
        M.kam.bingkai([K(-4.6,0,2.4),K(2.4,0,-2),K(-1.6,4.2,0)],{putar:FI,angkat:17});M.bunyi?.('layar')
        await M.gerak.dari(1.5,t=>{a.position.lerpVectors(d,k,t);a.position.y+=sin(t*PI)*1.1},{ease:'halus',atas:a,saat:'mendarat'})
        M.percik(new Vector3(...K(-1.8,.2,1)),{jenis:'debu',jumlah:16,sebar:2.2,naik:.6})
      },
      async 'E29/tutup:0'(){M.bunyi?.('layar');await M.gerak.dari(1.4,k=>{titik.count=ceil(18*k)},{ease:'rata',atas:titik})}
    },
    sentuhan:tiangL.map((t,i)=>({di:t,jari:.6,bunyi:['nyala',{kuat:.6}],saat:()=>lampu[i].denyut(2)}))
  }
}
