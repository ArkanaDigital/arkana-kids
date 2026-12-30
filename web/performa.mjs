// Hanya dimuat lewat ?ukur=1. Angka lokal, tanpa jawaban, URL atau identitas pengguna.
export function p95(data){
  if(!data.length)return null
  return [...data].sort((a,b)=>a-b)[Math.ceil(data.length*.95)-1]
}

// Waktu dari performance.now(), milidetik. Jangan singkirkan bingkai lambat.
export function mulaiRekam(awal){
  const ui=[],gambar=[],respons=[],keGambar=[],panggilan=[]
  const antreUI=[],antreGambar=[]
  let laluUI,laluGambar,sejak=awal,jalan=0,jeda=0,ketuk=0
  const lama=t=>jalan+(sejak==null?0:t-sejak)
  const terima=(antre,hasil,t)=>{
    for(const saat of antre)hasil.push(t-saat)
    antre.length=0
  }
  return {
    ui(t){
      if(sejak==null)return
      if(laluUI!=null)ui.push(t-laluUI)
      laluUI=t
      terima(antreUI,respons,t)
    },
    gambar(t,calls){
      if(sejak==null)return
      if(laluGambar!=null)gambar.push(t-laluGambar)
      laluGambar=t
      terima(antreGambar,keGambar,t)
      panggilan.push(calls)
    },
    sentuh(t){
      if(sejak==null||t<sejak)return
      ketuk++
      antreUI.push(t)
      antreGambar.push(t)
    },
    jeda(t){
      if(sejak==null)return
      jalan=lama(t)
      sejak=laluUI=laluGambar=null
      jeda++
      antreUI.length=antreGambar.length=0
    },
    lanjut(t){sejak??=t},
    lama,
    hasil(t){return {ms:lama(t),jeda,ketuk,ui,gambar,respons,keGambar,panggilan}}
  }
}

const heap=()=>performance.memory?.usedJSHeapSize?Math.round(performance.memory.usedJSHeapSize/1048576)+' MiB':'–'
const angka=n=>n==null?'–':+n.toFixed(2)
function metrik(label,data){
  return label+' p95 '+angka(p95(data))+' ms ('+data.length+')'
}
function dunia(M){
  if(!M)return 'Tanpa mesin 3D'
  const info=M.renderer.info.memory
  return M.lebar+'×'+M.tinggi+' px · '+M.mutu.nama+' · '+info.geometries+' geometri · '+info.textures+' tekstur'
}
function unduh(){
  const data=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
  return data.reduce((sum,e)=>sum+(e.transferSize||0),0)
}

export function pasangUkur(){
  performance.setResourceTimingBufferSize?.(4000)
  const host=document.createElement('aside')
  host.id='ukur'
  host.style.cssText='position:fixed;top:calc(env(safe-area-inset-top, 0px) + 4px);left:50%;transform:translateX(-50%);z-index:2147483647'
  const rumah=host.attachShadow({mode:'open'})
  rumah.innerHTML=`<style>
    :host{font:14px/1.35 system-ui;color:white;text-align:center}
    button,section{background:#132f48;color:white;border-radius:14px;border:2px solid white;box-shadow:0 1px 5px #1236}
    button{font:inherit;font-weight:650;padding:8px 12px;cursor:pointer;white-space:nowrap}
    section{padding:10px;width:min(340px,85vw);max-height:72dvh;overflow:auto}
    textarea{display:block;width:100%;box-sizing:border-box;font:13px/1.4 monospace;padding:6px;margin:8px 0}
    [data-mulai]{background:#08726b}
  </style>
  <button data-buka>Ukur</button>
  <section hidden>
    Mainkan beberapa detik untuk pemanasan. Lalu ukur sambil bermain aktif. Hasil hanya di sini.
    <textarea rows="10" readonly aria-label="Hasil ukur"></textarea>
    <button data-mulai>Mulai 60 dtk</button> <button data-salin>Salin</button> <button data-tutup>Tutup</button>
  </section>`
  document.body.append(host)
  const $=q=>rumah.querySelector(q),tombol=$('[data-buka]'),panel=$('section'),hasil=$('textarea')
  let M,rekam,raf,buka=0,lepas=0,putus=0,tersembunyi=0,putar=0,detik
  let awal,laporan='Belum merekam.'
  function tampil(){
    tombol.hidden=true
    panel.hidden=false
    hasil.value=[
      laporan,'Kini '+dunia(M),'Heap JS kini '+heap(),
      'Mesin dibuat / dilepas / putus '+[buka,lepas,putus].join(' / '),
      'Tab disembunyikan '+tersembunyi+' · rotasi '+putar,
      'Transfer halaman '+unduh()+' B'
    ].join('\n')
    $('[data-salin]').textContent='Salin'
  }
  function tutup(){
    panel.hidden=true
    tombol.hidden=false
    tombol.textContent='Ukur'
  }
  function selesai(alasan){
    if(!rekam)return
    cancelAnimationFrame(raf)
    const d=rekam.hasil(performance.now())
    rekam=null
    laporan=[
      alasan+' · '+angka(d.ms/1000)+' dtk aktif · '+d.jeda+' jeda · '+d.ketuk+' ketuk',
      awal,'Akhir '+dunia(M)+' · JS '+heap(),
      metrik('Antar-frame UI',d.ui),metrik('Antar-gambar 3D',d.gambar),
      metrik('Lepas → UI',d.respons),metrik('Lepas → gambar',d.keGambar),
      'Draw calls p95 '+angka(p95(d.panggilan))
    ].join('\n')
    tampil()
  }
  function bingkai(){
    const t=performance.now()
    rekam.ui(t)
    const s=Math.ceil((60000-rekam.lama(t))/1000)
    if(s<=0)return selesai('Selesai')
    if(detik!==s)tombol.textContent='■ '+s+' dtk'
    detik=s
    raf=requestAnimationFrame(bingkai)
  }

  tombol.onclick=()=>rekam?selesai('Dihentikan'):tampil()
  $('[data-tutup]').onclick=tutup
  $('[data-salin]').onclick=async()=>{
    try{await navigator.clipboard.writeText(hasil.value);$('[data-salin]').textContent='Tersalin'}
    catch{hasil.focus();hasil.select()}
  }
  $('[data-mulai]').onclick=()=>{
    tutup()
    awal='Awal '+dunia(M)+' · JS '+heap()
    detik=null
    rekam=mulaiRekam(performance.now())
    raf=requestAnimationFrame(bingkai)
  }
  document.addEventListener('pointerup',e=>{
    if(!rekam||e.target===host)return
    const kini=performance.now()
    rekam.sentuh(e.timeStamp>0&&e.timeStamp<=kini?e.timeStamp:kini)
  },true)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      tersembunyi++
      rekam?.jeda(performance.now())
    }else rekam?.lanjut(performance.now())
  })
  matchMedia('(orientation: portrait)').addEventListener('change',()=>putar++)
  window.addEventListener('hashchange',()=>selesai('Pindah halaman'))

  // Hanya pantau mesin aktif. Pelepasan yang disengaja tidak dihitung sebagai putus.
  globalThis.arkanaUkur=mesin=>{
    M=mesin
    buka++
    const hilang=()=>{
      putus++
      if(mesin===M)selesai('WebGL putus')
    }
    M.canvas.addEventListener('webglcontextlost',hilang,true)
    M.simpanBuang(()=>{
      mesin.canvas.removeEventListener('webglcontextlost',hilang,true)
      lepas++
      if(mesin===M){
        selesai('Mesin ditutup')
        M=null
      }
    })
    return ()=>{if(rekam&&mesin===M)rekam.gambar(performance.now(),M.renderer.info.render.calls)}
  }
}
