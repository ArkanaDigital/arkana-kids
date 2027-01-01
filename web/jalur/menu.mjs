import {codeId} from './progres.mjs'
import {lines} from './dialog.mjs'
export {codeId}

const marks={
  ipa:'M8 3h8M10 3v7L4 19q-.8 2 2 2h12q2.8 0 2-2l-6-9V3M8 14q2-1 4 0t4 0',
  tauhid:'M16 3A9.5 9.5 0 1 0 21 16 10 10 0 0 1 16 3ZM5 3v4M3 5h4',
  bahasa:'M4 5h16v11h-8l-5 4v-4H4ZM8 12l2.5-5 2.5 5m-4-1.7h3M16 7v5',
  math:'M4 7h7M7.5 3.5v7M15 7h6M4.5 15.5l6 6m0-6-6 6M15 16h6M15 20h6'
}
export function menu(subject,icon){
  return '<nav class="jalur-nav" aria-label="Mata pelajaran">'+
    [['math','Matematika'],['ipa','IPA<span> / Science</span>'],['tauhid','Tauhid'],['bahasa','Bahasa']].map(([key,label])=>
      '<a href="#/'+(key==='math'?'':key)+'" aria-current="'+((subject==='ruang'?'math':subject)===key?'page':'false')+'">'+
      '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none"><path d="'+marks[key]+'"/></svg><b>'+label+'</b></a>'
    ).join('')+'<button type="button" aria-label="Dengarkan pilihan pelajaran" data-jalur-menu>'+icon('sound')+'</button></nav>'
}

export function listenMenu(button,sound){
  if(button.getAttribute('aria-pressed')==='true')sound.stop()
  else sound.dialogue(button,lines['UI-01'],true)
}

// Saat game dibuka, kendali kemudi dan panelnya diambil alih oleh game.
// Deteksi tepi mencegah satu tekanan ikut memilih tombol layar berikut.
export function menusWithGamepad(){
  if(!navigator.getGamepads)return
  let previous=[],handle,padIndex,repeat=0
  function tick(now){
    let pads
    try{pads=Array.from(navigator.getGamepads()).filter(Boolean)}catch{return}
    if(!pads.length){handle=0;previous=[];return}
    handle=requestAnimationFrame(tick)
    const pad=pads.find(p=>p.buttons.some(b=>b.pressed))||pads.find(p=>p.index===padIndex)||pads[0]
    const down=pad.buttons.map(b=>b.pressed),last=previous
    if(padIndex!==pad.index){previous=down;padIndex=pad.index;return}
    const vertical=pad.axes[1]||0,horizontal=pad.axes[0]||0
    down[12]||=vertical<-.65;down[13]||=vertical>.65
    down[14]||=horizontal<-.65;down[15]||=horizontal>.65
    previous=down
    const dialog=document.querySelector('dialog[open]')
    if(document.hidden||(!dialog&&document.querySelector('[data-final-play]')))return
    const pressed=k=>down[k]&&!last[k]
    const dir=[12,13,14,15].find(k=>down[k])
    if(pressed(1)){
      const back=document.querySelector('[data-jalur-back],#utama .back')
      if(dialog)dialog.querySelector('[data-action=dismiss]')?.click()
      else if(back)back.click()
      else if(location.hash!=='#/')location.hash='#/'
      return
    }
    if(!pressed(0)&&(dir===undefined||(!pressed(dir)&&now<repeat)))return
    const scope=dialog||document
    // Chrome dapat melaporkan kotak tautan di dalam <details> tertutup
    // walaupun focus() di sana tidak memindahkan fokus dari <summary>.
    const focusable=[...scope.querySelectorAll('a[href],button:not(:disabled),summary,input:enabled,select:enabled')].filter(b=>
      !b.closest('[inert],.skip,details:not([open]) > :not(summary)')&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible')
    if(!focusable.length)return
    const index=focusable.indexOf(document.activeElement)
    repeat=now+(pressed(dir)?380:175)
    // Arah atas dan bawah tetap untuk berpindah fokus. Pilihan asli browser
    // tidak bisa dibuka dengan klik dari Gamepad API di semua perangkat.
    const select=focusable[index]
    if(select?.matches('.jl-pilih select')&&(dir===14||dir===15||pressed(0))){
      const count=select.options.length
      select.selectedIndex=(select.selectedIndex+(dir===14?-1:1)+count)%count
      select.dispatchEvent(new Event('change',{bubbles:true}))
      return
    }
    if(pressed(0)&&index>=0)return focusable[index].click()
    const n=index<0?Math.max(0,focusable.findIndex(b=>b.closest('main'))):(index+([12,14].includes(dir)?-1:1)+focusable.length)%focusable.length
    focusable[n].focus({preventScroll:true})
    focusable[n].scrollIntoView({block:'nearest',inline:'nearest'})
  }
  const start=()=>{if(!handle)handle=requestAnimationFrame(tick)}
  window.addEventListener('gamepadconnected',start)
  start()
}
