// Keep a consistent set of lessons and UI across offline visits. Bump on a new app release.
importScripts('/aset.js')
const VERSION='arkana-kids-ja1-v3.10.0'
const files = new Set([
  ...['dialog.mjs','efek.mjs','menu.mjs','progres.mjs','jalur.css','jalur.mjs','qr.mjs',
      'lab-data.mjs','bahasa-isi.mjs','tauhid-sumber.mjs','tauhid-suara.mjs','tauhid-isi.mjs','tauhid-dalil.mjs','tauhid-nas.mjs','ibadah-isi.mjs','ibadah-nas.mjs','tauhid.css','karya-isi.mjs','karya-suara.mjs','unduh.mjs'].map(name=>'/jalur/'+name),
  '/bonus/hadiah.mjs', '/bonus/ucap.mjs', '/bonus/daftar.mjs', '/permainan.mjs',
  ...['peta.mjs','peta.css','rekap.mjs','letak.mjs','ucap.mjs'].map(name=>'/peta/'+name),
  ...['peta.webp','peta-tegak.webp','peta-tempat.webp','peta-main.webp'].map(name=>'/assets/'+name),
  ...['sapa','ayo','lanjut','berikut','baru','penuh','gembok','daftar','kosong','math','tualang','main','ipa','tauhid','bahasa','halaman'].map(name=>'/assets/voices/peta-'+name+'.mp3'),
  '/', '/index.html', '/app.css', '/latihan.css', '/app.mjs', '/kode.mjs',
  '/scan.mjs', '/latihan.mjs', '/buku.json', '/manifest.webmanifest', '/vendor/jsQR.js',
  ...['icon-180.png','icon-192.png','icon-512.png','mark.svg','objek.webp','pulau.webp',
    'nunito.woff','poppins.woff','fraunces.woff','naskh.woff2'].map(file=>'/assets/'+file),
  '/misi.mjs', '/pulau.mjs', '/assets/laut.webp',
  '/dua.mjs', '/dua.css', '/timbangan.mjs', '/timbangan.css', '/hidup.mjs', '/wajah.mjs', '/neraca.mjs', '/neraca.css', '/bobot-toy.mjs', '/bobot-toy.css', '/assets/teluk.webp',
  '/amati.mjs', '/amati.css', '/roket.mjs', '/roket.css', '/jejak.mjs', '/jejak.css', '/percobaan.json',
  '/arena.mjs', '/gerak.mjs', '/adegan.mjs', '/assets/taman.webp', '/assets/taman-tegak.webp', '/arena.css', '/rute.mjs', '/target.mjs',
  '/objek.mjs', '/vendor/benda.mjs', '/assets/arena.webp', '/assets/mainan.webp',
 '/muat.mjs', '/muat-daftar.mjs', '/halaman.mjs', '/halaman.css', '/papan-fit.css',
 ...['naskah.mjs','nilai.mjs','akses.mjs','simpan.mjs','pintu.css','tanda-ayat.mjs','kartu.mjs','lingkungan.mjs','hud.mjs','potret.mjs',
   'jurnal.mjs','jurnal.css','tanda.mjs','tilawah.mjs','tilawah.json','peta.mjs','peta.css','peta/tata.mjs','peta/gambar.mjs'].map(file=>'/petualangan/'+file),
  '/guru.mjs', '/narasi.mjs',
  ...['banding','coba','hitung','isi','kosong','kubus','lanjut','misi','panah','pasangan',
    'sebagian','semua','soal','teliti','ulang'].map(name=>'/assets/guru/'+name+'.mp3'),
  '/suara.mjs', '/voice-map.mjs', '/frasa.mjs', '/ucapan.mjs', '/assets/ketuk.wav',
  '/aset.js', ...self.ASSETS_JA1
])
self.addEventListener('install', event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(VERSION)
    const paths=Array.from(files)
    // Limit concurrent image downloads on phones. Claim clients only once every batch succeeds.
    for(let i=0;i<paths.length;i+=24){
      await cache.addAll(paths.slice(i,i+24).map(path=>new Request(path,{cache:'reload'})))
    }
    // Pertahankan unduhan dari versi aktif. Ambil ulang kode yang berubah,
    // tanpa menyalin rekaman terjemahan yang ditarik dari v2.7.
    const saved=await caches.keys()
    const previous=['arkana-kids-ja1-v3.9.0','arkana-kids-ja1-v3.8.0','arkana-kids-ja1-v3.7.0','arkana-kids-ja1-v3.6.3','arkana-kids-ja1-v3.6.2','arkana-kids-ja1-v3.6.1','arkana-kids-ja1-v3.6.0','arkana-kids-ja1-v3.5.0','arkana-kids-ja1-v3.4.0','arkana-kids-ja1-v3.3.0','arkana-kids-ja1-v3.2.0','arkana-kids-ja1-v3.1.0','arkana-kids-ja1-v3.0.1','arkana-kids-ja1-v3.0.0','arkana-kids-ja1-v2.7.0'].find(name=>saved.includes(name))
    if(previous){
      const old=await caches.open(previous)
      const changed=new Set(['cerita.mjs','main.mjs','petualangan.css','paket.json','mesin/inti.mjs','mesin/air.mjs','mesin/bahan.mjs','mesin/lukis.mjs','mesin/langit.mjs','mesin/perabot.mjs',
        'mesin/bentuk.mjs','mesin/hias.mjs','peta/mini.mjs','musim0/tenda.mjs','musim2/dunia.mjs',
        'musim4/dunia.mjs','musim5/dunia.mjs'].map(name=>'/petualangan/'+name))
      const paths=(await old.keys()).map(r=>new URL(r.url).pathname)
      for(let i=0;i<paths.length;i+=8){
        await Promise.all(paths.slice(i,i+8).map(async path=>{
          if(files.has(path))return
          // Meja IPA yang sudah tersimpan sekarang juga memerlukan berkas tempatnya.
          if(path==='/jalur/panggung.mjs')await cache.add(new Request('/jalur/tempat.mjs',{cache:'reload'}))
          // Kisah yang sudah tersimpan berbagi pemutar dan bendanya dengan game Ibadah.
          if(path==='/jalur/kisah-benda.mjs')await cache.addAll(['ibadah-naskah.mjs','robot.mjs','jari.mjs'].map(f=>new Request('/jalur/'+f,{cache:'reload'})))
          if(changed.has(path)||path==='/jalur/paket.json'||/^\/(?:jalur|bonus)\//.test(path)&&later(path)){
            return cache.add(new Request(path,{cache:'reload'}))
          }
          if(!later(path)||withdrawn(path))return
          const response=await old.match(path)
          if(response)await cache.put(path,response)
        }))
      }
    }
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    for (const name of await caches.keys()) {
      if (name.startsWith('arkana-kids-ja1-') && name!==VERSION) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event=>{
  const {request}=event
  const url=new URL(request.url)
  // The optional renderer and the adventure worlds are never downloaded by the initial install.
  if(request.method==='GET' && url.origin===self.location.origin && !files.has(url.pathname) && later(url.pathname)){
    // Send the stream to the browser now. Keep the worker alive for the
    // independent cache write without blocking the first interactive frame.
    const pending=remember(url.pathname)
    event.respondWith(pending.then(result=>result.response))
    event.waitUntil(pending.then(result=>result.write).catch(()=>{}))
    return
  }
  if (request.method!=='GET'||url.origin!==self.location.origin||!files.has(url.pathname)) return
  event.respondWith(caches.open(VERSION).then(async cache=>(await cache.match(url.pathname))||fetch(request)))
})

function withdrawn(path){
  if(/^\/assets\/voices\/E\d\d-tanda-3\.mp3$/.test(path))return true
  const n=Number(path.match(/^\/assets\/voices\/vo-(\d+)\.mp3$/)?.[1])
  return n>=482&&n<=506&&(n-482)%3===0
}
const renderer='/vendor/papan-3d.mjs'
// Everything a child has opened once keeps working offline. All 42 episodes together are never fetched in advance.
const later=path=>/^\/assets\/(?:tilawah|voices)\/[\w-]+\.mp3$/.test(path)||path===renderer||path==='/performa.mjs'||path==='/assets/naskh.woff2'||path==='/assets/bumi-darat.webp'||/^\/(?:jalur|bonus)\/potret\/[\w-]+\.webp$/.test(path)||/^\/(?:petualangan|jalur|bonus)\/[\w/-]+\.(?:mjs|css)$/.test(path)
// Periksa isi unduhan sebelum masuk cache, termasuk saat menyimpan satu kegiatan.
let digests
async function tilawah(path){
  if(!digests){
    const manifest=await (await caches.open(VERSION)).match('/petualangan/tilawah.json')
    digests=(await manifest.json()).integrity
  }
  if(!digests[path])throw Error('Rekaman tidak dikenal')
  return fetch(path,{integrity:digests[path]})
}
async function remember(path,required=false){
  const cache=await caches.open(VERSION).catch(()=>null)
  const saved=await cache?.match(path).catch(()=>null)
  if(saved)return {response:saved}
  const response=await (path.startsWith('/assets/tilawah/')?tilawah(path):fetch(path))
  const keep=cache && response.status===200 && /javascript|css|font|image\/webp|audio\/mpeg|application\/json/.test(response.headers.get('content-type')||'')
  if(required&&!keep)throw Error('Berkas belum tersedia')
  const write=keep?cache.put(path,response.clone()):undefined
  return {response,write}
}

// Only an explicit download asks for an episode's voices. Keep good files on
// interruption, then verify every entry before reporting the pack as ready.
async function episode(id,download,port){
  try{
    const manifest=await remember(id==='Y89'?'/petualangan/tilawah.json':id.startsWith('E')?'/petualangan/paket.json':'/jalur/paket.json',true)
    await manifest.write
    const {bytes,files:paths}=(await manifest.response.json())[id]
    if(!paths.length||!paths.every(later))throw Error('Paket tidak dikenal')
    const cache=await caches.open(VERSION)
    const missing=[]
    for(const path of paths)if(!await cache.match(path))missing.push(path)
    if(!download||!missing.length)return port.postMessage({bytes,ready:!missing.length})
    let done=paths.length-missing.length
    for(let i=0;i<missing.length;i+=4){
      await Promise.all(missing.slice(i,i+4).map(async path=>{
        const asset=await remember(path,true)
        await asset.write
        port.postMessage({progress:Math.floor(++done*100/paths.length)})
      }))
    }
    for(const path of paths)if(!await cache.match(path))throw Error('Paket belum lengkap')
    port.postMessage({bytes,ready:true})
  }catch(e){
    port.postMessage({error:e.name==='QuotaExceededError'?'quota':'incomplete'})
  }finally{port.close()}
}

// On the very first visit a page loads its modules before this worker controls it.
self.addEventListener('message',event=>{
  const {data}=event
  if(/^(?:Y89|E(?:0[1-9]|[1-3]\d|4[0-2])|S[0-6]-[FBKE]|F[4-6]|[TANHIRLXY][0-6]|B[0-6]-[KD])$/.test(data?.episode)&&event.ports?.[0]){
    event.waitUntil(episode(data.episode,data.download===true,event.ports[0]))
    return
  }
  const paths=data==='remember-board'?[renderer]:Array.isArray(data?.remember)?data.remember.filter(path=>typeof path==='string'&&later(path)).slice(0,120):[]
  if(!paths.length)return
  event.waitUntil((async()=>{
    for(const path of paths)await remember(path).then(result=>result.write).catch(()=>{})
  })())
})
