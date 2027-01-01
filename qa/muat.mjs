// Bilah muat di jaringan lambat: tampil, maju mengikuti berkas, tidak pernah mundur, lalu hilang saat isinya siap.
//   node qa/muat.mjs [pertama layar meja cepat gagal] [--foto=<folder>]
import {createRequire} from 'node:module'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createAppServer} from '../server/index.mjs'
const {chromium}=createRequire(import.meta.url)('playwright'),server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1');await once(server,'listening')
const asal='http://127.0.0.1:'+server.address().port,arg=process.argv.slice(2),foto=arg.find(a=>a.startsWith('--foto='))?.slice(7),browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
async function buka({lambat=true,l=390,t=844,polos=false}={}){
  const c=await browser.newContext({viewport:{width:l,height:t},serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000)
  p.salah=[];p.on('pageerror',e=>p.salah.push(e.message));p.on('console',m=>/preload/.test(m.text())&&p.salah.push(m.text()))
  await p.addInitScript(polos=>{
    if(polos)localStorage.setItem('arkana.ja1.faces.v1','off')
    // Rekam bilah di tiap gambar: letaknya, teksnya, dan apakah sedang terlihat.
    window.jejak=[]
    const catat=()=>{
      const b=document.querySelector('.muat'),w=b?.closest('.muat-tunggu,.pt-tirai')
      if(b?.offsetParent!==null&&b&&Number(getComputedStyle(w).opacity)>.5)jejak.push([Math.round(performance.now()),Number(b.style.getPropertyValue('--p'))||0,w.querySelector('[role=status]').textContent,document.documentElement.scrollWidth-innerWidth])
      requestAnimationFrame(catat)
    }
    requestAnimationFrame(catat)
  },polos)
  if(lambat){const d=await c.newCDPSession(p);await d.send('Network.enable');await d.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200*1024,uploadThroughput:90*1024})}
  return p
}
const periksa=async(p,nama,langkah=3)=>{
  const j=await p.evaluate(()=>jejak),n=j.map(x=>x[1])
  assert.ok(j.length>3,nama+' bilahnya tidak terlihat')
  assert.ok(n.every((x,i)=>!i||x>=n[i-1]-.05),nama+' mundur: '+[...new Set(n)])
  assert.ok(new Set(n).size>=langkah,nama+' tidak maju bertahap: '+[...new Set(n)])
  assert.ok(n.at(-1)<=100)
  assert.ok(j.every(x=>x[3]<=0),nama+' bergeser ke samping')
  assert.deepEqual(p.salah,[],nama)
  return `${nama} ${((j.at(-1)[0]-j[0][0])/1000).toFixed(1)} dtk ${new Set(n).size} langkah`
}
const jepret=async(p,nama)=>{if(foto)await p.screenshot({path:foto+'/muat-'+nama+'.png'})}
const uji={
  async pertama(){
    const hasil=[]
    for(const [nama,hash,siap,opsi] of [['beranda','#/','[data-grade]',{}],['beranda laptop','#/','[data-grade]',{l:1366,t:768,polos:true}],['beranda kecil','#/','[data-grade]',{l:320,t:568}],['tautan langsung','#/jelajah/A0','.bn:not(:has(.bn-tunggu))',{}]]){
      const p=await buka(opsi),t=Date.now()
      await p.goto(asal+'/?uji&mutu=kilat'+hash,{waitUntil:'commit'})
      await p.waitForFunction(()=>jejak.some(x=>x[1]>25));await jepret(p,nama.replace(' ','-'))
      await p.waitForSelector(siap);hasil.push(await periksa(p,nama)+` (siap ${((Date.now()-t)/1000).toFixed(1)})`)
      await p.context().close()
    }
    return hasil.join(', ')
  },
  async layar(){
    const p=await buka(),hasil=[]
    await p.goto(asal+'/?uji&mutu=kilat#/');await p.waitForSelector('[data-grade]')
    for(const [nama,hash,siap] of [['peta','#/peta/0','.pk-heli'],['arena','#/arena/0','.lobby'],['episode','#/petualangan/0/1','.pt-muat-tombol button'],['halaman','#/halaman','.bn:not(:has(.bn-tunggu))'],['kubus','#/pulau/0/1','#cube-prompt'],['ipa','#/jelajah/S0-B','.jl-tiga[data-siap]'],['bahasa','#/jelajah/B0-K','.bn:not(:has(.bn-tunggu))']]){
      await p.evaluate(h=>{jejak.length=0;location.hash=h},hash)
      const tampil=await p.waitForFunction(()=>jejak.length>2,null,{timeout:4000}).then(()=>1,()=>0)
      if(tampil)await jepret(p,nama)
      await p.waitForSelector(siap)
      // Arena dan beberapa layar kecil bisa siap sebelum 0,3 detik. Yang tampil wajib maju dengan benar.
      hasil.push(tampil?await periksa(p,nama,1):nama+' langsung siap')
      assert.equal(await p.locator('.muat-tunggu').count(),0,nama+' layar tunggu tertinggal')
    }
    await p.context().close();return hasil.join(', ')
  },
  async meja(){
    // Tombolnya sudah bisa dipakai, tetapi meja 3D di atasnya masih diunduh. Bilahnya menunggu di sana sampai mejanya tampil.
    const hasil=[]
    for(const [nama,hash,opsi] of [['meja ipa','#/jelajah/S0-B',{}],['meja ipa laptop','#/jelajah/S4-F',{l:1366,t:768}],['meja ipa kecil','#/jelajah/S3-K',{l:320,t:568}],['meja ipa rebah','#/jelajah/S1-E',{l:568,t:320}],['meja bengkel','#/jelajah/T0',{}]]){
      const p=await buka(opsi)
      await p.goto(asal+'/?uji&mutu=kilat#/');await p.waitForSelector('[data-grade]')
      await p.evaluate(h=>{jejak.length=0;location.hash=h},hash);await p.waitForSelector('#ruang-jalur.tiga button');await p.waitForTimeout(600)
      const letak=await p.evaluate(()=>{
        const k=q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r&&[r.left,r.top,r.right,r.bottom].map(Math.round)}
        return {siap:!!document.querySelector('.jl-tiga[data-siap]'),bilah:k('.jl-tunggu .muat'),teks:k('.jl-tunggu p'),atas:k('.jl-head'),suara:document.querySelector('.jl-audio')?.offsetParent?k('.jl-audio'):null,kartu:k('#ruang-jalur'),rebah:innerWidth>innerHeight}
      })
      assert.ok(!letak.siap&&letak.bilah,nama+' belum punya bilah saat mejanya diunduh')
      for(const [l,a,r,b] of [letak.bilah,letak.teks]){
        assert.ok(a>=letak.atas[3]&&(!letak.suara||a>=letak.suara[3]),nama+' tertutup kepala layar '+JSON.stringify(letak))
        assert.ok(l>=0&&(letak.rebah?r<=letak.kartu[0]:b<=letak.kartu[1]),nama+' tertutup kartu '+JSON.stringify(letak))
      }
      await jepret(p,nama.replaceAll(' ','-'))
      await p.waitForSelector('.jl-tiga[data-siap]')
      assert.equal(await p.locator('.muat').count(),0,nama+' bilah tertinggal')
      hasil.push(await periksa(p,nama));await p.context().close()
    }
    // Meja yang gagal diunduh kembali ke gambar datar, tanpa bilah yang menunggu selamanya.
    const p=await buka({lambat:false});await p.route('**/jalur/alat-ipa.mjs',async r=>{await new Promise(ok=>setTimeout(ok,900));await r.abort()})
    await p.goto(asal+'/?uji&mutu=kilat#/jelajah/S0-B');await p.waitForSelector('.jl-tunggu .muat');await p.waitForSelector('#ruang-jalur:not(.tiga) button')
    assert.equal(await p.locator('.muat').count(),0,'bilah tertinggal setelah meja gagal')
    await p.context().close();return hasil.join(', ')+', gagal kembali ke gambar datar'
  },
  async cepat(){
    const p=await buka({lambat:false});await p.goto(asal+'/?uji&mutu=kilat#/');await p.waitForSelector('[data-grade]')
    await p.evaluate(()=>{jejak.length=0;location.hash='#/peta/0'});await p.waitForSelector('.pk-heli')
    assert.equal(await p.evaluate(()=>jejak.length),0,'yang cepat terbuka tidak berkedip')
    await p.context().close();return 'peta terbuka tanpa kedipan bilah'
  },
  async gagal(){
    const p=await buka({lambat:false});await p.route('**/suara.mjs',async r=>{await new Promise(ok=>setTimeout(ok,600));await r.abort()})
    await p.goto(asal+'/#/',{waitUntil:'commit'});await p.getByRole('button',{name:'Coba lagi'}).waitFor();assert.equal(await p.locator('.muat').count(),0)
    await p.unroute('**/suara.mjs');await p.getByRole('button',{name:'Coba lagi'}).click();await p.waitForSelector('[data-grade]')
    await p.context().close();return 'unduhan putus menawarkan Coba lagi, lalu terbuka'
  }
}
const pilih=arg.filter(a=>uji[a])
try{for(const n of pilih.length?pilih:Object.keys(uji)){const t=Date.now();console.log('ok',n,'·',await uji[n](),'·',Math.round((Date.now()-t)/1000)+' dtk')}}
finally{await browser.close();server.close()}
