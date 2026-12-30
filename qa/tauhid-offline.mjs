import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer()
server.listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const errors=[]
try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const p=await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.suara=[]
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args)
      if(this.buffer?.getChannelData(0).some(v=>Math.abs(v)>.001))window.suara.push(this.buffer.duration)
    }
  })
  await p.goto(base+'#/lembar/T0')
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await p.getByRole('button',{name:'Simpan offline'}).tap()
  await p.getByText(/Siap tanpa internet/).waitFor()
  await ctx.setOffline(true)
  await p.reload()
  await p.tap('a[href="#/jelajah/T0"]')
  await p.waitForFunction(()=>window.suara.some(d=>d>.9))
  const lewati=async()=>{
    if(await p.isVisible('[data-skip]'))await p.tap('[data-skip]')
  }
  const tindakan=async (...actions)=>{
    for(const a of actions){
      await lewati()
      await p.tap('[data-th="'+a+'"]')
    }
  }
  await tindakan('tuang')
  await p.waitForFunction(()=>window.suara.some(d=>Math.abs(d-.64)<.01))
  await p.waitForSelector('[data-skip]:visible')
  await tindakan('tuang')
  await p.reload()
  await p.locator('[data-th=balik]').waitFor()
  assert.deepEqual(await p.evaluate(()=>window.suara),[])
  await p.tap('[data-ulang]')
  await p.waitForFunction(()=>window.suara.length>0)
  await tindakan('balik','tegak','lanjut','gelas1','tuang','tegak','lanjut')
  await p.locator('.th-sumber summary').tap()
  await p.locator('.th-sumber .pt-ayat').first().waitFor()
  assert.equal(await p.locator('.th-sumber [dir=rtl]').count(),5)
  assert.equal(await p.evaluate(async()=>{
    await document.fonts.ready
    return document.fonts.check('24px Naskh')
  }),true)
  assert.deepEqual(errors,[])
  console.log('T0 luring • narasi, bunyi air, tumpahan, muat ulang hening, putar ulang, Al-Ikhlas dan An-Nahl lulus.')
}finally{
  await browser.close()
  server.close()
}
