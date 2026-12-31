// Check the public UI and actual GPU commands, including offline and context loss.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH?resolve(process.env.CHROMIUM_PATH):undefined,
  args:['--enable-unsafe-swiftshader']
})
const renderer='/vendor/papan-3d.mjs'
let downloads=0
server.on('request',req=>{if(req.url===renderer)downloads++})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/'
  const compressed=await fetch(base+renderer.slice(1),{method:'HEAD',headers:{'accept-encoding':'gzip'}})
  const bytes=Number(compressed.headers.get('content-length'))
  assert.equal(compressed.headers.get('content-encoding'),'gzip')
  // The adventure, the orbit map and all nine free-play places share this one download.
  assert.ok(bytes>0 && bytes<=160*1024,'3D wire budget exceeded')
  downloads=0
  const ctx=await browser.newContext({viewport:{width:320,height:760},deviceScaleFactor:3,hasTouch:true,isMobile:true,locale:'id-ID'})
  const page=await ctx.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(/shader error|VALIDATE_STATUS false/i.test(msg.text()))errors.push(msg.text())})
  page.setDefaultTimeout(12000)
  await page.addInitScript(()=>{
    window.draws=0
    for(const name of ['drawArraysInstanced','drawElementsInstanced','drawArrays','drawElements']){
      const fn=WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name]=function(...args){
        window.draws++
        return fn.apply(this,args)
      }
    }
  })
  const totals=async()=>Number(await page.textContent('.cube-counter b'))
  const draws=()=>page.evaluate(()=>window.draws)
  const play=name=>page.tap('[data-play="'+name+'"]')
  const three=()=>page.waitForSelector('#cube-stage[data-view="3d"] canvas')
  const nextFrame=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
  const tapAt=async(x,y)=>{
    const box=await page.locator('canvas').boundingBox()
    await page.touchscreen.tap(box.x+box.width*x,box.y+box.height*y)
  }
  await page.goto(base)
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await page.goto(base+'#/latihan/JA1-TK-01-01')
  await page.waitForSelector('.cube-open')
  assert.equal(downloads,0,'Opening a worksheet must not load Three.js')
  assert.equal(await draws(),0)
  await page.tap('.cube-open')
  await three()
  await page.waitForFunction(()=>window.draws>0)
  assert.equal(downloads,1)
  const idle=await draws()
  await page.waitForTimeout(650)
  assert.equal(await draws(),idle,'A stationary board must not redraw')
  const center=async selector=>{
    const box=await page.locator(selector).boundingBox()
    return [box.x+box.width/2,box.y+box.height/2]
  }
  const drag=async (from,to)=>{
    await page.mouse.move(...await center(from))
    await page.mouse.down()
    await page.mouse.move(...await center(to),{steps:4})
    await page.waitForSelector('.cube-held .persona[data-mood=drag]')
    await page.waitForSelector('.cube-meter[data-preview=true]')
    assert.equal(await totals(),from==='canvas'?1:0,'Preview keeps the real board unchanged')
    assert.equal(await page.textContent('#cube-value'),from==='canvas'?'0':'1','Predicted drop')
    await page.mouse.up()
    await page.waitForSelector('.cube-held',{state:'hidden'})
    await page.waitForSelector('.cube-meter[data-preview=false]')
    await nextFrame()
  }
  await drag('.cube-supply','canvas')
  assert.equal(await totals(),1,'Drag from the tray')
  await page.waitForSelector('.cube-portraits .persona')
  await page.tap('.cube-faces')
  assert.equal(await page.isVisible('.cube-portraits .persona'),false)
  await page.tap('.cube-faces')
  await drag('canvas','.cube-supply')
  assert.equal(await totals(),0,'Drag back to the tray')
  await tapAt(.5,.5)
  assert.equal(await totals(),1)
  await page.waitForSelector('#cube-feedback[data-solved=yes]')
  await ctx.setOffline(true)
  await page.reload()
  await three()
  await page.waitForSelector('#cube-feedback[data-solved=yes]')
  assert.equal(await totals(),1,'Offline progress')
  assert.equal(downloads,1)
  await page.goto(base+'#/pulau/5/1')
  await page.waitForSelector('.tools-stack:not([hidden])')
  await play('top')
  await nextFrame()
  for(const y of [.34,.66])for(const x of [.37,.63]){
    await tapAt(x,y)
    await tapAt(x,y)
  }
  assert.equal(await totals(),8)
  // Inspect both layers, rotate, and change modes without modifying any cubes.
  await play('layers')
  assert.deepEqual(await page.locator('#layer-counts b').allTextContents(),['4 kubus','4 kubus'])
  await tapAt(.5,.34)
  assert.equal(await totals(),8)
  await page.evaluate(()=>{
    for(const name of ['right','view'])document.querySelector('[data-play="'+name+'"]').click()
  })
  const stopped=await draws()
  await page.waitForTimeout(290)
  assert.equal(await draws(),stopped,'Switching to 2D cancels a pending turn')
  assert.equal(await page.locator('#cube-grid').evaluate(el=>el.inert),true)
  await play('view')
  await three()
  assert.equal(await totals(),8)
  await play('add')
  await play('top')
  await nextFrame()
  await play('remove')
  await tapAt(.37,.34)
  assert.equal(await totals(),7)
  await play('undo')
  await page.waitForSelector('#cube-feedback[data-solved=yes]')
  await play('top')
  await play('right')
  await page.waitForTimeout(390)
  await page.emulateMedia({reducedMotion:'reduce'})
  // Animasi selesai bisa masih berjalan di mesin lambat. Hitung setelah papan benar-benar diam.
  let before
  do{before=await draws();await page.waitForTimeout(300)}while(await draws()!==before)
  await play('left')
  await nextFrame()
  const turnDraws=(await draws())-before
  // One frame for reduced motion, with its shadow and mirror passes.
  assert.ok(turnDraws>0&&turnDraws<=260,'A turn draws one frame, not '+turnDraws)
  const box=await page.locator('canvas').boundingBox()
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.8,box.y+box.height/2,{steps:5})
  await page.mouse.up()
  assert.equal(await totals(),8,'Rotating must never place or remove a cube')
  assert.ok(await draws()>before+turnDraws)
  await play('view')
  await page.waitForSelector('#cube-grid:not([hidden])')
  await play('view')
  await three()
  assert.equal(await totals(),8)
  for(const width of [320,375,600,860,1024,1440]){
    await page.setViewportSize({width,height:880})
    await nextFrame()
    const info=await page.evaluate(()=>{
      const c=document.querySelector('canvas')
      return {pixels:c.width*c.height,overflow:document.documentElement.scrollWidth>innerWidth,bar:document.querySelector('.cube-pan').scrollWidth>document.querySelector('.cube-pan').clientWidth}
    })
    assert.ok(info.pixels>0 && info.pixels<=620000 && !info.overflow && !info.bar,JSON.stringify([width,info]))
  }
  await page.goto(base+'#/pulau/5/5')
  await page.waitForFunction(()=>document.querySelector('.cube-counter b').textContent==='24')
  await nextFrame()
  await page.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.waitForSelector('#cube-stage[data-view=flat]')
  assert.equal(await totals(),24)
  await page.click('[data-cell="0"]')
  assert.equal(await totals(),25)
  await page.goto(base+'#/kemajuan')
  await page.waitForSelector('.pk-kelasan')
  assert.deepEqual(errors,[])
  console.log({gzipBytes:bytes,requestsBeforeIsland:0,requestsIncludingOfflineReload:downloads,idleDraws:0,drawsPerTurnReducedMotion:turnDraws})
  console.log('3D, touch, drag, stacking, 2D switch, saved progress, offline reload, resolution and context loss passed.')
} finally {
  await browser.close()
  server.close()
}
