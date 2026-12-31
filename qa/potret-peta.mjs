// Gambar Peta Kila dari model 3D yang sama dengan permainannya: npm run potret:peta. Bagiannya: rebah, tegak, tempat. Dengan --coba=<folder> hanya menulis PNG untuk dilihat.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {createAppServer} from '../server/index.mjs'
import {susunan} from './teluk.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const coba=process.argv.find(a=>a.startsWith('--coba='))?.slice(7),mutu=process.argv.find(a=>a.startsWith('--mutu='))?.slice(7)||'tinggi'
const pilih=process.argv.slice(2).filter(a=>susunan[a]),tempat=process.argv.includes('tempat'),semua=!pilih.length&&!tempat,akar=new URL('../web/',import.meta.url)
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const alamat='http://127.0.0.1:'+server.address().port,browser=await playwright.chromium.launch(),letak={},ukuran={},galat=[]
const tulis=(berkas,url)=>{const isi=Buffer.from(url.split(',')[1],'base64');writeFileSync(coba?coba+'/'+berkas:new URL('assets/'+berkas,akar),isi);console.log(berkas,isi.length,'byte')}
async function buka(l,t){
  const page=await browser.newPage({viewport:{width:l,height:t},serviceWorkers:'block'})
  page.on('pageerror',e=>galat.push(e.message))
  await page.route('**/qa/teluk.mjs',r=>r.fulfill({path:new URL('teluk.mjs',import.meta.url).pathname,contentType:'text/javascript'}))
  await page.goto(alamat+'/?uji&mutu='+mutu)
  return page
}
await Promise.all((pilih.length?pilih:semua?Object.keys(susunan):[]).map(async nama=>{
  const page=await buka(...susunan[nama].ukuran)
  const h=await page.evaluate(async nama=>(await import('/qa/teluk.mjs')).potret(nama),nama)
  letak[nama]=h.letak;ukuran[nama]=h.ukuran
  tulis('peta'+(nama==='tegak'?'-tegak':'')+'.webp',h.gambar)
  if(coba)writeFileSync(coba+'/'+nama+'.png',Buffer.from(h.png.split(',')[1],'base64'))
  await page.close()
}))
if(semua||tempat){
  const antre=[0,1,2,3,4,5,6,7],hasil=[]
  await Promise.all([0,1,2].map(async()=>{for(let g;(g=antre.shift())!==undefined;){const page=await buka(360,360);hasil[g]=await page.evaluate(async g=>(await import('/qa/teluk.mjs')).potretTempat(g),g);await page.close()}}))
  const page=await buka(360,360),susun=(x,k)=>page.evaluate(async([x,k])=>(await import('/qa/teluk.mjs')).lembar(x,k),[x,k])
  tulis('peta-tempat.webp',await susun(hasil.slice(0,7).flat(),6));tulis('peta-main.webp',await susun(hasil[7],3))
}
await browser.close();server.close()
if(galat.length){console.error([...new Set(galat)].join('\n'));process.exitCode=1}
if(!coba&&Object.keys(letak).length===Object.keys(susunan).length)writeFileSync(new URL('peta/letak.mjs',akar),`// Letak pulau di gambar peta, dalam persen: [kiri, atas, lebar, tinggi]. Ditulis oleh npm run potret:peta.
export const letak=${JSON.stringify(letak,null,1).replace(/\[\s+([^\]]+?)\s+\]/g,(_,x)=>'['+x.replace(/\s+/g,'')+']')}
/** Ukuran asli gambarnya dalam piksel. */
export const ukuranPeta=${JSON.stringify(ukuran)}
`)
