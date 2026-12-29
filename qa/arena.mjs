// Browser test for the public game UI. Only the device speech engine is mocked.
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
const games = ['laut','angkasa','pasar','kereta','ingatan','kastel','timbang','pola']
const sizes = [[320,568],[390,820],[568,320],[1366,768]]
let downloads = 0
server.on('request', req => { if (req.url === '/vendor/papan-3d.mjs') downloads++ })

try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base = 'http://127.0.0.1:' + server.address().port + '/#/'
  const context = await browser.newContext({
    viewport:{width:320,height:568}, isMobile:true, hasTouch:true, locale:'id-ID'
  })
  const page = await context.newPage(), errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (/shader error|VALIDATE_STATUS false/i.test(msg.text())) errors.push(msg.text()) })
  page.setDefaultTimeout(10000)
  await page.addInitScript(() => {
    window.draws = 0
    window.castDraws = 0
    for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
      const original = WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name] = function(...args) {
        window.draws++
        if(name==='drawElementsInstanced'&&args[4]>50)window.castDraws++
        return original.apply(this, args)
      }
    }
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:() => [{lang:'id-ID',localService:true}],
      speak(line) { this.speaking = true; line.onstart() },
      cancel() { this.speaking = false }
    }})
  })
  const draws = () => page.evaluate(() => window.draws)
  async function capture(name) {
    if (!process.env.ARENA_SCREENSHOTS) return
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    await page.screenshot({path:'test-results/arena/'+name+'.png'})
  }
  const mode = value => page.waitForSelector('.stage[data-mode="' + value + '"]')
  const piece = id => page.tap('[data-piece="' + id + '"]')
  const boat = () => page.getAttribute('[data-object=kapal]', 'data-piece')
  const ready = async (game, n) => {
    await page.waitForSelector('#arcade[data-game="' + game + '"] [aria-current=step][data-mission="' + n + '"]')
    await mode('3d')
    await page.waitForSelector('.stage canvas')
  }

  // Catch clipped boards and badges or decorations intercepting a child's tap.
  async function fits() {
    const issues = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))
      const list = []
      const root = document.documentElement
      if (root.scrollWidth > root.clientWidth + 2 || root.scrollHeight > root.clientHeight + 2)
        list.push('page overflow')
      for (const node of document.querySelectorAll('#arcade,.stage,.theatre,.game-foot,.lobby,.worlds')) {
        const r = node.getBoundingClientRect()
        if (!r.width || !r.height || r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2)
          list.push([node.className || node.id, r.toJSON()])
      }
      const active = document.querySelectorAll('[data-piece]:enabled')
      if (document.querySelector('#arcade') && !active.length) list.push('no available moves')
      for (const node of document.querySelectorAll('[data-piece]:enabled,.world:not([hidden]),.arc-controls button:enabled:not([hidden]),.game-steps a,.game-head button:not([hidden]),.arc-help .listen,.game-head a')) {
        const r = node.getBoundingClientRect()
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        if (!hit || !node.contains(hit)) list.push(['blocked tap', node.dataset.piece || node.dataset.game || node.getAttribute('aria-label') || node.dataset.do])
      }
      return list
    })
    if (issues.length) errors.push([page.url(),page.viewportSize(),issues])
  }

  await page.goto(base + 'arena/0')
  // The arena opens on the orbit map. Free play holds the nine games, three islands per page.
  await page.waitForSelector('.lobby .titik')
  await page.tap('.peta-mode [data-mode=bebas]')
  await page.waitForSelector('.lobby .world')
  await capture('lobby')
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated')
  const worlds = new Set()
  for (let i=0; i<9; i++) {
    await fits()
    for (const id of await page.locator('.world:visible').evaluateAll(links => links.map(a => a.dataset.game)))
      worlds.add(id)
    if (await page.locator('.pager .turn-next').isDisabled()) break
    await page.tap('.pager .turn-next')
  }
  assert.deepEqual(worlds,new Set([...games,'pulau']))
  assert.ok(downloads<=1,'The map may fetch Three.js once, after its links already work')
  await page.evaluate(() => { window.draws = 0 })
  while (await page.locator('.pager .turn-prev').isEnabled()) await page.tap('.pager .turn-prev')
  await page.tap('.world[data-game=laut]')
  await ready('laut',1)
  await page.waitForFunction(() => window.draws > 0)
  assert.equal(downloads,1)
  await page.waitForTimeout(650)
  const still = await draws()
  await page.waitForTimeout(220)
  assert.equal(await draws(),still,'A settled board must stop rendering')

  const listen = page.locator('.arc-help .listen')
  assert.equal(await listen.getAttribute('aria-pressed'),'true')
  await listen.tap()
  assert.equal(await page.evaluate(() => speechSynthesis.speaking),false)
  await listen.tap()
  assert.equal(await page.evaluate(() => speechSynthesis.speaking),true)
  await piece('laut1')
  assert.equal(await page.evaluate(() => speechSynthesis.speaking),false)
  assert.equal(await boat(),'laut1')
  await page.tap('[data-do=undo]')
  assert.equal(await boat(),'laut0')
  await piece('laut1')
  await page.tap('[data-do=reset]')
  assert.equal(await boat(),'laut0')
  await piece('laut1')
  await page.tap('.mode')
  await mode('2d')
  assert.equal(await boat(),'laut1')
  const paused = await draws()
  await page.waitForTimeout(180)
  assert.equal(await draws(),paused,'No hidden WebGL frames after switching to 2D')
  await page.tap('.mode')
  await mode('3d')
  await piece('laut3')
  await page.waitForSelector('#score.win')
  assert.equal(await page.locator('[data-mission="1"].earned').count(),1)
  await context.setOffline(true)
  await page.reload()
  await ready('laut',1)
  await page.waitForSelector('#score.win')
  await page.waitForFunction(() => window.draws > 0)
  assert.equal(await boat(),'laut3','Offline reload must replay completed moves')
  assert.equal(downloads,1,'Reuse the cached renderer offline')
  await page.tap('.arc-next')
  await ready('laut',2)
  await piece('laut1')
  await page.evaluate(() => document.querySelector('.stage canvas').getContext('webgl2')
    .getExtension('WEBGL_lose_context').loseContext())
  await mode('2d')
  assert.equal(await boat(),'laut1')
  await piece('laut2')
  assert.equal(await boat(),'laut2','2D play continues after context loss')
  await page.tap('.game-head .back')
  await page.waitForSelector('.lobby')
  assert.match(await page.textContent('.star-total'), /\b1\/45/)
  assert.equal(await page.getAttribute('.world[data-game=laut]','href'),'#/main/laut/0/2')
  await context.setOffline(false)

  // Drag an actual model, reverse a heavy load and confirm that the faces
  // switch removes the instanced rig, including when the board is stationary.
  await page.setViewportSize({width:390,height:820})
  await page.goto(base+'main/timbang/0/1')
  await ready('timbang',1)
  const count=()=>page.evaluate(()=>window.castDraws)
  await page.waitForFunction(()=>window.castDraws>0)
  const from=await page.locator('[data-piece=pick0]').boundingBox()
  const destination=await page.locator('[data-piece=pan1]').boundingBox()
  await page.mouse.move(from.x+from.width/2,from.y+from.height/2)
  await page.mouse.down()
  await page.mouse.move(destination.x+destination.width/2,destination.y+destination.height/2,{steps:10})
  await page.waitForSelector('.stage[data-carry=pick0]')
  assert.equal(await page.locator('.arc-float i').isVisible(),false)
  await capture('hold-3d')
  await page.mouse.up()
  await page.waitForSelector('.stage[data-weighing="1"] [data-piece=pick0][data-mood=heavy]')
  await page.waitForTimeout(650)
  await capture('heavy-3d')
  await page.tap('#arcade [data-action=faces]')
  const hidden=await count()
  await piece('pick0')
  await page.waitForSelector('.stage[data-weighing="0"]')
  await page.waitForTimeout(200)
  assert.equal(await count(),hidden,'No face or limb mesh after disabling characters')
  await page.tap('#arcade [data-action=faces]')
  await page.waitForFunction(value=>window.castDraws>value,hidden)
  await piece('pick2')
  await page.waitForSelector('#score.win')
  await capture('win-3d')
  await page.tap('[data-do=reset]')

  // Each mission gets one WebGL context, resized for the four viewports.
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const game of games) for (const [grade,n] of [[0,1],[6,5]]) {
    const before = await draws()
    await page.goto(base + 'main/' + game + '/' + grade + '/' + n)
    await ready(game,n)
    if (game === 'laut' && grade === 0) await page.tap('[data-do=reset]')
    await page.waitForFunction(count => window.draws > count, before)
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      await fits()
      if(width===390||width===568&&grade===6) await capture([game,grade,width].join('-'))
    }
  }
  assert.deepEqual(errors,[])
  console.log('Arena 3D · 8 games × 2 missions × 4 viewports, taps, narration, stars, offline replay, idle and WebGL loss passed.')
} finally {
  await browser.close()
  server.close()
}
