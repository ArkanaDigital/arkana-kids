// Potret kartu peta IPA dan Tauhid, diambil dari meja atau panggung 3D yang sama dengan kegiatannya: npm run potret:jalur
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createAppServer} from '../server/index.mjs'
import {lesson} from '../web/jalur/lab-model.mjs'
import {malam,units} from '../web/jalur/lab-data.mjs'
import {awal} from '../web/jalur/bengkel-model.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
const tujuan=new URL('../web/jalur/potret/',import.meta.url),pilih=process.argv.slice(2)
mkdirSync(tujuan,{recursive:true})
// Yang tampil hanya keadaan sebelum diuji, supaya kartunya tidak membocorkan hasil percobaan.
const isi=id=>{
  // Alat utama kelas ini: yang paling sering dipakai, bukan alat ulangan dari kelas sebelumnya.
  const uji=lesson(id,0).filter(x=>x.kind==='trial'),kali=t=>uji.filter(x=>x.tool===t.tool).length
  const t=uji.reduce((a,b)=>kali(b)>kali(a)?b:a)
  const petak=t.tap?t.knobs[0].slice(1).map((_,i)=>[i]):[t.start||t.goals[0]]
  return {id,tool:t.tool,petak,uji:['plant','life','supply','body'].includes(t.tool)}
}
const daftar=[...Object.keys(units).map(isi),...Array.from({length:7},(_,i)=>({id:'T'+i,s:awal('T'+i,0)}))].filter(x=>!pilih.length||pilih.includes(x.id))
const kelompok=Object.groupBy(daftar,x=>x.s?'T':x.id[3]+(malam.has(x.id)?'malam':''))
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await playwright.chromium.launch(),antre=Object.entries(kelompok)
await Promise.all([0,1,2].map(async()=>{
  for(let k;(k=antre.shift());){
    const page=await browser.newPage({viewport:{width:640,height:400},serviceWorkers:'block'})
    page.on('pageerror',e=>{throw e})
    await page.goto('http://127.0.0.1:'+server.address().port+'/?uji&mutu=hemat')
    await page.evaluate(async([pelajaran,malam])=>{
      const [{panggung},ipa,tauhid]=await Promise.all([import('/jalur/panggung.mjs'),import('/jalur/alat-ipa.mjs'),import('/jalur/alat-bengkel.mjs'),document.fonts.load('900 40px Nunito')])
      const c=document.createElement('canvas')
      c.style.cssText='position:fixed;inset:0;width:640px;height:400px;z-index:999'
      document.body.append(c)
      const P=panggung(c,{pelajaran,malam,potret:true})
      P.ukur()
      globalThis.potret=async x=>{
        P.atur(x.s?[tauhid.meja(x.s)]:x.petak.map(p=>({kunci:p.join(),w:ipa.alat[x.tool].w,uji:x.uji,bangun:K=>ipa.alat[x.tool].bangun(K,p,0,false)})),{langsung:true})
        for(let i=0;i<4;i++){P.M.maju(.3,1/5);await new Promise(r=>setTimeout(r))}
        P.M.maju(0)
        return c.toDataURL('image/webp',.82)
      }
    },[k[0][0],k[0].endsWith('malam')])
    for(const x of k[1])writeFileSync(new URL(x.id+'.webp',tujuan),Buffer.from((await page.evaluate(x=>potret(x),x)).split(',')[1],'base64'))
    await page.close()
  }
}))
// Game akhir dipotret dari dunianya sendiri, tanpa tombol dan tanpa wajah.
await Promise.all([4,5,6].map(async k=>{
  const id='F'+k
  if(pilih.length&&!pilih.includes(id))return
  const page=await browser.newPage({viewport:{width:1180,height:700},serviceWorkers:'block'})
  await page.addInitScript(k=>{
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
    for(const x of 'BFEK')localStorage.setItem('arkana.jalur.v1.S'+k+'-'+x,JSON.stringify({v:1,state:{},done:true,variant:0,result:{}}))
  },k)
  await page.goto('http://127.0.0.1:'+server.address().port+'/#/jelajah/'+id)
  await page.locator('[data-polos]').click()
  await page.locator('[data-fn-utama]').first().click({timeout:60000})
  await page.addStyleTag({content:'.fn-hud,.fn-input{display:none!important}'})
  await page.waitForTimeout(5000)
  const foto=(await page.locator('.fn-dunia').screenshot()).toString('base64')
  const url=await page.evaluate(async foto=>{
    const g=new Image()
    g.src='data:image/png;base64,'+foto
    await g.decode()
    const c=document.createElement('canvas'),s=Math.min(g.width/640,g.height/400)
    c.width=640;c.height=400
    c.getContext('2d').drawImage(g,(g.width-640*s)/2,(g.height-400*s)/2,640*s,400*s,0,0,640,400)
    return c.toDataURL('image/webp',.82)
  },foto)
  writeFileSync(new URL(id+'.webp',tujuan),Buffer.from(url.split(',')[1],'base64'))
}))
// Game Tauhid, Ibadah dan kisah dipotret dari panggungnya sendiri. Angkanya nomor langkah naskah yang panggungnya paling bercerita.
const saat={A0:47,N0:33,H0:8,A1:16,N1:26,H1:36,A2:14,N2:38,H2:30,A3:19,N3:8,H3:13,A4:9,N4:25,H4:18,A5:22,N5:29,H5:25,A6:22,N6:23,H6:41,I0:37,I1:20,I2:31,I3:46,I4:23,I5:38,I6:14}
const kisah=Object.keys(saat).filter(id=>!pilih.length||pilih.includes(id))
await Promise.all([0,1,2].map(async()=>{
  for(let id;(id=kisah.shift());){
    const page=await browser.newPage({viewport:{width:640,height:400},deviceScaleFactor:1.5,serviceWorkers:'block'})
    page.on('pageerror',e=>{throw e})
    await page.goto('http://127.0.0.1:'+server.address().port+'/?uji&mutu=sedang#/jelajah/'+id)
    await page.waitForFunction(()=>document.querySelector('.bn canvas')?.bonus?.game&&!document.querySelector('.bn-tunggu'),null,{timeout:60000})
    const url=await page.evaluate(async ([ke,tinggi])=>{
      const k=document.querySelector('.bn canvas'),{game,M,bingkai}=k.bonus
      game.jeda();game.susunSampai(ke)
      bingkai([[-1.9,0,1.3],[1.9,0,1.3],[-1.9,tinggi,-.8],[1.9,tinggi,-.8]],{},true)
      for(let i=0;i<8;i++){M.maju(.3,1/5);await new Promise(r=>setTimeout(r))}
      M.maju(0)
      const c=document.createElement('canvas')
      c.width=640;c.height=400
      c.getContext('2d').drawImage(k,0,0,640,400)
      return c.toDataURL('image/webp',.82)
    },[saat[id],{N0:2.6,A1:2.2,H1:2.2,N5:1.9,I1:1.9,I2:1.8}[id]||1.5])
    writeFileSync(new URL(id+'.webp',tujuan),Buffer.from(url.split(',')[1],'base64'))
    await page.close()
  }
}))
// Game Ruang, IPA lanjutan dan Lab Kila dipotret saat salah satu soalnya baru dibuka, dengan beberapa langkah sudah dikerjakan supaya bendanya tampak.
const mulai={R0:[0,0],R1:[2,3],R2:[2,3],R3:[5,2],R4:[1,0],R5:[0,0],R6:[6,0],L0:[5,0],L1:[0,3],L2:[0,0],L3:[6,0],L4:[3,0],L5:[4,1],L6:[8,1],X0:[0,3],Y0:[0,0],X1:[2,2],Y1:[1,2],X2:[0,1],Y2:[0,4],X3:[0,3],Y3:[0,1],X4:[2,1],Y4:[1,1],X5:[0,1],Y5:[1,2],X6:[0,1],Y6:[0,1]}
const karya=Object.keys(mulai).filter(id=>!pilih.length||pilih.includes(id))
await Promise.all([0,1,2].map(async()=>{
  for(let id;(id=karya.shift());){
    const [soal,maju]=mulai[id],page=await browser.newPage({viewport:{width:960,height:600},serviceWorkers:'block'})
    page.on('pageerror',e=>{throw e})
    await page.addInitScript(([id,soal])=>{localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}));localStorage.setItem('arkana.jalur.v1.'+id,JSON.stringify({v:1,state:{soal},done:false,variant:0}))},[id,soal])
    await page.goto('http://127.0.0.1:'+server.address().port+'/?uji&mutu=hemat#/jelajah/'+id)
    for(let n=0;n<=maju;n++){
      const l=await (await page.waitForFunction(()=>!document.querySelector('.bn-tunggu')&&(b=>(b?.game||b?.lab)?.langkah?.())(document.querySelector('.bn canvas')?.bonus),null,{timeout:60000})).jsonValue()
      if(n===maju)break
      if(l.ke){await page.mouse.move(...l.dari);await page.mouse.down();await page.mouse.move(...l.ke,{steps:6});await page.mouse.up()}else{await page.mouse.move(...l.dari);await page.mouse.down();await page.waitForTimeout(l.lama||50);await page.mouse.up()}
      await page.waitForTimeout(1500)
    }
    await page.addStyleTag({content:'.bn>:not(canvas):not(:has(canvas)){display:none!important}'})
    await page.waitForTimeout(2500)
    const foto=(await page.locator('.bn canvas').first().screenshot()).toString('base64')
    const url=await page.evaluate(async foto=>{
      const g=new Image()
      g.src='data:image/png;base64,'+foto
      await g.decode()
      const c=document.createElement('canvas')
      c.width=640;c.height=400
      c.getContext('2d').drawImage(g,0,0,640,400)
      return c.toDataURL('image/webp',.82)
    },foto)
    writeFileSync(new URL(id+'.webp',tujuan),Buffer.from(url.split(',')[1],'base64'))
    await page.close()
  }
}))
await browser.close()
server.close()
console.log('Potret tersimpan')
