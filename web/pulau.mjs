import {tracks, check, compare, suggest} from './misi.mjs'
import {toy} from './bobot-toy.mjs'
import {persona} from './hidup.mjs'
import {initFaces} from './wajah.mjs'

const sum=values=>values.reduce((a,b)=>a+b,0)
const href=(g,n)=>'#/pulau/'+g+'/'+n

export function openIsland(root, book, records, save, icon, {sound,listen,fromArena}) {
  const $=q=>root.querySelector(q)
  const control=name=>$('[data-play="'+name+'"]')
  let live=true, board, current, heights, mode='add', history=[], grade, step, flat=false
  let canvas, context, saved
  const key=()=>grade+'-'+step
  const played=(g,i)=>records[g+'-'+i]?.earned===true
  const skin=persona('kubus')
  const colors=['#f89730','#0cb59d','#478bee','#eb6260']
  const shade=(i,n)=>current.fullRows ? colors[Math.floor(i/current.cols)] :
    current.max>1 ? colors[n-1] : current.initial[i] ? '#488cec' : current.rows===1 ? colors[i%4] : '#0cafa0'
  const events=new AbortController()
  let drag, reactionTimer, mood='idle', activeCell=-1
  root.innerHTML=`
    <div class="cube-heading">
      <a href="#/" class="back" aria-label="Peta belajar">${icon('back',20)} <span>Peta belajar</span></a>
      <nav class="cube-missions" aria-label="Pilih misi"></nav>
      <button class="cube-faces"></button>
      <a id="cube-sheet" class="back"></a>
    </div>
    <div class="play-area">
      <div class="play-intro">
        <div class="isle-title"><h1>Pulau <em>Kubus</em></h1></div>
        <div class="bob-piece" data-toy="peti" data-mood="wave" aria-hidden="true">${toy('peti')}</div>
        <div class="cube-objective">
          <div class="eyebrow" id="cube-topic"></div>
          <h2 id="cube-prompt" tabindex="-1"></h2>
        </div>
        ${listen('')}
        <div class="cube-result" hidden>
          <div id="cube-feedback" role="status" aria-live="polite"></div>
          <button data-play="prompt" aria-label="Lihat tujuan lagi">${icon('close',18)}</button>
        </div>
      </div>
      <div class="cube-demo">
        <div id="cube-stage" data-view="flat">
          <canvas hidden aria-hidden="true"></canvas>
          <div class="cube-portraits" aria-hidden="true" hidden></div>
          <div id="cube-grid" role="group" aria-label="Petak susunan kubus"></div>
        </div>
        <div class="cube-meter">
          <div class="cube-rulers" aria-hidden="true">
            <span>Tujuan</span><div class="cube-ruler goal"></div><b id="cube-goal"></b>
            <span id="cube-now">Papan</span><div class="cube-ruler now"></div><b id="cube-value"></b>
          </div>
          <div class="cube-readout" role="status"></div>
        </div>
        <div class="cube-pan">
          <button class="cube-supply" aria-label="Seret kubus dari baki ke papan. Kembalikan ke baki untuk mengambilnya.">
            <span class="loose-cube">${persona('kubus','wave')}</span>
            <span class="cube-counter" role="status"></span>
          </button>
          <div class="spin" hidden>
            <button data-play="left" aria-label="Putar ke kiri">${icon('rotateL',21)}</button>
            <button data-play="top" aria-pressed="false">Atas</button>
            <button data-play="right" aria-label="Putar ke kanan">${icon('rotateR',21)}</button>
          </div>
          <button hidden data-play="view"></button>
        </div>
      </div>
      <div class="play-controls">
        <div class="tools-stack" hidden>
          <button data-play="add">+ Pasang</button><button data-play="remove">− Ambil</button>
          <button data-play="layers" aria-controls="layer-counts">Lapisan</button>
        </div>
        <p id="cube-how"></p>
        <div id="layer-counts" role="status" hidden></div>
        <div class="cube-tools">
          <button data-play="undo" class="text-btn">${icon('back',17)} Batal</button>
          <button data-play="reset" class="text-btn">${icon('reset',17)} Ulangi</button>
          <button data-play="hint" class="text-btn" aria-haspopup="dialog" aria-controls="cube-hint">${icon('help',17)} Petunjuk</button>
        </div>
        <dialog id="cube-hint" aria-labelledby="cube-hint-title">
          <div class="modal-title">
            <h2 id="cube-hint-title">Petunjuk</h2>
            <button class="plain round" data-play="dismiss" aria-label="Tutup">${icon('close')}</button>
          </div>
          <p class="cue-text"></p>
          <div class="cube-example" aria-hidden="true" hidden></div>
          <p class="cube-guide"></p>
          <div class="cube-hint-tools">
            ${listen('','Dengar petunjuk')}
            <button data-play="example" class="btn">Lihat contoh</button>
            <button data-play="mark" class="btn" hidden>Tandai petak</button>
          </div>
          <div role="status"></div>
        </dialog>
        <div class="cube-lab">
          <button class="btn" data-play="keep"></button>
          <button data-play="forget" aria-label="Hapus contoh tersimpan" hidden>${icon('close',18)}</button>
          <a class="btn" id="cube-next" hidden></a>
        </div>
      </div>
    </div>
    <div class="cube-held" aria-hidden="true" hidden><div class="loose-cube">${persona('kubus','drag')}</div></div>`
  const stage=$('#cube-stage'), grid=$('#cube-grid'), message=$('#cube-feedback')
  const view=control('view'), hint=$('#cube-hint')
  const guide=$('.bob-piece'), preview=$('.cube-example')
  const portraits=$('.cube-portraits'), held=$('.cube-held'), supply=$('.cube-supply')
  const readout=$('.cube-readout'),meter=$('.cube-meter'),ruler=$('.cube-ruler.now')
  const releaseFaces=initFaces(root,$('.cube-faces'),()=>sound.play('tap'))
  hint.addEventListener('cancel',()=>sound.stop())
  function links(){
    $('.cube-missions').innerHTML=tracks[grade].missions.map((_,i)=>{
      const done=played(grade,i+1)
      return `<a href="${href(grade,i+1)}" class="${done?'earned':''}" aria-label="Misi ${i+1}${done?', selesai':''}" ${i+1===step?'aria-current="step"':''}>${done&&i+1!==step?icon('check',19):i+1}</a>`
    }).join('')
  }
  function store(success=check(current,heights).ok){
    records[key()]={heights:[...heights],saved,earned:played(grade,step)||success,solved:success}
    save()
  }
  function choose(action){
    cancelDrag()
    clearMark()
    const wasReview=mode==='layers'
    mode=action
    for(const name of ['add','remove','layers'])control(name).setAttribute('aria-pressed',name===mode)
    if(mode==='layers' || wasReview){
      if(!flat)board?.layers(mode==='layers')
      control('top').setAttribute('aria-pressed','false')
      instructions()
    }
  }
  function setView(){
    cancelDrag()
    if(!flat && board)clearMark()
    const show=!!board && !flat
    stage.dataset.view=show?'3d':'flat'
    portraits.hidden=canvas.hidden=!show
    grid.hidden=show
    $('.spin').hidden=!show
    control('top').setAttribute('aria-pressed','false')
    view.hidden=!board
    view.textContent=show?'2D':'3D'
    view.setAttribute('aria-label',show?'Gunakan papan 2D dengan tombol':'Gunakan papan 3D')
    if(show){
      board.setup(current,heights)
      if(mode==='layers')board.layers(true)
    }else board?.pause()
    instructions()
  }
  function instructions(){
    describeBoard()
    const how=$('#cube-how').textContent
    $('.play-intro .listen').dataset.ucap=current.prompt+' '+how
  }
  function clearMark(){
    grid.querySelector('.marked')?.classList.remove('marked')
  }
  function showHint(example=false){
    const tip=suggest(current,heights)
    const cue=tip ? (example ? tip.move : tip.clue) : 'Bentukmu sudah pas. Simpan, lalu coba susunan lain. Apa yang berubah?'
    const help=example ? 'Pilih Tandai petak untuk mencobanya di papan 2D.' : $('#cube-how').textContent
    $('.cue-text').textContent=cue
    $('.cube-guide').textContent=help
    $('#cube-hint .listen').dataset.ucap=cue+' '+help
    control('example').hidden=!tip || example
    control('mark').hidden=!tip || !example
    preview.hidden=!example
    if(example && tip){
      preview.style.setProperty('--cols',current.cols)
      preview.innerHTML=heights.map((h,i)=>{
        const selected=i===tip.index
        const label=selected?(tip.remove?'−1':'+1'):(h||'')
        return `<span class="${selected?'marked':h?'filled':''}">${label}</span>`
      }).join('')
      control('mark').focus({preventScroll:true})
    }
    if(!hint.open)hint.showModal()
    sound.narrate($('#cube-hint .listen'))
  }
  function markExample(){
    const tip=suggest(current,heights)
    hint.close()
    if(!tip)return
    choose(tip.remove && current.max>1?'remove':'add')
    flat=true
    setView()
    const cell=grid.children[tip.index]
    cell.classList.add('marked')
    cell.focus({preventScroll:true})
  }
  function describeBoard(){
    const show=!!board && !flat
    const multi=current.max>1
    const inspect=mode==='layers'
    control('top').hidden=inspect
    grid.inert=inspect
    supply.disabled=inspect
    stage.classList.toggle('exploded',inspect)
    const counts=$('#layer-counts')
    counts.hidden=!inspect
    if(inspect){
      const level=Math.max(...heights)
      counts.innerHTML=Array.from({length:level},(_,i)=>{
        const n=level-i
        const count=heights.filter(h=>h>=n).length
        return `<div><span class="level-dot level-${n}"></span> Lapis ${n} <b>${count} kubus</b></div>`
      }).join('')
      $('#cube-how').textContent=level===0?'Papan masih kosong. Pilih Pasang untuk mulai menyusun kubus.':
        (show?'Putar papan untuk melihat tiap lapisan. ':'Angka di petak menunjukkan tinggi tumpukan. ')+
        'Pilih Pasang atau Ambil untuk melanjutkan.'
      return
    }
    $('#cube-how').textContent='Seret kubus dari baki ke papan atau kembalikan ke baki. '+
      (multi?'Pilih Pasang atau Ambil untuk mengetuk.':'Ketuk petak untuk pasang atau ambil.')+
      (show?' Geser laut untuk memutar.':multi?' Angka menunjukkan tinggi tumpukan.':'')
  }
  // Show feedback in the prompt's place. Keep the board and the action buttons reachable.
  function showResult(show){
    $('.cube-result').hidden=!show
    $('.cube-objective').hidden=show
    $('.play-intro .listen').hidden=show
  }
  function resetFeedback(){
    showResult(false)
    guide.dataset.mood='idle'
    message.textContent=''
    delete message.dataset.solved
    $('#cube-next').hidden=true
  }
  function respond(quiet=false){
    const result=check(current,heights)
    store(result.ok)
    resetFeedback()
    if(!result.ok){
      if(sum(heights)>current.target)guide.dataset.mood='heavy'
      return
    }
    // The goal earns its star immediately. Keep all edits and undo available
    // so children can move past it and come back by another route.
    guide.dataset.mood='win'
    react('win')
    if(!quiet){
      if(board && !flat)board.react(true)
      sound.result(null,{clip:'misi',cue:'win',follow:result.message})
    }
    showResult(true)
    message.textContent=result.message
    message.insertAdjacentHTML('afterbegin',icon('star',23)+' ')
    message.dataset.solved='yes'
    links()
    const next=$('#cube-next')
    next.hidden=false
    const missing=tracks[grade].missions.findIndex((_,i)=>!played(grade,i+1))
    const following=step<5 ? step+1 : missing+1
    next.href=following?href(grade,following):$('#cube-sheet').href
    next.innerHTML=following?'Misi '+following+' '+icon('arrow',20):'Buku '+icon('book',20)
  }
  function remember(){
    history.push({heights:heights.slice(),saved})
    if(history.length>80)history.shift()
  }
  function bookmark(){
    const keep=control('keep')
    control('forget').hidden=!saved
    keep.setAttribute('aria-label',saved?'Tukar dengan susunan tersimpan berisi '+sum(saved)+' kubus':'Simpan bentuk untuk dibandingkan')
    if(!saved){
      keep.innerHTML=icon('cube',19)+' <span>Simpan<span class="cube-word"> bentuk</span></span>'
      return
    }
    const cells=saved.map((h,i)=>'<i style="--fill:'+(h?shade(i,h):'#fff8dc')+'">'+(current.max>1&&h?h:'')+'</i>').join('')
    keep.innerHTML='<span class="cube-mini" style="--cols:'+current.cols+'" aria-hidden="true">'+cells+'</span> Tukar '+sum(saved)
  }
  function compareShape(){
    remember()
    const other=saved
    saved=heights.slice()
    bookmark()
    if(other){
      heights=other.slice()
      display()
      respond(true)
    }else{
      control('undo').disabled=false
      store()
      readout.textContent='Ubah papan, lalu tekan Tukar.'
    }
  }
  // Pool decals in depth order. Adjacent rows can overlap in perspective,
  // so keep the nearest face whenever two centers are too close together.
  function express(node,index){
    const face=node.firstElementChild
    if(!face)return
    const next=activeCell===-1 || activeCell===index ? mood : 'idle'
    if(face.dataset.mood!==next)face.dataset.mood=next
  }
  function projectFaces(cubes){
    const visible=[]
    for(const c of cubes.sort((a,b)=>a.depth-b.depth)){
      if(!c.size || visible.some(f=>(f.x2-c.x2)**2+(f.y2-c.y2)**2 < (.83*c.size)**2))continue
      let el=portraits.children[visible.length]
      if(!el){
        el=document.createElement('span')
        el.innerHTML=skin
        portraits.append(el)
      }
      visible.push(c)
      const size=c.size*(current.rows===1?1.2:1.04)
      el.hidden=false
      if(el.dataset.index!==String(c.i))el.dataset.index=c.i
      el.style.transform='translate('+(c.x2-size/2)+'px,'+(c.y2-size/2)+'px) scale('+size/100+')'
      express(el,c.i)
    }
    for(let i=visible.length;i<portraits.childElementCount;i++)portraits.children[i].hidden=true
  }
  function react(next,index=-1){
    clearTimeout(reactionTimer)
    mood=next
    activeCell=index
    for(const el of portraits.children)express(el,Number(el.dataset.index))
    for(const cell of grid.children)express(cell,Number(cell.dataset.cell))
    express(supply.firstElementChild,-2)
    if(next==='land'||next==='heavy')reactionTimer=setTimeout(()=>react('idle'),640)
  }
  function scaleLine(el,parts,percent,paint){
    el.style.setProperty('--ticks',parts)
    el.style.setProperty('--extent',percent+'%')
    if(paint)el.style.setProperty('--fill',paint)
  }
  function measure(values,preview=false){
    const {goal,goalParts,groups,scale,state,actual,detail}=compare(current,values,grade)
    const grouped=current.fullRows || current.max>1
    const count=groups.length
    if(ruler.childElementCount!==count){
      ruler.innerHTML='<i></i>'.repeat(count)
    }
    scaleLine($('.cube-ruler.goal'),goalParts,current.target*100/scale)
    groups.forEach((n,i)=>scaleLine(ruler.children[i],scale/count,n*100*count/scale,grouped?colors[i]:''))
    meter.dataset.state=state
    meter.dataset.preview=String(preview)
    $('#cube-now').textContent=preview?'Nanti':'Papan'
    $('#cube-goal').textContent=goal
    $('#cube-value').textContent=actual
    readout.textContent=detail
  }
  function display(index){
    clearMark()
    measure(heights)
    const {cols,max}=current
    const units=sum(heights)
    $('.cube-counter').innerHTML='<b>'+units+'</b> kubus'
    control('undo').disabled=!history.length
    for(let i=0;i<heights.length;i++){
      const value=heights[i],cell=grid.children[i]
      if(cell.dataset.height===String(value))continue
      cell.dataset.height=value
      cell.setAttribute('aria-label','Baris '+(Math.floor(i/cols)+1)+', kolom '+(i%cols+1)+', '+value+' kubus')
      cell.innerHTML=value?skin+'<span class="cube-height">'+value+'</span>':'+'
      if(value)cell.style.setProperty('--paint',shade(i,value))
      cell.classList.toggle('filled',!!value)
      cell.style.setProperty('--rise',(max===1?5:2*value+2)+'px')
    }
    if(board && !flat)board.update(heights,index)
    react(index===undefined?'idle':'land',index)
    if(mode==='layers')instructions()
  }
  function change(i,delta,from=-1){
    if(mode==='layers')return
    const value=heights[i]
    const next=delta ? value+delta : current.max===1 ? 1-value : value+(mode==='add'?1:-1)
    if(next<0 || next>current.max){
      if(!$('#cube-next').hidden)return
      guide.dataset.mood='heavy'
      react('heavy',i)
      showResult(true)
      message.textContent=next<0?'Petak ini masih kosong.':'Tumpukan sudah penuh. Pilih petak lain atau tekan Ambil.'
      message.dataset.solved='no'
      return
    }
    remember()
    if(from>=0)heights[from]--
    heights[i]=next
    sound.stop()
    sound.play(next>value?'place':'take')
    display(next>value?i:undefined)
    if(next<value)react('land',-2)
    // Relocating a cube within a valid arrangement keeps the discovery
    // visible, without restarting the full spoken celebration every time.
    respond(records[key()]?.solved===true)
  }
  // A drag is only a preview until a valid drop. Moving between stacks is
  // one transaction, so a single Undo restores both the source and the target.
  function startDrag(e){
    if(!e.isPrimary || e.button!==0 || mode==='layers' || drag)return
    const fromTray=supply.contains(e.target)
    const source=fromTray ? -1 : e.target===canvas ? board?.pick(e) : Number(e.target.closest('[data-cell]')?.dataset.cell)
    if(!fromTray && !heights[source])return
    drag={id:e.pointerId,from:source,x:e.clientX,y:e.clientY,in3d:!canvas.hidden,active:false}
  }
  function destination(e){
    const el=document.elementFromPoint(e.clientX,e.clientY)
    if(supply.contains(el) || (drag.from>=0 && meter.contains(el)))return -1
    if(drag.in3d && el===canvas)return board.pick(e)
    const cell=el?.closest('[data-cell]')
    return cell?Number(cell.dataset.cell):-2
  }
  function moveDrag(e){
    if(e.pointerId!==drag?.id)return
    const {from,in3d}=drag
    if(!drag.active){
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y
      if(Math.hypot(dx,dy)<=7)return
      // A full board has no horizontal destinations. Keep that familiar
      // swipe for the camera, while downward drags can still return a cube.
      if(in3d && from>=0 && Math.abs(dx)>Math.abs(dy)*1.5 && heights.every(h=>h===current.max)){
        drag=null
        return
      }
      drag.active=true
      root.setPointerCapture(e.pointerId)
      sound.stop()
      sound.play('take')
      held.hidden=false
      held.style.setProperty('--paint',from>=0 ? shade(from,heights[from]) : '#478bee')
      if(from>=0){
        if(in3d){
          const preview=heights.slice()
          preview[from]--
          board.update(preview)
        }else grid.children[from].classList.add('lifting')
      }
      root.dataset.holding=from<0?'add':'move'
    }
    e.stopPropagation()
    const to=destination(e)
    if(to!==drag.to){
      grid.querySelector('.receiving')?.classList.remove('receiving')
      const valid=to>=0 && to!==from && heights[to]<current.max
      if(valid)grid.children[to].classList.add('receiving')
      if(valid || (to===-1 && from>=0)){
        const proposed=heights.slice()
        if(from>=0)proposed[from]--
        if(valid)proposed[to]++
        measure(proposed,true)
      }else{
        measure(heights)
        readout.textContent=to>=0 && to!==from ? 'Penuh! Coba petak lain.' :
          from<0 ? 'Seret ke petak di papan' : 'Seret ke baki untuk mengambil'
      }
      held.querySelector('.persona').dataset.mood=to>=0 && to!==from && !valid?'heavy':'drag'
      drag.to=to
    }
    held.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
  }
  function cancelDrag(){
    if(!drag)return
    const {from,active,id,in3d}=drag
    drag=null
    if(!active)return
    if(root.hasPointerCapture(id))root.releasePointerCapture(id)
    held.hidden=true
    delete root.dataset.holding
    grid.querySelector('.receiving')?.classList.remove('receiving')
    grid.querySelector('.lifting')?.classList.remove('lifting')
    measure(heights)
    if(in3d && from>=0 && live)board?.update(heights)
  }
  function drop(e){
    if(e.pointerId!==drag?.id)return
    if(!drag.active){drag=null;return}
    e.stopPropagation()
    const {from}=drag
    const to=destination(e)
    cancelDrag()
    if(to===-1 && from>=0)change(from,-1)
    else if(to>=0 && to!==from)change(to,1,from)
    else react('land',from<0?-2:from)
  }
  function select(g,n){
    cancelDrag()
    portraits.replaceChildren()
    grade=g
    step=n
    if(fromArena){
      const back=$('.cube-heading .back')
      back.href='#/arena/'+g
      back.setAttribute('aria-label','Arena 3D')
      back.querySelector('span').textContent='Arena 3D'
    }
    const track=tracks[g], level=book.levels[g]
    current=track.missions[n-1]
    const id=level.chapters[track.chapter-1].worksheets[current.sheet-1]
    const previous=records[key()]
    const valid=values=>Array.isArray(values) && values.length===current.initial.length &&
      values.every(h=>Number.isInteger(h)&&h>=0&&h<=current.max)
    heights=valid(previous?.heights)?previous.heights.slice():current.initial.slice()
    saved=valid(previous?.saved)?previous.saved.slice():null
    bookmark()
    history=[]
    choose('add')
    links()
    $('#cube-sheet').href='#/latihan/'+id
    const label='Buku hal. '+book.worksheets[id].page
    $('#cube-sheet').setAttribute('aria-label',label)
    $('#cube-sheet').innerHTML=icon('book',20)+' <span>'+label+'</span>'
    $('#cube-topic').textContent=level.name+'  ·  '+track.title+'  ·  Misi\u00a0'+n
    $('#cube-prompt').textContent=current.prompt
    if(hint.open)hint.close()
    $('.tools-stack').hidden=current.max===1
    grid.classList.toggle('stacked',current.max>1)
    grid.style.setProperty('--cols',current.cols)
    grid.style.setProperty('--rows',current.rows)
    grid.innerHTML=heights.map((_,i)=>'<button data-cell="'+i+'"></button>').join('')
    resetFeedback()
    guide.dataset.mood='wave'
    setView()
    display()
    if(check(current,heights).ok)respond(true)
    else sound.narrate($('.play-intro .listen'),{fallback:'kubus'})
  }
  function click(e){
    const target=e.target.closest('button')
    if(!target)return
    if(target===supply){
      const tip=supply.getAttribute('aria-label')
      if(mode==='remove')choose('add')
      showResult(true)
      guide.dataset.mood='wave'
      message.textContent=tip
      delete message.dataset.solved
      sound.stop()
      sound.play('tap')
      return
    }
    const {cell,play}=target.dataset
    if(play){
      sound.stop()
      sound.play('tap')
    }
    if(cell!==undefined)change(Number(cell))
    if(play==='view'){flat=!flat;setView()}
    if(play==='top'){
      const top=target.getAttribute('aria-pressed')!=='true'
      target.setAttribute('aria-pressed',top)
      board?.overhead(top)
    }
    if(play==='left'||play==='right')board?.rotate(play==='left'?-1:1)
    if(play==='add'||play==='remove')choose(play)
    if(play==='layers')choose(mode==='layers'?'add':'layers')
    if(play==='keep')compareShape()
    if(play==='forget'){
      remember()
      saved=null
      bookmark()
      store()
      control('undo').disabled=false
      measure(heights)
    }
    if(play==='undo'||play==='reset'){
      if(play==='reset'){
        if(heights.some((h,i)=>h!==current.initial[i]))remember()
        heights=current.initial.slice()
        choose('add')
      }else if(history.length){
        const last=history.pop()
        heights=last.heights
        saved=last.saved
        bookmark()
      }
      display()
      respond(true)
    }
    if(play==='hint'||hint.open)hint.querySelector('[role=status]').textContent=''
    if(play==='hint'||play==='example')showHint(play==='example')
    if(play==='mark')markExample()
    if(play==='dismiss')hint.close()
    if(play==='prompt'){
      showResult(false)
      $('#cube-prompt').focus({preventScroll:true})
      sound.narrate($('.play-intro .listen'),{fallback:'kubus'})
    }
  }
  function release(){
    cancelDrag()
    if(board)board.destroy()
    else if(context && !context.isContextLost())context.getExtension('WEBGL_lose_context')?.loseContext()
    context=board=null
  }
  function useFlat(){
    release()
    if(live)setView()
  }
  async function enhance(){
    if(!window.WebGL2RenderingContext || !window.ResizeObserver || navigator.connection?.saveData)return
    try{
      // The world draws into its own multisampled buffer and only copies the result here.
      context=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'})
      if(!context)return
      const firstVisit=navigator.serviceWorker && !navigator.serviceWorker.controller
      const api=await import('./petualangan/bebas/pulau.mjs')
      // A direct deep link can beat the worker on first install.
      if(firstVisit)navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage('remember-board')).catch(()=>{})
      if(!live)return
      if(context.isContextLost())return useFlat()
      const next=api.createBoard(canvas,context,change,useFlat,projectFaces,{sound})
      // Shaders compile in the background. The 2D board stays usable until then.
      await next.siap
      if(!live || !context)return next.destroy()
      board=next
      // Never replace an accessible board while a child is using its buttons.
      if(grid.contains(document.activeElement) || history.length || drag)flat=true
      setView()
    }catch{useFlat()}
  }
  canvas=$('canvas')
  const listenTo=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{capture,signal:events.signal})
  listenTo(root,'click',click)
  listenTo(root,'pointerdown',startDrag,true)
  listenTo(root,'pointermove',moveDrag,true)
  listenTo(root,'pointerup',drop,true)
  listenTo(root,'pointercancel',cancelDrag)
  listenTo(root,'lostpointercapture',e=>{if(e.target===root)cancelDrag()})
  listenTo(root,'keydown',e=>{if(e.key==='Escape')cancelDrag()})
  listenTo(window,'blur',cancelDrag)
  return {
    select, enhance,
    destroy(){
      live=false
      releaseFaces()
      if(hint.open)hint.close()
      release()
      clearTimeout(reactionTimer)
      events.abort()
    }
  }
}
