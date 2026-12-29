// Local PWA test. Chromium decodes the actual WAV. Only the OS voices are simulated.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-webgl']})
try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/'
  const ctx=await browser.newContext({viewport:{width:320,height:720},isMobile:true,hasTouch:true,locale:'id-ID'})
  const page=await ctx.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(8000)
  await page.addInitScript(()=>{
    window.sounds=0
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args)
      if(this.buffer?.getChannelData(0).some(v=>Math.abs(v)>0.001)) window.sounds++
    }
    const voices=[
      {lang:'en-US',name:'English',localService:true,default:true},
      {lang:'id-ID',name:'Online',localService:false},
      {lang:'id-ID',name:'Ponsel',localService:true}
    ]
    window.lines=[]
    window.SpeechSynthesisUtterance=class extends EventTarget {
      constructor(text){super();this.text=text;this.rate=1}
    }
    Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{
      getVoices:()=>voices,
      speak(u){
        window.lines.push({text:u.text,rate:u.rate,voice:u.voice?.name,lang:u.lang})
        this.speaking=true
        u.onstart?.()
      },
      cancel(){this.speaking=false}
    })})
  })
  const fits=async()=>assert.ok(await page.evaluate(async()=>{
    await document.fonts.ready
    const root=document.documentElement
    const dialog=document.querySelector('dialog[open]')
    return root.scrollWidth<=root.clientWidth && (!dialog||dialog.scrollWidth<=dialog.clientWidth)
  }),'Overflow at 320 px')
  const lastLine=()=>page.evaluate(()=>window.lines.at(-1))
  const option=page.locator('.ln-options .ln-btn').first()
  const guide=page.locator('.task button[data-ucap]').first()
  const effects=page.locator('#panel [data-action=effects]')
  const slow=page.locator('#panel [data-speed=slow]')
  await page.goto(base+'#/latihan/JA1-TK-01-01')
  await guide.waitFor()
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await ctx.setOffline(true)
  const waves=[]
  page.on('response',r=>{if(r.url()===base+'assets/ketuk.wav') waves.push(r.fromServiceWorker())})
  await page.reload()
  await guide.waitFor()
  assert.deepEqual(await page.evaluate(()=>[window.sounds,window.lines.length]),[0,0])
  await option.tap()
  await page.waitForFunction(()=>window.sounds>0)
  assert.deepEqual(waves,[true])
  await guide.tap()
  await fits()
  const normal=await lastLine()
  assert.match(normal.text,/hitung balok/i)
  assert.equal(normal.voice,'Ponsel')
  assert.equal(normal.lang,'id-ID')
  assert.equal(await guide.getAttribute('aria-pressed'),'true')
  await guide.tap()
  assert.equal(await guide.getAttribute('aria-pressed'),'false')
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)

  await page.tap('[data-action=sound]')
  await fits()
  const preview=page.locator('#panel [data-action=preview]')
  const previous=await page.evaluate(()=>window.sounds)
  await preview.tap()
  await page.waitForFunction(count=>window.sounds>count,previous)
  assert.equal(await effects.getAttribute('aria-checked'),'true')
  assert.equal(await slow.getAttribute('aria-pressed'),'false')
  await effects.tap()
  assert.equal(await preview.isDisabled(),true)
  await slow.tap()
  await page.tap('#panel [data-action=dismiss]')
  await page.reload()
  await guide.waitFor()
  await page.tap('[data-action=sound]')
  assert.equal(await effects.getAttribute('aria-checked'),'false')
  assert.equal(await slow.getAttribute('aria-pressed'),'true')
  await page.tap('#panel [data-action=dismiss]')
  await option.tap()
  await page.goto(base+'#/latihan/JA1-TK-03-04')
  await page.locator('.ln-story button[data-ucap]').first().tap()
  await fits()
  const story=await lastLine()
  assert.ok(story.rate<normal.rate)
  assert.match(story.text,/Ada empat roti di kotak\. Ditambah tiga roti\. Berapa roti di kotak sekarang\?/i)
  assert.ok(await page.evaluate(()=>speechSynthesis.speaking))
  await page.goto(base+'#/pulau/0/1')
  const mission=page.locator('.play-intro button[data-ucap]').first()
  await mission.waitFor()
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)
  await mission.tap()
  await fits()
  assert.match((await lastLine()).text,/pasang satu kubus/i)
  assert.equal(await page.evaluate(()=>window.sounds),0)
  assert.deepEqual(errors,[])
  console.log('320 px · WAV offline, pengaturan, petunjuk, soal cerita dan misi kubus lulus.')
} finally {
  await browser.close()
  server.close()
}
