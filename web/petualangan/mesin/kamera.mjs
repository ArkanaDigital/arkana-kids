// Kamera. Anak hanya memutar sedikit dengan satu jari. Jarak selalu dihitung supaya semua benda penting
// masuk ke bagian layar yang tidak tertutup tulisan, di ponsel tegak maupun tablet rebah.
import {Vector3,PerspectiveCamera} from './tiga.mjs'
import {pegas} from './gerak.mjs'

const {PI,sin,cos,max,min,tan,abs}=Math,rad=PI/180

export function buatKamera(M){
  const k=M.kamera,uji=new PerspectiveCamera(),v=new Vector3()
  const p={putar:pegas(0,{kaku:4.2}),angkat:pegas(24,{kaku:4.2}),jarak:pegas(9,{kaku:4.2}),x:pegas(0,{kaku:4.2}),y:pegas(1,{kaku:4.2}),z:pegas(0,{kaku:4.2}),fov:pegas(40,{kaku:4})}
  const geser={putar:pegas(0,{kaku:11}),angkat:pegas(0,{kaku:11}),dekat:pegas(1,{kaku:11})}
  let aman={kiri:0,kanan:0,atas:0,bawah:0},bidik=null,ikut=null,getar=0,batas={putar:38,angkat:[-14,22]}

  const arah=(putar,angkat,ke=new Vector3())=>ke.set(sin(putar*rad)*cos(angkat*rad),sin(angkat*rad),cos(putar*rad)*cos(angkat*rad))
  const lebarPandang=()=>M.kamera.aspect<.8?50:M.kamera.aspect<1.25?42:36

  /**
   * Cari sasaran dan jarak supaya semua titik muat di area aman. Diselesaikan berulang karena perspektif
   * membuat titik dekat lebih lebar daripada titik jauh.
   */
  function pas(titik,{putar=0,angkat=24,longgar=1.1,dekat=3.2,jauh=60}={}){
    const l=M.canvas.clientWidth||1,t=M.canvas.clientHeight||1,fov=lebarPandang(),pusat=new Vector3()
    for(const q of titik)pusat.add(q)
    pusat.multiplyScalar(1/titik.length)
    uji.fov=fov;uji.aspect=l/t;uji.near=.1;uji.far=500;uji.updateProjectionMatrix()
    const x0=aman.kiri/l*2-1,x1=1-aman.kanan/l*2,y0=aman.bawah/t*2-1,y1=1-aman.atas/t*2,d=arah(putar,angkat)
    let j=12
    const kanan=new Vector3(),atas=new Vector3()
    for(let i=0;i<22;i++){
      uji.position.copy(pusat).addScaledVector(d,j)
      uji.lookAt(pusat);uji.updateMatrixWorld()
      let a=9,b=-9,c=9,e=-9
      for(const q of titik){v.copy(q).project(uji);if(v.z>1){j*=1.3;continue}a=min(a,v.x);b=max(b,v.x);c=min(c,v.y);e=max(e,v.y)}
      const s=max((b-a)/(x1-x0),(e-c)/(y1-y0))*longgar
      const h=tan(fov*rad/2)*j,w=h*uji.aspect
      kanan.setFromMatrixColumn(uji.matrixWorld,0);atas.setFromMatrixColumn(uji.matrixWorld,1)
      pusat.addScaledVector(kanan,((a+b)/2-(x0+x1)/2)*w*.9).addScaledVector(atas,((c+e)/2-(y0+y1)/2)*h*.9)
      j=min(jauh,max(dekat,j*(1+(s-1)*.85)))
    }
    return {putar,angkat,jarak:j,pusat,fov}
  }

  function terapkan(b,langsung){
    bidik=b
    for(const [n,x] of [['angkat',b.angkat],['jarak',b.jarak],['x',b.pusat.x],['y',b.pusat.y],['z',b.pusat.z],['fov',b.fov??lebarPandang()]]){p[n].tuju=x;if(langsung)p[n].loncat(x)}
    let d=b.putar-p.putar.x
    d-=360*Math.round(d/360)
    p.putar.tuju=p.putar.x+d
    if(langsung)p.putar.loncat(b.putar)
    M.bangun(4)
  }

  const K={
    aturAman(a){aman={...aman,...a}},
    get aman(){return aman},
    /** Bingkai sekumpulan titik. `ulang` dipakai lagi saat layar diputar. */
    bingkai(titik,opsi={},langsung=false){
      ikut=null
      const f=()=>pas((typeof titik==='function'?titik():titik).map(q=>q.isVector3?q:new Vector3(...q)),{...opsi,...(k.aspect<.8?opsi.tegak:k.aspect>1.25?opsi.rebah:null)})
      K.ulang=l=>terapkan(f(),l)
      K.ulang(langsung)
    },
    /** Ikuti tokoh yang berjalan. */
    ikuti(tokoh,opsi={},langsung=false){
      const o={putar:0,angkat:21,jarak:7.2,naik:.75,depan:0,...opsi,...(k.aspect<.8?opsi.tegak:opsi.rebah)}
      ikut={tokoh,o}
      K.ulang=l=>{const q=tokoh.akar.position;terapkan({putar:o.putar,angkat:o.angkat,jarak:o.jarak*(k.aspect<.8?1.12:1),pusat:v.set(q.x,q.y+o.naik,q.z).clone()},l)}
      K.ulang(langsung)
    },
    lepas(){ikut=null},
    ulang(){},
    /** Geseran jari dalam piksel. Terbatas, dan kembali sendiri lewat setel(). */
    putar(dx,dy){
      geser.putar.tuju=max(-batas.putar,min(batas.putar,geser.putar.tuju-dx*.22))
      geser.angkat.tuju=max(batas.angkat[0],min(batas.angkat[1],geser.angkat.tuju+dy*.16))
      M.bangun(3)
    },
    dekat(n){geser.dekat.tuju=max(.72,min(1.25,geser.dekat.tuju*n));M.bangun(3)},
    setel(langsung){for(const [n,x] of [['putar',0],['angkat',0],['dekat',1]]){geser[n].tuju=x;if(langsung)geser[n].loncat(x)}M.bangun(3)},
    get tergeser(){return abs(geser.putar.tuju)>4||abs(geser.angkat.tuju)>4||abs(geser.dekat.tuju-1)>.05},
    batasi(b){batas={...batas,...b}},
    /** Getaran singkat saat benda berat mendarat. Tidak dipakai bila gerak dikurangi. */
    hentak(n=.05){if(!M.diam)getar=max(getar,n);M.bangun(1)},
    get tenang(){return Object.values(p).every(x=>x.diam)},
    loncat(){for(const x of [...Object.values(p),...Object.values(geser)])x.loncat(x.tuju)},
    maju(dt){
      if(ikut){
        const q=ikut.tokoh.akar.position,o=ikut.o
        p.x.tuju=q.x+sin(ikut.tokoh.akar.rotation.y)*o.depan;p.y.tuju=q.y+o.naik;p.z.tuju=q.z+cos(ikut.tokoh.akar.rotation.y)*o.depan
      }
      if(M.diam)K.loncat()
      for(const x of Object.values(p))x.maju(dt)
      for(const x of Object.values(geser))x.maju(dt)
      const a=max(5,min(74,p.angkat.x+geser.angkat.x)),b=p.putar.x+geser.putar.x
      v.set(p.x.x,p.y.x,p.z.x)
      arah(b,a,k.position).multiplyScalar(p.jarak.x*geser.dekat.x).add(v)
      if(M.air&&k.position.y<M.air.y+.35)k.position.y=M.air.y+.35
      if(getar>.0005){k.position.y+=getar*sin(M.waktu*52);getar*=Math.exp(-9*dt)}
      if(k.fov!==p.fov.x){k.fov=p.fov.x;k.updateProjectionMatrix()}
      k.lookAt(v)
      const u=M.pasca.u.uFokus.value
      u.x=p.jarak.x*geser.dekat.x;u.y=max(3.2,u.x*.55);u.z=.85;u.w=.7
      M.langit?.sorot(M.sorotan||v,M.jariSorot||max(6,min(13,p.jarak.x*.85)))
    },
    /** Titik dunia ke piksel layar. */
    layar(q,ke={}){
      v.copy(q).project(k)
      ke.x=(v.x*.5+.5)*M.canvas.clientWidth;ke.y=(.5-v.y*.5)*M.canvas.clientHeight;ke.z=v.z
      return ke
    }
  }
  M.simpanBuang(M.tiapTokoh(dt=>{K.maju(dt);if(!K.tenang)M.bangun(.4)}))
  return K
}
