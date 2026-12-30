// Simulasi fokus menu Chromium. Semua tindakan setelah membuka URL memakai Gamepad API standar.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/?uji&mutu=kilat#/'
  const p=await browser.newPage({viewport:{width:980,height:720},locale:'id-ID',serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(20000)
  await p.addInitScript(()=>{
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
    const pad={index:0,id:'Simulasi',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
    const wait=()=>new Promise(r=>requestAnimationFrame(r))
    window.tekan=async i=>{
      Object.assign(pad.buttons[i],{pressed:true,value:1})
      await wait();await wait()
      Object.assign(pad.buttons[i],{pressed:false,value:0})
      await wait();await wait()
    }
  })
  const tekan=i=>p.evaluate(i=>window.tekan(i),i)
  const fokus=target=>target.evaluate(async node=>{
    for(let i=0;i<48;i++){
      if(document.activeElement===node)return
      await window.tekan(13)
    }
    throw Error('Fokus tidak sampai ke '+node.outerHTML.slice(0,90))
  })
  const catatan=p.locator('.lab-book summary')
  await p.goto(base+'jelajah/S4-F')
  await fokus(p.locator('[data-lab=help]'))
  await tekan(0)
  await fokus(catatan.first())
  await tekan(13)
  assert.equal(await catatan.last().evaluate(b=>b===document.activeElement),true)
  await tekan(12)
  await tekan(0)
  await tekan(13)
  assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#/lembar/S4-F')
  await tekan(12)
  await tekan(0)
  await fokus(p.locator('[data-lab=test]'))
  await tekan(0)
  assert.match(await catatan.first().textContent(),/1 pengamatan/)

  await p.goto(base+'tilawah')
  const list=p.locator('.jl-pilih select')
  const nilai=()=>list.evaluate(b=>b.selectedIndex)
  const klip=()=>p.locator('[data-tilawah]').first().getAttribute('data-tilawah')
  const awal=await nilai(),jumlah=await list.locator('option').count()
  assert.equal(await klip(),'112-1-4')
  await fokus(p.getByRole('button',{name:'Bacaan sebelumnya'}))
  await tekan(0)
  assert.equal(await nilai(),(awal-1+jumlah)%jumlah)
  assert.notEqual(await klip(),'112-1-4')
  await tekan(13)
  await tekan(15)
  assert.equal(await nilai(),awal)
  assert.equal(await klip(),'112-1-4')
  await tekan(14)
  await tekan(0)
  assert.equal(await nilai(),awal)
  await tekan(13)
  assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Bacaan berikutnya')
  await tekan(0)
  assert.equal(await nilai(),(awal+1)%jumlah)
  await tekan(1)
  await p.waitForURL(base+'tauhid')
  assert.deepEqual(errors,[])
  console.log('Stik sintetis • buku tertutup, tautan buku terbuka, kembali ke uji dan pilihan tilawah lulus.')
}finally{
  await browser.close()
  server.close()
}
