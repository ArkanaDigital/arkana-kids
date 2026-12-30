// Kila, Tera dan Lipat. Ketiganya benda: lentera tembaga, kompas biru dan kapal logam terlipat.
// Wajah, tangan dan kaki berada di grup terpisah supaya "mode polos" bisa menyembunyikannya sepenuhnya.
import {BufferGeometry,Float32BufferAttribute,Group,Mesh,PlaneGeometry,PointLight,Quaternion,Vector3,Euler,mergeGeometries} from './tiga.mjs'
import {TAU,bintang,bola,bubut,cincin,kotak,lengkungProfil,pahat,papan,perakit,tabung,tali,titikBintang,uvKotak,jepit} from './bentuk.mjs'
import {pegas,redam} from './gerak.mjs'

const {PI,sin,cos,abs,max,min,atan2,hypot,sqrt}=Math

// mata: lebar,tinggi · alis: sudut,angkat · mulut · badan: condong,tinggi · terang untuk Kila
export const rasa={
  tenang:{mata:[1,1],alis:[0,0],mulut:'senyum',condong:0,tegak:1,terang:1},
  senang:{mata:[1.06,.82],alis:[.12,.02],mulut:'lebar',condong:-.03,tegak:1.03,terang:1.25},
  semangat:{mata:[1.1,1.08],alis:[-.1,.03],mulut:'lebar',condong:.07,tegak:1.05,terang:1.35},
  heran:{mata:[1.12,1.16],alis:[.05,.055],mulut:'bulat',condong:-.05,tegak:1.03,terang:1.05},
  cemas:{mata:[.96,1.04],alis:[.34,.02],mulut:'gelisah',condong:-.05,tegak:.965,terang:.7},
  sedih:{mata:[.98,.8],alis:[.36,0],mulut:'turun',condong:.07,tegak:.94,terang:.55},
  malu:{mata:[.96,.72],alis:[.2,.01],mulut:'kecil',condong:.05,tegak:.96,terang:.85}
}

function lengkungMulut(jenis){
  const g=(titik,r=.0125)=>tali(titik.map(([x,y])=>[x,y,-x*x*.9]),{r,sisi:7,ruas:14})
  if(jenis==='senyum')return g([[-.062,.016],[-.034,-.008],[0,-.018],[.034,-.008],[.062,.016]])
  if(jenis==='kecil')return g([[-.03,.004],[0,-.008],[.03,.004]])
  if(jenis==='turun')return g([[-.045,-.014],[0,.01],[.045,-.014]])
  if(jenis==='gelisah')return g([[-.055,-.006],[-.026,.01],[0,-.006],[.026,.01],[.055,-.006]])
  if(jenis==='bulat')return bola(1,{sisi:16}).translate(0,-1,0).scale(.03,.038,.014)
  // Mulut terbuka lebar: bibir atas hampir lurus, bawahnya membulat.
  const t=[]
  for(let i=0;i<=10;i++){const f=i/10*2-1;t.push([f*.078,.018-.008*(1-f*f)])}
  for(let i=10;i>=0;i--){const f=i/10*2-1;t.push([f*.078,.018-.072*sqrt(max(0,1-f*f))])}
  return pahat(t.slice(0,-1).reverse(),.016,{r:.004})
}

/** Wajah yang ditempelkan di permukaan lengkung. `z(x,y)` memberi kedalaman permukaan itu. */
function buatWajah(M,{jarak=.115,y=0,besar=1,z=()=>0,mulutY=-.13,pipi='#ff8a5c',alis=true}){
  const g=new Group(),hitam=M.bahan('mainan',{warna:'#1b1410',kasar:.18,lapuk:[0,0,0,0]}),putih=M.bahan('polos',{warna:'#ffffff',kasar:.2,pancar:'#ffffff',terang:.5})
  const mata=[],alisan=[],mulut={}
  for(const s of [-1,1]){
    const m=new Group()
    m.position.set(s*jarak*besar,y,z(s*jarak*besar,y)+.004)
    m.rotation.y=s*.3
    const bulat=new Mesh(bola(1,{sisi:20}).translate(0,-1,0).scale(.05*besar,.07*besar,.026*besar),hitam)
    const titik=(r,x,y)=>bola(1,{sisi:10}).translate(0,-1,0).scale(r*besar,r*1.24*besar,r*.53*besar).translate(x*besar,y*besar,0)
    const kilau=new Mesh(mergeGeometries([titik(.017,.015,.028),titik(.0085,-.016,-.024)]),putih)
    kilau.position.z=.022*besar
    m.add(bulat,kilau)
    m.userData.kilau=kilau
    g.add(m);mata.push(m)
    if(alis){
      const a=new Mesh(tali([[-.036*besar,-.004,0],[0,.008,.004],[.036*besar,-.004,0]],{r:.0095*besar,sisi:6,ruas:8}),hitam)
      a.position.set(s*jarak*besar,y+.108*besar,z(s*jarak*besar,y+.108*besar)+.008)
      a.rotation.y=s*.3
      a.userData.y=a.position.y
      g.add(a);alisan.push(a)
    }
    const p=new Mesh(new PlaneGeometry(.12*besar,.085*besar),M.pendar({warna:pipi,kuat:.32}))
    p.position.set(s*jarak*1.62*besar,y-.085*besar,z(s*jarak*1.62*besar,y-.085*besar)+.012)
    p.rotation.y=s*.62
    g.add(p)
  }
  const pusat=new Group()
  pusat.position.set(0,y+mulutY*besar,z(0,y+mulutY*besar)+.008)
  pusat.scale.setScalar(besar)
  for(const j of ['senyum','kecil','turun','gelisah','bulat','lebar']){
    const m=new Mesh(lengkungMulut(j),hitam)
    m.visible=j==='senyum'
    if(j==='lebar'){
      const lidah=new Mesh(bola(1,{sisi:12}).translate(0,-1,0).scale(.034,.018,.008),M.bahan('mainan',{warna:'#e8705a',kasar:.5,lapuk:[0,0,0,0]}))
      lidah.position.set(0,-.036,.007)
      m.add(lidah)
    }
    mulut[j]=m
    pusat.add(m)
  }
  g.add(pusat)
  g.traverse(x=>{if(x.isMesh)x.castShadow=false})
  return {g,mata,alis:alisan,mulut,pusat}
}

function anggota(M,{kaki,tangan,warna,warnaSepatu,tebal=.028}){
  const g=new Group(),K=[],T=[]
  const satu=(di,isi)=>{const h=new Group(),R=perakit(M,{ao:false,uvAcak:false});h.position.set(...di);isi(R);R.jadi(h,{nama:'anggota',diam:false});return h}
  for(const s of [-1,1]){
    const k=satu([s*kaki.x,kaki.y,0],R=>R
      .pasang('mainan',tabung(tebal,tebal,kaki.y-.05,{sisi:8,r:0}),{y:-(kaki.y-.05),warna})
      .pasang('mainan',bola(1,{sisi:14,busur:PI*.62}).translate(0,-1,0).scale(.078,.088,.115),{y:-kaki.y+.034,z:.026,warna:warnaSepatu})
      .pasang('mainan',tabung(.079,.079,.03,{sisi:14,r:.01}).scale(1,1,1.42),{y:-kaki.y,z:.026,warna:'#2c3038'}))
    const t=satu([s*tangan.x,tangan.y,tangan.z||0],R=>R
      .pasang('mainan',tali([[0,0,0],[s*.07,-.045,.012],[s*.1,-.13,.03]],{r:tebal*.82,sisi:7,ruas:9}),{warna})
      .pasang('mainan',bola(1,{sisi:14}).translate(0,-1,0).scale(.052,.056,.05),{x:s*.105,y:-.17,z:.036,warna:warnaSepatu})
      .pasang('mainan',bola(1,{sisi:9}).translate(0,-1,0).scale(.02,.028,.02),{x:s*.066,y:-.15,z:.062,warna:warnaSepatu}))
    g.add(k);K.push(k);T.push(t)
  }
  return {g,kaki:K,tangan:T}
}

/** Rangka bersama: berdiri, berjalan melompat kecil, menoleh, berkedip, berbicara. */
function hidupkan(M,o){
  const {akar,badan,wajah,anggota:A,kakiTinggi=.16}=o
  const T={akar,badan,nama:o.nama,tinggi:o.tinggi,rasa:'tenang',bicara:false,polos:false,berjalan:false,sibukTangan:null,hadap:0,kepala:new Vector3()}
  const arah=pegas(0,{kaku:10}),condong=pegas(0,{kaku:8}),tegak=pegas(1,{kaku:14,redam:.55}),lirik=[pegas(0,{kaku:14}),pegas(0,{kaku:14})]
  const lengan=[0,1].map(()=>[pegas(0,{kaku:12,redam:.7}),pegas(0,{kaku:12,redam:.7})])
  let kedip=1.4,kedipT=0,mulutT=0,fase=0,r=rasa.tenang,target=null,jalur=null,laju=0,selesaiJalan=null,hop=0
  const v=new Vector3(),q=new Quaternion()

  T.aturRasa=(n='tenang')=>{
    T.rasa=rasa[n]?n:'tenang'
    r=rasa[T.rasa]
    if(wajah)for(const [j,m] of Object.entries(wajah.mulut))m.visible=j===r.mulut
    condong.tuju=r.condong;tegak.tuju=r.tegak
    o.saatRasa?.(r,T.rasa)
    M.bangun(2)
  }
  T.aturPolos=ya=>{T.polos=ya;if(wajah)wajah.g.visible=!ya;if(A){A.g.visible=!ya;for(const t of A.tangan)t.visible=!ya}o.saatPolos?.(ya)}
  T.aturBicara=ya=>{
    T.bicara=ya
    if(!ya&&wajah){for(const [j,m] of Object.entries(wajah.mulut))m.visible=j===r.mulut;wajah.pusat.scale.y=o.besarWajah||1}
    M.bangun(2)
  }
  T.aturHadap=(sudut,langsung)=>{
    let d=sudut-arah.x
    d-=TAU*Math.round(d/TAU)
    arah.tuju=arah.x+d
    if(langsung){arah.loncat(sudut);akar.rotation.y=sudut}
    M.bangun(1.5)
  }
  T.lihat=(p,langsung)=>{T.aturHadap(atan2(p.x-akar.position.x,p.z-akar.position.z),langsung)}
  T.taruh=(p,hadap)=>{T.hentikanJalan();akar.position.copy(p.isVector3?p:v.set(...p));if(hadap!==undefined)T.aturHadap(hadap,true)}
  /** Lirikan mata ke satu titik dunia, atau null untuk kembali ke depan. */
  T.lirik=p=>{target=p?new Vector3().copy(p):null}
  /** kiri, kanan: sudut angkat lengan, 0 turun, 2.6 di atas kepala. */
  T.lengan=(kiri,kanan,buka=0)=>{lengan[0][0].tuju=kiri;lengan[1][0].tuju=kanan;lengan[0][1].tuju=lengan[1][1].tuju=buka}
  T.hentikanJalan=()=>{if(jalur){jalur=null;T.berjalan=false;selesaiJalan?.(false);selesaiJalan=null}}
  /** Berjalan lewat titik-titik dunia. Janji selesai saat sampai (true) atau dihentikan (false). */
  T.jalan=(titik,{cepat=2.1}={})=>{
    T.hentikanJalan()
    jalur=titik.map(p=>p.isVector3?p.clone():new Vector3(...p))
    if(!jalur.length)return Promise.resolve(true)
    T.berjalan=true
    laju=cepat
    M.bangun(3)
    return new Promise(r=>{selesaiJalan=r})
  }
  /** Lompatan kegirangan di tempat. */
  T.lonjak=(kali=2,tinggi=.28)=>{
    const y=badan.position.y
    return M.gerak.dari(.42*kali,(_,k)=>{
      const f=k*kali%1,l=max(0,sin((f-.18)/.64*PI))
      badan.position.y=y+tinggi*l*(f>.18&&f<.82)
      tegak.x=1+(f<.18?-.12*sin(f/.18*PI):f>.82?-.1*sin((f-.82)/.18*PI):.06*l)
      if(k>=1)badan.position.y=y
    },{ease:'rata',atas:badan,saat:'lonjak'})
  }

  const henti=M.tiapTokoh((dt,t)=>{
    if(jalur){
      const p=jalur[0]
      v.copy(p).sub(akar.position)
      const j=hypot(v.x,v.z),langkah=laju*dt
      if(j<=langkah){
        akar.position.copy(p)
        jalur.shift()
        if(!jalur.length){jalur=null;T.berjalan=false;const f=selesaiJalan;selesaiJalan=null;f?.(true)}
      }else{
        const y=akar.position.y+(p.y-akar.position.y)*min(1,langkah/j)
        akar.position.x+=v.x/j*langkah;akar.position.z+=v.z/j*langkah;akar.position.y=y
        T.aturHadap(atan2(v.x,v.z))
      }
      M.bayangKotor=true
    }
    hop=redam(hop,T.berjalan?1:0,9,dt)
    fase+=dt*(T.berjalan?laju*4.6:0)
    const ayun=sin(fase),naik=abs(cos(fase))
    akar.rotation.y=arah.maju(dt)
    const nafas=M.diam?0:sin(t*2.1+(o.geser||0))*.008
    tegak.maju(dt)
    const s=tegak.x+nafas+hop*(naik*.05-.025)
    badan.scale.set(1/sqrt(s),s,1/sqrt(s))
    badan.rotation.x=condong.maju(dt)+hop*.09
    badan.rotation.z=hop*ayun*.055
    o.angkat&&(o.angkat.position.y=hop*naik*.07)
    if(A){
      A.kaki[0].rotation.x=hop*ayun*.85;A.kaki[1].rotation.x=-hop*ayun*.85
      A.tangan.forEach((h,i)=>{
        const s=i?1:-1,a=lengan[i][0].maju(dt),b=lengan[i][1].maju(dt)
        h.rotation.x=-hop*ayun*.7*s*(a<.4?1:.2)-a*.42
        h.rotation.z=s*(.1+a*.92+b*.5+hop*.1)
      })
    }
    if(wajah&&!T.polos){
      if((kedip-=dt)<0){kedipT=.15;kedip=2.2+((t*7.3)%1)*2.6}
      kedipT=max(0,kedipT-dt)
      const k=kedipT>0?1-.9*sin(kedipT/.15*PI):1
      if(target){
        badan.worldToLocal(v.copy(target))
        const d=max(.4,hypot(v.x,v.z))
        lirik[0].tuju=jepit(v.x/d,-1,1)*.02;lirik[1].tuju=jepit((v.y-.55)/d,-1,1)*.016
      }else{lirik[0].tuju=M.diam?0:sin(t*.43+(o.geser||0))*.007;lirik[1].tuju=0}
      const lx=lirik[0].maju(dt),ly=lirik[1].maju(dt)
      wajah.mata.forEach((m,i)=>{
        m.scale.x=redam(m.scale.x,r.mata[0],14,dt)
        m.userData.h=redam(m.userData.h??1,r.mata[1],14,dt)
        m.scale.y=m.userData.h*k
        m.children[0].position.set(lx*.5,ly*.5,0)
        m.userData.kilau.position.x=lx*.8;m.userData.kilau.position.y=ly*.8
        const a=wajah.alis[i]
        if(a){const s=i?1:-1;a.rotation.z=redam(a.rotation.z,-s*r.alis[0],12,dt);a.position.y=redam(a.position.y,a.userData.y+r.alis[1],12,dt)}
      })
      if(T.bicara){
        mulutT+=dt
        const b=abs(sin(mulutT*9.3)*.6+sin(mulutT*14.1)*.4)
        for(const [j,m] of Object.entries(wajah.mulut))m.visible=j===(b>.3?'lebar':r.mulut==='lebar'?'senyum':r.mulut)
        wajah.pusat.scale.y=(o.besarWajah||1)*(b>.3?.55+b*.6:1)
      }
    }
    o.saatGerak?.(dt,t,T)
    T.kepala.set(0,o.tinggi,0).applyMatrix4(akar.matrixWorld)
  })
  M.simpanBuang(henti)
  T.aturRasa('tenang')
  return T
}

/** Kila, lentera tembaga dengan kaca madu. Cahayanya menembus lubang bintang dan jatuh ke tanah. */
export function buatKila(M,{cahaya=true}={}){
  const akar=new Group(),angkat=new Group(),badan=new Group(),kaki=.17
  akar.name='kila'
  akar.add(angkat);angkat.add(badan)
  const profil=lengkungProfil([[.225,.24],[.315,.36],[.335,.5],[.315,.66],[.235,.79]],18)
  const jari=y=>{for(let i=1;i<profil.length;i++)if(profil[i][1]>=y){const [a,b]=[profil[i-1],profil[i]],f=(y-a[1])/(b[1]-a[1]||1);return a[0]+(b[0]-a[0])*f}return profil.at(-1)[0]}
  const R=perakit(M,{ao:false})
  R.pasang('tembaga',bubut([[0,.17],[.2,.17],[.25,.185],[.262,.21],[.25,.235],[.225,.245],[.235,.262],[.21,.275],[0,.275]],{sisi:36}))
  R.pasang('tembaga',bubut([[.245,.775],[.29,.79],[.3,.812],[.285,.835],...lengkungProfil([[.275,.84],[.25,.92],[.165,1.0],[.075,1.045]],10),[.062,1.055],[.075,1.07],[.06,1.085],[0,1.085]],{sisi:36}))
  // Bilah bingkai disusun di samping dan belakang supaya wajah punya ruang.
  for(const a of [52,92,132,180,228,268,308]){const s=a*PI/180;R.pasang('kuningan',tali(profil.filter((_,i)=>i%2===0).map(([r,y])=>[sin(s)*(r+.008),y,cos(s)*(r+.008)]),{r:.011,sisi:6,ruas:14}))}
  R.pasang('kuningan',cincin(.337,.012,{sisi:36,ruas:7}),{y:.8})
  R.pasang('kuningan',cincin(.24,.011,{sisi:32,ruas:7}),{y:.25})
  R.pasang('kuningan',cincin(.066,.0125,{sisi:20,ruas:8}).rotateX(PI/2),{y:1.15})
  R.pasang('kuningan',bola(.03,{sisi:12}),{y:1.07})
  for(let i=0;i<8;i++){
    const a=TAU*(i+.5)/8
    R.di({ry:a},r=>r.pasang('lampu',bintang(.044,.02,{r:.004}),{x:0,y:.915,z:.232,rx:-.72,bahan:{terang:3.4,tanpaBayang:true}}))
  }
  R.jadi(badan,{nama:'kila',diam:false})
  const api=M.bahan('lampu',{unik:true,terang:4.6}),madu=M.bahan('madu',{unik:true})
  const nyala=new Mesh(bubut(lengkungProfil([[0,0],[.095,.07],[.1,.16],[.05,.28],[0,.38]],16),{sisi:18}),api)
  nyala.position.y=.32
  const kaca=new Mesh(bubut(profil,{sisi:40}),madu)
  kaca.renderOrder=3
  badan.add(nyala,kaca)
  const A=anggota(M,{kaki:{x:.105,y:kaki},tangan:{x:.315,y:.47},warna:'#a9603a',warnaSepatu:'#8a4a2c'})
  angkat.add(A.g)
  A.tangan.forEach(t=>badan.add(t))
  const wajah=buatWajah(M,{y:.545,z:(x,y)=>sqrt(max(0,jari(y)**2-x*x)),pipi:'#ff7a3c'})
  wajah.g.traverse(x=>{if(x.isMesh)x.renderOrder=4})
  badan.add(wajah.g)

  // Pola cahaya di tanah. Ia pindah bersama Kila dan memudar saat cahayanya mengecil.
  const kisi=M.pendar({warna:'#ffb35a',kuat:.55,pola:'kisi'}),lantai=new Mesh(new PlaneGeometry(4.6,4.6).rotateX(-PI/2),kisi)
  lantai.position.y=.035
  lantai.renderOrder=1
  akar.add(lantai)
  const lampu=cahaya&&M.mutu.nama!=='hemat'?new PointLight('#ffb066',0,7,1.7):null
  // Lampunya tinggal di dunia dan mengikuti badan. Kalau ikut disembunyikan bersama Kila, jumlah sumber cahaya berubah
  // dan semua shader harus disusun ulang di tengah cerita.
  let kuatLampu=0
  if(lampu){
    M.adegan.add(lampu)
    M.simpanBuang(M.sebelumGambar(()=>{
      let tampak=!!akar.parent
      for(let x=akar;x&&tampak;x=x.parent)tampak=x.visible
      lampu.intensity=tampak?kuatLampu:0
      if(tampak)badan.localToWorld(lampu.position.set(0,.62,.1))
    }))
  }
  const terang=pegas(1,{kaku:7})
  let kuat=1
  badan.position.y=0
  const T=hidupkan(M,{nama:'kila',akar,badan,angkat,wajah,anggota:A,tinggi:1.3,
    saatRasa:r=>{terang.tuju=r.terang*kuat},
    saatPolos:ya=>{badan.position.y=ya?-.17:0;M.benda?.anggota.aturPolos(ya)},
    saatGerak(dt,t){
      const k=terang.maju(dt)*(M.diam?1:1+.03*sin(t*7.1)+.02*sin(t*12.7))
      api.emissiveIntensity=1.2+3.6*k
      madu.emissiveIntensity=.16+.4*k
      nyala.scale.set(.8+.25*k,.7+.38*k,.8+.25*k)
      kisi.uniforms.uKuat.value=.5*k*T.cahayaTanah
      kuatLampu=2.6*k
    }})
  T.cahayaTanah=1
  /** Kekuatan cahaya dalam cerita, 0 hampir padam, 1 biasa, 2 sangat terang. */
  T.aturCahaya=n=>{kuat=n;terang.tuju=rasa[T.rasa].terang*n;M.bangun(3)}
  /** Kedipan sebagai sandi, misalnya tiga kali untuk menjawab tiga ketukan. */
  T.kedipkan=async(kali=3)=>{for(let i=0;i<kali;i++){terang.tuju=.12;await M.gerak.jeda(.24);terang.tuju=1.7*kuat;await M.gerak.jeda(.34)}terang.tuju=rasa[T.rasa].terang*kuat}
  akar.traverse(x=>{if(x.isMesh&&x!==kaca&&x!==lantai)x.receiveShadow=true})
  return T
}

/** Tera, kompas biru. Jarumnya lentur dan jujur memperlihatkan perasaannya. */
export function buatTera(M){
  const akar=new Group(),angkat=new Group(),badan=new Group(),kaki=.15,Y=.5,J=.335
  akar.name='tera'
  akar.add(angkat);angkat.add(badan)
  const R=perakit(M,{ao:false}),cakram=p=>bubut(p,{sisi:44}).rotateX(PI/2)
  R.pasang('biru',cakram([[0,-.13],[.2,-.13],[.3,-.1],[J,-.04],[J+.012,.03],[J,.075],[0,.075]]),{y:Y})
  R.pasang('kuningan',cakram([[J-.012,.05],[J+.028,.055],[J+.036,.085],[J+.02,.112],[J-.03,.116],[J-.045,.098],[J-.045,.07]]),{y:Y})
  R.pasang('kertas',cakram([[0,.078],[J-.03,.078]]),{y:Y,warna:'#fff4da'})
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=i%4===0
    R.pasang(b?'kuningan':'biru',kotak(b?.011:.006,b?.04:.022,.008,{r:0}),{x:sin(a)*(J-.075),y:Y+cos(a)*(J-.075)-0,z:.084,rz:-a})
  }
  R.pasang('kuningan',pahat(titikBintang(.12,8,.055),.008,{r:.002}),{y:Y-.045,z:.084})
  R.pasang('kuningan',tabung(.045,.036,.07,{sisi:16}),{y:Y+J+.012})
  R.pasang('biru',bola(.04,{sisi:14}),{y:Y+J+.07})
  R.pasang('kuningan',cincin(.055,.0115,{sisi:20,ruas:8}).rotateX(PI/2),{y:Y+J+.17})
  R.jadi(badan,{nama:'tera',diam:false})
  const kaca=new Mesh(bubut([[J-.035,0],[J*.82,.03],[J*.5,.052],[0,.062]],{sisi:36}).rotateX(PI/2),M.bahan('kaca'))
  kaca.position.set(0,Y,.098)
  kaca.renderOrder=4
  badan.add(kaca)
  // Dua ruas jarum mengejar arah dengan kelenturan berbeda, jadi ujungnya terlihat melambai.
  const jarum=new Group(),ujung=new Group(),merah=M.bahan('mainan',{warna:'#e4513b',kasar:.5,lapuk:[0,0,0,0]}),putih=M.bahan('mainan',{warna:'#e9edf2',kasar:.5,lapuk:[0,0,0,0]})
  jarum.position.set(0,Y-.045,.105)
  jarum.add(new Mesh(pahat([[-.022,0],[.022,0],[.017,.1],[-.017,.1]],.012,{r:.003}),merah),new Mesh(pahat([[-.022,0],[0,-.14],[.022,0]],.012,{r:.003}),putih),new Mesh(bola(.024,{sisi:12}).translate(0,-.024,.004),M.bahan('kuningan')))
  ujung.position.y=.098
  ujung.add(new Mesh(pahat([[-.017,0],[.017,0],[0,.1]],.012,{r:.003}),merah))
  jarum.add(ujung)
  badan.add(jarum)
  const A=anggota(M,{kaki:{x:.1,y:kaki+.02},tangan:{x:.345,y:.46},warna:'#b98a3c',warnaSepatu:'#274a7d'})
  angkat.add(A.g)
  A.tangan.forEach(t=>badan.add(t))
  const wajah=buatWajah(M,{y:Y+.085,besar:.92,jarak:.12,z:()=>.092,mulutY:-.255,pipi:'#ff9a7a'})
  wajah.pusat.position.y=Y-.19
  wajah.pusat.position.z=.1
  badan.add(wajah.g)
  const a=pegas(.5,{kaku:7,redam:.35}),b=pegas(.5,{kaku:5.5,redam:.28})
  let tuju=null
  const T=hidupkan(M,{nama:'tera',akar,badan,angkat,wajah,anggota:A,tinggi:1.12,geser:1.7,besarWajah:.92,
    saatRasa(r,n){a.v+=n==='cemas'?7:n==='senang'||n==='semangat'?9:3},
    saatPolos:ya=>{badan.position.y=ya?-.1:0},
    saatGerak(dt,t){
      a.tuju=tuju??(M.diam?.4:.4+.16*sin(t*.7)+(T.rasa==='cemas'?.24*sin(t*11):0))
      b.tuju=a.maju(dt)
      b.maju(dt)
      jarum.rotation.z=-a.x
      ujung.rotation.z=-jepit(a.x-b.x,-.7,.7)*1.4+(M.diam?0:.06*sin(t*3.1))
    }})
  /** Arahkan jarum ke sudut tertentu (radian, 0 ke atas), atau null supaya bebas lagi. */
  T.aturJarum=n=>{tuju=n;M.bangun(4)}
  akar.traverse(x=>{if(x.isMesh&&x!==kaca)x.receiveShadow=true})
  return T
}

/** Lipat, kapal logam terlipat dengan layar segitiga. Dudukan di haluannya masih kosong. */
export function buatLipat(M,{panjang=4.4}={}){
  const akar=new Group(),badan=new Group(),L=panjang/2,n=10
  akar.name='lipat'
  akar.add(badan)
  const lebar=f=>.86*max(0,1-abs(f)**2.3)**.72,bibir=f=>.5+.62*abs(f)**2.4,lunas=f=>-.42+.72*abs(f)**2.6
  const p=[],tri=(a,b,c)=>p.push(...a,...b,...c),quad=(a,b,c,d)=>{tri(a,b,c);tri(b,d,c)}
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const F=j=>-1+2*j/n,P=j=>{const f=F(j),x=f*L,w=lebar(f);return {k:[x,lunas(f),0],t:[x,(lunas(f)*.45+bibir(f)*.55),s*w*.78],a:[x,bibir(f),s*w],d:[x,bibir(f)-.05,s*max(0,w-.07)],l:[x,max(.1,lunas(f)+.12),s*max(0,w*.7-.05)]}}
    const A=P(i),B=P(i+1),q=(a,b,c,d)=>s>0?quad(a,b,c,d):quad(b,a,d,c)
    // Lipatan silang: tiap lajur dimiringkan bergantian seperti kertas yang dilipat lalu dibuka.
    q(A.k,B.k,A.t,B.t);q(A.t,B.t,A.a,B.a);q(A.a,B.a,A.d,B.d);q(A.d,B.d,A.l,B.l)
  }
  const kulit=new BufferGeometry()
  kulit.setAttribute('position',new Float32BufferAttribute(p,3))
  kulit.computeVertexNormals()
  const R=perakit(M,{ao:false,uvAcak:false})
  R.pasang('perak',uvKotak(kulit),{bahan:{sisi:2,kasar:1.45}})
  for(let i=0;i<9;i++){const f=-.62+i*.155;R.pasang('kayuMuda',papan(lebar(f)*1.36,.145*L*.96,.05,{biji:i+3}),{x:f*L+.05,y:.1,ry:PI/2})}
  for(const s of [-1,1])R.pasang('kuningan',tali(Array.from({length:13},(_,i)=>{const f=-1+i/6;return [f*L,bibir(f)+.012,s*lebar(f)]}),{r:.026,sisi:7,ruas:36}))
  R.pasang('kayu',tabung(.07,.045,2.7,{sisi:12}),{x:-.12,y:.12})
  R.pasang('kuningan',bola(.07,{sisi:12}),{x:-.12,y:2.8})
  R.pasang('kayu',tabung(.035,.03,1.75,{sisi:9}),{x:-.08,y:.72,rz:PI/2})
  // Dudukan lentera di haluan. Kosong sampai akhir cerita.
  R.pasang('kuningan',tali([[L*.84,bibir(.84),0],[L*.98,bibir(1)+.1,0],[L*.97,bibir(1)+.24,0]],{r:.035,sisi:8,ruas:12}))
  R.pasang('kuningan',tabung(.15,.19,.07,{sisi:20}),{x:L*.97,y:bibir(1)+.22})
  R.pasang('kuningan',cincin(.16,.02,{sisi:22,ruas:7}),{x:L*.97,y:bibir(1)+.28})
  for(const s of [-1,1])R.pasang('kuningan',bintang(.12,.03,{r:.008}),{x:-L*.46,y:.33,z:s*(lebar(-.46)*.97),ry:s>0?0:PI,rx:-s*.34})
  R.jadi(badan,{nama:'lipat',diam:false})

  // Layar segitiga digembungkan sedikit oleh angin.
  const layar=new Group(),lp=[],m=9,titikLayar=(u,v)=>{const x=-(1-v)*1.72*u,y=v*1.95+.05,b=sin(u*PI)*sin(min(1,(1-v)*1.1)*PI*.5)*.3;return [x,y,b]}
  for(let i=0;i<m;i++)for(let j=0;j<m;j++){
    const a=titikLayar(i/m,j/m),b=titikLayar((i+1)/m,j/m),c=titikLayar(i/m,(j+1)/m),d=titikLayar((i+1)/m,(j+1)/m)
    lp.push(...b,...a,...c,...b,...c,...d)
  }
  const lg=new BufferGeometry()
  lg.setAttribute('position',new Float32BufferAttribute(lp,3));lg.computeVertexNormals()
  const kain=new Mesh(uvKotak(lg),M.bahan('kain',{warna:'#f7ead0'}))
  kain.castShadow=true;kain.receiveShadow=true
  const lambang=new Mesh(bintang(.3,.012,{r:.003}),M.bahan('kain',{warna:'#2f8f97',tembus:'#1c5a60'}))
  lambang.position.set(-.62,.72,.27)
  layar.add(kain,lambang)
  layar.position.set(-.16,.75,0)
  badan.add(layar)
  const wajah=new Group()
  const bagian=[]
  for(const s of [-1,1]){
    const f=.52,w=buatWajah(M,{y:0,besar:1.9,jarak:.115,z:()=>0,mulutY:-.13,pipi:'#8fd6e6',alis:true})
    w.g.position.set(f*L,.27,s*(lebar(f)*.93+.02))
    w.g.rotation.set(0,s>0?.34:PI-.34,0,'YXZ')
    wajah.add(w.g);bagian.push(w)
  }
  badan.add(wajah)
  const gabung={g:wajah,mata:bagian.flatMap(w=>w.mata),alis:bagian.flatMap(w=>w.alis),mulut:{},pusat:{scale:{set y(n){for(const w of bagian)w.pusat.scale.y=n},get y(){return 1}}}}
  for(const j of Object.keys(bagian[0].mulut))gabung.mulut[j]={set visible(n){for(const w of bagian)w.mulut[j].visible=n},get visible(){return bagian[0].mulut[j].visible}}
  const goyang=new Euler()
  const T=hidupkan(M,{nama:'lipat',akar,badan,wajah:gabung,tinggi:1.5,geser:3.1,besarWajah:1.9,saatGerak(dt,t){
    if(M.diam)return
    badan.position.y=.035*sin(t*1.1)+.02*sin(t*1.9)
    goyang.set(.022*sin(t*.9),0,.018*sin(t*1.2+1))
    badan.rotation.x+=goyang.x;badan.rotation.z+=goyang.z
    layar.scale.z=1+.22*sin(t*1.4)
  }})
  /** Titik dudukan lentera di haluan, dalam koordinat dunia. */
  T.dudukan=()=>badan.localToWorld(new Vector3(L*.97,bibir(1)+.29,0))
  akar.traverse(x=>{if(x.isMesh)x.receiveShadow=true})
  return T
}
