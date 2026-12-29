// Musim 4 · Observatorium di Atas Awan. Batu putih, kuningan dan langit violet di puncak lautan awan.
// Berkas ini berisi langit musim, perabot observatorium yang dipakai bersama, dan rupa benda khususnya.
import {BufferGeometry,CircleGeometry,Color,Float32BufferAttribute,Group,Mesh,ShaderMaterial,mergeGeometries} from '../mesin/tiga.mjs'
import {TAU,perakit,pulau,kotak,tabung,bubut,bola,cincin,tali,pahat,bintang,kubah,lengkungProfil} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur} from '../mesin/hias.mjs'
import {lautAwan,gumpalAwan,serbukBintang} from '../mesin/cuaca.mjs'
import {kabutGLSL} from '../mesin/bahan.mjs'

const {PI,sin,cos,max,min,round,hypot,atan2}=Math
export const rad=PI/180

// Langit -----------------------------------------------------------------------------------------------
/** Violet tinggi dengan ufuk emas. Tiap episode menggeser jam, arah matahari dan planetnya lewat `ubah`. */
export function langitAwan(M,ubah={}){
  return M.aturLangit({zenit:'#231a62',tengah:'#6f5cc0',ufuk:'#ffc78c',bawah:'#8d83c4',lebarUfuk:.17,nebula:['#8f63d8','#d987b4'],awan:.55,pantulTanah:'#d9c0c8',
    matahari:{putar:-74,angkat:22,warna:'#ffdcae',kuat:4.3},cahayaLangit:1.35,
    planet:[{putar:22,angkat:21,jari:46,jenis:'gas',warna:['#c98f8a','#f5dcc4','#8f6aa0'],udara:'#ffd9c4',cincin:{dalam:1.34,luar:2.1,warna:'#f6e2c6',miring:.34,guling:-.26},biji:4}],
    kabut:{jauh:.0044,rendah:.012,surut:.2,mulai:22,warna:'#eac6c2',cahaya:'#ffe3b8'},...ubah})
}
/** Lautan awan musim ini. `y` tingginya, bukan dasar lantai. */
export const lautMusim=(M,o={})=>lautAwan(M,{y:-16,tinggi:3.4,terang:'#eccdb9',teduh:'#6f69b8',laju:.5,...o})

/** Latar bersama: langit, lautan awan, puncak lain, gumpalan yang melayang dan serbuk cahaya. */
export function latar(M,{selesai,langit={},awan={},tanpa=[],gumpal=14,biji=3,jarak=[17,36],warna='#f0d9cc',teduh='#8a82c4'}={}){
  const l=langitAwan(M,langit),a=awan&&lautMusim(M,awan),puncak=awan?kejauhan(M,{selesai,tanpa}):[]
  if(gumpal)gumpalAwan(M,{jumlah:gumpal,biji,warna,teduh,pekat:.92,laju:.12,letak:r=>{const s=r.antara(-150,150)*rad,j=r.antara(...jarak);return [j*sin(s),r.antara(-14,-7),-6-j*cos(s),r.antara(2.2,4.6)]}})
  serbukBintang(M,{jumlah:90,luas:[-14,.4,-18,14,9,8]})
  return {langit:l,awan:a,puncak}
}
/** Teras bundar yang melayang: lantai, sabuk ubin, pagar, batu di bawahnya dan taman gantung di tepinya. */
export function terasLayang(M,R,{x=0,z=0,r=11,sabuk=null,pagar=[[0,360]],jenis='batu',warna='#d8cddc',bahan=ubinLangit,dalam=5,taman=90,biji=3}={}){
  R.di({x,z},q=>{
    q.pasang('marmer',pelat(0,r,.42),{y:-.42,warna});q.pasang('kuninganTempa',pelat(r-.04,r+.12,.3),{y:-.38})
    if(sabuk){q.pasang('ubin',pelat(sabuk[0],sabuk[1],.02),{y:-.006,bahan});for(const j of sabuk)if(j>.1)q.pasang('kuningan',pelat(j-.03,j+.03,.02),{y:-.002})}
    q.pasang('batuKarang',bubut([[.3,-dalam],[r*.3,-dalam*.7],[r*.68,-dalam*.3],[r*.97,-.4]],{sisi:32}),{warna:'#b9a9bd'})
    for(const [a,b] of pagar)(jenis==='batu'?pagarBatu:pagarTipis)(q,{r:r-.28,dari:a,ke:b})
  })
  if(taman)tamanGantung(M,{jumlah:taman,biji,besar:1.9,titik:g=>{const [a,,b]=diBusur(r+.08,g.antara(0,360));return [x+a,-.06,z+b]}})
}
/** Daratan jauh di bawah awan: petak ladang, bukit, dan satu alur yang berkelok sampai ke kaki langit. */
export function daratan(M,{y=-32,dasar='#8ba664',ladang=['#9db562','#cdbb69','#7f9f5a','#b7c47a','#d8c684'],bukit=['#7c9a68','#8aa877'],alur='#ead2a4',lebar=3,putar=0,biji=4}={}){
  const g=new Group(),r=perakit(M,{ao:false}),kelok=z=>13*sin(z*.043)+5*sin(z*.11+1),acak=n=>{const v=sin(n*127.1+biji*11.7)*43758.5;return v-Math.floor(v)}
  g.position.y=y;g.rotation.y=putar*rad;M.adegan.add(g)
  r.pasang('polos',pelat(0,330,.3,{sisi:48}),{y:-.3,warna:dasar})
  r.pasang('polos',tali(Array.from({length:36},(_,i)=>[kelok(30-i*9.6),0,30-i*9.6]),{r:lebar,sisi:6,ruas:150}),{sy:.18,y:.3,warna:alur})
  for(let i=0;i<36;i++){const t=acak(i+.3)*6.283,j=70+acak(i+7.7)*210,q=12+acak(i+3.1)*24,h=q*(.26+.3*acak(i+5.9)),x=j*sin(t),z=-j*cos(t);if(Math.abs(x-kelok(z))>q+7)r.pasang('polos',bubut([[q,-.2],[q*.78,h*.28],[q*.42,h*.78],[0,h]],{sisi:13}),{x,z,warna:bukit[i%bukit.length]})}
  r.jadi(g,{nama:'daratan',bayang:false,terima:false})
  g.add(tabur(M,{geometri:kotak(12.4,.5,8.8,{r:0}),bahan:M.bahan('polos',{warna:'#ffffff'}),jumlah:620,biji,nama:'ladang',bayang:false,terima:false,letak(q,i){const x=(i%26-12.5)*13.2+q.antara(-1,1),z=40-Math.floor(i/26)*9.6;return Math.abs(x-kelok(z))<9.4?null:{x,y:q.antara(-.3,.1),z,warna:q.pilih(ladang)}}}))
  return g
}
/** Teleskop kuningan berkaki tiga, moncongnya mendongak ke arah +z. */
export function teleskopTegak(R,letak={}){
  R.di(letak,r=>{
    for(const a of [0,120,240]){const [x,,z]=diBusur(.44,a);r.pasang('kayu',tali([[0,.92,0],[x,.03,z]],{r:.048,sisi:7,ruas:2}));r.pasang('kuningan',tabung(.07,.05,.06,{sisi:9}),{x,z})}
    r.pasang('kuningan',bubut([[0,.84],[.14,.86],[.16,.98],[.08,1.06],[0,1.08]],{sisi:16}))
    r.di({y:1.2,rx:-.6},q=>{
      q.pasang('kuninganTempa',bubut([[.09,-.66],[.13,-.64],[.13,-.2],[.17,-.17],[.17,.32],[.23,.36],[.23,.74],[.2,.74]],{sisi:20}),{rx:Math.PI/2})
      for(const z of [-.2,.32])q.pasang('kuningan',cincin(.18,.03,{sisi:20,ruas:6}),{rx:Math.PI/2,z})
      q.pasang('es',tabung(.2,.2,.03,{sisi:20}),{rx:Math.PI/2,z:.7})
    })
  })
}
/** Keadaan awal satu percobaan pada satu varian, dibaca dari naskahnya sendiri. */
export const awalBabak=(naskah,id,v)=>{const soal=naskah.alur.find(l=>l.id===id).soal,s=soal.awal(v);return {soal,s,b:soal.baca(s)}}

// Bentuk dasar -------------------------------------------------------------------------------------------
/** Titik di lingkaran lantai: 0 ke arah kamera, 90 ke kanan, 180 ke belakang. */
export const diBusur=(r,a,y=0)=>[r*sin(a*rad),y,r*cos(a*rad)]
/** Rusuk tajam pada bentuk bubut: titik kembar di tiap sudutnya. */
export const tajam=t=>t.flatMap((q,i)=>i&&i<t.length-1?[q,q]:[q])
/** Pelat lantai berbentuk cakram atau busur cincin. Sudut dalam derajat, `sisi` mengikuti panjang busurnya. */
export const pelat=(r0,r1,t,{dari=0,ke=360,sisi=max(4,round((ke-dari)/7))}={})=>
  bubut(tajam(r0>0?[[r0,0],[r1,0],[r1,t],[r0,t],[r0,0]]:[[0,0],[r1,0],[r1,t],[0,t]]),{sisi,mulai:dari*rad,busur:(ke-dari)*rad})
const busur=(r,y,dari,ke,n)=>Array.from({length:n+1},(_,i)=>diBusur(r,dari+(ke-dari)*i/n,y))

// Lantai yang diinjak lebih gelap daripada langitnya, supaya tokoh dan benda yang terang tetap menonjol.
export const ubinLangit={a:[.56,.5,.8],b:[.25,.24,.52],skala:.42},ubinMalam={a:[.3,.29,.58],b:[.17,.17,.38],skala:.36}
/** Kontras tinggi dan warna penuh: putih hanya untuk matahari dan api lentera. */
export const ronaAwan={angkat:[.002,-.003,.018],tengah:[1,.99,1],terang:[1.05,1,.93],jenuh:1.18,kontras:1.12}
export const pascaAwan={pajanan:.86,mekar:.15,vinyet:.3}
/** Sifat dunia yang sama di seluruh musim. */
export const sifatAwan={rona:ronaAwan,pasca:pascaAwan,suasana:'awan',lantai:'batu',tanah:()=>0}

/** Lantai teras: marmer, sabuk ubin bintang, dan garis kuningan yang memusat. `y` adalah permukaannya. */
export function lantaiBusur(R,{r0,r1,y=0,dari=0,ke=360,t=.24,sabuk=null,jari=0,tepi=true}){
  R.pasang('marmer',pelat(r0,r1,t,{dari,ke}),{y:y-t})
  if(sabuk){
    R.pasang('ubin',pelat(sabuk[0],sabuk[1],.02,{dari,ke}),{y:y-.012,bahan:ubinLangit})
    for(const r of sabuk)R.pasang('kuningan',pelat(r-.025,r+.025,.02,{dari,ke}),{y:y-.008})
  }
  if(tepi)for(const r of [r0,r1])if(r>0)R.pasang('kuningan',pelat(max(.01,r-.05),r+.05,.1,{dari,ke}),{y:y-.09})
  for(let i=0;i<jari;i++){
    const a=dari+(ke-dari)*(i+.5)/jari,q=diBusur((r0+r1)/2,a)
    R.pasang('kuningan',kotak(.035,.02,r1-r0-.1,{r:0,serat:'z'}),{x:q[0],y:y-.01,z:q[2],ry:a*rad})
  }
}

/** Pagar batu berbaluster yang mengikuti lengkung teras. */
export function pagarBatu(R,{r,dari,ke,y=0,t=.72,jarak=.42,tiang=5}){
  const n=max(2,round(r*(ke-dari)*rad/jarak)),b=bubut([[.075,0],[.09,.05],[.05,.14],[.088,.3],[.045,.48],[.07,t-.12]],{sisi:7})
  R.pasang('marmer',pelat(r-.12,r+.12,.07,{dari,ke}),{y})
  R.pasang('marmer',pelat(r-.14,r+.14,.1,{dari,ke}),{y:y+t-.08})
  for(let i=0;i<=n;i++){
    const [x,,z]=diBusur(r,dari+(ke-dari)*i/n)
    if(i%tiang)R.pasang('marmer',b,{x,z,y:y+.05})
    else{R.pasang('marmer',kotak(.26,t+.1,.26,{r:.03}),{x,z,y,ry:(dari+(ke-dari)*i/n)*rad});R.pasang('kuningan',bola(.1,{sisi:10}),{x,z,y:y+t+.09})}
  }
}
/** Pagar kuningan tipis. Langit dan awan tetap terlihat di sela-selanya. */
export function pagarTipis(R,{r,dari,ke,y=0,t=.8,jarak=.95}){
  const n=max(2,round(r*(ke-dari)*rad/jarak)),ruas=max(6,round((ke-dari)/5))
  for(const [f,j] of [[1,.03],[.62,.014],[.3,.014]])R.pasang('kuningan',tali(busur(r,y+t*f,dari,ke,ruas),{r:j,sisi:f===1?7:5,ruas:ruas*2}))
  for(let i=0;i<=n;i++){const [x,,z]=diBusur(r,dari+(ke-dari)*i/n);R.pasang('kuningan',tabung(.032,.024,t,{sisi:7,r:0}),{x,z,y});if(i%3===0)R.pasang('kuningan',bola(.055,{sisi:9}),{x,z,y:y+t-.01})}
}

/** Tangga yang melingkar naik mengikuti busur. */
export function tanggaLengkung(R,{r0,r1,dari,ke,y0=0,y1=3,anak=16,bahan='marmer'}){
  for(let i=0;i<anak;i++){
    const a=dari+(ke-dari)*i/anak,b=dari+(ke-dari)*(i+1)/anak,y=y0+(y1-y0)*(i+1)/anak
    R.pasang(bahan,pelat(r0,r1,.2,{dari:min(a,b),ke:max(a,b)+.3,sisi:2}),{y:y-.2})
    if(i%2===0)R.pasang('kuningan',tabung(.022,.022,.72,{sisi:5,r:0}),{x:(r1-.06)*sin((a+b)/2*rad),z:(r1-.06)*cos((a+b)/2*rad),y})
  }
  const n=12,titik=j=>Array.from({length:n+1},(_,i)=>diBusur(r1-.06,dari+(ke-dari)*i/n,y0+(y1-y0)*i/n+j))
  R.pasang('kuningan',tali(titik(.78),{r:.03,sisi:6,ruas:30}))
  // Sisi bawahnya mulus seperti pita batu.
  R.pasang('marmer',tali(Array.from({length:n+1},(_,i)=>diBusur((r0+r1)/2,dari+(ke-dari)*i/n,y0+(y1-y0)*i/n-.3)),{r:.2,sisi:8,ruas:30}))
}

/** Jembatan batu tipis dari titik ke titik (x,y,z). Punggungnya naik `naik` satuan. */
export function jembatanTipis(R,{dari,ke,naik=.5,lebar=1.2,tebal=.16,pagar=true}){
  const p0=hypot(ke[0]-dari[0],ke[2]-dari[2]),n=22,dy=ke[1]-dari[1],atas=f=>dy*f+naik*4*f*(1-f),t=[]
  for(let i=0;i<=n;i++)t.push([p0*i/n,atas(i/n)])
  for(let i=n;i>=0;i--){const f=i/n;t.push([p0*f,atas(f)-tebal-.7*(2*f-1)**4])}
  R.di({x:dari[0],y:dari[1],z:dari[2],ry:-atan2(ke[2]-dari[2],ke[0]-dari[0])},r=>{
    r.pasang('marmer',pahat(t,lebar,{r:.03}))
    if(pagar)for(const s of [-1,1]){
      r.pasang('kuningan',tali(t.slice(0,n+1).filter((_,i)=>i%2===0).map(([x,y])=>[x,y+.55,s*(lebar/2-.07)]),{r:.025,sisi:6,ruas:30}))
      for(let i=0;i<=8;i++)r.pasang('kuningan',tabung(.022,.022,.56,{sisi:5,r:0}),{x:p0*i/8,y:atas(i/8),z:s*(lebar/2-.07)})
    }
  })
}

/** Menara ramping dari batu putih, berkepala kubah kecil. Kembalikan titik lampunya. */
export function menaraPutih(R,{t=6,r:j=.7,nyala=null,warnaKubah='#5a55a5',jendela=2,...letak}={}){
  let titik
  R.di(letak,r=>{
    r.pasang('bata',bubut([[j*1.18,0],[j*1.08,t*.08],[j*.94,t*.4],[j*.86,t*.9],[j*.86,t]],{sisi:18}),{warna:'#efe8dc',bahan:{timbul:.45}})
    for(const f of [.34,.68])r.pasang('kuningan',tabung(j*(1.02-f*.12),j*(1.02-f*.12),.07,{sisi:18,r:0}),{y:t*f})
    r.pasang('marmer',bubut([[j*.7,0],[j*.9,.1],[j*1.2,.24],[j*1.2,.34],[0,.34]],{sisi:18}),{y:t-.1})
    for(let i=0;i<6;i++){const a=TAU*i/6;r.pasang('marmer',tabung(.05,.05,.7,{sisi:6,r:0}),{x:j*.86*cos(a),z:j*.86*sin(a),y:t+.22})}
    r.pasang('marmer',tabung(j*1.05,j*1.02,.1,{sisi:18}),{y:t+.9})
    r.pasang('mainan',kubah(j*.95,j*1.15,{gembung:.4,sisi:18}),{y:t+.98,warna:warnaKubah})
    r.pasang('kuningan',tabung(.02,.012,.6,{sisi:5}),{y:t+.98+j*1.15})
    r.pasang('kuningan',bola(.06,{sisi:8}),{y:t+1.1+j*1.2})
    if(nyala!==null)r.pasang(nyala?'lampu':'lampuMati',bola(j*.26,{sisi:10}),{y:t+.4,bahan:{tanpaBayang:true}})
    for(let i=0;i<jendela;i++)p.bukaan(r,{jenis:'jendela',l:j*.4,t:j*.9,tebal:.1,y:t*(.2+.5*i/max(1,jendela-1)),z:j*(.96-.05*i),nyala:!!nyala})
    titik=r.titik(0,t+.5,0)
  })
  return titik
}

/**
 * Kubah teleskop di atas alas bundar. Badannya berputar dan celahnya dibuka oleh dua daun yang menggeser.
 * -> {g,badan,teleskop,celah(0..1),putar(derajat)}. Celah menghadap +z saat sudutnya 0.
 */
export function kubahTeleskop(M,{r=3.4,dinding=1.5,lebar=26,rusuk=9,buka=0,teropong=true,rinci=1}={}){
  const g=new Group(),badan=new Group(),daun=[new Group(),new Group()],A=perakit(M),B=perakit(M,{ao:false})
  const D=dinding,sisi=rinci?30:16
  A.pasang('marmer',bubut(tajam([[0,0],[r*1.16,0],[r*1.16,.16],[r*1.08,.16],[r*1.08,.3],[0,.3]]),{sisi}))
  A.pasang('bata',bubut([[r*1.0,.28],[r*.98,D]],{sisi}),{warna:'#f0e9dd',bahan:{timbul:.45}})
  A.pasang('ubin',bubut([[r*1.0,D-.42],[r*.995,D-.16]],{sisi}),{bahan:ubinLangit})
  for(const [y,j] of [[D-.46,1.02],[D-.14,1.02]])A.pasang('kuningan',bubut(tajam([[r*.95,0],[r*j,0],[r*j,.06],[r*.95,.06]]),{sisi}),{y})
  if(rinci)for(let i=0;i<10;i++){const a=TAU*(i+.5)/10;A.pasang('marmer',kotak(.2,D-.3,.16,{r:.03}),{x:r*1.0*sin(a),z:r*1.0*cos(a),y:.28,ry:a})}
  if(rinci)for(const a of [-52,52])p.bukaan(A,{l:.62,t:D*.62,jenis:'jendela',nyala:true,...(q=>({x:q[0],z:q[2]}))(diBusur(r*.99,a)),y:.42,ry:a*rad,tebal:.14})
  A.pasang('marmer',bubut(tajam([[r*.86,0],[r*1.06,0],[r*1.06,.13],[r*.86,.13],[r*.86,0]]),{sisi}),{y:D-.02})
  A.jadi(g,{nama:'alas kubah'})
  // Cangkang setebal satu lapis yang terlihat dari dua sisi, terpotong oleh celah setinggi kubah.
  const profil=(j,a=0,b=90)=>Array.from({length:13},(_,i)=>{const s=(a+(b-a)*i/12)*rad;return [j*cos(s),j*1.04*sin(s)]})
  B.pasang('marmer',bubut(profil(r*.98),{sisi:sisi+6,mulai:lebar*rad,busur:(360-2*lebar)*rad}),{warna:'#f4eee2',bahan:{sisi:2}})
  for(let i=0;i<rusuk;i++){
    const a=(lebar+(360-2*lebar)*i/(rusuk-1))*rad
    B.pasang('kuningan',tali(profil(r*.995,0,88).map(([x,y])=>[x*sin(a),y,x*cos(a)]),{r:i%(rusuk-1)?.035:.06,sisi:6,ruas:22}))
  }
  for(const f of [24,50])B.pasang('kuningan',tali(busur(r*.995*cos(f*rad),r*1.034*sin(f*rad),lebar,360-lebar,24),{r:.03,sisi:5,ruas:44}))
  B.pasang('kuningan',tali(busur(r*.99,.03,0,360,36),{r:.07,sisi:7,ruas:64}))
  B.pasang('kuningan',bola(.17,{sisi:12}),{y:r*1.0})
  if(teropong){
    // Teleskop kuningan di atas dudukan garpu.
    const T=new Group(),q=perakit(M,{ao:false}),l=r*.95
    q.pasang('kuninganTempa',bubut(lengkungProfil([[.2,-l*.5],[.22,-l*.2],[.3,0],[.34,l*.35],[.42,l*.62]],10),{sisi:18}),{rx:PI/2,s:r/3.4})
    q.pasang('kuningan',cincin(.42,.05,{sisi:22,ruas:7}),{rx:PI/2,z:l*.62*r/3.4+.05,y:0,s:r/3.4})
    q.pasang('es',tabung(.36,.36,.04,{sisi:20}),{rx:PI/2,z:l*.58*r/3.4,s:r/3.4})
    q.jadi(T,{nama:'teropong',diam:false})
    T.position.set(0,r*.28,0);T.rotation.x=-.62
    badan.add(T);badan.userData.teropong=T
  }
  B.jadi(badan,{nama:'cangkang kubah',diam:false})
  daun.forEach((d,i)=>{
    const s=i?1:-1,C=perakit(M,{ao:false})
    C.pasang('mainan',bubut(profil(r*1.015,1,89),{sisi:6,mulai:(s<0?-lebar-1:0)*rad,busur:(lebar+1)*rad}),{warna:'#5b58a8',bahan:{sisi:2,kasar:.5}})
    for(const a of [0,s*lebar*.98])C.pasang('kuningan',tali(profil(r*1.02,1,88).map(([x,y])=>[x*sin(a*rad),y,x*cos(a*rad)]),{r:.04,sisi:6,ruas:18}))
    C.jadi(d,{nama:'daun kubah',diam:false})
    badan.add(d)
  })
  badan.position.y=D+.12
  g.add(badan)
  let n=buka
  const K={g,badan,daun,teleskop:badan.userData.teropong,get buka(){return n},
    celah(f){n=f;daun[0].rotation.y=-f*(lebar+3)*rad;daun[1].rotation.y=f*(lebar+3)*rad},
    putar(a){badan.rotation.y=a*rad}}
  K.celah(buka)
  return K
}

/** Sulur berdaun yang menjuntai dari tepi batu. */
const sulur=(biji=1)=>{
  const b=[]
  for(let i=0;i<13;i++){
    const a=i*2.4+biji,y=-.09*i,s=.105*(1-.035*i)
    b.push(pahat([[0,-.5*s],[s*.9,0],[0,.55*s],[-s*.2,0]],.006,{r:0}).rotateX(-.9).translate(.03,0,.05).rotateY(a).translate(.02*sin(i*.9),y,.02*cos(i*1.3)))
  }
  return mergeGeometries(b)
}
/** Taman gantung: daun menjuntai sepanjang `titik(rng)` -> [x,y,z]. */
export const tamanGantung=(M,{jumlah=60,titik,biji=1,warna=['#7fa95a','#97bd63','#6b9a5a','#b2c46a'],besar=1,induk=M.adegan})=>{
  const m=tabur(M,{geometri:sulur(biji),bahan:M.bahan('daun',{warna:'#ffffff',tembus:'#b9cf5a'}),jumlah,biji,nama:'taman gantung',
    letak(r){const q=titik(r);return q&&{x:q[0],y:q[1],z:q[2],ry:r()*6.28,s:besar*r.antara(.7,1.25),sy:r.antara(.7,1.5),warna:r.pilih(warna)}}})
  induk.add(m)
  return m
}

// Bayangan awan ------------------------------------------------------------------------------------------
/** Bayangan awan yang lewat pelan di atas lantai. Satu bidang tipis, warnanya ditarik ke ungu langit. */
export function bayangAwan(M,{di=[0,0,0],jari=12,kuat=.42,skala=.034,laju=1,induk=M.adegan}={}){
  const u={...M.U,uKuat:{value:kuat},uSkala:{value:skala},uLaju:{value:laju},uJari:{value:jari},uTinta:{value:new Color('#3a2f74')}}
  const m=new Mesh(new CircleGeometry(jari,40).rotateX(-PI/2),new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:'varying vec3 vDunia;varying float vR;void main(){vR=length(position.xz);vec4 p=modelMatrix*vec4(position,1.);vDunia=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying vec3 vDunia;varying float vR;uniform sampler2D uDerau;uniform float uKuat,uSkala,uLaju,uJari;uniform vec3 uTinta;${kabutGLSL}
      void main(){vec2 p=vDunia.xz*uSkala+uWaktu*uLaju*vec2(.0052,.0021);float n=texture2D(uDerau,p).r*.72+texture2D(uDerau,p*2.7+.3).r*.28;
        float a=smoothstep(.5,.74,n)*smoothstep(uJari,uJari*.72,vR)*uKuat;gl_FragColor=vec4(uTinta,a*(1.-kabut(vDunia,cameraPosition).a));}`}))
  m.position.set(...di);m.renderOrder=1;m.userData.tanpaPeta=true;m.name='bayangan awan'
  induk.add(m)
  return m
}

// Pemandangan jauh -----------------------------------------------------------------------------------------
/** Puncak-puncak lain di atas awan. `tanpa` menyembunyikan kawasan yang sedang dimainkan dari dekat. */
export function kejauhan(M,{selesai=()=>false,tanpa=[],y=-15,induk=M.adegan,geser=[0,0]}={}){
  const S=perakit(M,{ao:false}),I=[pulau(6,{biji:41,tinggi:()=>.6,dalam:13,cincinan:8,sisi:40}),pulau(4,{biji:47,tinggi:()=>.5,dalam:11,cincinan:8,sisi:36})]
  const letak={kubah:[-34,-52,1.5,10],roda:[22,-68,1.7,14],galeri:[52,-44,1.6,7],landasan:[-62,-30,1.5,5],antena:[6,-104,2.6,20],sunyi:[74,-6,1.8,8],barat:[-58,12,1.6,9]}
  Object.entries(letak).forEach(([n,[x,z,s,t]],i)=>{
    if(tanpa.includes(n))return
    S.di({x:x+geser[0],z:z+geser[1],y:y+t,s},r=>{
      r.pasang('rumput',I[i%2].atas);r.pasang('batuKarang',I[i%2].tebing,{warna:'#a79bb0'})
      if(n==='kubah'||n==='galeri'){r.pasang('marmer',tabung(2.3,2.2,1.2,{sisi:18}),{y:.4});r.pasang('mainan',kubah(2.1,2.3,{gembung:.1,sisi:18}),{y:1.6,warna:'#e9e2d4'});for(let k=0;k<5;k++)r.pasang('kuningan',cincin(2.1,.04,{sisi:18,ruas:4,busur:PI}).rotateX(PI/2),{y:1.6,ry:PI*k/5})}
      if(n==='roda')menaraPutih(r,{t:5,r:.8,x:-.6,nyala:selesai('E27')})
      if(n==='antena'){menaraPutih(r,{t:7,r:.75,nyala:selesai('E30')});r.pasang('marmer',bubut([[.05,0],[1,.25],[1.5,.75],[1.42,.78],[.9,.34],[0,.12]],{sisi:18}),{x:.6,y:6.2,rz:-.9})}
      if(n==='landasan'){r.pasang('marmer',tabung(3.2,3.2,.4,{sisi:24}),{y:.5});r.pasang('kuningan',cincin(2.6,.06,{sisi:30,ruas:5}),{y:.9})}
      if(n==='sunyi'||n==='barat'){p.pohon(r,{x:1.2,z:.6,y:.5,s:1.3,biji:i,jenis:i%2?'cemara':'bundar'});p.pohon(r,{x:-1.4,z:-.7,y:.5,s:1.6,biji:i+3,jenis:'cemara'})}
      if(n==='galeri')p.pohon(r,{x:3.4,z:1,y:.4,s:1.4,biji:i,jenis:'cemara'})
    })
  })
  if(!tanpa.includes('kubah')&&!tanpa.includes('roda'))jembatanTipis(S,{dari:[letak.kubah[0]+8+geser[0],y+11,letak.kubah[1]+geser[1]],ke:[letak.roda[0]-9+geser[0],y+15,letak.roda[1]+geser[1]],naik:5,lebar:2,tebal:.5,pagar:false})
  return S.jadi(induk,{nama:'kejauhan',bayang:false})
}

// Angka yang berputar ---------------------------------------------------------------------------------------
/**
 * Angka 0–9 pada silinder rebah, seperti penunjuk jarak. Digit berikutnya datang dari bawah.
 * -> Mesh dengan atur(n); n boleh pecahan. Silinder polosnya dibuat sendiri oleh pemakainya (jari `r`).
 */
export function rodaAngka(M,{r=.42,l=.6,tinggi=.46,langkah=62,tinta='#1f2b45',terang=1}={}){
  const {x,l:L,t:T}=M.angka.tekstur('0\n1\n2\n3\n4\n5\n6\n7\n8\n9'),n=26,p=[],uv=[],idx=[]
  for(let i=0;i<=n;i++){
    const a=(-84+168*i/n)*rad
    for(const s of [-1,1]){p.push(s*l/2,r*sin(a),r*cos(a));uv.push(s*l/2/tinggi/L+.5,a)}
    if(i<n)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx)
  const u={...M.U,uT:{value:x},uC:{value:new Color(tinta)},uK:{value:terang},uN:{value:0},uL:{value:langkah*rad},uR:{value:r/tinggi},uTinggi:{value:T}}
  const m=new Mesh(g,new ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:'varying vec2 vUv;varying vec3 vDunia;void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vDunia=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia;uniform sampler2D uT;uniform vec3 uC;uniform float uK,uN,uL,uR,uTinggi;${kabutGLSL}
      void main(){float q=uN-vUv.y/uL,d=floor(q+.5),e=(q-d)*uL*uR;if(abs(e)>.58)discard;
        float v=1.-(1.18*(mod(d,10.)+.5)+.09+e)/uTinggi,a=texture2D(uT,vec2(vUv.x,v)).a*smoothstep(1.42,.8,abs(vUv.y));if(a<.02)discard;
        vec4 k=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(uC*uK,k.rgb,k.a),a);}`}))
  m.renderOrder=5;m.userData.tanpaPeta=true;m.name='roda angka'
  m.atur=n=>{u.uN.value=n;M.bangun(.2)}
  return m
}

// Rupa benda khusus ----------------------------------------------------------------------------------------
export const warnaNilai={1:'#e4573f',10:'#4fae66',100:'#3d86d8',1000:'#f5b02e',10000:'#8f6fe0'}
/** Jari dan tinggi modul menurut nilainya. */
export const ukuranModul={1:[.2,.27],10:[.225,.27],100:[.25,.27],1000:[.275,.27],10000:[.5,.86]}
/** Modul pengangkat. Sepuluh sirip di badannya memakai warna modul yang sepuluh kali lebih kecil. */
export function modul(R,n){
  const w=warnaNilai[n],d=warnaNilai[n/10],[j,t]=ukuranModul[n]
  if(n===10000){
    for(const y of [0,t-.13])R.pasang('mainan',tabung(j,j,.13,{sisi:26,r:.04}),{y,warna:w})
    for(let i=0;i<10;i++)R.pasang('mainan',tabung(j-.09,j-.09,.052,{sisi:24,r:.014}),{y:.135+i*.0595,warna:d})
    for(let i=0;i<6;i++){const a=TAU*i/6;R.pasang('mainan',tabung(.038,.038,t-.2,{sisi:7,r:0}),{x:(j-.035)*cos(a),z:(j-.035)*sin(a),y:.1,warna:'#f7e6bd'})}
    R.pasang('mainan',bintang(j*.52,.03,{r:.008,rebah:true}),{y:t-.005,warna:'#ffe9b0'})
    return
  }
  R.pasang('mainan',tabung(j,j,t,{sisi:20,r:.045}),{warna:w})
  R.pasang('mainan',tabung(j*.66,j*.66,.02,{sisi:16,r:.008}),{y:t-.008,warna:'#fff1d2'})
  if(d)for(let i=0;i<10;i++){const a=TAU*(i+.5)/10;R.pasang('mainan',kotak(.05,t*.5,.03,{r:.01}),{x:(j+.004)*sin(a),z:(j+.004)*cos(a),y:t*.25,ry:a,warna:d})}
}

function daftarRupa(M){
  for(const n of [1,10,100,1000,10000])M.benda.daftarkan('modul'+n,R=>modul(R,n))
}

export default async function bangun(M,ctx){
  daftarRupa(M)
  const nomor=ctx.episode.slice(1)
  const kawasan=await import(`./dunia/e${nomor}.mjs`)
  return kawasan.default(M,ctx)
}
