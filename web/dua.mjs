import {initFaces} from './wajah.mjs'
import {toy} from './bobot-toy.mjs'
import {armArt,svg,arrow,star,bulb,at,place,translate,clamp,blend,rad} from './neraca.mjs'

// The order in each pan is also its stacking order. The arm only feels mass.
export const weights=Object.freeze({kapal:1,kompas:2,roket:3,kamera:4,koper:5,peti:7})
const pieces=Object.keys(weights)
const pans=['left','right']
const sideName={left:'kiri',right:'kanan',tray:'meja'}
const storageKey='arkana.ja1.dua.v1'
const empty=()=>({left:[],right:[]})
const total=ids=>ids.reduce((n,id)=>n+weights[id],0)
const locationOf=(state,id)=>pans.find(side=>state[side].includes(id))||'tray'
const solutions=['4+7','1+3+7']
export function put(state,id,side){
  if(!pieces.includes(id)||![...pans,'tray'].includes(side)||side===locationOf(state,id))return state
  const next=empty()
  for(const p of pans)next[p]=state[p].filter(item=>item!==id)
  if(side!=='tray')next[side].push(id)
  return next
}
export function weigh(state){
  const left=total(state.left),right=total(state.right)
  const remaining=pieces.length-state.left.length-state.right.length
  // A mirror image or different insertion order is still the same partition.
  const key=remaining||left!==right?'':state[locationOf(state,'peti')].map(id=>weights[id]).sort().join('+')
  return {left,right,remaining,key}
}
export function restore(data){
  const state=empty(),seen=new Set()
  for(const p of pans){
    for(const id of Array.isArray(data?.[p])?data[p]:[]){
      if(!pieces.includes(id)||seen.has(id))continue
      state[p].push(id)
      seen.add(id)
    }
  }
  return {state,stars:solutions.filter(key=>Array.isArray(data?.stars)&&data.stars.includes(key))}
}

// Prefer a new discovery, then a plan that preserves the most existing placements.
export function stepFor(state,stars=[]){
  const plans=[]
  for(const key of solutions)for(const side of pans){
    const other=side==='left'?'right':'left'
    const plan=[]
    for(const id of pieces){
      const from=locationOf(state,id)
      const to=key.split('+').includes(String(weights[id]))?side:other
      if(from!==to)plan.push({id,to,from})
    }
    plans.push({plan,cost:plan.length+Number(stars.includes(key))*10})
  }
  const {plan}=plans.sort((a,b)=>a.cost-b.cost)[0]
  const {left,right}=weigh(state)
  const lighter=left>right?'right':'left'
  return plan.find(move=>move.to===lighter&&move.from!=='tray')||
    plan.find(move=>move.to===lighter)||plan[0]
}

function panel(grade,icon){
  return `<section id="neraca" data-mode="dua" aria-label="Dua Piring">
    <div class="bob-top">
      <a class="bob-round" href="#/main/timbang/${grade}/1" aria-label="Kembali ke Timbang Tepat">${icon('back',25)}</a>
      <div class="bob-title"><h1>Dua Piring</h1><div class="bob-stars" role="img">${star+star}</div></div>
      <button class="bob-round" data-action="faces"></button>
      <button class="bob-round" data-action="sound" aria-label="Pengaturan suara" aria-haspopup="dialog">${icon('sound',23)}</button>
    </div>
    <div class="bob-advice">
      <button class="bob-listen" aria-label="Dengarkan" data-ucap="" aria-pressed="false">${icon('sound',23)}${icon('stop',18)}</button>
      <p role="status"></p>
    </div>
    <div class="bob-field">
      <div class="bob-dock"></div>
      <div class="bob-rig">
        <div class="dua-count" aria-hidden="true"><span></span><strong></strong><span></span></div>
        ${pans.map(p=>`<div class="bob-drop" data-zone="${p}" aria-hidden="true"><span>${arrow}</span></div>`).join('')}
        ${svg('0 0 1000 900',armArt(),'bob-scale')}
        ${pans.map(p=>`<button class="bob-weight" data-pan="${p}" aria-label="Piring ${sideName[p]}"></button>`).join('')}
        <button data-tray aria-label="Kembalikan benda ke meja"></button>
        ${pieces.map(id=>`<div class="bob-slot" aria-hidden="true"><i></i><b>${weights[id]}</b></div>
          <button class="bob-piece" data-toy="${id}">${toy(id)}<b>${weights[id]}</b></button>`).join('')}
      </div>
      <div class="bob-party" aria-hidden="true"></div>
    </div>
    <div class="bob-bar">
      <button data-action="undo" class="bob-round" aria-label="Batalkan langkah terakhir">${icon('rotateL',23)}</button>
      <button data-action="hint" class="bob-cta">${bulb}Petunjuk</button>
      <button data-action="again" class="bob-cta" hidden></button>
      <button data-action="reset" class="bob-round" aria-label="Ulangi dari awal">${icon('reset',22)}</button>
    </div>
  </section>`
}

const angleFor=(state,extent)=>extent*Math.tanh((total(state.right)-total(state.left))/6)
export function balanceGame({page,icon,sound,grade}){
  let saved
  try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
  let {state,stars}=restore(saved)
  page('Dua Piring',panel(grade,icon))
  const root=document.querySelector('#neraca')
  const $=q=>root.querySelector(q),action=n=>$('[data-action="'+n+'"]')
  const field=$('.bob-field'),rig=$('.bob-rig'),tray=$('[data-tray]'),listen=$('.bob-listen')
  const buttons=new Map(pieces.map(id=>[id,$('[data-toy='+id+']')]))
  const slots=[...root.querySelectorAll('.bob-slot')]
  const count=$('.dua-count'),party=$('.bob-party')
  const plates=pans.map(side=>({side,joint:$('.bob-'+side),badge:$('[data-pan='+side+']'),drop:$('[data-zone='+side+']')}))
  const beam=$('.bob-beam'),needle=$('.bob-needle')
  const history=[],positions=new Map(),flights=new Map()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const controller=new AbortController()
  const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:controller.signal})
  const clearFaces=initFaces(root,action('faces'))
  let drag,chosen,layout,frame=0,last=0,angle=0,speed=0,hints=0,live=true,won=false
  let coach,celebration,landing,wave,newDiscovery=false
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify({...state,stars}))}catch{}
  }
  function speak(message,full=message){
    $('.bob-advice p').textContent=message
    listen.dataset.ucap=full
    listen.setAttribute('aria-label','Dengarkan. '+full)
  }
  function stop(){
    clearTimeout(coach);clearTimeout(celebration);clearTimeout(landing);clearTimeout(wave)
    $('.bob-guide')?.remove()
    party.replaceChildren()
    sound.stop()
  }
  function request(){
    if(!frame&&live&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function measure(){
    const w=field.clientWidth,h=field.clientHeight
    if(!w||!h)return
    const width=Math.min(w*.987,h*1.13,1090),k=width/1000,H=h/k
    const tall=H>=1240,t=clamp((H-885)/680,0,1)
    const size=tall?clamp((H-740)*.27,180,218):clamp(154*w/width,154,189)
    const foot=H-85,spacing=clamp((w/width)*162,162,205)
    const base=foot-size-(tall?size+86:0)-47
    const pivot=base*.73,lift=80+t*36,extent=12+t*7
    const home=pieces.map((_,i)=>tall?{x:500+(i%3-1)*292,y:foot-(i<3?size+86:0)}:
      {x:500+(i-2.5)*spacing,y:foot})
    layout={width,k,H,base,pivot,lift,extent,size,home}
    angle=angleFor(state,extent);speed=0
    rig.style.width=width+'px'
    rig.style.left=(w-width)/2+'px'
    rig.style.setProperty('--unit',k+'px')
    $('.bob-scale').setAttribute('viewBox','0 0 1000 '+H)
    $('.bob-dock').style.top=(base-42)*k+'px'
    root.style.setProperty('--sky-height',(field.offsetTop+(base-42)*k)*1.16+'px')
    $('.bob-column').setAttribute('d',`M457 ${pivot}H543L558 ${base-85}H442Z`)
    at($('.bob-base'),0,base);at($('.bob-floor-shadow'),0,base);at($('.bob-pivot'),500,pivot)
    for(const {joint} of plates)at(joint.querySelector('.bob-bowl'),0,-lift)
    tray.style.top=(base+18)*k+'px'
    for(const [i,slot] of slots.entries())place(slot,home[i].x*k,home[i].y*k)
    flights.clear()
    request()
  }

  function actor(id,x,y,size,now){
    const btn=buttons.get(id),moving=flights.get(id)
    const {k}=layout
    let roll=0
    if(drag?.moved&&id===drag.id){
      size=196
      x=drag.x;y=drag.y+46
      if(!reduced.matches)roll=clamp(drag.sway,-14,14)
    }else if(moving){
      const p=reduced.matches?1:clamp((now-moving.time)/moving.duration,0,1)
      const ease=1-(1-p)**3,arc=Math.sin(Math.PI*p)
      x=blend(moving.x,x,ease)
      y=blend(moving.y,y,ease)-arc*moving.jump
      size=blend(moving.size,size,ease)
      roll=moving.tilt*arc
      if(p===1)flights.delete(id)
    }
    positions.set(id,{x,y,size})
    btn.style.transform=`translate3d(${(x-100)*k}px,${(y-200)*k}px,0) rotate(${roll}deg) scale(${size/200})`
  }
  function fly(id){
    if(reduced.matches)return
    const t=performance.now()
    for(const [name,p] of positions){
      const main=id===name
      flights.set(name,{...p,time:t,duration:main?360:230,jump:main?Math.min(98,Math.max(0,p.y-p.size)*.38):0,
        tilt:main?(p.x<500?10:-10):0})
    }
  }
  function draw(now){
    frame=0
    if(!layout||!live||document.hidden)return
    const {k,pivot,lift,extent,home,size}=layout
    // Lifting a piece removes its weight immediately, including on a transfer.
    const load=drag?.moved?drag.rest:state
    const desired=angleFor(load,extent)
    let dt=clamp((now-last)/1000,0,.05)
    last=now
    while(dt>0){
      const step=Math.min(dt,1/120)
      speed+=(150*(desired-angle)-15*speed)*step
      angle+=speed*step
      dt-=step
    }
    if(reduced.matches||Math.abs(speed)<.09&&Math.abs(desired-angle)<.02){angle=desired;speed=0}
    const dx=294*Math.cos(angle*rad),dy=294*Math.sin(angle*rad)
    beam.setAttribute('transform',translate(500,pivot)+' rotate('+angle+')')
    needle.setAttribute('transform','rotate('+angle/extent*61+')')
    for(const {side,joint,badge,drop} of plates){
      const sign=side==='left'?-1:1
      const x=500+sign*dx,y=pivot+sign*dy-lift
      at(joint,x,y+lift)
      place(badge,x*k,(y+45)*k)
      place(drop,(x-198)*k,(y-196)*k)
      const group=load[side],n=group.length
      const cols=n>4?3:Math.min(n,2)
      const span=n<=1?187:n===2?169:n<=4?144:123
      group.forEach((id,i)=>{
        const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols)
        actor(id,x+(i%cols-(count-1)/2)*span,y-row*span,span,now)
      })
    }
    pieces.forEach((id,i)=>{
      if(locationOf(load,id)==='tray')actor(id,home[i].x,home[i].y,size,now)
    })
    if(angle!==desired||speed||flights.size)request()
  }

  function amounts(load,preview){
    const values=weigh(load)
    const next=preview?weigh(preview):values
    for(const {side,badge,drop} of plates){
      const n=values[side]
      drop.dataset.empty=String(!load[side].length)
      badge.textContent=n
      badge.setAttribute('aria-label','Piring '+sideName[side]+', berat '+n)
      if(next[side]!==n)badge.dataset.preview=next[side]
      else delete badge.dataset.preview
    }
    const diff=next.right-next.left
    count.firstElementChild.textContent=next.left
    count.lastElementChild.textContent=next.right
    count.querySelector('strong').textContent=diff>0?'<':diff<0?'>':'='
    count.classList.toggle('even',!diff&&!!next.left)
    count.classList.toggle('preview',!!preview)
  }
  function pose(){
    const {left,right}=weigh(state)
    const heavy=left===right?'':left>right?'left':'right'
    for(const [id,btn] of buttons){
      const side=locationOf(state,id)
      btn.dataset.mood=drag?.moved&&drag.id===id?'drag':chosen===id?'wave':
        won||left===right&&side!=='tray'?'win':side===heavy?'heavy':'idle'
    }
  }
  function update(){
    const {left,right,remaining,key}=weigh(state)
    Object.assign(root.dataset,{left,right,win:won?'yes':'no',state:key?'equal':left===right?'level':'tilt'})
    action('undo').disabled=!history.length
    action('reset').disabled=remaining===pieces.length
    action('hint').hidden=won
    action('again').hidden=!won
    if(chosen)root.dataset.choose=chosen
    else delete root.dataset.choose
    const group=$('.bob-stars')
    group.setAttribute('aria-label',stars.length+' dari dua cara ditemukan')
    Array.from(group.children,(s,i)=>s.classList.toggle('lit',i<stars.length))
    for(const [i,id] of pieces.entries()){
      const side=locationOf(state,id),btn=buttons.get(id)
      btn.dataset.aboard=side==='tray'?'no':'yes'
      btn.setAttribute('aria-label',id+', berat '+weights[id]+', di '+sideName[side])
      btn.setAttribute('aria-pressed',String(chosen===id))
      slots[i].classList.toggle('empty',side!=='tray')
    }
    amounts(state)
    pose()
    if(chosen)speak('Pilih piring kiri, kanan, atau meja.')
    else if(key)speak('Seimbang! Kedua sisi sama berat.')
    else if(remaining===6)speak('Taruh semua benda agar seimbang.',
      'Seret benda ke piring kiri atau kanan. Coba buat kedua sisi sama berat. Gunakan semua benda.')
    else if(left===right)speak('Sudah rata! Masih ada '+remaining+' benda di meja.')
    else{
      const side=left>right?'Kiri':'Kanan'
      const message=side+' lebih berat '+Math.abs(left-right)+'. '+(remaining?'Coba isi sisi lain.':'Coba pindahkan benda.')
      speak(message,'Kiri '+left+'. Kanan '+right+'. '+message)
    }
    request()
  }
  function announceWin(replay=false){
    const {key}=weigh(state)
    if(!key||!live||drag||chosen)return
    const fresh=newDiscovery||!stars.includes(key)
    newDiscovery=false
    if(!stars.includes(key))stars.push(key)
    won=true
    persist()
    update()
    const all=stars.length===2
    const reason=all?'Dua cara ditemukan!':fresh?'Seimbang!':'Cara yang sama!'
    const expr=side=>state[side].map(id=>weights[id]).join(' + ')
    speak(expr('left')+' = '+expr('right'),reason+' Kiri sebelas. Kanan sebelas. '+(all?'Hebat!':'Bisakah kamu menemukan cara lain?'))
    action('again').textContent=all?'Main lagi':'Cari cara lain'
    if(replay)return
    sound.result(listen,{clip:fresh?'misi':'teliti',cue:'win',follow:listen.dataset.ucap})
    if(reduced.matches)return
    const colors=['#fc5e77','#ffec62','#5af0d7','#fff','#9052ff']
    party.innerHTML=Array.from({length:30},(_,i)=>`<i style="left:${i*37%100}%;background:${colors[i%5]};--delay:${i%7*.06}s;--dx:${i%2?2:-2}em"></i>`).join('')
    celebration=setTimeout(()=>party.replaceChildren(),2100)
  }

  function commit(next,id='',remember=true){
    stop()
    if(remember&&state!==next){
      history.push(state)
      if(history.length>64)history.shift()
    }
    state=next
    chosen=null
    hints=0
    won=false
    fly(id)
    // Record a discovery immediately, even if the child moves again mid-bounce.
    const {key,left,right}=weigh(state)
    newDiscovery=!!key&&!stars.includes(key)
    if(newDiscovery)stars.push(key)
    persist()
    update()
    sound.play(id&&locationOf(state,id)!=='tray'?'place':'take')
    if(id&&!reduced.matches){
      landing=setTimeout(()=>{
        buttons.get(id).dataset.mood='land'
        landing=setTimeout(pose,295)
      },275)
    }
    if(key)celebration=setTimeout(()=>announceWin(),reduced.matches?70:615)
    else if(id){
      if(left===right&&left)sound.play('right')
      coach=setTimeout(()=>{if(!drag&&!document.querySelector('dialog[open]'))sound.narrate(listen)},750)
    }
  }

  function select(id){
    stop()
    if(chosen===id)chosen=null
    else chosen=id
    update()
    sound.play(chosen?'take':'place')
    if(chosen)sound.narrate(listen)
    else if(weigh(state).key)announceWin(true)
  }
  function chooseZone(side){
    if(!chosen||drag)return
    const next=put(state,chosen,side)
    if(next===state)select(chosen)
    else commit(next,chosen)
  }

  function hint(){
    if(won||drag||weigh(state).key)return
    stop()
    chosen=null
    update()
    hints=Math.min(3,hints+1)
    const {id,to,from}=stepFor(state,stars)
    const {left,right}=weigh(state)
    const message=hints===1?(left===right?'Coba pasangkan satu benda berat dengan beberapa benda ringan.':'Perhatikan jarum. Sisi mana yang turun?'):
      hints===2?'Semua benda beratnya 22. Bisakah setiap piring berisi 11?':
      'Pindahkan '+id+' dari '+sideName[from]+' ke piring '+sideName[to]+'.'
    speak(message)
    if(hints===3){
      const start=positions.get(id)
      const {H,pivot,lift}=layout
      const sign=to==='left'?-1:1
      const x=500+sign*294*Math.cos(rad*angle),y=pivot+sign*294*Math.sin(rad*angle)-lift-28
      buttons.get(id).dataset.mood='wave'
      if(start&&!reduced.matches){
        const path=`M${start.x} ${start.y-start.size/2} Q500 ${Math.min(start.y,y)-125} ${x} ${y}`
        rig.insertAdjacentHTML('beforeend',svg('0 0 1000 '+H,`<path d="${path}"/><circle r="18"><animateMotion path="${path}" dur="1.2s" repeatCount="2" fill="freeze"/></circle>`,'bob-guide'))
      }
      wave=setTimeout(()=>{$('.bob-guide')?.remove();pose()},2500)
    }
    if(sound.teacher)sound.narrate(listen)
    else sound.speak(listen)
  }

  function zone(e){
    const x=(e.clientX-drag.rect.left)/layout.k
    const y=(e.clientY-drag.rect.top)/layout.k
    if(x< -90||x>1090||y<0||y>layout.H)return ''
    if(y>layout.base-15)return 'tray'
    if(Math.abs(x-500)<42)return ''
    return x<500?'left':'right'
  }
  let consumed=null
  function begin(e,id){
    if(drag||e.button||!e.isPrimary||!layout)return
    consumed=null
    const button=buttons.get(id)
    button.setPointerCapture(e.pointerId)
    drag={id,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,prev:e.clientX,
      moved:false,rect:rig.getBoundingClientRect(),rest:put(state,id,'tray')}
    sound.prepare()
  }
  function move(e){
    if(drag?.pointer!==e.pointerId)return
    const {id}=drag
    if(!drag.moved){
      if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return
      stop()
      drag.moved=true
      if(chosen)buttons.get(chosen).setAttribute('aria-pressed','false')
      chosen=null
      delete root.dataset.choose
      root.dataset.carry=id
      buttons.get(id).setAttribute('aria-pressed','false')
      flights.delete(id)
      pose()
      sound.play('take')
    }
    drag.sway=drag.prev-e.clientX
    drag.prev=e.clientX
    drag.x=(e.clientX-drag.rect.left)/layout.k
    drag.y=(e.clientY-drag.rect.top)/layout.k
    const where=zone(e)
    if(where!==drag.over){
      drag.over=where
      root.dataset.hover=where
      amounts(drag.rest,pans.includes(where)?put(drag.rest,id,where):null)
    }
    request()
  }
  function drop(e,cancel=false){
    if(!drag||e&&drag.pointer!==e.pointerId)return
    const {id,moved}=drag
    const side=cancel?'':zone(e)
    drag=null
    delete root.dataset.hover
    delete root.dataset.carry
    if(!moved){
      if(cancel&&weigh(state).key)announceWin()
      return
    }
    consumed=id
    const next=side?put(state,id,side):state
    if(next!==state)commit(next,id)
    else{
      fly(id)
      update()
      if(weigh(state).key)announceWin(won)
    }
  }

  for(const [id,b] of buttons){
    on(b,'pointerdown',e=>begin(e,id))
    on(b,'pointermove',move)
    // Chrome can treat a quick drag as a fling and swallow the next tap on a button, so moves are held here.
    b.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false,signal:controller.signal})
    on(b,'pointerup',e=>drop(e))
    on(b,'pointercancel',e=>drop(e,true))
    on(b,'lostpointercapture',e=>drop(e,true))
    on(b,'click',e=>{
      if(consumed===id&&e.detail){consumed=null;return}
      if(drag)return
      const side=locationOf(state,id)
      if(chosen&&chosen!==id&&side!=='tray'&&locationOf(state,chosen)!==side)chooseZone(side)
      else select(id)
    })
  }
  for(const {badge,drop,side} of plates){
    on(badge,'click',()=>chooseZone(side))
    on(drop,'click',()=>chooseZone(side))
  }
  on(tray,'click',()=>chooseZone('tray'))
  on(action('reset'),'click',()=>{if(!drag)commit(empty())})
  on(action('undo'),'click',()=>{if(!drag&&history.length)commit(history.pop(),'',false)})
  on(action('again'),'click',()=>{
    if(drag)return
    history.length=0
    commit(empty(),'',false)
    buttons.get(pieces[0]).focus({preventScroll:true})
  })
  on(action('hint'),'click',hint)
  on(listen,'click',()=>clearTimeout(coach))
  on(action('sound'),'click',()=>clearTimeout(coach))
  on(root,'contextmenu',e=>e.preventDefault())
  on(root,'keydown',e=>{if(e.key==='Escape'&&chosen)select(chosen)})
  on(window,'blur',()=>drop(null,true))
  on(document,'visibilitychange',()=>{
    if(document.hidden){drop(null,true);clearTimeout(coach)}
    else request()
  })
  on(reduced,'change',request)
  const observer=new ResizeObserver(()=>{drop(null,true);measure()})
  observer.observe(field)
  measure()
  update()
  if(weigh(state).key)announceWin(true)
  else sound.narrate(listen)
  return {destroy(){
    live=false
    stop()
    clearFaces()
    observer.disconnect()
    controller.abort()
    cancelAnimationFrame(frame)
  }}
}
