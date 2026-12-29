import {ucap} from './ucapan.mjs'

const key='arkana.ja1.sound.v1'
const noVoice='Suara belum tersedia. Aktifkan suara bahasa Indonesia di perangkatmu, lalu coba lagi.'
// Offset and length in seconds, playback rate and volume. The first 180 ms
// contain a wooden tap. The rest of the mono recording contains two pops.
const cues={
  tap:   [0, .18, 1.10, .48],
  place: [0, .18, .90, .68],
  take:  [.29, .31, 1.23, .45],
  retry: [0, .18, .72, .55],
  win:   [.18, .42, 1, .67]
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
  // Create and resume only from a gesture, including before an async grade.
  function prepare(){
    if(!effects||reading||env.document.hidden)return
    try{
      ctx??=new (env.AudioContext||env.webkitAudioContext)()
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
      buffer??=env.fetch('/assets/ketuk.wav').then(r=>{
        if(!r.ok)throw Error()
        return r.arrayBuffer()
      }).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{buffer=null})
      clearTimeout(suspendTimer)
      suspendTimer=setTimeout(()=>ctx.suspend().catch(()=>{}),12000)
      return buffer
    }catch{/* Audio is optional. */}
  }
  async function play(name){
    const now=Date.now()
    if(name==='tap'&&now-lastTap<80)return
    if(name==='tap')lastTap=now
    const ticket=++serial
    const data=await prepare()
    if(!data||ticket!==serial||reading||!effects||env.document.hidden||Date.now()-now>650)return
    try{
      quiet()
      const [offset,length,speed,volume]=cues[name]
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
    }catch{/* A disabled audio device must never interrupt play. */}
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
    get enabled(){return effects},
    get slow(){return slow},
    toggle(){effects=!effects;save();if(effects)play('win');else quiet()},
    setSlow(value){stop();slow=value;save()},
    pause(){stop();quiet();clearTimeout(suspendTimer);ctx?.suspend().catch(()=>{})}
  }
}
