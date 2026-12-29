// Sweep every question from a fresh profile for each size, so a saved page
// number cannot skip the early rows. Matching rows appear on one board.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const server=createAppServer({publicOrigin:''})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  for(const [width,height] of [[402,728],[320,568],[568,320]]){
    const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height},serviceWorkers:'block'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:'+server.address().port+'/')
    await page.waitForSelector('.chapter')
    const summary=await page.evaluate(async()=>{
      const {worksheets}=await fetch('/buku.json').then(r=>r.json())
      await document.fonts.ready
      let views=0,items=0
      const issues=[]
      const sheets=Object.values(worksheets)
      for(const s of sheets){
        history.replaceState({},'','#/latihan/'+s.id)
        dispatchEvent(new HashChangeEvent('hashchange'))
        const next=document.querySelector('[data-question=next]')
        for(let i=0;i<(s.kind==='match'?1:s.questions.length);i++){
          if(i)next.click()
          const active=[...document.querySelectorAll('#problems [data-question-id]:not([hidden])')]
          if(active[0]?.dataset.questionId!==s.questions[i].id)throw Error('Wrong row '+s.questions[i].id)
          items+=active.length
          views++
          for(const selector of ['#problems','.lesson','.task-actions','body','.ln-scroll']){
            const e=document.querySelector(selector)
            if(!e)continue
            const h=e.scrollHeight-e.clientHeight,w=e.scrollWidth-e.clientWidth
            if(h>2||w>2)issues.push({id:s.questions[i].id,selector,h,w})
          }
        }
      }
      return {sheets:sheets.length,views,items,issues}
    })
    await page.close()
    console.log(width,height,summary.sheets,summary.views,summary.items,summary.issues.slice(0,10))
    assert.equal(summary.sheets,420)
    assert.equal(summary.items,1838)
    assert.equal(summary.issues.length,0)
    assert.deepEqual(errors,[])
  }
}finally{
  await browser.close()
  server.close()
}
