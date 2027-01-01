// Benda percobaan IPA di meja 3D. Tiap alat dibangun dari parameter yang sama dengan lab-model, lalu mengembalikan
// fungsi yang memperagakan hasilnya. Lebar rancangan tiap alat adalah 2 × w satuan, berdiri di y=0.
import {Euler,Group,Mesh,Quaternion} from '../petualangan/mesin/tiga.mjs'
import {TAU,kotak,tabung,bubut,bola,cincin,batu,pahat,gerigi,helai,tali,lengkungProfil} from '../petualangan/mesin/bentuk.mjs'
import {krat} from '../petualangan/mesin/perabot.mjs'
import {brake,heat,light,pump,water} from './lab-model.mjs'

const {PI,sin,cos,min,max,abs,sqrt,atan2}=Math
const bata='#e2553d',kuning='#f3b83a',teal='#2b9a9b',laut='#3f83cf',ungu='#8d66cf',krem='#f6eedd',hijau='#58ab62',tua='#24384c',abu='#aebfc6'
const kain=[bata,teal,ungu]
const tegakLurus=new Quaternion(),tegakKartu=new Quaternion().setFromEuler(new Euler(-.14,0,0))

/** Gelas kaca berdinding tipis, dan cairan di dalamnya yang tingginya bisa diatur. */
export const kacaGelas=(r,t)=>bubut([[0,0],[r*.9,0],[r*.94,.03],[r,t],[r-.035,t],[r*.88,.05],[0,.05]],{sisi:26})
export function gelas(K,{x=0,y=0,z=0,r=.3,t=.7,isi=0,warna,aksi,induk}={}){
  const g=K.benda(b=>b.pasang('kaca',kacaGelas(r,t),{bahan:{kaca:[.16,.8]}}).pasang('kaca',cincin(r-.012,.014,{sisi:26,ruas:6}),{y:t-.02,bahan:{kaca:[.5,.9]}}),{x,y,z,aksi},induk)
  const air=new Mesh(tabung(r*.86,r*.92,t-.08,{sisi:24,r:.01}),K.cair(warna))
  air.position.y=.05;air.userData.cair=true;g.add(air)
  const atur=n=>{air.scale.y=max(.001,n);air.visible=n>.004}
  atur(isi)
  return {g,atur,ke:(n,detik=.8,o)=>{const a=isi;isi=n;return K.main(detik,k=>atur(a+(n-a)*k),o)}}
}
const genangan=(K,x,y,z,r,warna,kering)=>{const m=new Mesh(tabung(r,r*.97,.014,{sisi:30,r:.006}),kering?K.M.bahan('kain',{warna}):K.cair(warna,.86));m.position.set(x,y,z);m.scale.set(.001,1,.001);m.visible=false;K.ke.add(m);return {m,ke:(n,detik=.8,o)=>{m.visible=true;return K.main(detik,k=>m.scale.set(max(.001,n*k),1,max(.001,n*k*.8)),o)}}}
const lampuMeja=(b,y=0,nyala=true)=>b.pasang('kuningan',tabung(.26,.2,.07,{sisi:20}),{y}).pasang('kuningan',tabung(.035,.03,.8,{sisi:10}),{y:y+.05})
  .pasang('cat',bubut([[.09,.3],[.12,.28],[.32,.02],[.3,0],[.08,.24]],{sisi:22}),{y:y+.78,warna:bata}).pasang(nyala?'lampu':'lampuMati',bola(.12,{sisi:14}),{y:y+.72,bahan:{tanpaBayang:true}})
const lonceng=b=>b.pasang('kuningan',bubut([[.02,.34],[.07,.33],[.11,.27],[.13,.12],[.19,.02],[.18,0],[.1,.1],[.02,.28]],{sisi:22}),{y:-.36}).pasang('besi',bola(.045,{sisi:10}),{y:-.42})
const klip=(b,l={})=>b.pasang('perak',tali([[-.2,0,.02],[.18,0,.02],[.26,.0,.09],[.18,0,.16],[-.16,0,.16],[-.24,0,.09],[-.16,0,.05],[.12,0,.05]],{r:.022,sisi:7,ruas:34}),l)
const magnetU=(b,l={})=>b.di(l,r=>{
  for(const s of [-1,1])r.pasang('mainan',kotak(.2,.4,.22,{r:.03}),{x:s*.24,y:.16,warna:s<0?bata:laut}).pasang('perak',kotak(.21,.16,.23,{r:.02}),{x:s*.24})
  r.pasang('mainan',tali([[-.24,.54,0],[-.22,.7,0],[0,.82,0]],{r:.11,sisi:12,ruas:12}),{warna:bata}).pasang('mainan',tali([[.24,.54,0],[.22,.7,0],[0,.82,0]],{r:.11,sisi:12,ruas:12}),{warna:laut})
})
/** Bilah dari beberapa ruas supaya bisa melengkung. f(t) memberi turunannya, t dari -1 sampai 1. */
function bilah(K,{l=1.7,d=.5,t=.06,y=.5,bahan='kayuMuda',warna,opsi,z=0}){
  const n=14,ruas=Array.from({length:n},(_,i)=>K.benda(b=>b.pasang(bahan,kotak(l/n+.012,t,d,{r:.008}),{warna,bahan:opsi}),{x:(i+.5)*l/n-l/2,y,z}))
  return f=>ruas.forEach((g,i)=>{const s=(i+.5)*2/n-1,e=.02;g.position.y=y-f(s);g.rotation.z=-atan2((f(s+e)-f(s-e)),e*l)})
}
const surat=(b,l={},basah)=>b.pasang('kertas',kotak(.62,.05,.44,{r:.01}),{...l,warna:basah?'#8fd3ec':'#fffaf0'}).pasang('mainan',tabung(.07,.07,.02,{sisi:14}),{...l,y:(l.y||0)+.05,warna:bata})
const bingkai=(b,{l=1.7,t=1.25,warna})=>b.pasang('kayu',kotak(l,t,.1,{r:.04})).pasang('mainan',kotak(l-.18,t-.18,.05,{r:.02}),{y:.09,z:.045,warna})
const awan=(b,x,y,s=1,warna='#ffffff')=>{for(const [i,j,r] of [[-.24,0,.17],[0,.06,.24],[.26,0,.16],[.1,-.03,.18],[-.1,-.04,.17]])b.pasang('polos',bola(r*s,{sisi:14}),{x:x+i*s,y:y+j*s-r*s,z:.1,warna,bahan:{kasar:1}})}
const cerek=b=>b.pasang('cat',bubut([[0,0],[.2,0],[.25,.1],[.21,.28],[.12,.36],[0,.37]],{sisi:22}),{warna:teal}).pasang('cat',tali([[-.18,.12,0],[-.34,.2,0],[-.44,.36,0]],{r:.04,sisi:9,ruas:12}),{warna:teal}).pasang('kuningan',tali([[.1,.33,0],[.3,.35,0],[.34,.14,0],[.22,.08,0]],{r:.026,sisi:8,ruas:16})).pasang('kuningan',bola(.04,{sisi:10}),{y:.36})
const jamPasir=b=>b.pasang('kuningan',tabung(.12,.12,.03,{sisi:14})).pasang('kuningan',tabung(.12,.12,.03,{sisi:14}),{y:.37}).pasang('kaca',bubut([[.09,0],[.1,.08],[.02,.17],[.1,.26],[.09,.34]],{sisi:16}),{y:.03,bahan:{kaca:[.4,.9]}}).pasang('pasir',bubut([[0,0],[.08,0],[.07,.07],[0,.1]],{sisi:12}),{y:.03})
const jepit=(n,a,b)=>min(b,max(a,n))
/** Satu benda dengan dua letak: letak[n] saat pengaturannya n. Memindahkannya sama dengan memilih tombol set-i-n. */
const duaLetak=(K,i,n,isi,letak,o={})=>{const [x,y,z]=letak[n],g=K.benda(isi,{x,y,z,...o[n]});K.geser(g,letak.map((q,j)=>j!==n&&['set-'+i+'-'+j,...q]));return g}
/** Benda yang hanya naik turun di tiangnya. */
const naikTurun=(K,i,n,isi,[x,z],ys)=>{const g=K.benda(isi,{x,y:ys[n],z});K.geser(g,[['set-'+i+'-'+(1-n),x,ys[1-n],z]],{dari:[x,ys[n],z],ikut:q=>{g.position.y=jepit(q.y,min(...ys),max(...ys))}});return g}
/** Tuas dua takik untuk pengaturan yang tidak punya benda sendiri di meja. */
const tuasDua=(K,i,n,[x,y,z],teks)=>{
  if(!K.coba)return
  const S=[.62,-.62],di=j=>[x-.4*sin(S[j]),y+.4*cos(S[j]),z],g=K.benda(b=>b.pasang('kuningan',tabung(.03,.03,.4,{sisi:10})).pasang('mainan',bola(.085,{sisi:14}),{y:.34,warna:bata}),{x,y,z,rz:S[n]})
  K.p('kayuTua',kotak(1.02,.2,.26,{r:.03}),{x,y:y-.1,z});teks.forEach((t,j)=>K.tulis(t,{x:x+(j?.25:-.25),y,z:z+.135,tinggi:.14,warna:j===n?'#ffe9b0':'#b99b76'}))
  K.geser(g,[['set-'+i+'-'+(1-n),...di(1-n)]],{dari:di(n),ikut:q=>{g.rotation.z=jepit(-atan2(q.x-x,max(.05,q.y-y)),S[1],S[0])}})
}
const matahari=b=>b.pasang('lampu',bola(.17,{sisi:18}),{warna:'#ffd257',bahan:{terang:1.6,pancar:'#ffb02e',tanpaBayang:true}})
const panah=(p,l=.4)=>pahat([[-l,-.05],[l*.2,-.05],[l*.2,-.14],[l,0],[l*.2,.14],[l*.2,.05],[-l,.05]].map(([x,y])=>[x*p,y]),.05)

/** Papan miring dengan bel di ujungnya. Kecepatan mengikuti sudut, jarak tempuhnya sama. */
function luncur(K,{sudut=22,kubus=false,jalan=true,bahan='kayuMuda',warna,benda=bata,opsi}){
  const a=sudut*PI/180,L=1.42,x0=-.98,x1=x0+L*cos(a),h=L*sin(a)
  K.p('kayu',pahat([[x0,.03],[x1,.03],[x0,h+.03]],.6,{r:.015})).p('kayuTua',kotak(1.95,.05,.74,{r:.02}))
  K.p(bahan,kotak(L,.035,.5,{r:.01}),{x:(x0+x1)/2,y:h/2+.03,rz:-a,warna,bahan:opsi})
  for(const s of [-1,1])K.p('kayu',kotak(L,.09,.05,{r:.015}),{x:(x0+x1)/2,y:h/2+.04,z:s*.285,rz:-a})
  K.p('kuningan',tabung(.03,.03,.62,{sisi:10}),{x:.86,z:-.26,y:.04}).p('kuningan',tali([[.86,.64,-.26],[.84,.7,-.12],[.8,.62,0]],{r:.022,sisi:8,ruas:10}))
  const bel=K.benda(lonceng,{x:.8,y:.62}),r=.17
  const g=K.benda(b=>kubus?b.pasang('mainan',kotak(.32,.32,.32,{r:.05}),{y:-.16,warna:benda}):b.pasang('mainan',bola(r,{sisi:24}),{y:-r,warna:benda}).pasang('mainan',cincin(r*.995,.016,{sisi:24,ruas:6}),{y:-.016,warna:krem}))
  const di=t=>{const u=.2+t*(L-.24);g.position.set(x0+u*cos(a)+(r+.05)*sin(a),h+.03-u*sin(a)+(r+.05)*cos(a),0);g.rotation.z=kubus?-a:-a-t*L/r}
  di(0)
  const naik=K.ambil(g,[-.5,kubus?.17:r,.68],{rz:0})
  return ()=>naik().then(()=>{
    if(!jalan)return K.main(.5,(_,t)=>{g.rotation.z=-a+.05*sin(t*PI*6)*(1-t)},{ease:'rata'}).then(()=>K.kena())
    const detik=.95*sqrt(sin(23*PI/180)/sin(a))
    return K.main(detik,(_,t)=>di(t*t),{ease:'rata'}).then(()=>{
      K.kena();K.percik(.8,.4,.1,{jumlah:8,sebar:.8,naik:1.2})
      return K.main(.9,(_,t)=>{bel.rotation.z=.5*sin(t*PI*5)*(1-t);g.position.x+=0},{ease:'rata'})
    })
  })
}
/** Tetes air jatuh ke benda yang menyerap atau menahannya. */
function tetesan(K,serap,dasar){
  let y
  const g=K.benda(b=>{y=dasar(b)}),letak=K.ambil(g,[.2,0,.6],{s:.86}),noda=genangan(K,0,y-(serap?.006:0),0,.42,serap||undefined,!!serap)
  K.p('kuningan',tali([[-.8,.02,-.42],[-.8,1.15,-.42],[-.6,1.4,-.3],[-.1,1.42,-.05],[0,1.32,0]],{r:.05,sisi:10,ruas:22})).p('kuningan',tabung(.085,.06,.1,{sisi:12}),{y:1.22}).p('kuningan',tabung(.18,.15,.06,{sisi:16}),{x:-.8,z:-.42})
  return ()=>letak().then(()=>{K.hujan([[0,1.15,0]],y,{kali:4,jeda:.24});return noda.ke(serap?1:.95,1.2,{tunda:.5})})
}
const jendela=(K,{malam,berawan,hujan,jam})=>{
  K.p('kayuTua',kotak(1.5,.08,.4,{r:.02}))
  K.R.di({y:.06},b=>{
    bingkai(b,{warna:malam?'#1c2f5c':berawan?'#8fb2c4':'#6cc4ee'})
    if(malam){
      b.pasang('lampu',pahat([...Array.from({length:13},(_,i)=>{const a=-1.2+i*2.4/12;return [.2*cos(a),.2*sin(a)]}),...Array.from({length:11},(_,i)=>{const a=1.0-i*2/10;return [.05+.13*cos(a)*.6,.17*sin(a)]})],.05),{x:.32,y:.86,z:.1,rz:.4,warna:'#fff3cf',bahan:{terang:1.6,pancar:'#ffe9b0'}})
      for(let i=0;i<9;i++)b.pasang('lampu',bola(.022,{sisi:7}),{x:-.62+(i*37%11)*.11,y:.42+(i*29%13)*.055,z:.08,warna:'#ffffff',bahan:{terang:2,pancar:'#dfe9ff'}})
    }
    b.pasang('kayuMuda',kotak(1.64,.07,.16,{r:.02}),{y:-.0,z:.04})
  })
  const langit=K.benda(b=>{
    if(!malam&&(!berawan||!hujan))b.pasang('lampu',bola(.2,{sisi:20}),{x:.34,y:.68,z:.02,warna:'#ffd257',bahan:{terang:1.5,pancar:'#ffb02e',tanpaBayang:true}})
    if(berawan){awan(b,-.12,.78,1.15,hujan?'#c4d2da':'#ffffff');awan(b,.38,.62,.8,hujan?'#b3c4ce':'#f4f8fa')}
  },{y:.06})
  if(jam)K.papanNama(jam,{y:1.36,z:.02,l:.72,t:.26,tinggi:.2,bahan:'cat',warna:'#24384c',tinta:'#ffe9b0'})
  let buka=()=>Promise.resolve()
  if(K.coba){
    const t=K.benda(b=>b.pasang('kain',kotak(1.5,1.04,.03,{r:.01}),{y:-1.04,warna:'#e58a5c'}).pasang('kayu',kotak(1.58,.07,.07,{r:.02}),{y:-1.08}),{y:1.25,z:.18}),tutup=[0,.2,.18],atas=[0,1.16,.18]
    K.benda(b=>b.pasang('kuningan',cincin(.07,.02,{sisi:16}),{y:-1.17,rx:PI/2}),{},t)
    let kini;const di=y=>{kini=jepit(y,.2,1.16);t.scale.y=(1.25-kini)/1.05;langit.visible=kini>.8},e=K.geser(t,[[K.aksi,...atas]],{dari:tutup,ikut:p=>di(p.y)})
    di((K.tangan(K.aksi)?atas:tutup)[1])
    buka=()=>{const y=kini;e.dari=atas;return y>1.1?Promise.resolve():K.main(.6,k=>di(y+(atas[1]-y)*k))}
  }
  return ()=>buka().then(()=>{
    if(hujan)K.hujan([-.5,-.3,-.1,.1,.3,.5].map((x,i)=>[x,.62-.04*(i%2),.16]),.16,{kali:3,jeda:.08,detik:.45,jari:.032})
    return K.main(.7,(_,t)=>{K.ke.children[0]&&(K.ke.rotation.z=.03*sin(t*PI*4)*(1-t))},{ease:'rata'})
  })
}
const kartu=(K,teks,warna,isi)=>{
  K.p('kayuTua',K.coba&&isi?kotak(1.36,.1,1.12,{r:.03}):kotak(1.36,.1,.72,{r:.03}),K.coba&&isi?{z:.2}:{}).p('kayu',kotak(1.28,1.24,.07,{r:.04}),{y:.08,z:-.24,rx:-.08}).p('mainan',kotak(1.14,1.1,.02,{r:.02}),{y:.15,z:-.2,rx:-.08,warna,bahan:{kasar:1.2}})
  K.tulis(teks,{y:1.04,z:-.235,rx:-.08,tinggi:.27,maks:1.04,warna:'#1e2f42'})
  if(!isi)return ()=>Promise.resolve()
  const g=K.benda(isi,{y:.1,z:.08,s:.92}),letak=K.ambil(g,[.4,.1,.48],{s:.6})
  g.visible=!!K.coba
  return ()=>letak().then(()=>{g.visible=true;return K.main(.6,k=>g.scale.setScalar(K.coba?.92*(.8+.2*k):max(.001,.92*k)),{ease:'lenting'})})
}
const petakUji=(K,n,{basah,terang,bibit})=>{
  K.p('kayu',kotak(2.5,.2,1.1,{r:.04})).p('pasir',kotak(2.34,.05,.94,{r:.01}),{y:.17,warna:basah?'#6b4630':'#c89a68'})
  for(let i=1;i<5;i++)K.p('kayuMuda',kotak(.03,.07,.94,{r:.005}),{x:-1.17+i*.468,y:.17})
  K.p('kayuMuda',kotak(2.34,.07,.03,{r:.005}),{y:.17})
  if(K.coba){
    duaLetak(K,1,+!!terang,b=>lampuMeja(b,0,terang),[[-1.6,0,.42],[-.72,0,-.82]])
    duaLetak(K,0,+!!basah,cerek,[[1.62,0,.5],[.95,.56,-.2]],[{},{rz:.5}])
  }else K.R.di({x:-1.55,z:-.15},b=>lampuMeja(b,0,terang))
  if(terang)K.pendar(-.5,.24,0,1.2,{warna:'#ffd98a',kuat:.5})
  // Kecambah: batang muda yang membungkuk sedikit dengan dua daun lembaga. Tiap batang menghadap arah lain.
  const g=Array.from({length:10},(_,i)=>K.benda(b=>{
    const l=.05*cos(i*1.7),t=.27+.05*sin(i*2.3),u={angin:.28}
    b.pasang('daun',tali([[0,0,0],[l*1.6,t*.55,0],[l,t,.01]],{r:.019,sisi:7,ruas:10,lancip:.6}),{warna:'#a9cf7a',bahan:u})
    for(const s of [0,PI])b.pasang('daun',helai(.19,.06,.075,{lipat:.2}),{x:l,y:t-.005,ry:i*1.3+s,rz:.3,warna:i%2?hijau:'#74bd5e',bahan:u})
    b.pasang('daun',helai(.1,.03,.05),{x:l,y:t,ry:i*1.3+1.5,rz:.9,warna:'#8fd06f',bahan:u})
  },{x:-.936+(i%5)*.468,y:.2,z:i<5?-.24:.24}))
  g.forEach(x=>{x.visible=false})
  return ()=>Promise.all(g.slice(0,n).map((x,i)=>{x.visible=true;return K.main(.5,k=>x.scale.setScalar(max(.001,k*(bibit||1))),{ease:'lenting',tunda:i*.09})}))
}
const belum=(K,teks='Data\nbelum ada')=>{K.p('kayuTua',kotak(.12,.5,.1),{x:-.5}).p('kayuTua',kotak(.12,.5,.1),{x:.5});K.papanNama(teks,{y:.42,l:1.7,t:.72,tinggi:.25});return ()=>Promise.resolve()}
const hijauan=(b,x,y,ry,s=1,w=hijau)=>b.di({x,y,ry,s},q=>q.pasang('daun',helai(.34,.095,.1),{rz:.25,warna:w}))
const hewani={
  // Akar tunggang dengan cabang yang makin halus, tampak karena tanahnya dipotong di depan.
  akar:b=>{
    b.pasang('pasir',kotak(.86,.56,.2,{r:.03}),{z:-.06,warna:'#7a5238'}).pasang('rumput',kotak(.86,.05,.22,{r:.015}),{y:.55,z:-.05})
    b.pasang('kayuMuda',tali([[0,.58,.05],[.03,.4,.07],[-.03,.2,.07],[.01,.05,.06]],{r:.042,sisi:8,ruas:18,lancip:.2}),{warna:'#f0dcb4'})
    for(const [y,k,l] of [[.47,1,.3],[.43,-1,.33],[.33,1,.26],[.28,-1,.24],[.19,1,.17],[.15,-1,.15]])b.pasang('kayuMuda',tali([[0,y,.06],[k*l*.5,y-.05,.075],[k*l,y-.15,.06]],{r:.02,sisi:6,ruas:10,lancip:.25}),{warna:'#ead2a4'})
    b.pasang('daun',tali([[0,.58,.03],[.01,.72,.03],[-.01,.86,.02]],{r:.032,sisi:7,ruas:8,lancip:.6}),{warna:'#6aa84f'});hijauan(b,0,.78,.3,.7);hijauan(b,0,.72,2.9,.7,'#74bd5e')
  },
  batang:b=>{
    b.pasang('kayuTua',bola(.24,{sisi:16,pipih:.35}),{warna:'#7a4f30'}).pasang('daun',tali([[0,.1,0],[.05,.32,.01],[-.03,.58,0],[.02,.84,0]],{r:.052,sisi:10,ruas:20,lancip:.55}),{warna:'#6aa84f'})
    for(const [y,a,s] of [[.3,.1,1],[.44,3.2,1],[.6,.5,.85],[.72,2.8,.75],[.83,1.4,.55]])hijauan(b,0,y,a,s,y>.5?'#74bd5e':hijau)
  },
  daun:b=>{
    b.pasang('daun',helai(.86,.27,.16,{lipat:.16,ruas:14}),{x:-.36,y:.24,rx:.75,rz:.2,warna:hijau}).pasang('daun',tali([[-.5,.12,.06],[-.36,.24,0],[0,.43,0],[.44,.42,0]],{r:.016,sisi:6,ruas:16,lancip:.4}),{warna:'#a9d88c'})
    for(const k of [-1,1])for(const t of [.22,.4,.58])b.di({x:-.36,y:.24,rx:.75,rz:.2},q=>q.pasang('daun',tali([[.86*t,.155*sin(t*PI*.82)+.008,0],[.86*t+.1,.155*sin(t*PI*.82)+.035,k*.13]],{r:.007,sisi:5,ruas:4}),{warna:'#a9d88c'}))
  },
  bunga:b=>{
    b.pasang('daun',tali([[0,0,0],[.05,.2,0],[.01,.5,.02]],{r:.03,sisi:8,ruas:14,lancip:.7}),{warna:'#5b9a48'});hijauan(b,.03,.16,.2,.8);hijauan(b,.03,.22,2.9,.75,'#74bd5e')
    b.di({x:.01,y:.56,z:.03,rx:1.15},q=>{for(let i=0;i<8;i++)q.pasang('daun',helai(.26,.085,.05,{lipat:.2}),{x:.05*cos(TAU*i/8),z:-.05*sin(TAU*i/8),ry:TAU*i/8,rz:.14,warna:i%2?'#f58fae':'#f2779a',bahan:{tembus:'#7a3c50'}});q.pasang('mainan',bola(.085,{sisi:16,pipih:.55}),{warna:kuning})})
  },
  mobil:b=>{b.pasang('mainan',kotak(.72,.2,.36,{r:.06}),{y:.1,warna:bata}).pasang('mainan',kotak(.4,.2,.32,{r:.07}),{y:.27,warna:krem});for(const x of [-.22,.22])for(const z of [-.18,.18])b.pasang('karet',tabung(.1,.1,.07,{sisi:16}),{x,y:.1,z:z-Math.sign(z)*.035+.035*Math.sign(z),rx:PI/2})},
  benih:b=>{b.pasang('kertas',kotak(.5,.5,.16,{r:.05}),{warna:'#e7c98f'}).pasang('kertas',kotak(.52,.1,.18,{r:.03}),{y:.46,warna:'#c99a5a'}).pasang('kain',cincin(.09,.02,{sisi:14}),{y:.24,z:.09,rx:PI/2,warna:hijau})},
  batu:b=>b.pasang('batu',batu(.27,{biji:5}))}

const M1={w:1}
export const alat={
  roll:{w:1,bangun:(K,[a])=>luncur(K,{kubus:!!a,jalan:!a,benda:a?teal:bata})},
  ramp:{w:1,bangun:(K,[a])=>luncur(K,{sudut:a?23:12})},
  slide:{w:1,bangun:(K,[a])=>luncur(K,{sudut:23,kubus:true,jalan:!!a,bahan:a?'es':'pasir',warna:a?undefined:'#c49a62',benda:a?ungu:teal})},
  lightbox:{w:1.65,bangun(K,[a],v,r){
    K.R.di({ry:.12},b=>krat(b,{s:.82,l:.9,t:.72,d:.8}))
    const k=K.benda(b=>b.pasang('mainan',tabung(.2,.2,.07,{sisi:24}),{warna:kuning}).pasang('mainan',cincin(.17,.028,{sisi:24}),{y:.05,warna:kuning}),{x:.72,z:.5,rx:.35})
    for(const [x,z] of [[-.05,-.05],[.05,-.05],[-.05,.05],[.05,.05]])K.benda(b=>b.pasang('mainan',tabung(.022,.022,.02,{sisi:8}),{warna:tua}),{x,y:.072,z},k)
    const lampu=K.benda(b=>lampuMeja(b)),gelap=new Mesh(pahat([[.28,-.4],[1.7,-.95],[1.7,.95],[.28,.45]],.012,{rebah:true,r:0}),K.M.bahan('kaca',{warna:'#101a2c',kaca:[.62,.62],kasar:1}))
    const terang=K.pendar(0,.03,.2,1.25,{warna:'#ffdf9a',kuat:.9})
    K.ke.add(gelap)
    const di=n=>{const x=-1.3+2.6*n;lampu.position.set(x,0,.02+.78*sin(n*PI));terang.position.set(x*.78,.03,.2+.5*sin(n*PI));gelap.rotation.y=n>.5?PI:0;gelap.position.y=.02;gelap.visible=abs(n-.5)>.45;k.children.forEach(m=>{if(m.isMesh)m.visible=true})}
    di(K.tangan('set-0-'+a)?a:K.sebelum?.[0]??a)
    K.geser(lampu,[0,1].map(j=>[['set-0-'+j,'test'],-1.3+2.6*j,0,.02]),{dari:[-1.3+2.6*a,0,.02],ikut:q=>di(jepit((q.x+1.3)/2.6,0,1))})
    const tutup=new Mesh(tabung(.24,.24,.12,{sisi:24}),K.M.bahan('kaca',{warna:'#0e1828',kaca:[.72,.72],kasar:1}))
    tutup.position.set(.72,.02,.5);tutup.renderOrder=6;tutup.visible=!a;K.ke.add(tutup)
    if(K.sebelum&&K.sebelum[0]!==a&&!K.tangan('set-0-'+a))K.main(.7,k=>di(a?k:1-k))
    return ()=>a?K.main(.7,(_,t)=>{k.position.y=.18*sin(t*PI)},{ease:'rata'}):K.main(.3,()=>{})
  }},
  lock:{w:.9,bangun(K,[a]){
    if(a){K.R.di({s:1.25,y:.02},b=>lampuMeja(b));return ()=>K.main(.2,()=>{})}
    K.p('kayuTua',kotak(1,.1,.5,{r:.03}))
    const g=K.benda(b=>{b.pasang('mainan',tabung(.44,.44,.12,{sisi:34}),{rx:PI/2,z:-.06,warna:teal}).pasang('mainan',cincin(.38,.05,{sisi:34}),{rx:PI/2,z:.05,warna:teal});for(const [x,y] of [[-.11,-.11],[.11,-.11],[-.11,.11],[.11,.11]])b.pasang('mainan',tabung(.05,.05,.03,{sisi:12}),{x,y,z:.05,rx:PI/2,warna:'#0f3440'})},{y:.56})
    return ()=>K.main(.6,(_,t)=>{g.rotation.z=.3*sin(t*PI*4)*(1-t)},{ease:'rata'})
  }},
  ribbon:{w:.9,bangun(K,[a]){
    const n=a?7:4,h=.17
    K.p('kayuTua',kotak(1.2,.1,.6,{r:.03})).p('kayuMuda',kotak(.34,1.42,.08,{r:.02}),{x:-.28,y:.08})
    for(let i=0;i<=8;i++)K.p('mainan',kotak(i%2?.1:.18,.018,.02,{r:0}),{x:-.2,y:.1+i*h-.009,z:.045,warna:tua})
    for(const i of [2,4,6,8])K.tulis(i,{x:-.37,y:.1+i*h,z:.05,tinggi:.12})
    const pita=K.benda(b=>{for(let i=0;i<n;i++)b.pasang('kain',kotak(.36,h-.012,.09,{r:.02}),{y:i*h,warna:a?teal:'#ef8b3b'})},{x:.2,y:.1}),letak=K.ambil(pita,[.66,0,.5],{s:.8})
    return ()=>letak().then(()=>K.main(.7,k=>{pita.scale.y=K.coba?.8+.2*k:max(.001,k)},{ease:'lenting'}))
  }},
  damp:{w:1,bangun:(K,[a])=>tetesan(K,a?'':'#b14a3b',b=>{
    if(a){b.pasang('perak',kotak(1.35,.07,.82,{r:.03}),{y:.1});b.pasang('kayuTua',kotak(1,.1,.5,{r:.02}));return .17}
    for(let i=0;i<3;i++)b.pasang('kain',kotak(1.3-i*.08,.07,.8-i*.05,{r:.034}),{y:.02+i*.062,x:i%2*.03,warna:['#d9604d','#ea7561','#f08b74'][i]})
    return .205})},
  drop:{w:1,bangun:(K,[a])=>tetesan(K,a?'':'#c98c17',b=>{
    if(a){b.pasang('cat',kotak(1.4,.08,.9,{r:.03}),{warna:teal});for(const [x,z,l,d] of [[0,-.42,1.4,.06],[0,.42,1.4,.06],[-.68,0,.06,.9],[.68,0,.06,.9]])b.pasang('cat',kotak(l,.16,d,{r:.02}),{x,z,warna:teal});return .085}
    b.pasang('mainan',kotak(1.15,.34,.72,{r:.08,ruas:2}),{warna:'#f4c33f',bahan:{kasar:1.4}})
    for(let i=0;i<14;i++)b.pasang('mainan',bola(.045,{sisi:8}),{x:-.45+(i%7)*.15,y:.05+(i%3)*.09,z:.335,warna:'#d99a22'})
    return .335})},
  squeeze:{w:.9,bangun(K,[a]){
    const s=K.benda(b=>b.pasang('mainan',kotak(.8,.3,.5,{r:.08,ruas:2}),{warna:'#f4c33f',bahan:{kasar:1.4}}),{y:1.05})
    const w=a?null:gelas(K,{r:.36,t:.62,isi:.08}),t=a?genangan(K,0,.05,0,.72):null
    if(a)K.p('kayuTua',kotak(1.5,.05,.9,{r:.02}))
    return ()=>{
      K.main(1.2,(_,k)=>{s.scale.set(1-.25*sin(k*PI),1+.12*sin(k*PI),1)},{ease:'rata'})
      K.hujan([[-.12,1,0],[.1,1,.05]],a?.06:.2,{kali:4,jeda:.12})
      return a?t.ke(1,1.1,{tunda:.4}):w.ke(.62,1.1,{tunda:.4})
    }
  }},
  window:{w:.92,bangun:(K,[a])=>jendela(K,{malam:!!a,jam:a?'20.00':'07.00'})},
  cloud:{w:.92,bangun:(K,[a])=>jendela(K,{malam:!!a,berawan:!a,jam:a?'20.00':'07.00'})},
  weather:{w:.92,bangun:(K,[a])=>jendela(K,{berawan:a<2,hujan:a===1,jam:['07.00','12.00','16.00','12.00'][a]})},
  direction:{w:1.05,bangun:(K,[a])=>alat.gutter.bangun(K,[a*2,1],0,0,.62)},
  gutter:{w:1.65,bangun(K,[a,b],v,r,kecil=1){
    const s=kecil,L=1.15*s,miring=(a-1)*-.2,g=K.benda(q=>q.pasang('tembaga',bubut([[.19,-L],[.21,-L],[.21,L],[.19,L]],{sisi:16,mulai:PI,busur:PI}),{rz:PI/2,bahan:{sisi:2}}),{y:1.02,rz:K.sebelum&&!K.tangan('set-0-'+a)?(K.sebelum[0]-1)*-.2:miring})
    K.geser(g,[0,1,2].map(j=>j!==a&&['set-0-'+j,L,1.02-.32*(j-1),0]),{dari:[L,1.02-.32*(a-1),0],jungkit:true,ikut:q=>{g.rotation.z=jepit((q.y-1.02)/.32,-1,1)*.2}})
    K.p('kayu',tabung(.07,.06,1,{sisi:12}),{z:-.26}).p('kayuTua',tabung(.24,.18,.08,{sisi:16}),{z:-.26}).p('kuningan',bola(.07,{sisi:12}),{y:.92,z:-.26})
    K.p('kuningan',tali([[-.62*s,.02,-.5],[-.62*s,1.6,-.5],[-.5*s,1.92,-.38],[-.1,1.95,-.12],[0,1.8,0]],{r:.05,sisi:10,ruas:26})).p('kuningan',tabung(.16,.13,.06,{sisi:16}),{x:-.62*s,z:-.5}).p('kuningan',tabung(.08,.06,.1,{sisi:12}),{y:1.7})
    if(K.sebelum&&!K.tangan('set-0-'+a))K.main(.45,k=>{g.rotation.z=(K.sebelum[0]-1)*-.2*(1-k)+miring*k})
    const xc=(b?1:-1)*1.28*s,cangkir=gelas(K,{x:xc,r:.27,t:.5,isi:.02}),k=new Group(),kertas=q=>surat(q)
    K.ke.add(k);k.position.set(-xc,.0,0)
    const kering=K.benda(kertas,{},k),basah=K.benda(q=>surat(q,{},true),{},k);basah.visible=false
    K.geser(cangkir.g,[[-1.28*s,0],[1.28*s,1]].map(([x,j])=>j!==b&&['set-1-'+j,x,0,0]),{dari:[xc,0,0],ikut:q=>{const x=jepit(q.x,-1.28*s,1.28*s);cangkir.g.position.set(x,q.y>.05?.12:0,0);k.position.x=-x}})
    const noda=genangan(K,-xc,.01,0,.45)
    return ()=>{
      const arah=a-1
      if(!arah){const q=genangan(K,0,.99,0,.3);K.hujan([[0,1.66,0]],1,{kali:4,jeda:.2});return q.ke(1,1,{tunda:.4})}
      const b1=K.M.bahan('kaca',{warna:'#5cc3f2',kaca:[.85,.95]})
      if(!K.cepat)for(let i=0;i<7;i++){
        const m=new Mesh(bola(.07,{sisi:10}),b1);m.visible=false;K.ke.add(m)
        K.main(1.15,(_,t)=>{
          m.visible=t<1
          const A=.22,B=.72,x=arah*L,ry=1.02-L*.2*.98+.0
          if(t<A)m.position.set(0,1.66-(.62)*(t/A)**2,0)
          else if(t<B){const u=((t-A)/(B-A))**1.4;m.position.set(x*u,1.0-(1.0-ry+.0)*u,0)}
          else{const u=(t-B)/(1-B);m.position.set(x+arah*.13*s*u,ry-(ry-.1)*u*u,0)}
        },{ease:'rata',tunda:i*.16})
      }
      if((arah>0)===!!b)return cangkir.ke(.68,1.1,{tunda:.9})
      return noda.ke(1,.9,{tunda:.9}).then(()=>{kering.visible=false;basah.visible=true})
    }
  }},
  sort:{w:.9,bangun:(K,[a])=>angkat(K,a,a===0,.32)},
  magnet:{w:1,bangun:(K,[a,b])=>{K.papanNama(b?'10 mm':'2 mm',{x:.62,y:.72,z:-.12,l:.7,t:.28,tinggi:.18});return angkat(K,a,!a&&!b,b?.52:.3,b)}},
  supply:{w:.85,bangun:(K,[a])=>kartu(K,a?'Usus halus':'Akar',a?'#ffe7b0':'#cfeadf',a?b=>b.pasang('mainan',tali(Array.from({length:15},(_,i)=>{const j=Math.floor(i/3);return [(j%2?-1:1)*[-.24,0,.24][i%3],.08+j*.14,.05]}),{r:.05,sisi:9,ruas:90}),{warna:'#ef9b8a'}).pasang('mainan',bola(.06,{sisi:10}),{x:.34,y:.2,z:.08,warna:kuning}):hewani.akar)},
  plant:{w:.85,bangun:(K,[a])=>kartu(K,['Akar','Batang','Daun','Bunga'][a],['#f3dcc0','#d7ecd0','#cfeadf','#ffe1d6'][a],[hewani.akar,hewani.batang,hewani.daun,hewani.bunga][a])},
  life:{w:.85,bangun:(K,[a])=>kartu(K,['Mobil','Benih','Batu'][a],['#ffe1d6','#d7ecd0','#e2e7ea'][a],[hewani.mobil,hewani.benih,hewani.batu][a])},
  cover:{w:1,wc:1.35,bangun(K,[a,b],v,recolor){
    const lembar=j=>q=>q.pasang(['kain','kertas','mainan'][j],kotak(1.7,[.05,.018,.045][j],.96,{r:j===1?.004:.02}),{warna:kain[(j+(recolor?1:0))%3],bahan:j===2?{kasar:.18}:{kasar:1}})
    ;[0,1,2].filter(j=>j!==a).forEach((j,i)=>K.cadang('set-0-'+j,lembar(j),[-1.12,.02+i*.0,i?.42:-.12],[0,.68,0],{s:.36,ry:.2}))
    if(K.coba)for(const j of [0,1]){
      const c=gelas(K,{x:j?1.08:1.2,z:j?.46:-.42,r:j?.17:.13,t:j?.34:.24,isi:.8})
      K.tulis(j?6:3,{y:.06,z:j?.18:.14,tinggi:.15,warna:tua},c.g)
      K.geser(c.g,[[['set-1-'+j,'test'],0,1.2,.1]])
    }
    const w=kain[(a+(recolor?1:0))%3],n=b?6:3,k=new Group();K.ke.add(k)
    K.p('kayuTua',kotak(1.5,.08,.9,{r:.03}))
    const kering=K.benda(q=>surat(q,{y:0}),{y:.08,s:1.3},k),basah=K.benda(q=>surat(q,{y:0},true),{y:.08,s:1.3},k);basah.visible=false
    for(const x of [-.78,.78])for(const z of [-.4,.4])K.p('kuningan',tabung(.025,.025,.62,{sisi:8}),{x,z,y:.06})
    if(a===0)K.p('kain',kotak(1.7,.05,.96,{r:.02}),{y:.66,warna:w}).p('kain',kotak(1.7,.16,.03,{r:.012}),{y:.54,z:.48,warna:w})
    else if(a===1)K.p('kertas',kotak(1.7,.018,.96,{r:.004}),{y:.67,warna:w,bahan:{kasar:1}})
    else K.p('mainan',kotak(1.7,.045,.96,{r:.02}),{y:.66,warna:w,bahan:{kasar:.18}}).p('kuningan',kotak(1.74,.03,.03,{r:.01}),{y:.65,z:.49})
    const noda=genangan(K,0,a===2?.7:a?.684:.704,0,.62,a===2?'#5cc3f2':['#a63a29','#1d6f70','#6547a6'][(a+(recolor?1:0))%3],a!==2),kena=a===1||(!a&&b)
    return ()=>{
      const x=i=>(b?-.62:-.3)+i*(b?.25:.3)
      K.hujan(Array.from({length:n},(_,i)=>[x(i),1.75,(i%2)*.24-.12]),kena?.14:.72,{jeda:.15,jari:.06})
      return noda.ke(a===2?.45:.9,.9,{tunda:.5}).then(()=>{if(kena){kering.visible=false;basah.visible=true}})
    }
  }},
  roof:{w:1.75,bangun(K,[a,b]){
    const u=.15,d=b?1:a?2:3
    K.p('kayuMuda',kotak(3.1,.92,.05,{r:.02}),{y:.42,z:-.42,warna:'#fff6df'})
    for(let i=0;i<5;i++)K.p('mainan',kotak(3.02,.016,.02,{r:0}),{y:1.13-i*u,z:-.39,warna:i?'#9fb9bd':teal})
    for(const x of [-1.5,1.5])K.p('cat',kotak(.2,1.1,.5,{r:.04}),{x,warna:teal})
    if(b||K.coba){const [x,y,z]=b?[0,0,0]:[.45,.09,.78],g=K.benda(q=>q.pasang('cat',kotak(.16,1.1,.4,{r:.04}),{warna:kuning}),{x,y,z,rz:b?0:PI/2});K.geser(g,[b?['set-1-0',0,.09,.95]:['set-1-1',0,0,0]],{penuh:{s:1,q:tegakLurus}})}
    const f=t=>b?u*sin(abs(t)*PI):u*d*(1-t*t),beam=bilah(K,{l:3.1,d:.42,t:.07,y:1.11})
    const beban=(a?[-.5,.5]:[-.17,.17]).map(t=>({t,g:K.benda(q=>q.pasang('kuningan',tabung(.17,.15,.28,{sisi:20})).pasang('kuningan',cincin(.07,.018,{sisi:14}),{y:.3,rx:PI/2}),{x:t*1.55,y:1.6})}))
    beban.forEach(({g},i)=>{const k=i?1:-1;K.geser(g,[['set-0-'+(1-a),k*(a?.26:.78),1.6,0]],{dari:[k*(a?.78:.26),1.6,0],ikut:q=>beban.forEach(({g},j)=>{g.position.x=(j?1:-1)*jepit(k*q.x,.2,1.2)})})})
    beam(()=>0)
    return ()=>{
      K.main(.35,k=>beban.forEach(({g})=>{g.position.y=1.6-.42*k}),{ease:'masuk'})
      return K.main(.8,k=>{beam(t=>f(t)*k);beban.forEach(({t,g})=>{g.position.y=1.18-f(t)*k})},{tunda:.35,ease:'lenting'})
    }
  }},
  seed:{w:1.55,wc:1.85,bangun:(K,[a,b])=>petakUji(K,a?8:0,{basah:a,terang:b,bibit:.7})},
  leaves:{w:1.55,wc:1.85,bangun:(K,[a,b])=>{
    const f=petakUji(K,a?b?3:1:0,{basah:a,terang:b,bibit:1.15}),papan=a?null:K.papanNama('Data belum ada',{y:.55,z:-.7,l:1.8,t:.4,tinggi:.24})
    if(papan)papan.visible=false
    return ()=>{if(papan)papan.visible=true;return f()}
  }},
  bend:{w:1,bangun(K,[a]){
    for(const x of [-.78,.78])K.p('kayu',kotak(.26,.5,.7,{r:.04}),{x})
    const b=bilah(K,{l:1.8,d:.56,t:a===1?.09:.035,y:.51,bahan:a===0?'kaca':a===1?'perak':'kertas',warna:a===0?'#bfeaf5':undefined,opsi:a===0?{kaca:[.45,.85]}:undefined})
    const w=K.benda(q=>q.pasang('kuningan',tabung(.15,.13,.24,{sisi:18})).pasang('kuningan',cincin(.06,.016,{sisi:12}),{y:.26,rx:PI/2}),{y:1.25}),lekuk=a===1?.015:.3,letak=K.ambil(w,[.15,0,.62])
    const noda=genangan(K,0,a===2?.02:.53,0,.34);b(()=>0)
    return ()=>letak().then(()=>K.main(.4,k=>{w.position.y=1.25-.7*k},{ease:'masuk'})).then(()=>K.main(.45,k=>{b(t=>lekuk*k*(1-t*t));w.position.y=.55-lekuk*k})).then(()=>K.main(.5,k=>{w.position.y=.55-lekuk+(.75+lekuk)*k;if(a<2)b(t=>lekuk*(1-k)*(1-t*t))}))
      .then(()=>{w.visible=false;K.hujan([[0,1.5,0]],a===2?.05:.56,{kali:3,jeda:.18});return noda.ke(1,.7,{tunda:.4})})
  }},
  shelter:{w:1.6,wc:1.85,bangun(K,[a,b,c,d]){
    for(const x of [-1.3,1.3])K.p('kayu',kotak(.14,1.05,.8,{r:.03}),{x})
    if(b||K.coba){const g=K.benda(q=>q.pasang('kayu',kotak(.12,1.05,.6,{r:.03}),{warna:'#a5703c'}),b?{}:{x:.5,y:.07,z:.92,rz:PI/2});K.geser(g,[b?['set-1-0',0,.07,.92]:['set-1-1',0,0,0]],{penuh:{s:1,q:tegakLurus}})}
    K.cadang('set-0-'+(1-a),q=>q.pasang(a?'kaca':'perak',kotak(2.86,.05,.95,{r:.01}),a?{warna:'#bfeaf5',bahan:{kaca:[.42,.85]}}:{}),[-1.15,.02,.92],[0,1.06,0],{s:.34})
    const lebar=2.86,atap=bilah(K,{l:lebar,d:.95,t:.05,y:1.06,bahan:a?'perak':'kaca',warna:a?undefined:'#bfeaf5',opsi:a?undefined:{kaca:[.42,.85]}})
    atap(()=>0)
    if(a){
      const papan=K.ke.children.filter(x=>abs(x.position.y-1.06)<.01).map(g=>[g,g.position.x]),buka=n=>papan.forEach(([g,x])=>{g.position.x=x*(1-.5*n)+.95*n})
      buka(d)
      if(K.coba){const G=K.benda(q=>q.pasang('mainan',bola(.09,{sisi:14}),{warna:bata}).pasang('kuningan',tabung(.03,.03,.1,{sisi:10}),{y:-.05}),{x:d?.3:-1.2,y:1.12,z:.4});K.geser(G,[['set-3-'+(1-d),d?-1.2:.3,1.12,.4]],{dari:[d?.3:-1.2,1.12,.4],ikut:q=>{const x=jepit(q.x,-1.2,.3);G.position.x=x;buka((x+1.2)/1.5)}})}
    }
    for(const [x,w] of [[-.65,bata],[.65,kuning]])K.p('cat',kotak(.85,.1,.6,{r:.03}),{x,y:.02,warna:w}).p('pasir',kotak(.74,.04,.5,{r:.01}),{x,y:.1,warna:'#8a5a3c'})
    if(c||K.coba)duaLetak(K,2,c,matahari,[[1.55,.02,.8],[-1.2,1.5,-.4]]);if(!c)awanan(K)
    return async ()=>{
      const lendut=!a&&!b?.24:0
      if(lendut)K.main(.6,k=>atap(t=>lendut*k*(1-t*t)))
      if(!c){
        const buka=a&&d
        K.hujan([-1,-.6,-.2,.2,.6,1].map((x,i)=>[x,1.75,(i%2)*.3-.1]),i=>buka&&i<2?.16:1.12,{kali:3,jeda:.07})
        if(buka)await genangan(K,-.65,.14,0,.34).ke(1,.9,{tunda:.5})
        return K.main(.4,()=>{})
      }
      if(!a||d)for(const x of a?[-.65]:[-.65,.65]){const p=new Mesh(tabung(.36,.2,.9,{sisi:20,r:0}),K.M.pendar({warna:'#ffe29a',kuat:.5,pola:'kerucut'}));p.rotation.z=.3;p.position.set(x-.2,.16,0);K.ke.add(p)}
      return K.main(.5,()=>{})
    }
  }},
  soil:{w:.95,bangun:(K,[a])=>resap(K,a,{lolos:a?.2:.62,sisa:a?.62:.12})},
  rock:{w:1.1,wc:1.55,bangun:(K,[a,b])=>{K.papanNama(b?'2 menit':'1 menit',{x:.92,y:.05,z:-.02,l:.72,t:.28,tinggi:.17});if(K.coba){K.R.di({x:.8,z:.42},jamPasir);duaLetak(K,1,b,jamPasir,[[1.5,0,.62],[1.08,0,.42]])}
    K.cadang('set-0-'+(1-a),q=>q.pasang('batu',kotak(.92,.5,.66,{r:.08}),{warna:a?'#c9b79a':'#5b6470',bahan:{kasar:a?1.3:.6}}),[-1.15,0,.5],[0,.12,0],{s:.5})
    return resap(K,a,{batuan:true,sisa:1-.105*(a?1:4)*(b?2:1),lolos:0})}},
  share:{w:1.4,bangun(K,[a]){
    const r=[a,4-a].map((n,i)=>{const x=i?.72:-.72,p=K.sebelum?(i?4-K.sebelum[0]:K.sebelum[0]):0;K.papanNama(i?'B':'A',{x,z:.52,l:.36,t:.3,tinggi:.24,rx:-.2});for(let j=1;j<5;j++)K.p('mainan',kotak(.12,.014,.02,{r:0}),{x:x+.36,y:.05+j*.215,z:.24,warna:tua});return {n,g:gelas(K,{x,r:.44,t:1,isi:p*.235})}})
    r.forEach(({n,g})=>g.ke(n*.235,.6))
    const w=K.coba&&K.benda(q=>q.pasang('kuningan',kacaGelas(.17,.2),{bahan:{sisi:2}}).pasang('kuningan',tali([[.16,.17,0],[.3,.2,0],[.46,.34,0]],{r:.024,sisi:8,ruas:12})).pasang('kaca',tabung(.14,.14,.02,{sisi:18}),{y:.14,warna:'#2ea6ee',bahan:{kaca:[.88,.95]}}),{y:.02,z:.62})
    if(w)K.geser(w,[a<4&&['set-0-'+(a+1),-.72,1.02,.1],a>0&&['set-0-'+(a-1),.72,1.02,.1]])
    return ()=>K.main(.5,()=>{})
  }},
  pole:{w:1.05,bangun(K,[a]){
    K.p('kayu',kotak(2.1,.07,.5,{r:.02})).p('kuningan',kotak(2,.03,.05,{r:.01}),{y:.06,z:-.12}).p('kuningan',kotak(2,.03,.05,{r:.01}),{y:.06,z:.12})
    const batang=(kiri,kanan)=>b=>b.pasang('mainan',kotak(.36,.26,.3,{r:.03}),{x:-.18,warna:kiri==='U'?bata:laut}).pasang('mainan',kotak(.36,.26,.3,{r:.03}),{x:.18,warna:kanan==='U'?bata:laut})
    const A=K.benda(batang('S','U'),{x:-.56,y:.1}),B=K.benda(batang(a?'S':'U',a?'U':'S'),{x:.56,y:.1})
    for(const [g,x,t] of [[A,-.18,'S'],[A,.18,'U'],[B,-.18,a?'S':'U'],[B,.18,a?'U':'S']])K.tulis(t,{x,y:.13,z:.155,tinggi:.2,warna:'#ffffff'},g)
    const letak=K.ambil(B,[.5,0,.68])
    const p=[K.benda(b=>b.pasang('kuningan',panah(a?1:-1,.2)),{x:-.5,y:.72}),K.benda(b=>b.pasang('kuningan',panah(a?-1:1,.2)),{x:.5,y:.72})];p.forEach(x=>{x.visible=false})
    return ()=>letak().then(()=>{p.forEach(x=>{x.visible=true});return K.main(.6,k=>{const s=a?-.19:.13;A.position.x=-.56-s*k;B.position.x=.56+s*k},{ease:a?'masuk':'keluar'})})
  }},
  beam:{w:1.75,wc:1.9,bangun(K,[a,b,c,d]){
    // Atas dan bawah benar-benar bertingkat, supaya arah berkasnya terbaca dari depan.
    const Y=n=>n?.32:1.02,y=Y(a)
    K.p('kayuTua',kotak(3.4,.08,.7,{r:.03}))
    for(const x of [-1.5,-.72,1.48])K.p('kuningan',tabung(.03,.03,1.35,{sisi:8}),{x,z:-.14,y:.06})
    naikTurun(K,0,a,q=>q.pasang('mainan',kotak(.44,.3,.34,{r:.06}),{y:-.15,warna:kuning}).pasang('lampu',tabung(.09,.09,.05,{sisi:16}),{x:.25,rz:PI/2,bahan:{terang:2.4}}),[-1.45,0],[Y(0),Y(1)])
    naikTurun(K,1,b,q=>q.pasang('mainan',kotak(.2,.42,.42,{r:.03}),{y:-.21,warna:bata}),[-.72,0],[Y(0),Y(1)])
    naikTurun(K,2,c,q=>q.pasang('kayuMuda',kotak(.07,.52,.5,{r:.02}),{x:.04,y:-.26}).pasang('kertas',kotak(.02,.42,.4,{r:.01}),{y:-.21}),[1.42,0],[Y(0),Y(1)])
    K.p('besi',kotak(.36,.12,.3,{r:.03}),{x:.35,y:1.62}).p('kuningan',tabung(.03,.03,1.62,{sisi:8}),{x:.35,z:-.3,y:.06})
    if(d||K.coba){
      // Cermin rebah di meja sampai dipasang di jalur berkas. Kenop di ujungnya memutar kemiringannya.
      const arah=j=>(j===1?1:-1)*PI/4,rebah=[.35,.03,.78],m=K.benda(q=>q.pasang('perak',kotak(.62,.05,.34,{r:.01}),{y:-.02,bahan:{kasar:.25}}),d?{x:.35,y,rz:arah(d)}:{x:rebah[0],y:rebah[1],z:rebah[2]})
      K.geser(m,[d?['set-3-0',...rebah]:['set-3-1',.35,y,0]],d?{penuh:{s:1,q:tegakLurus}}:{penuh:{s:1,q:new Quaternion().setFromEuler(new Euler(0,0,arah(1)))}})
      if(d&&K.coba){
        const u=j=>[.35+.4*cos(arah(j)),y+.4*sin(arah(j)),.1],[X,Y1,Z]=u(d),e=K.benda(q=>q.pasang('mainan',bola(.085,{sisi:14}),{y:-.08,warna:teal}),{x:X,y:Y1,z:Z})
        K.geser(e,[['set-3-'+(3-d),...u(3-d)]],{dari:u(d),ikut:q=>{const t=jepit(atan2(q.y-y,max(.05,q.x-.35)),-PI/4,PI/4);m.rotation.z=t;e.position.set(.35+.4*cos(t),y+.4*sin(t),.1)}})
      }
    }
    const sensor=K.benda(q=>q.pasang(light([a,b,c,d]).includes('aktif')?'lampu':'lampuMati',bola(.07,{sisi:12})),{x:.35,y:1.5});sensor.children[0].visible=true;sensor.visible=false
    return ()=>{
      const s=new Mesh(tabung(.032,.032,1,{sisi:10,r:0}),K.M.bahan('lampu',{warna:'#ffd35c',pancar:'#ffb21e',terang:2.6})),k=s.clone()
      K.ke.add(s,k);k.visible=false;s.rotation.z=-PI/2
      const akhir=a===b?-.83:d?.35:1.42
      s.position.set(-1.16,y,0)
      return K.main(.45,(_,t)=>{s.scale.y=max(.001,(akhir+1.16)*t)},{ease:'rata'}).then(()=>{
        if(a===b||!d){if(a!==b&&a===c)K.percik(1.38,y,.1,{jumlah:8,sebar:.7,naik:.6});return}
        const ke=d===1?1.5:.1
        k.visible=true;k.position.set(.35,y,0);k.rotation.z=d===1?0:PI
        return K.main(.35,(_,t)=>{k.scale.y=max(.001,abs(ke-y)*t)},{ease:'rata'}).then(()=>{if(d===1){sensor.visible=true;K.percik(.35,1.45,.1,{jumlah:8,sebar:.7,naik:.6})}})
      })
    }
  }},
  lux:{w:1,bangun(K,[a]){
    K.p('kayu',kotak(1.1,.55,.8,{r:.05}),{x:-.25});const letak=K.ambil(K.benda(q=>q.pasang('cat',kotak(1.2,.1,.9,{r:.03}),{warna:a?teal:tua}),{x:-.25,y:.55}),[.05,.02,.68],{s:.5});K.tulis(a?'B':'A',{x:-.25,y:.29,z:.41,tinggi:.36})
    K.R.di({x:-.72,z:-.4,s:1.35,y:0},b=>lampuMeja(b))
    K.p('besi',kotak(.4,1.25,.2,{r:.03}),{x:.72})
    const s=Array.from({length:6},(_,i)=>{const m=K.benda(b=>b.pasang('lampu',kotak(.28,.13,.05,{r:.01}),{warna:'#ffd257',bahan:{terang:1.5}}),{x:.72,y:.13+i*.18,z:.1});m.visible=false;K.p('karet',kotak(.28,.13,.03,{r:.01}),{x:.72,y:.13+i*.18,z:.095});return m})
    return ()=>letak().then(()=>K.main(.8,(_,t)=>s.forEach((m,i)=>{m.visible=t*6>i+.2}),{ease:'rata'}))
  }},
  heat:{w:1.75,wc:2,bangun(K,x,v){
    const [a,jauh,waktu]=x,t=heat(x,v)
    K.p('kayu',kotak(1.25,.62,.9,{r:.05}),{x:.1});const tutup=j=>q=>q.pasang('cat',kotak(1.36,.11,1,{r:.03}),{warna:j?teal:tua});K.benda(tutup(a),{x:.1,y:.62});K.tulis(a?'B':'A',{x:.1,y:.32,z:.46,tinggi:.4})
    const lain=K.cadang('set-0-'+(1-a),tutup(1-a),[-1.2,.02,.84],[.1,.62,0],{s:.48});if(lain)K.tulis(a?'A':'B',{y:.118,rx:-PI/2,tinggi:.6,warna:'#ffffff'},lain)
    const lx=[-.86,-1.45],lampu=K.benda(b=>lampuMeja(b),{x:lx[jauh],z:.05,s:1.4});K.geser(lampu,[['set-1-'+(1-jauh),lx[1-jauh],0,.05]],{dari:[lx[jauh],0,.05],ikut:q=>{lampu.position.x=jepit(q.x,lx[1],lx[0])}})
    K.pendar(-.05,.75,0,.72,{warna:'#ffce7a',kuat:jauh?.45:1.2})
    K.p('kayuMuda',kotak(.62,1.62,.1,{r:.04}),{x:1.24,z:-.08}).p('kaca',tabung(.075,.075,1.42,{sisi:16}),{x:1.13,y:.12,z:.05,bahan:{kaca:[.25,.85]}}).p('mainan',bola(.12,{sisi:18}),{x:1.13,y:.02,z:.05,warna:bata})
    for(let i=0;i<4;i++){const y=.3+i*.36;K.p('mainan',kotak(.09,.014,.02,{r:0}),{x:1.27,y,z:-.02,warna:tua});K.tulis(20+i*4,{x:1.41,y,z:-.02,tinggi:.15})}
    const m=K.benda(b=>b.pasang('mainan',tabung(.045,.045,1,{sisi:12,r:0}),{warna:bata}),{x:1.13,y:.12,z:.05}),tinggi=n=>{m.scale.y=.18+(n-20)*.09};tinggi(t.start)
    K.R.di({x:-.32,z:.78,s:.8},jamPasir);if(waktu||K.coba)duaLetak(K,2,waktu,jamPasir,[[1.3,0,.86],[.08,0,.78]],[{s:.8},{s:.8}])
    return ()=>K.main(.7+waktu*.6,k=>tinggi(t.start+t.rise*k))
  }},
  scale:{w:1.15,wc:1.45,bangun(K,[a,b]){
    K.p('besi',kotak(1.8,.28,1.1,{r:.06}),{warna:'#dfe6ea',bahan:{logam:.2}}).p('perak',tabung(.68,.68,.05,{sisi:34}),{y:.28,z:-.1}).p('karet',kotak(.8,.2,.03,{r:.02}),{y:.05,z:.55})
    const n=K.tulis(b?'0 g':'– –',{y:.15,z:.572,tinggi:.19,warna:'#8df0c8',terang:1.2}),r=a?.58:.27
    const wadah=j=>({r:j?.58:.27,t:j?.55:1.02,isi:j?.42:.62}),w=gelas(K,{y:b&&!K.coba?.9:.33,z:-.1,...wadah(a)}),letak=K.ambil(w.g,[-.72,0,.95],{s:.62})
    if(K.coba){
      // Menaruh wadah di piringan sama dengan mengukur. Tombol nol ada di badan timbangan.
      const l=gelas(K,{x:.72,z:.95,...wadah(1-a)});l.g.scale.setScalar(.62);K.geser(l.g,[[['set-0-'+(1-a),'test'],0,.33,-.1]],{penuh:{s:1}})
      K.benda(q=>q.pasang('mainan',tabung(.09,.09,.05,{sisi:18}),{rx:PI/2,warna:b?hijau:bata}),{x:.66,y:.15,z:.55,aksi:'set-1-'+(1-b)});K.tulis('0',{x:.66,y:.15,z:.607,tinggi:.12,warna:'#ffffff'})
    }
    const di=k=>{if(!K.coba)w.g.position.y=.33+(b?.57*(1-k):0)};di(0)
    return ()=>letak().then(()=>K.main(.6,k=>di(k),{ease:'pantul'})).then(()=>{n.ganti((b?100:a?160:140)+' g');return K.main(.4,()=>{})})
  }},
  air:{w:1.1,bangun(K,[a]){
    K.p('kayu',kotak(1.7,.12,.5,{r:.03}),{x:-.1}).p('kayu',kotak(.12,.3,.5,{r:.02}),{x:-.7,y:.1}).p('kayu',kotak(.12,.3,.5,{r:.02}),{x:.42,y:.1})
    K.p('kaca',bubut([[.28,0],[.3,0],[.3,1.3],[.28,1.3]],{sisi:26}),{x:.52,y:.62,rz:PI/2,bahan:{kaca:[.25,.85],sisi:2}}).p('mainan',tabung(.3,.3,.05,{sisi:24}),{x:-.76,y:.62,rz:PI/2,warna:krem}).p('mainan',tabung(.07,.07,.2,{sisi:12}),{x:-.8,y:.62,rz:PI/2,warna:krem})
    if(a)K.p('mainan',tabung(.14,.14,.16,{sisi:16}),{x:-.94,y:.62,rz:PI/2,warna:bata})
    for(let i=0;i<=6;i++)K.p('mainan',kotak(.014,i%3?.07:.13,.02,{r:0}),{x:-.7+i*.19,y:.84,z:.18,warna:tua})
    const p=K.benda(b=>b.pasang('karet',tabung(.27,.27,.12,{sisi:24}),{rz:PI/2,x:.12}).pasang('mainan',tabung(.06,.06,.62,{sisi:12}),{x:.72,rz:PI/2,warna:laut}).pasang('mainan',tabung(.24,.24,.07,{sisi:20}),{x:.79,rz:PI/2,warna:laut}),{x:.42,y:.62})
    const ujung=.42-(a?.2:1.06);K.geser(p,[[K.aksi,ujung,.62,0]],{dari:[.42,.62,0],ikut:q=>{p.position.x=jepit(q.x,ujung,.42)}});if(K.tangan(K.aksi))p.position.x=ujung
    return ()=>{const x=p.position.x;return K.main(x>ujung+.05?.9:.2,k=>{p.position.x=x+(ujung-x)*k},{ease:a?'lenting':'halus'})}
  }},
  shadow:{w:1.08,bangun(K,[a]){
    const e=[4,1,-3][a],u=.2,h=.34
    K.p('kayuTua',kotak(2.1,h,.66,{r:.04})).p('mainan',kotak(2.02,.03,.6,{r:.01}),{y:h,warna:'#fff6df'});for(let i=-4;i<=4;i++)K.p('mainan',kotak(.018,.01,.54,{r:0}),{x:i*u,y:h+.026,warna:'#8fa6ac'})
    K.p('mainan',tabung(.06,.05,.62,{sisi:14}),{y:h+.03,warna:bata}).p('kuningan',bola(.07,{sisi:12}),{y:h+.63})
    const mth=K.benda(b=>b.pasang('lampu',bola(.17,{sisi:18}),{y:-.17,warna:'#ffd257',bahan:{terang:1.8,pancar:'#ffb02e',tanpaBayang:true}})),di=n=>{const q=PI/2+n*.22;mth.position.set(1.0*cos(q),h+.42+.98*sin(q),-.25)}
    const by=K.benda(b=>b.pasang('polos',kotak(1,.006,.12,{r:0}),{x:.5,warna:'#2b3950',bahan:{kasar:1}}),{y:h+.034});by.scale.x=.001;by.visible=false
    // Anak menggeser matahari dari timur sampai jamnya. Bayangan mengikuti sepanjang jalan.
    const mula=K.coba?6.6:0;let kini;const ke=n=>{kini=n;di(n);by.scale.x=min(n,5)*u||.001},tempat=n=>[cos(PI/2+n*.22),h+.42+.98*sin(PI/2+n*.22),-.25];ke(K.tangan(K.aksi)?e:mula)
    K.geser(mth,[[K.aksi,...tempat(e)]],{dari:tempat(mula),ikut:q=>{by.visible=true;ke(jepit((atan2((q.y-h-.42)/.98,q.x)-PI/2)/.22,e,mula))}})
    K.tulis(['08.00','12.00','16.00'][a],{y:h/2,z:.336,tinggi:.25,warna:'#ffe9b0'})
    return ()=>{const n=kini;by.visible=true;return K.main(abs(n-e)<.1?.2:.9,k=>ke(n+(e-n)*k))}
  }},
  pump:{w:1.85,wc:2.05,bangun(K,x){
    const [sakelar,pipa,kawat,baterai]=x,{current,litres}=pump(x)
    K.p('kayuTua',kotak(3.6,.06,1.15,{r:.03}))
    // Baterai, sakelar, sambungan dan motor membentuk satu rangkaian tertutup.
    K.p('kayu',kotak(.62,.14,.5,{r:.03}),{x:-1.42,y:.05,z:.05})
    if(baterai||K.coba)duaLetak(K,3,baterai,q=>q.pasang('mainan',tabung(.17,.17,.44,{sisi:22}),{x:.22,rz:PI/2,warna:hijau}).pasang('kuningan',tabung(.07,.07,.07,{sisi:14}),{x:.28,rz:PI/2}),[[-1.3,.18,.9],[-1.4,.36,.05]])
    const w=current?'#ffb52e':'#c77a45'
    K.p('tembaga',tali([[-1.42,.24,-.18],[-1.42,.3,-.42],[-.9,.22,-.44],[-.62,.16,-.4]],{r:.03,sisi:8,ruas:18}),{warna:w}).p('tembaga',tali([[-.1,.16,-.4],[.02,.18,-.4],[.12,.2,-.36]],{r:.03,sisi:8,ruas:10}),{warna:w}).p('tembaga',tali([[.38,.2,-.36],[.5,.3,-.3],[.52,.4,-.2]],{r:.03,sisi:8,ruas:10}),{warna:w})
    K.p('mainan',kotak(.62,.08,.3,{r:.03}),{x:-.36,y:.05,z:-.4,warna:krem})
    const tuas=K.benda(b=>b.pasang('kuningan',kotak(.46,.05,.12,{r:.02}),{x:.23}).pasang('mainan',bola(.07,{sisi:12}),{x:.46,y:-.03,warna:bata}),{x:-.58,y:.15,z:-.4,rz:sakelar?0:.7}),ujung=n=>[-.58+.46*cos(n?0:.7),.15+.46*sin(n?0:.7),-.4]
    K.geser(tuas,[['set-0-'+(1-sakelar),...ujung(1-sakelar)]],{dari:ujung(sakelar),ikut:q=>{tuas.rotation.z=jepit(atan2(q.y-.15,max(.05,q.x+.58)),0,.7)}})
    if(K.sebelum&&K.sebelum[0]!==sakelar&&!K.tangan('set-0-'+sakelar))K.main(.3,k=>{tuas.rotation.z=.7*(sakelar?1-k:k)})
    const sambung=j=>q=>q.pasang(j?'tembaga':'mainan',kotak(.28,.09,.16,{r:.03}),{warna:j?undefined:'#f5f7f8'});K.benda(sambung(kawat),{x:.25,y:.16,z:-.36});K.cadang('set-2-'+(1-kawat),sambung(1-kawat),[-.15,.02,.86],[.25,.16,-.36],{s:1.5})
    K.p('besi',tabung(.34,.34,.5,{sisi:26}),{x:.55,y:.44,z:.28,rx:-PI/2}).p('besi',kotak(.5,.12,.44,{r:.03}),{x:.55,y:.05,z:.02})
    const roda=K.benda(b=>b.pasang('kuningan',gerigi(12,.31,.09)),{x:.55,y:.44,z:.36})
    K.p('cat',tali([[.86,.44,.05],[1.05,.5,.05],[1.24,.62,.05],[1.45,.6,.05],[1.5,.46,.05]],{r:.085,sisi:12,ruas:24}),{warna:laut})
    if(!pipa||K.coba)duaLetak(K,1,pipa,q=>q.pasang('mainan',bola(.13,{sisi:14}),{warna:bata}).pasang('mainan',kotak(.34,.06,.06,{r:.02}),{y:.22,warna:bata,rz:.6}),[[1.24,.52,.05],[1.0,.02,.9]])
    const e=gelas(K,{x:1.5,y:.05,z:.05,r:.25,t:.3,isi:.03})
    return ()=>{
      if(current)K.main(2,(_,t)=>{roda.rotation.z=-t*9},{ease:'rata'})
      if(litres){K.hujan([[1.5,.44,.05]],.12,{kali:9,jeda:.12,detik:.28});return e.ke(.78,1.4,{tunda:.3})}
      return K.main(.8,(_,t)=>{if(!current)roda.rotation.z=.05*sin(t*PI*6)*(1-t)},{ease:'rata'})
    }
  }},
  body:{w:.9,bangun(K,[a]){
    K.p('kayuTua',kotak(1.5,.1,.6,{r:.03}));const n=[[18,76],[32,126],[19,80]][a]
    const b=n.map((v,i)=>{const h=v/140*1.35,x=i?.36:-.36,g=K.benda(q=>q.pasang('cat',kotak(.5,1,.4,{r:.03}),{warna:i?kuning:teal}),{x,y:.1}),t=K.papanNama(v,{x,y:.14+h,z:.06,l:.46,t:.26,tinggi:.2});t.visible=false;K.tulis(i?'Denyut':'Napas',{x,y:.055,z:.305,tinggi:.12,warna:'#fff6df'});g.scale.y=.02;return {g,h,t}}),letak=K.coba?K.ambil(K.benda(jamPasir,{y:.1,z:.1,s:.8}),[.0,0,.68],{s:1.1}):()=>Promise.resolve()
    return ()=>letak().then(()=>Promise.all(b.map(({g,h,t},i)=>K.main(.8,k=>{g.scale.y=max(.02,h*k)},{tunda:i*.15}).then(()=>{t.visible=true}))))
  }},
  water:{w:1.1,bangun(K,[a],v){
    const n=water(a,v),g=n.map((_,i)=>{const x=(i-1)*.72;K.papanNama(['Dasar','Gelas','Lain'][i],{x,z:.46,l:.6,t:.24,tinggi:.17,rx:-.2});return gelas(K,{x,r:.3,t:.85,isi:i?0:.86})})
    K.p('kaca',tali([[-.72,.95,0],[-.5,1.3,0],[0,1.38,0],[.5,1.3,0],[.72,.95,0]],{r:.06,sisi:10,ruas:30}),{warna:a?'#bfe3f2':'#d9f2f5',bahan:{kaca:[.35,.85]}})
    const letak=a||K.coba?K.ambil(K.benda(q=>q.pasang('es',a?kotak(.42,.2,.3,{r:.05}):kotak(.24,.13,.2,{r:.04})),{y:a?1.36:1.4}),[.36,.02,.86]):()=>Promise.resolve()
    return ()=>letak().then(()=>Promise.all(n.map((t,i)=>g[i].ke(t/100,1.5))))
  }},
  filter:{w:.9,bangun(K,[a]){
    K.p('kayu',kotak(.1,1.35,.1,{r:.02}),{x:-.72,z:-.2}).p('kayuTua',kotak(1.5,.07,.8,{r:.03})).p('kuningan',cincin(.3,.03,{sisi:26}),{y:.98}).p('kuningan',kotak(.5,.05,.05,{r:.01}),{x:-.5,y:.98,z:-.1})
    K.p('kaca',bubut([[.05,-.36],[.07,-.36],[.09,-.1],[.5,.42],[.47,.42],[.05,-.08]],{sisi:26}),{y:1.02,bahan:{kaca:[.3,.85],sisi:2}}).p('kertas',bubut([[.02,-.04],[.4,.36],[.38,.37]],{sisi:22}),{y:1.02,warna:'#fffaf0'})
    const w=gelas(K,{y:.07,r:.36,t:.52,isi:.06,warna:a?'#7fc9e8':'#48b4ec'}),b=Array.from({length:12},(_,i)=>K.benda(q=>q.pasang('mainan',bola(a?.028:.05,{sisi:8}),{warna:a?'#ffffff':'#c98a3c'}),{x:.2*cos(i*2.4)*(.4+i/20),y:1.32+.02*(i%3),z:.2*sin(i*2.4)*(.4+i/20)})),letak=K.coba?K.ambil(K.benda(cerek,{x:.56,y:1.42,rz:.7}),[.5,0,.74],{rz:0}):()=>Promise.resolve()
    b.forEach(m=>{m.visible=!K.coba})
    return ()=>letak().then(()=>{
      b.forEach(m=>{m.visible=true})
      K.hujan([[0,.66,0]],.2,{kali:7,jeda:.17,detik:.3})
      b.forEach((m,i)=>{const {x,y,z}=m.position;K.main(.7,(_,t)=>{if(a)m.position.set(x*(1-t),y-(y-.16-.03*(i%5))*t,z*(1-t));else m.position.set(x*(1-.45*t),y-(.2-.02*(i%4))*t,z*(1-.45*t))},{ease:'masuk',tunda:.1+i*.06})})
      return w.ke(.66,1.4,{tunda:.3})
    })
  }},
  orbit:{w:1.5,bangun(K,[a]){
    K.p('kayuTua',kotak(2.9,.07,1.1,{r:.03})).p('kuningan',tabung(.05,.05,.42,{sisi:10}),{x:.62,y:.06}).p('kuningan',tabung(.3,.22,.07,{sisi:20}),{x:.62,y:.06}).p('kuningan',tabung(.05,.05,.5,{sisi:10}),{x:-1.05,y:.06})
    K.p('lampu',bola(.26,{sisi:24}),{x:-1.05,y:.5,warna:'#ffd257',bahan:{terang:2,pancar:'#ffb02e',tanpaBayang:true}})
    const g=K.benda(b=>{
      b.pasang('cat',bola(.5,{sisi:36}),{y:-.5,warna:'#3f8fd0',bahan:{kasar:.9}})
      for(const [t,p,s] of [[.4,.5,.2],[1.5,-.2,.24],[2.9,.3,.22],[4.1,-.4,.2],[5.1,.35,.24]])b.pasang('mainan',bola(s,{sisi:18,pipih:.13}).translate(0,.03-s*s*.9,0),{x:.47*cos(p)*cos(t),y:.47*sin(p),z:.47*cos(p)*sin(t),rx:0,rz:-PI/2+p,ry:-t,warna:hijau,urut:'YZX'})
      b.pasang('kuningan',tabung(.025,.025,1.24,{sisi:8}),{y:-.62})
    },{x:.62,y:.98})
    const di=n=>{g.rotation.y=n*PI/2};di(K.tangan('set-0-'+a)?a:K.sebelum?.[0]??a)
    K.geser(g,[0,1,2,3].map(j=>j!==a&&[['set-0-'+j,'test'],.62+(j-a)*.42,.98,0]),{dari:[.62,.98,0],ikut:q=>di(a+jepit((q.x-.62)/.42,-a,3-a))})
    ;[1,-1].forEach((j,i)=>{const p=new Group();p.position.set(-.5*j,.12,0);g.add(p);K.benda(b=>b.pasang('mainan',tabung(.02,.02,.2,{sisi:8}),{warna:tua}).pasang('mainan',bola(.1,{sisi:16}),{y:.16,warna:i?bata:kuning}),{rz:j*PI/2*.8},p);const t=K.tulis(i?'B':'A',{x:-j*.24,y:.17,tinggi:.24,warna:'#ffffff'},p);K.M.simpanBuang(K.lepas=K.M.sebelumGambar(k=>{if(t.parent&&g.parent){t.quaternion.copy(g.quaternion).invert().multiply(k.quaternion)}}))})
    // Sisi yang membelakangi lampu selalu gelap, berapa pun putarannya.
    const malam=new Mesh(bola(.515,{sisi:30,busur:PI/2}),K.M.bahan('kaca',{warna:'#0d1830',kaca:[.72,.72],kasar:1}));malam.geometry.translate(0,-.515,0);malam.rotation.z=-PI/2;malam.position.set(.62,.98,0);malam.renderOrder=4;K.ke.add(malam)
    if(K.sebelum&&K.sebelum[0]!==a&&!K.tangan('set-0-'+a)){const d=a-K.sebelum[0];K.main(.7,k=>di(K.sebelum[0]+d*k))}
    return ()=>K.main(.6,(_,t)=>{g.position.y=.98+.05*sin(t*PI)},{ease:'rata'})
  }},
  brake:{w:1.85,wc:2.1,bangun(K,x){
    const [a,b,c,d]=x,jarak=brake(a?4:2,b?300:150,c,d),u=.36,jalur=new Group();K.ke.add(jalur)
    const miring=t=>{jalur.rotation.z=-.07*t;jalur.position.y=.03+.13*t};miring(d)
    K.geser(jalur,[['set-3-'+(1-d),-1.7,d?.03:.33,0]],{dari:[-1.7,d?.33:.03,0],ikut:q=>miring(jepit((q.y-.03)/.3,0,1))})
    tuasDua(K,0,a,[-1.15,.08,.98],['2 m/s','4 m/s'])
    K.cadang('set-2-'+(1-c),q=>c?q.pasang('batu',kotak(.37,.12,.33,{r:.02}),{warna:'#9aa3ab'}).pasang('batu',kotak(.33,.1,.3,{r:.02}),{y:.12,ry:.2,warna:'#878f98'}):q.pasang('kain',bola(.2,{sisi:16,pipih:.8}),{warna:'#c9a36a'}).pasang('pasir',bola(.13,{sisi:12,pipih:.7}),{y:.2,warna:'#b98a58'}),[.75,0,.98],[.3,.2,0])
    const J=K.benda(q=>{
      q.pasang('kayuTua',kotak(3.6,.08,.86,{r:.03}))
      if(c)q.pasang('pasir',kotak(3.5,.05,.7,{r:.02}),{y:.07,warna:'#b98a58'});else for(let i=0;i<9;i++)for(let j=0;j<2;j++)q.pasang('batu',kotak(.37,.05,.33,{r:.02}),{x:-1.56+i*.39,y:.07,z:-.175+j*.35,warna:(i+j)%2?'#9aa3ab':'#878f98'})
      for(let i=0;i<=8;i++)q.pasang('mainan',kotak(.02,.02,i%2?.1:.18,{r:0}),{x:-1.3+i*u,y:.08,z:.4,warna:krem})
    },{},jalur)
    for(let i=0;i<=8;i+=2)K.tulis(i+' m',{x:-1.3+i*u,y:.03,z:.44,tinggi:.13,warna:'#fff6df'},J)
    const jejak=K.benda(q=>q.pasang('polos',kotak(1,.012,.34,{r:0}),{x:.5,warna:'#ff8f5c'}),{x:-1.3,y:.124},J);jejak.scale.x=.001;jejak.visible=false
    const roda=[],m=K.benda(q=>{q.pasang('cat',kotak(.56,.16,.44,{r:.04}),{y:.1,warna:teal}).pasang('cat',kotak(.05,.16,.44,{r:.02}),{x:-.27,y:.2,warna:teal}).pasang('cat',kotak(.05,.16,.44,{r:.02}),{x:.27,y:.2,warna:teal});q.pasang('kuningan',tabung(.12,.11,.22,{sisi:16}),{x:-.1,y:.24})},{x:-1.58,y:.13},J),beban=q=>q.pasang('kuningan',tabung(.12,.11,.22,{sisi:16}))
    // Beban tambahan 150 kg menumpang di gerobak, atau menunggu di depan lintasan.
    if(b)K.geser(K.benda(beban,{x:.14,y:.24},m),[['set-1-0',1.6,-.1,.98]]);else K.cadang('set-1-1',beban,[.02,0,.98],[-1.44,.37,0],{},J)
    for(const X of [-.18,.18])for(const Z of [-.22,.22])roda.push(K.benda(q=>q.pasang('karet',tabung(.1,.1,.07,{sisi:18}),{rx:PI/2,z:-.035}).pasang('kuningan',kotak(.15,.03,.08,{r:.005}),{y:-.015}),{x:X,y:.1,z:Z},m))
    return ()=>K.main(.35,(_,t)=>{m.position.x=-1.58+.28*t},{ease:'rata'}).then(()=>{jejak.visible=true;return K.main(.6+jarak*.18,k=>{m.position.x=-1.3+jarak*u*k;jejak.scale.x=max(.001,jarak*u*k);for(const r of roda)r.rotation.z=-jarak*u*k/.1},{ease:'keluar'})})
  }},
  spring:{w:1,bangun(K,[a]){
    K.p('kayu',kotak(1.95,.1,.6,{r:.03})).p('kayuTua',kotak(.14,.62,.6,{r:.03}),{x:-.88,y:.08})
    const n=6,l0=.72,l=l0+(a?.5:.25),s=K.benda(b=>b.pasang('besi',tali(Array.from({length:n*8+1},(_,i)=>[i/(n*8),.15*sin(i/8*TAU),.15*cos(i/8*TAU)]),{r:.024,sisi:7,ruas:n*18})),{x:-.8,y:.34}),k=K.benda(b=>b.pasang('mainan',kotak(.34,.4,.4,{r:.05}),{x:.17,warna:kuning}),{y:.1}),di=x=>{s.scale.x=x;k.position.x=-.8+x},mula=K.coba&&!K.tangan(K.aksi)?l0:l;let kini=mula;di(mula)
    K.geser(k,[[K.aksi,-.8+l,.1,0]],{dari:[-.8+l0,.1,0],ikut:q=>di(kini=jepit(q.x+.8,l0,l))})
    for(let i=0;i<=2;i++)K.p('mainan',kotak(.014,.01,.5,{r:0}),{x:-.8+l0+i*.25,y:.1,warna:tua})
    const p=K.benda(b=>b.pasang('mainan',panah(-1,a?.42:.22),{warna:bata}),{x:-.2,y:.86}),t=K.papanNama(a?'4 N':'2 N',{x:-.2,y:1.06,l:.56,t:.26,tinggi:.2});p.visible=t.visible=false
    return ()=>{const x=kini;return (abs(x-l)<.03?Promise.resolve():K.main(.5,q=>di(x+(l-x)*q))).then(()=>{p.visible=t.visible=true;return K.main(1.1,(_,q)=>{di(l+(a?.09:.05)*sin(q*PI*6)*(1-q))},{ease:'rata'})})}
  }},
  starch:{w:1.4,wc:1.6,bangun(K,[a,b]){
    K.p('cat',kotak(2,.1,.95,{r:.04}),{x:.2,warna:krem});K.R.di({x:-1.12,z:-.1,s:1.15},q=>lampuMeja(q,0,!!a));if(!a||K.coba){const g=K.benda(q=>q.pasang('kain',kotak(2.05,.05,.98,{r:.02}),{warna:tua}),a?{x:.95,y:.02,z:.9,s:.4}:{x:.2,y:.72});K.geser(g,[a?['set-0-0',.2,.72,0]:['set-0-1',.95,.02,.9]],{penuh:{s:a?1:.4}})}
    if(K.coba)duaLetak(K,1,b,cerek,[[1.5,.1,-.2],[-.75,0,.86]])
    if(!a)K.p('kayu',kotak(.06,.72,.06),{x:-.75,z:-.42}).p('kayu',kotak(.06,.72,.06),{x:1.15,z:-.42})
    const daun=['#dfe7a8','#6b4aa8'].map((w,j)=>{const g=K.benda(q=>{for(let i=0;i<5;i++)q.pasang('mainan',tabung(.17,.17,.04,{sisi:22}),{x:-.5+(i%3)*.5+(i>2?.25:0),z:i>2?.24:-.2,warna:w})},{x:-.03+.23,y:.1});g.visible=!j;return g})
    const papan=b?K.papanNama('Data belum ada',{x:.2,y:.02,z:.66,l:1.6,t:.34,tinggi:.22,rx:-.2}):null;if(papan)papan.visible=false
    return ()=>{
      if(b){papan.visible=true;return K.main(.3,()=>{})}
      K.hujan([[-.25,1.3,-.1],[.2,1.3,.1],[.65,1.3,-.1]],.14,{warna:'#c9803a',kali:2,jeda:.12})
      return K.main(.6,()=>{},{tunda:.6}).then(()=>{if(a){daun[0].visible=false;daun[1].visible=true}})
    }
  }},
  rust:{w:1.25,wc:1.5,bangun(K,[a,b]){
    K.p('kayu',kotak(2.2,.12,1.1,{r:.04}))
    const buat=(w,bahan)=>q=>{for(let i=0;i<6;i++)if(w!=='karat'||i<4)q.pasang(bahan,kotak(.58,.09,.4,{r:.03}),{x:(i%3-1)*.68,z:i<3?-.25:.25,warna:w==='karat'?'#a9552c':w})}
    K.benda(buat(b?teal:undefined,b?'cat':'perak'),{y:.12});const k=K.benda(q=>{buat('karat','mainan')(q);for(let i=0;i<12;i++)q.pasang('mainan',bola(.05,{sisi:7,pipih:.5}),{x:(i%3-1)*.68+(i%4-1.5)*.1,z:(i%2?-.25:.25)+(i%5-2)*.05,y:.05,warna:i%2?'#c4703a':'#8f4322'})},{y:.135});k.visible=false
    if(a){awanan(K,1.75,'#d8e6ec');for(let i=0;i<8;i++)K.p('kaca',bola(.035,{sisi:8}),{x:-.9+i*.26,y:.21,z:i%2?.3:-.3,warna:'#48b4ec',bahan:{kaca:[.8,.95]}})}
    if(!a||K.coba)duaLetak(K,0,a,matahari,[[1,1.2,-.4],[1.25,.02,.8]])
    if(K.coba)duaLetak(K,1,b,q=>q.pasang('perak',tabung(.2,.19,.3,{sisi:22})).pasang('cat',tabung(.17,.17,.03,{sisi:22}),{y:.29,warna:teal}).pasang('kayu',tabung(.03,.035,.42,{sisi:8}),{x:.06,y:.3,rz:-.3}),[[-1.25,0,.82],[-.5,.12,-.72]])
    return ()=>{
      if(a)K.hujan([-.7,-.2,.3,.8].map(x=>[x,1.4,0]),.24,{kali:3,jeda:.1,jari:.04})
      if(!a||b)return K.main(.5,()=>{})
      k.visible=true
      return K.main(1.2,q=>{k.scale.set(1,max(.01,q),1)},{tunda:.4})
    }
  }},
  slope:{w:1.45,wc:1.6,bangun(K,[a,b]){
    const h=a?1.05:.5,n=(a?3:1)*(b?2:1)
    const bukit=K.benda(q=>{
      q.pasang('pasir',pahat([[-1.4,0],[.55,0],[.55,.06],[-1.2,h],[-1.4,h]],.9,{r:.03}),{warna:'#b07a4c'}).pasang('rumput',kotak(.34,.06,.86,{r:.02}),{x:-1.22,y:h-.02})
      for(let i=0;i<5;i++)q.pasang('batu',batu(.07+.02*(i%3),{biji:i+2,rincian:2}),{x:-.95+i*.32,y:h*(1-(i*.32+.2)/1.75)-.02,z:i%2?.24:-.22})
    }),puncak=[.5,1.05];K.geser(bukit,[['set-0-'+(1-a),-1.22,puncak[1-a],0]],{dari:[-1.22,h,0],ikut:q=>{bukit.scale.y=jepit(q.y,.5,1.05)/h}})
    awanan(K,1.8,'#c4d2da',-.45)
    if(b||K.coba)duaLetak(K,1,b,q=>{for(const [i,j,r] of [[-.28,0,.15],[0,.07,.22],[.28,0,.15]])q.pasang('polos',bola(r,{sisi:14}),{x:i,y:j-r*.5,warna:'#a9bcc7',bahan:{kasar:1}})},[[.3,.24,.9],[.45,1.42,-.3]])
    const w=gelas(K,{x:1.02,r:.38,t:.62,isi:.04}),e=new Mesh(tabung(.32,.33,1,{sisi:22,r:.01}),K.M.bahan('pasir',{warna:'#8a5a34'}));e.position.set(1.02,.05,0);e.scale.y=.001;e.visible=false;K.ke.add(e)
    return ()=>{
      K.hujan(Array.from({length:b?8:4},(_,i)=>[-1.2+i*(b?.2:.4),1.6,(i%2)*.3-.15]),i=>max(.1,h*(1-i/(b?9:5))),{kali:2,jeda:.07,jari:.04})
      const b1=K.M.bahan('pasir',{warna:'#8a5a34'})
      if(!K.cepat)for(let i=0;i<n*2;i++){const m=new Mesh(bola(.05,{sisi:8}),b1);m.visible=false;K.ke.add(m);K.main(.9,(_,t)=>{m.visible=t<1;const x=-1+2*t;m.position.set(x,x<.6?max(.08,h*(1-(x+1.2)/1.75))+.03:.5-.4*(t-.8)*5,(i%3-1)*.15)},{ease:'masuk',tunda:.35+i*.1})}
      e.visible=true;w.ke(.6,1.3,{tunda:.4});return K.main(1.3,k=>{e.scale.y=max(.001,n*.055*k)},{tunda:.5})
    }
  }},
  route:{w:1.7,bangun(K,[a,b]){
    K.p('kayu',kotak(3.3,.12,1.5,{r:.05})).p('cat',kotak(3.14,.03,1.36,{r:.01}),{y:.11,warna:'#58bcd0',bahan:{kasar:.5}})
    const jalan=j=>Array.from({length:9},(_,i)=>{const t=i/8;return [-1.3+2.6*t,.16,(j?.5:-.5)*sin(t*PI)]})
    for(const j of [0,1])for(let i=1;i<16;i++){const t=i/16,p=[-1.3+2.6*t,.145,(j?.5:-.5)*sin(t*PI)];K.p('mainan',tabung(.045,.045,.02,{sisi:10}),{x:p[0],y:p[1],z:p[2],warna:j===a?kuning:'#cfeaf0'})}
    for(const [x,w] of [[-1.42,bata],[1.42,hijau]])K.p('kayuTua',kotak(.3,.12,.5,{r:.02}),{x,y:.12}).p('kayu',tabung(.02,.02,.5,{sisi:8}),{x,y:.2,z:-.18}).p('kain',kotak(.24,.16,.015,{r:.004}),{x:x+.12,y:.54,z:-.18,warna:w})
    K.p('batu',batu(.24,{biji:4}),{x:.05,y:.1,z:0});for(let i=0;i<3;i++)K.p('batu',batu(.1,{biji:i+7}),{x:-.5+i*.5,y:.1,z:-.62})
    K.papanNama('Tepi',{x:-.05,y:.12,z:-.7,l:.6,t:.24,tinggi:.18});K.papanNama('Luar',{x:0,y:.02,z:.86,l:.6,t:.24,tinggi:.18,rx:-.3})
    const n=K.papanNama('Indeks '+(b?3:1),{x:-1.05,y:.02,z:.86,l:.95,t:.26,tinggi:.17,bahan:'cat',warna:tua,tinta:'#ffe9b0',rx:-.3})
    const k=K.benda(q=>q.pasang('mainan',pahat([[-.2,.1],[.2,.1],[.13,-.02],[-.13,-.02]],.2,{r:.02}),{y:.02,warna:krem}).pasang('kayu',tabung(.014,.014,.34,{sisi:6}),{y:.1}).pasang('kain',pahat([[.02,.12],[.2,.14],[.02,.42]],.012,{r:0}),{warna:bata}),{x:-1.3,y:.16})
    const p=jalan(a),di=q=>{const u=q*8,i=min(7,Math.floor(u)),f=u-i;k.position.set(p[i][0]+(p[i+1][0]-p[i][0])*f,.16,p[i][2]+(p[i+1][2]-p[i][2])*f)}
    // Kapal digeser ke tengah jalur lain untuk memilihnya, atau sampai dermaga untuk berlayar.
    K.geser(k,[['set-0-'+(1-a),0,.16,a?-.5:.5],[K.aksi,1.3,.16,0]]);if(K.coba)n.userData.aksi='set-1-'+(1-b)
    return ()=>(k.position.x>1.2?Promise.resolve():K.main(1.6,di)).then(()=>{n.ganti('Indeks '+((b?3:1)+(a?0:1)))})
  }},
  tanya:{w:1,bangun:K=>belum(K,'?')}
}
function awanan(K,y=1.62,warna='#dbe7ee',x=0){
  for(const [i,j,r] of [[-.5,0,.18],[-.2,.08,.26],[.15,.05,.24],[.5,0,.18],[0,-.03,.2]])K.p('polos',bola(r,{sisi:14}),{x:x+i,y:y+j-r*.5,z:-.35,warna,bahan:{kasar:1}})
}
function angkat(K,jenis,naik,celah,jarak){
  K.p('kayu',kotak(.1,1.62,.1,{r:.02}),{x:-.62,z:-.3}).p('kayu',kotak(.8,.1,.1,{r:.02}),{x:-.28,y:1.52,z:-.3}).p('kayuTua',kotak(1.5,.08,.9,{r:.03})).p('kuningan',tali([[0,1.55,-.3],[0,1.5,-.12],[0,1.3,-.02],[0,celah+.94,0]],{r:.02,sisi:6,ruas:12}))
  const mg=K.benda(b=>magnetU(b,{s:.92}),{y:.15+celah});K.p('cat',tabung(.42,.46,.06,{sisi:26}),{y:.07,warna:krem})
  const buat=jenis=>b=>jenis===2?b.pasang('batu',batu(.14,{biji:3})):(jenis===1?klip({pasang:(_,g,l)=>b.pasang('mainan',g,l)},{x:0,z:-.08,y:.02,warna:'#ff8a5c'}):klip(b,{x:0,z:-.08,y:.02,warna:'#8fa0ad'})),g=K.benda(buat(jenis),{y:.13}),tunggu=j=>[j?1.12:-1.1,.02,.3],celahnya=jarak!==undefined
  const letak=K.ambil(g,celahnya?tunggu(jenis):[.3,.02,.62],celahnya?{aksi:['set-0-'+jenis,'test']}:{})
  if(celahnya){
    K.cadang(['set-0-'+(1-jenis),'test'],buat(1-jenis),tunggu(1-jenis),[0,.13,0])
    K.geser(mg,[['set-1-'+(1-jarak),0,jarak?.4:1.05,0]],{dari:[0,jarak?1.05:.4,0],ikut:q=>{mg.position.y=.45+.22*jepit((q.y-.4)/.65,0,1)}})
  }
  return ()=>letak().then(()=>naik?K.main(.4,k=>{g.position.y=.13+(celah-.0)*k},{ease:'masuk',tunda:.15}):K.main(.6,(_,t)=>{g.rotation.y=.12*sin(t*PI*4)*(1-t)},{ease:'rata'}))
}
function resap(K,a,{lolos,sisa,batuan=false}){
  const w=a?'#9c4f36':'#e6b768',h=batuan?.5:.62
  if(batuan)K.p('kayuTua',kotak(1.1,.12,.8,{r:.03})).p('batu',kotak(.92,h,.66,{r:.08}),{y:.12,warna:a?'#5b6470':'#c9b79a',bahan:{kasar:a?.6:1.3}})
  else{
    for(const x of [-.55,.55])for(const z of [-.3,.3])K.p('kuningan',tabung(.03,.03,.5,{sisi:8}),{x,z})
    K.p('pasir',tabung(.5,.5,h,{sisi:30,r:.02}),{y:.5,warna:w,bahan:{kasar:a?.8:1.2}}).p('kaca',bubut([[.52,0],[.54,0],[.54,1.12],[.52,1.12]],{sisi:30}),{y:.5,bahan:{kaca:[.18,.8],sisi:2}}).p('kuningan',cincin(.53,.025,{sisi:30}),{y:.48})
  }
  const y=batuan?.12+h:.5+h,air=new Mesh(tabung(batuan?.28:.5,batuan?.28:.5,.42,{sisi:28,r:.01}),K.cair());air.position.y=y;air.userData.cair=true
  K.ke.add(air)
  if(batuan)K.p('kaca',bubut([[.29,0],[.31,0],[.31,.56],[.29,.56]],{sisi:24}),{y,bahan:{kaca:[.2,.85],sisi:2}})
  const bawah=batuan?null:gelas(K,{r:.44,t:.4,isi:.02})
  const letak=K.coba?K.ambil(K.benda(cerek,{x:.52,y:y+.52,rz:.7}),[.72,0,.72],{rz:0}):()=>Promise.resolve();air.visible=!K.coba
  if(a&&!batuan)for(let i=0;i<6;i++)K.p('pasir',bola(.09,{sisi:8}),{x:.4*cos(i*1.05),z:.4*sin(i*1.05),y:y-.09,warna:w})
  return ()=>letak().then(()=>{
    air.visible=true
    if(!batuan)K.hujan([[-.12,.48,0],[.12,.48,.1]],.12,{kali:a?1:5,jeda:.14,detik:.3})
    bawah?.ke(lolos*1.2,1.5,{tunda:.3})
    return K.main(1.6,k=>{air.scale.y=max(.02,1-(1-sisa)*k)})
  })
}

/** Kartu urutan: papan bernomor yang terisi sesuai urutan yang dipilih anak. */
export const urut={w:1.9,bangun(K,{kartu,pilih,siklus,acak=kartu.map((_,i)=>i)}){
  const n=kartu.length,dua=n>3,H=dua?.64:1,lebar=dua?1.8:3.7/n,di=i=>dua?{x:i%2?.96:-.96,y:i<2?.86:.1,z:i<2?-.5:.42}:{x:(i-(n-1)/2)*lebar,y:.1,z:0}
  if(dua)K.p('kayu',kotak(3.8,.82,.5,{r:.04}),{z:-.58})
  const bungkus=t=>{const k=t.split(' '),b=[''],m=dua?15:11;for(const w of k)(b.at(-1)+' '+w).trim().length>m&&b.at(-1)?b.push(w):b[b.length-1]=(b.at(-1)+' '+w).trim();return b.join('\n')}
  const lembar=isi=>b=>b.pasang('kayu',kotak(lebar-.2,H,.06,{r:.04})).pasang('mainan',kotak(lebar-.3,H-.1,.02,{r:.02}),{y:.05,z:.035,bahan:{kasar:1.2},warna:['#fff3cf','#d9f0e4','#e8e0fb','#ffe0d4'][isi%4]})
  const tulis=(g,isi)=>{const t=bungkus(kartu[isi]);K.tulis(t,{y:H/2,z:.05,tinggi:min(.21,(H-.12)/t.split('\n').length/1.2),maks:lebar-.36},g)}
  // Kartu yang belum dipakai menunggu di tepi depan meja, dengan urutan acak yang sama seperti tombolnya.
  const kecil=min(.62,3.7/n/lebar*.96),depan=isi=>{const i=acak.indexOf(isi);return {x:(i-(n-1)/2)*3.7/n,y:.02,z:dua?1.02:.82,s:kecil,rx:-.5}}
  if(K.coba)for(const isi of acak)if(!pilih.includes(isi)){
    const g=K.benda(lembar(isi),{...depan(isi),aksi:'choice-'+isi}),p=di(pilih.length);tulis(g,isi)
    K.geser(g,[['choice-'+isi,p.x,p.y,p.z+.05]],{penuh:{s:1,q:tegakKartu}})
  }
  for(let i=0;i<n;i++){
    const p=di(i),isi=pilih[i]
    K.p('kayuTua',kotak(lebar-.12,.09,.4,{r:.03}),{x:p.x,y:p.y-.09,z:p.z})
    if(isi===undefined){K.p('kayuMuda',kotak(lebar-.3,H-.12,.04,{r:.03}),{x:p.x,y:p.y,z:p.z-.05,rx:-.14,warna:'#d9c29a'});K.tulis(i+1,{x:p.x,y:p.y+(H-.12)/2,z:p.z-.02,rx:-.14,tinggi:.36,warna:'#8a6a42'});continue}
    const g=K.benda(lembar(isi),{x:p.x,y:p.y,z:p.z-.03,rx:-.14,aksi:K.coba?'choice-'+isi:undefined}),q=depan(isi)
    tulis(g,isi);K.geser(g,[['choice-'+isi,q.x,q.y,q.z]])
    if(i===pilih.length-1&&(K.sebelum?.length??0)<pilih.length&&!K.tangan('choice-'+isi))K.main(.45,k=>{g.position.y=p.y+.7*(1-k)},{ease:'pantul'})
  }
  if(siklus)K.p('kuningan',tali([[-1.7,.05,.75],[-.9,.05,.95],[0,.05,1],[.9,.05,.95],[1.7,.05,.75]],{r:.03,sisi:8,ruas:24}))
  return ()=>K.main(.2,()=>{})
}}
