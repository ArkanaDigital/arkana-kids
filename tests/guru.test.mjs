import {test} from 'node:test'
import assert from 'node:assert/strict'
import {feedbackVoice} from '../web/guru.mjs'
import {createSound} from '../web/suara.mjs'

const sheet={kind:'count',questions:[{id:'a'},{id:'b'},{id:'c'}]}
const partial={correct:1,results:{a:true,b:false,c:false}}
const empty={correct:0,results:{a:false,b:false,c:false}}

test('only grade the active question until the last screen or a matching board',()=>{
  assert.equal(feedbackVoice(sheet,0,{},partial).clip,'lanjut')
  assert.equal(feedbackVoice(sheet,1,{a:1},partial).clip,'kosong')
  const wrong=feedbackVoice(sheet,1,{b:0},partial)
  assert.equal(wrong.clip,'coba')
  assert.match(wrong.follow,/balok/)
  const end=feedbackVoice(sheet,2,{},partial)
  assert.equal(end.clip,'sebagian')
  assert.match(end.follow,/nomor 2/)
  const match=feedbackVoice({...sheet,kind:'match'},0,{},partial)
  assert.equal(match.clip,'sebagian')
  assert.match(match.follow,/pasangan/)
  assert.equal(feedbackVoice(sheet,1,{}, {correct:3}).clip,'semua')
})

test('distinguish empty fields from zero and false, never recite user input',()=>{
  for(const a of [undefined,'  ',['',' '],{x:''}])
    assert.equal(feedbackVoice(sheet,2,{a},empty).clip,'kosong')
  for(const a of [false,0,'0',[0],{valid:false},'PRIVATE']){
    const outcome=feedbackVoice(sheet,2,{a},empty)
    assert.equal(outcome.clip,'ulang')
    assert.doesNotMatch(JSON.stringify(outcome),/PRIVATE/)
  }
})

test('deep-link autoplay pending can be unlocked with just one tap',()=>{
  const lines=[]
  const env={document:{hidden:false},navigator:{userActivation:{hasBeenActive:false}},
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
    speechSynthesis:{getVoices:()=>[],speak(line){lines.push(line)},cancel(){}}}
  const sound=createSound(env,assert.fail)
  const button={dataset:{ucap:'Berapa 2 + 1?'},setAttribute(k,v){this[k]=v}}
  sound.narrate(button)
  assert.equal(lines.length,1)
  assert.notEqual(button['aria-pressed'],'true')
  env.navigator.userActivation.hasBeenActive=true
  sound.speak(button)
  lines[0].onerror()
  lines[1].onstart()
  assert.equal(button['aria-pressed'],'true')
  assert.equal(lines[1].text,'Berapa dua tambah satu?')
  sound.stop()
  assert.equal(button['aria-pressed'],'false')
})

test('recording fallback works without OS speech, and stale callbacks stay silent',async t=>{
  const clips=[]
  const env={document:{hidden:false},Audio:class{
    constructor(url){this.url=url}
    async play(){clips.push(this)}
    pause(){this.paused=true}
  }}
  const sound=createSound(env,assert.fail)
  t.after(()=>sound.pause())
  const button={dataset:{ucap:'Hitung.'},setAttribute(){}}
  sound.toggle()
  sound.narrate(button,{fallback:'soal'})
  assert.match(clips[0].url,/assets\/voices\//)
  clips[0].onerror()
  assert.match(clips[1].url,/soal.mp3/)
  const late=clips[1].onended
  await sound.result(button,{clip:'semua',cue:'win'})
  assert.equal(clips[1].paused,true)
  assert.match(clips[2].url,/semua.mp3/)
  late()
  assert.ok(!clips[2].paused)
  sound.pause()
  assert.equal(clips[2].paused,true)
})
