import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createSound} from '../web/suara.mjs'

function button(ucap){
  return {dataset:{ucap},setAttribute(name,value){this[name]=value}}
}
function phone(){
  const lines=[],warnings=[]
  const env={
    document:{hidden:false},
    get localStorage(){throw Error('Disabled')},
    SpeechSynthesisUtterance:class {constructor(text){this.text=text}},
    speechSynthesis:{
      getVoices:()=>[],
      speak(line){lines.push(line);line.onstart()},
      cancel(){lines.at(-1)?.onerror()}
    }
  }
  const sound=createSound(env,msg=>warnings.push(msg))
  return {env,sound,lines,warnings}
}

test('Indonesian is requested on a cold start, stale callbacks cannot interrupt a second prompt',()=>{
  const {env,sound,lines,warnings}=phone()
  const a=button('Hitung 3 kubus.'),b=button('Pasang 1 kubus.')
  sound.speak(a)
  assert.equal(lines[0].lang,'id-ID')
  assert.equal(lines[0].text,'Hitung tiga kubus.')
  env.speechSynthesis.getVoices=()=>[{lang:'id_ID',localService:true}]
  sound.speak(b)
  lines[0].onend()
  lines[0].onerror()
  assert.equal(a['aria-pressed'],'false')
  assert.equal(b['aria-pressed'],'true')
  assert.equal(lines[1].voice.lang,'id_ID')
  sound.pause()
  assert.equal(b['aria-pressed'],'false')
  assert.deepEqual(warnings,[])
})

test('long hints are read in order, then stop without replay',()=>{
  const {sound,lines,warnings}=phone()
  const hint='Pilih satu petak kosong. '.repeat(12).trim()
  const b=button(hint)
  sound.speak(b)
  for(const item of lines){
    assert.ok(item.text.length<=145)
    item.onend()
  }
  assert.equal(lines.map(x=>x.text).join(' '),hint)
  assert.equal(b['aria-pressed'],'false')
  assert.deepEqual(warnings,[])
})

test('missing Indonesian, engine errors, blocked storage and missing audio are nonfatal',async()=>{
  const {env,sound,lines,warnings}=phone()
  const b=button('Satu.')
  env.speechSynthesis.getVoices=()=>[{lang:'en-US'}]
  sound.speak(b)
  assert.equal(lines.length,0)
  env.speechSynthesis.getVoices=()=>[{lang:'id-ID'}]
  sound.speak(b)
  lines[0].onerror()
  assert.equal(b['aria-pressed'],'false')
  assert.equal(warnings.length,2)
  assert.match(warnings[0],/bahasa Indonesia/)
  await sound.play('tap')
  sound.toggle()
  sound.setSlow(true)
  sound.speak(b)
  assert.ok(lines[1].rate<lines[0].rate)
  sound.stop()
  assert.equal(sound.enabled,false)
})

test('first tap survives a slow download, resumes iOS and restores audio routing',async t=>{
  let now=0
  t.mock.method(Date,'now',()=>now)
  const calls=[]
  const audioSession={type:'auto'}
  let finishResume,finishLoad,ctx
  const env={
    document:{hidden:false},navigator:{userAgent:'iPhone',audioSession},
    fetch(){return new Promise(resolve=>{finishLoad=()=>resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(2)})})},
    AudioContext:class {
      constructor(){ctx=this;this.state='interrupted'}
      resume(){return new Promise(resolve=>{finishResume=()=>{this.state='running';resolve()}})}
      async suspend(){this.state='suspended'}
      async decodeAudioData(bytes){return bytes}
      createGain(){return {gain:{},connect(){},disconnect(){}}}
      createBufferSource(){
        let gain
        return {
          playbackRate:{},connect(node){gain=node},disconnect(){},stop(){this.onended()},
          start(when,offset,length){calls.push({offset,length,volume:gain.gain.value})}
        }
      }
    }
  }
  const sound=createSound(env,assert.fail)
  t.after(()=>sound.pause())
  const first=sound.play('tap')
  assert.equal(audioSession.type,'playback')
  assert.equal(typeof finishResume,'function')
  now+=900
  finishLoad()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(calls.length,0)
  finishResume()
  assert.ok(await first)
  for(const cue of ['place','take','retry'])assert.ok(await sound.play(cue))
  assert.ok(await sound.preview())
  assert.equal(calls.length,5)
  // Check the source and per-cue gain together, including the short wood tap.
  const wav=readFileSync(new URL('../web/assets/ketuk.wav',import.meta.url))
  const rate=wav.readUInt32LE(24)
  const pcm=wav.subarray(wav.indexOf('data')+8)
  for(const {offset,length,volume} of calls){
    const n=Math.round(length*rate)
    let power=0,peak=0
    for(let i=0;i<n;i++){
      const amp=volume*pcm.readInt16LE(2*(Math.round(offset*rate)+i))/32768
      peak=Math.max(peak,Math.abs(amp))
      power+=amp*amp
    }
    assert.ok(peak<.95)
    assert.ok(10*Math.log10(power/n)>-25,'cue should be clear at nominal media volume')
  }
  sound.pause()
  assert.equal(audioSession.type,'auto')
  assert.equal(ctx.state,'suspended')
  const late=sound.play('place')
  sound.toggle()
  finishResume()
  assert.equal(await late,false)
  assert.equal(calls.length,5)
  assert.equal(audioSession.type,'auto')
})

test('preview falls back to media and reports blocked playback only on request',async t=>{
  const events=[],warnings=[]
  const env={document:{hidden:false},Audio:class {
    async play(){events.push(this.currentTime)}
    pause(){events.push('pause')}
  }}
  const sound=createSound(env,message=>warnings.push(message))
  t.after(()=>sound.pause())
  const first=sound.preview()
  assert.deepEqual(events,[.18]) // play() occurs inside the user gesture.
  assert.equal(await first,true)
  env.Audio=class {async play(){throw Error('blocked')} pause(){}}
  assert.equal(await sound.play('take'),false)
  assert.deepEqual(warnings,[])
  assert.equal(await sound.preview(),false)
  assert.match(warnings[0],/Efek/)
  sound.toggle()
  assert.equal(await sound.preview(),false)
  assert.equal(warnings.length,1)
})
