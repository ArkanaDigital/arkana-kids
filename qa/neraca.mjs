// Exercise the balance through public gestures. Only OS speech is simulated.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {createAppServer} from '../server/index.mjs'

const {chromium} = createRequire(import.meta.url)('playwright')
const server = createAppServer({publicOrigin:''})
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH ? resolve(process.env.CHROMIUM_PATH) : undefined,
  args:['--enable-unsafe-swiftshader']
})
const sizes = [[390,820],[320,568],[568,320],[844,390],[768,1024],[1366,768]]
const toys = ['lonceng','apel','susu','kado']

try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const context = await browser.newContext({
    viewport:{width:390,height:820},isMobile:true,hasTouch:true,locale:'id-ID'
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(8000)
  await page.addInitScript(()=>{
    window.spoken = []
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text=text } }
    let end
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:()=>[{lang:'id-ID',localService:true}],
      speak(line) {
        this.speaking=true
        window.spoken.push(line.text)
        line.onstart?.()
        end = setTimeout(()=>{ this.speaking=false; line.onend?.() },90)
      },
      cancel() { clearTimeout(end); this.speaking=false }
    }})
  })

  const root = page.locator('#neraca')
  const toy = id=>root.locator('.bob-piece[data-toy="'+id+'"]')
  const action = id=>root.locator('[data-action="'+id+'"]')
  const right = root.locator('[data-pan=right]')
  const tray = root.locator('[data-tray]')
  async function state(sum, won=false) {
    const direction = sum===5 ? 'equal' : sum<5 ? 'light' : 'heavy'
    const expected = '#neraca[data-sum="'+sum+'"][data-state="'+direction+'"][data-win="'+(won?'yes':'no')+'"]'
    await page.waitForSelector(expected,{timeout:2500})
  }
  async function capture(name) {
    if (process.env.NERACA_SCREENSHOTS!=='1') return
    await page.screenshot({path:'test-results/neraca/'+name+'.png'})
  }
  async function fits() {
    const issues = await root.evaluate(async board=>{
      await document.fonts.ready
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
      const issues = []
      const html = document.documentElement
      if (html.scrollWidth>html.clientWidth+2 || html.scrollHeight>html.clientHeight+2)
        issues.push('page overflow')
      const inside = (r)=>r.width>0 && r.height>0 && r.left>=-2 && r.top>=-2 &&
        r.right<=innerWidth+2 && r.bottom<=innerHeight+2
      if (!inside(board.getBoundingClientRect())) issues.push('clipped board')
      for (const node of board.querySelectorAll('button:enabled,a[href]')) {
        const box = node.getBoundingClientRect()
        if (!box.width || !box.height || getComputedStyle(node).visibility==='hidden') continue
        const name = node.dataset.toy || node.dataset.action || node.getAttribute('aria-label')
        if (!inside(box)) issues.push(['clipped control',name,box.toJSON()])
        const hit = document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)
        if (!node.contains(hit)) issues.push(['blocked tap',name,hit?.className])
      }
      return issues
    })
    assert.deepEqual(issues,[],JSON.stringify({viewport:page.viewportSize(),issues}))
  }
  async function drag(id,destination) {
    const from = await toy(id).boundingBox()
    const to = await destination.boundingBox()
    assert.ok(from && to,'Both drag endpoints must be visible')
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2)
    await page.mouse.down()
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:16})
    await page.mouse.up()
  }
  async function resize(width,height,stage) {
    await page.setViewportSize({width,height})
    // Let the physical arm settle so screenshots and hit tests use resting positions.
    await page.waitForTimeout(850)
    await fits()
    await capture(stage+'-'+width)
  }

  await page.goto('http://127.0.0.1:'+server.address().port+'/#/neraca')
  await root.waitFor()
  await state(0)
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:30000})
  assert.equal(await root.getAttribute('data-faces'),'on')
  for (const id of toys) {
    assert.equal(await toy(id).count(),1)
    assert.ok(await toy(id).isVisible() && await toy(id).isEnabled(),id)
  }
  for (const [w,h] of sizes) await resize(w,h,'start')
  await action('hint').tap()
  await root.locator('.bob-guide').waitFor()
  await state(0)
  await capture('demo')

  // Desktop play. Verify release does not double-toggle the item as a click.
  await drag('kado',right)
  await state(4)
  await page.waitForTimeout(900)
  await drag('kado',tray)
  await state(0)
  await resize(390,820,'empty')

  // Do not reject excess mass. All four weights must remain retrievable.
  for (const [id,sum] of [['kado',4],['susu',7],['apel',9],['lonceng',10]]) {
    await toy(id).tap()
    await state(sum)
  }
  await resize(320,568,'heavy')
  await toy('apel').tap()
  await state(8)
  await action('undo').tap()
  await state(10)
  await action('faces').tap()
  assert.equal(await root.getAttribute('data-faces'),'off')
  await state(10)
  await context.setOffline(true)
  await page.reload()
  await state(10)
  assert.equal(await root.getAttribute('data-faces'),'off')
  await resize(390,820,'plain')
  await action('faces').tap()
  await action('reset').tap()
  await state(0)
  await toy('apel').tap()
  await state(2)
  await toy('susu').tap()
  await state(5,true)
  assert.equal(await root.locator('.bob-star.lit').count(),1)
  await fits()
  await capture('win-390')
  await action('again').tap()
  await state(0)

  // Find the other solution by correcting an overweight experiment.
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.reload()
  await state(0)
  await toy('kado').tap()
  await toy('apel').tap()
  await state(6)
  await toy('apel').tap()
  await state(4)
  await toy('lonceng').tap()
  await state(5,true)
  assert.equal(await root.locator('.bob-star.lit').count(),2)
  await action('again').tap()
  await state(0)
  const spoken = await page.evaluate(()=>window.spoken.length)
  await action('hint').tap()
  await page.waitForFunction(n=>window.spoken.slice(n).some(line=>line.trim().length>0),spoken)
  await state(0)
  assert.equal(await root.locator('.bob-guide').count(),0)
  await root.getByRole('link',{name:'Kembali ke arena'}).tap()
  await page.waitForSelector('.lobby')
  while(!await page.locator('.world[data-game=timbang]').isVisible()){
    assert.ok(await page.locator('.turn-next').isEnabled())
    await page.tap('.turn-next')
  }
  await page.tap('.world[data-game=timbang]')
  await page.tap('.game-steps .bob-link')
  await state(0)
  assert.equal(await root.locator('.bob-star.lit').count(),2)
  await toy('lonceng').press('Enter')
  await state(1)
  assert.deepEqual(errors,[])
  console.log('Neraca · 6 viewports, tap, drag both ways, keyboard, overload, undo, reset, faces, offline, both solutions, reduced motion and spoken hint passed.')
} finally {
  await browser.close()
  server.close()
}
