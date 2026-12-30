// Meski viewport dan sentuhan menyerupai HP, angka ini hanya mewakili mesin uji.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:process.env.FINAL_GPU==='metal'?['--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
const server=createAppServer({publicOrigin:''})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/'
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'id-ID',serviceWorkers:'block'})
  const errors=[],requests=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>requests.push(new URL(r.url()).pathname))
  await page.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  const cdp=await page.context().newCDPSession(page)
  const tombol=key=>page.locator('#ukur [data-'+key+']')
  const hasil=()=>page.locator('#ukur textarea').inputValue()
  const mulai=async()=>{
    await tombol('buka').tap()
    await tombol('mulai').tap()
  }
  await page.goto(base+'#/latihan/JA1-S3-02-01')
  await page.waitForSelector('#problems')
  assert.ok(!requests.some(u=>u==='/performa.mjs'||u.includes('/mesin/')||u.endsWith('/papan-3d.mjs')||u.endsWith('/paket.json')))
  assert.equal(await page.locator('#ukur').count(),0)

  const tujuan='?ukur=1#/petualangan/0/1'
  await page.goto(base+tujuan)
  const buka=()=>page.locator('.pt-tirai .pt-utama').tap()
  const kanvas=page.locator('.pt-kanvas')
  await buka()
  await page.locator('.pt-kartu').waitFor()
  assert.equal(await page.evaluate(()=>typeof window.petualangan?.M),'undefined')
  console.log('Chrome',browser.version(),await kanvas.evaluate(c=>{
    const gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'GPU tidak diketahui'
  }))
  const geser=async arah=>{
    for(let i=0;i<=8;i++){
      const x=195+arah*(i-4)*14
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y:240}]})
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  for(let i=0;i<8;i++){
    const lanjut=page.locator('.pt-tombol [data-aksi=lanjut]:visible,.pt-tombol [data-aksi=jalan]:visible')
    if(await lanjut.count())await lanjut.first().tap()
    await page.waitForTimeout(600)
  }
  await geser(1)
  console.log('E01 · mode',await page.locator('.pt-kartu').getAttribute('data-mode'))
  await mulai()
  let arah=1
  const batas=Date.now()+85000
  while(await tombol('buka').isVisible()){
    assert.ok(Date.now()<batas,'Pengukuran tidak berakhir')
    await geser(arah*=-1)
    await page.waitForTimeout(450)
  }
  const teks=await hasil()
  console.log(teks)
  assert.match(teks,/^Selesai · 60/)
  for(const label of ['Antar-frame UI','Antar-gambar 3D','Lepas → UI','Lepas → gambar','Draw calls'])
    assert.match(teks,new RegExp(label+' p95 [0-9]'))
  await tombol('tutup').tap()

  for(const [width,height] of [[844,390],[390,844]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(lebar=>document.querySelector('.pt-kanvas').clientWidth===lebar,width)
    await page.waitForTimeout(400)
  }
  await mulai()
  // Chromium headless tetap menandai tab sebagai terlihat. Simulasikan sinyal tab tersembunyi.
  const sembunyikan=hidden=>page.evaluate(hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{configurable:true,value:true})
    else delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  },hidden)
  await sembunyikan(true)
  await page.waitForTimeout(600)
  await sembunyikan(false)
  await page.waitForTimeout(200)
  await kanvas.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.locator('[data-aksi=pulih]').waitFor()
  assert.match(await hasil(),/^WebGL putus/)
  assert.match(await hasil(),/1 jeda/)
  await tombol('tutup').tap()
  await page.locator('[data-aksi=pulih]').tap()
  await page.locator('.pt-kartu').waitFor()
  const keluar=async()=>{
    const lama=await kanvas.evaluateHandle(c=>{
      window.kanvasLama??=[]
      window.kanvasLama.push(new WeakRef(c))
      return c.getContext('webgl2')
    })
    await page.evaluate(()=>{location.hash='#/'})
    await kanvas.waitFor({state:'detached'})
    assert.equal(await lama.evaluate(gl=>gl.isContextLost()),true)
    await lama.dispose()
  }
  await keluar()
  for(let i=1;i<=20;i++){
    await page.goto(base+tujuan)
    await buka()
    await page.locator('.pt-kartu').waitFor()
    await keluar()
    if(i%5===0){
      // Tunggu transisi tirai dan ukur setelah GC, di luar jendela pengukuran latensi.
      await page.waitForTimeout(900)
      await cdp.send('HeapProfiler.collectGarbage')
      assert.equal(await page.evaluate(()=>window.kanvasLama.filter(r=>r.deref()).length),0,'Kanvas E01 tertahan')
      const {usedSize}=await cdp.send('Runtime.getHeapUsage')
      const {nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters')
      console.log('Setelah GC',i,Math.round(usedSize/1048576*10)/10,'MiB, DOM',nodes,'listener',jsEventListeners)
      await tombol('buka').tap()
      const laporan=await hasil()
      console.log('E01',i,laporan.split('Kini ').at(-1).replaceAll('\n',' · '))
      assert.ok(laporan.includes((i+2)+' / '+(i+2)+' / 1'))
      assert.match(laporan,/rotasi 2/)
      await tombol('tutup').tap()
    }
  }

  await page.evaluate(async()=>{
    const {openRecords,labIds}=await import('/jalur/progres.mjs')
    const records=openRecords(localStorage)
    for(const id of labIds(4))records.save(id,{},true)
    location.hash='#/jelajah/F4'
  })
  await page.locator('.fn-mini[hidden]').waitFor({state:'attached'})
  await page.getByRole('button',{name:'Mulai misi',exact:true}).tap()
  await mulai()
  await page.locator('[data-fn-tekan=gas]').tap()
  await page.waitForTimeout(1400)
  await page.getByRole('button',{name:'Ⅱ Jeda',exact:true}).tap()
  await page.waitForTimeout(200)
  await tombol('buka').tap()
  const ringkas=await hasil()
  console.log('F4',ringkas)
  assert.match(ringkas,/Antar-gambar 3D p95 [0-9]/)
  assert.match(ringkas,/Lepas → UI p95 [0-9]/)
  assert.match(ringkas,/Lepas → gambar p95 [0-9]/)
  assert.match(ringkas,/23 \/ 22 \/ 1/)
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server.close()
}
