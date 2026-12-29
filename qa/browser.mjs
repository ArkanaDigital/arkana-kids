// From the project root, using the optional Playwright package:
//   npm install --no-save --package-lock=false playwright
//   npx playwright install chromium
//   node qa/browser.mjs
// Set CHROMIUM_PATH to use a local browser, or run --list to check fixture coverage only.
// The test uses a disposable loopback server, private browser profiles and no third-party hosts.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const json = rel => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8'))
const {worksheets, types} = json('../web/buku.json')
const keys = json('../server/kunci.json')
const cases = [
  'TK-01-01', 'TK-01-03', 'TK-03-01', 'TK-02-04', 'TK-02-06', 'TK-02-07',
  'TK-04-05', 'TK-05-06', 'TK-06-04', 'TK-06-07', 'TK-06-10',
  'S1-02-01', 'S2-06-02', 'S3-05-03', 'S3-05-06', 'S4-06-10',
  'S5-01-02', 'S5-01-03', 'S5-01-04', 'S5-01-07', 'S5-01-08', 'S5-01-09',
  'S5-02-08', 'S5-03-08', 'S6-03-01', 'S6-03-04', 'S6-03-08', 'S6-06-07',
].map(short => {
  const sheet = worksheets['JA1-' + short]
  assert.ok(sheet, 'Missing worksheet ' + short)
  return sheet
})
const kinds = new Set(cases.map(s => s.kind))
assert.equal(kinds.size, 22)
assert.deepEqual(kinds, new Set(Object.keys(types)))
assert.deepEqual(new Set(cases.map(s => s.layout)), new Set(Object.values(worksheets).map(s => s.layout)))
const devices = [
  {name:'desktop',width:1366,height:900,mobile:false},
  {name:'phone',width:360,height:780,mobile:true}
]

async function checkWidth(page, label) {
  const failures = await page.evaluate(async () => {
    await document.fonts.ready
    const root = document.documentElement
    const issues = []
    if (root.scrollWidth > root.clientWidth) issues.push('page ' + root.scrollWidth + '/' + root.clientWidth)
    const sheet = document.querySelector('#problems')
    if (sheet) {
      for (const node of sheet.querySelectorAll('.ln-list,.ln-scroll,.ln-road,.ln-bank,.ln-table,button,input,textarea')) {
        const rect = node.getBoundingClientRect()
        if (!rect.width) continue
        const name = node.className || node.tagName
        if (rect.left < -0.5 || rect.right > root.clientWidth + 0.5) {
          issues.push(name + ' outside viewport ' + [rect.left,rect.right])
        }
        // A long value inside a text input scrolls while editing. The form itself must never scroll.
        if (!node.matches('button,input,textarea') && node.scrollWidth > node.clientWidth) {
          issues.push(name + ' overflow ' + node.scrollWidth + '/' + node.clientWidth)
        }
      }
    }
    return issues
  })
  assert.deepEqual(failures, [], label)
}

function question(page,q) {
  return page.locator('[data-question-id="' + q.id + '"]')
}

// All answers are entered using the same controls a student sees. The key
// stays in the Node runner and is never installed in browser storage.
async function answer(page, sheet, q, press) {
  const key = keys[sheet.id][q.id]
  const item = question(page,q)
  const fields = item.locator('.ln-answer')
  const opts = item.locator('.ln-options button')
  const fill = async values => {
    assert.equal(await fields.count(), values.length, q.id)
    for (const [i, value] of values.entries()) await fields.nth(i).fill(String(value))
  }
  switch (sheet.kind) {
    case 'choice':
      await press(opts.nth('ABC'.indexOf(key)))
      break
    case 'count': case 'pick': case 'compare': {
      const values = sheet.kind === 'count' ? q.options : sheet.kind === 'pick' ? [q.left,q.right] : ['<','=','>']
      if (sheet.layout === 'fraction_bars') {
        const bar = item.locator('.ln-fraction').first()
        await press(bar)
        assert.equal(await bar.getAttribute('aria-expanded'),'true')
      }
      await press(opts.nth(values.map(String).indexOf(String(key))))
      break
    }
    case 'draw': case 'dots': case 'fill': {
      const cells = item.locator('.ln-cell:not(:disabled)')
      const n = sheet.kind === 'dots' ? Math.abs(q.change) : Number(key)
      for (let i = 0; i < n; i++) await press(cells.nth(i))
      break
    }
    case 'match':
      await press(item.locator('button'))
      await press(page.locator('.ln-option').nth(sheet.options.map(String).indexOf(String(key))))
      break
    case 'order':
      for (const value of key) {
        await press(item.locator('.ln-bank').first().locator('button').nth(q.values.map(String).indexOf(String(value))))
      }
      break
    case 'sign':
      for (const [i,v] of key.entries()) {
        await press(item.locator('.ln-options').nth(i).locator('button').nth(q.options[i].indexOf(v)))
      }
      break
    case 'judge':
      await press(opts.nth(key.valid ? 0 : 1))
      if (!key.valid) await fill([key.correct])
      break
    case 'fork':
      await fill([...key.upper,...key.lower])
      await press(opts.nth(key.selected === 'upper' ? 0 : 1))
      break
    case 'trail':
      await fill(key.filter((_,i) => !Object.hasOwn(sheet.checkpoints, i + 1)))
      break
    case 'chain': case 'pattern': case 'gold': case 'bridge':
      await fill(key)
      break
    case 'story':
      await press(item.locator('summary'))
      await page.locator('#panel textarea').fill('Catatan sementara')
      await press(page.locator('#panel .btn[data-action=dismiss]'))
      await fill([key])
      break
    case 'blocks':
      await press(item.locator('.ln-block').first())
      await fill([key])
      break
    case 'calc': case 'table': case 'gap':
      await fill([key])
      break
    default:
      throw new Error('Missing interaction for ' + sheet.kind)
  }
}

async function smoke(browser, base, {name,width,height,mobile}) {
  const context = await browser.newContext({
    viewport:{width,height}, isMobile:mobile, hasTouch:mobile, locale:'id-ID',
    serviceWorkers:'block', reducedMotion:'reduce'
  })
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(8_000)
    const press = locator => mobile ? locator.tap() : locator.click()
    const errors = []
    page.on('pageerror',err=>errors.push(err.message))
    page.on('response',response=>{
      if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) errors.push(response.status() + ' ' + response.url())
    })
    await page.goto(base + '/')
    await page.locator('.chapter-grid').waitFor()
    await checkWidth(page,name + ' home')
    // Exercise chapter selection and the manual lookup used with the printed book.
    await press(page.locator('[data-grade="2"]'))
    await press(page.locator('.chapter').first())
    await page.locator('.sheet-list').waitFor()
    await checkWidth(page,name + ' chapter')
    await press(page.locator('#learn-link'))
    await page.locator('.chapter-grid').waitFor()
    if (!await page.locator('[data-action="code"]').isVisible()) await press(page.locator('[data-action="menu"]'))
    await press(page.locator('[data-action="code"]:visible'))
    await page.locator('#code').fill(String(cases[0].page))
    await press(page.locator('#manual button'))
    for (const [i,sheet] of cases.entries()) {
      const label = name + ' ' + sheet.id + ' ' + sheet.kind
      if (i) await page.goto(base + '/#/latihan/' + sheet.id)
      const first = sheet.questions[0]
      await question(page,first).waitFor()
      assert.equal(await page.locator('#problems .ln-list').getAttribute('data-kind'),sheet.kind,label)
      await press(page.locator('.clue'))
      await page.locator('#panel [data-ucap]').waitFor()
      await press(page.locator('#panel [data-action=dismiss]'))
      await checkWidth(page,label + ' empty')
      const sample = i === 0 ? sheet.questions : [first]
      for (const [j,q] of sample.entries()){
        if(j) await press(page.locator('[data-question=next]'))
        await answer(page,sheet,q,press)
      }
      await checkWidth(page,label + ' answered')
      const grading = page.waitForResponse(r=>r.url() === base + '/api/check' && r.request().method()==='POST')
      await press(page.locator('[data-action="submit"]'))
      const response = await grading
      assert.equal(response.status(),200,label)
      const score = await response.json()
      assert.equal(score.correct,sample.length,label)
      if(sheet.kind==='match'||sample.length===sheet.questions.length)await page.locator('#outcome strong').waitFor()
      await question(page,first).locator('.ln-verdict').waitFor({state:'attached'})
      await page.waitForFunction(id=>document.querySelector('[data-question-id="'+id+'"] .ln-verdict').textContent==='Tepat',first.id)
      assert.equal(await question(page,first).locator('.ln-verdict').textContent(),'Tepat',label)
      await checkWidth(page,label + ' checked')
      if (!i) {
        await page.reload()
        await page.locator('#outcome.perfect').waitFor()
        assert.equal(await page.locator('.ln-good').count(),sample.length,label + ' reload')
      }
      assert.deepEqual(errors,[],label)
    }
    await press(page.locator('#progress-link'))
    await page.locator('.progress-rows').waitFor()
    await checkWidth(page,name + ' progress')
    assert.deepEqual(errors,[],name)
    console.log(name, width + '×' + height, cases.length, 'worksheets,', kinds.size, 'kinds passed')
  } finally {
    await context.close()
  }
}

async function main(){
  if (process.argv.includes('--list')) {
    for (const s of cases) console.log(s.id,s.kind,s.layout || '')
    console.log(cases.length, 'worksheets,', kinds.size, 'kinds,', devices.length, 'viewports')
    return
  }
  const {chromium} = createRequire(import.meta.url)('playwright')
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
  const server = createAppServer({publicOrigin:''})
  try {
    server.listen(0,'127.0.0.1')
    await once(server,'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    for (const device of devices) await smoke(browser,origin,device)
  } finally {
    server.close()
    await browser.close()
  }
}
await main()
