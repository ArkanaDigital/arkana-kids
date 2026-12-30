// Jalur pendek PAUD dengan MP3 sungguhan, peralihan mode polos dan muat ulang luring.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port
  const ctx=await browser.newContext({viewport:{width:320,height:720},hasTouch:true,isMobile:true,locale:'id-ID'})
  const page=await ctx.newPage()
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.labSounds=0
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args)
      if(this.buffer?.duration>.8&&this.buffer.getChannelData(0).some(v=>Math.abs(v)>.001))window.labSounds++
    }
  })
  await page.goto(base+'/#/lembar/S0-F')
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await page.getByRole('button',{name:'Simpan offline'}).tap()
  await page.waitForFunction(()=>document.querySelector('[data-download]')?.textContent.includes('Siap tanpa internet'))
  await ctx.setOffline(true)
  await page.reload()
  await page.tap('a[href="#/jelajah/S0-F"]')
  await page.waitForFunction(()=>window.labSounds>0)
  const tap=async name=>{
    const skip=page.locator('[data-skip]')
    if(await skip.isVisible())await skip.tap()
    await page.tap('[data-lab="'+name+'"]')
  }
  await tap('choice-1')
  await page.tap('[data-polos]')
  await page.waitForSelector('[data-faces=off] [data-lab="choice-1"][aria-pressed=true]')
  await tap('choice-0')
  await tap('next')
  await tap('choice-0')
  await tap('next')
  await tap('set-0-1')
  await page.reload()
  await page.waitForSelector('[data-faces=off] [data-lab="set-0-1"][aria-pressed=true]')
  await tap('test')
  await tap('next')
  await page.waitForFunction(()=>window.labSounds>0)
  await tap('choice-0')
  await tap('finish')
  await page.waitForSelector('.jl-evidence')
  assert.match(await page.textContent('.jl-evidence'),/Kancing terkunci/)
  assert.deepEqual(errors,[])
  console.log('PAUD S0-F • unduh, mode polos, narasi luring, lanjut dan simpan jalur pendek lulus')
}finally{
  await browser.close()
  server.close()
}
