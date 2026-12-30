// Jalur pendek PAUD dengan MP3 sungguhan, peralihan mode polos dan muat ulang luring.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import {lines} from '../web/jalur/dialog.mjs'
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
  const clips=Object.fromEntries(Object.entries(lines).map(([id,line])=>['/assets/'+line.clip+'.mp3',id]))
  await page.addInitScript(clips=>{
    // Ikuti berkas yang benar-benar mulai diputar sampai ke sumber Web Audio.
    // Unduhan, perubahan takarir dan permintaan yang dibatalkan belum dihitung.
    const asal=new WeakMap(),bytes=Response.prototype.arrayBuffer,decode=BaseAudioContext.prototype.decodeAudioData
    Response.prototype.arrayBuffer=async function(...args){
      const data=await bytes.apply(this,args)
      if(this.url)asal.set(data,clips[new URL(this.url).pathname])
      return data
    }
    BaseAudioContext.prototype.decodeAudioData=async function(data,...args){
      const buffer=await decode.call(this,data,...args)
      asal.set(buffer,asal.get(data))
      return buffer
    }
    const start=AudioBufferSourceNode.prototype.start
    window.labSounds=JSON.parse(sessionStorage.getItem('uji.suara')||'[]')
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args)
      const id=asal.get(this.buffer)
      if(id&&this.buffer.getChannelData(0).some(v=>Math.abs(v)>.001)){
        window.labSounds.push(id)
        sessionStorage.setItem('uji.suara',JSON.stringify(window.labSounds))
      }
    }
  },clips)
  const dengar=(id,n=1)=>page.waitForFunction(([id,n])=>window.labSounds.filter(key=>key===id).length>=n,[id,n])
  await page.goto(base+'/?uji&mutu=kilat#/lembar/S0-F')
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await page.getByRole('button',{name:'Simpan offline'}).tap()
  await page.waitForFunction(()=>document.querySelector('[data-download]')?.textContent.includes('Siap tanpa internet'))
  await ctx.setOffline(true)
  await page.reload()
  await page.tap('a[href="#/jelajah/S0-F"]')
  await dengar('S0-01')
  await dengar('S0-02')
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
  await dengar('S0-17')
  await tap('choice-1')
  await dengar('S0-03')
  await tap('choice-0')
  await dengar('S0-04')
  await tap('next')
  await dengar('S0-05')
  await tap('test')
  await dengar('S0-07')
  await tap('help')
  await dengar('S0-07',2)
  await tap('help')
  await tap('help')
  await dengar('S0-18')
  await tap('set-0-1')
  await page.reload()
  await page.waitForSelector('[data-faces=off] [data-lab="set-0-1"][aria-pressed=true]')
  await page.tap('[data-ulang]')
  await dengar('S0-05',2)
  await dengar('S0-06')
  await tap('test')
  await tap('next')
  await dengar('S0-28')
  await tap('choice-1')
  await dengar('S0-28',2)
  await page.locator('[data-skip]').waitFor({state:'hidden'})
  assert.equal(await page.locator('[data-lab=finish]').count(),0)
  assert.equal(await page.evaluate(()=>window.labSounds.includes('S0-19')),false)
  await tap('choice-0')
  await dengar('S0-08')
  await dengar('S0-19')
  await tap('finish')
  await page.waitForSelector('.jl-evidence')
  await dengar('S0-13')
  const mulai=await page.evaluate(()=>window.labSounds)
  assert.deepEqual(mulai,[1,2,17,3,4,5,7,7,18,5,6,28,28,8,19,13].map(i=>'S0-'+String(i).padStart(2,'0')))
  console.log('Mulai putar',mulai.join(' '))
  assert.match(await page.textContent('.jl-evidence'),/Kancing terkunci/)
  assert.deepEqual(errors,[])
  console.log('PAUD S0-F • unduh, mode polos, narasi luring, lanjut dan simpan jalur pendek lulus')
}finally{
  await browser.close()
  server.close()
}
