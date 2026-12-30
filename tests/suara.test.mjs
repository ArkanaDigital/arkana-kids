import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createSound} from '../web/suara.mjs'
import {ucapanTanda} from '../web/petualangan/kartu.mjs'
import {sapaan,ucapanPeta} from '../web/petualangan/peta.mjs'
import {tanda,tandaMain} from '../web/petualangan/tanda.mjs'
import {voiceClips} from '../web/voice-map.mjs'

function button(ucap){
  return {dataset:{ucap},setAttribute(name,value){this[name]=value}}
}
function phone(resolveClips){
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
  const sound=createSound(env,msg=>warnings.push(msg),resolveClips)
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

test('a slow mobile recording keeps the scene active through its real end and follow-up',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const {env,sound,lines,warnings}=phone(()=>[])
  let audio
  env.Audio=class {
    constructor(){audio=this;this.currentTime=0}
    async play(){}
    pause(){this.paused=true}
  }
  t.after(()=>sound.pause())
  sound.setSlow(true)
  const b=button('Uji suara.')
  sound.narrate(b,{clip:'uji-panjang',follow:'Hitung 3 lampu.'})
  let started=false,done=false
  const start=sound.whenStarted(b).then(()=>{started=true})
  const finish=sound.whenDone(b).then(()=>{done=true})
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(started,false)
  assert.equal(done,false)
  assert.equal(audio.playbackRate,.9)
  assert.equal(b['aria-pressed'],'true')
  assert.notEqual(b['data-speaking'],'true')
  audio.onplaying()
  await start
  assert.equal(b['data-speaking'],'true')
  for(let i=1;i<=20;i++){
    t.mock.timers.tick(1000)
    audio.currentTime=.9*i
    audio.ontimeupdate()
  }
  assert.ok(!audio.paused)
  assert.equal(lines.length,0)
  audio.onended()
  await Promise.resolve()
  assert.equal(done,false)
  assert.equal(lines.length,1)
  assert.match(lines[0].text,/tiga lampu/)
  lines[0].onend()
  await finish
  assert.equal(b['data-speaking'],'false')
  assert.deepEqual(warnings,[])
})

test('a changed HUD role, explicit stop and late events never replay the previous clip',async t=>{
  const {env,sound,lines,warnings}=phone((role,text)=>['voices/'+role])
  const clips=[]
  env.Audio=class {
    constructor(url){this.url=url;clips.push(this)}
    async play(){this.onplaying()}
    pause(){this.paused=true}
  }
  t.after(()=>sound.pause())
  const b=button('Contoh kalimat unik.')
  b.dataset.oleh='tera'
  sound.narrate(b,{clip:'uji-tera'})
  const loading=sound.whenStarted(b),waiting=sound.whenDone(b)
  const {onplaying,onended,onerror}=clips[0]
  sound.speak(b)
  await Promise.all([loading,waiting])
  assert.equal(clips[0].paused,true)
  b.dataset.oleh='lipat'
  sound.speak(b)
  assert.equal(clips.length,2)
  assert.equal(clips[1].url,'/assets/voices/lipat.mp3')
  onplaying()
  onended()
  onerror()
  assert.equal(b['data-speaking'],'true')
  clips[1].onended()
  await sound.whenDone(b)
  assert.equal(lines.length,0)
  assert.deepEqual(warnings,[])
})

test('a stalled worksheet element hands over once and releases the scene after the fallback',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const {env,sound,lines,warnings}=phone()
  let audio
  env.Audio=class {
    async play(){audio=this;this.onplaying()}
    pause(){this.paused=true}
  }
  t.after(()=>sound.pause())
  const b=button('Uji rekaman terhenti.')
  sound.narrate(b,{clip:'uji-macet'})
  const waiting=sound.whenDone(b)
  await new Promise(resolve=>setImmediate(resolve))
  const late=audio.onended
  t.mock.timers.tick(9000)
  assert.equal(audio.paused,true)
  assert.equal(lines.length,1)
  late()
  assert.equal(b['aria-pressed'],'true')
  lines[0].onend()
  await waiting
  assert.deepEqual(warnings,[])
})

test('Web Audio stays awake for a long clip and evicts older lines while retaining effects',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const {env,sound,lines}=phone()
  const fetched=[]
  let context,source
  env.fetch=async url=>{
    fetched.push(url)
    return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}
  }
  env.AudioContext=class {
    constructor(){context=this;this.state='running';this.currentTime=0}
    async suspend(){this.state='suspended'}
    async decodeAudioData(){return {duration:24}}
    createGain(){return {gain:{},connect(){},disconnect(){}}}
    createBufferSource(){
      return source={
        playbackRate:{},connect(){},disconnect(){},stop(){this.onended()},
        start(at,offset,length){this.length=length}
      }
    }
  }
  t.after(()=>sound.pause())
  await sound.prepare()
  const b=button('Uji durasi.')
  sound.narrate(b,{clip:'uji-0'})
  const done=sound.whenDone(b)
  await sound.whenStarted(b)
  assert.equal(source.length,24)
  context.currentTime=16
  t.mock.timers.tick(16000)
  assert.equal(context.state,'running')
  assert.equal(b['data-speaking'],'true')
  context.currentTime=24
  source.onended()
  await done
  assert.equal(b['data-speaking'],'false')
  assert.equal(lines.length,0)
  for(let i=1;i<=12;i++)await sound.prepare('/assets/guru/uji-'+i+'.mp3')
  await sound.prepare()
  await sound.prepare('/assets/guru/uji-12.mp3')
  await sound.prepare('/assets/guru/uji-0.mp3')
  assert.equal(fetched.filter(url=>url.endsWith('ketuk.wav')).length,1)
  assert.equal(fetched.filter(url=>url.endsWith('uji-12.mp3')).length,1)
  assert.equal(fetched.filter(url=>url.endsWith('uji-0.mp3')).length,2)
})

test('game result, chained follow-up and replay stay in a single session',async t=>{
  const {env,sound,lines,warnings}=phone((role,text)=>{
    assert.equal(role,'guru')
    assert.equal(text,'Uji lanjut.')
    return ['voices/satu','guru/isi']
  })
  const clips=[]
  env.Audio=class {
    constructor(url){this.url=url;clips.push(this)}
    async play(){this.onplaying()}
    pause(){this.paused=true}
  }
  t.after(()=>sound.pause())
  const b=button('Uji lanjut.')
  b.closest=selector=>selector.includes('#arcade')
  sound.toggle()
  await sound.result(b,{clip:'misi',cue:'win',follow:'Uji lanjut.'})
  const done=sound.whenDone(b)
  assert.equal(clips.length,1)
  assert.equal(clips[0].url,'/assets/guru/misi.mp3')
  const stale=clips[0].onended
  stale()
  stale()
  assert.equal(clips.length,2)
  assert.equal(clips[1].url,'/assets/voices/satu.mp3')
  assert.equal(b['data-speaking'],'true')
  clips[1].onended()
  assert.equal(clips[2].url,'/assets/guru/isi.mp3')
  assert.equal(b['aria-pressed'],'true')
  clips[2].onended()
  await done
  assert.equal(b['aria-pressed'],'false')
  sound.speak(b)
  assert.equal(clips[3].url,'/assets/voices/satu.mp3')
  const late=clips[3].onended
  sound.stop()
  late()
  assert.equal(clips.length,4)
  assert.equal(lines.length,0)
  assert.deepEqual(warnings,[])
})

test('map plays both Kila recordings in the same session without device speech',async t=>{
  const {env,sound,lines,warnings}=phone()
  t.after(()=>sound.pause())
  let clip
  env.Audio=class {
    constructor(url){this.url=url;clip=this}
    async play(){this.onplaying()}
    pause(){}
  }
  sound.setSlow(true)
  sound.toggleTeacher()
  for(const g of sapaan.keys()){
    const b=button(ucapanPeta(g,[{bab:3,status:'terkunci'}]).ucapan.join('\n'))
    b.closest=selector=>selector==='.peta-panel[data-isi=kila]'
    sound.narrate(b)
    assert.notEqual(b['aria-pressed'],'true')
    sound.speak(b)
    const done=sound.whenDone(b)
    for(const line of b.dataset.ucap.split('\n')){
      const ids=voiceClips('kila',line)
      assert.ok(ids.length)
      for(const id of ids){
        assert.equal(clip.url,'/assets/'+id+'.mp3')
        assert.equal(clip.playbackRate,.9)
        assert.equal(b['aria-pressed'],'true')
        clip.onended()
      }
    }
    assert.equal(lines.length,0)
    await done
    assert.equal(b['aria-pressed'],'false')
    sound.speak(b)
    const late=clip.onended
    sound.speak(b)
    late()
    assert.equal(lines.length,0)
  }
  assert.deepEqual(warnings,[])
})

test('without the map clip the device reads both greeting and invitation',()=>{
  const {sound,lines,warnings}=phone(()=>[])
  const b=button(ucapanPeta(0,[{bab:1,status:'siap'}]).ucapan.join('\n'))
  b.closest=selector=>selector==='.peta-panel[data-isi=kila]'
  sound.speak(b)
  assert.equal(lines[0].text,sapaan[0]+' Titik satu sudah siap.')
  sound.stop()
  assert.deepEqual(warnings,[])
})

test('journal replays observation and reflection without speaking the verse',async t=>{
  const {env,sound,lines,warnings}=phone()
  t.after(()=>sound.pause())
  const clips=[]
  env.Audio=class {
    constructor(url){this.url=url;clips.push(this)}
    async play(){this.onplaying()}
    pause(){}
  }
  for(const card of Object.values({...tanda,...tandaMain})){
    const parts=ucapanTanda(card)
    assert.equal(parts.length,2)
    const b=button(parts.join('\n'))
    b.closest=selector=>selector==='.jurnal'
    sound.speak(b)
    const done=sound.whenDone(b)
    for(const line of parts){
      const clip=clips.shift()
      assert.equal(clip.url,'/assets/'+voiceClips('guru',line)[0]+'.mp3')
      assert.equal(b['data-speaking'],'true')
      clip.onended()
    }
    await done
    assert.equal(b['data-speaking'],'false')
    sound.speak(b)
    const late=clips.shift().onended
    sound.speak(b)
    late()
    assert.equal(clips.length,0)
  }
  assert.deepEqual(lines,[])
  assert.deepEqual(warnings,[])
})

test('free-play journal entries use the device reader when no recording exists',()=>{
  const {sound,lines,warnings}=phone(()=>[])
  const b=button(ucapanTanda(tandaMain.laut).join('\n'))
  b.closest=selector=>selector==='.jurnal'
  sound.speak(b)
  assert.match(lines[0].text,/Petunjuk dari Bintang/i)
  sound.stop()
  assert.deepEqual(warnings,[])
})

test('missing or broken game clips warn once per line without switching to system speech',async t=>{
  const {env,sound,lines,warnings}=phone((role,text)=>text==='Putus.'?['voices/putus']:[])
  const clips=[]
  env.Audio=class {
    async play(){clips.push(this);this.onerror();throw Error('offline')}
    pause(){}
  }
  t.after(()=>sound.pause())
  const b=button('Belum ada.')
  b.dataset.oleh='kila'
  sound.narrate(b,{fallback:'soal'})
  await sound.whenDone(b)
  assert.equal(warnings.length,1)
  assert.equal(clips.length,0)
  b.dataset.ucap='Putus.'
  sound.narrate(b,{fallback:'soal'})
  await sound.whenDone(b)
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(warnings.length,2)
  assert.equal(clips.length,1)
  assert.equal(lines.length,0)
  assert.equal(b['aria-pressed'],'false')
})

test('worksheet and correction use the complete recorded phrases before device speech',async t=>{
  const {env,sound,lines,warnings}=phone()
  t.after(()=>sound.pause())
  const queue=[]
  env.Audio=class {
    constructor(url){this.url=url;queue.push(this)}
    async play(){this.onplaying()}
    pause(){}
  }
  const b=button('Hitung 3 lampu.')
  const follow='Yuk, periksa lagi soal nomor 3.'
  sound.toggle()
  async function playAll(expected){
    const done=sound.whenDone(b)
    assert.ok(expected.length>1)
    for(const name of expected){
      const clip=queue.shift()
      assert.equal(clip.url,'/assets/'+name+'.mp3')
      assert.equal(b['data-speaking'],'true')
      clip.onended()
    }
    await done
    assert.equal(b['data-speaking'],'false')
  }
  sound.narrate(b,{fallback:'soal'})
  await playAll(voiceClips('guru',b.dataset.ucap))
  await sound.result(b,{clip:'sebagian',cue:'partial',follow})
  await playAll(['guru/sebagian',...voiceClips('guru',follow)])
  assert.deepEqual(queue,[])
  assert.deepEqual(lines,[])
  assert.deepEqual(warnings,[])
})
