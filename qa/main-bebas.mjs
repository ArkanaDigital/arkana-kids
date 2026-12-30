// Satu profil menuntaskan 8 × 7 × 5 misi 3D menggunakan petunjuk layar.
// Aksi melalui tombol DOM. Drag dan sentuh langsung diperiksa di qa/bebas.mjs.
// Untuk 35 misi Pulau Kubus dan tautan balik ke lembar, jalankan qa/pulau.mjs.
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
  const base='http://127.0.0.1:'+server.address().port+'/?uji&mutu=kilat&arah=0&henti'
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'id-ID',serviceWorkers:'block',hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false})))
  for(const game of ['laut','angkasa','pasar','kereta','ingatan','kastel','timbang','pola']){
    let aksi=0
    for(let g=0;g<=6;g++)for(let n=1;n<=5;n++){
      const route='#/main/'+game+'/'+g+'/'+n,label=game+'-'+g+'-'+n
      await p.goto(base+route)
      await p.waitForFunction(path=>document.querySelector('#arcade[data-dunia=siap] [aria-current=step]')?.hash===path,route)
      const hasil=await p.evaluate(game=>{
        const $=q=>document.querySelector(q),ketuk=q=>$(q).click()
        const canvas=$('.arc-dunia')
        const ok=()=>$('#score').classList.contains('win')
        if(ok())throw Error('Misi sudah selesai saat dibuka')
        let jumlah=0
        while(!ok()&&jumlah<60){
          for(let i=0;i<3;i++)ketuk('.arc-hint')
          const dari=$('.show-from:enabled'),ke=$('.show-to:enabled')
          const b=game==='laut'?ke:dari||ke
          if(!b)throw Error('Petunjuk tidak menunjukkan benda · '+location.hash)
          b.click()
          jumlah++
          globalThis.panggung.maju(.35)
        }
        if(!ok())throw Error('Belum selesai · '+location.hash)
        ketuk('.mode')
        if($('.stage').dataset.mode!=='2d')throw Error('Mode 2D gagal')
        ketuk('.mode')
        if($('.stage').dataset.mode!=='3d'||canvas!==$('.arc-dunia'))throw Error('Kanvas berubah')
        return {jumlah,ke:$('.arc-next').hash,bintang:$('[aria-current=step]').classList.contains('earned')}
      },game)
      assert.ok(hasil.bintang,label)
      assert.equal(hasil.ke,n===5?'#/arena/'+g:'#/main/'+game+'/'+g+'/'+(n+1),label)
      assert.deepEqual(errors,[],label)
      aksi+=hasil.jumlah
    }
    console.log(game,'35 misi lulus ·',aksi,'aksi')
  }
  await p.reload()
  const bintang=await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('arkana.ja1.arena.v1'))).filter(m=>m.star).length)
  assert.equal(bintang,280)
  console.log(bintang,'bintang Main bebas tersimpan sesudah muat ulang')
}finally{
  await browser.close()
  server.close()
}
