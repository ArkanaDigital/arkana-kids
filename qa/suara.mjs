// Local PWA test. Chromium decodes the actual WAV and MP3s. Only the OS voices are simulated.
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
      if(this.buffer?.getChannelData(0).some(v=>Math.abs(v)>0.001)){
        window.sounds++
        window.lastRate=this.playbackRate.value
      }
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
      speaking:false,getVoices:()=>voices,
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
  const sample=page.locator('#panel [data-ucap]')
  const mission=page.locator('.play-intro button[data-ucap]').first()
  const storyButton=page.locator('.ln-story button[data-ucap]').first()
  await page.goto(base+'#/latihan/JA1-TK-03-04')
  await storyButton.waitFor()
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  const normal=await lastLine()
  assert.match(normal.text,/empat roti/i)
  assert.equal(normal.voice,'Ponsel')
  assert.equal(normal.lang,'id-ID')

  // Game voices are cached on demand. Play them online, then discard decoded buffers by reloading.
  const clips=['app-intro','pulau-0-1','pulau-how-1'].map(id=>base+'assets/voices/'+id+'.mp3')
  assert.ok(await page.evaluate(async urls=>(await Promise.all(urls.map(url=>caches.match(url)))).every(r=>!r),clips))
  await page.tap('[data-action=sound]')
  await sample.tap()
  await page.waitForSelector('#panel [data-speaking=true]')
  assert.equal(await page.evaluate(()=>window.lastRate),1)
  await page.tap('#panel [data-action=dismiss]')
  await page.goto(base+'#/pulau/0/1')
  await page.waitForSelector('.play-intro [data-speaking=true]')
  await page.waitForFunction(async urls=>(await Promise.all(urls.map(url=>caches.match(url)))).every(r=>r?.ok),clips)
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)
  await page.goto(base+'#/latihan/JA1-TK-01-01')
  await guide.waitFor()
  await ctx.setOffline(true)
  const waves=[],recordings=[],offline=[]
  page.on('response',r=>{
    if(r.url()===base+'assets/ketuk.wav') waves.push(r.fromServiceWorker())
    if(r.url()===base+'assets/guru/hitung.mp3') recordings.push(r.fromServiceWorker())
    if(clips.includes(r.url())&&r.ok()&&r.fromServiceWorker()) offline.push(r.url())
  })
  await page.reload()
  await guide.waitFor()
  // A direct offline reload can be subject to autoplay restrictions.
  // Use a real tap before checking that both cached files decode.
  await option.tap()
  await page.waitForFunction(()=>window.sounds>0)
  assert.deepEqual(waves,[true])
  const taps=await page.evaluate(()=>window.sounds)
  await guide.tap()
  await page.waitForFunction(n=>window.sounds>n,taps)
  assert.ok(recordings.length&&recordings.every(Boolean))
  await fits()
  assert.equal(await guide.getAttribute('aria-pressed'),'true')
  await guide.tap()
  assert.equal(await guide.getAttribute('aria-pressed'),'false')
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)

  await page.tap('[data-action=sound]')
  await fits()
  await sample.tap()
  await page.waitForSelector('#panel [data-speaking=true]')
  assert.deepEqual(offline,[clips[0]])
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)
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
  const beforeStory=await page.evaluate(()=>window.sounds)
  await page.goto(base+'#/latihan/JA1-TK-03-04')
  await storyButton.waitFor()
  assert.match((await lastLine()).text,/empat roti/i)
  await storyButton.tap()
  await fits()
  const story=await lastLine()
  assert.ok(story.rate<normal.rate)
  assert.equal(story.voice,'Ponsel')
  assert.equal(story.lang,'id-ID')
  assert.match(story.text,/Ada empat roti di kotak\. Ditambah tiga roti\. Berapa roti di kotak sekarang\?/i)
  assert.ok(await page.evaluate(()=>speechSynthesis.speaking))
  assert.equal(await page.evaluate(()=>window.sounds),beforeStory)
  await page.goto(base+'#/pulau/0/1')
  await page.waitForSelector('.play-intro [data-speaking=true]')
  assert.match(await mission.getAttribute('data-ucap'),/^Pasang 1 kubus\./)
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)
  await mission.tap()
  assert.equal(await mission.getAttribute('data-speaking'),'false')
  await mission.tap()
  // One interrupted prompt, then both the objective and instructions on replay.
  await page.waitForFunction(n=>window.sounds>=n+3,beforeStory)
  await fits()
  assert.ok(await page.evaluate(()=>Math.abs(window.lastRate-.9)<.001))
  assert.deepEqual(await lastLine(),story)
  assert.deepEqual(offline.sort(),clips.sort())
  assert.deepEqual(errors,[])
  console.log('320 px · WAV dan MP3 offline, pengaturan, petunjuk, soal cerita dan misi kubus lulus.')
} finally {
  await browser.close()
  server.close()
}
