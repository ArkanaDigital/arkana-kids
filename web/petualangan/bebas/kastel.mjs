// Kastel Ajaib · Benteng Awan. Halaman benteng di puncak batu apung yang danaunya membeku. Tiap menara adalah mesin
// angkat: lantai batunya keluar satu per satu dari lantai di bawahnya, seperti teropong, dan mahkotanya ikut naik.
// Tiang ukur di sampingnya punya satu keping enamel untuk tiap lantai. Garpu kuningan menandai tinggi sasarannya.
import {Color,Euler,Group,InstancedMesh,Matrix4,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {TAU,batu,bola,bubut,campur,cincin,gerigi,gunung,jepit,kotak,kristal,lembut,lengkungProfil,lengkungan,pahat,perakit,pulau,tabung,tali,titikBintang} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur} from '../mesin/hias.mjs'
import {gumpalAwan,lautAwan,serbukBintang} from '../mesin/cuaca.mjs'
import {pengacak} from '../logika.mjs'
export const gaya=true

const {PI,sin,cos,min,max,abs,floor,ceil,round,hypot,exp,atan2}=Math
/** Muka es halaman benteng, titik tengahnya, dan jari-jari danaunya. */
const G=-3.1,ZC=-.6,RE=9.4
/** Dalam kelipatan lebar tombol: tinggi mahkota, tinggi rumah mesin, letak tiang ukur, jari-jari badan paling bawah dan atas. */
const MAHKOTA=.82,ALAS=.46,TIANG=.53,BAWAH=.36,ATAS=.27
/** Tinggi tombol menara kosong dan kenaikannya sampai penuh, sama dengan drawPieces di adegan.mjs. */
const H0=1.35+4.45*.25,HN=4.45*.75
// Lumut di bahan batu diganti embun beku. Tumbuhnya di tempat yang sama: sisi atas, celah, dan dekat es.
const BEKU={lumut:'#e6f0fb',lapuk:[.82,.1,.2,.5]},BERSIH={lumut:'#e6f0fb',lapuk:[.3,.08,0,.6]}
const w=c=>new Color(c)
const ATAP=['#2f8f97','#cf5f42','#5468b5','#dba03c'].map(w)
const KEPING={isi:w('#2b9fc6'),kurang:w('#fff1cf'),kosong:w('#4a372d'),lebih:w('#ee6a38'),akan:w('#ffcf3a').multiplyScalar(1.5)}
const LANTAI=[w('#ffffff'),w('#e3dccf')],LANTAI_LEBIH=[w('#ff9a70'),w('#f08a62')]

/** Satu rakitan yang digambar berkali-kali: satu panggilan untuk tiap bahannya. */
function barisan(M,isi,n,{bayang=true,peta=false,cermin=true}={}){
  const R=perakit(M,{ao:false}),putih=w('#ffffff')
  isi(R)
  // Semua bahan satu baris memakai letak yang sama, jadi datanya cukup dikirim sekali.
  let letak,warna
  const daftar=R.jadi(null,{diam:false}).map(a=>{
    const x=new InstancedMesh(a.geometry,a.material,n)
    x.setColorAt(0,putih)
    if(letak){x.instanceMatrix=letak;x.instanceColor=warna}else{letak=x.instanceMatrix;warna=x.instanceColor}
    x.count=0;x.frustumCulled=false;x.castShadow=bayang&&a.castShadow;x.receiveShadow=true;x.userData.tanpaPeta=!peta
    if(!cermin)x.layers.set(1)
    M.adegan.add(x)
    return x
  })
  let i=0
  return {daftar,mulai(){i=0},
    taruh(m,c=putih){if(i<n){m.toArray(letak.array,i*16);c.toArray(warna.array,i*3);i++}},
    usai(){
      for(const x of daftar){x.count=i;x.visible=i>0}
      for(const [a,k] of [[letak,16],[warna,3]]){a.clearUpdateRanges();a.addUpdateRange(0,i*k);a.needsUpdate=true}
    }}
}

/** Batu dengan topi salju: salinan yang sedikit terangkat hanya terlihat di sisi atasnya. */
function batuSalju(R,r,{x=0,y=0,z=0,biji=1,ry=0,pipih=.8,rincian=3}={}){
  const g=batu(r,{biji,rincian,pipih,kasar:.5})
  R.pasang('batuKarang',g,{x,y,z,ry,warna:'#8e90a8',bahan:BEKU})
  R.pasang('pasir',g,{x,y:y+r*.07,z,ry,sx:.975,sz:.975,warna:'#f2f6fd',bahan:SALJU})
}
const SALJU={lapuk:[0,0,0,0],skala:.14,timbul:.5}

// Halaman benteng -----------------------------------------------------------------------------------------
const DINDING='#a79fc0',TEPI='#c9c0d4',SALJU_WARNA='#eef3ff'
function halaman(M){
  const R=perakit(M),rng=pengacak(31)
  const I=pulau(11.7,{biji:9,tepi:.05,dalam:9,sisi:92,cincinan:32,gelombang:.1,
    tinggi:(x,z)=>campur(-.4,.12+(.2+.5*gunung(x*.45,2,z*.45,3))*lembut(8.5,2,z),lembut(RE-.45,RE+.5,hypot(x,z)))})
  R.di({y:G,z:ZC},r=>{
    r.pasang('pasir',I.atas,{warna:SALJU_WARNA,bahan:SALJU})
    r.pasang('batuKarang',I.tebing,{warna:'#7d7ba6',bahan:BEKU})
    // Mosaik batu di dasar danau. Esnya bening, jadi polanya tetap terlihat.
    r.pasang('ubin',bubut([[RE-.2,0],[0,0]],{sisi:64}),{y:-.31,warna:'#6fb4d0',bahan:{skala:.2,lapuk:[0,0,0,0]}})
    for(const [a,b] of [[8.1,7.7],[4.7,4.4]])r.pasang('marmer',bubut([[a,0],[b,0]],{sisi:64}),{y:-.29,warna:'#fff6e2',bahan:{lapuk:[0,0,0,0]}})
    r.pasang('marmer',pahat(titikBintang(4,8),.05,{r:0,rebah:true}),{y:-.33,warna:'#ffdf9a',bahan:{lapuk:[0,0,0,0]}})
    r.pasang('batu',pahat(titikBintang(2.8,8),.05,{r:0,rebah:true}),{y:-.32,ry:PI/8,warna:'#4f74b4',bahan:{lapuk:[0,0,0,0]}})
    // Bibir kolam dari batu pahat, dengan patok berkepala kuningan di tiap seperdelapan putaran.
    r.pasang('batu',bubut([[RE-.12,-.42],[RE-.12,.13],[RE-.08,.17],[RE+.36,.17],[RE+.4,.13],[RE+.4,-.3]].reverse(),{sisi:96}),{warna:'#b9b2cc',bahan:{...BEKU,skala:.5}})
    for(let i=0;i<16;i++){const a=TAU*(i+.5)/16,x=(RE+.14)*cos(a),z=(RE+.14)*sin(a);r.pasang('batu',kotak(.4,.36,.4,{r:.04}),{x,z,ry:-a,y:.02,warna:'#c9c0d8',bahan:BEKU});r.pasang('kuningan',bola(.13,{sisi:12}),{x,z,y:.36})}
    // Untaian es di bibir pulau.
    for(let i=0;i<46;i++){
      const a=PI/2+(i-22.5)*.08+rng.antara(-.03,.03),j=I.batas(a)
      r.pasang('es',kristal(rng.antara(.06,.16),rng.antara(.4,1.9),{sisi:5,biji:i}),{x:cos(a)*j,y:rng.antara(-.1,.1),z:sin(a)*j,rx:PI,ry:rng()*6,warna:'#d6ecff',bahan:{pancar:'#4f8fd8',terang:.25}})
    }
  })
  // Tembok benteng melengkung di belakang danau. Ujungnya sudah lama runtuh dan tertimbun salju.
  const J=10.2,ruas=1.45,awal=2
  R.di({y:G+.12,z:ZC},r=>{
    for(const s of [-1,1])for(let i=0;i<8;i++){
      const a=-PI/2+s*(awal+(i+.5)*ruas)/J,h=[1.42,1.42,1.42,1.42,1.42,1.16,.82,.46][i]
      r.di({x:J*cos(a),z:J*sin(a),ry:-a-PI/2},q=>{
        q.pasang('bata',kotak(ruas+.05,h+.3,.62,{r:.03}),{y:-.3,warna:DINDING,bahan:BEKU})
        if(i<5){
          q.pasang('marmer',kotak(ruas+.06,.1,.74,{r:0}),{y:h-.34,warna:TEPI})
          for(const x of [-.48,0,.48]){
            q.pasang('bata',kotak(.27,.27,.6,{r:.02}),{x,y:h,warna:DINDING,bahan:BEKU})
            q.pasang('pasir',kotak(.29,.06,.63,{r:.02}),{x,y:h+.25,warna:SALJU_WARNA,bahan:SALJU})
          }
        }else for(const x of [-.38,.3])q.pasang('pasir',batu(.3,{biji:i*3+s+5,rincian:1,pipih:.4}),{x,y:h-.12,warna:SALJU_WARNA,bahan:SALJU})
      })
    }
    for(const s of [-1,1]){
      const a=-PI/2+s*(awal+4*ruas+.1)/J
      r.di({x:(J+.05)*cos(a),z:(J+.05)*sin(a),ry:-a-PI/2+PI},q=>menaraJaga(q,2.35))
    }
    r.di({z:-J},gerbang)
  })
  // Batu bersalju di sekeliling danau.
  for(const [a,j,b,k] of [[193,10,1.2,3],[210,10.9,.8,5],[348,10.2,1.3,8],[330,11,.75,11],[160,10.3,.9,14],[24,10.4,1,17],[178,11,.6,19],[8,11,.7,23],[142,10.7,.55,29],[40,10.8,.6,31]]){
    const r=a*PI/180
    batuSalju(R,b,{x:j*cos(r),z:ZC+j*sin(r),y:G+.05,biji:k,ry:k})
  }
  R.jadi(M.adegan,{nama:'halaman'})
}

/** Gerbang dengan dua lentera. Dari sini jembatan lengkung menuju benteng di kejauhan. */
function gerbang(q){
  const t=2.7,l=1.72,lubang=[]
  for(let i=0;i<=16;i++){const a=PI*i/16;lubang.push([.86*cos(a),1.05+1.02*sin(a)**.92])}
  q.pasang('bata',pahat([[-l,-.3],[l,-.3],[l,t],[-l,t]],.86,{r:0,lubang:[[[.86,-.28],...lubang,[-.86,-.28]]]}),{warna:'#b7adc8',bahan:BEKU})
  q.pasang('marmer',lengkungan(1.72,2.08,1,{bingkai:.17,r:.02}),{y:-.02,warna:'#efe2d2'})
  q.pasang('marmer',kotak(.26,.36,1.04,{r:.03}),{y:2.02,warna:'#fff0d8'})
  q.pasang('marmer',kotak(2*l+.26,.14,1.1,{r:.03}),{y:t-.02,warna:TEPI})
  for(let i=0;i<5;i++){const x=(i-2)*.78;q.pasang('bata',kotak(.4,.34,.8,{r:.02}),{x,y:t+.12,warna:DINDING,bahan:BEKU});q.pasang('pasir',kotak(.42,.07,.83,{r:.02}),{x,y:t+.43,warna:SALJU_WARNA,bahan:SALJU})}
  for(const x of [-1.3,1.3]){
    q.pasang('marmer',kotak(.34,.1,.36,{r:.02}),{x,y:1.22,z:.55,warna:TEPI})
    p.lentera(q,{x,y:1.32,z:.58,s:.74})
    q.pasang('kain',pahat([[-.2,0],[.2,0],[.2,-.72],[0,-.95],[-.2,-.72]],.03,{r:0}),{x,y:2.62,z:.46,warna:'#44509f'})
    q.pasang('kuningan',pahat(titikBintang(.11,8),.03,{r:0}),{x,y:2.26,z:.485})
  }
}

function menaraJaga(q,t){
  q.pasang('bata',tabung(.7,.62,t+.3,{sisi:18,r:.03}),{y:-.3,warna:'#b7adc8',bahan:BEKU})
  q.pasang('marmer',bubut([[.6,0],[.78,.12],[.78,.24],[.4,.24]],{sisi:18}),{y:t-.02,warna:TEPI})
  for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;q.pasang('bata',kotak(.25,.2,.14,{r:.015}),{x:.7*sin(a),z:.7*cos(a),y:t+.22,ry:a,warna:DINDING,bahan:BEKU})}
  q.pasang('genteng',bubut([[.62,0],[.6,.04],[.35,.44],[.13,.84],[0,1.08]],{sisi:18}),{y:t+.24,warna:'#3f5490',bahan:{lumut:'#eef5fd',lapuk:[.7,.1,0,.4]}})
  q.pasang('kuningan',bola(.06,{sisi:8}),{y:t+1.28})
  for(const a of [-.7,.1,.9])q.pasang('lampu',lengkungan(.17,.36,.05,{isi:true,r:0}),{x:.64*sin(a),z:.64*cos(a),y:t*.56,ry:a,bahan:{terang:2.6,tanpaBayang:true}})
}

/** Benteng lain, jembatan lengkung dan puncak batu yang menyembul dari awan. */
function kejauhan(M){
  const S=perakit(M,{ao:false}),A=pulau(6.4,{biji:21,tinggi:(x,z)=>.5+1.2*exp(-(x*x+z*z)/9),dalam:7,sisi:44,cincinan:9}),B=pulau(3,{biji:33,tinggi:()=>.4,dalam:5,sisi:30,cincinan:6})
  const batuJauh='#6f6fa6',dinding='#8c82b0'
  const benteng=(r,skala=1)=>{
    r.pasang('pasir',A.atas,{warna:'#eef2fb',bahan:SALJU});r.pasang('batuKarang',A.tebing,{warna:batuJauh,bahan:BEKU})
    r.pasang('bata',kotak(6.4,1.7,3.4,{r:.05}),{y:.3,warna:dinding})
    for(let i=0;i<9;i++)r.pasang('bata',kotak(.36,.32,3.5,{r:0}),{x:(i-4)*.76,y:2,warna:dinding})
    for(const [x,z,j,t,a] of [[-3.1,1.4,.75,3,'#5a6f9c'],[3.1,1.4,.75,3.4,'#b06a5c'],[-1.2,-.4,.9,4.6,'#4d8592'],[1.5,-.6,1.05,6.1,'#5a6f9c'],[.1,1.7,.6,2.6,'#b98a4d']]){
      r.pasang('bata',tabung(j,j*.86,t,{sisi:14,r:0}),{x,z,y:.3,warna:dinding})
      r.pasang('marmer',bubut([[j*.84,0],[j*1.12,.16],[j*1.12,.34],[0,.34]],{sisi:14}),{x,z,y:t+.24})
      r.pasang('genteng',bubut([[j*1,0],[j*.52,j*1.1],[0,j*2.3]],{sisi:14}),{x,z,y:t+.56,warna:a})
      for(const s of [-.35,.4])r.pasang('lampu',kotak(j*.24,.5,.06,{r:0}),{x:x+s*j,z:z+j*.92,y:t*.66,bahan:{terang:2.2}})
    }
  }
  S.di({x:-19,y:-5.6,z:-70,s:1.5,ry:.35},r=>benteng(r))
  S.di({x:46,y:-6,z:-86,s:1.5,ry:-.5},r=>benteng(r))
  S.di({x:-66,y:-5,z:-62,s:1.35,ry:.8},r=>benteng(r))
  // Jembatan lengkung menuju gerbang belakang, separuhnya tenggelam di awan.
  S.di({x:-9.5,y:-10.8,z:-57,ry:.52},r=>{for(let i=0;i<8;i++){
    r.pasang('bata',lengkungan(2.3,4.2,1,{bingkai:.42,r:0}),{x:i*3.1,warna:'#8a80ac'})
    r.pasang('bata',kotak(3.14,.5,1.25,{r:0}),{x:i*3.1,y:4.75,warna:'#9a90b8'})
  }})
  for(const [x,y,z,s] of [[13,-6.4,-52,1.1],[24,-4.6,-66,1.5],[-34,-5.4,-48,1.2],[33,-6.6,-40,1],[-13,-7.4,-38,.7]])S.di({x,y,z,s,ry:x},r=>{
    r.pasang('pasir',B.atas,{warna:'#eef2fb',bahan:SALJU});r.pasang('batuKarang',B.tebing,{warna:batuJauh,bahan:BEKU})
    r.pasang('batuKarang',batu(1.5,{biji:abs(x)|0,rincian:2,pipih:1.9}),{y:.6,warna:batuJauh,bahan:BEKU})
  })
  for(const m of S.jadi(M.adegan,{nama:'kejauhan',bayang:false}))m.layers.set(1)
}

/** Kerekan tua dan rumpun kristal es: dua sudut depan layar. */
function bingkaiDepan(M){
  const kiri=new Group(),kanan=new Group(),R=perakit(M),S=perakit(M)
  batuSalju(R,1.25,{y:-.35,biji:51,pipih:.55});batuSalju(R,.6,{x:1.25,y:-.1,z:.5,biji:52});batuSalju(R,.42,{x:1.85,y:-.08,z:.2,biji:57,rincian:2})
  R.di({y:.42,ry:.5},r=>{
    for(const z of [-.46,.46]){
      for(const s of [-1,1])r.pasang('kayuTua',kotak(.13,1.3,.13,{r:.02,serat:'y'}),{x:s*.44,z,rz:s*.32})
      r.pasang('kuningan',cincin(.13,.04,{sisi:14,ruas:6}),{y:1.16,z:z-.0,rx:PI/2})
    }
    r.pasang('kayu',tabung(.2,.2,.76,{sisi:16}),{y:1.16,z:-.38,rx:PI/2})
    for(let i=0;i<7;i++)r.pasang('kain',cincin(.215,.036,{sisi:16,ruas:5}),{y:1.16,z:-.24+i*.075,rx:PI/2,warna:i%2?'#cdb07a':'#bd9f69'})
    r.pasang('kuningan',gerigi(14,.44,.09),{y:1.16,z:.62})
    r.pasang('besi',kotak(.07,.62,.06,{r:.015}),{y:1.1,z:.74,rz:-.9})
    r.pasang('kayuMuda',tabung(.055,.055,.3,{sisi:9}),{x:.46,y:1.5,z:.76,rx:PI/2})
    r.pasang('kain',tali([[.21,1.16,0],[.5,.6,.1],[.72,.02,.34],[1.1,-.14,.7],[.7,-.2,.95]],{r:.035,sisi:6,ruas:22}),{warna:'#c9ab74'})
  })
  p.tiangLentera(R,{x:-.55,y:.35,z:-.5,tinggi:2.1,lengan:.5,ry:.15})
  R.jadi(kiri,{nama:'kerekan'})
  batuSalju(S,1.1,{y:-.3,biji:61,pipih:.5});batuSalju(S,.5,{x:-1.15,y:-.1,z:.4,biji:62})
  for(const [x,z,r,t,rz,rx] of [[0,0,.3,1.7,-.08,-.05],[.42,.1,.22,1.2,-.42,.05],[-.4,.12,.2,1.05,.4,.08],[.16,.42,.17,.8,-.12,.4],[-.16,-.36,.2,1.2,.16,-.4],[.72,.28,.12,.55,-.75,.2],[-.68,.34,.11,.5,.75,.25]])
    S.pasang('es',kristal(r,t,{biji:round(t*50)}),{x,z,y:.18,rz,rx,warna:'#cfeaff',bahan:{pancar:'#4f9fd8',terang:.35}})
  S.jadi(kanan,{nama:'kristal'})
  M.adegan.add(kiri,kanan)
  return [kiri,kanan]
}

// Bagian menara ----------------------------------------------------------------------------------------------
/** Badan mahkota: tempat wajahnya. Atap, gigi tembok dan lonceng kuningannya digambar bersama di `barisan`. */
function badanMahkota(M){
  const g=new Group(),R=perakit(M,{ao:false})
  R.pasang('cat',bubut([[.33,0],[.33,.3]],{sisi:36}),{y:.14,warna:'#f7e8cc',bahan:{lumut:BEKU.lumut,lapuk:[.15,.12,0,.5],skala:1.6}})
  R.jadi(g,{nama:'mahkota',diam:false})
  g.userData.ukur=[.78,MAHKOTA,.78]
  g.userData.wajah={x:0,y:.3,s:.0083,tangan:false}
  return g
}

export default function bangun(M,P){
  M.aturLangit({zenit:'#0c1048',tengah:'#4a4bb0',ufuk:'#ffab7c',bawah:'#7a6fc0',lebarUfuk:.12,nebula:['#7a5cf0','#e0709f'],awan:.6,bintang:1.6,biji:8,pantulTanah:'#c4b4d8',
    matahari:{putar:74,angkat:25,warna:'#ffcf96',kuat:4.9},cahayaLangit:1.42,
    planet:[{putar:-2.5,angkat:6.4,jari:29,jenis:'batu',warna:['#d8cbe0','#fff4e2','#b7a3cc'],udara:'#ffcfae',biji:6,condong:.2,laju:.0015},
      {putar:-23,angkat:21,jari:7,jenis:'es',warna:['#f0c9a8','#fff0dc','#c98f7c'],biji:3}],
    kabut:{jauh:.0042,rendah:.0026,surut:.2,mulai:30,warna:'#e9a79c',cahaya:'#ffdfb0'}})
  M.aturAir({jenis:'es',y:G,pusat:[0,ZC],bundar:RE,petak:21,dangkal:'#6cc3d8',dalam:'#125089',buih:'#eaf6ff',jernih:.7,kilap:.36,ombak:.05})
  lautAwan(M,{y:-6.4,tinggi:4.6,terang:'#ffe0bd',teduh:'#5d5cb4',laju:.45,skala:.0135,lubang:[0,ZC,11]})
  // Awan dan benteng jauh tidak pernah tampak di pantulan es: dari tempat ini tembok selalu menutupinya.
  gumpalAwan(M,{warna:'#fff0dc',teduh:'#7672c4',biji:4,rebah:.6,pekat:.94,letak:[[-15,-4,-24,5],[13,-4.4,-27,5.5],[1,-5,-33,5],[-29,-3.6,-38,8],[30,-3.4,-42,8.5],[-7,-3.8,-50,8],[17,-3.2,-58,9],[-46,-2.4,-60,12],[52,-2.4,-64,13],
    [-5.4,-3.7,13.2,1.9],[-1.8,-4.3,13.8,1.8],[1.9,-4.2,13.6,1.8],[5.6,-3.6,13,2],[10.6,-4.4,11.4,2.6],[-10.8,-4.4,11.2,2.6]]}).layers.set(1)
  halaman(M);kejauhan(M)
  const depan=bingkaiDepan(M)
  serbukBintang(M,{jumlah:70,luas:[-9,G+.2,-9,9,7,7],warna:['#ffffff','#d6ecff','#ffe6cf'],besar:.75,kuat:.7})

  const N=4,B=64
  // Rumah mesin: undakan segi delapan, dinding batu, leher kuningan, dan papan nama tempat lencana angkanya.
  const alas=barisan(M,R=>{
    R.pasang('batu',tabung(.56,.545,.17,{sisi:8,r:.02}),{ry:PI/8,warna:'#a9a9bb',bahan:BEKU})
    R.pasang('batu',tabung(.5,.485,.16,{sisi:8,r:.02}),{ry:PI/8,y:.16,warna:'#b7b4c0',bahan:BEKU})
    R.pasang('bata',bubut([[.43,0],[.43,.56]],{sisi:28}),{y:.31,warna:BATU_ALAS,bahan:{...BERSIH,skala:1.7}})
    R.pasang('kuningan',bubut([[.43,0],[.475,.03],[.475,.12],[.45,.16],[.37,.16],[.365,.02]],{sisi:32}),{y:.84})
    R.pasang('kuningan',pahat([[-.2,0],[.2,0],[.235,.12],[.2,.42],[-.2,.42],[-.235,.12]],.05,{r:.012}),{y:.36,z:.425})
  },N,{peta:true})
  const gir=barisan(M,R=>{R.pasang('kuningan',gerigi(12,.17,.05,{gigi:.03}));R.pasang('besi',tabung(.035,.035,.16,{sisi:9}),{z:-.13,rx:PI/2})},N*2)
  // Lantai besar berjendela untuk menara pendek, lapis batu tipis untuk menara puluhan lantai.
  const lantai=barisan(M,R=>{
    R.pasang('bata',bubut([[1,0],[1,.84]],{sisi:30}),{warna:'#f1e3c9',bahan:{...BERSIH,skala:.55}})
    R.pasang('kuningan',bubut([[1,0],[1.045,.03],[1.045,.13],[1,.16],[.8,.16]],{sisi:30}),{y:.84})
    R.pasang('marmer',bubut([[1,0],[1.03,.02],[1.03,.07],[1,.09]],{sisi:30}),{y:0,warna:'#f6eedd'})
    for(let i=0;i<8;i++){const a=TAU*i/8;R.pasang('marmer',lengkungan(.24,.4,.06,{bingkai:.05,r:0}),{x:.985*sin(a),z:.985*cos(a),y:.22,ry:a,warna:'#f6eedd'})}
  },40)
  const lapis=barisan(M,R=>R.pasang('bata',bubut([[.94,0],[1,.1],[1,.86],[.94,1],[.3,1]],{sisi:26}),{warna:'#f1e3c9',bahan:{...BERSIH,skala:.35}}),N*B)
  const gelang=barisan(M,R=>R.pasang('kuningan',bubut([[1,0],[1.06,.12],[1.06,.88],[1,1],[.7,1]],{sisi:28})),N*13)
  const bukaan=(R,bahan,o)=>{for(let i=0;i<8;i++){const a=TAU*i/8;R.pasang(bahan,lengkungan(.23,.39,.03,{isi:true,r:0}),{x:.985*sin(a),z:.985*cos(a),y:.225,ry:a,...o})}}
  const terang=barisan(M,R=>bukaan(R,'lampu',{bahan:{terang:2.4,tanpaBayang:true}}),52,{bayang:false})
  const gelap=barisan(M,R=>bukaan(R,'polos',{warna:'#33456e',bahan:{kasar:.18}}),52,{bayang:false})
  // Rangka kuningan memperlihatkan lantai yang akan datang sebelum batunya mengisi.
  const rangka=barisan(M,R=>{
    R.pasang('kuningan',cincin(1,.035,{sisi:26,ruas:5}),{y:.93})
    for(let i=0;i<10;i++){const a=TAU*(i+.5)/10;R.pasang('kuningan',tabung(.028,.028,1,{sisi:5,r:0}),{x:.97*sin(a),z:.97*cos(a)})}
  },24)
  const mahkota=barisan(M,R=>{
    R.pasang('kuningan',tabung(.39,.39,.035,{sisi:32}))
    R.pasang('marmer',bubut([[.26,0],[.3,.03],[.36,.085],[.36,.12],[.2,.12]],{sisi:30}),{y:.03,warna:'#f3ead9'})
    R.pasang('marmer',bubut([[.33,0],[.38,.03],[.38,.075],[.3,.075]],{sisi:30}),{y:.43,warna:'#f3ead9'})
    for(let i=0;i<10;i++){const a=TAU*(i+.5)/10;R.pasang('marmer',kotak(.12,.075,.055,{r:.01}),{x:.35*sin(a),z:.35*cos(a),y:.5,ry:a,warna:'#f3ead9'})}
    for(const a of [-1.05,1.05])R.pasang('lampu',lengkungan(.075,.13,.03,{isi:true,r:0}),{x:.322*sin(a),z:.322*cos(a),y:.22,ry:a,bahan:{terang:2.4,tanpaBayang:true}})
    R.pasang('kuningan',bola(.028,{sisi:10}),{y:.775})
    R.pasang('kayuGelap',tabung(.011,.008,.2,{sisi:6,r:0}),{y:.8})
    // Lengan geser yang menunjuk tinggi menara di tiang ukur.
    R.pasang('kuningan',kotak(.2,.03,.05,{r:.008}),{x:-.44,y:0,z:.1})
    R.pasang('kuningan',kotak(.17,.052,.1,{r:.012}),{x:-TIANG,y:-.011,z:.12})
  },N)
  const atap=barisan(M,R=>R.pasang('genteng',bubut([[.315,0],[.31,.012],[.215,.11],[.11,.21],[.045,.265],[0,.28]],{sisi:26}),{y:.5,warna:'#ffffff',bahan:{skala:1.3,lumut:'#eef5fd',lapuk:[.42,.05,0,.6]}}),N)
  const panji=barisan(M,R=>R.pasang('kain',pahat([[0,0],[.2,-.045],[.14,-.075],[.2,-.115],[0,-.15]],.008,{r:0}),{warna:'#ffffff',bahan:{skala:5}}),N*2)
  // Tiang ukur dan garpu sasarannya.
  const tiang=barisan(M,R=>{
    R.pasang('kayuGelap',kotak(.145,1,.05,{r:0,serat:'y'}),{warna:'#7a5236'})
    for(const s of [-1,1])R.pasang('kuningan',kotak(.016,1,.066,{r:0}),{x:s*.073,z:.004})
  },N)
  const ujung=barisan(M,R=>{R.pasang('kuningan',kotak(.2,.035,.1,{r:.01}));R.pasang('kuningan',bola(.05,{sisi:12}),{y:.03})},N*2)
  const keping=barisan(M,R=>R.pasang('mainan',kotak(1,1,.03,{r:0}),{warna:'#ffffff',bahan:{kasar:.4,lapuk:[0,0,0,.3]}}),N*B,{bayang:false})
  const garpu=barisan(M,R=>{
    R.pasang('kuningan',cincin(.445,.021,{sisi:40,ruas:7,busur:4.36}),{y:-.021,ry:-.61})
    R.pasang('kuningan',kotak(.28,.026,.034,{r:.006}),{x:-.45,y:-.013,z:.06})
    for(const a of [-.61,3.75])R.pasang('kuningan',bola(.036,{sisi:12}),{x:.445*cos(a),z:-.445*sin(a),y:-.036})
    R.pasang('kuningan',kotak(.2,.024,.03,{r:.006}),{x:-TIANG,y:-.012,z:.165})
    R.pasang('besi',tabung(.011,.011,.24,{sisi:6,r:0}),{x:-TIANG+.085,y:0,z:.175})
  },N)
  const suluh=n=>barisan(M,R=>{for(const a of [-.61,3.75])R.pasang('lampu',bola(.045,{sisi:12}),{x:.445*cos(a),z:-.445*sin(a),y:-.012,bahan:{pancar:n,warna:n,terang:3.2,tanpaBayang:true}})},N,{bayang:false})
  const pas=suluh('#58efae'),lebih=suluh('#ff6a35')
  // Tuas pelepas di depan menara: kepingnya ditekan untuk menurunkan.
  const tuas=barisan(M,R=>{
    R.pasang('kuningan',tabung(.5,.46,.13,{sisi:26,r:.03}))
    R.pasang('kuningan',cincin(.43,.05,{sisi:26,ruas:7}),{y:.09})
  },N)
  const kaki=barisan(M,R=>R.pasang('batu',tabung(.34,.25,1,{sisi:8,r:0}),{warna:'#a9a9bb',bahan:BEKU}),N,{peta:true})
  const tekan=barisan(M,R=>R.pasang('mainan',tabung(.4,.37,.12,{sisi:26,r:.03}),{warna:'#ffffff',bahan:{kasar:.45}}),N)
  const kurang=barisan(M,R=>R.pasang('polos',kotak(.42,.05,.12,{r:.02}),{warna:'#fff8e6'}),N,{bayang:false})
  // Poros di antara rumah mesin. Hanya terpasang bila satu menara ikut menggerakkan tetangganya.
  const poros=barisan(M,R=>{
    R.pasang('kuningan',tabung(.05,.05,1,{sisi:10,r:0}),{y:-.5})
    for(const y of [-.28,0,.28])R.pasang('besi',kotak(.15,.05,.15,{r:.012}),{y:y-.025})
  },N)
  // Perayaan: untaian lentera di antara mahkota, dan balon cuaca kain yang naik ke langit.
  const talian=barisan(M,R=>R.pasang('kain',tabung(.014,.014,1,{sisi:5,r:0}),{warna:'#c9ab74'}),30,{bayang:false})
  const lampion=barisan(M,R=>{R.pasang('lampu',bola(.1,{sisi:12,pipih:1.15}),{y:-.22,bahan:{terang:3.6,tanpaBayang:true}});R.pasang('kuningan',tabung(.045,.03,.04,{sisi:8}),{y:-.02})},30,{bayang:false})
  const balon=barisan(M,R=>{
    for(let i=0;i<8;i++)R.pasang('kain',bubut(lengkungProfil([[.1,0],[.3,.2],[.52,.55],[.5,.86],[.28,1.08],[0,1.14]],12),{sisi:3,mulai:TAU*i/8,busur:TAU/8}),{y:.5,warna:i%2?'#ffffff':'#f7ecd6'})
    R.pasang('kuningan',cincin(.11,.02,{sisi:14,ruas:5}),{y:.47})
    for(let i=0;i<4;i++){const a=TAU*i/4;R.pasang('kain',tabung(.008,.008,.34,{sisi:4,r:0}),{x:.09*cos(a),z:.09*sin(a),y:.14,warna:'#8b6a42'})}
    R.pasang('kayu',tabung(.1,.13,.16,{sisi:10}));R.pasang('lampu',bola(.05,{sisi:8}),{y:.12,bahan:{terang:3.6,tanpaBayang:true}})
  },N,{bayang:false})
  const semua=[alas,gir,lantai,lapis,gelang,terang,gelap,rangka,mahkota,atap,tiang,ujung,keping,garpu,pas,lebih,tuas,kaki,tekan,kurang,poros],hidup=[panji,talian,lampion,balon]

  // Keadaan --------------------------------------------------------------------------------------------------
  const m=new Matrix4(),q=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),s=new Vector3(),a1=new Vector3(),b1=new Vector3(),atasan=new Vector3(0,1,0)
  const di=(x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0,rz=0)=>m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(sx,sy,sz))
  /** Titik di bidang tegak `z` yang di layar tampak tepat di (x,y) papan. */
  const pada=(x,y,z,ke)=>{P.di(x,y,0,ke).sub(P.asal);return ke.multiplyScalar((z-P.asal.z)/ke.z).add(P.asal)}
  let T=[],denah=null,pengaruh=[],raya=0,balonT=0,menang=false,tarik=null

  /** Letak semua menara dihitung dari tombolnya, jadi puncak atapnya selalu setinggi tombol itu di layar. */
  function tataMenara(items,castle){
    const n=castle.heights.length,{vy,satuan}=P,akar=M.canvas.parentElement
    pengaruh=castle.influence
    const Wb=items[0].size*satuan,ujungAtap=-(.95+items[0].size/2)*vy+H0/2*(vy+satuan),rentang=HN/2*(vy+satuan)
    const nol=ujungAtap-MAHKOTA*Wb,layar=t=>3.5-t/vy
    T=castle.heights.map((h,i)=>{
      const lama=T[i]||{},x=items[i].x,kaki=P.lantai(x,layar(nol-ALAS*Wb),G),k=P.skala(kaki),W=Wb*k
      const Y0=pada(x,layar(nol),kaki.z,a1).y,Y1=pada(x,layar(nol+rentang),kaki.z,a1).y,dH=(Y1-Y0)/castle.highest
      const minus=items[n+i],t={x:kaki.x,z:kaki.z,k,W,Y0,dH,maks:castle.highest,goal:castle.goal[i],n:h,level:h,isi:h,cahaya:0,goyang:0,tekan:0,mati:minus.disabled,putar:lama.putar||0}
      // Kepingnya berdiri di depan rumah mesin, tepat di bawah tombol kurang.
      const tanah=P.lantai(minus.x,minus.y,G).z
      t.tuas=pada(minus.x,minus.y+.12,max(kaki.z+.68*W,tanah+1.3*k),new Vector3())
      t.lebarTuas=minus.size*satuan*P.skala(t.tuas)*.92
      t.balon=pada(x+(x-5)*.12+(i%2?.55:-.55),P.tegak?[-.5,.15,-.35,.3][i]:[1.5,2.1,1.2,1.9][i],-40,new Vector3())
      return t
    })
    denah={besar:T[0].dH/T[0].W>.13,n,highest:castle.highest}
    // Lencana pratinjau HTML memakai skala yang sama dengan tiang ukur kuningannya.
    if(akar?.style){
      akar.style.setProperty('--tiang-geser',((4.4/n-TIANG*items[0].size*satuan)*10).toFixed(3)+'%')
      akar.style.setProperty('--tiang-bawah',((nol/vy+3.5)/7*100).toFixed(3)+'%')
      akar.style.setProperty('--tiang-tinggi',(rentang/vy/7*100).toFixed(3)+'%')
    }
  }
  const jari=(t,i)=>t.W*(BAWAH-(BAWAH-ATAS)*(denah.besar?(i-1)/max(1,t.maks-1):floor((i-1)/5)/max(1,floor((t.maks-1)/5))))

  /** Pasang semua bagian menara menurut keadaan sekarang. Tidak membuat benda baru. */
  function gambar(){
    for(const b of semua)b.mulai()
    T.forEach((t,i)=>{
      const {x,z,W,Y0,dH}=t,Hp=Y0-G,sasaran=Y0+t.goal*dH,puncak=Y0+t.level*dH,selesai=t.n===t.goal,naik=t.n>t.goal
      alas.taruh(di(x,G,z,W,Hp,W))
      gir.taruh(di(x+.475*W,G+Hp*.6,z+.2*W,W,W,W,.5,0,-t.putar))
      gir.taruh(di(x+.475*W-.1*W,G+Hp*.6+.2*W,z+.13*W,W*.62,W*.62,W*.62,.5,0,t.putar*1.6+.2))
      const mulai=floor(min(t.isi,t.n)+.001),nyala=round(t.cahaya*t.isi)
      for(let j=1;j<=ceil(t.isi-.001);j++){
        const f=jepit(t.isi-j+1),r=jari(t,j)*(f<1?.985:1),y=Y0+(j-2+f)*dH,c=(j>t.goal?LANTAI_LEBIH:LANTAI)[j%2]
        if(denah.besar){
          lantai.taruh(di(x,y,z,r,dH,r),c)
          ;(j<=nyala?terang:gelap).taruh(di(x,y,z,r,dH,r,0))
        }else{
          lapis.taruh(di(x,y,z,r,dH,r),c)
          if(j%5===0)gelang.taruh(di(x,y+dH*.55,z,r,min(dH*.8,.09*t.k),r))
          // Satu jendela untuk tiap lima lantai yang sudah lengkap.
          if(j%5===0&&f===1)(j<=nyala?terang:gelap).taruh(di(x,Y0+(j-5)*dH,z,r*1.0,dH*4.6,r))
        }
      }
      for(let j=max(1,ceil(t.isi+.001));j<=ceil(t.level-.001);j++){
        const f=jepit(t.level-j+1),r=jari(t,j)
        rangka.taruh(di(x,Y0+(j-1)*dH,z,r,dH*f,r))
      }
      // Mahkota condong sedikit bila menaranya kelebihan beban.
      const miring=t.goyang
      const w0=di(x,puncak,z,W,W,W,0,0,miring)
      mahkota.taruh(w0);atap.taruh(w0,ATAP[i%4])
      if(t.b){
        t.b.g.position.set(x,puncak,z);t.b.g.scale.setScalar(W);t.b.g.rotation.set(0,0,miring)
        t.b.tuju.di.set(x,G+.01,z);t.b.tuju.jari=.53*W
      }
      const tx=x-TIANG*W,tz=z+.12*W,Hm=max(t.goal,t.level,t.n)*dH+max(1.12*dH,.34*W)
      tiang.taruh(di(tx,G,tz,W,Y0+Hm-G,W))
      ujung.taruh(di(tx,Y0+Hm,tz,W));ujung.taruh(di(tx,G,tz,W*1.15,W*.9,W*1.6))
      const bawah=min(t.isi,t.n),atas=max(t.level,t.n)
      for(let j=1;j*dH<=Hm;j++){
        const c=j>bawah+.01&&j<=atas+.01&&atas-bawah>.02?KEPING.akan:j<=t.n+.01?(j>t.goal?KEPING.lebih:KEPING.isi):j<=t.goal?KEPING.kurang:KEPING.kosong
        const l=.098*W*(!denah.besar&&j%5===0?1.3:1),tinggi=max(dH*(denah.besar?.9:.74),dH-.03*t.k)
        keping.taruh(di(tx,Y0+(j-1)*dH+(dH-tinggi)/2,tz+.03*W,l,tinggi,W),c)
      }
      garpu.taruh(di(x,sasaran,z,W))
      if(selesai&&t.pas)pas.taruh(di(x,sasaran,z,W))
      else if(naik)lebih.taruh(di(x,sasaran,z,W))
      const o=t.tuas,lb=t.lebarTuas,cx=.95
      kaki.taruh(di(o.x,G-.05,o.z-.05*lb,lb,max(.05,o.y-G-.16*lb),lb))
      tuas.taruh(di(o.x,o.y,o.z,lb,lb,lb,0,cx))
      const dalam=.05+(t.mati?-.035:.03)-.07*t.tekan
      tekan.taruh(di(o.x,o.y+dalam*cos(cx)*lb,o.z+dalam*sin(cx)*lb,lb,lb,lb,0,cx),t.mati?TUAS_MATI:TUAS)
      const d2=dalam+.1
      kurang.taruh(di(o.x,o.y+d2*cos(cx)*lb+.03*lb,o.z+d2*sin(cx)*lb-.03*lb,lb,lb,lb,0,cx),t.mati?KURANG_MATI:undefined)
    })
    if(pengaruh[0]?.[1])for(let i=0;i<T.length-1;i++){
      const a=T[i],b=T[i+1],y=G+(a.Y0-G)*.3,zz=a.z+.3*a.W,xa=a.x+.5*a.W,xb=b.x-.5*b.W
      poros.taruh(m.compose(v.set((xa+xb)/2,y,zz),q.setFromEuler(e.set(a.putar,0,PI/2,'ZYX')),s.set(a.W,xb-xa,a.W)))
    }
    for(const b of semua)b.usai()
    kibar()
  }

  /** Bagian yang bergerak sendiri: panji, lentera pesta dan balon. Cukup ini yang dihitung ulang saat dunia tenang. */
  function kibar(){
    const waktu=M.waktu
    for(const b of hidup)b.mulai()
    T.forEach((t,i)=>{
      const {x,z,W}=t,tx=x-TIANG*W
      panji.taruh(di(tx+.085*W,t.Y0+t.goal*t.dH+.235*W,z+.175*W,W*1.3,W*1.3,W,.12*sin(waktu*1.7+i*1.3)),MERAH)
      // Panji mahkota baru dikerek setelah tingginya pas.
      if(t.cahaya>.02)panji.taruh(di(x-sin(t.goyang)*W*.98,t.Y0+t.level*t.dH+W*(.8+.2*t.cahaya),z,W*1.15*t.cahaya,W*1.15*t.cahaya,W,.25+.3*sin(waktu*1.3+i*2)),ATAP[(i+1)%4])
    })
    if(raya>0)gambarRaya(waktu)
    for(const b of hidup)b.usai()
  }

  function gambarRaya(waktu){
    let ke=0
    const total=(T.length-1)*8
    for(let i=0;i<T.length-1;i++){
      const a=T[i],b=T[i+1]
      a1.set(a.x+.37*a.W,a.Y0+a.level*a.dH+.5*a.W,a.z);b1.set(b.x-.37*b.W,b.Y0+b.level*b.dH+.5*b.W,b.z)
      const kendur=.34*a.W,titik=(f,o)=>{o.lerpVectors(a1,b1,f).y-=kendur*4*f*(1-f);return o}
      for(let j=0;j<8;j++){
        titik(j/8,u);titik((j+1)/8,v)
        const panjang=u.distanceTo(v),arah=s.copy(v).sub(u).divideScalar(panjang)
        q.setFromUnitVectors(atasan,arah);m.compose(u,q,v.set(a.k,panjang,a.k))
        talian.taruh(m)
      }
      for(let j=1;j<8;j++)if((ke+++1)/total<=raya*1.2){titik(j/8,u);const g=1+.04*sin(waktu*2+ke);lampion.taruh(di(u.x,u.y,u.z,a.k*g,a.k,a.k*g,0,0,.08*sin(waktu*1.1+ke)))}
    }
    // Balon naik dengan laju yang sama, satu dari tiap menara. Makin tinggi makin kecil, dan langitnya masih jauh di atas.
    T.forEach((t,i)=>{
      const f=jepit((balonT-i*.7)/9),g=1-(1-f)**2.2
      if(f<=0)return
      const x=campur(t.x,t.balon.x,g*g),y=campur(t.Y0+t.level*t.dH+t.W*.9,t.balon.y,g),z=campur(t.z,t.balon.z,g*g),b=t.W*.62*min(1,f*9)*(1+g*.7)
      balon.taruh(di(x+.12*sin(waktu*.5+i),y+.1*sin(waktu*.7+i*2),z,b,b,b,waktu*.12+i),ATAP[(i+1)%4])
    })
  }

  // Gerak ----------------------------------------------------------------------------------------------------
  const pemilik={}
  const tahap=(k,n)=>{const x=jepit(k)*n,i=floor(x);return min(1,(i+lembut(0,.72,x-i))/n)}
  /** Semua menara bergerak dalam satu tarikan. Yang hanya naik satu lantai bergerak lebih pelan, seperti roda yang lebih besar. */
  function angkat({langkah=1,detik=.4,berbunyi=true}={}){
    for(const t of T){t.a=t.level;t.c=t.isi}
    let lewat=0
    return M.gerak.dari(detik,(_,k)=>{
      const naik=tahap(k*1.1,langkah),isi=tahap(k*1.1-.1,langkah)
      for(const t of T){
        const dulu=t.level
        t.level=campur(t.a,t.n,naik);t.isi=min(t.level,campur(t.c,t.n,isi))
        t.putar+=(t.level-dulu)*(denah.besar?1.6:.7)
      }
      const l=floor(isi*langkah+.02)
      if(l>lewat){lewat=l;if(berbunyi)satuLantai(l)}
      gambar()
    },{ease:'rata',atas:pemilik,saat:'angkat'})
  }
  function satuLantai(l){
    M.bunyi('putar',{bahan:'logam',nada:l-3,kuat:.5})
    M.bunyi('letak',{bahan:'batu',nada:min(9,l*1.4)-3,kuat:.55})
    for(const t of T)if(abs(t.n-t.a)>.5||abs(t.n-t.c)>.5)M.percik(u.set(t.x,t.Y0+t.isi*t.dH,t.z+t.W*.3).clone(),{jenis:'debu',jumlah:4,warna:['#fff4e2','#e7dcc8'],sebar:1.1*t.k,naik:.5,umur:.5,ukuran:.9*t.k})
  }
  /** Sesudah semuanya berhenti: garpu mengunci, jendela menyala dari bawah, atau mahkotanya oleng karena terlalu tinggi. */
  function nilai(langsung){
    T.forEach((t,i)=>{
      const pasnya=t.n===t.goal,dulu=t.pas
      t.pas=pasnya
      if(langsung||M.diam){t.cahaya=pasnya?1:0;t.goyang=0;return}
      if(pasnya&&!dulu){
        M.bunyi('kemas',{bahan:'logam',kuat:.5});M.bunyi('nyala',{kuat:.5,tunda:.12})
        M.gerak.dari(.75,k=>{t.cahaya=k;gambar()},{ease:'rata',atas:t,saat:'cahaya'})
      }else if(!pasnya&&t.cahaya){t.cahaya=0}
      if(t.n>t.goal&&t.n>t.c)oleng(t)
    })
    gambar()
  }
  const oleng=t=>{
    M.bunyi('tolak',{bahan:'batu',kuat:.6})
    M.gerak.dari(1.1,(_,k)=>{t.goyang=.13*sin(k*PI*5)*(1-k)**1.6;gambar()},{ease:'rata',atas:t,saat:'oleng'}).then(()=>{t.goyang=0})
  }
  function rayakan(langsung){
    menang=true
    if(langsung||M.diam){raya=1;balonT=60;gambar();return}
    M.bunyi('maju',{kuat:.6});M.bunyi('layar',{kuat:.45,tunda:.5})
    raya=.001;balonT=0
    M.gerak.dari(2,k=>{raya=max(.001,k);kibar()},{ease:'rata',atas:pemilik,saat:'raya'})
    for(const [i,t] of T.entries())M.percik(u.set(t.x,t.Y0+t.n*t.dH+t.W*.55,t.z+.2).clone(),{jumlah:9,tunda:.15+i*.18,naik:3,ukuran:1.5*t.k})
  }
  function bubarkan(){M.gerak.hentikan(pemilik);raya=balonT=0;menang=false}

  // Panji berkibar dan balon naik selama dunianya hidup. Bila gerak dikurangi, semuanya sudah di tempat akhirnya.
  M.ambien((_,dt)=>{if(!T.length)return;if(menang)balonT+=dt;kibar()})

  const L={
    kamera:{angkat:5,fov:48,angkatRebah:6,fovRebah:36},
    rona:'senja',pasca:{pajanan:1.06},suasana:'awan',bidang:{lantai:G},teduh:{pusat:new Vector3(0,G+1.5,ZC),jari:11},
    sorot:()=>[0,-.4,-.4,9.6],
    rupa:{menara:badanMahkota},
    tata(){
      // Tepi layar yang sebenarnya, karena papan tidak selalu berada di tengah layar.
      const o=M.kamera.view,lebar=o?.fullWidth||1,satu=lebar/P.lebar,tengah=lebar/2-(o?.offsetX||0),kiri=5-tengah/satu,kanan=5+(lebar-tengah)/satu
      for(const [i,g] of depan.entries()){
        const x=i?kanan-(P.tegak?.5:.35):kiri+(P.tegak?.36:1.15)
        P.lantai(x,P.tegak?8.25:i?7.3:6.2,G-.1,0,g.position)
        g.scale.setScalar((P.tegak?1.15:.8)*P.skala(g.position))
      }
    },
    mulai(){bubarkan();T=[];tarik=null},
    tampil({items,view,tapped,awal,benda}){
      const {castle}=view,semuaPas=castle.heights.every((h,i)=>h===castle.goal[i])
      tarik=null
      if(awal||T.length!==castle.heights.length||denah.highest!==castle.highest){
        bubarkan()
        for(const t of T)M.gerak.hentikan(t)
        tataMenara(items,castle)
        T.forEach((t,i)=>{t.b=benda('pick'+i)})
        nilai(true)
        if(semuaPas)rayakan(true)
        gambar()
        if(awal){M.adegan.updateMatrixWorld();M.air.petakan()}
        return
      }
      const n=castle.heights.length
      let beda=0
      T.forEach((t,i)=>{beda=max(beda,abs(castle.heights[i]-t.n));t.n=castle.heights[i];t.b=benda('pick'+i);t.mati=items[n+i].disabled})
      if(!semuaPas&&menang)bubarkan()
      if(M.diam){for(const t of T)t.level=t.isi=t.n;nilai(true);if(semuaPas)rayakan(true);gambar();return}
      if(/^down/.test(tapped||'')){
        const t=T[Number(tapped.slice(-1))]
        M.gerak.dari(.34,(_,k)=>{t.tekan=sin(k*PI);gambar()},{ease:'rata',atas:t,saat:'tekan'})
        M.bunyi('mesin',{kuat:.45})
      }
      if(!beda){gambar();return}
      const langkah=min(6,beda)
      angkat({langkah,detik:tapped?.16+langkah*(langkah<3?.24:.15):.45,berbunyi:!!tapped}).then(ya=>{if(ya){nilai(false);if(semuaPas&&!menang)rayakan(false)}})
    },
    menang({benda}){for(let i=0;i<T.length;i++){const b=benda('pick'+i);if(b)M.gerak.hentikan(b.badan)}},
    /** Menara tidak pernah melompat: semua geraknya lewat mesin angkat di atas. */
    pindah(b,t,{pulang}){
      if(pulang&&tarik){tarik=null;angkat({langkah:1,detik:.26,berbunyi:false})}
      return true
    },
    /** Selama ditarik, semua menara yang terpengaruh sudah memperlihatkan tinggi barunya lewat rangka kuningan. */
    bawa(b,{dy}){
      const i=Number(b.item.id.slice(-1)),turun=dy>0,t=T[i]
      if(!t)return true
      const boleh=turun?!t.mati:!b.item.disabled,lewat=abs(dy)>.35&&boleh,arah=lewat?(turun?-1:1):0,kini=M.waktu,dt=min(.05,max(.001,kini-(tarik?.waktu??kini-1/60)))
      if(!tarik)M.gerak.hentikan(pemilik)
      if(tarik?.arah!==arah||tarik?.i!==i){
        if(arah)M.bunyi('rantai',{kuat:.4});else if(tarik)M.bunyi('putar',{bahan:'logam',nada:-3,kuat:.35})
      }
      if(!boleh&&abs(dy)>.35&&!tarik?.tertahan){M.bunyi('tolak',{bahan:'logam',kuat:.4});oleng(t)}
      tarik={i,arah,waktu:kini,tertahan:!boleh&&abs(dy)>.35||(tarik?.tertahan&&abs(dy)>.2)}
      T.forEach((o,j)=>{
        const d=pengaruh[i][j],tegang=boleh?d*min(1,abs(dy)/.35)*.22*(turun?-1:1):j===i?.1*(turun?-1:1)*min(1,abs(dy)):0
        const tuju=max(0,o.n+(lewat?d*arah:tegang)),dulu=o.level
        o.level=M.diam?tuju:tuju+(o.level-tuju)*exp(-16*dt)
        o.isi=min(o.level,o.n)
        o.putar+=(o.level-dulu)*(denah.besar?1.6:.7)
      })
      gambar()
      return true
    }
  }
  return L
}
const MERAH=w('#e5472f'),TUAS=w('#ef6a4c'),TUAS_MATI=w('#8fa3bd'),KURANG_MATI=w('#cfdbe8'),BATU_ALAS='#e4d5bc'
