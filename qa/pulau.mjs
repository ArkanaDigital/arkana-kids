// Offline exercise of the complete fallback path, including direct links from the book.
// Run with node qa/pulau.mjs after installing Playwright. CHROMIUM_PATH is optional.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {createAppServer} from '../server/index.mjs'
import {tracks} from '../web/misi.mjs'
import book from '../web/buku.json' with {type:'json'}

const {chromium} = createRequire(import.meta.url)('playwright')
const server = createAppServer({publicOrigin:''})
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH ? resolve(process.env.CHROMIUM_PATH) : undefined,
  args:['--disable-webgl']
})

async function fits(page, label) {
  const overflow = await page.evaluate(async () => {
    await document.fonts.ready
    const root = document.documentElement
    const failures = []
    if (root.scrollWidth > root.clientWidth) failures.push([root.scrollWidth,root.clientWidth])
    for (const node of document.querySelectorAll('#cube-stage, [data-cell], [data-play], #cube-sheet, .cube-open')) {
      const rect = node.getBoundingClientRect()
      if (rect.width && (rect.left < -0.5 || rect.right > root.clientWidth + 0.5)) {
        failures.push([node.id || node.outerHTML.slice(0,60),rect.left,rect.right])
      }
    }
    return failures
  })
  assert.deepEqual(overflow, [], label)
}

async function exercise(base, mobile) {
  const viewport = mobile ? {width:320,height:720} : {width:1366,height:900}
  const context = await browser.newContext({
    viewport, isMobile:mobile, hasTouch:mobile, locale:'id-ID', reducedMotion:'reduce'
  })
  try {
    const page = await context.newPage()
    const errors = []
    const press = loc => mobile ? loc.tap() : loc.click()
    page.setDefaultTimeout(8_000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',req=>{
      if (new URL(req.url()).pathname === '/api/check') errors.push('Unexpected worksheet grading')
    })
    await page.goto(base)
    await page.locator('.cube-open').first().waitFor()
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
    await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
    assert.equal(await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')),false)

    // Start from a real worksheet answer. The first island visit is already offline.
    const first = '#/latihan/JA1-TK-01-01'
    await page.goto(base + first)
    const option = page.locator('.ln-options .ln-btn').first()
    await press(option)
    assert.equal(await option.getAttribute('aria-pressed'),'true')
    await context.setOffline(true)
    await page.reload()
    await page.locator('#network:not([hidden])').waitFor()
    assert.equal(await option.getAttribute('aria-pressed'),'true')
    const open = page.locator('.cube-open').first()
    assert.equal(await open.getAttribute('href'),'#/pulau/0/1')
    await press(open)
    await page.locator('#cube-stage[data-view="flat"]').waitFor()
    await page.reload()
    await page.locator('#cube-stage[data-view="flat"]').waitFor()

    // Overshooting stays playable. A hint only marks a suggestion, even when
    // it asks for a removal. Both the reset and the last edit are reversible.
    const play = name => press(page.locator('[data-play="'+name+'"]'))
    const count = () => page.textContent('.cube-counter b')
    const face = page.locator('.cube-faces')
    await press(face)
    await page.locator('#island[data-faces=off]').waitFor()
    await page.reload()
    await page.locator('#island[data-faces=off]').waitFor()
    await press(face)
    await page.locator('#island[data-faces=on]').waitFor()
    const tray=page.locator('.cube-supply')
    const square=i=>page.locator('[data-cell="'+i+'"]')
    await tray.dragTo(square(0))
    await page.locator('#cube-feedback[data-solved=yes]').waitFor()
    await play('keep')
    await press(square(1))
    assert.equal(await count(),'2')
    assert.equal(await page.locator('.cube-meter').getAttribute('data-state'),'over')
    assert.ok(await page.locator('.cube-missions .earned').count())
    await play('keep')
    assert.equal(await count(),'1')
    await play('undo')
    assert.equal(await count(),'2')
    await play('undo')
    await play('forget')
    assert.equal(await count(),'1')
    assert.ok(await square(0).locator('.persona').isVisible())
    await press(face)
    assert.ok(await square(0).locator('.persona').isHidden())
    await press(face)
    await square(0).dragTo(square(2))
    assert.equal(await count(),'1')
    assert.equal(await square(2).getAttribute('data-height'),'1')
    await play('undo')
    assert.equal(await square(0).getAttribute('data-height'),'1')
    assert.equal(await square(2).getAttribute('data-height'),'0')
    await square(0).dragTo(tray)
    assert.equal(await count(),'0')
    await press(page.locator('[data-cell="0"]'))
    await press(page.locator('[data-cell="2"]'))
    assert.equal(await count(),'2')
    await play('hint')
    assert.match(await page.textContent('.cue-text'),/ambil satu/i)
    await play('example')
    assert.equal(await page.textContent('.cube-example .marked'),'−1')
    await play('mark')
    assert.equal(await count(),'2')
    await press(page.locator('#cube-grid .marked'))
    assert.equal(await count(),'1')
    await play('reset')
    assert.equal(await count(),'0')
    await play('undo')
    assert.equal(await count(),'1')
    await play('undo')
    assert.equal(await count(),'2')
    await play('reset')

    let solved = 0
    for (const [grade, track] of tracks.entries()) {
      await page.goto(base + '#/')
      await press(page.locator('[data-grade="' + grade + '"]'))
      assert.equal(await open.getAttribute('href'),'#/pulau/' + grade + (grade ? '/1' : '/2'),'First star is earned immediately')
      await fits(page, 'home ' + grade)
      await press(open)
      const sheets = book.levels[grade].chapters[track.chapter-1].worksheets
      for (const [index, m] of track.missions.entries()) {
        const hash = '#/pulau/' + grade + '/' + (index + 1)
        const label = viewport.width + ' ' + hash
        await page.goto(base + hash)
        await page.waitForURL(base + hash)
        await page.locator('#cube-stage[data-view="flat"]').waitFor()
        const sheet = '#/latihan/' + sheets[m.sheet-1]
        const link = page.locator('#cube-sheet')
        assert.equal(await link.getAttribute('href'),sheet,label)
        const area = m.cols * m.rows
        assert.equal(await page.locator('[data-cell]').count(),area,label)
        assert.equal(await page.locator('[data-play=check]').count(),0)
        assert.equal(await page.locator('.cube-meter').getAttribute('data-state'),'short')
        await fits(page, label + ' retry')
        const cell = i => page.locator('[data-cell="' + i + '"]')
        if (m.max === 1) {
          // A second press must restore a cell, including pre-filled ones.
          await press(cell(0))
          await press(cell(0))
        }
        // Fill whole rows from left to right, or equal-height columns for volumes.
        for (const [i,start] of m.initial.entries()) {
          const desired = m.max === 1 ? Number(i < m.target) : m.target / area
          for (let step = 0; step < Math.abs(desired - start); step++) await press(cell(i))
        }
        await page.locator('#cube-feedback[data-solved="yes"]').waitFor()
        await fits(page, label + ' solved')
        await press(link)
        await page.waitForURL(base + sheet)
        await page.locator('#problems').waitFor()
        // A few worksheets have two relevant missions. Either is a valid return link.
        const related = track.missions.flatMap((other,i) =>
          other.sheet === m.sheet ? ['#/pulau/' + grade + '/' + (i+1)] : [])
        assert.ok(related.includes(await open.getAttribute('href')),label + ' worksheet return')
        assert.deepEqual(errors,[],label)
        solved++
      }
    }
    assert.equal(solved,35)
    await page.goto(base + first)
    await page.reload()
    await option.waitFor()
    assert.equal(await option.getAttribute('aria-pressed'),'true','Worksheet choice survived every mission')
    assert.deepEqual(errors,[])
    console.log(viewport.width + ' px · 35 misi 2D offline, tautan buku, jawaban tersimpan, dan lebar layar lulus.')
  } finally {
    await context.close()
  }
}

try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base = 'http://127.0.0.1:' + server.address().port + '/'
  await exercise(base,true)
  await exercise(base,false)
} finally {
  await browser.close()
  server.close()
}
