// Exercise the real grading endpoint and decoded sounds. Only the OS narrator is simulated.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-webgl']})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const page=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,locale:'id-ID',serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(7000)
  await page.addInitScript(()=>{
    window.lines=[]
    window.clips=[]
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:()=>[{lang:'id-ID',localService:true}],
      speak(u){this.speaking=true;window.lines.push(u.text);u.onstart?.()},
      cancel(){this.speaking=false}
    }})
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args)
      if(!this.buffer?.getChannelData(0).some(v=>Math.abs(v)>.001))return
      const [when=0,offset=0,length=this.buffer.duration-offset]=args
      const at=Math.max(when,this.context.currentTime)
      const rate=this.playbackRate.value
      const clip={at,end:at+length/rate,voice:length>1,signature:[offset,length,rate],ended:false}
      this.addEventListener('ended',()=>{clip.ended=true})
      window.clips.push(clip)
    }
  })
  const guide=page.locator('.lesson .listen')
  const waitForGuide=async()=>{
    await page.waitForSelector('.lesson .listen[aria-pressed=true]')
    await page.waitForFunction(()=>speechSynthesis.speaking||window.clips.some(c=>c.voice&&!c.ended))
  }
  const next=()=>page.tap('[data-question=next]')
  const answer=n=>page.locator('.ln-item:visible .ln-options button').filter({hasText:String(n)}).tap()
  async function reset(){
    await page.tap('.sheet-code')
    await page.tap('[data-action=retry]')
    await page.tap('#again')
    await page.waitForSelector('.ln-item:visible .ln-options button')
  }
  async function check(score,{effects=true}={}){
    const first=await page.evaluate(()=>window.clips.length)
    const response=page.waitForResponse(r=>r.url().endsWith('/api/check'))
    await page.tap('[data-action=submit]')
    assert.equal((await (await response).json()).correct,score)
    await page.waitForFunction(i=>window.clips.slice(i).some(c=>c.voice),first)
    const clips=await page.evaluate(i=>window.clips.slice(i),first)
    const fx=clips.filter(c=>!c.voice)
    const voices=clips.filter(c=>c.voice)
    assert.equal(voices.length,1)
    assert.equal(fx.length>0,effects)
    for(const cue of fx)assert.ok(cue.end<=voices[0].at+.04,'Effect overlaps spoken feedback')
    return {voice:JSON.stringify(voices[0].signature),fx:JSON.stringify(fx.map(c=>c.signature))}
  }

  const base='http://127.0.0.1:'+server.address().port+'/#/latihan/'
  await page.goto(base+'JA1-TK-03-04')
  await waitForGuide()
  assert.match(await page.evaluate(()=>window.lines[0]),/empat roti/i)
  await page.goto(base+'JA1-TK-01-01')
  await page.waitForSelector('.ln-item:visible .ln-options')
  await waitForGuide()
  await answer(2)
  assert.equal(await guide.getAttribute('aria-pressed'),'false')
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false)
  await page.waitForFunction(()=>window.clips.every(c=>!c.voice||c.ended),null,{timeout:900})
  const wrong=await check(0)
  assert.equal(await page.textContent('.ln-item:visible .ln-verdict'),'Coba lagi')
  await page.waitForFunction(()=>window.lines.at(-1)?.includes('Sentuh setiap balok'))
  await answer(1)
  const right=await check(1)
  assert.notEqual(wrong.voice,right.voice)
  assert.equal(await page.textContent('.ln-item:visible .ln-verdict'),'Tepat')
  const last=await page.evaluate(()=>window.clips.findLastIndex(c=>c.voice))
  await next()
  await page.waitForFunction(i=>window.clips[i].ended,last,{timeout:900})
  await waitForGuide()
  await answer(3)
  await next()
  await answer(1)
  const partial=await check(2)
  assert.equal(await page.textContent('#outcome strong'),'2 dari 3 benar.')
  await page.waitForFunction(()=>window.lines.at(-1)?.includes('nomor tiga'))
  await answer(2)
  const all=await check(3)
  assert.equal(await page.textContent('#outcome strong'),'3 dari 3 benar.')

  await reset()
  await next()
  await next()
  const blank=await check(0)
  await reset()
  await answer(2)
  await next()
  await answer(1)
  await next()
  await answer(3)
  const none=await check(0)
  assert.equal(new Set([all.voice,partial.voice,none.voice,blank.voice]).size,4)
  assert.equal(new Set([all.fx,partial.fx,none.fx]).size,3)

  // A late response for the old question cannot speak over the next one.
  await reset()
  await answer(1)
  const gate=Promise.withResolvers()
  await page.route('**/api/check',async route=>{
    const response=await route.fetch()
    await gate.promise
    await route.fulfill({response})
  },{times:1})
  await page.tap('[data-action=submit]')
  await next()
  await waitForGuide()
  const before=await page.evaluate(()=>[window.lines.length,window.clips.filter(c=>c.voice).length])
  gate.resolve()
  await page.waitForSelector('[data-action=submit]:enabled')
  // Allow time for any incorrectly queued result after its short sound effect.
  await page.waitForTimeout(800)
  assert.deepEqual(await page.evaluate(()=>[window.lines.length,window.clips.filter(c=>c.voice).length]),before)
  await answer(3)
  await page.tap('[data-action=sound]')
  const teacher=page.locator('#panel [data-action=teacher]')
  assert.equal(await teacher.getAttribute('aria-checked'),'true')
  await page.tap('#panel [data-action=effects]')
  await page.tap('#panel [data-action=dismiss]')
  await check(2,{effects:false})
  await page.tap('[data-action=sound]')
  await teacher.tap()
  await page.tap('#panel [data-action=effects]')
  await page.tap('#panel [data-action=dismiss]')
  await page.reload()
  await guide.waitFor()
  await next()
  assert.equal(await guide.getAttribute('aria-pressed'),'false')
  assert.deepEqual(await page.evaluate(()=>[window.lines.length,window.clips.filter(c=>c.voice).length]),[0,0])
  await guide.tap()
  await waitForGuide()
  await answer(2)
  const manual=await page.evaluate(()=>{window.clips=[];return window.lines.length})
  await page.tap('[data-action=submit]')
  await page.waitForSelector('.outcome.perfect')
  await page.waitForFunction(()=>window.clips.some(c=>!c.voice&&c.ended))
  await page.waitForTimeout(800)
  assert.equal(await page.evaluate(()=>window.clips.some(c=>c.voice)),false)
  assert.equal(await page.evaluate(()=>window.lines.length),manual)
  assert.deepEqual(errors,[])
  console.log('Mode guru · narasi otomatis, koreksi, pujian, pergantian soal dan pengaturan suara lulus.')
}finally{
  await browser.close()
  server.close()
}
