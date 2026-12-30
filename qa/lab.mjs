// Uji alur di antarmuka biasa. Tidak mengisi progres atau jawaban lewat penyimpanan.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import {lesson} from '../web/jalur/lab-model.mjs'
import {labIds} from '../web/jalur/progres.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:824},locale:'id-ID',serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error'&&!msg.text().includes('404'))errors.push(msg.text())})
  page.setDefaultTimeout(6500)
  await page.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  const ids=process.argv.slice(2)
  const route=ids.length?ids:Array.from({length:7},(_,i)=>labIds(i)).flat()
  const tap=name=>page.locator('[data-lab="'+name+'"]').tap()
  const shot=async label=>{
    if(process.env.LAB_SHOTS)await page.screenshot({path:'test-results/lab/'+label+'.png'})
  }
  for(const id of route){
    const steps=lesson(id)
    await page.goto(base+'/#/jelajah/'+id)
    await page.waitForSelector('[data-unit="'+id+'"]')
    for(let i=0;i<steps.length;i++){
      const t=steps[i]
      await page.waitForSelector('[data-step="'+i+'"]')
      const overflow=await page.evaluate(()=>document.querySelector('.lab-wrap').scrollWidth-document.querySelector('.lab-wrap').clientWidth)
      assert.ok(overflow<=1,id+' '+i+' overflow '+overflow)
      if(!i||id==='S4-F')await shot(id+'-'+i)
      if(id==='S0-F'&&!i){
        await tap('choice-0')
        await tap('undo')
        await tap('help')
        await tap('help')
        await tap('help')
        assert.equal(await page.locator('.lab-example').count(),1)
        assert.equal(await page.locator('.lab-go').count(),0)
      }
      if(id==='S4-F'&&t.tool==='heat'&&!t.transfer){
        await tap('test')
        await tap('set-0-1')
        await tap('set-1-1')
        await tap('test')
        assert.match(await page.innerText('.lab-notice'),/berubah/)
        assert.equal(await page.locator('.lab-go').count(),0)
        await page.reload()
        await page.waitForSelector('[data-unit="'+id+'"] [data-lab="set-1-1"][aria-pressed=true]')
      }
      if(t.kind==='trial'){
        for(const x of t.goals){
          if(t.tap)await tap('choice-'+x[0])
          else{
            for(let j=0;j<x.length;j++){
              const k='set-'+j+'-'+x[j]
              if(await page.locator('[data-lab="'+k+'"]').getAttribute('aria-pressed')==='false')await tap(k)
            }
            await tap('test')
          }
        }
        // Ubah dunia setelah sempat benar. Bukti lama tidak boleh mengizinkan
        // kancing tertutup, surat basah, baki kosong atau dua jarak berbeda.
        const change=t.tool==='share'?[0,4]:t.tool==='lightbox'?[0,0]:
          t.tool==='gutter'&&t.transfer?[0,2]:t.tool==='shelter'?[1,0]:
          t.tool==='heat'&&t.transfer?[1,0]:null
        if(change){
          const [knob,bad]=change
          assert.equal(await page.locator('.lab-go').count(),1)
          await tap('set-'+knob+'-'+bad)
          await tap('test')
          assert.equal(await page.locator('.lab-go').count(),0)
          if(t.tool==='share'){
            await page.reload()
            await page.waitForSelector('[data-lab="set-0-4"][aria-pressed=true]')
            assert.equal(await page.locator('.lab-go').count(),0)
          }
          await tap('set-'+knob+'-'+t.goals.at(-1)[knob])
          await tap('test')
          assert.equal(await page.locator('.lab-go').count(),1)
          if(t.tool==='heat'){
            assert.deepEqual(await page.locator('.lab-pair small').allTextContents(),['A · Jauh · 1 interval','B · Jauh · 1 interval'])
          }
        }
      }else if(t.kind==='order'){
        for(let j=0;j<t.options.length;j++)await tap('choice-'+j)
      }else{
        if(t.transfer&&t.answer!==null){
          await tap('choice-'+((t.answer+1)%t.options.length))
          assert.equal(await page.locator('.lab-go').count(),0)
        }
        await tap('choice-'+(t.answer||0))
      }
      if(!i)await shot(id+'-uji')
      await tap(i===steps.length-1?'finish':'next')
    }
    await page.waitForURL(base+'/#/tanda/'+id)
    await page.waitForSelector('.jl-evidence')
    assert.deepEqual(errors,[])
    console.log(id,steps.length,'langkah lulus')
  }
}finally{
  await browser.close()
  server.close()
}
