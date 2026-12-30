// node qa/unduh.mjs — lalu lintas seluruh PWA saat membuka E01.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:process.env.FINAL_GPU==='metal'?['--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
const server=createAppServer({publicOrigin:''})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/'
  const tujuan='?ukur=1#/petualangan/0/1'
  // Bandingkan seluruh jawaban server lokal, termasuk header dan pemasangan SW pertama.
  const sockets=new Set()
  server.on('connection',s=>sockets.add(s))
  const jumlah=()=>[...sockets].reduce((n,s)=>n+s.bytesWritten,0)
  const pwa=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'id-ID'})
  await pwa.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  for(const jenis of ['Dingin','Hangat','Luring']){
    if(jenis==='Luring')await pwa.context().setOffline(true)
    const awal=jumlah()
    if(jenis==='Dingin')await pwa.goto(base+tujuan)
    else await pwa.reload()
    await pwa.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
    await pwa.locator('.pt-tirai .pt-utama').tap()
    await pwa.locator('.pt-kartu').waitFor()
    await pwa.locator('#ukur [data-buka]').tap()
    await pwa.waitForLoadState('networkidle')
    const n=jumlah()-awal
    console.log(jenis,n,'byte dari server, termasuk header')
    if(jenis==='Dingin')assert.ok(n>0)
    if(jenis==='Luring')assert.equal(n,0)
  }
}finally{
  await browser.close()
  server.close()
}
