// Uji putus stik, sentuh, putus GPU dan lanjut dari penyimpanan.
// Gunakan stub perangkat standar, bukan bukti dukungan perangkat fisik.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:process.env.FINAL_GPU==='metal'?['--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'id-ID',serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
    window.stik={index:0,id:'Simulasi',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
    window.sambung=true
    Object.defineProperty(navigator,'getGamepads',{value:()=>window.sambung?[window.stik]:[]})
    window.tahan=(n,pressed)=>Object.assign(window.stik.buttons[n],{pressed,value:+pressed})
    window.simpan=()=>JSON.parse(localStorage.getItem('arkana.jalur.v1.F4')).state
  })
  await page.goto('http://127.0.0.1:'+server.address().port+'/?uji&mutu=kilat#/ipa/4')
  await page.evaluate(async()=>{
    const {openRecords,labIds}=await import('/jalur/progres.mjs')
    const records=openRecords(localStorage)
    for(const id of labIds(4))records.save(id,{},true)
    location.hash='#/jelajah/F4'
  })
  const btn=x=>page.getByRole('button',{name:x,exact:true})
  const siap=()=>page.locator('.fn-mini[hidden]').waitFor({state:'attached'})
  await siap()
  await btn('Mulai misi').tap()
  await page.evaluate(()=>window.tahan(0,true))
  await page.waitForSelector('[data-fn-mode=stik]')
  await page.evaluate(()=>window.tahan(0,false))
  await page.waitForTimeout(240)
  await page.evaluate(()=>window.tahan(7,true))
  await page.waitForFunction(()=>window.simpan().jalan.p>.05)
  await page.evaluate(()=>{window.sambung=false;window.tahan(7,false)})
  await btn('Lanjut').waitFor()
  assert.equal(await page.evaluate(()=>window.simpan().jalan.speed),0)
  const pos=await page.evaluate(()=>window.simpan().jalan.p)
  await btn('Lanjut').tap()
  await page.waitForSelector('[data-fn-mode=sentuh]')
  await page.evaluate(()=>window.sambung=true)
  await page.waitForTimeout(350)
  assert.equal(await page.evaluate(()=>window.simpan().jalan.p),pos)
  await btn('Ⅱ Jeda').tap()
  await btn('Jurnal').tap()
  await page.locator('.jl-book .back').tap()
  await btn('Lanjut').waitFor()
  await siap()
  assert.equal(await page.evaluate(()=>window.simpan().jalan.p),pos)
  await btn('Lanjut').tap()
  await page.evaluate(()=>window.dispatchEvent(new Event('orientationchange')))
  await btn('Lanjut').tap()
  await page.locator('.fn-dunia canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await btn('Coba 3D lagi').tap()
  await siap()
  assert.equal(await page.evaluate(()=>window.simpan().jalan.p),pos)
  await page.locator('[data-polos]').tap()
  await btn('Lanjut').waitFor()
  assert.equal(await page.locator('main').getAttribute('data-faces'),'off')
  await btn('Lanjut').tap()
  await siap()
  await page.reload()
  await btn('Lanjut').waitFor()
  assert.equal(await page.evaluate(()=>window.simpan().jalan.p),pos)
  assert.equal(await page.locator('main').getAttribute('data-faces'),'off')
  await btn('Lanjut').tap()
  await siap()
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await btn('Lanjut').waitFor()
  assert.deepEqual(errors,[])
  console.log('F4 · stik sintetis putus, sentuh, jurnal, orientasi, WebGL putus, polos, muat ulang dan hilang fokus lulus')
}finally{
  await browser.close()
  server.close()
}
