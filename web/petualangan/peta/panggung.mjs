// Panggung 3D di belakang tombol-tombol peta. Satu mesin dipakai untuk semua planet dan semua pulau tujuan:
// planet berikutnya dibangun di sebelah yang lama, jadi pindah jenjang adalah perjalanan kamera, bukan memuat ulang.
import {Color,Group,Matrix4,Vector3} from '../mesin/tiga.mjs'
import {buatMesin,mutuMesin,pilihMutu} from '../mesin/inti.mjs'
import {perakit,tabung,cincin} from '../mesin/bentuk.mjs'
import {buatPendar} from '../mesin/lampu.mjs'
import {pegas} from '../mesin/gerak.mjs'
import {buatKila,buatLipat} from '../mesin/tokoh.mjs'
import {serbukBintang} from '../mesin/cuaca.mjs'
import * as T from './tata.mjs'
import {buatLatar,buatBadan,buatUdara,buatTumpahan,buatEdar,buatBulan,buatOmbak,buatPenanda,lukisKulit} from './angkasa.mjs'

const {PI,sin,max,min,abs,sign,exp}=Math
const jarakPlanet=44
const isiPlanet=[()=>import('./planet0.mjs'),()=>import('./planet1.mjs'),()=>import('./planet2.mjs'),()=>import('./planet3.mjs'),
  ()=>import('./planet4.mjs'),()=>import('./planet5.mjs'),()=>import('./planet6.mjs')]
// Tempat yang masih terkunci: warnanya separuh hilang dan kebiruan seperti lampu yang belum menyala.
const padam=c=>{const l=c.r*.3+c.g*.59+c.b*.11,f=(n,k)=>(n*.45+l*.55)*k;return new Color(f(c.r,.42),f(c.g,.5),f(c.b,.74))}
const bernapas=()=>new Promise(r=>setTimeout(r,0))
// Semua benda peta dilihat dari jauh, jadi teksturnya cukup separuh ukuran episode.
for(const n of ['tinggi','sedang'])mutuMesin['peta '+n]={...mutuMesin[n],tekstur:mutuMesin[n].tekstur/2}

/**
 * buatPanggung(kanvas,{mutu,uji,diam,polos,gerak,planet,pulau,hilang}). Kaitannya: `gerak()` tiap kamera berpindah,
 * `planet(g)` dan `pulau(halaman)` saat isinya siap dilihat, `hilang()` bila konteks WebGL-nya hilang.
 */
export function buatPanggung(kanvas,{mutu=pilihMutu(),uji=null,diam=false,polos=false,...kait}={}){
  let saat=kait
  const M=buatMesin(kanvas,{mutu:mutuMesin['peta '+mutu]?'peta '+mutu:mutu,uji,diam,hilang:()=>saat.hilang?.()}),{U,adegan,kamera,lukis}=M
  /** Hanya untuk mengukur: tunggu kartu grafis menyelesaikan semua tugasnya. */
  const selesaikan=()=>{if(uji?.sinkron){const gl=M.renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}}
  // Satu matahari untuk ketujuh planet. Langit mesin hanya menjadi cahaya sekitar, jadi panoramanya boleh kecil.
  const ukuran=lukis.ukuran
  lukis.ukuran=64
  M.aturLangit({zenit:'#26357e',tengah:'#5468b4',ufuk:'#e9b79a',bawah:'#33447e',pantulTanah:'#8f7a86',lebarUfuk:.3,nebula:['#b56ab8','#4a9cc8'],awan:.6,
    matahari:{putar:-112,angkat:40,warna:'#ffe3bd',kuat:4},cahayaLangit:1.05,kabut:{jauh:0,rendah:0,surut:.5,mulai:400,warna:'#3a4a90',cahaya:'#ffd9a8'}})
  lukis.ukuran=ukuran
  M.langit.grup.children[0].visible=false
  const awal=performance.now(),catatAwal=[],capAwal=n=>{selesaikan();catatAwal.push([n,Math.round(performance.now()-awal)])}
  M.pasca.warna('malam',{pajanan:.98,vinyet:.26,mekar:.2})
  capAwal('langit')
  const latar=buatLatar(M)
  capAwal('latar')
  let mati=false,L=0,TT=0

  // --- Kamera -------------------------------------------------------------------------------------------
  const P=Object.fromEntries(['x','y','z','jarak','putar','angkat'].map(n=>[n,pegas(0,{kaku:5.2})]))
  const geser={putar:pegas(0,{kaku:9}),angkat:pegas(0,{kaku:9}),x:pegas(0,{kaku:9})},pegasan=[...Object.values(P),...Object.values(geser)]
  const kam={sasaran:[0,0,0],jarak:60,putar:0,angkat:40,fokus:1000,basis:null},v=new Vector3()
  // `tiba` salah selama kamera berpindah planet atau mode. Tombolnya menunggu di tempat tujuannya selama itu.
  let kotor=true,sorot=null,sorotBaru=null,pernah=false,tiba=true
  /** Arahkan kamera ke pandangan `k` (lihat tata.mjs), digeser sejauh `asal`. Boleh dipanggil saat masih bergerak. */
  function arahkan(k,{asal=[0,0,0],langsung=false,jari=10.6,pusat}={}){
    const s=k.sasaran.map((n,i)=>n+asal[i])
    for(const [n,x] of [['x',s[0]],['y',s[1]],['z',s[2]],['jarak',k.jarak],['putar',k.putar],['angkat',k.angkat]]){P[n].tuju=x;if(langsung||diam||!pernah)P[n].loncat(x)}
    pernah=true
    sorotBaru={p:new Vector3(...(pusat||[asal[0],asal[1]+.6,asal[2]])),jari}
    if(!sorot||langsung||diam){sorot=sorotBaru;tiba=true}
    kotor=true
    M.bangun(4)
  }
  M.tiapTokoh(dt=>{
    let jalan=false
    for(const p of pegasan)if(!p.diam){p.maju(dt);jalan=true}else p.loncat(p.tuju)
    if(jalan){M.bangun(.6);kotor=true}
    if(!tiba&&abs(P.x.x-P.x.tuju)<.06&&abs(P.y.x-P.y.tuju)<.06){tiba=true;kotor=true}
    if(warnaBaru){latar.warna(warnaBaru.o,1-exp(-dt*3.4));warnaBaru.sisa-=dt;if(warnaBaru.sisa<0){latar.warna(warnaBaru.o);warnaBaru=null}}
  })
  function susunKamera(){
    kam.sasaran=[P.x.x+geser.x.x,P.y.x,P.z.x];kam.jarak=P.jarak.x;kam.putar=P.putar.x+geser.putar.x;kam.angkat=max(10,min(74,P.angkat.x+geser.angkat.x));kam.fokus=T.fokus(L,TT)
    return kam.basis=T.basis(kam.putar,kam.angkat)
  }
  M.sebelumGambar(()=>{
    const b=susunKamera()
    kamera.position.set(kam.sasaran[0]+b.d[0]*kam.jarak,kam.sasaran[1]+b.d[1]*kam.jarak,kam.sasaran[2]+b.d[2]*kam.jarak)
    kamera.fov=T.sudutPandang(L,TT)
    kamera.updateProjectionMatrix()
    kamera.lookAt(v.set(...kam.sasaran))
    kamera.updateMatrixWorld()
    M.pasca.u.uFokus.value.set(kam.jarak,max(7,kam.jarak*.2),.85,.7)
    // Kabut tipis dihitung dari jarak kamera, jadi sisi belakang planet memudar sama di semua ukuran layar.
    U.uKabut.value.set(.016,0,.5,kam.jarak-8)
    const s=sorotBaru
    if(s&&s!==sorot&&abs(P.x.x-s.p.x)<24&&abs(P.y.x-s.p.y)<40)sorot=s
    if(sorot)M.langit.sorot(sorot.p,sorot.jari)
    // Yang tidak mungkin terlihat tidak perlu digambar: planet saat kamera di pulau, dan sebaliknya.
    const atas=P.y.x>T.tinggiBebas/2
    if(planet)planet.grup.visible=!atas
    rakit.visible=rute.visible=!atas&&!!planet?.jadi
    pulauan.visible=P.y.x>8
    M.air=atas?null:planet?.kolam?.air||null
    if(kotor){kotor=false;saat.gerak?.(kam)}
  })
  function ukur(l,t){L=l;TT=t;M.ukur(l,t);kotor=true}

  // --- Air bersama: kolam yang tidak dipakai lagi diwarnai ulang untuk planet berikutnya -----------------
  const kolam=[]
  function ambilAir(o,x){
    const jenis=o.jenis||'air'
    let k=kolam.find(k=>!k.dipakai&&k.jenis===jenis)
    if(!k){const pusat=[x,0];k={jenis,pusat,air:M.aturAir({y:0,petak:20,bundar:T.bola.muka+.02,...o,pusat})};kolam.push(k)}
    k.dipakai=true;k.pusat[0]=x
    const {u,muka}=k.air
    muka.visible=true;muka.position.x=x
    u.uBatas.value.x=x-10
    if(o.dangkal)u.uDangkal.value.set(o.dangkal)
    if(o.dalam)u.uDalam.value.set(o.dalam)
    if(o.buih)u.uBuih.value.set(o.buih)
    for(const [n,a] of [['uOmbak','ombak'],['uJernih','jernih'],['uKilap','kilap']])if(o[a]!==undefined)u[n].value=o[a]
    if(o.arus)u.uArus.value.set(...o.arus)
    k.air.ukur(M.lebar||8,M.tinggi||8)
    return k
  }

  // --- Perakit bersama ----------------------------------------------------------------------------------
  /** Mesin yang sama, tetapi barang yang perlu dibuang dicatat di planet atau pulaunya sendiri. */
  const lingkup=buang=>Object.create(M,{simpanBuang:{value:f=>buang.push(f)}})
  function buangGrup(p){
    p.grup.traverse(x=>{
      if(x.isMesh||x.isPoints){x.geometry.dispose();if(x.userData.pendar)M.menghadap?.hapus(x);if(x.userData.sendiri)x.material.dispose()}
    })
    p.grup.removeFromParent()
    for(const f of p.buang)f()
  }
  /**
   * Perakit satu tempat: bagian `lampu` dipisah supaya bisa menyala sendiri, sisanya ikut gabungan besar.
   * `khas` mengubah bahan untuk seluruh planet, misalnya genteng tanpa lumut di atas awan.
   */
  function rakitan(R,lampu,terkunci,ke,khas={}){
    const X={terkunci,utama:null,
      pasang(b,geo,o={}){
        if(b==='lampu')lampu.pasang(b,geo,{...o,bahan:{unik:true,tanpaBayang:true}})
        else{
          if(khas[b])o={...o,bahan:{...khas[b],...o.bahan}}
          R.pasang(b,geo,terkunci?{...o,warna:padam(M.warna(o.warna||M.warnaBaku(b)))}:o)
        }
        return X
      },
      di(l,f){R.di(l,()=>lampu.di(l,()=>f(X)));return X},
      titik:R.titik,
      /** Lampu terbesar di tempat itu, diberi pendar. */
      lampuUtama(t,jari=1.7){X.utama=t.isVector3?t:R.titik(...t);X.jariLampu=jari},
      /** Bagian yang bergerak sendiri: roda, kereta, kincir. fn(grup,t) dipanggil tiap bingkai suasana. */
      gerak(isi,fn){
        const g=new Group(),q=perakit(M),o=R.titik(0,0,0),s=n=>R.titik(...n).sub(o)
        new Matrix4().makeBasis(s([1,0,0]),s([0,1,0]),s([0,0,1])).setPosition(o).decompose(g.position,g.quaternion,g.scale)
        const dalam=new Group()
        g.add(dalam)
        isi(rakitan(q,lampuDiam,terkunci,dalam,khas))
        q.jadi(dalam,{nama:'gerak'})
        ke.grup.add(g)
        ke.gerak.push(t=>fn(dalam,t))
        fn(dalam,0)
        return X
      }}
    return X
  }
  // Bagian yang bergerak tidak punya lampu sendiri.
  const lampuDiam={pasang(){},di(l,f){f()}}
  function pasangLampu(lampu,ke,n,nama){
    for(const m of lampu.jadi(ke,{bayang:false,terima:false,nama})){
      m.userData.sendiri=true
      m.material.emissiveIntensity=4.6*n
      m.material.color.set(n===1?'#ffffff':n?'#b9a78a':'#6a719c')
    }
  }
  function pendarLampu(X,ke,kuat=.8){
    const h=buatPendar(M,{jari:X.jariLampu,warna:'#ffc87a',kuat})
    h.userData.pendar=h.userData.sendiri=true;h.position.copy(X.utama)
    ke.add(h)
  }

  // --- Planet -------------------------------------------------------------------------------------------
  let planet=null,tiket=0,calon=null,warnaBaru=null
  const lama=new Set(),lampuNyala={tamat:1,berjalan:.45,siap:.45,terkunci:0}
  function buangPlanet(p){
    lama.delete(p)
    if(p.kolam){p.kolam.dipakai=false;p.kolam.air.muka.visible=false}
    buangGrup(p)
  }
  /** Bangun planet `g` di `x`. `bola(p)` dipanggil begitu badan dan lautnya ada, sebelum kotanya selesai. */
  async function bangunPlanet(g,keadaan,{cepat=false,x=0,bola,kolamLama}={}){
    const kini=++tiket,isi=(await isiPlanet[g]()).default,waktu=performance.now(),catat=[]
    if(mati||kini!==tiket)return null
    const cap=n=>{selesaikan();catat.push([n,Math.round(performance.now()-waktu)])},jeda=cepat?()=>{}:bernapas
    const p={g,isi,x,grup:new Group(),kota:new Group(),gerak:[],buang:[],tempat:[],keadaan,kunci:g+'|'+keadaan.join(),jadi:false,waktu:catat,hidup:keadaan.filter(k=>k==='tamat').length/6}
    const N=lingkup(p.buang),{jari,muka,turun}=T.bola,batal=()=>mati||kini!==tiket
    p.grup.name='planet '+g;p.grup.position.x=x
    const tekstur=lukisKulit(N,isi.badan)
    p.badan=buatBadan(N,{jari,turun,udara:isi.udara,tekstur:tekstur.texture,...isi.lampuKota})
    p.udara=buatUdara(N,{jari,turun,warna:isi.udara})
    p.badan.u.uHidup.value=p.hidup
    p.udara.u.uKuat.value=.72+.34*p.hidup
    p.grup.add(p.badan.mesh,p.udara.mesh)
    if(isi.tumpahan!==false)p.grup.add(buatTumpahan(N,{muka,jari,turun,...isi.tumpahan}).mesh)
    if(isi.ombak!==false){const o=buatOmbak(N,{jari:muka,...isi.ombak});o.u.uKuat.value*=.75+.35*p.hidup;p.grup.add(o.mesh)}
    if(kolamLama)p.kolam=kolamLama
    else if(isi.air)p.kolam=ambilAir(isi.air,x)
    const b=buatBulan(N,{fase:2.2,...isi.bulan})
    p.grup.add(b.mesh)
    p.gerak.push(b.atur)
    if(kolamLama)p.grup.visible=false
    adegan.add(p.grup)
    M.bangun(1)
    cap('badan')
    bola?.(p)
    await jeda()
    const R=perakit(M),ke={grup:p.kota,gerak:p.gerak}
    p.kota.visible=false
    p.grup.add(p.kota)
    const lampuDasar=perakit(M,{ao:false})
    isi.dasar?.(rakitan(R,lampuDasar,false,ke,isi.bahan),{M:N,p,hidup:p.hidup})
    pasangLampu(lampuDasar,p.kota,1,'lampu dasar')
    cap('dasar')
    for(let i=0;i<6;i++){
      await jeda()
      if(batal()){if(p!==planet)buangPlanet(p);return null}
      const lampu=perakit(M,{ao:false}),q=T.tempat[g][i],X=rakitan(R,lampu,keadaan[i]==='terkunci',ke,isi.bahan)
      R.di({x:q.bangunan[0],z:q.bangunan[1]},()=>lampu.di({x:q.bangunan[0],z:q.bangunan[1]},()=>isi.tempat[i](X,{nyala:keadaan[i]==='tamat',M:N,p})))
      const n=lampuNyala[keadaan[i]]
      pasangLampu(lampu,p.kota,n,'lampu '+(i+1))
      if(X.utama&&n===1)pendarLampu(X,p.kota)
      cap(q.nama)
    }
    await jeda()
    if(batal()){if(p!==planet)buangPlanet(p);return null}
    R.jadi(p.kota,{nama:'diorama'})
    cap('gabung')
    await jeda()
    if(batal()){if(p!==planet)buangPlanet(p);return null}
    const tinggi=isi.tinggiEdar??.62,sampai=keadaan.findIndex(k=>k!=='tamat')
    const titik=T.tempat[g].map(q=>[q.x,tinggi,q.z])
    const edar=buatEdar(N,{titik}),tanda=buatPenanda(N,{titik,keadaan,bangunan:T.tempat[g].map(q=>q.bangunan)})
    edar.u.uSampai.value=sampai<0?6:sampai
    p.kota.add(edar.mesh,tanda.mesh,tanda.suar)
    if(p.hidup)p.kota.add(serbukBintang(N,{jumlah:Math.round(24+90*p.hidup),luas:[x-8,.8,-7.5,x+8,4.6,8],warna:isi.serbuk||['#ffe2a8','#ffd08a','#bfe9ff'],besar:1.5,biji:g+3}).t)
    p.kota.visible=true
    p.grup.updateMatrixWorld(true)
    const mesh=[]
    p.kota.traverse(q=>{if(q.isMesh&&q.geometry.attributes.ao)mesh.push(q)})
    M.teduhkan(mesh,{pusat:new Vector3(x,1,0),jari:9,arah:uji?.arah??(mutu==='tinggi'?28:12),ukuran:512,kuat:1.1})
    if(p.kolam){
      const tampil=[planet?.grup.visible,p.grup.visible]
      if(kolamLama){planet.grup.visible=false;p.grup.visible=true}
      U.uAir.value=0;p.kolam.air.petakan()
      if(kolamLama)[planet.grup.visible,p.grup.visible]=tampil
    }
    cap('teduh')
    return p
  }

  const kila=buatKila(M,{cahaya:false}),lipat=buatLipat(M),rute=new Group(),rakit=new Group()
  kila.akar.scale.setScalar(1.25);kila.aturPolos(polos);lipat.aturPolos(polos)
  lipat.akar.scale.setScalar(.6)
  rute.add(lipat.akar);adegan.add(rute,rakit)
  lipat.akar.position.set(0,2.1,12);lipat.aturHadap(PI,true)
  rakit.add(kila.akar);rakit.visible=rute.visible=false
  {
    const R=perakit(M,{ao:false})
    R.pasang('kayu',tabung(.74,.68,.2,{sisi:20}))
    R.pasang('kuningan',cincin(.69,.045,{sisi:24,ruas:6}),{y:.14})
    R.jadi(rakit,{nama:'pijakan Kila'})
  }
  /** Kila berdiri di atas pijakan kecil di samping titik episode terakhir, di sisi yang dekat ke tengah. */
  function taruhKila(p,i){
    const q=T.tempat[p.g][i],s=q.x>0?-1:1
    rakit.position.set(p.x+q.x+s*2,(p.isi.pijak??.1),q.z+.15)
    kila.akar.position.set(0,.2,0)
    kila.aturHadap(s*.25,true)
    kila.aturRasa(p.hidup===1?'senang':'tenang')
  }

  /** Jadikan `p` planet yang tampil. Yang lama dibuang sesudah kamera meninggalkannya. */
  function pasangBola(p){
    const l=planet
    planet=p
    if(l&&l!==p){
      if(l.kolam===p.kolam)l.kolam=null
      if(l.g===p.g)buangPlanet(l)
      else lama.add(l)
    }
    p.grup.visible=true
    if(l&&l.g!==p.g&&!diam)warnaBaru={o:p.isi.latar,sisa:2}
    else latar.warna(p.isi.latar)
    U.uKabutWarna.value.set(p.isi.kabut||'#3a4a90')
    M.pasca.warna(p.isi.rona||'malam',{pajanan:.92+.14*p.hidup,vinyet:.26,mekar:.17+.07*p.hidup,...p.isi.pasca})
    M.air=p.kolam?.air||null
    U.uAir.value=p.isi.air?0:-999
    rute.position.x=p.x
  }
  /** Kotanya tumbuh dari permukaan begitu selesai dibangun. */
  function pasangKota(p,terakhir=0,{tumbuh=true}={}){
    p.jadi=true
    taruhKila(p,terakhir)
    if(diam||!tumbuh)return
    p.kota.scale.y=.001
    M.gerak.dari(.75,k=>{p.kota.scale.y=max(.001,k)},{ease:'lenting',atas:p.kota})
  }
  /** Pasang planet yang selesai dibangun sekaligus. */
  const pasangPlanet=(p,{terakhir=0,...o}={})=>{pasangBola(p);pasangKota(p,terakhir,o)}

  async function kePlanet(o){
    const sama=planet?.g===o.g,kunci=o.g+'|'+o.keadaan.join()
    if(sama||!planet)arahkan(o.kam,{asal:[planet?.x||0,0,0],langsung:o.langsung})
    if(sama&&planet.jadi)taruhKila(planet,o.terakhir)
    if(calon===kunci)return
    if(planet?.kunci===kunci&&planet.jadi){if(calon){tiket++;calon=null}return}
    calon=kunci
    const x=!planet?0:sama?planet.x:planet.x+sign(o.g-planet.g)*jarakPlanet,hidup=!!saat.tampak?.()
    const p=await bangunPlanet(o.g,o.keadaan,{x,cepat:!hidup,kolamLama:sama&&planet.jadi?planet.kolam:null,bola(p){
      if(!hidup||sama&&planet.jadi)return
      const jauh=planet&&planet.g!==p.g
      pasangBola(p)
      if(mau.mode==='bebas')return
      if(jauh)tiba=false
      arahkan(mau.kam,{asal:[p.x,0,0]})
    }})
    if(!p)return
    calon=null
    if(planet!==p)pasangBola(p)
    pasangKota(p,mau.terakhir,{tumbuh:hidup&&!sama})
    await siapkan()
    if(!mati&&planet===p)saat.planet?.(p.g)
  }
  /** Susun semua program shader tanpa menahan halaman, supaya bingkai pertama tidak tersendat. */
  async function siapkan(){
    const {renderer}=M
    if(!renderer.extensions.has('KHR_parallel_shader_compile'))return
    renderer.setRenderTarget(M.pasca.utama)
    const janji=renderer.compileAsync(adegan,kamera)
    renderer.setRenderTarget(null)
    await janji.catch(()=>{})
  }

  // --- Main bebas: sembilan pulau tujuan, tiga per halaman ------------------------------------------------
  const pulauan=new Group(),pulau=[],halamanSiap=[],buangBebas=[]
  let lebarHalaman=40,letakKini=null
  pulauan.name='pulau tujuan';pulauan.position.y=T.tinggiBebas;pulauan.visible=false
  adegan.add(pulauan)
  /** Letak pulau di dunia dihitung dari kotak gambarnya di halaman, jadi 3D dan tulisannya selalu berpasangan. */
  function letakkanPulau(){
    if(!letakKini||!L)return
    const k={...T.pandanganBebas,fokus:T.fokus(L,TT)},ppu=k.fokus/k.jarak
    lebarHalaman=L/ppu+4
    for(const p of pulau)if(p){
      const r=letakKini[p.i%3],s=min(r.l/5.5,r.t/p.tinggi)/ppu,[x,y,z]=T.letakLayar(k,r.x+r.l/2,r.y+r.t*.5+s*ppu*(p.tinggi/2-1.75),k.jarak,L,TT)
      p.dasar.set(x+Math.floor(p.i/3)*lebarHalaman,y,z)
      p.grup.position.copy(p.dasar);p.grup.scale.setScalar(s)
    }
  }
  function keBebas(o){
    letakKini=o.letak
    letakkanPulau()
    if(planet)pulauan.position.x=planet.x
    const x=o.halaman*lebarHalaman,k=T.pandanganBebas,ppu=T.fokus(L,TT)/k.jarak
    arahkan(k,{asal:[pulauan.position.x+x,T.tinggiBebas,0],langsung:o.langsung,jari:min(20,Math.hypot(L,TT)/ppu/2+1)})
    bangunHalaman(o.halaman)
  }
  function bangunHalaman(n){
    return halamanSiap[n]??=(async()=>{
      const {tujuan}=await import('./tujuan.mjs'),N=lingkup(buangBebas)
      for(let i=n*3;i<n*3+3;i++){
        await bernapas()
        if(mati)return
        const g=new Group(),dalam=new Group(),gerak=[],R=perakit(M),lampu=perakit(M,{ao:false}),X=rakitan(R,lampu,false,{grup:dalam,gerak}),isi=tujuan[i]
        isi.isi(X,{M:N,grup:dalam})
        pasangLampu(lampu,dalam,.85,'lampu tujuan')
        if(X.utama)pendarLampu(X,dalam,.6)
        R.jadi(dalam,{nama:isi.nama})
        g.add(dalam);g.name=isi.nama
        // Teduhnya dihitung sekali saat pulau masih di titik nol, sesudah itu ikut ke mana pun pulaunya pergi.
        g.updateMatrixWorld(true)
        const mesh=[]
        g.traverse(q=>{if(q.isMesh&&q.geometry.attributes.ao)mesh.push(q)})
        M.teduhkan(mesh,{pusat:new Vector3(0,1.2,0),jari:3.4,arah:uji?.arah??(mutu==='tinggi'?28:12),ukuran:256,kuat:1.1})
        pulau[i]={i,grup:g,dalam,gerak,dasar:new Vector3(),tinggi:isi.tinggi||5.4}
        pulauan.add(g)
      }
      letakkanPulau()
      if(n===mau?.halaman||!planet)M.bangun(2)
      await siapkan()
      if(mati)return
      saat.pulau?.(n)
      // Halaman lain disiapkan saat senggang supaya geserannya tidak menunggu.
      const lain=[n+1,n-1].find(m=>m>=0&&m<3&&!halamanSiap[m])
      if(lain!==undefined)setTimeout(()=>{if(!mati&&mau?.mode==='bebas')bangunHalaman(lain)},700)
    })().catch(e=>{halamanSiap[n]=null;if(uji)console.error(e)})
  }

  M.ambien(t=>{
    for(const f of planet?.gerak||[])f(t)
    for(const p of lama)if(abs(P.x.x-p.x)>30||abs(P.y.x)>30)buangPlanet(p)
    rute.rotation.y=.5-t*.085
    if(pulauan.visible)for(const p of pulau)if(p&&Math.floor(p.i/3)===mau?.halaman){
      p.grup.position.y=p.dasar.y+sin(t*.8+p.i*1.7)*.1*p.grup.scale.y
      p.dalam.rotation.y=sin(t*.35+p.i*2.1)*.09
      for(const f of p.gerak)f(t)
    }
  })
  if(diam)M.sebelumGambar(()=>{for(const p of [...lama])buangPlanet(p)})
  capAwal('tokoh')

  let mau=null
  return {M,kam,catatAwal,ukur,arahkan,bangunPlanet,pasangPlanet,bangunHalaman,latar,geser,kila,lipat,susunKamera,
    get planet(){return planet},get tiba(){return tiba},get mau(){return mau},
    adaHalaman:n=>!!pulau[n*3+2],
    /**
     * Perlihatkan keadaan ini: {mode,g,keadaan,terakhir,kam,halaman,letak,langsung}. Boleh dipanggil kapan saja,
     * juga saat kamera atau pembangunan sebelumnya belum selesai.
     */
    tampilkan(o){
      const pindah=mau&&mau.mode!==o.mode
      mau=o
      if(!L)return
      if(o.mode==='bebas'){keBebas(o);return}
      if(pindah&&!o.langsung&&!diam)tiba=false
      kePlanet(o).catch(e=>saat.hilang?.(e))
    },
    sambung(k){saat=k;kotor=true},
    /** Titik ke-i planet yang tampil, dalam piksel. */
    titik(i,tinggi=.3){const q=T.tempat[planet.g][i];return T.proyeksi(kam,[q.x+planet.x,tinggi,q.z],L,TT)},
    /** Titik setempat planet yang tampil, dalam piksel. */
    proyeksi:p=>T.proyeksi(kam,[p[0]+(planet?.x||0),p[1],p[2]],L,TT),
    /** Geseran jari di planet: berputar sedikit, lalu kembali saat dilepas. */
    putar(dx,dy){geser.putar.loncat(max(-25,min(25,-dx*.13)));geser.angkat.loncat(max(-8,min(8,dy*.06)));kotor=true;M.bangun(2)},
    /** Geseran jari di halaman pulau. */
    seret(dx){geser.x.loncat(-dx*T.pandanganBebas.jarak/T.fokus(L,TT));kotor=true;M.bangun(2)},
    lepas(){for(const p of Object.values(geser)){p.tuju=0;if(diam)p.loncat(0)}M.bangun(2)},
    get terbang(){return Object.values(P).some(p=>!p.diam)},
    /** Lewati sisa perjalanan kamera. */
    loncat(){for(const p of Object.values(P))p.loncat(p.tuju);tiba=true;kotor=true;M.bangun(2)},
    asal:()=>[planet?.x||0,0,0],
    batal(){tiket++;calon=null},
    bongkar(){
      if(mati)return
      mati=true;tiket++;saat={}
      for(const p of [planet,...lama])if(p)for(const f of p.buang)f()
      for(const f of buangBebas)f()
      M.bongkar()
    }}
}
