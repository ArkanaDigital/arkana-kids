import {ucap} from './ucapan.mjs'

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
  retry: [0, .18, .72, .82],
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

export function createSound(env, warn){
  let effects=true, slow=false
  try{
    const saved=JSON.parse(env.localStorage.getItem(key))
    effects=saved?.effects!==false
    slow=saved?.slow===true
  }catch{/* Settings still work in memory. */}
  function save(){
    try{env.localStorage.setItem(key,JSON.stringify({effects,slow}))}catch{}
  }
  let ctx, buffer, playing, suspendTimer, serial=0, lastTap=-Infinity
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
  // iOS can route Web Audio to the ringer. Use media volume for an effect,
  // then relinquish the session on mute, backgrounding or inactivity.
  function prepare(){
    if(!effects||reading||env.document.hidden)return
    clearTimeout(suspendTimer)
    suspendTimer=setTimeout(idle,6000)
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
        buffer=null
      }
      // Call resume before leaving the gesture, and wait for it before playing.
      const ready=ctx.state==='running'?null:bounded(ctx.resume(),1500)
      buffer??=bounded(env.fetch(file).then(r=>{
        if(!r.ok)throw Error()
        return r.arrayBuffer()
      }).then(bytes=>ctx.decodeAudioData(bytes)),5000).catch(()=>{buffer=null})
      return Promise.all([buffer,ready]).then(([data])=>ctx.state==='running'?data:null).catch(()=>null)
    }catch{/* The media element below is independent of Web Audio. */}
  }
  function playBuffer(data,[offset,length,speed,volume]){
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
    }
    playing=sound
    sound.start(0,offset,length)
  }
  async function playMedia([offset,length,speed,volume]){
    // Limit playback even on browsers that ignore media fragment end times.
    const audio=new env.Audio(file+'#t='+offset+','+(offset+length))
    let timer
    const stop=()=>{clearTimeout(timer);audio.pause()}
    playing={stop}
    audio.currentTime=offset
    audio.playbackRate=speed
    audio.volume=volume
    audio.onplaying=()=>{clearTimeout(timer);timer=setTimeout(stop,1000*length/speed)}
    try{await bounded(audio.play(),5000)}
    catch(error){stop();throw error}
  }
  async function play(name,report=false){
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
    if(data){
      try{playBuffer(data,cues[name]);return true}catch{}
    }
    try{
      await playMedia(cues[name])
      return ticket===serial
    }catch{
      if(report&&ticket===serial)warn(noEffect)
      return false
    }
  }
  function stop(){
    if(!reading)return
    clearTimeout(watchdog)
    reading.button.setAttribute('aria-pressed','false')
    reading=null // Ignore late callbacks from an interrupted utterance.
    try{synth.cancel()}catch{}
  }
  function speak(button){
    const same=reading?.button===button
    stop()
    if(same)return
    quiet()
    idle()
    if(!synth||!env.SpeechSynthesisUtterance)return warn(noVoice)
    try{
      const voices=synth.getVoices()
      const id=voices.filter(v=>/^(id|in)(?:[-_]|$)/i.test(v.lang))
      const voice=id.find(v=>v.localService)||id[0]
      // Some mobile browsers return an empty list until the first utterance.
      if(voices.length&&!voice)return warn(noVoice)
      const parts=phrases(ucap(button.dataset.ucap))
      const session={button}
      reading=session
      button.setAttribute('aria-pressed','true')
      function fail(){
        if(reading!==session)return
        stop()
        warn(noVoice)
      }
      function next(){
        if(reading!==session)return
        clearTimeout(watchdog)
        if(!parts.length){
          reading=null
          button.setAttribute('aria-pressed','false')
          return
        }
        try{
          const line=new env.SpeechSynthesisUtterance(parts.shift())
          session.line=line
          if(voice)line.voice=voice
          line.lang='id-ID'
          line.rate=slow ? .74 : .92
          line.onend=next
          line.onerror=fail
          line.onstart=()=>{
            if(reading!==session)return
            clearTimeout(watchdog)
            watchdog=setTimeout(fail,45000)
          }
          watchdog=setTimeout(fail,9000)
          synth.speak(line)
        }catch{fail()}
      }
      next()
    }catch{stop();warn(noVoice)}
  }
  return {
    prepare,play,speak,stop,
    preview(){stop();return play('win',true)},
    get enabled(){return effects},
    get slow(){return slow},
    toggle(){effects=!effects;save();if(effects)play('win',true);else{quiet();idle()}},
    setSlow(value){stop();slow=value;save()},
    pause(){stop();quiet();idle()}
  }
}
