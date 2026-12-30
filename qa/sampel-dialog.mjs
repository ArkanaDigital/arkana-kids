// Rekam hanya keluaran dialog Web Audio milik game, tanpa mikrofon atau audio perangkat.
// node qa/sampel-dialog.mjs [direktori] — menolak menimpa berkas yang sudah ada.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {existsSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createAppServer} from '../server/index.mjs'
import {voiceClips} from '../web/voice-map.mjs'
import tk from '../web/petualangan/musim0/e01.mjs'
import enam from '../web/petualangan/musim6/e42.mjs'

const tujuan=process.argv[2]||'docs/qa'
const daftar=[[tk,'0/1'],[enam,'6/6']]
const file=id=>join(tujuan,id+'.webm')
for(const [{id}] of daftar)assert.ok(!existsSync(file(id)),file(id)+' sudah ada')
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})

function pasang(id){
  localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:true,effects:false}))
  localStorage.setItem('arkana.ja1.adventure.v1',JSON.stringify({
    versi:1,episode:{[id]:{dibuka:true,tamat:false,kali:0,titik:null,pada:1}},tanda:[],pilihan:{},terakhir:null
  }))
  const clip=new WeakMap(),bytes=Response.prototype.arrayBuffer,decode=BaseAudioContext.prototype.decodeAudioData
  Response.prototype.arrayBuffer=async function(...args){
    const data=await bytes.apply(this,args)
    if(this.url)clip.set(data,new URL(this.url).pathname)
    return data
  }
  BaseAudioContext.prototype.decodeAudioData=async function(data,...args){
    const buffer=await decode.call(this,data,...args)
    clip.set(buffer,clip.get(data))
    return buffer
  }
  // Hubungkan salinan sinyal setelah pengaturan volume ke perekam Chromium.
  const connect=AudioNode.prototype.connect
  const hasil=[],parts=[]
  let recorder,stream
  AudioNode.prototype.connect=function(to,...args){
    if(this instanceof GainNode&&to===this.context.destination){
      if(!recorder){
        stream=this.context.createMediaStreamDestination()
        // Pertahankan jeda antarklip saat gain dialog dihapus setelah satu baris.
        const hening=this.context.createConstantSource()
        hening.offset.value=0
        hening.connect(stream)
        hening.start()
        recorder=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:96000})
        recorder.ondataavailable=({data})=>parts.push(data)
        recorder.start()
      }
      if(this.context===stream.context)connect.call(this,stream)
    }
    return connect.call(this,to,...args)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
    const url=clip.get(this.buffer)
    if(url?.startsWith('/assets/voices/')){
      const item={url,durasi:this.buffer.duration,laju:this.playbackRate.value,selesai:false}
      hasil.push(item)
      this.addEventListener('ended',()=>item.selesai=true,{once:true})
    }
    return start.apply(this,args)
  }
  window.jejak=hasil
  window.ambil=async()=>{
    const stop=new Promise(resolve=>recorder.onstop=resolve)
    recorder.stop()
    await stop
    const data=await new Blob(parts).arrayBuffer()
    const pcm=await stream.context.decodeAudioData(data.slice(0))
    const samples=pcm.getChannelData(0)
    const aktif=samples.filter(x=>Math.abs(x)>.001).length/samples.length
    return {data:[...new Uint8Array(data)],hasil,durasi:pcm.duration,aktif}
  }
}
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/#/petualangan/'
  for(const [{id,alur},path] of daftar){
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'id-ID',serviceWorkers:'block'})
    const galat=[]
    page.on('pageerror',e=>galat.push(e.message))
    page.setDefaultTimeout(20000)
    await page.addInitScript(pasang,id)
    await page.goto(base+path)
    await page.tap('.pt-tirai [data-aksi=mulai]')
    const berkas=alur[0].kata.map(({oleh,kata})=>{
      const clips=voiceClips(oleh,kata)
      assert.equal(clips.length,1)
      return '/assets/'+clips[0]+'.mp3'
    })
    assert.equal(berkas.length,3)
    for(let i=0;i<3;i++){
      await page.waitForFunction(i=>window.jejak[i]?.selesai,i)
      await page.waitForTimeout(240)
      if(i<2)await page.tap('.pt-tombol [data-aksi=lanjut]')
    }
    const {data,hasil,durasi,aktif}=await page.evaluate(()=>window.ambil())
    assert.deepEqual(galat,[])
    assert.deepEqual(hasil.map(x=>x.url),berkas)
    assert.ok(hasil.every(x=>x.selesai&&x.laju===1))
    const total=hasil.reduce((n,x)=>n+x.durasi,0)
    assert.ok(durasi>=total&&aktif>.15,JSON.stringify({id,durasi,total,aktif}))
    assert.ok(data.length>10000&&data.length<1000000)
    writeFileSync(file(id),Buffer.from(data),{flag:'wx'})
    console.log(id,hasil.map(x=>x.url.split('/').at(-1)),durasi.toFixed(2)+' dtk',data.length+' B')
    await page.close()
  }
}finally{
  await browser.close()
  server.close()
}
