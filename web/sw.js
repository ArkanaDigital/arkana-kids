// Keep a consistent set of lessons and UI across offline visits. Bump on a new app release.
importScripts('/aset.js')
const VERSION='arkana-kids-ja1-v2.7.0'
const files = new Set([
  '/', '/index.html', '/app.css', '/latihan.css', '/app.mjs', '/kode.mjs',
  '/scan.mjs', '/latihan.mjs', '/buku.json', '/manifest.webmanifest', '/vendor/jsQR.js',
  ...['icon-180.png','icon-192.png','icon-512.png','mark.svg','objek.webp','pulau.webp',
    'nunito.woff','poppins.woff','fraunces.woff'].map(file=>'/assets/'+file),
  '/misi.mjs', '/pulau.mjs', '/assets/laut.webp',
  '/dua.mjs', '/dua.css', '/timbangan.mjs', '/timbangan.css', '/hidup.mjs', '/wajah.mjs', '/neraca.mjs', '/neraca.css', '/bobot-toy.mjs', '/bobot-toy.css', '/assets/teluk.webp',
  '/amati.mjs', '/amati.css', '/roket.mjs', '/roket.css', '/jejak.mjs', '/jejak.css', '/percobaan.json',
  '/arena.mjs', '/gerak.mjs', '/adegan.mjs', '/assets/taman.webp', '/assets/taman-tegak.webp', '/arena.css', '/rute.mjs', '/target.mjs',
  '/objek.mjs', '/vendor/benda.mjs', '/assets/arena.webp', '/assets/mainan.webp',
 '/halaman.mjs', '/halaman.css', '/papan-fit.css',
 ...['naskah.mjs','nilai.mjs','akses.mjs','simpan.mjs','pintu.css','lingkungan.mjs','hud.mjs','potret.mjs',
   'peta.mjs','peta.css','peta/tata.mjs','peta/gambar.mjs'].map(file=>'/petualangan/'+file),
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
    // This release keeps the same URLs, storage and API for already open tabs.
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

const renderer='/vendor/papan-3d.mjs'
// Everything a child has opened once keeps working offline. All 42 episodes together are never fetched in advance.
const later=path=>/^\/assets\/voices\/[\w-]+\.mp3$/.test(path)||path===renderer||path==='/assets/naskh.woff2'||/^\/petualangan\/[\w/-]+\.(?:mjs|css)$/.test(path)
async function remember(path,required=false){
  const cache=await caches.open(VERSION).catch(()=>null)
  const saved=await cache?.match(path).catch(()=>null)
  if(saved)return {response:saved}
  const response=await fetch(path)
  const keep=cache && response.status===200 && /javascript|css|font|audio\/mpeg|application\/json/.test(response.headers.get('content-type')||'')
  if(required&&!keep)throw Error('Berkas belum tersedia')
  const write=keep?cache.put(path,response.clone()):undefined
  return {response,write}
}

// Only an explicit download asks for an episode's voices. Keep good files on
// interruption, then verify every entry before reporting the pack as ready.
async function episode(id,download,port){
  try{
    const manifest=await remember('/petualangan/paket.json',true)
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
  if(/^E(?:0[1-9]|[1-3]\d|4[0-2])$/.test(data?.episode)&&event.ports?.[0]){
    event.waitUntil(episode(data.episode,data.download===true,event.ports[0]))
    return
  }
  const paths=data==='remember-board'?[renderer]:Array.isArray(data?.remember)?data.remember.filter(path=>typeof path==='string'&&later(path)).slice(0,120):[]
  if(!paths.length)return
  event.waitUntil((async()=>{
    for(const path of paths)await remember(path).then(result=>result.write).catch(()=>{})
  })())
})
