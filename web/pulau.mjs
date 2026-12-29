import {tracks, check, observe, suggest} from './misi.mjs'
import {toy} from './bobot-toy.mjs'
import {initFaces} from './wajah.mjs'

const sum=values=>values.reduce((a,b)=>a+b,0)
const href=(g,n)=>'#/pulau/'+g+'/'+n

export function openIsland(root, book, records, save, icon, {sound,listen,fromArena}) {
  const $=q=>root.querySelector(q)
  const control=name=>$('[data-play="'+name+'"]')
  let live=true, board, current, heights, mode='add', history=[], grade, step, flat=false
  let canvas, context
  const key=()=>grade+'-'+step
  const played=(g,i)=>records[g+'-'+i]?.earned===true
  const art=()=>'<span class="cube-icon">'+icon('cube',23)+'</span>'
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
          <button data-play="prompt" aria-label="Kembali ke soal">${icon('close',18)}</button>
        </div>
      </div>
      <div class="cube-demo">
        <div id="cube-stage" data-view="flat">
          <canvas hidden aria-hidden="true"></canvas>
          <div id="cube-grid" role="group" aria-label="Petak susunan kubus"></div>
        </div>
        <div class="cube-readout" role="status"></div>
        <div class="cube-pan">
          <span class="cube-counter" role="status"></span>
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
        <button class="btn" data-play="check">${icon('check')} Periksa susunan</button>
        <a class="btn" id="cube-next" hidden></a>
      </div>
    </div>`
  const stage=$('#cube-stage'), grid=$('#cube-grid'), message=$('#cube-feedback')
  const view=control('view'), hint=$('#cube-hint')
  const guide=$('.bob-piece'), preview=$('.cube-example')
  const releaseFaces=initFaces(root,$('.cube-faces'))
  hint.addEventListener('cancel',()=>sound.stop())
  function links(){
    $('.cube-missions').innerHTML=tracks[grade].missions.map((_,i)=>{
      const done=played(grade,i+1)
      return `<a href="${href(grade,i+1)}" class="${done?'earned':''}" aria-label="Misi ${i+1}${done?', selesai':''}" ${i+1===step?'aria-current="step"':''}>${done&&i+1!==step?icon('check',19):i+1}</a>`
    }).join('')
  }
  function store(success=false){
    records[key()]={heights:[...heights],earned:played(grade,step)||success,solved:success}
    save()
  }
  function choose(action){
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
    if(!flat && board)clearMark()
    const show=!!board && !flat
    stage.dataset.view=show?'3d':'flat'
    canvas.hidden=!show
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
    const cue=tip ? (example ? tip.move : tip.clue) : 'Susunanmu sudah sesuai. Coba periksa dan ceritakan caramu.'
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
    $('#cube-how').textContent=(multi?'Pilih Pasang atau Ambil, lalu ketuk tumpukan atau petak.':
      'Ketuk petak untuk memasang kubus. Ketuk kubus untuk mengambilnya.')+
      (show?' Geser ke samping untuk memutar papan.':multi?' Angka di petak menunjukkan tinggi tumpukan.':'')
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
    control('check').hidden=false
    $('#cube-next').hidden=true
  }
  function evaluate(){
    const result=check(current,heights)
    clearMark()
    guide.dataset.mood=result.ok?'win':'heavy'
    showResult(true)
    message.textContent=(result.ok?'Tepat! ':'')+result.message
    if(result.ok)message.insertAdjacentHTML('afterbegin',icon('star',23)+' ')
    message.dataset.solved=result.ok?'yes':'no'
    if(result.ok){
      store(true)
      links()
      control('check').hidden=true
      const next=$('#cube-next')
      next.hidden=false
      const missing=tracks[grade].missions.findIndex((_,i)=>!played(grade,i+1))
      const following=step<5 ? step+1 : missing+1
      next.href=following?href(grade,following):$('#cube-sheet').href
      next.innerHTML=following?'Misi '+following+' '+icon('arrow',20):'Coba di buku '+icon('book',20)
    }
    return result.ok
  }
  function remember(){
    history.push(heights.slice())
    if(history.length>80)history.shift()
  }
  function display(index){
    clearMark()
    $('.cube-readout').textContent=observe(current,heights,grade)
    const {cols,max}=current
    const units=sum(heights)
    $('.cube-counter').innerHTML=art()+'<b>'+units+'</b> kubus'
    control('undo').disabled=!history.length
    for(let i=0;i<heights.length;i++){
      const value=heights[i],cell=grid.children[i]
      if(cell.dataset.height===String(value))continue
      cell.dataset.height=value
      cell.setAttribute('aria-label','Baris '+(Math.floor(i/cols)+1)+', kolom '+(i%cols+1)+', '+value+' kubus')
      cell.textContent=value?String(value):'+'
      cell.classList.toggle('filled',!!value)
      cell.style.setProperty('--rise',(max===1?5:2*value+2)+'px')
    }
    if(board && !flat)board.update(heights,index)
    if(mode==='layers')instructions()
  }
  function change(i){
    if(mode==='layers')return
    const value=heights[i]
    const next=current.max===1 ? 1-value : value+(mode==='add'?1:-1)
    if(next<0 || next>current.max){
      if(!$('#cube-next').hidden)return
      guide.dataset.mood='heavy'
      showResult(true)
      message.textContent=next<0?'Petak ini masih kosong.':'Tumpukan sudah penuh. Pilih petak lain atau tekan Ambil.'
      message.dataset.solved='no'
      return
    }
    remember()
    heights[i]=next
    sound.stop()
    sound.play(next>value?'place':'take')
    resetFeedback()
    store()
    display(next>value?i:undefined)
    guide.dataset.mood=check(current,heights).ok?'land':sum(heights)>current.target?'heavy':'idle'
  }
  function select(g,n){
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
    const valid=Array.isArray(previous?.heights) && previous.heights.length===current.initial.length &&
      previous.heights.every(h=>Number.isInteger(h)&&h>=0&&h<=current.max)
    heights=valid?previous.heights.slice():current.initial.slice()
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
    grid.style.setProperty('--cols',current.cols)
    grid.style.setProperty('--rows',current.rows)
    grid.innerHTML=heights.map((_,i)=>'<button data-cell="'+i+'"></button>').join('')
    resetFeedback()
    guide.dataset.mood='wave'
    setView()
    display()
    if(previous?.solved && check(current,heights).ok)evaluate()
    else sound.narrate($('.play-intro .listen'),{fallback:'kubus'})
  }
  function click(e){
    const target=e.target.closest('button')
    if(!target)return
    const {cell,play}=target.dataset
    if(play){
      sound.stop()
      if(play!=='check')sound.play('tap')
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
    if(play==='undo'||play==='reset'){
      if(play==='reset'){
        if(heights.some((h,i)=>h!==current.initial[i]))remember()
        heights=current.initial.slice()
        choose('add')
      }else if(history.length)heights=history.pop()
      resetFeedback()
      store()
      display()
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
    if(play==='check'){
      const won=evaluate()
      sound.result(null,{clip:won?'misi':'coba',cue:won?'win':'retry',
        follow:message.textContent.replace(/^\s*Tepat!\s*/, '')})
      if(!$('#cube-next').hidden)$('#cube-next').focus({preventScroll:true})
    }
  }
  function release(){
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
      // High-density screens use a larger drawing buffer. Multisampling
      // this surface again multiplies the cost of every frame on slower GPUs.
      const antialias=(window.devicePixelRatio||1)<1.5
      context=canvas.getContext('webgl2',{antialias,alpha:true,powerPreference:'low-power'})
      if(!context)return
      const firstVisit=navigator.serviceWorker && !navigator.serviceWorker.controller
      const api=await import('./vendor/papan-3d.mjs')
      // A direct deep link can beat the worker on first install.
      if(firstVisit)navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage('remember-board')).catch(()=>{})
      if(!live)return
      if(context.isContextLost())return useFlat()
      board=api.createBoard(canvas,context,change,useFlat)
      // Never replace an accessible board while a child is using its buttons.
      if(grid.contains(document.activeElement) || history.length)flat=true
      setView()
    }catch{useFlat()}
  }
  canvas=$('canvas')
  root.addEventListener('click',click)
  return {
    select, enhance,
    destroy(){
      live=false
      releaseFaces()
      if(hint.open)hint.close()
      release()
      root.removeEventListener('click',click)
    }
  }
}
