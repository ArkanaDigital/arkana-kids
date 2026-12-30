// Potret pintu bonus dan kartu Bahasa, diambil dari panggungnya sendiri tanpa tombol: npm run potret:pintu [id…]
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {createAppServer} from '../server/index.mjs'
import {permainan} from '../web/bonus/daftar.mjs'
import {idBahasa} from '../web/jalur/bahasa-isi.mjs'

const require=createRequire(import.meta.url)
let playwright
try{playwright=require('playwright')}catch{playwright=require(execSync('npm root -g').toString().trim()+'/playwright')}
// Tunggu sebentar, jawab beberapa langkah, tunggu lagi: supaya potretnya diambil saat paling jelas.
const saat={cuci:[5],gelembung:[9],kelereng:[1,-5,1],kue:[1,8,1.5,30,1.5,7,5],senter:[2],layang:[3],teka:[5]}
// Potongan gambar: kiri, atas, sisi, dalam bagian dari layar.
const potong={cuci:[.03,.2,.8],gelembung:[.12,.1,.76],kelereng:[.13,.13,.74],kue:[.14,.12,.74],senter:[.2,.24,.62],layang:[.22,.2,.6],teka:[.2,.26,.58]}
const pilih=process.argv.slice(2),web=new URL('../web/',import.meta.url)
const antre=[...permainan.map(p=>({id:p.id,hash:'#/bonus/'+p.id,l:400,t:400,mutu:'sedang',p:potong[p.id],L:240,T:240,ke:'bonus/potret/main-'+p.id+'.webp',saat:saat[p.id]})),
  ...idBahasa.map(id=>({id,hash:'#/jelajah/'+id,l:640,t:400,mutu:'hemat',p:[0,0,1],maju:3,L:640,T:400,ke:'jalur/potret/'+id+'.webp',saat:[]}))].filter(x=>!pilih.length||pilih.includes(x.id))
const server=createAppServer({publicOrigin:''}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await playwright.chromium.launch(),galat=[]
await Promise.all([0,1,2].map(async()=>{
  for(let x;(x=antre.shift());){
    const page=await browser.newPage({viewport:{width:x.l,height:x.t},serviceWorkers:'block'})
    page.on('pageerror',e=>galat.push(x.id+' '+e.message))
    await page.addInitScript(semua=>{
      localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
      localStorage.setItem('arkana.hadiah.v1',JSON.stringify({v:1,dibuka:9,pintu:semua,letak:[],lihat:9,malam:false,kenal:[]}))
    },permainan.map(p=>p.id))
    await page.goto('http://127.0.0.1:'+server.address().port+'/?uji&mutu='+x.mutu+x.hash)
    await page.waitForFunction(()=>document.querySelector('.bn canvas')?.bonus?.game&&!document.querySelector('.bn-tunggu'),null,{timeout:40000})
    // Isi potretnya memenuhi bingkai karena tidak ada tombol di sekitarnya.
    await page.evaluate(()=>{const D=document.querySelector('.bn canvas').bonus;D.M.kam.aturAman({kiri:4,kanan:4,atas:4,bawah:4});dispatchEvent(new Event('resize'))})
    for(const [i,n] of x.saat.entries()){
      // Angka negatif: langsung ke susunan bernomor itu.
      if(n<0)await page.evaluate(n=>document.querySelector('.bn canvas').bonus.game.buka(n),-n)
      else if(i%2){for(let k=0;k<n;k++){await page.evaluate(()=>document.querySelector('.bn canvas')?.bonus?.game?.jawab?.());await page.waitForTimeout(140)}}
      else await page.waitForTimeout(n*1000)
    }
    const u=await page.evaluate(async([L,T,maju,[kiri,atas,sisi]])=>{
      const c=document.querySelector('.bn canvas'),k=document.createElement('canvas')
      for(let i=0;i<maju*3;i++){c.bonus.M.maju(.33,.33);await new Promise(r=>setTimeout(r))}
      k.width=L;k.height=T;c.bonus.M.maju(0);k.getContext('2d').drawImage(c,kiri*c.width,atas*c.height,sisi*c.width,sisi*c.height,0,0,L,T)
      return k.toDataURL('image/webp',.84)
    },[x.L,x.T,x.maju||0,x.p])
    writeFileSync(new URL(x.ke,web),Buffer.from(u.split(',')[1],'base64'))
    await page.close()
  }
}))
await browser.close();server.close()
if(galat.length){console.error([...new Set(galat)].join('\n'));process.exitCode=1}
