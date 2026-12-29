import {puzzle} from './rute.mjs'
import {target} from './target.mjs'
import {objects} from './objek.mjs'

const games=[
  ['laut','Laut Bintang','Arah dan rute',puzzle],
  ['angkasa','Roket Angka','Hitung cepat',target],
  ['pasar','Pasar Ceria','Jumlah dan paket',target],
  ['kereta','Kereta Angka','Urutan bilangan',puzzle],
  ['ingatan','Kotak Kejutan','Cari pasangan',puzzle],
  ['kastel','Kastel Ajaib','Tinggi menara',target],
  ['timbang','Timbang Tepat','Berat dan satuan',target],
  ['pola','Jejak Pola','Pola berulang',puzzle],
  ['pulau','Pulau Kubus','Susun kubus']
]
const steps=[1,2,3,4,5]
const key='arkana.ja1.arena.v1'
const label=g=>g?'Kelas '+g:'TK B'
const gradeOptions=(levels,g)=>levels.map(l=>`<option value="${l.grade}" ${l.grade===g?'selected':''}>${l.name}</option>`).join('')
const route=(game,g,n)=>game==='pulau'?`#/pulau/${g}/${n}`:`#/main/${game}/${g}/${n}`
const hub=g=>'#/arena/'+g
const slot=(game,g,n)=>[game,g,n].join('-')
let log={}
try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&typeof data==='object'&&!Array.isArray(data))log=data
}catch{/* Continue in memory. */}
const earned=(game,g,n,cubes)=>game==='pulau'?!!cubes[g+'-'+n]?.earned:log[slot(game,g,n)]?.star===true
export const starCount=(g,cubes)=>games.reduce((s,[id])=>s+steps.filter(n=>earned(id,g,n,cubes)).length,0)
const pages=new Map()
const illustration=i=>`<span class="cover-art" style="--col:${i%3};--row:${Math.floor(i/3)}" aria-hidden="true"></span>`

export function lobby(g,{book,cubes,page,icon,pager,paginate,sound}){
  const tiles=games.map(([game,name,summary],i)=>{
    const done=n=>earned(game,g,n,cubes)
    const pending=steps.find(n=>!done(n)),count=steps.filter(done).length
    const saved=log[slot(game,g,pending)]
    return `<a class="world" data-game="${game}" href="${route(game,g,pending||1)}">
      ${illustration(i)}
      <div class="world-info"><h2>${name}</h2><span>${summary}</span>
        <div class="world-stars" aria-label="${count} dari 5 bintang">${steps.map(n=>`<span class="${done(n)?'earned':''}">${icon('star',19)}</span>`).join('')}</div>
        <b>${!pending?'Main lagi':saved?.moves?.length||count?'Lanjut misi '+pending:'Mulai'}</b>
      </div>
    </a>`
  }).join('')
  page('Arena 3D',`<section class="lobby">
    <div class="lobby-head"><a class="back" href="#/" aria-label="Peta belajar">${icon('back',22)}</a>
      <h1>Arena <em>3D</em></h1>
      <span class="star-total">${icon('star',21)} ${starCount(g,cubes)}/45</span>
      <label class="arc-grade"><select aria-label="Pilih jenjang">${gradeOptions(book.levels,g)}</select>${icon('right',16)}</label>
    </div>
    <a class="bob-launch" href="#/neraca">${illustration(6)} <strong>Timbang Tepat</strong><span>Eksperimen</span> ${icon('right',16)}</a>
    <div class="worlds tiles">${tiles}</div>
    ${pager()}
  </section>`)
  document.querySelector('.arc-grade select').onchange=e=>{location.hash=hub(e.target.value)}
  const list=document.querySelector('.worlds')
  for(const [i,a] of [...list.children].entries())a.onclick=()=>{pages.set(g,i)}
  return {destroy:paginate(list,document.querySelector('.pager'),i=>{
    pages.set(g,i)
    sound.play('tap')
  },pages.get(g)||0)}
}

// The background is never used as an answer. Buttons and the WebGL scene
// share a layout so a lost GPU context cannot interrupt a mission.
function decorations(game){
  if(game==='timbang')return '<div class="beam"><i></i><i></i></div><div class="pivot"></div>'
  if(game==='kereta')return '<div class="rail"></div>'
  if(game==='angkasa')return '<div class="orbit"></div>'
  if(game==='pasar')return '<div class="awning"></div><div class="shelf"></div>'
  if(game==='pola')return '<div class="mat"></div>'
  if(game==='kastel')return '<div class="wall"></div>'
  return ''
}
export function playGame(game,g,n,{page,icon,listen,sound,showDialog,toast,cubes}){
  const number=games.findIndex(row=>row[0]===game)
  if(number<0||!games[number][3]){location.replace(hub(g));return}
  const [,name,,factory]=games[number]
  const active=slot(game,g,n),memory=log[active]
  let star=memory?.star===true
  let moves=Array.isArray(memory?.moves)&&memory.moves.length<=300?memory.moves:[]
  let mission,won,locked=false,settling,reminder,live=true,flat=false,three,context
  function replay(){
    mission=factory(game,g,n)
    won=false
    for(const id of moves){
      if(typeof id!=='string'||won)break
      const result=mission.tap(id)
      mission.settle?.()
      won=!!result.done
    }
  }
  function save(){
    log[active]={star,moves}
    try{localStorage.setItem(key,JSON.stringify(log))}
    catch{toast('Bintang tersimpan selama halaman ini terbuka.')}
  }
  replay()
  const stars=steps.map(i=>`<a data-mission="${i}" href="${route(game,g,i)}" class="${earned(game,g,i,cubes)?'earned':''}"
    aria-label="Misi ${i}${earned(game,g,i,cubes)?', selesai':''}" ${i===n?'aria-current="step"':''}>${i}</a>`).join('')
  page(name,`<section id="arcade" data-game="${game}">
    <div class="game-head">
      <a href="${hub(g)}" class="back" aria-label="Arena 3D">${icon('back',20)} <span>Arena 3D</span></a>
      <nav class="game-steps" aria-label="Pilih misi">${stars}</nav>
      <button class="mode" aria-label="Gunakan tampilan 2D" hidden>2D</button>
    </div>
    <div class="play-info">
      <div class="game-heading">${illustration(number)}<div>
        <div class="eyebrow">${label(g)} · Misi ${n} dari 5</div><h1>${name}</h1></div>
      </div>
      <p id="objective"></p>
      <div class="arc-help">${listen('')}<button class="arc-hint" aria-haspopup="dialog">${icon('help',18)} Petunjuk</button>${game==='timbang'?'<a class="bob-link" href="#/neraca">Coba bebas</a>':''}</div>
    </div>
    <section class="theatre" aria-label="Papan permainan">
      <div class="scenery" aria-hidden="true"></div>
      <div class="stage" data-mode="2d">
        <div class="set" aria-hidden="true">${decorations(game)}</div>
        <div class="pieces"></div>
        <canvas aria-hidden="true"></canvas>
        <div class="badges" aria-hidden="true"></div>
      </div>
      <div class="sparkles" aria-hidden="true"></div>
    </section>
    <div class="game-foot">
      <div id="score" role="status"></div>
      <div class="arc-controls">
        <button data-do="undo">${icon('back',18)} Batal</button>
        <button data-do="reset">${icon('reset',18)} Ulangi</button>
        <a class="btn arc-next" hidden></a>
      </div>
    </div>
  </section>`)
  const root=document.querySelector('#arcade')
  const $=s=>root.querySelector(s)
  const field=$('.stage'), board=$('.pieces'), canvas=$('canvas'), badgeLayer=$('.badges')
  const speech=$('.listen'), mode=$('.mode'), next=$('.arc-next'), undo=$('[data-do=undo]'),score=$('#score')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let displayed=[]
  function praise(){
    const layer=$('.sparkles')
    layer.replaceChildren()
    if(motion.matches)return
    for(let i=0;i<24;i++){
      const dot=document.createElement('i')
      dot.style.cssText=`left:${2+(i*31)%96}%;animation-delay:${(i%7)*.075}s;--drift:${(i*13)%85-42}px`
      layer.append(dot)
    }
  }
  function paint(tapped,warning){
    const view=mission.view()
    const status=view.status
    score.className=won?'win':warning?'retry':''
    score.textContent=won?'Misi selesai! Satu bintang untukmu.':warning||status
    const prompt=won?'Alhamdulillah, '+name+' misi '+n+' selesai!':mission.prompt
    $('#objective').textContent=prompt
    speech.dataset.ucap=prompt
    next.hidden=!won
    undo.hidden=won
    undo.disabled=!moves.length||locked
    if(won){
      const a=$('[aria-current=step]')
      a.classList.add('earned')
      a.setAttribute('aria-label','Misi '+n+', selesai')
      const step=steps.find(i=>i>n&&!earned(game,g,i,cubes))||steps.find(i=>!earned(game,g,i,cubes))
      next.href=step?route(game,g,step):hub(g)
      next.textContent=step?'Lanjut misi '+step:'Pilih game'
    }
    const focus=document.activeElement?.dataset?.piece
    const balance=view.balance
    const tilt=balance?Math.max(-1,Math.min(1,(balance.left-balance.right)/balance.left)):0
    field.style.setProperty('--slope',tilt)
    const controls=document.createDocumentFragment(),badges=document.createDocumentFragment()
    displayed=view.items.map(item=>{
      const {id,model,x,y,size,state,label:caption,disabled,tile,height}=item
      const piece=document.createElement('button')
      piece.type='button'
      piece.dataset.piece=id
      piece.dataset.object=model
      piece.disabled=!!disabled||won||locked
      piece.setAttribute('aria-label',item.name)
      const h=height?1.35+height*4.55:size
      const pan=balance&&id.startsWith('pan')
      const top=y+(pan?(x<5?1:-1)*.32*tilt:0)-(height?(h-size)/2:0)
      const geometry=`left:${x*10}%;top:${top/7*100}%;--s:${size};--h:${h};`
      piece.style.cssText=geometry
      piece.className=['piece',state||'',tile===false?'clear':'',height?'tower':'',tapped===id&&warning?'shake':''].join(' ')
      const toy=document.createElement('span')
      toy.className='figurine'
      const i=objects.indexOf(model)
      if(i>=0)toy.style.backgroundPosition=`${i%6*20}% ${Math.floor(i/6)*20}%`
      else if(model==='tanya')toy.textContent='?'
      if(caption!=null&&caption!==''){
        const badge=document.createElement('span')
        badge.className='badge '+(state||'')+(id.startsWith('gerbong')&&disabled?' small':'')
        badge.style.cssText=geometry
        badge.textContent=caption
        badges.append(badge)
        piece.classList.add('numbered')
      }
      piece.append(toy)
      controls.append(piece)
      return {...item,element:toy}
    })
    board.replaceChildren(controls)
    badgeLayer.replaceChildren(badges)
    if(three&&!flat)three.show(displayed,tapped)
    if(focus){
      const target=board.querySelector('[data-piece="'+focus+'"]:enabled')||board.querySelector('button:enabled')||next
      target.focus({preventScroll:true})
    }
  }
  function cancel(){
    clearTimeout(settling);clearTimeout(reminder)
    locked=false
    sound.stop()
  }
  function choose(id){
    if(locked||won)return
    cancel()
    const before=mission.prompt
    const answer=mission.tap(id)
    won=!!answer.done
    if(answer.ok)moves.push(id)
    else if(mission.settle){
      // An unmatched pair closes both boxes. Neither belongs in the replay.
      moves.pop()
      locked=true
      settling=setTimeout(()=>{locked=false;mission.settle();paint()},1100)
    }else reminder=setTimeout(()=>paint(),3400)
    if(won)star=true
    save()
    paint(id,answer.message)
    if(won){
      praise()
      sound.result(speech,{cue:'win',clip:'misi'})
    }else if(!answer.ok){
      sound.result(speech,{cue:'retry',clip:'coba',follow:answer.message})
    }else if(before!==mission.prompt&&sound.teacher)sound.narrate(speech,{fallback:'soal'})
    else sound.play(answer.ok&&game==='ingatan'&&displayed.some(i=>i.id===id&&i.state==='success')?'right':'place')
  }
  board.onclick=e=>{
    const piece=e.target.closest('[data-piece]')
    if(piece&&!piece.disabled)choose(piece.dataset.piece)
  }
  function reset(all){
    cancel()
    moves=all?[]:moves.slice(0,-1)
    replay();save();paint()
    if(all&&sound.teacher)sound.narrate(speech,{fallback:'soal'})
    else sound.play('take')
  }
  undo.onclick=()=>reset(false)
  $('[data-do=reset]').onclick=()=>reset(true)
  $('.arc-hint').onclick=()=>{
    showDialog('Petunjuk','<p class="arc-instruction"></p>'+listen(mission.hint,'Dengar petunjuk'))
    document.querySelector('.arc-instruction').textContent=mission.hint
    sound.narrate(document.querySelector('#panel .listen'))
  }
  function release(){
    if(three)three.destroy()
    else if(context&&!context.isContextLost())context.getExtension('WEBGL_lose_context')?.loseContext()
    context=three=null
    field.dataset.mode='2d'
    mode.hidden=true
  }
  mode.onclick=()=>{
    flat=!flat
    field.dataset.mode=flat?'2d':'3d'
    mode.textContent=flat?'3D':'2D'
    mode.setAttribute('aria-label','Gunakan tampilan '+mode.textContent)
    if(flat)three.pause()
    else three.show(displayed)
  }
  let pointer=null,dragged=false
  field.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return
    dragged=false
    if(!three||flat||motion.matches)return
    pointer={id:e.pointerId,x:e.clientX}
  })
  field.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId||!three)return
    const dx=e.clientX-pointer.x
    if(!dragged&&Math.abs(dx)<10)return
    if(!dragged)field.setPointerCapture(e.pointerId)
    dragged=true
    three.rotate(dx/field.clientWidth*Math.PI*3)
  })
  function drop(e){
    if(e.pointerId!==pointer?.id)return
    pointer=null
    if(dragged)three?.rotate(null)
  }
  field.addEventListener('pointerup',drop)
  field.addEventListener('pointercancel',drop)
  field.addEventListener('click',event=>{
    if(dragged&&event.detail){event.stopPropagation();dragged=false}
  },true)
  async function load(){
    if(!window.WebGL2RenderingContext||!window.ResizeObserver||navigator.connection?.saveData)return
    try{
      context=canvas.getContext('webgl2',{alpha:true,antialias:devicePixelRatio<1.5,powerPreference:'low-power'})
      if(!context)return
      const fresh=navigator.serviceWorker&&!navigator.serviceWorker.controller
      const {stage}=await import('./dunia.mjs')
      if(fresh)navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage('remember-board')).catch(()=>{})
      if(!live)return
      if(context.isContextLost())return release()
      three=stage(canvas,context,release)
      mode.hidden=false
      field.dataset.mode='3d'
      three.show(displayed)
    }catch{release()}
  }
  paint()
  if(!won)sound.narrate(speech,{fallback:'soal'})
  load()
  return {destroy(){live=false;cancel();release()}}
}
