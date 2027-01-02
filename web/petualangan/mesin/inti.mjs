// Inti mesin: satu renderer, satu adegan, satu putaran waktu. Dunia dibangun di atas ini.
import {Color,Mesh,NoToneMapping,PCFShadowMap,PerspectiveCamera,Scene,Vector3,Vector4,WebGLRenderer} from './tiga.mjs'
import {pelukis} from './lukis.mjs'
import {pabrikBahan} from './bahan.mjs'
import {aturRinci} from './bentuk.mjs'
import {buatPasca} from './pasca.mjs'
import {buatLangit} from './langit.mjs'
import {buatAir} from './air.mjs'
import {bakarTeduh} from './teduh.mjs'
import {buatGerak} from './gerak.mjs'

export const mutuMesin={
  tinggi:{nama:'tinggi',piksel:1500000,msaa:4,bayang:2048,cermin:.5,mekar:true,fokus:true,tekstur:512,anisotropi:8,arahTeduh:64,hiasan:1,tiapCermin:1,tiapBayang:1},
  sedang:{nama:'sedang',piksel:840000,msaa:4,bayang:1024,cermin:.4,mekar:true,fokus:false,tekstur:512,anisotropi:4,arahTeduh:48,hiasan:.8,tiapCermin:2,tiapBayang:2},
  hemat:{nama:'hemat',piksel:460000,msaa:0,bayang:512,cermin:0,mekar:false,fokus:false,tekstur:256,anisotropi:2,arahTeduh:32,hiasan:.45,tiapCermin:1,tiapBayang:3},
  // Hanya untuk uji alur: semua logika dan letak sama, gambarnya sekecil mungkin.
  kilat:{nama:'kilat',piksel:20000,msaa:0,bayang:64,cermin:0,mekar:false,fokus:false,tekstur:32,anisotropi:1,arahTeduh:0,hiasan:.02,tiapCermin:1,tiapBayang:1}
}

/** Tebak kelas perangkat. Layar sentuh memulai dari tingkat sedang, lalu turun sendiri bila berat. */
export function pilihMutu(env=globalThis){
  const n=env.navigator||{},m=n.deviceMemory??4,c=n.hardwareConcurrency??4
  if(n.connection?.saveData||m<=2||c<=2)return 'hemat'
  const jari=env.matchMedia?.('(pointer:coarse)').matches
  return !jari&&m>=8&&c>=8?'tinggi':'sedang'
}

/**
 * buatMesin(canvas,{mutu,uji,diam,gagal,hilang}) menyiapkan mesin tanpa isi.
 * `diam` untuk gerak yang dikurangi. `gagal(e)` bila WebGL tidak bisa dipakai, `hilang()` bila konteksnya hilang.
 */
export function buatMesin(canvas,{mutu:nama='sedang',uji=null,diam=false,hilang}={}){
  const mutu={...mutuMesin[nama]||mutuMesin.sedang}
  const saklar={geometri:1,bayangan:1,tekstur:1,normal:1,lapuk:1,hias:1,kabut:1,warna:1,pantulan:1,...uji?.saklar}
  if(!saklar.pantulan)mutu.cermin=0
  aturRinci(saklar.geometri?1:0)

  const renderer=new WebGLRenderer({canvas,antialias:false,alpha:false,stencil:false,depth:false,powerPreference:'high-performance',
    preserveDrawingBuffer:!!uji})
  renderer.toneMapping=NoToneMapping
  renderer.autoClear=false
  renderer.setPixelRatio(1)
  renderer.shadowMap.enabled=!!saklar.bayangan
  renderer.shadowMap.type=PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.info.autoReset=false

  const adegan=new Scene()
  adegan.matrixWorldAutoUpdate=false
  const kamera=new PerspectiveCamera(38,1,.12,700)
  kamera.layers.enable(1)

  const U={uWaktu:{value:0},uMatahari:{value:new Vector3(0,1,0)},uAir:{value:-999},uBasah:{value:0},uDerau:{value:null},
    uKabut:{value:new Vector4(.01,.02,.4,8)},uKabutWarna:{value:new Color('#cfe0e8')},uKabutCahaya:{value:new Color('#ffe2bd')},
    uLensa:{value:new Vector3()},uUji:{value:new Vector4(saklar.tekstur,saklar.normal,saklar.lapuk,saklar.kabut)}}
  const lukis=pelukis(renderer,{ukuran:mutu.tekstur,anisotropi:Math.min(mutu.anisotropi,renderer.capabilities.getMaxAnisotropy())})
  U.uDerau.value=lukis.derau()
  const pabrik=pabrikBahan({lukis,U})

  const tiap=new Set(),tokoh=new Set(),latar=new Set(),sebelum=new Set(),buang=[]
  let waktu=0,jam=0,raf=0,lalu=0,jalan=false,tampak=!document.hidden,mati=false,bangunSampai=0,bingkai=0,lebar=0,tinggi=0,kerapatan=1,skala=1
  let tunggu
  function hentikanBingkai(){
    clearTimeout(tunggu)
    cancelAnimationFrame(raf)
    raf=0
  }
  const catat=[]

  const M={canvas,renderer,adegan,kamera,U,mutu,lukis,saklar,diam,uji,
    bahan:pabrik.bahan,pendar:pabrik.pendar,warna:pabrik.warna,warnaBaku:pabrik.warnaBaku,
    langit:null,air:null,pasca:null,bayangKotor:true,
    get waktu(){return waktu},get lebar(){return lebar},get tinggi(){return tinggi},get bingkai(){return bingkai},
    /** fn(dt,t) tiap bingkai. Mengembalikan fungsi untuk berhenti. Untuk gerak yang bagian dari permainan. */
    tiap(fn){tiap.add(fn);M.bangun();return ()=>tiap.delete(fn)},
    /** Seperti tiap(), tetapi tidak menahan mesin tetap bangun. Dipakai rangka tokoh. */
    tiapTokoh(fn){tokoh.add(fn);return ()=>tokoh.delete(fn)},
    /** fn(t,dt) untuk gerak suasana: riak, ayunan, planet. Diam bila anak meminta gerak dikurangi. */
    ambien(fn){latar.add(fn);return ()=>latar.delete(fn)},
    sebelumGambar(fn){sebelum.add(fn);return ()=>sebelum.delete(fn)},
    simpanBuang(fn){buang.push(fn)},
    aturLangit(o){M.langit=buatLangit(M,o);M.langit.cahaya.shadow.mapSize.setScalar(mutu.bayang);return M.langit},
    aturAir(o){M.air=buatAir(M,o);if(lebar)M.air.ukur(lebar,tinggi);return M.air},
    /** 0 kering, 1 kuyup. Berlaku untuk semua bahan yang punya pelapukan. */
    basah(n){U.uBasah.value=n;M.bangun(1)},
    teduhkan(mesh,o){return saklar.bayangan?bakarTeduh(M,mesh,o):0},
    /** Dunia sudah berubah atau disentuh. Bingkai terus digambar selama `detik` lagi. */
    bangun(detik=2.5){
      bangunSampai=Math.max(bangunSampai,jam+detik)
      M.bayangKotor=true
      if(jalan&&!raf&&tampak&&!mati){lalu=0;raf=requestAnimationFrame(putar)}
    },
    mulai(){jalan=true;M.bangun(20)},
    berhenti(){jalan=false;hentikanBingkai()},
    gambar,ukur,maju,detak,bongkar,hangatkan,
    statistik(){
      const s=[...catat].sort((a,b)=>a-b)
      return {bingkai:catat.length,tengah:s[s.length>>1]||0,p95:s[Math.floor(s.length*.95)]||0,panggilan:renderer.info.render.calls,
        segitiga:renderer.info.render.triangles,geometri:renderer.info.memory.geometries,tekstur:renderer.info.memory.textures,program:renderer.info.programs?.length,lebar,tinggi,skala,mutu:mutu.nama}
    }}
  M.gerak=buatGerak(M)
  M.pasca=buatPasca(M)
  if(!saklar.warna)M.pasca.u.uGrading.value=0

  function ukur(l=canvas.clientWidth,t=canvas.clientHeight,rapat=globalThis.devicePixelRatio||1){
    if(!l||!t)return
    kerapatan=rapat
    // Batasi jumlah piksel, bukan hanya kerapatannya, supaya tablet besar tidak lebih berat dari ponsel.
    const r=Math.min(rapat,2.5,Math.sqrt(mutu.piksel/(l*t)))*skala
    lebar=Math.max(2,Math.round(l*r));tinggi=Math.max(2,Math.round(t*r))
    renderer.setSize(lebar,tinggi,false)
    M.pasca.ukur(lebar,tinggi)
    M.air?.ukur(lebar,tinggi)
    kamera.aspect=l/t
    kamera.updateProjectionMatrix()
    M.bangun(1)
  }

  function gambar(){
    if(mati||!lebar)return
    renderer.info.reset()
    U.uWaktu.value=waktu
    kamera.updateMatrixWorld()
    for(const f of sebelum)f(kamera)
    adegan.updateMatrixWorld()
    if(M.bayangKotor&&bingkai%mutu.tiapBayang===0){renderer.shadowMap.needsUpdate=true;M.bayangKotor=false}
    // Bayangan dan pantulan bergantian bingkai supaya bebannya rata.
    if(M.air&&(bingkai+1)%mutu.tiapCermin===0)M.air.pantulkan(kamera)
    renderer.setRenderTarget(M.pasca.utama)
    renderer.setClearColor(U.uKabutWarna.value,1)
    renderer.clear()
    renderer.render(adegan,kamera)
    renderer.setRenderTarget(null)
    M.pasca.gambar(kamera)
    bingkai++
    setelahGambar?.()
  }

  function detak(dt){
    waktu+=dt
    for(const f of tiap)f(dt,waktu)
    for(const f of tokoh)f(dt,waktu)
    if(!diam)for(const f of latar)f(waktu,dt)
  }

  function putar(kini){
    raf=0
    if(!jalan||!tampak||mati)return
    const jeda=lalu?(kini-lalu)/1000:1/60
    lalu=kini
    const cepat=M.laju||1
    jam+=Math.min(jeda,.25)
    const sepi=jam-bangunSampai
    // Sepi terlalu lama: melambat dulu, lalu berhenti menggambar sampai anak menyentuh layar lagi.
    if(sepi>40&&!tiap.size){return}
    const lambat=sepi>(diam?.5:20)
    if(lambat){
      if(diam&&sepi>1)return
      tunggu=setTimeout(()=>{if(!raf&&jalan&&tampak&&!mati)raf=requestAnimationFrame(putar)},110)
    }else raf=requestAnimationFrame(putar)
    for(let i=0;i<cepat;i++)detak(Math.min(jeda,1/15))
    if(!diam||tiap.size)M.bayangKotor=true
    gambar()
    // Jeda yang disengaja ketika diam tidak menunjukkan kinerja GPU.
    if(!lambat&&jeda>0&&jeda<.25){
      catat.push(jeda*1000)
      if(catat.length>240)catat.shift()
      sesuaikan()
    }
  }

  // Turunkan beban bertahap bila bingkai terasa berat. Tidak pernah naik lagi supaya gambar tidak berganti-ganti.
  let periksa=0
  function sesuaikan(){
    if(uji||++periksa<90)return
    periksa=0
    const s=catat.slice(-80).sort((a,b)=>a-b),tengah=s[s.length>>1]
    if(tengah<30)return
    if(skala>.72){
      skala*=.86
      mutu.hiasan*=.8
      mutu.tiapBayang=Math.min(4,mutu.tiapBayang+1)
      mutu.tiapCermin=Math.min(4,mutu.tiapCermin+1)
      ukur(canvas.clientWidth,canvas.clientHeight,kerapatan)
    }
    else if(M.air&&mutu.cermin>0&&M.air.u.uPantul.value){mutu.cermin=0;M.air.aturPantulan(0)}
    else if(mutu.msaa){mutu.msaa=0;M.pasca.utama.samples=0;M.pasca.utama.dispose()}
    catat.length=0
  }

  /**
   * Susun semua shader di latar selagi layarnya masih tertutup, lalu gambar satu bingkai. Tanpa ini gambarnya
   * tersendat tepat sesudah anak menekan tombol mulai.
   */
  async function hangatkan(batas=8000){
    if(mati)return
    renderer.setRenderTarget(M.pasca.utama)
    renderer.compile(adegan,kamera)
    renderer.setRenderTarget(null)
    if(renderer.extensions.has('KHR_parallel_shader_compile')){
      const habis=performance.now()+batas
      while(!mati&&performance.now()<habis&&renderer.info.programs.some(p=>!p.isReady()))await new Promise(r=>setTimeout(r,20))
    }
    if(!mati)gambar()
  }

  /** Majukan waktu dengan langkah tetap lalu gambar sekali. Dipakai QA supaya hasilnya selalu sama. */
  function maju(detik=0,langkah=1/30){
    for(let n=Math.round(detik/langkah);n>0;n--)detak(langkah)
    M.bayangKotor=true
    const {tiapCermin,tiapBayang}=mutu
    mutu.tiapCermin=mutu.tiapBayang=1
    gambar()
    Object.assign(mutu,{tiapCermin,tiapBayang})
  }

  const lihat=()=>{
    tampak=!document.hidden
    if(tampak)M.bangun(20)
    else hentikanBingkai()
  }
  const putus=e=>{e.preventDefault();mati=true;hentikanBingkai();hilang?.()}
  document.addEventListener('visibilitychange',lihat)
  canvas.addEventListener('webglcontextlost',putus)

  function bongkar(){
    if(mati==='bongkar')return
    M.berhenti()
    mati='bongkar'
    document.removeEventListener('visibilitychange',lihat)
    canvas.removeEventListener('webglcontextlost',putus)
    tiap.clear();tokoh.clear();latar.clear();sebelum.clear()
    for(const f of buang.reverse())f()
    adegan.traverse(x=>{if(x instanceof Mesh||x.isPoints){x.geometry?.dispose();if(x.isInstancedMesh)x.dispose()}})
    adegan.clear()
    pabrik.buang()
    M.pasca.buang()
    lukis.buang()
    renderer.renderLists.dispose()
    renderer.dispose()
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
  }
  const setelahGambar=globalThis.arkanaUkur?.(M)
  return M
}
