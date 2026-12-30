// Model untuk nama `rupa` baku. Setiap model berdiri di y=0 dan kira-kira muat dalam kubus sisi 0.6,
// kecuali kemasan yang memang harus terlihat lebih besar daripada isinya.
import {Group,Mesh,Vector3,Box3,InstancedMesh,SphereGeometry,Matrix4,Color} from './tiga.mjs'
import {TAU,bintang,bola,bubut,cincin,gerigi,kotak,kristal,lengkungProfil,pahat,papan,perakit,tabung,tali,titikBintang,lingkaran} from './bentuk.mjs'

const {PI,sin,cos,max,min,abs,round,sqrt}=Math
export const warnaBenda={merah:'#e2553d',kuning:'#f3b83a',biru:'#3f83cf',hijau:'#58ab62',ungu:'#8d66cf',jingga:'#ef8b3b',putih:'#f3ecdd',teal:'#2b9a9b',merahmuda:'#ee8f98',hitam:'#39414e'}
const W=(b,baku)=>warnaBenda[b.warna]||b.warna||baku

/** Tempat tulisan pada benda: [x,y,z,ry,rx,tinggi huruf, lebar maksimum]. */
const depan=(y,z,t=.2,maks=.5)=>[0,y,z,0,0,t,maks]

const model={
  // Balok kayu mainan dengan pelat bintang kecil di tiap sisinya.
  balok(R,b){
    const s=.5*(b.besar||1),l=s*(b.panjang||1)
    R.pasang('mainan',kotak(l,s,s,{r:.07*s/.5,ruas:3}),{warna:W(b,'#e2553d')})
    for(const [x,z,ry] of [[0,s/2,0],[0,-s/2,PI],[l/2,0,PI/2],[-l/2,0,-PI/2]])R.pasang('mainan',bintang(s*.23,.016,{r:.004}),{x,y:s/2,z,ry,warna:'#fff3d6'})
    return depan(s/2,s/2+.012,s*.5,s*.8)
  },
  // Sel energi: kapsul kaca bercahaya dengan tutup kuningan.
  sel(R,b){
    R.pasang('kuningan',tabung(.105,.105,.07,{sisi:16}))
    R.pasang('lampu',tabung(.082,.082,.24,{sisi:14}),{y:.05,bahan:{warna:W(b,'#ffd36b'),pancar:W(b,'#ffb23e'),terang:1.5}})
    R.pasang('kuningan',tabung(.105,.1,.06,{sisi:16}),{y:.27})
    R.pasang('kuningan',tabung(.045,.04,.045,{sisi:12}),{y:.33})
    return depan(.17,.09,.1,.16)
  },
  baterai(R,b){
    const s=b.besar||1
    R.pasang('mainan',tabung(.2,.2,.46,{sisi:24,r:.03}),{warna:W(b,'#2b9a9b'),s})
    R.pasang('kuningan',tabung(.205,.205,.09,{sisi:24,r:.02}),{y:.4*s,s})
    R.pasang('kuningan',tabung(.085,.075,.08,{sisi:16}),{y:.48*s,s})
    R.pasang('lampu',cincin(.202,.014,{sisi:24,ruas:6}),{y:.1*s,s,bahan:{terang:2}})
    return depan(.26*s,.205*s,.17*s,.3*s)
  },
  // Sepuluh sel dalam satu rak. Terlihat bisa dihitung.
  batang(R,b){
    R.pasang('kayu',kotak(1.02,.09,.24,{r:.03}),{warna:'#a9713f'})
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.098
      R.pasang('lampu',tabung(.04,.04,.24,{sisi:9}),{x,y:.08,bahan:{warna:W(b,'#ffd36b'),pancar:W(b,'#ffb23e'),terang:1.4}})
      R.pasang('kuningan',tabung(.046,.046,.035,{sisi:9}),{x,y:.31})
    }
    for(const s of [-1,1])R.pasang('kuningan',kotak(.03,.4,.2,{r:.01}),{x:s*.505})
    R.pasang('kuningan',tali([[-.5,.38,0],[-.25,.46,0],[.25,.46,0],[.5,.38,0]],{r:.016,sisi:6,ruas:14}))
    return depan(.2,.13,.16,.7)
  },
  // Seratus sel: sepuluh kali sepuluh jendela kecil di satu kubus.
  kubus(R,b){
    R.pasang('kayu',kotak(.86,.8,.86,{r:.05,ruas:2}),{warna:'#8d5c34'})
    for(const [ry,k] of [[0,1],[PI/2,1],[PI,1],[-PI/2,1]])R.di({ry},r=>{for(let i=0;i<10;i++)r.pasang('lampu',kotak(.052,.6,.02,{r:.012}),{x:(i-4.5)*.073,y:.1,z:.43,bahan:{warna:W(b,'#ffd36b'),pancar:W(b,'#ffb23e'),terang:1.3}})
      for(let j=1;j<10;j++)r.pasang('kayu',kotak(.76,.012,.025,{r:0}),{y:.1+j*.06,z:.435,warna:'#8d5c34'})})
    for(const x of [-1,1])for(const z of [-1,1])R.pasang('kuningan',kotak(.1,.84,.1,{r:.02}),{x:x*.4,z:z*.4,y:-.01})
    return [0,.81,0,0,-PI/2,.26,.7]
  },
  keping(R,b){
    R.pasang('mainan',tabung(.19,.19,.075,{sisi:26,r:.02}),{warna:W(b,'#f3b83a')})
    R.pasang('mainan',bintang(.115,.02,{r:.005,rebah:true}),{y:.066,warna:'#fff3d6'})
    return [0,.09,0,0,-PI/2,.16,.3]
  },
  // Sepuluh keping di dalam jala yang diikat.
  kantong(R,b){
    const w=W(b,'#f3b83a')
    for(let i=0;i<10;i++){const a=i*2.4,j=i?.09+.012*i:0;R.pasang('mainan',tabung(.115,.115,.05,{sisi:14,r:.012}),{x:j*cos(a),z:j*sin(a),y:.04+i*.036,rx:.25*sin(a),rz:.25*cos(a),warna:w})}
    for(let i=0;i<9;i++){const a=TAU*i/9;R.pasang('kain',tali(lengkungProfil([[.04,.01],[.25,.08],[.28,.24],[.17,.42],[.05,.5]],8).map(([r,y])=>[r*cos(a),y,r*sin(a)]),{r:.011,sisi:5,ruas:9}),{warna:'#efdcb4'})}
    for(const [y,j] of [[.1,.262],[.24,.282],[.36,.225]])R.pasang('kain',cincin(j,.01,{sisi:24,ruas:5}),{y,warna:'#efdcb4'})
    R.pasang('kain',cincin(.05,.024,{sisi:14,ruas:6}),{y:.47,warna:'#c98a4a'})
    for(let i=0;i<5;i++){const a=TAU*i/5;R.pasang('kain',tali([[.03*cos(a),.5,.03*sin(a)],[.1*cos(a),.62,.1*sin(a)]],{r:.014,sisi:5,ruas:4}),{warna:'#efdcb4'})}
    return depan(.24,.3,.18,.4)
  },
  koin(R,b){
    const s=b.besar||1
    R.pasang(b.logam||'kuninganTempa',tabung(.24,.24,.055,{sisi:34,r:.014}),{s})
    R.pasang('kuningan',cincin(.21,.013,{sisi:34,ruas:6}),{y:.043*s,s})
    return [0,.062*s,0,0,-PI/2,.17*s,.36*s]
  },
  // Lembar uang kertas berhias pola bintang, tanpa gambar orang.
  uang(R,b){
    const w=W(b,'#7fc0a4')
    R.pasang('kertas',papan(.92,.44,.024,{biji:3,lenting:.05,r:.004}),{warna:w})
    R.pasang('kertas',pahat(titikBintang(.13,8,.09),.004,{r:0,rebah:true}),{x:-.3,y:.03,warna:'#fff6dd'})
    for(const s of [-1,1])R.pasang('kertas',kotak(.8,.004,.012,{r:0}),{y:.028,z:s*.185,warna:'#fff6dd'})
    return [.1,.036,0,0,-PI/2,.17,.52]
  },
  kait(R){
    R.pasang('besi',cincin(.09,.026,{sisi:20,ruas:8}).rotateX(PI/2),{y:.4})
    R.pasang('kuningan',tabung(.05,.045,.09,{sisi:12}),{y:.34})
    R.pasang('besi',tali([[0,.36,0],[0,.24,0],[.11,.15,0],[.07,.04,0],[-.05,.03,0],[-.11,.11,0]],{r:.03,sisi:8,ruas:22}))
    return depan(.2,.06,.14,.3)
  },
  // Gulungan pita atau tali pada kelos.
  gulung(R,b){
    const w=W(b,'#3f83cf')
    for(const y of [0,.27])R.pasang('kayu',tabung(.19,.19,.05,{sisi:22,r:.014}),{y,warna:'#c99055'})
    R.pasang('kain',bubut([[.05,.05],[.15,.05],[.158,.09],[.15,.13],[.158,.16],[.15,.2],[.158,.23],[.15,.27],[.05,.27]],{sisi:22}),{warna:w})
    R.pasang('kain',tali([[.15,.16,.02],[.2,.1,.1],[.2,.02,.17]],{r:.012,sisi:5,ruas:7}),{warna:w})
    return [0,.325,0,0,-PI/2,.15,.3]
  },
  ikat(R,b){
    const w=W(b,'#3f83cf')
    for(let i=0;i<10;i++){
      const x=(i%5-2)*.2,z=(i<5?-.1:.1)*1.05
      R.pasang('kayu',tabung(.09,.09,.32,{sisi:12,r:.01}),{x,z,warna:'#c99055'})
      R.pasang('kain',tabung(.098,.098,.22,{sisi:12,r:.02}),{x,z,y:.05,warna:w})
    }
    for(const y of [.12,.2])R.pasang('kain',kotak(1.06,.03,.45,{r:.012}),{y,warna:'#e5c98c'})
    return depan(.17,.24,.17,.7)
  },
  papan(R,b){
    const p=.5*(b.panjang||2)
    R.pasang('kayu',papan(p,.34,.09,{biji:round(p*10)}),{warna:W(b,'#c08a55')})
    for(const s of [-1,1])R.pasang('kuningan',tabung(.022,.022,.012,{sisi:8,r:0}),{x:s*(p/2-.08),y:.09})
    return [0,.1,0,0,-PI/2,.2,p*.8]
  },
  // Pelampung bola dengan sabuk bintang.
  pelampung(R,b){
    R.pasang('mainan',bola(.26,{sisi:26}),{warna:W(b,'#ef8b3b')})
    R.pasang('mainan',tabung(.266,.266,.1,{sisi:26,r:.02}),{y:.21,warna:'#fff3d6'})
    R.pasang('kuningan',tabung(.06,.05,.07,{sisi:12}),{y:.5})
    R.pasang('kuningan',cincin(.05,.014,{sisi:14,ruas:6}).rotateX(PI/2),{y:.6})
    return depan(.26,.27,.17,.34)
  },
  // Kapsul tidur dengan jendela kaca.
  kapsul(R,b){
    const w=W(b,'#f3ecdd')
    R.pasang('mainan',bubut(lengkungProfil([[0,0],[.17,.03],[.22,.16],[.22,.42],[.16,.55],[0,.6]],22),{sisi:26}),{warna:w})
    R.pasang('kuningan',cincin(.222,.016,{sisi:26,ruas:7}),{y:.14});R.pasang('kuningan',cincin(.222,.016,{sisi:26,ruas:7}),{y:.4})
    R.pasang('lampu',bola(1,{sisi:18}).translate(0,-1,0).scale(.11,.13,.05),{y:.29,z:.185,bahan:{warna:'#bff2ee',pancar:'#5fd6d0',terang:.9}})
    R.pasang('kuningan',cincin(.115,.014,{sisi:22,ruas:6}).rotateX(PI/2).translate(0,0,0),{y:.18,z:.205})
    return depan(.29,.245,.15,.2)
  },
  prisma(R,b){
    const s=b.besar||1
    R.pasang('es',pahat([[-.27,0],[.27,0],[0,.46]],.34*(b.panjang||1),{r:.02}),{s,warna:W(b,'#c9ecf6'),bahan:{kasar:.6}})
    return depan(.15*s,.175*(b.panjang||1)*s,.17*s,.3*s)
  },
  ubin(R,b){
    R.pasang('marmer',kotak(.46,.08,.46,{r:.02}),{warna:W(b,'#ece6da')})
    R.pasang('mainan',pahat(titikBintang(.2,8),.02,{r:.004,rebah:true}),{y:.07,warna:b.corak?W({warna:b.corak}):'#2b9a9b'})
    return [0,.095,0,0,-PI/2,.18,.36]
  },
  // Beban timbangan dari kuningan. Besarnya mengikuti nilai supaya berat terlihat.
  beban(R,b){
    const s=(b.besar||1)*(.72+.12*min(5,Math.cbrt(b.nilai||1)))
    R.pasang('kuninganTempa',bubut([[0,0],[.2,0],[.215,.02],[.19,.2],[.165,.27],[.12,.3],[.07,.32],[.055,.36],[.085,.4],[.085,.44],[.05,.47],[0,.47]],{sisi:26}),{s})
    return depan(.13*s,.205*s,.16*s,.3*s)
  },
  // Pita sepanjang nilai panjangnya, tergeletak bergelombang halus.
  pita(R,b){
    const p=.5*(b.panjang||2),n=max(4,round(p*6)),atas=[],w=W(b,'#3f83cf')
    for(let i=0;i<=n;i++){const f=i/n;atas.push([(f-.5)*p,.05+.035*sin(f*PI*max(1,round(p*1.4)))])}
    R.pasang('kain',pahat([...atas.map(([x,y])=>[x,y+.014]),...atas.slice().reverse().map(([x,y])=>[x,y-.014])],.26,{r:0}),{warna:w})
    return [0,.1,0,0,-PI/2,.17,p*.8]
  },
  lensa(R,b){
    R.pasang('kuningan',cincin(.21,.03,{sisi:30,ruas:9}).rotateX(PI/2),{y:.05})
    R.pasang('es',bola(1,{sisi:24}).translate(0,-1,0).scale(.2,.2,.06),{y:.27,warna:W(b,'#d5f3f7'),bahan:{kasar:.4}})
    R.pasang('kayuGelap',tabung(.1,.07,.07,{sisi:14}))
    return depan(.27,.07,.16,.3)
  },
  // Suar kecil dengan nyala berwarna.
  suar(R,b){
    const w=W(b,'#ef8b3b')
    R.pasang('kayuGelap',tabung(.12,.095,.16,{sisi:14}))
    R.pasang('kuningan',cincin(.1,.016,{sisi:18,ruas:6}),{y:.15})
    R.pasang('lampu',bubut(lengkungProfil([[0,0],[.1,.08],[.105,.18],[.05,.32],[0,.42]],14),{sisi:16}),{y:.15,bahan:{warna:w,pancar:w,terang:2.4}})
    return depan(.08,.115,.1,.2)
  },
  bilah(R,b){
    const p=.5*(b.panjang||2)
    R.pasang('perak',pahat([[-p/2,-.06],[p/2-.12,-.09],[p/2,0],[p/2-.12,.09],[-p/2,.06]],.04,{r:.01,rebah:true}),{warna:W(b,'#d3dce4')})
    R.pasang('kuningan',tabung(.05,.05,.07,{sisi:12}),{x:-p/2+.06})
    return [0,.05,0,0,-PI/2,.14,p*.7]
  },
  // Modul kubus dengan tonjolan sambungan.
  modul(R,b){
    const s=.46
    R.pasang('mainan',kotak(s,s,s,{r:.05,ruas:2}),{warna:W(b,'#58ab62')})
    R.pasang('mainan',tabung(.11,.11,.07,{sisi:16}),{y:s-.01,warna:W(b,'#58ab62')})
    for(const ry of [0,PI/2,PI,-PI/2])R.pasang('kuningan',cincin(.1,.013,{sisi:18,ruas:6}).rotateX(PI/2),{x:sin(ry)*s/2,z:cos(ry)*s/2,y:s/2-.11,ry})
    return depan(s/2,s/2+.012,.22,.36)
  },
  // Kotak logam bertulisan, untuk paket, tangki kecil dan muatan umum.
  paket(R,b){
    const s=b.besar||1
    R.pasang('kayu',kotak(.6*s,.46*s,.5*s,{r:.035,ruas:2}),{warna:W(b,'#c9935a')})
    R.pasang('kain',kotak(.62*s,.47*s,.09*s,{r:.01}),{warna:'#efdcb4'});R.pasang('kain',kotak(.09*s,.47*s,.52*s,{r:.01}),{warna:'#efdcb4'})
    R.pasang('kertas',kotak(.36*s,.2*s,.02,{r:.004}),{y:.13*s,z:.255*s})
    return depan(.23*s,.27*s,.15*s,.32*s)
  }
}
export const namaBenda=Object.keys(model)

// Satu panggilan gambar untuk semua mata, tangan dan kaki. Posisi lokal ikut
// putaran model, termasuk saat dipindah ke kendaraan atau dipantulkan di air.
function anggotaBenda(M){
  const daftar=new Map(),bolaKecil=new SphereGeometry(1,8,5),bahan=M.bahan('polos',{kasar:.45})
  const matriks=new Matrix4(),tinta=new Color('#191935'),putih=new Color('#fffbef'),merah=new Color('#f67e82'),biru=new Color('#274475')
  let bagian,polos=false
  function pasang(g,ukuran,tengah,labelDepan=false){
    const {x:l,y:t,z:d}=ukuran
    const s=min(l,max(t,.6*d),.68)
    // Sisakan pelat nilai di tengah. Pada keping tipis, wajah ada di bibir depan.
    daftar.set(g,{x:tengah.x,y:tengah.y+t*(labelDepan?.34:.03),z:tengah.z+d/2,
      lebar:l/2,bawah:tengah.y-t/2,s:labelDepan?min(s,t*.5):s,fase:g.id%31*.2})
  }
  function rasa(g,nama,detik=Infinity,arah=0){
    const a=daftar.get(g)
    if(a){a.nama=nama;a.sampai=M.waktu+detik;a.arah=arah}
  }
  let induk
  function titik(w,x,y,z,l,t,d){
    matriks.makeScale(l,t,d).setPosition(x,y,z).premultiply(induk)
    bagian.setMatrixAt(bagian.count,matriks)
    bagian.setColorAt(bagian.count++,w)
  }
  function gambar(){
    if(!daftar.size)return
    const jumlah=18*daftar.size
    if(!polos&&(!bagian||bagian.instanceMatrix.count<jumlah)){
      if(bagian){M.adegan.remove(bagian);bagian.dispose()}
      bagian=new InstancedMesh(bolaKecil,bahan,max(8*18,jumlah*2))
      bagian.name='anggota benda';bagian.frustumCulled=false;bagian.userData.tanpaPeta=true
      M.adegan.add(bagian)
    }
    if(bagian)bagian.count=0
    for(const [g,a] of daftar){
      let o=g,tampak=true
      while(o&&o!==M.adegan){if(!o.visible)tampak=false;o=o.parent}
      if(!o){daftar.delete(g);continue}
      if(polos||!tampak||!a.s)continue
      g.updateWorldMatrix(true,false)
      induk=g.matrixWorld
      const {x,y,z,s,lebar,bawah}=a,r=M.waktu<a.sampai?a.nama:''
      const angkat=r==='angkat'||r==='dekat',riang=r==='senang'||r==='dekat',heran=r==='tolak'||r==='angkat'
      const kedip=!M.diam&&!r&&(M.waktu+a.fase)%5<.11
      const ayun=M.diam?0:sin(10*M.waktu+a.fase),arah=angkat&&!M.diam?a.arah:0
      for(const k of [-1,1]){
        const X=x+k*.15*s,Y=y+.07*s,H=s*(kedip?.022:heran?.138:riang?.073:.11)
        titik(putih,X,Y,z,.105*s,H,.052*s)
        titik(tinta,X+.029*arah*s,Y,z+.028*s,.078*s,H*.88,.047*s)
        if(!kedip)titik(putih,X-.022*s,Y+.036*s,z+.073*s,.026*s,.026*s,.014*s)
        titik(merah,x+k*.23*s,y-.05*s,z,.068*s,.042*s,.031*s)
        const hx=x+k*lebar,hy=y+s*(riang?.2:angkat?.034*ayun:-.13)
        titik(tinta,hx,(hy+y)/2,z-.17*s,.038*s,abs(hy-y)/2+.03*s,.04*s)
        titik(putih,hx+k*.025*s,hy,z-.17*s,.085*s,.092*s,.089*s)
        const fx=x+s*(k*.15-.08*arah),fy=bawah+s*(angkat?-.12+.045*k*ayun:.04)
        titik(tinta,fx,(fy+bawah)/2,z-.085*s,.038*s,abs(fy-bawah)/2+.04*s,.038*s)
        titik(biru,fx,fy,z-.04*s,.094*s,.068*s,.121*s)
      }
      titik(tinta,x,y-.108*s,z+.018*s,s*(heran?.048:.092),s*(riang?.084:heran?.06:.044),.046*s)
      titik(merah,x,y-.127*s,z+.057*s,.042*s,.022*s,.012*s)
    }
    if(polos)return
    bagian.instanceMatrix.needsUpdate=true
    if(bagian.instanceColor)bagian.instanceColor.needsUpdate=true
  }
  const lepas=M.sebelumGambar(gambar)
  return {pasang,rasa,aturPolos(ya){polos=ya;if(bagian)bagian.visible=!ya;M.bangun(1)},
    buang(){lepas();daftar.clear();bolaKecil.dispose();bagian?.dispose();bagian?.removeFromParent()}}
}

export function buatBenda(M){
  const anggota=anggotaBenda(M)
  const cetakan=new Map()
  const tambahan={}
  function cetak(b){
    const {rupa,warna,panjang,besar,corak,logam}=b,kunci=[rupa,warna,panjang,besar,corak,logam,rupa==='beban'?b.nilai:''].join()
    if(cetakan.has(kunci))return cetakan.get(kunci)
    const g=new Group(),R=perakit(M,{ao:false}),f=tambahan[rupa]||model[rupa]||model.paket
    const tempat=f(R,b,g)||null
    R.jadi(g,{nama:rupa,diam:false})
    const kotakBatas=new Box3().setFromObject(g),u=kotakBatas.getSize(new Vector3())
    const h={g,tempat,ukuran:u,tengah:kotakBatas.getCenter(new Vector3())}
    cetakan.set(kunci,h)
    return h
  }
  /** Buat benda dari data naskah: {rupa,nilai,warna,label,panjang,besar}. */
  function benda(b){
    const c=cetak(b),g=c.g.clone(true)
    g.userData={...g.userData,data:b,ukuranKotak:c.ukuran,tengah:c.tengah}
    if(b.label!==undefined&&b.label!==''&&c.tempat){
      const [x,y,z,ry,rx,t,maks]=c.tempat,h=M.angka.tulisan(b.label,{tinggi:t,maks,warna:b.tinta||'#23303f'})
      h.position.set(x,y,z);h.rotation.set(rx,ry,0,'YXZ')
      // Alas pucat di belakang tulisan supaya angkanya terbaca di warna apa pun.
      if(abs(rx)<.1&&!['uang','paket','koin'].includes(b.rupa)){
        const l=max(h.scale.x*.96,t*1.1),alas=new Mesh(kotak(l,h.scale.y*.86,.014,{r:.005}),M.bahan('marmer',{warna:'#fff8e6',lapuk:[0,0,0,0]}))
        alas.position.set(x,y-h.scale.y*.43,z+.004);h.position.z+=.02
        alas.rotation.copy(h.rotation)
        g.add(alas)
      }
      g.add(h)
      g.userData.tulisan=h
    }
    g.traverse(m=>{if(m.isMesh&&!m.userData.tanpaPeta){m.castShadow=m.receiveShadow=true}})
    anggota.pasang(g,c.ukuran,c.tengah,g.userData.tulisan&&abs(c.tempat[4])<.1)
    return g
  }
  /** Tambah rupa khusus satu musim: daftarkan('jaring',(R,b)=>{R.pasang(…);return tempatTulisan}). */
  return {benda,daftarkan(nama,f){tambahan[nama]=f},ukuran:b=>cetak(b).ukuran,punya:n=>!!(tambahan[n]||model[n]),
    anggota,buang(){anggota.buang();cetakan.clear()}}
}

/** Alat putar dan tekan. Kembalikan {g,atur(nilai 0..1,nilaiAsli)}. */
export const modelAlat={
  jam(M){
    const g=new Group(),R=perakit(M,{ao:false}),J=.62,cakram=p=>bubut(p,{sisi:52}).rotateX(PI/2)
    R.pasang('kayuGelap',cakram([[0,-.08],[J+.1,-.08],[J+.13,-.03],[J+.12,.04],[0,.04]]),{y:J+.12})
    R.pasang('kuningan',cakram([[J,.03],[J+.09,.04],[J+.1,.08],[J+.04,.1],[J-.02,.08]]),{y:J+.12})
    R.pasang('marmer',cakram([[J,.045],[0,.045]]),{y:J+.12,warna:'#fff8e6'})
    for(let i=0;i<60;i++){const a=TAU*i/60,b=i%5===0;R.pasang('kayuGelap',kotak(b?.026:.01,b?.08:.04,.01,{r:0}),{x:sin(a)*(J-.06),y:J+.12+cos(a)*(J-.06)-(b?.04:.02)*1,z:.05,rz:-a})}
    R.jadi(g,{nama:'jam',diam:false})
    for(let i=1;i<=12;i++){const a=TAU*i/12,h=M.angka.tulisan(i,{tinggi:.15});h.position.set(sin(a)*(J-.2),J+.12+cos(a)*(J-.2),.058);g.add(h)}
    const jarum=(p,l,w,z)=>{const n=new Group(),m=new Mesh(pahat([[-l/2,-.06],[l/2,-.06],[l*.34,p*.8],[0,p],[-l*.34,p*.8]],.018,{r:.004}),M.bahan('mainan',{warna:w,lapuk:[0,0,0,0]}));m.castShadow=true;n.add(m);n.position.set(0,J+.12,z);g.add(n);return n}
    const jj=jarum(.33,.06,'#23303f',.075),jm=jarum(.5,.042,'#c94b36',.1)
    const pusat=new Mesh(bola(.036,{sisi:14}).translate(0,-.036,0),M.bahan('kuningan'));pusat.position.set(0,J+.12,.11);g.add(pusat)
    return {g,titik:[0,J+.12,.1],jari:J,atur(_,n){jm.rotation.z=-TAU*(n%60)/60;jj.rotation.z=-TAU*(n%720)/720}}
  },
  roda(M,{warna}={}){
    const g=new Group(),p=new Group(),R=perakit(M,{ao:false})
    R.pasang('kuningan',gerigi(16,.52,.12),{warna})
    R.pasang('kayuGelap',tabung(.1,.1,.2,{sisi:16}).rotateX(PI/2),{z:-.1})
    R.pasang('mainan',bola(.055,{sisi:12}),{y:.32,z:.07,warna:'#e2553d'})
    R.jadi(p,{nama:'roda',diam:false})
    p.position.y=.62;g.add(p)
    const S=perakit(M,{ao:false})
    S.pasang('kayuTua',kotak(.16,.62,.14,{r:.03}),{z:-.14});S.pasang('batu',kotak(.6,.1,.4,{r:.03}),{z:-.08})
    S.jadi(g,{nama:'kaki',diam:false})
    return {g,titik:[0,.62,.1],jari:.55,atur(f){p.rotation.z=-f*TAU}}
  },
  engkol(M){
    const g=new Group(),p=new Group(),R=perakit(M,{ao:false})
    R.pasang('kuningan',tabung(.11,.11,.1,{sisi:18}).rotateX(PI/2))
    R.pasang('besi',kotak(.09,.44,.05,{r:.02}),{z:.08})
    R.pasang('kayu',tabung(.055,.05,.2,{sisi:12}).rotateX(PI/2),{y:.4,z:.1})
    R.jadi(p,{nama:'engkol',diam:false})
    p.position.y=.6;g.add(p)
    const S=perakit(M,{ao:false})
    S.pasang('kayuTua',kotak(.24,.72,.2,{r:.03}),{z:-.14});S.pasang('batu',kotak(.5,.1,.36,{r:.03}),{z:-.1})
    S.jadi(g,{nama:'kaki',diam:false})
    return {g,titik:[0,.6,.12],jari:.5,atur(f){p.rotation.z=-f*TAU*2}}
  },
  katup(M,{warna}={}){
    const g=new Group(),p=new Group(),R=perakit(M,{ao:false})
    R.pasang('mainan',cincin(.3,.045,{sisi:30,ruas:9}),{warna:warna||'#e2553d'})
    for(let i=0;i<4;i++)R.pasang('mainan',kotak(.28,.05,.06,{r:.02}),{x:.15*cos(TAU*i/4),z:-.15*sin(TAU*i/4),ry:TAU*i/4,y:.02,warna:warna||'#e2553d'})
    R.pasang('kuningan',tabung(.075,.06,.09,{sisi:14}))
    R.jadi(p,{nama:'katup',diam:false})
    p.position.y=.58;g.add(p)
    const S=perakit(M,{ao:false})
    S.pasang('tembaga',tabung(.06,.06,.6,{sisi:14}));S.pasang('tembaga',tabung(.2,.17,.16,{sisi:18}));S.pasang('kuningan',tabung(.1,.1,.06,{sisi:16}),{y:.42})
    S.jadi(g,{nama:'kaki',diam:false})
    return {g,titik:[0,.6,0],jari:.4,atur(f){p.rotation.y=-f*TAU*1.5;p.position.y=.58+.1*f}}
  },
  // Penggeser pada rel bertanda.
  geser(M,{tanda=11,panjang=2}={}){
    const g=new Group(),p=new Group(),R=perakit(M,{ao:false})
    R.pasang('kayuGelap',kotak(panjang+.3,.14,.36,{r:.04}))
    R.pasang('kuningan',kotak(panjang+.04,.05,.07,{r:.015}),{y:.12})
    for(let i=0;i<tanda;i++)R.pasang('marmer',kotak(.018,.02,i%5?.08:.14,{r:0}),{x:(i/(tanda-1)-.5)*panjang,y:.135,z:.11})
    R.jadi(g,{nama:'geser',diam:false})
    const S=perakit(M,{ao:false})
    S.pasang('mainan',bola(.13,{sisi:18}),{y:.2,warna:'#e2553d'});S.pasang('kuningan',tabung(.06,.05,.14,{sisi:12}),{y:.1});S.pasang('kuningan',kotak(.16,.08,.2,{r:.02}),{y:.09})
    S.jadi(p,{nama:'kenop',diam:false});g.add(p)
    return {g,titik:[0,.28,0],jari:.5,atur(f){p.position.x=(f-.5)*panjang}}
  },
  tuas(M){
    const g=new Group(),p=new Group(),R=perakit(M,{ao:false})
    R.pasang('besi',tabung(.04,.032,.62,{sisi:12}));R.pasang('mainan',bola(.1,{sisi:18}),{y:.56,warna:'#e2553d'})
    R.jadi(p,{nama:'tuas',diam:false});p.position.y=.16;g.add(p)
    const S=perakit(M,{ao:false})
    S.pasang('kayuGelap',kotak(.56,.2,.36,{r:.05}));S.pasang('kuningan',kotak(.4,.03,.12,{r:.01}),{y:.19})
    S.jadi(g,{nama:'kaki',diam:false})
    return {g,titik:[0,.6,0],jari:.4,atur(f){p.rotation.z=.6-1.2*f}}
  },
  tombol(M,{warna}={}){
    const g=new Group(),p=new Group(),R=perakit(M,{ao:false})
    R.pasang('mainan',tabung(.24,.22,.12,{sisi:28,r:.04}),{warna:warna||'#e2553d'})
    R.pasang('mainan',bintang(.11,.02,{r:.005,rebah:true}),{y:.115,warna:'#fff3d6'})
    R.jadi(p,{nama:'tombol',diam:false});p.position.y=.17;g.add(p)
    const S=perakit(M,{ao:false})
    S.pasang('kayuGelap',kotak(.72,.16,.72,{r:.06}));S.pasang('kuningan',cincin(.27,.03,{sisi:30,ruas:8}),{y:.15})
    S.jadi(g,{nama:'kaki',diam:false})
    return {g,titik:[0,.3,0],jari:.36,atur(f){p.position.y=.17-.07*f}}
  }
}
