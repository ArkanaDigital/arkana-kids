// Exercise Dua Piring through the same hit areas used by children, including
// touch cancellation, mirrored solutions, and restoration from the PWA cache.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH?resolve(process.env.CHROMIUM_PATH):undefined
})

try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const context=await browser.newContext({
    viewport:{width:390,height:820},isMobile:true,hasTouch:true,locale:'id-ID'
  })
  const page=await context.newPage()
  const touch=await context.newCDPSession(page)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(8000)
  const selector='#neraca[data-mode=dua]'
  const root=page.locator(selector)
  const toy=id=>root.locator('[data-toy="'+id+'"]')
  const action=id=>root.locator('[data-action="'+id+'"]')
  const pan=side=>root.locator('[data-pan="'+side+'"]')
  const tray=root.locator('[data-tray]')
  const stars=()=>root.locator('.bob-star.lit').count()
  const toys=['kapal','kompas','roket','kamera','koper','peti']

  async function state(left,right,won=false){
    await page.locator(selector+'[data-left="'+left+'"][data-right="'+right+'"][data-win="'+(won?'yes':'no')+'"]').waitFor()
  }
  async function viewport(width,height,stage){
    await page.setViewportSize({width,height})
    const issues=await root.evaluate(async board=>{
      await document.fonts.ready
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      const result=[]
      const doc=document.documentElement
      if(doc.scrollWidth>doc.clientWidth+2||doc.scrollHeight>doc.clientHeight+2)result.push('page overflow')
      for(const el of board.querySelectorAll('button:enabled,a[href]')){
        const r=el.getBoundingClientRect()
        if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue
        const name=el.dataset.toy||el.dataset.action||el.dataset.pan||el.getAttribute('aria-label')
        if(r.left< -2||r.top< -2||r.right>innerWidth+2||r.bottom>innerHeight+2)
          result.push(['clipped',name,r.toJSON()])
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        if(!el.contains(hit))result.push(['blocked',name,hit?.className])
      }
      return result
    })
    assert.deepEqual(issues,[],stage+' '+width+'×'+height)
    if(process.env.DUA_SCREENSHOTS==='1')
      await page.screenshot({path:'test-results/dua/'+stage+'-'+width+'.png'})
  }
  async function center(locator){
    const r=await locator.boundingBox()
    assert.ok(r,'Drag endpoint should be visible')
    return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  async function drag(id,to,cancel=false){
    const start=await center(toy(id))
    const end=await center(to)
    const send=(type,point)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
    await send('touchStart',start)
    for(let i=1;i<=5;i++){
      await send('touchMove',{x:start.x+(end.x-start.x)*i/5,y:start.y+(end.y-start.y)*i/5})
    }
    await send('touchMove',await center(to))
    await send(cancel?'touchCancel':'touchEnd')
  }
  async function put(id,side){
    await toy(id).press('Enter')
    await pan(side).press('Enter')
  }
  async function solve(left,right,count){
    for(const id of left)await put(id,'left')
    for(const id of right)await put(id,'right')
    await state(11,11,true)
    assert.equal(await stars(),count)
  }

  await page.goto('http://127.0.0.1:'+server.address().port+'/#/dua')
  await state(0,0)
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:60000})
  for(const id of toys){
    assert.equal(await toy(id).count(),1,id)
    assert.ok(await toy(id).isEnabled(),id)
  }
  for(const [w,h] of [[320,568],[568,320],[844,390],[1366,768],[390,820]])await viewport(w,h,'start')
  assert.equal(await stars(),0)
  await action('hint').tap()
  await state(0,0)
  await drag('peti',pan('left'),true)
  await state(0,0)
  await page.waitForTimeout(600)
  await drag('peti',pan('left'))
  await state(7,0)
  await page.waitForTimeout(700)
  await drag('peti',pan('right'))
  await state(0,7)
  await page.waitForTimeout(700)
  await drag('peti',tray)
  await state(0,0)
  await action('undo').tap()
  await state(0,7)
  await action('reset').tap()
  await state(0,0)
  await page.waitForTimeout(600)

  await page.emulateMedia({reducedMotion:'reduce'})
  await toy('kapal').tap()
  await pan('left').tap()
  await state(1,0)
  await put('kompas','left')
  await put('roket','right')
  await state(3,3)
  // The needle is level but there is cargo waiting. No star yet.
  await page.waitForTimeout(900)
  await state(3,3)
  assert.equal(await stars(),0)
  // A toy already on a pan is part of its tap target.
  await toy('kamera').tap()
  await toy('roket').tap()
  await state(3,7)
  await action('undo').tap()
  await state(3,3)
  await action('faces').tap()
  await context.setOffline(true)
  await page.reload()
  await state(3,3)
  assert.equal(await root.getAttribute('data-faces'),'off')
  await action('faces').tap()
  await action('reset').tap()
  await state(0,0)

  // Even the heaviest experimental arrangement must leave all toys usable.
  for(const id of toys)await put(id,'left')
  await state(22,0)
  await viewport(320,568,'all-on-left')
  await viewport(568,320,'all-on-left')
  await drag('kompas',pan('right'))
  await state(20,2)
  await toy('roket').tap()
  await tray.tap()
  await state(17,2)
  await action('reset').tap()
  await state(0,0)

  await solve(['peti','kamera'],['koper','roket','kompas','kapal'],1)
  await viewport(320,568,'four-on-right')
  await viewport(568,320,'four-on-right')
  await action('again').tap()
  await state(0,0)
  await solve(['kapal','koper','kompas','roket'],['kamera','peti'],1)
  await action('again').tap()
  await state(0,0)
  await solve(['peti','roket','kapal'],['koper','kamera','kompas'],2)
  await viewport(390,820,'both')
  await page.reload()
  await state(11,11,true)
  assert.equal(await stars(),2)
  await root.locator('.bob-top a').tap()
  await page.locator('.game-steps .dua-link').tap()
  await state(11,11,true)
  assert.equal(await stars(),2)
  assert.deepEqual(errors,[])
  console.log('Dua Piring · tap, keyboard, touch drag and cancel, undo, partial balance, two solutions, mirrors, layouts and offline passed.')
}finally{
  await browser.close()
  server.close()
}
