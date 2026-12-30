// node qa/lintas.mjs — E01 sampai E42 pada satu profil Chromium tanpa kunci pendamping.
// Tambahkan argumen "ulang" untuk memainkan kedua varian melalui tombol Main dengan angka lain.
// Waktu simulasi dan penyelesai naskah. CHROMIUM_PATH boleh menunjuk Chrome lokal.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import buku from '../web/buku.json' with {type:'json'}

const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const ulang=process.argv.includes('ulang')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:process.env.FINAL_GPU==='metal'?['--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})

// Nilai sintetis untuk menguji urutan episode. Tidak perlu menyalin jawaban ke browser.
const sheets={}
for(const s of Object.values(buku.worksheets)){
  const total=s.questions.length,results=Object.fromEntries(s.questions.map(q=>[q.id,true]))
  sheets[s.id]={answers:{},results,done:true,score:total,current:total-1,revisi:1,final:{benar:total,total,revisi:1}}
}

// Berjalan di halaman. Tekan tombol cerita dan kirim gerakan yang sah ke dunia yang sedang dimainkan.
async function main(){
  const p=window.petualangan,M=p.M,$=s=>document.querySelector(s)
  M.berhenti()
  // Satu langkah memajukan waktu simulasi 0,1 detik.
  const majukan=async n=>{
    for(let i=0;i<n;i++){
      M.detak(.0333);M.detak(.0333);M.detak(.0334)
      await Promise.resolve()
      if(i%10===0)await new Promise(r=>setTimeout(r,0))
    }
  }
  let gerakan=0
  for(let i=0;i<400;i++){
    if($('.pt-panel-akhir')){
      const e=p.simpanan.episode(p.id)
      return {gerakan,ke:$('.pt-panel-akhir a.pt-utama')?.getAttribute('href'),tamat:e?.tamat,dibuka:e?.dibuka}
    }
    const c=p.cerita,k=$('.pt-kartu'),mode=k.hidden?null:k.dataset.mode
    const panel=$('.pt-panel [data-t=lanjut]'),lanjut=$('.pt-tombol [data-aksi=lanjut]'),jalan=$('.pt-tombol [data-aksi=jalan]')
    if(panel){panel.click();await majukan(6)}
    else if(mode==='cerita'&&lanjut){lanjut.click();await majukan(12)}
    else if(mode==='jelajah'&&jalan){jalan.click();await majukan(65)}
    else if(mode==='coba'&&c.main&&!c.main.beres){
      const aksi=p.soal(c.main.keadaan)
      if(!aksi)throw Error(p.id+' kehabisan gerakan di langkah '+c.langkah)
      c.babak.kirim(aksi)
      gerakan++
      await majukan(15)
    }else await majukan(9)
  }
  throw Error(p.id+' berhenti di langkah '+p.cerita.langkah)
}

try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const asal='http://127.0.0.1:'+server.address().port+'/?uji&mutu=kilat&arah=0&varian='+(ulang?0:1)+'&henti#/'
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'id-ID',serviceWorkers:'block'})
  const galat=[]
  page.on('pageerror',e=>galat.push(e.message))
  await page.addInitScript(sheets=>{
    localStorage.setItem('arkana.ja1.progress.v1',JSON.stringify({sheets,versiNilai:1,grade:0}))
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({effects:false,teacher:false}))
  },sheets)
  const mulai=async n=>{
    const id='E'+String(n).padStart(2,'0')
    await page.locator('.pt-tirai [data-aksi=mulai]').tap()
    await page.waitForFunction(id=>window.petualangan?.id===id,id)
    return id
  }
  await page.goto(asal+'latihan/'+buku.levels[0].chapters[0].worksheets[9])
  await page.locator('#gate a.open').tap()
  let id=await mulai(1)
  for(let n=1;n<=42;n++){
    if(ulang){
      assert.equal(await page.evaluate(()=>petualangan.cerita.titik.varian),0)
      const awal=await page.evaluate(main)
      assert.ok(awal.gerakan>0&&awal.tamat&&awal.dibuka,id)
      await page.locator('.pt-panel-akhir [data-t=lagi]').tap()
      await page.waitForFunction(id=>window.petualangan?.id===id&&petualangan.cerita?.titik.varian===1,id)
    }
    const hasil=await page.evaluate(main)
    assert.ok(hasil.gerakan>0&&hasil.tamat&&hasil.dibuka,id)
    assert.equal(hasil.ke,n===42?'#/arena/6':'#/petualangan/'+Math.floor(n/6)+'/'+(n%6+1),id)
    // Pegang hanya konteks yang sedang ditinggalkan, sampai dunia berikutnya dibuka.
    const lama=await page.evaluateHandle(()=>window.petualangan.M.renderer.getContext())
    try{
      assert.equal(await lama.evaluate(gl=>gl.isContextLost()),false,id+' kehilangan WebGL saat bermain')
      await page.locator('.pt-panel-akhir a.pt-utama').tap()
      const berikut=n<42?await mulai(n+1):await page.locator('.peta').waitFor()
      assert.equal(await lama.evaluate(gl=>gl.isContextLost()),true,id+' belum melepas WebGL')
      assert.deepEqual(galat,[])
      console.log(id,'tamat',hasil.gerakan,'gerakan',hasil.ke,'WebGL dilepas')
      id=berikut
    }finally{await lama.dispose()}
  }
  const selesai=await page.evaluate(kali=>{
    const data=JSON.parse(localStorage.getItem('arkana.ja1.adventure.v1'))
    return Object.values(data.episode).filter(e=>e.tamat&&e.kali===kali).length
  },ulang?2:1)
  assert.equal(selesai,42)
  console.log('42 episode tamat',ulang?'dua kali':'sekali','dan tersimpan.')
}finally{
  await browser.close()
  server.close()
}
