import {persona} from './hidup.mjs'

// Translate gestures into the same stable action ids as taps and replay.
// All coordinates belong to the board, 10 units across and 7 down.
export function dropActions(game,source,hit,{x,y,dy},open=false){
  const {id,model,attached,state}=source
  const other=hit?.id
  switch(game){
    case 'pasar':
      if(id.startsWith('order')){
        if(other?.startsWith('pick')&&hit.model===model)return ['ambil'+other.slice(-1)]
        return y>3.4?[id]:[]
      }
      return y<3.4&&(!hit||model===hit.model)?[id]:[]
    case 'timbang':
      if(state==='selected')return y>3.7?[id]:[]
      return x>4.7&&y<3.9?[id]:[]
    case 'angkasa':
      if(model==='roket')return other?.startsWith('pick')?[other]:[]
      return y<3.4?[id]:[]
    case 'kastel':
      if(Math.abs(dy)<.35)return []
      return [(dy>0?'down':'pick')+id.slice(-1)]
    case 'kereta':
      if(other!==id&&hit?.model==='gerbong'&&(attached||hit.attached))return ['swap'+id.slice(-1)+'-'+other.slice(-1)]
      return (attached?y>2.3:y<2.3)?[id]:[]
    case 'ingatan':
      if(!hit||hit.disabled||other===id)return []
      return open?[other]:[id,other]
    case 'pola':
      if(id.startsWith('pola'))return hit?.hole&&other!==id?['tukar'+id.slice(4)+'-'+other.slice(4)]:y>4.45?[id]:[]
      return hit?.hole?['fill'+id.slice(-1)+'-'+other.slice(4)]:[]
    default:return []
  }
}

export function gestures(field,{game,items,choose,rotate,paused,mood,clearHint,feedback,carry}){
  const events=new AbortController()
  const on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{signal:events.signal,capture})
  const ghost=field.querySelector('.arc-float')
  let pointer,dragged=false,highlight
  function position(e){
    const box=field.getBoundingClientRect()
    return {x:(e.clientX-box.left)*10/box.width,y:(e.clientY-box.top)*7/box.height}
  }
  function hitTest(x,y){
    let best,dist=Infinity
    for(const item of items()){
      const r=item.element.parentNode.getBoundingClientRect()
      if(x<r.left-5||x>r.right+5||y<r.top-5||y>r.bottom+5)continue
      const d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)
      if(d<dist){best=item;dist=d}
    }
    return best
  }
  function mark(item){
    highlight?.classList.remove('drop-target')
    highlight=item?.element.parentNode
    highlight?.classList.add('drop-target')
  }
  function begin(e){
    if(!e.isPrimary||e.button!==0||pointer)return
    dragged=false
    if(paused())return
    let source=hitTest(e.clientX,e.clientY)
    if(source?.model==='minus'&&!source.disabled)source=items().find(item=>item.id==='pick'+source.id.slice(-1))
    const actor=game==='laut'?source?.model==='kapal':game==='angkasa'&&source?.model==='roket'
    const movable=actor||source&&game!=='laut'&&(!source.disabled||game==='kastel'&&source.model==='menara')
    pointer={id:e.pointerId,source:movable?source:null,x:e.clientX,y:e.clientY,start:position(e)}
    // Capture on the board before a dragged boat replaces the original button.
    if(movable&&e.pointerType==='touch')e.target.releasePointerCapture?.(e.pointerId)
  }
  function sail(e){
    const p=pointer
    // Sample long swipes between browser events so a fast finger cannot skip a reef.
    const steps=Math.max(1,Math.ceil(Math.hypot(e.clientX-p.x,e.clientY-p.y)/10))
    for(let i=1;i<=steps&&!paused();i++){
      const hit=hitTest(p.x+(e.clientX-p.x)*i/steps,p.y+(e.clientY-p.y)*i/steps)
      if(hit&&hit.id!==p.last){
        p.last=hit.id
        if(hit.model!=='kapal')choose(hit.id)
      }
    }
    p.x=e.clientX;p.y=e.clientY
  }
  function move(e){
    if(!pointer||pointer.id!==e.pointerId||paused())return
    const p=pointer,s=p.source
    if(!dragged){
      if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<7)return
      field.setPointerCapture(e.pointerId)
      dragged=true
      if(s){
        clearHint()
        mood('drag')
        field.dataset.carry=s.id
        p.lastX=e.clientX
        if(game!=='kastel'){
          ghost.hidden=false
          ghost.firstElementChild.style.backgroundPosition=s.element.style.backgroundPosition
          ghost.firstElementChild.innerHTML=persona(s.model,'drag')
          ghost.lastElementChild.textContent=s.label??''
        }
      }
    }
    if(!s)return rotate((e.clientX-p.x)/field.clientWidth*Math.PI*3)
    const {x,y}=position(e)
    const dy=y-p.start.y
    const lean=Math.max(-.26,Math.min(.26,(p.lastX-e.clientX)*.019))
    p.lastX=e.clientX
    if(game==='laut'){
      sail(e)
      // Arrival can complete a route before the finger lifts.
      if(paused())return end(e,true)
    }
    const item=game==='laut'?items().find(t=>t.model==='kapal'):s
    if(paused()||!item)return
    carry(item,{x,y,dy,lean})
    item.element.parentNode.classList.add('held')
    field.querySelector('[data-label-for="'+item.id+'"]')?.classList.add('held')
    const figure=item.element.querySelector('.persona')
    if(figure)figure.dataset.mood='drag'
    if(game==='kastel')item.element.style.setProperty('--tug',Math.max(.75,Math.min(1.25,1-dy*.19)))
    ghost.style.setProperty('--lean',-lean+'rad')
    ghost.style.left=x*10+'%'
    ghost.style.top=y*100/7+'%'
    if(game==='laut')return
    const hit=hitTest(e.clientX,e.clientY)
    mark(hit?.id!==s.id?hit:null)
    if(game==='kastel')mark(items().find(t=>t.id===(y>p.start.y?'down':'pick')+s.id.slice(-1)))
  }
  function end(e,cancel=false){
    if(!pointer||e&&pointer.id!==e.pointerId)return
    const p=pointer,s=p.source
    if(!cancel&&dragged&&s&&game==='laut')sail(e)
    pointer=null
    if(!dragged)return
    if(!s)return rotate(null)
    delete field.dataset.carry
    carry(null)
    for(const node of field.querySelectorAll('.held')){
      node.classList.remove('held')
      const sprite=node.querySelector('.figurine')
      sprite?.style.removeProperty('--tug')
      const actor=sprite?.querySelector('.persona')
      if(actor)actor.dataset.mood=node.dataset.mood
    }
    mark()
    ghost.hidden=true
    if(paused())return
    mood('idle')
    if(cancel||game==='laut')return
    const {x,y}=position(e)
    if(x<0||x>10||y<0||y>7)return
    const hit=hitTest(e.clientX,e.clientY)
    const actions=dropActions(game,s,hit,{x,y,dy:y-p.start.y},items().some(t=>t.state==='selected'))
    if(game==='pasar'&&hit?.id.startsWith('order')&&s.id.startsWith('pick')&&hit.model!==s.model){
      feedback('Cari pesanan dengan gambar yang sama.')
    }
    for(const id of actions)if(!paused())choose(id)
  }
  on(field,'pointerdown',begin)
  on(window,'pointermove',move)
  // Chrome can treat a quick drag as a fling and swallow the next tap on a button, so moves are held here.
  field.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false,signal:events.signal})
  on(window,'pointerup',e=>end(e))
  on(window,'pointercancel',e=>end(e,true))
  on(field,'lostpointercapture',e=>{if(e.target===field)end(e,true)})
  on(window,'blur',()=>end(null,true))
  on(field,'contextmenu',e=>e.preventDefault())
  on(field,'click',e=>{
    if(dragged&&e.detail){e.stopPropagation();dragged=false}
  },true)
  return {cancel:()=>end(null,true),destroy(){end(null,true);events.abort()}}
}
