// Exercise the paginated UI like a reader using the book on a phone.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const root='http://127.0.0.1:'+server.address().port+'/#/'
  const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  const fits=async()=>{
    const issues=await page.evaluate(async()=>{
      await document.fonts.ready
      const nodes=[document.documentElement,...document.querySelectorAll('.tiles,#problems,.lesson,.task-actions')]
      return nodes.filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2)
        .map(e=>[e.tagName,e.className,e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth])
    })
    if(issues.length)console.log(page.viewportSize(),page.url(),issues)
    errors.push(...issues)
  }
  const followPages=async(selector,count)=>{
    await page.locator(selector).first().waitFor()
    const found=new Set()
    for(let i=0;i<count;i++){
      await fits()
      for(const href of await page.locator(selector+':visible').evaluateAll(links=>links.map(a=>a.href)))found.add(href)
      if(await page.locator('.pager .turn-next').isDisabled())break
      await page.tap('.pager .turn-next')
    }
    assert.equal(found.size,count)
  }
  await page.goto(root)
  await followPages('.chapter',6)
  await page.tap('.pager .turn-prev')
  await page.goto(root+'bab/0/1')
  await followPages('.sheet-item',10)
  const lesson=root+'latihan/JA1-TK-01-01'
  await page.goto(lesson)
  await page.tap('#problems .ln-item:visible .ln-options button:first-child')
  await page.tap('[data-question=next]')
  await page.reload()
  await page.waitForSelector('.ln-item:visible')
  assert.match(await page.textContent('#numbers'),/2 \/ 3/)
  await page.tap('[data-question=back]')
  assert.equal(await page.locator('.ln-item:visible .ln-options [aria-pressed=true]').count(),1)
  await page.tap('#numbers')
  await page.tap('[data-jump="2"]')
  await page.tap('[data-action=submit]')
  await page.waitForSelector('[data-review]')
  await fits()
  await page.tap('[data-review]')
  assert.match(await page.textContent('#numbers'),/2 \/ 3/)
  await page.tap('.sheet-code')
  await page.tap('[data-action=retry]')
  await page.tap('#again')
  assert.equal(await page.locator('.ln-options [aria-pressed=true]').count(),0)
  for(const [width,height] of [[320,568],[375,667],[390,730],[430,854],[568,320],[844,390],[1280,760]]){
    await page.setViewportSize({width,height})
    for(const sheet of ['TK-06-10','TK-05-06','TK-03-04','TK-06-01','TK-06-04','S4-04-01','S1-02-01','S2-06-02','S6-06-10']){
      await page.goto(root+'latihan/JA1-'+sheet)
      await page.waitForSelector('.task')
      await fits()
    }
  }
  // The three starts on p. 61 must be discoverable, with no prefilled answers.
  await page.setViewportSize({width:402,height:728})
  await page.goto(root+'latihan/JA1-TK-06-01')
  for(const [n,values] of [[12,[12,14,13]],[21,[21,22,24]],[30,[30,32,31]]]) {
    const card=page.locator('.ln-item:visible')
    await card.waitFor()
    const pieces=card.locator('.ln-piece')
    for(const piece of await pieces.all())await piece.tap()
    assert.equal(await card.locator('.ln-counted').textContent(),'Awal = '+n+' keping')
    for(const [i,v] of values.entries()){
      const field=card.locator('input').nth(i)
      assert.equal(await field.inputValue(),'')
      await field.fill(String(v))
    }
    await page.tap('[data-action=submit]')
    await page.waitForSelector('.ln-item.ln-good:visible')
    assert.ok((await card.locator('.ln-counted').textContent()).endsWith(' = '+n+' keping'))
    await fits()
    if(n!==30)await page.tap('[data-question=next]')
  }
  assert.deepEqual(errors,[])
  console.log('Paginasi 6 bab, 10 lembar, pemulihan jawaban, pemeriksaan, pengulangan dan 7 ukuran layar lulus.')
}finally{
  await browser.close()
  server.close()
}
