// Local, repeatable load test with 48 cubes. Timing is diagnostic only.
// Draw submission time excludes GPU completion, compositing and display latency.
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH?resolve(process.env.CHROMIUM_PATH):undefined,
  args:['--enable-unsafe-swiftshader']
})
const server=createAppServer({publicOrigin:''})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const page=await browser.newPage({viewport:{width:375,height:880},deviceScaleFactor:3,hasTouch:true,isMobile:true})
  await page.addInitScript(()=>{
    localStorage.setItem('arkana.ja1.cubes.v1',JSON.stringify({'5-5':{heights:Array(12).fill(4)}}))
    const samples=window.samples={draws:[],changes:[],inputs:[]}
    // Measure frames, excluding the extra shadow and reflection passes.
    let rendered=false
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const draw=WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name]=function(...args){
        const result=draw.apply(this,args)
        if(!rendered&&!this.getParameter(this.FRAMEBUFFER_BINDING)){
          samples.draws.push(performance.now())
          rendered=true
          requestAnimationFrame(()=>{rendered=false})
        }
        return result
      }
    }
    document.addEventListener('pointerup',e=>{
      if(e.target.tagName==='CANVAS')samples.inputs.push(performance.now())
    },true)
    document.addEventListener('pointerup',e=>{
      if(e.target.tagName==='CANVAS')samples.changes.push(performance.now())
    })
  })
  page.setDefaultTimeout(60000)
  await page.goto('http://127.0.0.1:'+server.address().port+'/#/pulau/5/5')
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated' && samples.draws.length>0)
  const canvas=page.locator('#cube-stage canvas')
  await canvas.scrollIntoViewIfNeeded()
  const box=await canvas.boundingBox()
  const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2)
  const spin=async()=>{
    await page.mouse.move(x,y)
    await page.mouse.down()
    const width=await canvas.evaluate(el=>el.width)
    const {times,minWidth}=await page.evaluate(async({x,y})=>{
      const c=document.querySelector('canvas')
      const frame=()=>new Promise(done=>requestAnimationFrame(done))
      await frame()
      const index=samples.draws.length
      let minWidth=c.width
      for(let i=0;i<75;i++){
        c.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,clientX:x+110*Math.sin(i/12),clientY:y,buttons:1,isPrimary:true}))
        await frame()
        minWidth=Math.min(minWidth,c.width)
      }
      return {times:samples.draws.slice(index),minWidth}
    },{x,y})
    await page.mouse.up()
    assert.equal(await canvas.evaluate(el=>el.width),width,'Full resolution restored after dragging')
    console.log({restingWidth:width,minimumWidthDuringDrag:minWidth})
    assert.ok(times.length>=70,'Not enough rotation samples')
    return times.slice(1).map((value,i)=>value-times[i])
  }
  const median=values=>percentile(values,.5)
  const percentile=(values,q)=>+values.toSorted((a,b)=>a-b)[Math.ceil(values.length*q)-1].toFixed(2)
  const rotation=await spin()
  const fps=+(rotation.length*1000/rotation.reduce((sum,x)=>sum+x,0)).toFixed(1)
  const count=async()=>Number(await page.textContent('.cube-counter b'))
  assert.equal(await count(),48)
  await page.tap('[data-play=top]')
  await page.waitForTimeout(350)
  const cpu=[],delay=[]
  // Start every sample with a stationary board, avoiding overlap with animations.
  for(let i=0;i<24;i++){
    await page.locator('[data-play='+(i%2?'add':'remove')+']').evaluate(el=>el.click())
    await page.touchscreen.tap(Math.round(x+.09*box.width),y)
    assert.equal(await count(),47+i%2)
    // The world may still be settling, so take the first frame after this tap, not the next frame in the list.
    await page.waitForFunction(()=>samples.draws.at(-1)>=samples.inputs.at(-1))
    const [input,change,draw]=await page.evaluate(()=>{const t=samples.inputs.at(-1);return [t,samples.changes.at(-1),samples.draws.find(d=>d>=t)]})
    assert.ok(draw>=input && change>=input)
    if(i>=4){
      cpu.push(change-input)
      delay.push(draw-input)
    }
    if(i%2)await page.waitForTimeout(260)
  }
  const pixels=await canvas.evaluate(c=>[c.width,c.height])
  console.log({pixels,rotationSamples:rotation.length,submissionsPerSecond:fps,
    rotationMedianMs:median(rotation),rotationP95Ms:percentile(rotation,.95),
    taps:delay.length,handlerMedianMs:median(cpu),handlerP95Ms:percentile(cpu,.95),
    inputToDrawMedianMs:median(delay),inputToDrawP95Ms:percentile(delay,.95)})
}finally{
  server.close()
  await browser.close()
}
