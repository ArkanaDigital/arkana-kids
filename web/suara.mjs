import {effect} from './jalur/efek.mjs'
import {ucap} from './ucapan.mjs'
import {responses} from './guru.mjs'
import {voiceClips} from './voice-map.mjs'
import {sidik} from './petualangan/tilawah.mjs'

const key='arkana.ja1.sound.v1'
const file='/assets/ketuk.wav'
const noEffect='Efek belum bisa diputar. Periksa volume media dan koneksi, lalu coba lagi.'
const noVoice='Suara belum tersedia. Aktifkan suara bahasa Indonesia di perangkatmu, lalu coba lagi.'
// Offset and length in seconds, playback rate and volume. The first 180 ms
// contain a wooden tap. The rest of the mono recording contains two pops.
const cues={
  tap:   [0, .18, 1.10, .90],
  place: [0, .18, .90, .95],
  take:  [.322, .278, 1.23, .78],
  retry: [0, .18, .72, .91],
  partial: [.322, .278, .94, .93],
  right: [.18, .42, 1.18, .86],
  win:   [.18, .42, 1, .83]
}

// A context interrupted by a phone call may never resolve its resume request.
function bounded(promise,ms){
  let timer
  const deadline=new Promise((_,reject)=>{timer=setTimeout(reject,ms)})
  return Promise.race([promise,deadline]).finally(()=>clearTimeout(timer))
}

// Keep individual utterances short for mobile speech engines.
function phrases(text){
  const parts=[]
  while(text.length>145){
    const head=text.slice(0,145)
    const end=Math.max(head.lastIndexOf('. '),head.lastIndexOf('? '),head.lastIndexOf('! '))
    const cut=end>35?end+1:head.lastIndexOf(' ')>0?head.lastIndexOf(' '):145
    parts.push(text.slice(0,cut))
    text=text.slice(cut).trim()
  }
  if(text)parts.push(text)
  return parts
}

export function createSound(env, warn, resolveClips=voiceClips){
  let effects=true, slow=false, teacher=true
  try{
    const saved=JSON.parse(env.localStorage.getItem(key))
    effects=saved?.effects!==false
    teacher=saved?.teacher!==false
    slow=saved?.slow===true
  }catch{/* Settings still work in memory. */}
  function save(){
    try{env.localStorage.setItem(key,JSON.stringify({effects,slow,teacher}))}catch{}
  }
  let ctx, playing, suspendTimer, serial=0, lastTap=-Infinity, generation=0
  const buffers=new Map(), prompts=new WeakMap()
  let mediaSession
  const device=env.navigator
  const appleTouch=/iPhone|iPad|iPod/.test(device?.userAgent)||
    (device?.platform==='MacIntel'&&device.maxTouchPoints>1)
  let synth, reading, watchdog
  try{
    synth=env.speechSynthesis
    synth?.getVoices() // Ask for the list early. Query it again on every tap.
  }catch{}

  function quiet(){
    serial++
    try{playing?.stop()}catch{}
    playing=null
  }
  function idle(){
    clearTimeout(suspendTimer)
    try{ctx?.suspend().catch(()=>{})}catch{}
    try{if(mediaSession?.type==='playback')mediaSession.type='auto'}catch{}
    mediaSession=null
  }
  function scheduleIdle(){
    clearTimeout(suspendTimer)
    suspendTimer=setTimeout(()=>reading?scheduleIdle():idle(),15000)
  }
  // iOS can route Web Audio to the ringer. Use media volume for local audio,
  // then relinquish the session on mute, backgrounding or inactivity.
  function prepare(url=file,verified){
    if(env.document.hidden||(!teacher&&!effects&&url===file))return
    scheduleIdle()
    try{
      if(appleTouch){
        const session=device.audioSession
        if(!session)return // Use the media element on older iOS.
        if(session.type==='auto'){
          session.type='playback'
          mediaSession=session
        }
      }
      if(!ctx||ctx.state==='closed'){
        ctx=new (env.AudioContext||env.webkitAudioContext)()
        buffers.clear()
      }
      // Call resume before leaving the gesture, and wait for it before playing.
      if(ctx.state!=='running'&&device?.userActivation?.hasBeenActive===false)return
      const ready=ctx.state==='running'?null:bounded(ctx.resume(),1500)
      // Keep the effect and a small rolling window of decoded lines on mobile.
      // The source currently playing keeps its own reference if evicted.
      const context=ctx
      const entry=buffers.get(url)||bounded((verified||env.fetch(url).then(r=>{
        if(!r.ok)throw Error()
        return r.arrayBuffer()
      })).then(bytes=>context.decodeAudioData(verified?bytes.slice(0):bytes)),verified?20000:4000).catch(()=>{
        if(buffers.get(url)===entry)buffers.delete(url)
      })
      // Klip tilawah panjang. Lepaskan PCM setelah diputar, MP3 tetap di cache aplikasi.
      if(!verified){
        buffers.delete(url)
        buffers.set(url,entry)
      }
      if(buffers.size>8)buffers.delete([...buffers.keys()].find(k=>k!==file))
      return Promise.all([entry,ready]).then(([data])=>ctx===context&&context.state==='running'?data:null).catch(()=>null)
    }catch{/* The media element below is independent of Web Audio. */}
  }
  function playBuffer(data,[offset,length,speed,volume],onend){
    const gain=ctx.createGain()
    gain.gain.value=volume
    gain.connect(ctx.destination)
    const sound=ctx.createBufferSource()
    sound.buffer=data
    sound.playbackRate.value=speed
    sound.connect(gain)
    sound.onended=()=>{
      gain.disconnect()
      sound.disconnect()
      if(playing===sound)playing=null
      onend?.()
    }
    playing=sound
    sound.start(0,offset,length)
  }
  async function playMedia([offset,length,speed,volume],onend){
    // Limit playback even on browsers that ignore media fragment end times.
    const audio=new env.Audio(file+'#t='+offset+','+(offset+length))
    let timer
    const stop=()=>{clearTimeout(timer);audio.pause();onend?.()}
    playing={stop}
    audio.currentTime=offset
    audio.playbackRate=speed
    audio.volume=volume
    audio.onplaying=()=>{clearTimeout(timer);timer=setTimeout(stop,1000*length/speed)}
    try{await bounded(audio.play(),5000)}
    catch(error){stop();throw error}
  }
  async function play(name,report=false,onend){
    if(!effects||reading||env.document.hidden)return false
    const now=Date.now()
    if(name==='tap'&&now-lastTap<80)return false
    if(name==='tap')lastTap=now
    quiet()
    const ticket=serial
    const loading=prepare()
    const data=loading&&await loading
    // A slow first download is fine as long as the child hasn't moved on.
    if(ticket!==serial){
      if(!effects||env.document.hidden)idle()
      return false
    }
    if(!Object.hasOwn(cues,name)){
      if(data){
        const buffer=effect(ctx,name)
        if(buffer){playBuffer(buffer,[0,buffer.duration,1,1],onend);return true}
      }
      return false
    }
    if(data){
      try{playBuffer(data,cues[name],onend);return true}catch{}
    }
    try{
      await playMedia(cues[name],onend)
      return ticket===serial
    }catch{
      if(report&&ticket===serial)warn(noEffect)
      return false
    }
  }

  // Cancel a prompt, a grade waiting on its effect, or a late download.
  // A stop from a previous page must never finish a newer session.
  function stop(){
    generation++
    clearTimeout(watchdog)
    const old=reading
    reading=null
    old?.settle()
    if(old?.line)try{synth.cancel()}catch{}
    quiet()
  }
  function finish(session){
    if(reading!==session)return
    clearTimeout(watchdog)
    reading=null
    session.settle()
  }

  // Resolve on a real end, explicit stop or failed playback, including follow-ups.
  // Scope the wait to this button so a later page cannot hold a transition open.
  const whenStarted=button=>reading&&reading.button===button?reading.ready:Promise.resolve()
  const whenDone=button=>reading&&reading.button===button?reading.done:Promise.resolve()

  async function asli(url,id,signal){
    const response=await env.fetch(url,{signal})
    if(!response.ok)throw Error()
    const bytes=await response.arrayBuffer()
    const digest=await env.crypto.subtle.digest('SHA-256',bytes)
    const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
    if(hex!==sidik[id]){
      for(const key of await env.caches.keys()){
        if(key.startsWith('arkana-kids-ja1-'))await (await env.caches.open(key)).delete(url)
      }
      throw Error()
    }
    return bytes
  }

  // Local prerecorded speech works even if no Indonesian system voice is
  // installed. Use an HTML media element on older iPhones or decoder errors.
  async function recorded(session,id,done,fail){
    const active=session.active
    const current=()=>reading===session&&session.active===active
    const url='/assets/'+id+'.mp3'
    const verified=session.tilawah?bounded(asli(url,session.tilawah,session.controller.signal),18000):null
    const loading=prepare(url,verified)
    let bytes
    if(verified){
      try{bytes=await verified}catch{return fail()}
    }
    const data=loading&&await loading
    if(!current())return
    const speed=slow&&!verified ? .9 : 1
    if(data){
      try{
        const context=ctx
        playBuffer(data,[0,data.duration,speed,1],done)
        session.started()
        // Suspended audio clocks do not keep pace with a wall-clock deadline.
        const end=context.currentTime+data.duration/speed
        let previous=context.currentTime
        function check(){
          if(!current())return
          const now=context.currentTime
          if(now<=previous||now>=end)return fail()
          previous=now
          watchdog=setTimeout(check,(end-now)*1000+1800)
        }
        watchdog=setTimeout(check,1000*data.duration/speed+1800)
        return
      }catch{}
    }
    try{
      if(bytes)session.objectURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
      const audio=new env.Audio(session.objectURL||url)
      playing={stop(){audio.onplaying=audio.ontimeupdate=audio.onended=audio.onerror=null;audio.pause()}}
      audio.playbackRate=speed
      // Watch for stalls, not a fixed clip length. Some phones do not expose
      // an accurate duration for MP3s until the entire file has downloaded.
      let lastTime=-1
      const progress=()=>{
        if(!current()||audio.currentTime===lastTime)return
        lastTime=audio.currentTime
        clearTimeout(watchdog)
        watchdog=setTimeout(fail,8000)
      }
      audio.onplaying=()=>{if(current()){session.started();progress()}}
      audio.ontimeupdate=progress
      audio.onended=done
      audio.onerror=fail
      watchdog=setTimeout(fail,8000)
      await bounded(audio.play(),4000)
    }catch{fail()}
  }

  // Prefer an offline Indonesian voice. Engines may expose an empty list
  // before the very first utterance and populate it on the next question.
  function native(session,text,fail){
    if(!synth||!env.SpeechSynthesisUtterance)return fail()
    try{
      const voices=synth.getVoices()
      const id=voices.filter(v=>/^(id|in)(?:[-_]|$)/i.test(v.lang))
      const voice=id.find(v=>v.localService)||id[0]
      if(voices.length&&!voice)return fail()
      const parts=phrases(ucap(text))
      function next(){
        if(reading!==session)return
        clearTimeout(watchdog)
        if(!parts.length)return finish(session)
        try{
          const line=new env.SpeechSynthesisUtterance(parts.shift())
          session.line=line
          if(voice)line.voice=voice
          line.lang='id-ID'
          line.rate=slow ? .74 : .92
          line.onend=()=>{if(session.line===line)next()}
          line.onerror=()=>{if(session.line===line)fail()}
          line.onstart=()=>{
            if(reading!==session||session.line!==line)return
            session.started()
            clearTimeout(watchdog)
            watchdog=setTimeout(fail,45000)
          }
          watchdog=setTimeout(fail,5000)
          synth.speak(line)
        }catch{fail()}
      }
      next()
    }catch{fail()}
  }

  function say(button,text,{clip,fallback,follow,recording,tilawah}={},automatic=false){
    // Deep links and QR scans may open before the first user gesture.
    // Keep Dengarkan available until a browser actually starts the audio.
    let ready,done
    const session={button,tilawah,pending:automatic&&device?.userActivation?.hasBeenActive===false,
      ready:new Promise(resolve=>{ready=resolve}),
      done:new Promise(resolve=>{done=resolve}),
      started(){
        if(reading!==session)return
        session.pending=false
        button?.setAttribute('aria-pressed','true')
        button?.setAttribute('data-speaking','true')
        ready()
      },
      settle(){
        if(tilawah){
          session.controller.abort()
          if(session.objectURL)URL.revokeObjectURL(session.objectURL)
        }
        button?.setAttribute('aria-pressed','false')
        button?.setAttribute('data-speaking','false')
        ready()
        done()
      }}
    reading=session
    // The stop button is live while loading. Lips and ducking start with audio.
    if(!session.pending)button?.setAttribute('aria-pressed','true')
    // Some engines fire both an error event and a rejected play() promise.
    // A stage can advance only once, even when switching playback methods.
    function stage(run,onSuccess,onFailure){
      const active=Symbol()
      session.active=active
      const once=fn=>()=>{
        if(reading!==session||session.active!==active)return
        session.active=null
        clearTimeout(watchdog)
        if(session.line){
          session.line=null
          try{synth.cancel()}catch{}
        }
        quiet()
        fn()
      }
      run(once(onSuccess),once(onFailure))
    }
    const end=()=>finish(session)
    const unavailable=()=>{
      end()
      // Point at the speaker without covering the worksheet or the game board.
      if(automatic&&button?.closest?.('#arcade,#island,#neraca,.lesson')){
        if(button.classList.contains('voice-prompt'))return
        button.classList.add('voice-prompt')
        button.addEventListener('click',()=>button.classList.remove('voice-prompt'),{once:true})
        return
      }
      warn(automatic&&button?'Ketuk Dengarkan untuk memulai suara.':noVoice)
    }
    const read=(content,fail)=>stage((_,error)=>native(session,content,error),end,fail)
    const playClip=(name,done,fail)=>stage((ok,error)=>recorded(session,name,ok,error),done,fail)
    if(tilawah){
      session.controller=new AbortController()
      const signal=session.controller.signal
      const halt=()=>{if(reading===session)stop()}
      env.addEventListener('blur',halt,{signal})
      env.addEventListener('gamepaddisconnected',halt,{signal})
      button.closest('details')?.addEventListener('toggle',event=>{if(!event.target.open)halt()},{signal})
      return playClip('tilawah/'+tilawah,end,()=>{
        end()
        warn('Tilawah belum dapat diputar. Baca teksnya atau sambungkan internet dan coba lagi.')
      })
    }
    // Keep a single session for a question, its phrases and the teacher's response.
    const map=button?.closest?.('.peta-panel[data-isi=kila]')
    const role=map?'kila':button?.dataset?.oleh
    const game=!map&&!button?.closest?.('.jurnal')&&(role||button?.closest?.('#petualangan,#arcade,#island,#neraca')||
      (!button&&clip)||text==='Halo! Yuk, kita belajar bersama. Hitung baloknya satu per satu.')
    const failed=content=>{
      if(!game)return read(content,()=>fallback?playClip('guru/'+fallback,end,unavailable):unavailable())
      end()
      // Browser boleh menahan suara sebelum sentuhan pertama. Teksnya sudah tampil, jadi cukup diam.
      if(!automatic||env.navigator?.userActivation?.hasBeenActive!==false)warn('Suara belum tersedia. Coba lagi atau ikuti petunjuk di layar.')
    }
    // Resolve every line before starting. An incomplete card must never skip a sentence.
    const parts=recording?[[recording]]:clip?[['guru/'+clip]]:text.split('\n').map(line=>resolveClips(role||'guru',line))
    const full=[text,follow].filter(Boolean).join(' ')
    if(parts.some(ids=>!ids.length))return failed(full)
    const ids=parts.flat()
    const first=ids.length
    if(follow)ids.push(...resolveClips('guru',follow))
    let index=0
    function next(){
      if(index===ids.length)return follow&&index===first?failed(follow):end()
      // Decode only the next few words. Playback, replay and cancellation share a bounded cache.
      for(let n=index+1;n<Math.min(index+4,ids.length);n++)prepare('/assets/'+ids[n]+'.mp3')
      const content=index<first?full:follow
      playClip(ids[index++],next,()=>failed(content))
    }
    next()
  }
  function speak(button){
    const same=reading?.button===button&&!reading.pending
    stop()
    const prompt=prompts.get(button)
    const {ucap,oleh}=button.dataset
    if(!same)say(button,ucap,prompt?.ucap===ucap&&prompt?.oleh===oleh?prompt?.options:undefined)
  }
  function narrate(button,options={}){
    prompts.set(button,{ucap:button.dataset.ucap,oleh:button.dataset.oleh,options})
    if(!teacher||env.document.hidden)return
    stop()
    say(button,button.dataset.ucap,options,true)
  }

  async function result(button,{clip,cue,follow}){
    if(env.document.hidden)return
    stop()
    const id=generation
    if(effects){
      // Wait for the real end of the cue, including slow fetch/decoding.
      let ended
      const done=new Promise(resolve=>{ended=resolve})
      if(await play(cue,false,ended))await bounded(done,1000).catch(()=>{})
    }
    if(!teacher||id!==generation||env.document.hidden)return
    quiet()
    say(button,responses[clip],{clip,follow},true)
  }
  return {
    prepare,play,speak,stop,narrate,result,whenStarted,whenDone,
    tilawah(button){
      const id=button.dataset.tilawah,same=reading?.button===button
      stop()
      if(!same&&!env.document.hidden&&Object.hasOwn(sidik,id))say(button,'',{tilawah:id})
      return whenDone(button)
    },
    get reciting(){return !!reading?.tilawah},
    get speaking(){return !!reading},
    // ID berasal dari naskah yang dibundel. Suara mandiri tetap bisa diputar saat Guru otomatis mati.
    dialogue(button,{role,text,clip},manual=false){
      stop()
      button.dataset.oleh=role
      if(!env.document.hidden&&(manual||teacher))say(button,text,{recording:clip},!manual)
      return whenDone(button)
    },
    get generation(){return generation},
    preview(){stop();return play('win',true)},
    get enabled(){return effects},
    get teacher(){return teacher},
    get slow(){return slow},
    toggle(){stop();effects=!effects;save();if(effects)play('win',true);else idle()},
    toggleTeacher(){stop();teacher=!teacher;save()},
    setSlow(value){stop();slow=value;save()},
    pause(){stop();idle()}
  }
}
