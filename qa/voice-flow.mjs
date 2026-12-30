import {registerHooks} from 'node:module'
import {createSound} from '../web/suara.mjs'
import {tanda} from '../web/petualangan/tanda.mjs'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import assert from 'node:assert/strict'

// This intentionally replaces only the renderer, navigation and portrait.
// The real story runner, episodes, solvers, audio session handling and cards
// run against deterministic user taps. Run separately with Node >=22.15.
const modules={
'./potret.mjs':"export const potret=()=>''",
'./mesin/pajang.mjs':"export function pajang(M,{lakukan,saat}){let noop=()=>{};return {kirim(a){const h=lakukan(a);if(h?.tolak!==undefined)saat('tolak',{a,alasan:h.tolak});return h},akibat:Promise.resolve(0),kunci:noop,lepasPilih:noop,contoh:noop,lepas:noop,bingkai:noop,tinggalkan:noop,tampil:noop,titik:()=>[{}],rayakan:noop}}",
'./mesin/jalan.mjs':"export const buatJalan=()=>({cari:()=>[new Object()]})",
'./mesin/tiga.mjs':"export class Vector3 {clone(){return new Vector3()} add(){return this} copy(){return this} distanceTo(){return 0}}; export class PlaneGeometry {rotateX(){return this}}; export class CylinderGeometry {translate(){return this}}; export class Mesh {userData={};position=new Vector3()}"
}
registerHooks({resolve(s,c,n){return modules[s]?{shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent(modules[s])}:n(s,c)}})
const {buatCerita}=await import('../web/petualangan/cerita.mjs')
const next=()=>new Promise(resolve=>setImmediate(resolve))
const noop=()=>{}
globalThis.MutationObserver=class {constructor(f){this.f=f} observe(b){b.fn=this.f}disconnect(){}}
let recordings=0, cases=0,all=0,dialogues=0,probes=0,solved=0,walks=0,cards=0,verses=0
for(let episodeNumber=1;episodeNumber<=42;episodeNumber++){
  const id='E'+String(episodeNumber).padStart(2,'0'),episode=await muatEpisode(id)
  let current,finished=false,interrupts=0
  const speechSynthesis={getVoices:()=>[],speak(line){if(current)throw Error('overlap!');current=line;line.onstart()},cancel(){if(current)interrupts++;current=null}}
  const env={document:{hidden:false},SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis}
  env.Audio=class {
    async play(){
      assert.equal(current,null,'recording overlaps the previous line')
      current=this
      recordings++
      this.onplaying()
    }
    pause(){if(current===this){interrupts++;current=null}}
  }
  current=null
  // Use two mock audio segments for each line so an early advance cannot
  // interrupt either segment. --real-map uses the production clip resolver.
  const lookup=process.argv.includes('--real-map')?undefined:()=>['voices/part-a','voices/part-b']
  const sound=createSound(env,assert.fail,lookup)
  const pos={isVector3:true,clone(){return this},add(){return this},distanceTo(){return 0}}
  const tokoh=Object.fromEntries(['kila','tera','lipat'].map(n=>[n,{nama:n,akar:{position:pos},taruh:noop,lengan:noop,jalan:async()=>true,aturBicara:noop,aturRasa:noop,aturHadap:noop,lirik:noop,lonjak:noop}]))
  const M={gerak:{jeda:async()=>{}},kam:{bingkai:noop,setel:noop,ikuti:noop},sentuh:{daftar:noop,hapus:noop},ambien:noop,tiapTokoh:noop,simpanBuang:noop,pendar:noop,adegan:{add:noop,remove:noop}}
  const D={titik:Object.fromEntries(episode.alur.flatMap(l=>[l.tempat,l.ke]).filter(Boolean).map(n=>[n,{di:[0,0,0]}]))}
  const button=()=>({dataset:{},setAttribute(k,v){this[k]=v;if(k==='data-speaking')this.fn?.([{target:this}])},getAttribute(k){return this[k]}})
  const hud={dengar:button(),aturTombol:noop,tulis({oleh,kata,tugas,tombol,mode}){this.mode=mode;this.tombol=tombol;this.dengar.dataset={ucap:kata||tugas,oleh}},maju:noop,sembunyi:noop,tutupPanel(){this.panelOpen=null},panel(){this.panelOpen=button();return {querySelector:q=>q.includes('lanjut')?{}:this.panelOpen}}}
  const simpanan={catat:noop,temukan:noop,tamat:noop}
  const c=buatCerita({M,D,hud,id,episode,tokoh,simpanan,sound,tanda,musim:Math.floor((episodeNumber-1)/6),selesai:()=>false,penutup:()=>finished=true})
  const run=c.jalankan()
  const flush=async()=>{while(current){const a=current;current=null;(a.onended||a.onend)();all++}}
  for(let n=0;n<1000&&!finished;n++){
    await next()
    if(finished)break
    const before=current
    if(hud.panelOpen?.hidden){
      assert.equal(before,null,'verse must not use speech synthesis or stale translation')
      assert.equal(hud.dengar.dataset.ucap,'')
      c.maju()
      verses++
    }else if(hud.panelOpen){
      assert.ok(before,'missing card speech')
      const b=hud.panelOpen
      c.maju();await next()
      assert.equal(hud.panelOpen,b,'card advanced too early')
      assert.equal(current,before,'card speech changed before end')
      cards++
    }else if(hud.mode==='cerita'&&hud.tombol.length){
      assert.ok(before,'missing dialogue speech')
      c.maju();await next()
      assert.equal(current,before,'dialogue interrupted by early advance')
      dialogues++
    }else if(hud.mode==='jelajah'){
      assert.ok(before,'missing travel speech')
      await hud.tombol[0].klik();await next()
      assert.equal(current,before,'travel direction interrupted')
      walks++
    }else if(hud.mode==='coba'&&!c.main?.beres){
      if(before)await flush()
      if(id==='E02'&&episode.alur[c.langkah].id==='gerbong'&&!c.main.riwayat.length){
        const {tolak}=c.babak.kirim({jenis:'pindah',benda:'paket1',ke:'tetap'})
        assert.equal(tolak,'Baterai ini sudah terpasang kuat.')
        assert.deepEqual(hud.dengar.dataset,{ucap:tolak,oleh:'kila'})
        assert.ok(current,'missing rejection speech')
        await flush()
      }
      let action=c.soal.langkah(c.main.keadaan)
      if(!action)throw Error(id+' solver blocked at '+c.langkah)
      const result=c.babak.kirim(action);probes++
      await next()
      if(result.beres&&result.umpan?.kata){
        assert.equal(hud.mode,'cerita')
        assert.equal(hud.tombol.length,0,'celebration advanced before feedback')
        assert.ok(current,'missing positive feedback')
        solved++
      }
    }else if(!before){console.warn(id,hud.mode, c.langkah);throw Error('stuck')}
    await flush()
  }
  assert.equal(finished,true,id+' not finished')
  assert.equal(interrupts,0,id+' interrupted speech')
  await run
  c.henti()
  sound.pause()
  cases++
}
assert.equal(cases,42)
assert.equal(dialogues,658)
assert.equal(walks,72)
assert.equal(solved,96)
assert.equal(verses,42)
assert.equal(cards,84)
assert.equal(recordings,all)
console.log({cases,all,recordings,dialogues,probes,solved,walks,cards,verses})
