import {once} from 'node:events'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const pdf=fileURLToPath(new URL('../book/release/Jejak-Angka-TK-SD.pdf',import.meta.url))
const png=execFileSync('python3',['-c',`
import fitz, sys
doc=fitz.open(sys.argv[1])
pix=doc[10].get_pixmap(matrix=fitz.Matrix(2.25,2.25))
sys.stdout.buffer.write(pix.tobytes('png'))
`,pdf],{maxBuffer:10*1024*1024})
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/'
  const ctx=await browser.newContext({viewport:{width:375,height:790},locale:'id-ID'})
  const page=await ctx.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10000)
  await page.goto(base)
  await page.waitForSelector('.chapter')
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await page.click('[data-action=scan]')
  await page.setInputFiles('#file',{name:'halaman-11.png',mimeType:'image/png',buffer:png})
  await page.waitForSelector('.task-title')
  assert.equal(page.url(),base+'#/latihan/JA1-TK-01-01')
  await page.locator('.ln-options .ln-btn').first().click()
  await ctx.setOffline(true)
  await page.reload()
  await page.waitForSelector('.ln-options [aria-pressed="true"]')
  await page.waitForSelector('#network:not([hidden])')
  await page.goto(base+'#/latihan/JA1-S6-06-10')
  await page.waitForSelector('.ln-story')
  for(let i=0;i<2;i++)await page.click('[data-question=next]')
  await page.click('[data-action=submit]')
  assert.match(await page.textContent('#outcome'),/offline/i)
  await ctx.setOffline(false)
  await page.waitForSelector('#network[hidden]',{state:'attached'})
  await page.click('[data-action=submit]')
  await page.waitForSelector('#outcome strong')
  assert.equal(await page.textContent('#outcome strong'),'0 dari 3 benar.')
  assert.deepEqual(errors,[])
  console.log('QR halaman 11, pemulihan offline, dan pemeriksaan setelah online berhasil.')
} finally {
  await browser.close()
  server.close()
}
