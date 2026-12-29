import test from 'node:test'
import assert from 'node:assert/strict'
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
