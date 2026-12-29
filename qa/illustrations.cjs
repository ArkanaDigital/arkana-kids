// Optional Playwright integration check for every illustrated sheet.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const {createAppServer}=await import('../server/index.mjs')
 const server=createAppServer({publicOrigin:''})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const base='http://127.0.0.1:'+server.address().port+'/'
  const ctx=await browser.newContext({viewport:{width:360,height:790},isMobile:true,hasTouch:true})
  const p=await ctx.newPage()
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',res=>{if(res.status()>=400)issues.push(res.status()+' '+res.url())})
  p.setDefaultTimeout(8000)
  await p.goto(base)
  await p.waitForSelector('.chapter .scene-art')
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await p.evaluate(()=>document.fonts.ready)
  for(const width of [320,360,420,580,700,701,810,1280]){
    await p.setViewportSize({width,height:780})
    const problems=await p.evaluate(async()=>{
      const {worksheets}=await(await fetch('/buku.json')).json()
      const findings=[]
      const overflow=()=>document.documentElement.scrollWidth>document.documentElement.clientWidth
      for(const button of [0,1,2,3,4,5,6]){
        document.querySelector('[data-grade="'+button+'"]').click()
        if(overflow()||document.querySelectorAll('.chapter .scene-art').length!==(button<4?6:0))findings.push(['chapter',button])
      }
      for(const s of Object.values(worksheets).filter(s=>s.grade<4 || s.kind==='story')){
        history.replaceState({},'', '#/latihan/'+s.id)
        dispatchEvent(new Event('hashchange'))
        const hero=document.querySelector('.illustrated .scene-art')
        const demo=document.querySelector('.demo-strip')
        const rows=document.querySelectorAll('.ln-story-art')
        if(overflow()||!!hero!==(s.grade<4)||!!demo!==(s.grade<4)||rows.length!==((s.grade<4 && s.kind==='story')?s.questions.length:0)) findings.push([s.id,hero?.clientWidth,demo?.clientWidth,rows.length])
        if(s.grade<4 && (demo.querySelector('img').clientHeight>120||hero.clientHeight<49)) findings.push([s.id, demo.clientHeight,hero.clientHeight])
      }
      history.replaceState({},'', '#/')
      dispatchEvent(new Event('hashchange'))
      return findings
    })
    console.log(width+'px', problems.length, JSON.stringify(problems.slice(0,4)))
    issues.push(...problems)
  }
  await ctx.setOffline(true)
  for(const width of [360,1200]){
    await p.setViewportSize({width,height:780})
    await p.goto(base+'#/latihan/JA1-TK-03-04')
    await p.waitForSelector('.ln-story-art')
    await p.reload()
    await p.waitForSelector('.ln-story-art')
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
    await p.locator('.demo-strip').tap()
    await p.waitForSelector('dialog[open] .demo-viewport')
    await p.evaluate(()=>document.querySelector('.demo-viewport img').decode())
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog[open]',{state:'hidden'})
  }
  console.log('errors',issues.length,'first 5',issues.slice(0,5))
  assert.equal(issues.length,0)
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
