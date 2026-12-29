
// Keep a consistent set of lessons and UI across offline visits. Bump on a new app release.
const VERSION='arkana-kids-ja1-v1.0.0'
const files = [
  '/', '/index.html', '/app.css', '/latihan.css', '/app.mjs', '/kode.mjs',
  '/scan.mjs', '/latihan.mjs', '/buku.json', '/manifest.webmanifest', '/vendor/jsQR.js',
  ...['icon-180.png','icon-192.png','icon-512.png','mark.svg','objek.webp','pulau.webp',
    'nunito.woff','poppins.woff','fraunces.woff'].map(file=>'/assets/'+file)
]
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))))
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
  if (request.method!=='GET'||url.origin!==self.location.origin||!files.includes(url.pathname)) return
  event.respondWith(caches.open(VERSION).then(async cache=>(await cache.match(url.pathname))||fetch(request)))
})
