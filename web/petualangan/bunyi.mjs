// Bunyi Petualangan, diracik di tempat dari resonansi benda dan derau: tanpa berkas, tanpa musik.
//   siap()                                       bangunkan audio, panggil di pointerdown dan pointerup
//   main(nama,{bahan,kuat,nada,pan,tunda,lama})  satu efek, nada dalam setengah nada
//   suasana(nama|null,{lama})                    ganti latar. aturSuasana(false) mematikan latar saja
//   mesinHidup(id,{bahan,laju,kuat})             bunyi menerus, laju 0 (diam) sampai 1. Hasilnya {atur,henti}
//   redam(ya,sumber='guru')                      kecilkan selama masih ada sumber yang bicara
//   jeda(), lanjut(), tutup()
const R=32000,{PI,exp,cos,sin,tan,tanh,sqrt,min,max,abs,round}=Math
const jepit=(v,a,b)=>min(b,max(a,v)),kali=(n,f)=>{for(let i=0;i<n;i++)f(i)}

// nada dasar (Hz), redaman (kecil = lama berdering), perbandingan resonansi yang sengaja tidak selaras,
// turunnya resonansi tinggi, derau benturan (kuat, Hz, detik), lalu bobot jatuhnya.
const zat={
  kayu:[310,.045,[1,1.37,1.86,2.47,3.4,4.7,6.6],.1,.5,1500,.014,.5],
  batu:[1080,.02,[1,1.27,1.63,2.11,2.6,3.5],.35,1,2500,.012,.7],
  logam:[1480,.0045,[1,1.07,1.58,1.73,2.24,2.95,3.4,4.3],.35,.3,3900,.007,.4],
  kaca:[2750,.0016,[1,1.04,1.47,1.93,2.19,3.07],.4,.12,6000,.005,.1],
  es:[2250,.009,[1,1.19,1.35,1.94,2.41,2.9],.4,.6,5200,.01,.2],
  air:[760,.022,[1,1.6],.7,.1,2400,.02,.2],
  kain:[0,0,[],0,1,620,.13,.3],
  kertas:[0,0,[],0,1,3600,.02,.08]
}

// nama:[dB, jeda minimal, bahan, gema (detik), racikan(bahan,lama)]. p memukul, j menjatuhkan bobotnya,
// d mengembuskan derau, r acak. Yang jedanya setengah detik ke atas panjang, jadi cukup satu versi.
const cue={
  ketuk:[0,.04,'kayu',0,b=>p(0,b)],
  tigaKetuk:[1,.5,'kayu',.16,b=>kali(3,i=>{p(.34*i,b,.86+.07*i,-5);j(.34*i,b,.5)})],
  tigaKedip:[-1,.5,'kaca',.9,b=>kali(3,i=>{p(.34*i,b,.7,-8,1);d(.34*i,.3,2000,3000,.1,1.5,.25)})],
  angkat:[-4,.05,'kayu',0,b=>{p(0,b,.6,2,.2);d(0,.18,480,1500,.3,1,.4)}],
  seret:[-8,.125,'kayu',0,b=>{d(0,.17,zat[b][5]*.7,zat[b][5]*.55,.5,.8,.4);kali(4,()=>p(.02+.1*r(),b,.15,4*r(),.3))}],
  dekat:[-6,.25,'kaca',.4,b=>{p(0,b,.4,-7,.7);d(0,.2,900,1700,.12,1.4,.4)}],
  letak:[0,.05,'kayu',0,b=>{p(0,b,1,-2,.1);j(0,b,1);p(.05+.02*r(),b,.26,1);p(.105,b,.09,2)}],
  tolak:[-3,.2,'kayu',0,b=>{p(0,b,.8,-3,.5);p(.125,b,.5,-5.5,.6);d(0,.15,620,360,.5,.8);d(.125,.14,480,290,.35,.8)}],
  kemas:[0,.3,'kayu',0,b=>{
    kali(10,i=>p(.56*(1-(1-i/9.6)**1.35),b,.3+.03*i,3+2*r()));p(.62,b,.9,-6,.3);j(.62,'kayu',1.4);d(.59,.18,760,330,.3,.7,.3)}],
  buka:[0,.3,'kayu',0,b=>{
    d(0,.1,330,900,.6,1);p(0,b,.6,-4,.2);kali(7,i=>p(.09+.5*(i/6)**1.4,b,.5-.045*i,1+4*r()));d(.03,.36,1500,850,.12,.6,.3)}],
  penuh:[0,.2,'kayu',0,b=>{p(0,b,1,-5,.2);j(0,'kayu',1.3);p(.085,b,.4,4);d(.06,.16,900,420,.2,.7,.3)}],
  nyala:[-1,.05,'kaca',.4,b=>{p(0,b,.2,0,.2);d(0,.5,360,1200,.6,.9,.3);p(.07,b,.2,-9,1.5)}],
  padam:[-3,.05,'kaca',0,b=>{p(0,b,.15,-3,.3);d(0,.45,1100,250,.5,.9,.08)}],
  putar:[-6,.07,'logam',0,b=>{p(0,'batu',.6,2);p(.001,b,.3,1)}],
  jembatan:[0,.3,'kayu',.2,b=>{
    kali(4,i=>p(i*(.14+.03*r()),b,.55+.25*r(),-3+5*r()));p(.64,b,1,-5);j(.64,b,1.3);d(0,.6,330,240,.1,.7,.3)}],
  pintu:[0,.3,'kayu',.25,b=>{
    p(0,'logam',.14,-3,.1);d(.02,.62,210,340,.45,1,.2);kali(9,()=>p(.05+.55*r(),b,.14,-3*r()))
    p(.64,b,1,-8,.3);j(.64,b,1.5);p(.77,'logam',.16,-1)}],
  langkah:[-8,.09,'batu',0,b=>{p(0,'logam',.25,5,.1);p(.003,b,.7,1,.4)}],
  loncat:[-3,.1,'logam',0,b=>{p(0,b,.3,4,.2);d(0,.24,400,1500,.5,1,.35)}],
  cipratan:[0,.12,'air',0,b=>{
    d(0,.32,900,480,.6,.5,.04);d(.01,.5,3000,1700,.28,.6,.08)
    kali(11,()=>{const u=r()**1.6;p(.03+.55*u,b,(.15+.45*r())*(1-.7*u),-9+16*r())})}],
  layar:[0,.3,'kain',0,b=>{
    p(0,b,.35,2);d(.02,.22,360,720,.5,.7,.45);d(.2,.22,680,420,.6,.7,.3);d(.42,.16,1000,480,.9,.7,.1);p(.44,b,.5,-3);d(.52,.5,460,280,.2,.6,.1)}],
  mesin:[-2,.06,'logam',0,b=>{d(0,.3,520,200,.8,.7,.1);j(0,b,1.4);d(.01,.2,1700,700,.12,.6,.2);p(0,b,.06,2,.6)}],
  rantai:[-2,.2,'logam',0,b=>{kali(8,i=>p(i*(.055+.02*r()),b,.25+.6*r(),3+5*r()));d(0,.45,2700,2100,.06,.7,.2)}],
  tuang:[-2,.2,'air',0,(b,l)=>{
    d(0,l,380,880,.4,2,-.1);d(0,l,2300,3000,.07,.6,-.1);kali(l*26,i=>{const t=i&&r();p(t*l,b,.05+.22*r()**2,-8+7*t+7*r())})}],
  koin:[-1,.06,'logam',0,b=>kali(5,i=>p(.26*(1-.6**i),b,.9*.52**i,6+r()))],
  maju:[-1,.1,'kayu',0,b=>{p(0,b,.7,1,.2);p(.12,b,.5,3.4,.2);d(.03,.32,850,1900,.12,1.2,.4)}],
  berhasil:[1,.6,'kaca',.9,b=>{
    p(0,'kayu',.25,-4,.5);d(0,2.5,360,540,.5,.8,.3);d(0,2.4,900,1500,.2,1,.36);p(0,b,.18,-6,.3)
    kali(16,()=>p(.12+2*r()**1.5,b,.05+.17*r(),-10+12*r(),.3+.4*r()))}],
  tanda:[-5,.6,'kaca',1.2,b=>{
    d(0,2,500,760,.5,.9,.4);d(.1,1.8,1500,2300,.12,1.2,.5);p(0,b,.1,-7,1.5);p(.7+.2*r(),b,.09,-3,1.5);p(1.2,b,.05,1,1.5)}],
  surat:[-1,.3,'kertas',0,b=>{
    p(0,'batu',.35,1);p(.012,'kayu',.3,5);kali(9,i=>p(.07+.055*i+.03*r(),b,.3+.7*r(),-4+7*r()));d(.08,.5,2500,3600,.3,.6,.5)}],
  jurnal:[-2,.2,'kertas',0,b=>{
    p(0,b,.3);d(0,.27,1300,3500,.4,.7,.6);d(.21,.14,2300,900,.4,.7);kali(5,()=>p(.03+.2*r(),b,.3*r(),4*r()));p(.29,'kain',.8,-5)}]
}

// Putaran 3 detik: dua alas derau (Hz, kuat), ketukan (banyak, kuat, nada, rentang nada, ketidakteraturan), embusan, benda.
const putaran={
  kayu:[210,.22,700,.05,7,.6,-5,5,.7],batu:[330,.3,1500,.08,40,.35,-4,7,1],logam:[150,.4,850,.06,9,.13,-9,2,.3,.9],
  kaca:[900,.05,2700,.08,60,.1,-10,14,1],es:[1200,.08,3600,.12,16,.4,-2,8,1],air:[600,.2,2400,.09,90,.4,-13,27,1],
  kain:[300,.15,900,.04,11,1,-2,5,.8],kertas:[700,.04,2600,.05,40,.8,-3,8,1],hujan:[1800,.03,5000,.05,110,.4,0,14,1,0,'logam']
}

// Embusan [naik, surut] detik, lapis [Hz, q, kuat, gerak, putaran], bunyi jarang [efek, bahan, selang min, maks, kuat].
const tempat={
  teluk:[[1.8,4.4],[[380,.5,.4,.7],[2300,.6,.13,.9],[800,.7,.08,.4]],[['cipratan','air',4,11,.06],['ketuk','air',1.5,6,.1]]],
  cincin:[[3,5],[[1250,4,.32,.7],[3800,.8,.06,.4],[180,.4,.08,.2]],[['ketuk','es',.4,2.6,.09]]],
  nebula:[[2.5,5],[[130,.5,.3,.25],[220,5,.4,.3],[800,.8,.12,.5]],[['mesin','logam',3,8,.08]]],
  prisma:[[1.4,2.4],[[650,.6,.15,.2],[5600,4,.18,.85],[1900,6,.24,.6]],[['ketuk','kaca',.8,3.6,.07]]],
  awan:[[2.2,3.6],[[430,1.2,.5,.75],[1200,5,.36,.9],[3000,.7,.06,.8]],[]],
  hujan:[[3,6],[[3600,.4,.2,.2],[2600,.3,.17,.25,'hujan'],[800,.3,.08,.15,'air']],[['ketuk','air',.3,1.6,.1]]],
  malam:[[2.6,6.5],[[300,.5,.36,.75],[900,.6,.12,.9]],[['cipratan','air',6,15,.05]]],
  orbit:[[4,7],[[270,.6,.17,.4],[1500,1.5,.09,.7]],[['dekat','kaca',5,13,.03]]]
}
export const daftarBunyi=Object.keys(cue),daftarBahan=Object.keys(zat),daftarSuasana=Object.keys(tempat)

// Satu meja untuk semua racikan, karena masing-masing selesai dalam sekali jalan. Di ujung meja, ekor bunyi
// masuk lagi ke awal. Itu sebabnya putaran tidak punya sambungan.
let meja,x,r,biji,ujung
function gelar(detik,acak){
  x=(meja||=new Float32Array(4*R)).subarray(0,detik*R).fill(0)
  r=acak;biji=r()*2**32|0;ujung=0
}
// Satu resonansi yang meluruh, dihitung dua sampel sekali jalan. naik: gelembung makin kecil, nadanya meninggi.
function dering(t,f,a,tau,naik=0){
  const y=x,N=y.length,e=exp(-1/(tau*R)),q=e*e
  let w=2*PI*f/R,i=2*round(t*R/2)%N,n=2*round(3*tau*R)
  if(w>2.8)return
  ujung=max(ujung,i+n)
  for(let u=0,v=a*e*sin(w);n>0;w*=1+naik*32/R){
    const c=2*e*cos(w),c2=c*c-q,cq=c*q,k=min(N,i+min(n,naik?32:N))
    n-=k-i
    for(;i<k;i+=2){
      const z=c*v-q*u
      y[i]+=u;y[i+1]+=v
      v=c2*v-cq*u;u=z
    }
    if(i>=N)i=0
  }
}
// Derau tersaring dari f1 ke f2. Penapis dan selubung cukup dihitung tiap 32 sampel. serang: bagian yang naik,
// atau bila negatif naik dan turunnya sama, jadi ujungnya bisa saling menutup.
function d(t,lama,f1,f2,a,q=1,serang=.15){
  const y=x,N=y.length,n=lama*R|0
  const bentuk=u=>a*(serang<0?sin(PI/2*min(1,u/-serang,(1-u)/-serang)):u<serang?sin(PI/2*u/serang)**2:((1-u)/(1-serang))**2)
  let i=round(t*R)%N,s1=0,s2=0,l=0
  ujung=max(ujung,i+n)
  a*=sqrt(1500*q/sqrt(f1*f2))/q
  for(let k=0;k<n;){
    const f=min(.45,f1*(f2/f1)**(k/n)/R),g=tan(PI*f),m=1/(1+g*(g+1/q)),h=1-exp(-9.4*f),s=min(N,i+min(n-k,32))
    let e=bentuk(k/n)
    k+=s-i
    const de=(bentuk(k/n)-e)/(s-i)
    for(;i<s;i++){
      biji=Math.imul(biji,1664525)+1013904223|0
      const v=m*(s1+g*(biji/2147483648-s2)),z=s2+g*v
      s1=2*v-s1;s2=2*z-s2
      l+=h*(v-l) // Penapis kedua membuang desis di atas nadanya.
      y[i]+=l*e
      e+=de
    }
    if(i>=N)i=0
  }
}
function p(t,b,a=1,nada=0,lembut=0){
  const [f,redaman,rasio,turun,kd,fd,ld]=zat[b],s=2**(nada/12),cair=b==='air'
  rasio.forEach((m,i)=>{
    const g=f*s*m*(.98+.04*r()),tau=1/(PI*g*redaman),k=a*m**(-turun-lembut)*(.7+.6*r())*(i&&r()<.5?-1:1)
    const mulai=t+cair*i*(.02+.03*r()),naik=cair*(.1+.15*r())/tau
    // Kembaran yang cepat padam membuat awal pukulan mulus tanpa selubung tersendiri.
    dering(mulai,g,k,tau,naik);dering(mulai,g,-k,1/(1/tau+1/(.0002+.006*lembut)),naik)
  })
  if(b==='kertas')kali(4,()=>d(t+.05*r(),.004+.02*r(),fd*s*(.7+.8*r()),fd*s,a*r(),1,.1))
  else d(t,ld*(1+2*lembut),fd*s,fd*s*.7,a*kd*(1-.5*min(1,lembut)),.8,b==='kain'?.2:.06)
}
function j(t,b,a){d(t,.09,190,95,a*zat[b][7],1.1,.05)}

// Gema kecil: lima penyebar berantai yang jaraknya sebanding dengan lamanya.
function ruang(T){
  const n=ujung=min(x.length,ujung+T*R|0),o=x.slice(0,n)
  for(const m of [.0015,.0043,.0107,.0243,.0515]){
    const D=m*T*R|0,y=new Float32Array(n)
    let l=0
    for(let i=0;i<n;i++){
      l+=.6*((i<D?0:y[i-D])-l)+1e-20 // Bilangan yang terlalu kecil membuat prosesor lambat sekali.
      const v=o[i]+.7*l
      y[i]=v;o[i]=l-.7*v
    }
  }
  kali(n,i=>{x[i]+=.35*o[i]})
}
// Samakan kenyaringan semua bunyi menurut 150 ms terkeras dengan bobot telinga. Pukulan pendek sedikit didorong
// ke lengkung halus supaya tidak kalah dari bunyi panjang. Puncaknya selalu di bawah 0,5.
function rata(utuh){
  const blok=[]
  let n=utuh?x.length:min(ujung,x.length),puncak=0,a=0,b=0,jumlah=0,keras=0
  for(let i=0;i<n;i++){
    const v=x[i]
    puncak=max(puncak,v,-v)
    a+=.025*(v-a);b+=.28*(v-a-b)
    const z=1.6*(v-a)-.6*b
    jumlah+=z*z
    if(i%160===159||i===n-1){blok.push(jumlah);keras=max(keras,jumlah-(blok.at(-31)||0))}
  }
  const g=2*min(.9/puncak,.095/sqrt(keras/4800))
  while(!utuh&&abs(x[n-1]*g)<.001)n--
  const y=x.slice(0,n)
  for(let i=0;i<n;i++){
    const v=g*y[i],w=v*v
    y[i]=.5*v*(27+w)/(27+9*w)*(utuh?1:sin(PI/2*min(1,(n-1-i)/800))**2)
  }
  return y
}

/** Racik satu efek menjadi gelombang mono 32 kHz. Tidak butuh Web Audio, jadi bisa diuji di Node. */
export function racik(nama,{bahan,lama=1.2,acak=Math.random}={}){
  const [,,baku,gema,resep]=cue[nama]
  gelar(4,acak)
  resep(bahan||baku,lama)
  if(gema)ruang(gema)
  return rata()
}
/** Racik putaran tiga detik untuk mesinHidup, atau derau empat detik untuk latar bila tanpa nama. */
export function racikPutaran(nama,acak=Math.random){
  const [f,a,f2,a2,banyak,kuat,nada,rentang,kacau,embus,benda=nama]=putaran[nama]||[]
  gelar(nama?3:4,acak)
  if(!nama)kali(7,i=>d(0,4.4,90*2.2**i,90*2.2**i,1,.5,-1/11))
  else{d(0,3.3,f,f,a,.8,-1/11);d(0,3.3,f2,f2,a2,.6,-1/11)}
  kali(banyak,i=>{
    const t=3*(i+kacau*r())/banyak
    p(t,benda,kuat*(.3+.7*r()),nada+rentang*r(),.4)
    if(embus)d(t,.24,480,200,embus*(.6+.4*r()),.7,.2)
  })
  return rata(true)
}

/** env: jendela atau tiruannya. env.acak membuat hasilnya bisa diulang. sound: hasil createSound. */
export function buatBunyi(env,sound){
  const acak=env.acak||Math.random,simpanan=new Map(),semua=new Set(),mesin=new Map(),peredam=new Set(),keliru=new Set(),akhir={}
  let ctx,volume,efek,latar,detak,tidur,pemanas,sesi,kini,antre,mau=null,boleh=true,macet=0,kaki=1

  const nyala=()=>ctx&&sound.enabled&&(ctx.state==='running'||!!ctx.startRendering)
  // Salah ketik nama harus ketahuan di tes (env.ketat), tetapi tidak boleh menghentikan permainan anak.
  function salah(jenis,nama){
    const pesan=`${jenis} "${nama}" tidak ada`
    if(env.ketat)throw Error(pesan)
    if(!keliru.has(pesan))console.warn(pesan)
    keliru.add(pesan)
    return false
  }
  function keran(nilai,ke){
    const g=ctx.createGain()
    g.gain.value=nilai;g.connect(ke)
    return g
  }
  // setTargetAtTime berangkat dari nilai saat itu, jadi perubahan yang bertumpuk tidak berbunyi klik.
  const geser=(param,nilai,lama,t=ctx.currentTime)=>param.setTargetAtTime(nilai,t,lama/3)

  function bangun(){
    ctx=new (env.AudioContext||env.webkitAudioContext)()
    // Pembatas halus: lurus sampai -6 dB, lalu melengkung dan tidak pernah lewat -3 dB. Kompresor bawaan browser
    // tidak dipakai karena menelan bunyi pertama dan menunda semuanya 6 ms.
    const batas=ctx.createWaveShaper()
    batas.curve=Float32Array.from({length:2049},(_,i)=>{const v=i/256-4,a=abs(v);return Math.sign(v)*(a<.5?a:.5+.2*tanh((a-.5)/.2))})
    batas.connect(ctx.destination)
    volume=keran(.25,batas);efek=keran(1,volume);latar=keran(1,volume)
    aturRedam()
  }
  function buang(){
    clearInterval(detak);clearTimeout(tidur)
    for(const v of semua){try{v.s.stop()}catch{}v.lepas()}
    for(const m of mesin.values())m.v=null
    for(const n of [efek,latar,volume])n?.disconnect()
    try{ctx.close().catch(()=>{})}catch{}
    if(sesi?.type==='playback')sesi.type='auto'
    macet=0;detak=tidur=ctx=kini=sesi=null
  }

  // Satu sumber: penyangga → [saringan] → volume → [kiri-kanan] → tujuan. Dengan dari, penyangganya berputar terus.
  function pasang(ke,buffer,{t=ctx.currentTime,laju=1,kuat=1,pan=0,saring,dari}){
    const s=ctx.createBufferSource(),rantai=[s]
    const v={s,t,ke,kuat,rantai,lama:buffer.length/R/laju,lepas(){rantai.forEach(n=>n.disconnect());semua.delete(v)}}
    if(pan&&ctx.createStereoPanner){
      const n=ctx.createStereoPanner()
      n.pan.value=jepit(pan,-1,1);n.connect(ke);rantai.push(ke=n)
    }
    rantai.push(v.g=ke=keran(kuat,ke))
    if(saring){
      const f=v.f=ctx.createBiquadFilter()
      ;[f.type,f.frequency.value,f.Q.value]=saring
      f.frequency.automationRate='k-rate';f.connect(ke);rantai.push(ke=f)
    }
    s.buffer=buffer;s.loop=dari>=0;s.playbackRate.value=laju
    s.connect(ke);s.onended=v.lepas;s.start(t,dari||0)
    semua.add(v)
    return v
  }
  function henti(v,lama=.03){
    v.efek=false
    geser(v.g.gain,0,lama)
    v.s.stop(ctx.currentTime+lama*2)
  }
  // Hasil racikan disimpan, dan yang paling lama menganggur dibuang. Sebelum audio bangun, isinya gelombang mentah.
  function ambil(kunci,buat){
    let b=simpanan.get(kunci)||buat()
    if(ctx&&b.subarray){
      const y=b
      b=ctx.createBuffer(1,y.length,R)
      b.getChannelData(0).set(y)
    }
    simpanan.delete(kunci);simpanan.set(kunci,b)
    if(simpanan.size>72)simpanan.delete(simpanan.keys().next().value)
    return b
  }
  const ambilCue=(nama,bahan=cue[nama][2],lama=1.2)=>ambil([nama,bahan,nama==='tuang'&&lama,cue[nama][1]<.5&&acak()*3|0].join(),
    ()=>racik(nama,{bahan,lama,acak}))
  const ambilPutaran=nama=>ambil('putar '+nama,()=>racikPutaran(nama,acak))
  // Racikan berat disiapkan satu per satu selagi dunia masih dimuat, supaya gambar tidak tersendat sesudahnya.
  const dingin=[()=>ambilPutaran(),...daftarBunyi.filter(n=>cue[n][1]>=.5).map(n=>()=>ambilCue(n))]
  function hangatkan(){
    pemanas=null
    if(sound.enabled)dingin.shift()?.()
    if(sound.enabled&&dingin.length)pemanas=setTimeout(hangatkan,90)
  }
  if(sound.enabled)pemanas=setTimeout(hangatkan,90)

  /** Buat atau bangunkan audio. Semua sebelum await berjalan di dalam gestur, seperti yang diminta browser. */
  async function siap(){
    if(!sound.enabled)jeda()
    if(!sound.enabled||env.document?.hidden||env.navigator?.userActivation?.hasBeenActive===false)return false
    // Sesudah telepon, iOS kadang menahan konteks lama selamanya. Dua kali macet berarti buat yang baru.
    if(ctx?.state==='closed'||macet>1)buang()
    if(!ctx)try{bangun()}catch{buang();return false}
    // Di iPhone, ikuti volume media seperti suara guru, bukan sakelar dering.
    const s=env.navigator?.audioSession,c=ctx
    if(s?.type==='auto'){s.type='playback';sesi=s}
    if(tidur){clearTimeout(tidur);tidur=null;geser(volume.gain,.25,.02)}
    detak||=setInterval(segarkan,700)
    if(!nyala()){
      let batas
      try{await Promise.race([c.resume(),new Promise(ya=>{batas=setTimeout(ya,1500)})])}catch{}
      clearTimeout(batas)
      if(c!==ctx)return false
      if(!nyala()){macet+=c.state==='interrupted';return false}
    }
    macet=0
    segarkan()
    if(dingin.length)pemanas||=setTimeout(hangatkan,700)
    // Sentuhan pertama ikut berbunyi begitu audio bangun, asalkan belum terlambat.
    if(antre&&Date.now()-antre[2]<500)main(...antre)
    antre=null
    return true
  }

  function main(nama,opsi={}){
    const c=cue[nama]
    let {bahan,kuat=1,nada=0,pan=0,tunda=0,lama=1.2}=opsi
    if(!c)return salah('Bunyi',nama)
    if(bahan&&!zat[bahan])bahan=salah('Bahan',bahan)
    if(!sound.enabled||env.document?.hidden)return false
    if(!nyala()){antre=[nama,opsi,Date.now()];return false}
    const t=ctx.currentTime+max(0,tunda),ramai=[...semua].filter(v=>v.efek),sisa=v=>v.kuat*(1-(t-v.t)/v.lama)
    if(abs(t-(akhir[nama]??-9))<c[1])return false
    akhir[nama]=t
    if(ramai.length>13)henti(ramai.reduce((a,b)=>sisa(b)<sisa(a)?b:a))
    if(nama==='langkah')nada+=(kaki=-kaki)*1.1
    pasang(efek,ambilCue(nama,bahan||c[2],round(4*jepit(lama,.4,3))/4),{t,pan,
      laju:2**(jepit(nada,-12,12)/12)*(1+(c[1]<.5?.06:.01)*(acak()-.5)),
      kuat:jepit(kuat,0,1.5)*10**(c[0]/20)*(.92+.16*acak())/sqrt(1+ramai.length/5)}).efek=true
    return true
  }

  function bukaLatar(nama,lama){
    const [[naik,surut],lapis,acara]=tempat[nama],bus=keran(0,latar)
    const suara=lapis.map(([hz,q,kuat,,putar],i)=>pasang(bus,ambilPutaran(putar),
      {laju:.9+.11*i,dari:3*acak(),saring:['bandpass',hz,q],kuat,pan:[-.5,.5][i]}))
    let angin=ctx.currentTime
    const giliran=acara.map(a=>angin+.4+a[3]*acak())
    suara[0].rantai.push(bus) // Ikut dilepas begitu latar ini selesai.
    geser(bus.gain,1,lama)
    // Embusan dan bunyi jarang dijadwalkan tiga detik di depan, atau sampai habis di OfflineAudioContext.
    kini={nama,bus,jadwal(){
      const awal=ctx.currentTime,sampai=ctx.startRendering?ctx.length/ctx.sampleRate:awal+3
      while(angin<sampai){
        const t=max(angin,awal),besar=.6+.4*acak()
        suara.forEach(({g,f,s},i)=>{
          const [hz,,kuat,gerak]=lapis[i],mulai=t+.3*i
          // Lajunya ikut berubah sedikit supaya telinga tidak mengenali putaran yang sama.
          geser(s.playbackRate,(.9+.11*i)*(.92+.16*acak()),naik+surut,mulai)
          for(const [a,lama,t] of [[besar,naik,mulai],[0,surut,mulai+naik]]){
            geser(g.gain,kuat*(1-gerak+gerak*a),lama,t);geser(f.frequency,hz*(1+gerak*(.55*a-.25)),lama,t)
          }
        })
        angin=t+naik+surut*(.6+.8*acak())
      }
      acara.forEach(([nama,bahan,dari,hingga,kuat],i)=>{
        while(giliran[i]<sampai){
          const t=max(giliran[i],awal)
          pasang(bus,ambilCue(nama,bahan),{t,laju:.8+.45*acak(),kuat:kuat*(.3+.7*acak()),pan:1.6*acak()-.8})
          giliran[i]=t+dari+(hingga-dari)*acak()**1.5
        }
      })
    }}
  }
  // Cocokkan yang berbunyi dengan yang diminta. Dipanggil tiap perubahan dan tiap 0,7 detik.
  function segarkan(lama=1.2){
    if(!sound.enabled)return jeda()
    if(!nyala())return
    const nama=boleh?mau:null
    if(kini&&kini.nama!==nama){
      geser(kini.bus.gain,0,lama)
      for(const v of semua)if(v.ke===kini.bus)v.s.stop(ctx.currentTime+lama*2)
      kini=null
    }
    if(nama&&!kini){
      // Putaran khusus diracik satu per giliran supaya layar tidak membeku saat dunia hujan dibuka.
      const belum=!ctx.startRendering&&tempat[nama][1].find(l=>l[4]&&!simpanan.has('putar '+l[4]))
      if(belum){ambilPutaran(belum[4]);setTimeout(segarkan,20,lama)}
      else bukaLatar(nama,lama)
    }
    kini?.jadwal()
    mesin.forEach(m=>m.atur())
  }
  function suasana(nama,{lama=1.6}={}){
    if(nama&&!tempat[nama])return salah('Suasana',nama)
    mau=nama||null
    segarkan(max(.05,lama))
  }

  function mesinHidup(id,{bahan='logam',laju=.5,kuat=1}={}){
    if(!putaran[bahan])bahan=salah('Bahan',bahan)||'logam'
    let m=mesin.get(id)
    if(m&&m.bahan!==bahan)m=m.henti()
    if(!m){
      if(mesin.size>2)[...mesin.values()].reduce((a,b)=>b.kuat*b.laju<a.kuat*a.laju?b:a).henti()
      m={bahan,
        atur({laju=m.laju,kuat=m.kuat}={}){
          m.laju=jepit(laju,0,1);m.kuat=jepit(kuat,0,1.5)
          if(mesin.get(id)!==m||!nyala())return
          if(!m.v){
            m.v=pasang(efek,ambilPutaran(bahan),{dari:3*acak(),saring:['lowpass',800,.5],kuat:0})
            m.lalu=[9,9]
          }
          // Boleh dipanggil tiap bingkai: perubahan yang tidak terdengar dilewati.
          if(abs(m.laju-m.lalu[0])+abs(m.kuat-m.lalu[1])<.01)return
          m.lalu=[m.laju,m.kuat]
          geser(m.v.s.playbackRate,.6+.8*m.laju,.6);geser(m.v.f.frequency,700*2**(3.2*m.laju),.6)
          geser(m.v.g.gain,.4*m.kuat*sqrt(m.laju),.6)
        },
        henti(){
          if(mesin.get(id)===m)mesin.delete(id)
          if(m.v)henti(m.v,.4)
          m.v=null
        }}
      mesin.set(id,m)
    }
    m.atur({laju,kuat})
    return m
  }

  // Tombol guru menyala lagi di setiap kalimat tetapi padam sekali, jadi yang dihitung sumbernya, bukan panggilannya.
  function redam(ya,sumber='guru'){
    const tadi=!peredam.size
    peredam[ya?'add':'delete'](sumber)
    if(ctx&&tadi!==!peredam.size)aturRedam()
  }
  function aturRedam(){
    const ada=peredam.size,lama=ada?.25:1
    geser(efek.gain,ada?.5:1,lama);geser(latar.gain,ada?.3:1,lama)
  }
  // Semua diam dan prosesor bebas. Dipakai saat halaman tersembunyi dan saat suara dimatikan.
  function jeda(){
    if(!ctx||tidur)return
    clearInterval(detak);detak=null
    geser(volume.gain,0,.03)
    tidur=setTimeout(()=>{ctx?.suspend().catch(()=>{})},60)
  }
  return {
    siap,main,suasana,mesinHidup,redam,jeda,daftar:daftarBunyi,
    lanjut:async()=>!!ctx&&siap(),
    aturSuasana(ya){boleh=!!ya;segarkan(.6)},
    get suasanaAktif(){return boleh},
    tutup(){buang();clearTimeout(pemanas);mesin.clear();simpanan.clear();peredam.clear();antre=mau=pemanas=null}
  }
}
