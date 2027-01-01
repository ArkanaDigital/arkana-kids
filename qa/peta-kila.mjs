// Peta Kila di browser sungguhan: tata letak empat ukuran, terbang ke pulau lalu main, lampu baru, saringan, luring.
//   node qa/peta-kila.mjs [tata alur saring lambat luring]   --foto=<folder> menyimpan tangkapan layar
import assert from 'node:assert/strict'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const asal='http://127.0.0.1:'+server.address().port,browser=await playwright.chromium.launch(),arg=process.argv.slice(2)
const foto=arg.find(a=>a.startsWith('--foto='))?.slice(7),pilih=arg.filter(a=>!a.startsWith('--'))
const pulau=['math','tualang','main','ipa','tauhid','bahasa','halaman'],rekam={v:1,state:{},done:true,variant:0}
const separuh={'arkana.hadiah.v1':{v:1,dibuka:4,pintu:['cuci','C01'],letak:[]},
  'arkana.ja1.arena.v1':{'laut-4-1':{star:true,moves:['a']},...Object.fromEntries([1,2,3,4,5].map(n=>['pola-4-'+n,{star:true}]))},
  ...Object.fromEntries(['A4','N4','H4','I4','S4-K'].map(id=>['arkana.jalur.v1.'+id,rekam])),
  'arkana.peta.v1':{v:1,mode:'peta',kali:1,lihat:['A4','N4','I4','S4-K','pola-4','cuci','C01']}}

async function buka(hash,{l=390,t=844,isi={},luring=false,diam=false}={}){
  const context=await browser.newContext({viewport:{width:l,height:t},hasTouch:l<1000,serviceWorkers:luring?'allow':'block',reducedMotion:diam?'reduce':'no-preference'})
  await context.addInitScript(s=>{for(const [k,v] of Object.entries(s))if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))},isi)
  const page=await context.newPage(),salah=[]
  page.on('pageerror',e=>salah.push(e.message))
  page.on('response',r=>{if(r.status()===404)salah.push('404 '+r.url())})
  await page.goto(asal+'/?uji&mutu=kilat'+hash)
  return Object.assign(page,{salah})
}
const potret=(page,nama)=>foto&&page.screenshot({path:foto+'/'+nama+'.png'})
const muat=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1)
const kotak=(page,s)=>page.locator(s).evaluateAll(a=>a.filter(b=>b.checkVisibility()).map(b=>{const r=b.getBoundingClientRect();return {nama:b.dataset.pulau||b.textContent.trim().slice(0,30),x:r.x,y:r.y,k:r.right,b:r.bottom,l:r.width,t:r.height}}))
const tindih=(a,b)=>Math.max(0,Math.min(a.k,b.k)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.y,b.y))

const bagian={
  async tata(){
    const layar=[[320,568],[390,844],[844,390],[1366,768]]
    await Promise.all([layar.slice(0,2),layar.slice(2)].map(async bagi=>{
      for(const [l,t] of bagi){
        const n=l+'×'+t,page=await buka('#/peta/4',{l,t,isi:separuh,diam:true})
        await page.waitForSelector('.pk-heli');await page.waitForFunction(()=>document.querySelector('.pk-gambar').naturalWidth>0)
        await page.waitForTimeout(500);await potret(page,'peta-'+l)
        assert.ok(await muat(page),n+' tidak perlu digulir')
        const p=await kotak(page,'.pk-pulau'),papan=await kotak(page,'.pk-papan'),kata=(await kotak(page,'.pk-kata'))[0],atas=(await kotak(page,'.pk-atas'))[0]
        assert.deepEqual(p.map(a=>a.nama).sort(),[...pulau].sort(),n)
        for(const a of [...p,...papan])assert.ok(a.x>=-1&&a.k<=l+1&&a.y>=atas.b-1&&a.b<=t+1&&!tindih(a,kata),`${n} ${a.nama} terlihat utuh`)
        for(const a of p)assert.ok(a.l>=64&&a.t>=64,`${n} ${a.nama} cukup besar: ${a.l.toFixed()}×${a.t.toFixed()}`)
        papan.forEach((a,i)=>papan.slice(i+1).forEach(b=>assert.equal(tindih(a,b),0,`${n} papan ${a.nama} dan ${b.nama}`)))
        // Titik tengah pulau tidak tertutup pulau lain.
        for(const a of p)assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('.pk-pulau')?.dataset.pulau,[(a.x+a.k)/2,(a.y+a.b)/2]),a.nama,n)
        for(const s of ['.pk-kelas a','.pk-mode a'])for(const a of await kotak(page,s))assert.ok(a.l>=34&&a.t>=36,`${n} ${s} ${a.nama} ${a.l}×${a.t}`)
        await page.click('[data-pulau=halaman]');await page.waitForSelector('.pk-lembar .pk-kartu')
        await page.waitForTimeout(400);await potret(page,'lembar-'+l)
        const kartu=await kotak(page,'.pk-lembar .pk-kartu'),lembar=(await kotak(page,'.pk-lembar'))[0]
        assert.ok(kartu.length>=2&&lembar.x>=0&&lembar.k<=l&&lembar.b<=t+1,n+' kartu')
        for(const a of await kotak(page,'.pk-lembar :is(button,footer a)'))assert.ok(a.x>=lembar.x&&a.k<=lembar.k&&a.b<=lembar.b&&a.l>=40&&a.t>=40,`${n} tombol ${a.nama} ${a.l}×${a.t}`)
        for(const a of kartu)assert.ok(a.x>=lembar.x&&a.k<=lembar.k+1&&a.b<=lembar.b+1&&a.l>=96&&a.t>=96,`${n} kartu ${a.nama} ${a.l}×${a.t}`)
        await page.keyboard.press('Escape');await page.waitForSelector('.pk-lembar',{state:'detached'})
        if(foto)for(const id of ['math','main','tauhid','bahasa']){await page.click(`[data-pulau=${id}]`);await page.waitForSelector('.pk-lembar .pk-kartu');await page.waitForTimeout(300);await potret(page,id+'-'+l);await page.keyboard.press('Escape')}
        await page.click('.pk-mode [data-ke=daftar]');await page.waitForSelector('.pk-larik .pk-kartu')
        await page.waitForTimeout(250);await potret(page,'daftar-'+l)
        assert.ok(await muat(page),n+' daftar tidak perlu digulir')
        const baris=await kotak(page,'.pk-larik .pk-kartu'),bar=(await kotak(page,'.pager'))[0]
        assert.ok(baris.length>=4&&baris.every(a=>a.t>=60&&a.b<=bar.y+1&&a.k<=l),`${n} daftar ${baris.length} kartu`)
        await page.goto(asal+'/?uji#/kemajuan');await page.waitForSelector('.pk-baris')
        assert.match(page.url(),/#\/peta\/semua$/,'alamat lama tetap jalan')
        await page.waitForTimeout(250);await potret(page,'semua-'+l)
        assert.ok(await muat(page),n+' semua kelas tidak perlu digulir')
        for(const a of await kotak(page,'.pk-baris'))assert.ok(a.t>=43.5,`${n} baris ${a.nama} ${a.t}`)
        assert.deepEqual(page.salah,[],n);await page.context().close()
      }
    }))
    return '4 ukuran, 7 pulau, tanpa gulir dan tanpa tumpang tindih'
  },
  async alur(){
    const page=await buka('#/peta/4',{isi:separuh})
    // H4 baru selesai: lampunya menyala sekali. Kunjungan berikutnya sudah diam.
    await page.waitForSelector('[data-id=H4].menyala')
    assert.equal(await page.locator('.menyala').count(),1)
    assert.equal(await page.locator('[data-pulau=tauhid][data-penuh]').count(),1)
    assert.match(await page.locator('.pk-kata p').textContent(),/Laut Bintang/,'yang sedang dimainkan didahulukan')
    await page.waitForSelector('.padam',{state:'detached'})
    await page.evaluate(()=>{location.hash='#/'});await page.waitForSelector('.home, .stage, .levels, [data-grade]')
    await page.evaluate(()=>{location.hash='#/peta'});await page.waitForSelector('.pk-heli');await page.waitForTimeout(1500)
    assert.equal(await page.locator('.menyala,.padam').count(),0,'lampu lama tidak diumumkan lagi')
    assert.match(await page.locator('.pk-kata p').textContent(),/Matematika/,'lalu bergiliran ke pulau yang belum pernah dikunjungi')
    // Gembok menjelaskan syaratnya dan membuka langkah berikutnya.
    await page.click('[data-pulau=tualang]');await page.click('.pk-lembar [data-status=terkunci]')
    assert.match(await page.locator('.pk-alasan p').textContent(),/10 lembar/)
    await page.click('.pk-alasan .btn');await page.waitForFunction(()=>location.hash.startsWith('#/latihan')||location.hash.startsWith('#/lembar')||document.body.dataset.view==='task')
    await page.goBack();await page.waitForSelector('.pk-heli')
    // Pulau → kartu → permainan benar-benar terbuka.
    await page.click('[data-pulau=ipa]');await page.click('.pk-lembar .pk-kartu[data-status=belum]')
    await page.waitForFunction(()=>document.body.dataset.view!=='kila'&&document.querySelector('#utama canvas'),null,{timeout:40000})
    await page.goBack();await page.waitForSelector('.pk-heli')
    await page.click('[data-pulau=halaman]');await page.click('.pk-lembar .pk-kartu[data-status=selesai]')
    await page.waitForFunction(()=>document.querySelector('.bn canvas'),null,{timeout:40000})
    await page.goBack();await page.waitForSelector('.pk-heli')
    await page.keyboard.press('Tab')
    assert.deepEqual(page.salah,[]);await page.context().close()
    return 'lampu baru sekali, gembok, pulau ke permainan, kembali'
  },
  async saring(){
    const page=await buka('#/peta/4',{isi:{...separuh,'arkana.peta.v1':{...separuh['arkana.peta.v1'],mode:'daftar'}}})
    await page.waitForSelector('.pk-larik .pk-kartu')
    const angka=k=>page.locator(`[data-saring=${k}] b`).textContent().then(Number)
    let total=0
    for(const k of ['selesai','sedang','belum','terkunci']){
      const n=await angka(k);total+=n
      await page.click(`[data-saring=${k}]`)
      assert.deepEqual(await page.locator('.pk-larik .pk-kartu').evaluateAll(a=>[a.length,[...new Set(a.map(x=>x.dataset.status))].join()]),[n,k],k)
    }
    assert.equal(total,await angka('semua'))
    // Kelas lain memakai mode yang sama, dan mode itu diingat setelah dimuat ulang.
    await page.click('.pk-kelas a[href="#/peta/0"]');await page.waitForSelector('.pk-kelas [aria-current][href="#/peta/0"]');await page.waitForSelector('.pk-larik .pk-kartu')
    await page.click('[data-saring=selesai]')
    assert.ok(await page.locator('.pk-kartu').evaluateAll(a=>a.every(x=>['cuci','C01'].includes(x.dataset.id))),'TK B hanya punya lampu Halaman')
    await page.reload();await page.waitForSelector('.pk-larik .pk-kartu')
    assert.match(page.url(),/peta\/0$/)
    await page.click('.pk-mode [data-ke=peta]');await page.waitForSelector('.pk-heli')
    assert.deepEqual(page.salah,[]);await page.context().close()
    return 'jumlah tiap keadaan cocok, mode dan kelas diingat'
  },
  async lambat(){
    // Internet lambat: pulau, awan dan nama tampil sekaligus, tidak ada laut kosong.
    const coba=async(l,t,urus)=>{
      const page=await buka('#/',{l,t}),minta=[]
      await page.waitForSelector('[data-grade]')
      await page.route(/assets\/peta(-tegak)?\.webp/,r=>{minta.push(r.request().url().split('/').pop());return urus(r)})
      const mulai=Date.now();await page.click('#progress-link');await page.waitForSelector('.pk-pulau')
      const hasil=[Date.now()-mulai,await page.evaluate(()=>{const f=document.querySelector('.pk-gambar');return f.complete&&f.naturalWidth>0}),minta]
      await page.click('[data-pulau=ipa]');await page.waitForSelector('.pk-lembar .pk-kartu')
      await page.context().close();return hasil
    }
    const tunda=async r=>{await new Promise(ok=>setTimeout(ok,1500));await r.continue()}
    for(const [l,t,f] of [[390,844,'peta-tegak.webp'],[320,568,'peta-tegak.webp'],[768,1024,'peta-tegak.webp'],[844,390,'peta.webp'],[1366,768,'peta.webp']]){
      const [ms,siap,minta]=await coba(l,t,tunda)
      assert.ok(siap&&ms>=1400,`${l}×${t} gambar ${siap} ${ms} ms`);assert.deepEqual(minta,[f],`${l}×${t} hanya mengunduh satu gambar`)
    }
    const [putus,ada]=await coba(390,844,r=>r.abort());assert.ok(!ada&&putus<3000,'gambar gagal tidak menahan peta')
    const [macet]=await coba(390,844,()=>{});assert.ok(macet>=3900&&macet<6500,`gambar macet: ${macet} ms`)
    return 'tampil sekaligus, dan gambar yang gagal tidak menahan peta'
  },
  async luring(){
    const page=await buka('#/',{luring:true,isi:separuh})
    await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:45000})
    await page.context().setOffline(true);await page.reload()
    await page.waitForSelector('#progress-link');await page.click('#progress-link');await page.waitForSelector('.pk-heli')
    await page.waitForFunction(()=>document.querySelector('.pk-gambar').naturalWidth>0)
    const suara=await page.evaluate(()=>fetch('/assets/voices/peta-tauhid.mp3').then(r=>r.ok))
    assert.ok(suara,'suara pulau tersimpan')
    await page.click('[data-pulau=tauhid]');await page.waitForSelector('.pk-lembar .pk-kartu');await page.waitForTimeout(500)
    await potret(page,'luring')
    assert.equal(await page.locator('.pk-foto:not(.kosong) img').evaluateAll(a=>a.filter(i=>i.complete&&!i.naturalWidth).length),0,'gambar yang belum terunduh tidak tampil rusak')
    assert.deepEqual(page.salah,[]);await page.context().close()
    // Naik dari versi lama: rekaman yang sudah diunduh dipertahankan, kode bonus yang berubah diambil ulang.
    const lama=await buka('#/',{luring:true})
    await lama.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:45000})
    await lama.goto(asal+'/manifest.webmanifest')
    await lama.evaluate(async()=>{
      for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()
      for(const n of await caches.keys())await caches.delete(n)
      const c=await caches.open('arkana-kids-ja1-v3.6.0')
      await c.put('/bonus/bonus.mjs',new Response('lama'));await c.put('/assets/voices/bonus-kado-kunci.mp3',new Response('rekaman'))
    })
    await lama.goto(asal+'/?uji#/peta');await lama.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:45000})
    const isi=await lama.evaluate(async()=>[await caches.has('arkana-kids-ja1-v3.6.0'),(await (await caches.match('/bonus/bonus.mjs')).text()).includes('catatMain'),await (await caches.match('/assets/voices/bonus-kado-kunci.mp3')).text()])
    assert.deepEqual(isi,[false,true,'rekaman']);await lama.context().close()
    return 'peta, gambar dan suaranya jalan tanpa internet, unduhan versi lama selamat'
  }
}
try{
  const mulai=Date.now()
  for(const n of pilih.length?pilih:Object.keys(bagian))console.log('ok',n,'·',await bagian[n](),'·',((Date.now()-mulai)/1000).toFixed()+' dtk')
}finally{await browser.close();server.close()}
