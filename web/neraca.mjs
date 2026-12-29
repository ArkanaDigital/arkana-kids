import {initFaces} from './wajah.mjs'
import {toy} from './bobot-toy.mjs'

// Buat 5 records combinations. Reversing the addition doesn't earn a second star.
const names=['lonceng','apel','susu','kado']
const goal=5
const storageKey='arkana.ja1.teluk.v1'
export const sum=ids=>ids.reduce((s,id)=>s+names.indexOf(id)+1,0)
export const resultKey=ids=>sum(ids)===goal?ids.map(id=>names.indexOf(id)+1).sort().join('+'):''
export function restore(data){
  return {
    tray:Array.isArray(data?.tray)?[...new Set(data.tray.filter(id=>names.includes(id)))]:[],
    stars:['1+4','2+3'].filter(key=>Array.isArray(data?.stars)&&data.stars.includes(key)),
    faces:data?.faces!==false
  }
}
const clamp=(n,min,max)=>Math.min(max,Math.max(n,min))
const blend=(x,y,t)=>x+(y-x)*t
const mark='<path d="M12 2 15.2 8.1 22 9.3 17 14.3 18 21 12 17.9 6 21 7 14.3 2 9.3 8.8 8.1Z"/>'
const svg=(view,inside,cls='')=>`<svg aria-hidden="true" class="${cls}" viewBox="${view}" xmlns="http://www.w3.org/2000/svg">${inside}</svg>`
const bulb=svg('0 0 24 24','<path fill="#fff9c3" d="M9 16c0-2-4-3-4-8A7 7 0 0 1 19 8c0 5-4 6-4 8z"/><path d="M9 19h6M11 22h2M12 16v-5L10 9m2 2 2-2"/>','bob-i')
const arrow=svg('0 0 50 58','<path d="M18 11 Q18 5 25 5T32 11V30L38 24Q45 21 46 29L29 49Q25 53 21 49L4 29Q5 21 12 24L18 30Z" stroke="#fff" stroke-width="4" stroke-linejoin="round" fill="#ffb11a"/>','bob-arrow')
const star=svg('0 0 24 24',mark,'bob-star')

function armArt(){
  // Everything rotating about the fulcrum shares the same coordinate system.
  return `<defs>
    <linearGradient id="bob-brass" x2="0" y2="1"><stop stop-color="#fff29b"/><stop offset=".24" stop-color="#ffce36"/><stop offset=".8" stop-color="#ff9e1c"/><stop offset="1" stop-color="#e97111"/></linearGradient>
    <linearGradient id="bob-enamel" x2="0" y2="1"><stop stop-color="#63eeeb"/><stop offset=".22" stop-color="#22bdda"/><stop offset=".87" stop-color="#1480bf"/><stop offset="1" stop-color="#124b91"/></linearGradient>
    <linearGradient id="bob-stand"><stop stop-color="#175899"/><stop offset=".25" stop-color="#56dded"/><stop offset=".67" stop-color="#1caccf"/><stop offset="1" stop-color="#15418e"/></linearGradient>
    <linearGradient id="bob-bowl" x2="0" y2="1"><stop stop-color="#fff282"/><stop offset=".55" stop-color="#ffc13b"/><stop offset="1" stop-color="#f47f25"/></linearGradient>
  </defs>
  <ellipse class="bob-floor-shadow" cx="500" cy="0" rx="202" ry="23" fill="#923f22" opacity=".32"/>
  <path class="bob-column" fill="url(#bob-stand)" stroke="#15578b" stroke-width="6"/>
  <g class="bob-base" stroke-width="6" stroke="#135492">
    <path d="M363 -14Q363 -40 409 -54Q445 -62 452 -85H548Q556 -62 591 -54Q637 -40 637 -14Z" fill="url(#bob-enamel)"/>
    <rect x="351" y="-31" width="298" height="33" rx="15" fill="url(#bob-brass)" stroke="#bc5c22"/>
    <path d="M372 -22H607" stroke="#fff6ae" stroke-linecap="round"/>
    <rect x="434" y="-101" width="132" height="26" rx="12" fill="url(#bob-brass)" stroke="#bc5c22"/>
  </g>
  <g class="bob-beam">
    <rect x="-304" y="-23" width="608" height="52" rx="25" stroke="#15437d" stroke-width="7" fill="url(#bob-enamel)"/>
    <path d="M-280 -12H280" stroke="#aeffff" stroke-width="5" stroke-linecap="round"/>
    <path d="M-266 6H266" stroke="#12639c" stroke-width="6" stroke-linecap="round"/>
  </g>
  ${['left','right'].map(side=>`<g class="bob-${side}">
    <path d="M-13 0V-83H13V0Z" stroke="#184573" stroke-width="7" fill="url(#bob-stand)"/>
    <circle cy="1" r="29" fill="url(#bob-brass)" stroke="#164776" stroke-width="6"/>
    <circle cy="1" r="11" fill="#ab4925"/><circle cy="-2" r="9" fill="#fff1a2"/>
    <g class="bob-bowl">
      <path d="M-180 10Q-170 68 -54 69H54Q170 68 180 10Z" fill="url(#bob-bowl)" stroke="#b95617" stroke-width="6"/>
      <path d="M-142 35Q-115 59 -58 56M58 56Q115 59 142 35" fill="none" stroke="#fff080" stroke-width="8" stroke-linecap="round"/>
      <rect x="-189" y="-7" width="378" height="33" rx="16" stroke="#ae521e" stroke-width="6" fill="url(#bob-brass)"/>
      <ellipse rx="184" ry="14" fill="#fff199" stroke="#ef9b21" stroke-width="4"/>
      <ellipse rx="161" ry="9" fill="#dea146"/>
    </g>
  </g>`).join('')}
  <g class="bob-pivot">
    <circle r="87" cy="6" stroke="#14407d" stroke-width="6" fill="#18669e"/>
    <circle r="85" stroke="#15437d" stroke-width="6" fill="url(#bob-brass)"/>
    <circle r="66" fill="#fffbe4" stroke="#af571b" stroke-width="5"/>
    ${[-2,-1,0,1,2].map(i=>`<path transform="rotate(${i*32})" d="M0 -54v${i%2?7:13}" stroke="${i?'#5284a5':'#0cb286'}" stroke-width="8" stroke-linecap="round"/>`).join('')}
    <g class="bob-needle"><path d="M-9 0L0 -48L9 0Z" fill="#ff5b4d" stroke="#d03531" stroke-width="5" stroke-linejoin="round"/><circle r="12" fill="#215798"/></g>
    <path d="M-14 27H14M-14 39H14" fill="none" stroke="#139990" stroke-width="8" stroke-linecap="round"/>
  </g>`
}

// Shared artwork for the two balance activities.
export {armArt,svg,arrow,star,bulb,at,place,translate,clamp,blend,rad}
function panel(grade,icon){
  return `<section id="neraca" data-win="no" aria-label="Timbang Tepat">
    <div class="bob-top">
      <a href="#/arena/${grade}" aria-label="Kembali ke arena" class="bob-round">${icon('back',25)}</a>
      <div class="bob-title"><h1>Timbang Tepat</h1><div class="bob-stars">${star+star}</div></div>
      <button class="bob-round" data-action="faces" aria-label="Wajah dan anggota gerak" title="Tampilkan atau sembunyikan wajah"></button>
      <button class="bob-round" data-action="sound" aria-label="Pengaturan suara" title="Pengaturan suara" aria-haspopup="dialog">${icon('sound',23)}</button>
    </div>
    <div class="bob-advice">
      <button class="bob-listen" aria-label="Dengarkan" data-ucap="" aria-pressed="false">${icon('sound',23)}${icon('stop',18)}</button>
      <p role="status"></p>
    </div>
    <div class="bob-field">
      <div class="bob-dock"></div>
      <div class="bob-rig">
        <div class="bob-pearls" aria-hidden="true">${'<i></i>'.repeat(10)}</div>
        <div class="bob-drop" data-pan="right" aria-hidden="true"><span>${arrow}</span></div>
        <div data-tray aria-hidden="true"></div>
        ${svg('0 0 1000 800',armArt(),'bob-scale')}
        <span class="bob-weight" data-side="left" aria-label="Peti, berat 5">5</span>
        <span class="bob-weight" data-side="right" aria-hidden="true"></span>
        <div class="bob-piece" data-toy="peti" aria-hidden="true">${toy('peti')}</div>
        ${names.map((id,i)=>`<div class="bob-slot" aria-hidden="true"><i></i><b>${i+1}</b></div>
        <button class="bob-piece" data-toy="${id}">${toy(id)}<b>${i+1}</b></button>`).join('')}
      </div>
      <div class="bob-party" aria-hidden="true"></div>
    </div>
    <div class="bob-bar">
      <button data-action="undo" class="bob-round" aria-label="Batalkan langkah terakhir" title="Batalkan">${icon('rotateL',23)}</button>
      <button data-action="hint" class="bob-cta">${bulb}Petunjuk</button>
      <button data-action="again" class="bob-cta" hidden></button>
      <button data-action="reset" class="bob-round" aria-label="Ulangi dari awal" title="Ulangi">${icon('reset',22)}</button>
      <a class="bob-round bob-return" aria-label="Lanjut ke misi Timbang Tepat" href="#/main/timbang/${grade}/1">${icon('right',22)}</a>
    </div>
  </section>`
}

const weight=id=>names.indexOf(id)+1
export function guidance(ids,step,stars=[]){
  const amount=sum(ids),diff=goal-amount
  if(!diff)return 'Seimbang! Kedua sisi sama berat.'
  if(!step){
    if(!amount)return 'Geser benda ke kanan agar seimbang.'
    if(diff<0)return 'Kanan lebih berat. Coba ambil satu benda.'
    return 'Kanan lebih ringan. Mau tambah apa?'
  }
  if(step===1){
    if(!amount)return 'Peti beratnya 5. Coba taruh satu benda di kanan.'
    return diff<0?'Sisi kanan turun. Benda mana yang bisa diambil?':'Sisi kanan naik. Berapa lagi supaya jadi 5?'
  }
  if(step===2){
    if(!amount)return 'Cari dua benda yang jumlah beratnya 5.'
    if(diff>0)return 'Sudah '+amount+'. Masih kurang '+diff+'.'
    return 'Jumlahnya '+amount+'. Bagaimana mengurangi '+(-diff)+'?'
  }
  // Nudge one useful move. Sometimes the child must undo a choice before
  // they can make five. Never suggest a toy that has already been used.
  const tryPair=stars.includes('1+4')?2:1
  if(!amount)return 'Mulai dari '+names[tryPair-1]+'. Coba cari pasangannya.'
  const exact=names[Math.abs(diff)-1]
  if(exact&&ids.includes(exact)===(diff<0))return (diff<0?'Angkat ':'Tambahkan ')+exact+'. Lihat jarumnya.'
  const without=ids.find(id=>!ids.some(other=>weight(id)+weight(other)===goal))
  return 'Coba angkat '+(without||ids[0])+', lalu hitung lagi.'
}

const rad=Math.PI/180
const translate=(x,y)=>'translate('+x+' '+y+')'
const at=(node,x,y)=>node.setAttribute('transform',translate(x,y))
const place=(el,x,y)=>{el.style.transform='translate3d('+x+'px,'+y+'px,0)'}
const targetAngle=(amount,extent)=>extent*Math.atan((amount-goal)/3.8)/Math.atan(5/3.8)
const itemLabel=id=>id[0].toUpperCase()+id.slice(1)+', berat '+weight(id)

export function balanceGame({page,icon,sound,grade}){
  let memory
  try{memory=JSON.parse(localStorage.getItem(storageKey))}catch{}
  const stored=restore(memory),stars=stored.stars
  let ids=stored.tray,faces=stored.faces
  const history=[]
  const persist=()=>{
    try{localStorage.setItem(storageKey,JSON.stringify({tray:ids,stars,faces}))}catch{}
  }
  page('Timbang Tepat',panel(grade,icon))
  const root=document.querySelector('#neraca')
  const $=q=>root.querySelector(q),action=name=>$('[data-action="'+name+'"]')
  const field=$('.bob-field'),rig=$('.bob-rig'),dock=$('.bob-dock')
  const right=$('[data-pan]'),tray=$('[data-tray]'),listen=$('.bob-listen'),text=$('.bob-advice p')
  const buttons=new Map([...root.querySelectorAll('.bob-piece')].map(b=>[b.dataset.toy,b]))
  const slots=[...root.querySelectorAll('.bob-slot')]
  const pearls=$('.bob-pearls')
  function countPearls(load){
    const groups=load.flatMap(id=>Array(weight(id)).fill(id))
    for(const [i,node] of [...pearls.children].entries()){
      const fill=groups[i]?(i>=goal?'extra':groups[i]):''
      if(node.dataset.fill!==fill)node.dataset.fill=fill
    }
  }
  const plates=['left','right'].map(side=>({joint:$('.bob-'+side),badge:$('[data-side='+side+']')}))
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const controller=new AbortController()
  const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal})
  const ui={base:$('.bob-base'),foot:$('.bob-floor-shadow'),column:$('.bob-column'),
    beam:$('.bob-beam'),dial:$('.bob-pivot'),hand:$('.bob-needle')}
  let angle,vel=0,previous=0,frame=0,layout,drag=null,won=false,help=0
  let settle,coach,wave,party,landing,active=true
  const flights=new Map(),positions=new Map()

  function request(){if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(draw)}
  function measure(){
    const w=field.clientWidth,h=field.clientHeight
    if(!w||!h)return
    // Art is laid out in the same 1000-unit world as the balance. Vary the
    // stand height on tall phones instead of stretching the toys or the dial.
    const width=Math.min(w*.994,h*1.235,1150),k=width/1000,H=h/k
    const t=clamp((H-800)/620,0,1.25)
    const foot=H-85-23*t
    const spread=clamp(w/width,1,1.28)
    const size=182+32*t
    const base=foot-size-30-66*t
    const pivot=base*.735-39*t
    const lift=94+34*t
    const extent=13+8*t
    layout={width,k,H,foot,base,pivot,lift,size,t,extent,spread}
    angle=targetAngle(sum(ids),extent);vel=0
    rig.style.width=width+'px'
    rig.style.left=(w-width)/2+'px'
    rig.style.setProperty('--unit',k+'px')
    $('.bob-scale').setAttribute('viewBox','0 0 1000 '+H)
    dock.style.top=(base-48)*k+'px'
    root.style.setProperty('--sky-height',(field.offsetTop+(base-48)*k)*1.16+'px')
    pearls.style.top=(pivot*.34)*k+'px'
    pearls.style.setProperty('--bead',k*(43+12*t)+'px')
    ui.column.setAttribute('d',`M457 ${pivot}H543L558 ${base-85}H442Z`)
    at(ui.base,0,base);at(ui.foot,0,base);at(ui.dial,500,pivot)
    for(const {joint} of plates)at(joint.querySelector('.bob-bowl'),0,-lift)
    tray.style.top=(foot-size-30)*k+'px'
    for(const [index,slot] of slots.entries()){
      const x=(500+(index-1.5)*230*spread)*k
      place(slot,x,foot*k)
    }
    flights.clear()
    request()
  }

  function toyPosition(id,x,y,size,now){
    const b=buttons.get(id),flight=flights.get(id)
    let roll=0
    if(id===drag?.id&&drag.moved){
      size=layout.size*1.12
      x=drag.x;y=drag.y+size*.34
      roll=clamp(drag.sway,-12,12)
    }else if(flight){
      const phase=motion.matches?1:clamp((now-flight.start)/flight.ms,0,1)
      const ease=1-(1-phase)**3
      const arc=Math.sin(phase*Math.PI)
      x=blend(flight.x,x,ease)
      y=blend(flight.y,y,ease)-arc*flight.height
      size=blend(flight.size,size,ease)
      roll=flight.roll*arc
      if(phase>=1)flights.delete(id)
    }
    const k=layout.k,s=size*k
    positions.set(id,{x,y,size})
    // Translate and scale a square around the feet. The button's hit area
    // follows the art throughout the jump, including keyboard focus.
    b.style.transform=`translate3d(${(x-100)*k}px,${(y-200)*k}px,0) rotate(${roll}deg) scale(${s/(200*k)})`
  }
  function draw(now){
    frame=0
    if(!layout||!active||document.hidden)return
    const {k,foot,pivot,lift,extent,size,t}=layout
    const lifted=drag?.moved?drag.id:null
    const load=lifted?ids.filter(id=>id!==lifted):ids
    const desired=targetAngle(sum(load),extent)
    // Damped torsion spring. Use small bounded steps to keep slow frames stable.
    let elapsed=Math.min(.05,Math.max(0,(now-previous)/1000))
    previous=now
    while(elapsed>0){
      const dt=Math.min(elapsed,1/120)
      vel+=(144*(desired-angle)-14.8*vel)*dt
      angle+=vel*dt
      elapsed-=dt
    }
    if(motion.matches||Math.abs(vel)<.09&&Math.abs(angle-desired)<.02){angle=desired;vel=0}
    const dx=294*Math.cos(rad*angle),dy=294*Math.sin(rad*angle)
    const rx=500+dx,ry=pivot+dy-lift
    ui.beam.setAttribute('transform',translate(500,pivot)+' rotate('+angle+')')
    ui.hand.setAttribute('transform','rotate('+angle/extent*61+')')
    for(const [index,{joint,badge}] of plates.entries()){
      const side=index?1:-1
      at(joint,500+side*dx,pivot+side*dy)
      place(badge,(500+side*dx)*k,(pivot+side*dy-lift+34)*k)
    }
    place(right,(rx-198)*k,(ry-196)*k)
    toyPosition('peti',500-dx,pivot-dy-lift,213+62*t,now)
    for(const [i,id] of names.entries()){
      const index=load.indexOf(id),n=load.length
      if(index===-1)toyPosition(id,500+(i-1.5)*230*layout.spread,foot,size,now)
      else{
        const span=n===1?204+t*36:n===2?172:139
        const alone=n===1||n===3&&index===2
        const offset=alone?0:(index%2===0?-1:1)*(n>2?82:85)
        toyPosition(id,rx+offset,ry-(index>=2?span*.94:0),span,now)
      }
    }
    if(vel||angle!==desired||flights.size)request()
  }
  function fly(movingId){
    if(motion.matches)return
    for(const [id,p] of positions){
      if(id==='peti'||(!ids.includes(id)&&id!==movingId&&p.y===layout.foot))continue
      const moving=id===movingId||!ids.includes(id)
      flights.set(id,{...p,start:performance.now(),ms:moving?340:220,
        height:moving?Math.min(98,Math.max(0,p.y-p.size)*.4):18,roll:moving?(ids.includes(id)?-9:8):0})
    }
  }

  function speak(message,words=message){
    text.textContent=message
    listen.dataset.ucap=words
    listen.setAttribute('aria-label','Dengarkan. '+words)
  }
  function describe(){
    const total=sum(ids)
    const short=guidance(ids,0)
    const full=total===0?'Peti di kiri beratnya lima. Geser atau ketuk benda untuk mengisi timbangan kanan. Buat kedua sisi sama berat.':
      'Kiri lima. Kanan '+total+'. '+short
    speak(short,full)
  }
  function updateStars(){
    const group=$('.bob-stars')
    group.setAttribute('role','img')
    group.setAttribute('aria-label',stars.length+' dari dua cara ditemukan')
    for(const [i,s] of [...group.children].entries())s.classList.toggle('lit',i<stars.length)
  }
  function pose(){
    for(const [id,btn] of buttons){
      const onboard=id==='peti'||ids.includes(id)
      btn.dataset.mood=won&&onboard?'win':onboard&&sum(ids)>goal?'heavy':'idle'
    }
  }
  function update(){
    const total=sum(ids)
    root.dataset.sum=total
    root.dataset.state=total===goal?'equal':total>goal?'heavy':'light'
    root.dataset.win=won?'yes':'no'
    plates[1].badge.textContent=total
    countPearls(ids)
    right.dataset.empty=String(!ids.length)
    action('undo').disabled=!history.length||won
    action('reset').disabled=!ids.length
    action('hint').hidden=won
    action('again').hidden=!won
    for(const [i,id] of names.entries()){
      const isOn=ids.includes(id),b=buttons.get(id)
      b.dataset.aboard=isOn?'yes':'no'
      b.setAttribute('aria-pressed',String(isOn))
      b.setAttribute('aria-label',itemLabel(id)+'. '+(isOn?'Kembalikan ke meja':'Taruh di kanan'))
      slots[i].classList.toggle('empty',isOn)
    }
    updateStars();pose();describe()
    request()
  }
  function celebrate(replay=false){
    if(!active||sum(ids)!==goal||drag)return
    const key=resultKey(ids),newWay=!stars.includes(key)
    if(newWay)stars.push(key)
    won=true
    persist()
    update()
    const second=stars.length===2
    const math=key.split('+').join(' + ')+' = 5'
    speak((second?'Dua cara! ':'Seimbang! ')+math,'Seimbang! '+math+'. '+(second?'Kamu sudah menemukan dua cara.':'Bisakah kamu mencoba cara lain?'))
    action('again').innerHTML=(second?'Main lagi':'Cari cara lain')+icon('arrow',20)
    if(replay)return
    if(!motion.matches){
      const shower=$('.bob-party')
      const colors=['#ffe337','#ff6d74','#10dec2','#bf7bff','#fff']
      shower.innerHTML=Array.from({length:32},(_,i)=>`<i style="left:${(i*41)%100}%;--delay:${i%6*.07}s;--dx:${i%2?-1:1}em;background:${colors[i%5]}"></i>`).join('')
      party=setTimeout(()=>shower.replaceChildren(),2000)
    }
    sound.result(listen,{clip:newWay?'misi':'teliti',cue:'win',follow:math+'. '+(second?'Dua cara sudah kamu temukan.':'Coba cari cara lain, yuk!')})
  }
  function stopFeedback(){
    for(const timer of [coach,settle,landing,wave,party])clearTimeout(timer)
    $('.bob-guide')?.remove()
    $('.bob-party').replaceChildren()
    sound.stop()
  }
  function change(next,id='',remember=true){
    stopFeedback()
    if(remember){
      history.push(ids)
      if(history.length>64)history.shift()
    }
    const old=sum(ids)
    ids=next
    const total=sum(ids)
    help=0
    won=false
    fly(id)
    update()
    persist()
    if(id){
      const item=buttons.get(id)
      landing=setTimeout(()=>{
        item.dataset.mood='land'
        landing=setTimeout(pose,350)
      },motion.matches?0:280)
    }
    sound.play(total>old?'place':'take')
    if(total===goal){
      settle=setTimeout(()=>celebrate(),motion.matches?160:785)
    }else if(total){
      // Give children room to experiment. Do not speak over quick edits.
      coach=setTimeout(()=>{
        if(!drag&&!document.querySelector('dialog[open]'))sound.narrate(listen)
      },total>goal?720:1550)
    }else if(old&&stars.length===1){
      speak('Ada cara lain untuk membuat 5?')
      coach=setTimeout(()=>sound.narrate(listen),620)
    }
  }
  function toggle(id){
    change(ids.includes(id)?ids.filter(i=>i!==id):[...ids,id],id)
  }
  function guide(id){
    // Show one gesture, without placing the toy or changing the child's work.
    const start=positions.get(id)
    if(!start)return
    buttons.get(id).dataset.mood='wave'
    if(!motion.matches){
      const {H,foot,pivot,lift,spread}=layout
      const x=ids.includes(id)?500+(weight(id)-2.5)*230*spread:500+294*Math.cos(rad*angle)
      const y=ids.includes(id)?foot-78:pivot-lift+294*Math.sin(rad*angle)-82
      const d=`M${start.x} ${start.y-start.size/2} Q${Math.max(x,start.x)+45} ${(y+start.y)/2} ${x} ${y}`
      rig.insertAdjacentHTML('beforeend',svg('0 0 1000 '+H,`<path d="${d}"/>
        <circle r="18"><animateMotion path="${d}" dur="1.22s" repeatCount="2" fill="freeze"/></circle>`,'bob-guide'))
    }
    wave=setTimeout(()=>{$('.bob-guide')?.remove();pose()},2550)
  }
  function hint(){
    if(won||drag||sum(ids)===goal)return
    stopFeedback()
    help=Math.min(3,help+1)
    const message=guidance(ids,help,stars)
    speak(message)
    pose()
    if(help===1&&!ids.length){
      guide(stars.includes('1+4')?'apel':'lonceng')
    }else if(help===3){
      const suggested=names.find(id=>message.includes(id))
      if(suggested)guide(suggested)
    }
    sound.narrate(listen)
    if(!sound.teacher)sound.speak(listen)
  }
  // A tap, keyboard activation and a successful transfer all have the same
  // effect. A cancelled drag must leave both the record and the pan intact.
  let recentDrag=null
  function begin(e,id){
    if(drag||!e.isPrimary||e.button!==0)return
    recentDrag=null
    const rect=rig.getBoundingClientRect(),b=buttons.get(id)
    if(!layout||!rect.width)return
    b.setPointerCapture(e.pointerId)
    drag={id,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,rect,moved:false,sway:0,last:e.clientX}
    sound.prepare()
  }
  const inside=(node,x,y,margin)=>{
    const r=node.getBoundingClientRect()
    return x>=r.left-margin&&x<=r.right+margin&&y>=r.top-margin&&y<=r.bottom+margin
  }
  function zone(e){
    const {clientX:x,clientY:y}=e
    if(inside(tray,x,y,8))return 'tray'
    if(inside(right,x,y,Math.min(layout.width*.07,43)))return 'pan'
    return 'out'
  }
  function move(e){
    if(drag?.pointer!==e.pointerId)return
    if(!drag.moved){
      if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return
      stopFeedback()
      drag.moved=true
      countPearls(ids.filter(id=>id!==drag.id))
      const b=buttons.get(drag.id)
      pose()
      b.dataset.mood='drag'
      flights.delete(drag.id)
      sound.play('take')
    }
    drag.sway=drag.last-e.clientX
    drag.last=e.clientX
    drag.x=(e.clientX-drag.rect.left)/layout.k
    drag.y=(e.clientY-drag.rect.top)/layout.k
    root.dataset.hover=zone(e)
    root.dataset.carry=drag.id
    const rest=ids.filter(id=>id!==drag.id)
    plates[1].badge.textContent=sum(rest)
    request()
  }
  function drop(e,cancel=false){
    if(!drag||e&&drag.pointer!==e.pointerId)return
    const {id,moved}=drag
    drag=null
    delete root.dataset.carry
    delete root.dataset.hover
    if(!moved)return
    recentDrag=id
    const on=ids.includes(id)
    const where=cancel?'cancel':zone(e)
    if(on&&where==='tray'||!on&&where==='pan')toggle(id)
    else{
      fly(id)
      update()
      if(sum(ids)===goal)celebrate(true)
      else if(where==='out'){
        speak(on?'Geser kembali ke meja di bawah.':'Arahkan ke piring di kanan.')
        sound.narrate(listen)
      }
    }
  }
  for(const id of names){
    const b=buttons.get(id)
    on(b,'pointerdown',e=>begin(e,id))
    on(b,'pointermove',move)
    // Chrome can treat a quick drag as a fling and swallow the next tap on a button, so moves are held here.
    b.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false,signal:controller.signal})
    on(b,'pointerup',e=>drop(e))
    on(b,'pointercancel',e=>drop(e,true))
    on(b,'lostpointercapture',e=>drop(e,true))
    on(b,'click',e=>{
      if(recentDrag===id&&e.detail){recentDrag=null;return}
      if(!drag)toggle(id)
    })
  }
  on(root,'contextmenu',e=>e.preventDefault())
  const clearFaces=initFaces(root,action('faces'),value=>{faces=value;persist()})
  faces=root.dataset.faces==='on'
  on(action('reset'),'click',()=>{if(!drag)change([])})
  on(action('again'),'click',()=>{
    if(drag)return
    history.length=0
    change([],'',false)
    buttons.get(names[0]).focus({preventScroll:true})
  })
  on(action('undo'),'click',()=>{if(!drag&&history.length)change(history.pop(),'',false)})
  on(action('hint'),'click',hint)
  on(listen,'click',()=>clearTimeout(coach))
  on(action('sound'),'click',()=>clearTimeout(coach))
  on(window,'blur',()=>drop(null,true))
  on(document,'visibilitychange',()=>{
    if(document.hidden){drop(null,true);clearTimeout(coach)}
    else request()
  })
  on(motion,'change',request)
  const observer=new ResizeObserver(()=>{drop(null,true);measure()})
  observer.observe(field)
  measure()
  update()
  if(sum(ids)===goal)celebrate(true)
  else sound.narrate(listen)
  return {destroy(){
    active=false
    clearFaces()
    controller.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    stopFeedback()
  }}
}
