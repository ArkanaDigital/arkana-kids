// Potret koleksi dari model 3D yang sama dengan mainannya: npm run potret:bonus [id…]. Dengan --lembar=<berkas> menulis satu lembar periksa.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createAppServer} from '../server/index.mjs'
import {urutMainan} from '../web/bonus/daftar.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const arg=process.argv.slice(2),lembar=arg.find(a=>a.startsWith('--lembar='))?.slice(9),pilih=arg.filter(a=>!a.startsWith('--')),saat=Number(arg.find(a=>a.startsWith('--saat='))?.slice(7)||0),varian=Number(arg.find(a=>a.startsWith('--warna='))?.slice(8)||0)
const daftar=pilih.length?pilih:urutMainan,tujuan=new URL('../web/bonus/potret/',import.meta.url)
mkdirSync(tujuan,{recursive:true})
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await playwright.chromium.launch(),hasil={},antre=[...daftar],galat=[]
await Promise.all([0,1,2].map(async()=>{
  const page=await browser.newPage({viewport:{width:300,height:300},serviceWorkers:'block'})
  page.on('pageerror',e=>galat.push(e.message))
  await page.goto('http://127.0.0.1:'+server.address().port+'/?uji&mutu=sedang')
  await page.evaluate(async()=>{
    const {dunia}=await import('/bonus/dunia.mjs')
    const c=document.createElement('canvas')
    c.style.cssText='position:fixed;inset:0;width:300px;height:300px;z-index:999'
    document.body.append(c)
    const D=dunia(c,{tokoh:false,latar:false,titik:[[-.7,0,.5],[.7,0,.5],[-.7,1.35,-.4],[.7,1.35,-.4]],angkat:20,longgar:1.02})
    const {tabung}=await import('/petualangan/mesin/bentuk.mjs')
    D.rakit(r=>r.pasang('mainan',tabung(3,3,.1,{sisi:60}),{y:-.1,warna:'#bfe3c0'}),{})
    D.ukur()
    globalThis.potret=async(id,saat,warna)=>{
      const g=D.mainan(id,{warna});D.tambah(g)
      g.rotation.y=/masjid|rumah|mercusuar|kastel|jam|kue|bunga|bola|teropong|pelangi|bulan|perosotan|layangan|kitiran|kincir/.test(id)?-.22:-.45
      const k=D.kotak(g),mn=k.min,mx=k.max,l=Math.max(.42,(mx.x-mn.x)/2),t=Math.max(.62,mx.y)
      D.bingkai([[-l,0,.35],[l,0,.35],[-l,t,-.2],[l,t,-.2]],{longgar:saat?1.7:1.12},true)
      if(saat){g.userData.aksi();for(let i=0;i<saat*30;i++){D.M.maju(1/30,1/30);await Promise.resolve();if(i%15==0)await new Promise(r=>setTimeout(r))}}
      for(let i=0;i<4;i++){D.M.maju(.2,1/5);await new Promise(r=>setTimeout(r))}
      D.M.maju(0)
      const u=c.toDataURL('image/webp',.86)
      D.hapus(g)
      return u
    }
  })
  for(let id;(id=antre.shift());)hasil[id]=await page.evaluate(([id,s,w])=>potret(id,s,w),[id,saat,varian])
  await page.close()
}))
if(lembar){
  const page=await browser.newPage({viewport:{width:1280,height:1000}})
  await page.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat('+Math.min(8,daftar.length)+',160px);font:12px sans-serif;gap:0;width:max-content">'+daftar.map(id=>`<div style="position:relative"><img width=160 height=160 src="${hasil[id]}"><b style="position:absolute;left:4px;top:2px">${id}</b></div>`).join(''))
  await page.waitForTimeout(300)
  writeFileSync(lembar,await page.locator('body').screenshot())
}else for(const id of daftar)writeFileSync(new URL(id+'.webp',tujuan),Buffer.from(hasil[id].split(',')[1],'base64'))
await browser.close();server.close()
if(galat.length){console.error([...new Set(galat)].join('\n'));process.exitCode=1}
console.log(daftar.length+' potret')
