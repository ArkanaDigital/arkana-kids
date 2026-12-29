// Kereta Angka · Rel Saturnus. Kereta magnet dari kayu dan kuningan di jembatan rel yang melingkari cincin es.
// Gerbong melayang dari dermaga ke rel. Dua gerbong yang urutannya benar mengunci koplingnya dengan dua klik dan
// sebutir cahaya, yang belum benar berhenti dengan celah terbuka. Begitu semua terkunci, keretanya sungguh berangkat.
import {Euler,Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {perakit,batu,bintang,bola,bubut,cincin,kotak,kristal,pahat,papan,tabung,tali,jepit,lembut,TAU} from '../mesin/bentuk.mjs'
import {tabur} from '../mesin/hias.mjs'
import {serbukBintang} from '../mesin/cuaca.mjs'
export const gaya=true

const {PI,sin,cos,min,max,round,exp}=Math
/** Muka cincin es, pusat lingkarannya, dan lintasan: dua ruas lurus dan dua setengah lingkaran yang menanjak di belakang. */
const G=-3.4,ZC=-150,LURUS=11,R=24,NAIK=8.5,KELILING=4*LURUS+TAU*R,PANJANG=2.1

/** Titik lintasan sejauh s dari tengah ruas depan, ke arah kiri. Mengisi {x,y,z,ry}. */
function jalur(s,o){
  s=((s+LURUS)%KELILING+KELILING)%KELILING
  if(s<2*LURUS){o.x=LURUS-s;o.z=0;o.ry=0}
  else if((s-=2*LURUS)<PI*R){const a=s/R;o.x=-LURUS-R*sin(a);o.z=-R+R*cos(a);o.ry=-a}
  else if((s-=PI*R)<2*LURUS){o.x=-LURUS+s;o.z=-2*R;o.ry=-PI}
  else{const a=(s-2*LURUS)/R;o.x=LURUS+R*sin(a);o.z=-R-R*cos(a);o.ry=PI-a}
  o.y=NAIK*lembut(.04,1,-o.z/(2*R))
  return o
}

function bawahKereta(r,l){
  r.pasang('kayuGelap',kotak(l,.15,.66,{r:.04}),{y:.2,warna:'#5a3527'})
  for(const z of [-.24,.24]){r.pasang('kuningan',kotak(l*.92,.12,.17,{r:.05}),{y:.06,z});r.pasang('lampu',kotak(l*.8,.035,.1,{r:.01}),{y:.03,z,bahan:{pancar:'#8ff0ff',terang:1.8,warna:'#dffbff'}})}
}
function gerbong(M){
  const g=new Group(),r=perakit(M,{ao:false})
  bawahKereta(r,2.04)
  r.pasang('cat',kotak(1.96,.86,.74,{r:.1}),{y:.33,warna:'#b23a4c',bahan:{lapuk:[0,.06,0,.9]}})
  r.pasang('kayu',kotak(2,.13,.8,{r:.04}),{y:.4,warna:'#e0ab6c'})
  r.pasang('kuningan',kotak(2,.045,.79,{r:.015}),{y:.56})
  for(const x of [-.74,.74])for(const z of [-.37,.37]){r.pasang('kuningan',kotak(.36,.42,.05,{r:.02}),{x,y:.68,z});r.pasang('lampu',kotak(.27,.33,.06,{r:.02}),{x,y:.725,z,bahan:{pancar:'#ffb868',terang:1.1}})}
  r.pasang('kayu',kotak(2.1,.12,.92,{r:.05}),{y:1.17,warna:'#f3e2c0'});r.pasang('kayu',kotak(1.5,.12,.56,{r:.05}),{y:1.27,warna:'#f8ebcf'})
  for(const x of [-.5,.5])r.pasang('kuningan',tabung(.06,.05,.12,{sisi:10}),{x,y:1.37})
  r.jadi(g,{nama:'gerbong',diam:false})
  g.userData.wajah={x:0,y:.82,s:.0112}
  g.userData.ukur=[PANJANG,1.45,.92]
  return g
}
function lokomotif(M){
  const g=new Group(),r=perakit(M,{ao:false})
  bawahKereta(r,2.04)
  r.pasang('cat',tabung(.36,.36,1.24,{sisi:26,r:.05}),{x:.28,y:.74,rz:PI/2,warna:'#2f6f66',bahan:{lapuk:[0,.06,0,.9]}})
  for(const x of [-.94,-.5,-.02])r.pasang('kuningan',tabung(.38,.38,.07,{sisi:26}),{x:x+.035,y:.74,rz:PI/2})
  r.pasang('cat',kotak(.78,1.06,.76,{r:.08}),{x:.62,y:.33,warna:'#b23a4c',bahan:{lapuk:[0,.06,0,.9]}})
  r.pasang('kayu',kotak(.96,.13,.94,{r:.05}),{x:.62,y:1.37,warna:'#f3e2c0'});r.pasang('kuningan',kotak(.8,.05,.79,{r:.015}),{x:.62,y:.56})
  for(const z of [-.38,.38]){r.pasang('kuningan',kotak(.46,.46,.05,{r:.02}),{x:.62,y:.79,z});r.pasang('lampu',kotak(.36,.36,.06,{r:.02}),{x:.62,y:.84,z,bahan:{pancar:'#ffb868',terang:1.1}})}
  r.pasang('kuningan',bubut([[.1,0],[.09,.22],[.2,.42],[.2,.47],[.14,.47],[0,.4]],{sisi:18}),{x:-.6,y:1.04});r.pasang('kuningan',bola(.13,{sisi:14}),{x:-.12,y:1.02})
  r.pasang('kuningan',tabung(.2,.16,.12,{sisi:20}),{x:-.96,y:.74,rz:PI/2});r.pasang('lampu',tabung(.13,.13,.05,{sisi:16}),{x:-1.05,y:.74,rz:PI/2,bahan:{pancar:'#ffd98a',terang:3}})
  // Penyapu serbuk es di depan.
  r.pasang('kayu',pahat([[0,0],[.34,0],[.1,.36],[0,.36]].map(([a,b])=>[-a,b]).reverse(),.62,{r:.03}),{x:-.86,y:.04,warna:'#e0ab6c'})
  r.jadi(g,{nama:'lokomotif',diam:false})
  g.userData.wajah={x:-.22,y:.76,s:.0098,tangan:false}
  g.userData.ukur=[PANJANG,1.55,.94]
  return g
}

export default function bangun(M,P){
  M.aturLangit({zenit:'#0a1750',tengah:'#3254b8',ufuk:'#d3ece9',bawah:'#b9c3ea',lebarUfuk:.05,nebula:['#6f97ff','#d58ad0'],awan:.45,bintang:5.2,biji:21,pantulTanah:'#f3dccf',
    matahari:{putar:138,angkat:40,warna:'#ffeacd',kuat:3.8},cahayaLangit:1.1,
    planet:[{putar:1,angkat:8.2,jari:39,jenis:'gas',warna:['#ea8f66','#ffe6bd','#b9688f'],udara:'#ffdccb',biji:12,condong:.22,laju:.0012,cincin:{dalam:1.3,luar:2.2,warna:'#ffe6bd',miring:.3,guling:-.2}},{putar:-25,angkat:11,jari:8,jenis:'es',warna:['#9ad0d6','#f0fbff','#7fa7cc']}],
    kabut:{jauh:.0022,rendah:.002,surut:.5,mulai:40,warna:'#d3cdee',cahaya:'#fff0dc'}})
  // Satu alur licin di antara pita cincin memantulkan planetnya.
  M.aturAir({jenis:'lantai',y:G-.05,pusat:[0,ZC],petak:20,bundar:122,kilap:.05,ombak:.03})

  // Pita cincin es ------------------------------------------------------------------------------------------------
  const C=perakit(M,{ao:false})
  for(const [a,b,c,y=0] of [[46,58,'#dc8f86'],[58,66,'#ffe2b8',.1],[66,78,'#b48cc4'],[78,84,'#f6d29c',.12],[84,97,'#e79c8c'],[97,100,'#fff6e6',.14],[100,112,'#b996d0'],[122,127,'#ffe6bf',.1],[127,136,'#e2938a'],[136,140,'#fff4dc',.12],[140,151,'#a99bd8'],[151,158.4,'#b9e2e3',.08],[158.4,190,'#c3b2e2']])
    C.pasang('es',bubut([[b,y-.4],[b,y],[a,y],[a,y-.4]],{sisi:180}),{y:G,z:ZC,warna:c,bahan:{skala:.09}})
  for(const m of C.jadi(M.adegan,{nama:'pita cincin',bayang:false}))m.layers.set(1)
  const sebar=(geo,bahan,jumlah,biji,warna,s0,s1)=>M.adegan.add(tabur(M,{geometri:geo,bahan:M.bahan(bahan,{warna:'#ffffff'}),jumlah,biji,nama:'bongkah es',letak(r){
    const a=r.antara(-.42,.42),j=r.antara(52,154)
    return j>110&&j<124?null:{x:j*sin(a),z:ZC+j*cos(a),y:G-.05,s:r.antara(s0,s1),warna:r.pilih(warna)}
  }}))
  sebar(batu(1,{biji:4,rincian:1,pipih:.7}),'es',90,3,['#fff6ea','#f4d3cb','#e9d2ea','#d6eef0'],.25,1.5)
  sebar(kristal(.5,2.2,{biji:3}),'es',34,5,['#d6f2f0','#f7d6da','#ffffff'],.4,1.3)
  // Kristal di sudut bawah layar tegak, di depan dermaga.
  const K=perakit(M,{ao:false})
  for(const [X,Z,s,r,w] of [[-3.3,7.4,.78,.2,'#a9e4e6'],[-2.75,7.9,.42,-.3,'#f0b4c4'],[-3.75,6.6,1.05,.1,'#c9c4fb'],[3.35,7.4,.74,-.2,'#f0b4c4'],[2.8,8,.4,.3,'#a9e4e6'],[3.8,6.6,1,-.1,'#a9e4e6']])K.pasang('es',kristal(.44,1.7,{biji:round(s*20)}),{x:X,y:G-.1,z:Z,s,rz:r,ry:X,warna:w})
  K.jadi(M.adegan,{nama:'kristal depan'})
  serbukBintang(M,{jumlah:130,luas:[-30,3,-52,30,24,-26],warna:['#ffffff','#ffe3d0','#cfeaff'],besar:2.6,kuat:1.2,biji:4})

  const x=new Matrix4(),tak=new Quaternion(),q=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),o={x:0,y:0,z:0,ry:0}
  const siap=(geo,b,n,{bayang=true,lapis=0,induk=M.adegan}={})=>{const m=new InstancedMesh(geo,b,n);m.count=0;m.frustumCulled=false;m.castShadow=bayang;m.receiveShadow=true;m.userData.tanpaPeta=true;m.layers.set(lapis);induk.add(m);return m}
  const usai=m=>{m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}

  // Jembatan rel. Seluruh lintasan satu kelompok, jadi tingginya cukup digeser sekali untuk tiap ukuran layar ---------
  const rel=new Group(),J=perakit(M,{ao:false}),titik=d=>Array.from({length:97},(_,i)=>{jalur(KELILING*i/96,o);return [o.x+d*sin(o.ry),o.y,o.z+d*cos(o.ry)]})
  for(const d of [-.24,.24])J.pasang('kuningan',tali(titik(d).map(([a,b,c])=>[a,b-.05,c]),{r:.055,sisi:5,ruas:200}))
  J.pasang('kayuTua',tali(titik(0).map(([a,b,c])=>[a,b-.36,c]),{r:.17,sisi:6,ruas:150}),{warna:'#9a6a52'})
  J.jadi(rel,{nama:'lintasan',diam:false,bayang:false})
  const bantal=siap(kotak(.2,.09,.92,{r:0}),M.bahan('kayuTua',{warna:'#a5745a'}),300,{induk:rel,lapis:1,bayang:false})
  for(let i=0;i<300;i++){jalur(KELILING*i/300,o);bantal.setMatrixAt(bantal.count++,x.compose(v.set(o.x,o.y-.19,o.z),q.setFromEuler(e.set(0,o.ry,0)),u.setScalar(1)))}
  const tiang=siap(tabung(.2,.12,1,{sisi:8,r:0}),M.bahan('kayuTua',{warna:'#b07f63'}),22,{induk:rel,bayang:false})
  for(let i=0;i<11;i++){jalur(LURUS+8+(KELILING-2*LURUS-16)*i/10,o);const h=o.y-.4-(G-4);tiang.setMatrixAt(tiang.count++,x.compose(v.set(o.x,o.y-.4-h,o.z),tak,u.set(1.4,h,1.4)))}
  usai(bantal);usai(tiang)
  // Ruas depan: gelagar kayu tempat angka gerbong digantung, dengan kaki silang sampai ke es.
  const D=perakit(M)
  D.pasang('kayu',kotak(2*LURUS+2,.62,.5,{r:.04}),{y:-.88,z:.06,warna:'#a86a48'});D.pasang('kayu',kotak(2*LURUS+2,.1,1.02,{r:.02}),{y:-.27,warna:'#c98b5e'})
  for(const y of [-.33,-.9])D.pasang('kuningan',kotak(2*LURUS+2,.055,.55,{r:.015}),{y,z:.06})
  for(let i=-3;i<=3;i++){
    const X=i*3.3
    for(const s of [-1,1])D.pasang('kayuTua',tali([[X+s*.18,-.9,0],[X+s*.62,-9,s*.25]],{r:.11,sisi:7,ruas:2}),{warna:'#8d5a43'})
    for(const y of [-2.5,-4.4])D.pasang('kayuTua',kotak(.9,.12,.12,{r:.02}),{x:X,y,warna:'#a06a50'});D.pasang('kuningan',bintang(.17,.05,{r:.01}),{x:X,y:-1.18,z:.2})
  }
  D.jadi(rel,{nama:'gelagar',diam:false})
  M.adegan.add(rel)

  // Dermaga es: balok beku dengan rel kecil di atasnya. Baris kedua hanya muncul bila gerbongnya banyak -----------------
  const dermaga=[0,1].map(n=>{
    const g=new Group(),r=perakit(M)
    r.pasang('kayu',papan(11.6,1.9,.12,{biji:4+n,lenting:.002}),{y:-.14,warna:'#c08a66'})
    for(const z of [-.24,.24])r.pasang('kuningan',kotak(11.4,.05,.07,{r:.015}),{y:-.03,z})
    r.pasang('kuningan',kotak(11.66,.09,.08,{r:.02}),{y:-.13,z:.96})
    for(let b=0;b<6;b++)for(let i=-1;i<8;i++){const l=1.52,X=(i-3+(b%2?.5:0))*l;if(Math.abs(X)>5.4)continue;r.pasang('es',kotak(l-.05,.94,1.6,{r:.07}),{x:X,y:-1.12-b*.98,z:.06+.03*((i*7+b*3)%3),warna:['#cdeeec','#f5dce4','#e4e3f8','#fff1e6'][(i*3+b*5+40)%4],bahan:{skala:.2}})}
    for(const [X,s,ry] of [[-5.35,.9,.3],[5.3,1.05,1.2],[-4.7,.55,2],[4.75,.5,.6]])r.pasang('es',kristal(.42,1.9,{biji:n*3+2}),{x:X,z:.5,y:-.1,s,ry,rz:X>0?-.14:.14,warna:'#bfeef0'})
    r.jadi(g,{nama:'dermaga',diam:false});g.visible=false;M.adegan.add(g)
    return g
  })

  // Kopling, lampu gelagar, dan cahaya kepala kereta
  const batang=siap(kotak(1,1,1,{r:0}).translate(0,-.5,0),M.bahan('kuningan',{warna:'#f0bf62'}),20,{lapis:1}),mata=siap(cincin(.5,.2,{sisi:14,ruas:6}).translate(0,-.2,0).rotateX(PI/2),M.bahan('besi',{warna:'#8a94a0'}),20,{lapis:1,bayang:false}),
    butir=siap(bola(.5,{sisi:12}).translate(0,-.5,0),M.bahan('lampu',{pancar:'#7dffc0',terang:3.2,warna:'#e6fff2'}),8,{bayang:false}),sinar=siap(new PlaneGeometry(1,1),M.pendar({warna:'#8dffcb',kuat:.7}),8,{bayang:false,lapis:1}),
    bentukLampu=bola(.09,{sisi:9}),padam=siap(bentukLampu,M.bahan('polos',{warna:'#d9cfe2',kasar:.2}),40,{induk:rel,bayang:false}),nyala=siap(bentukLampu,M.bahan('lampu',{pancar:'#ffb14e',terang:3.4}),40,{induk:rel,bayang:false})
  sinar.renderOrder=3
  const kepala=new Mesh(new PlaneGeometry(1,1),M.pendar({warna:'#ffe2a0',kuat:.8}));kepala.visible=false;kepala.renderOrder=4;kepala.userData.tanpaPeta=true;kepala.layers.set(1);M.adegan.add(kepala)
  const lampu=Array.from({length:34},(_,i)=>i<14?{x:(i-6.5)*1.62,y:-1.02,z:.38}:(jalur(LURUS+6+(KELILING-2*LURUS-12)*(i-14)/19,o),{x:o.x,y:o.y-.1,z:o.z+.4*cos(o.ry)}))
  let terang=-1
  const nyalakan=n=>{
    if(n===terang)return
    terang=n;padam.count=nyala.count=0
    lampu.forEach((l,i)=>{const m=i<n?nyala:padam;m.setMatrixAt(m.count++,x.makeTranslation(l.x,l.y,l.z))})
    usai(padam);usai(nyala)
  }
  nyalakan(0)

  // Permainan ------------------------------------------------------------------------------------------------------
  const data=new WeakMap(),baris=[0,0]
  let tertata=false,isi=[],semua=[],susun=[],kopling=[],simpanK=new Map(),yRel=3,skala=.7,celah=.4,selesai=false,jalan=false,sudah=false,S=0,akar=null,tunda=0
  const tegak=(X,Y,z,ke)=>{P.di(X,Y,0,ke).sub(P.asal);return ke.multiplyScalar((z-P.asal.z)/ke.z).add(P.asal)}
  const tempat=(d,ke)=>d.rel?(jalur(S-d.X,o),ke.set(o.x,yRel+o.y,o.z)):ke.copy(d.di)

  /** Tinggi rel dan dermaga dihitung dari letak tombol gerbongnya. */
  function tataLetak(items){
    const g=items.filter(i=>i.id.startsWith('gerbong')),n=g.length||4,langkah=min(2.32,8/n),lantai=(y,s)=>y+.27*s*P.satuan/P.vy+.03
    const r=lantai(1.2,langkah*.86)
    yRel=tegak(5,r,0,v).y
    const k=P.skala(v)
    skala=langkah*.82*k/PANJANG;celah=langkah*.18*k
    rel.position.y=yRel
    const dua=n>4
    dermaga.forEach((d,i)=>{
      d.visible=!i||dua
      baris[i]=lantai(dua?(i?5.8:3.55):4.55,dua?1.87:2.2)
      d.position.copy(tegak(5,baris[i],dua?(i?4.4:2):2.5,v));d.position.x=0
    })
  }
  function gambarKopling(){
    batang.count=mata.count=butir.count=sinar.count=0
    const tulis=(m,X,Y,Z,rz,ry,l,t,d)=>m.setMatrixAt(m.count++,x.compose(v.set(X,Y,Z),q.setFromEuler(e.set(0,ry,rz,'YXZ')),u.set(l,t,d)))
    for(const c of kopling){
      if(!c.k)continue
      jalur(S-c.X,o)
      const h=celah/2,Y=yRel+o.y+.3*skala,buka=c.pas?0:c.k,tebal=.13*skala,cs=cos(o.ry),sn=sin(o.ry)
      // Dua lengan dari dua gerbong. Yang benar bertemu di tengah, yang belum benar tertahan dan mendongak.
      for(const a of [-1,1]){
        const l=h*(c.pas?c.k:.55*c.k)+.06,m=a*(h-l/2+.05)
        tulis(batang,o.x+m*cs,Y+buka*.1*skala,o.z-m*sn,-a*buka*.55,o.ry,l,tebal,tebal*1.3)
        const j=a*(h-l+.05);tulis(mata,o.x+j*cs,Y+buka*.26*skala,o.z-j*sn,0,o.ry,tebal*1.5,tebal*1.5,tebal*1.5)
      }
      if(c.pas&&c.k>=1&&!c.depan){tulis(butir,o.x,Y,o.z+.1*skala,0,0,.24*skala,.24*skala,.24*skala);tulis(sinar,o.x,Y,o.z+.2*skala,0,0,1.15*skala,1.15*skala,1)}
    }
    for(const m of [batang,mata,butir,sinar])usai(m)
  }
  function pasangSemua(){
    for(const b of isi){
      const d=data.get(b)
      if(!d.duduk)continue
      tempat(d,b.g.position)
      b.g.rotation.set(0,d.rel?o.ry:d.hadap,0)
    }
    if(kepala.visible){jalur(S-susun[0]+PANJANG*skala*.56,o);kepala.position.set(o.x,yRel+o.y+.76*skala,o.z+.1);kepala.scale.setScalar(2.4*skala)}
  }

  /** Gerbong melayang. Yang naik dan yang turun menyingkir ke sisi yang berbeda. Dua gerbong rel yang bertukar
   *  berselisih jalan: satu lewat atas, satu lewat depan, jadi tidak ada yang saling menembus. */
  function melayang(b,d,sisi=0,lintas=''){
    const g=b.g,a=g.position.clone(),s0=g.scale.x,r0=g.rotation.y,z=new Vector3(),t0=d.rel
    M.gerak.hentikan(g)
    d.duduk=false
    tempat(d,z)
    const jauh=a.distanceTo(z),detik=lintas&&lintas!=='geser'?.8:jauh<.7?.28:.58,h=lintas==='atas'?2.1*skala:lintas==='depan'?.1:jauh<.7||lintas==='geser'?.1:min(.9,.2+jauh*.12),maju=lintas==='depan'?1.35*skala:Math.abs(sisi)*.5
    M.gerak.dari(detik,(k,t)=>{
      if(d.duduk)return
      tempat(d,z)
      const kz=t0?t**2.2:1-(1-t)**2.2,l=sin(PI*t)
      g.position.set(a.x+(z.x-a.x)*k+sisi*l,a.y+(z.y-a.y)*k+h*l,a.z+(z.z-a.z)*kz+maju*l)
      g.scale.setScalar(s0+(d.s-s0)*k);g.rotation.set(0,r0+(d.hadap-r0)*k,.06*sin(t*TAU)*(a.x<z.x?-1:1))
      if(t<1)return
      g.rotation.z=0;d.duduk=true
      M.bunyi('letak',{bahan:d.rel?'logam':'es',kuat:.45})
      tunda=0
    },{ease:'sinus',atas:g})
    M.gerak.dari(.4,(_,k)=>{const r=exp(-k*3.4)*cos(k*PI*3)*(1-k);b.badan.scale.set(1+.07*r,1-.11*r,1+.07*r)},{ease:'rata',atas:b.badan,saat:'pantul',tunda:detik}).then(()=>b.badan.scale.setScalar(1))
  }
  /** Kereta keluar di kiri, menyusuri lintasan di depan planet, lalu pulang dari kanan. */
  function berangkat(){
    jalan=sudah=true
    akar.dataset.jalan=''
    kepala.visible=true
    M.bunyi('nyala',{kuat:.7});M.bunyi('mesin',{kuat:.7,lama:3,tunda:.25})
    M.gerak.dari(1.6,k=>nyalakan(round(k*lampu.length)),{ease:'sinus',atas:lampu})
    M.gerak.dari(9,(_,k)=>{
      // Berangkat dan berhenti pelan, melaju rata di antaranya.
      const a=.24,p=1/(1-a),f=k<a?p*k*k/(2*a):k>1-a?1-p*(1-k)**2/(2*a):p*(k-a/2)
      S=KELILING*f
      if(k>=1){S=0;jalan=false;delete akar.dataset.jalan;M.bunyi('penuh',{bahan:'logam',kuat:.5});M.percik(v.set(0,yRel+1.4,.3),{jumlah:12,sebar:4.5,naik:2,warna:['#fff6dc','#ffd9a8','#c9fff0']})}
      pasangSemua();gambarKopling();M.bangun(.4)
    },{ease:'rata',atas:rel,tunda:.35})
  }
  function berhenti(){M.gerak.hentikan(rel);M.gerak.hentikan(lampu);jalan=false;S=0;if(akar)delete akar.dataset.jalan}

  M.tiapTokoh(dt=>{
    if(M.diam||jalan)return
    let sibuk=false,lengkap=true
    for(const c of kopling){
      const siap=c.a.duduk&&c.b.duduk
      if(!siap){lengkap=false;if(c.k){c.k=max(0,c.k-dt*9);sibuk=true}continue}
      if(c.k>=1)continue
      lengkap=false;sibuk=true
      c.k=min(1,c.k+dt/.24)
      if(c.k<1)continue
      simpanK.set(c.id,1)
      if(c.depan)M.bunyi('ketuk',{bahan:'logam',kuat:.35})
      else if(c.pas){M.bunyi('ketuk',{bahan:'logam',kuat:.7,nada:3});M.bunyi('ketuk',{bahan:'logam',kuat:.75,nada:8,tunda:.13})}
      else M.bunyi('tolak',{bahan:'kayu',kuat:.4})
    }
    if(sibuk){gambarKopling();M.bangun(.4)}
    else if(selesai&&lengkap&&!sudah&&(tunda+=dt)>.25)berangkat()
  })

  return {
    kamera:{angkat:8,fov:52,angkatRebah:8,fovRebah:36},
    rona:'pagi',pasca:{pajanan:.97},suasana:'nebula',
    rupa:{gerbong,kereta:lokomotif},hadap:{gerbong:.16,kereta:0},besar:{gerbong:1.16,kereta:1.1},
    teduh:{pusat:new Vector3(0,0,0),jari:9},
    sorot:()=>[0,0,1,8.8],
    cincin:()=>null,
    tata(){akar=M.canvas.parentElement;if(!tertata||!isi.length){tertata=true;tataLetak(semua)}},
    mulai(){berhenti();isi=[];kopling=[];simpanK.clear();selesai=sudah=false;kepala.visible=false;nyalakan(0)},
    tampil({items,view,awal,benda}){
      const langsung=!!awal||M.diam
      berhenti()
      tataLetak(semua=items)
      isi=[]
      const pasang=items.filter(i=>i.id==='mesin'||i.attached).sort((a,b)=>a.x-b.x),naikTurun=[]
      susun=pasang.map(i=>tegak(i.x,1.4,0,v).x)
      for(const item of items){
        const b=benda(item.id)
        if(!b)continue
        const i=pasang.indexOf(item),t=P.letak(item),baru={rel:i>=0,X:susun[i],hadap:0,s:skala}
        if(i<0){
          const n=dermaga[1].visible&&item.y>4.6?1:0
          baru.di=P.lantai(item.x,baris[n],dermaga[n].position.y+.03);baru.s=t.s/P.skala(t.di)*P.skala(baru.di);baru.hadap=t.hadap
        }
        const lama=data.get(b),d=lama||{},pindah=!lama||lama.rel!==baru.rel||Math.abs((lama.X||0)-(baru.X||0))>.02
        isi.push(b)
        // Yang merayakan adalah keretanya: gerbong di rel tidak melompat.
        if(item.mood==='win'){M.gerak.hentikan(b.badan);b.badan.position.y=0}
        if(langsung||!lama){
          Object.assign(d,baru,{duduk:true});data.set(b,d)
          M.gerak.hentikan(b.g);b.g.scale.setScalar(d.s);b.badan.scale.setScalar(1)
        }else{
          const dari=lama.rel,X0=lama.X
          Object.assign(d,baru)
          if(pindah)naikTurun.push([b,d,dari!==baru.rel,dari&&baru.rel?Math.sign(baru.X-X0):0])
        }
      }
      const tukar=naikTurun.some(([,d,g])=>g&&d.rel)&&naikTurun.some(([,d,g])=>g&&!d.rel)
      const silang=[1,-1].every(a=>naikTurun.some(n=>n[3]===a))
      for(const [b,d,g,a] of naikTurun)melayang(b,d,tukar&&g?(d.rel?1:-1)*1.15:0,a?silang?a>0?'atas':'depan':'geser':'')
      // Satu kopling untuk tiap pasangan yang bersebelahan. Lokomotif selalu menggandeng gerbong pertama.
      const pada=pasang.map(i=>benda(i.id)),links=view.train.links,baru=new Map()
      kopling=pada.slice(1).map((b,i)=>{
        const id=pasang[i].id+pasang[i+1].id,k=langsung?1:simpanK.get(id)||0
        baru.set(id,k)
        return {id,a:data.get(pada[i]),b:data.get(b),X:(susun[i]+susun[i+1])/2,depan:!i,pas:!i||!!links[i-1]?.aligned,k}
      })
      simpanK=baru
      selesai=items.every(i=>!i.id.startsWith('gerbong')||i.attached)&&links.every(l=>l.aligned)&&kopling.length>1
      if(!selesai){sudah=false;kepala.visible=false;nyalakan(0)}
      else if(langsung){sudah=true;kepala.visible=true;nyalakan(lampu.length)}
      pasangSemua();gambarKopling()
      M.bangun(2)
    },
    pindah(b,_,{pulang}){
      const d=data.get(b)
      if(pulang&&d){if(M.diam){d.duduk=true;b.g.scale.setScalar(d.s);pasangSemua();gambarKopling()}else melayang(b,d)}
      return true
    },
    angkat(b){const d=data.get(b);if(!d)return;M.gerak.hentikan(b.g);if(d.rel)M.bunyi('angkat',{bahan:'logam',kuat:.5});d.duduk=false;for(const c of kopling)if(c.a===d||c.b===d)simpanK.delete(c.id)}
  }
}
