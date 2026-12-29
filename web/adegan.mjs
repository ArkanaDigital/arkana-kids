import {objects} from './objek.mjs'

export const guides={
  laut:'kapal',angkasa:'roket',pasar:'apel',kereta:'kereta',
  ingatan:'kado',kastel:'kastel',timbang:'lonceng',pola:'permata'
}
export function scenery(game){
  switch(game){
    case 'timbang':return '<div class="beam"><i></i><i></i></div><div class="pivot"></div><div class="tray"></div>'
    case 'kereta':return '<div class="rail"></div>'
    case 'angkasa':return '<div class="orbit"></div>'
    case 'pasar':return '<div class="shelf"></div><div class="tray"></div>'
    case 'pola':return '<div class="mat"></div>'
    case 'kastel':return '<div class="wall"></div>'
    default:return ''
  }
}

// Keep selected weights on the balance. The total is a non-interactive label.
function onScale(items,tilt){
  const selected=items.filter(item=>item.state==='selected')
  const count=selected.length
  return items.map(item=>{
    if(item.id==='pan0')return {...item,y:1.7+.4*tilt,x:2.45,size:2.25}
    if(item.id==='pan1')return {...item,y:3.12-.4*tilt,x:7.55,size:1.3,model:'kosong',tile:false,total:true}
    const i=selected.indexOf(item)
    if(i<0)return item
    const size=count>3?1.19:count>2?1.35:1.85
    const x=7.55+(count===4?i%2-.5:i-(count-1)/2)*(size+(count===4?.75:.16))
    return {...item,x,y:(count===4?.72+Math.floor(i/2)*1.24:1.57)-.39*tilt,size}
  })
}

export function drawPieces(field,view,tapped,locked,won,reduced){
  const {balance,flight}=view
  field.querySelector('.arc-package')?.remove()
  const tilt=balance?Math.max(-1,Math.min(1,(balance.left-balance.right)/balance.left)):0
  field.style.setProperty('--slope',tilt)
  const items=balance?onScale(view.items,tilt):view.items
  const controls=document.createDocumentFragment(),badges=document.createDocumentFragment()
  const result=items.map(item=>{
    const {id,model,x,y,size,state,label,disabled,tile,height}=item
    const piece=document.createElement('button')
    piece.type='button'
    piece.dataset.piece=id
    piece.dataset.object=model
    piece.disabled=!!disabled||won||locked
    piece.setAttribute('aria-label',item.name)
    const h=height?1.35+height*4.45:size
    const top=y-(height?(h-size)/2:0)
    const geometry=`left:${x*10}%;top:${top/7*100}%;--s:${size};--h:${h};`
    piece.style.cssText=geometry
    piece.className=['piece',state||'',tile===false?'clear':'',height?'tower':'',item.attached?'attached':'',
      item.visited?'visited':'',item.hole?'hole':'',item.total?'total':'',tapped===id?'land':''].join(' ')
    const sprite=document.createElement('span')
    sprite.className='figurine'
    const i=objects.indexOf(model)
    if(i>=0)sprite.style.backgroundPosition=`${i%6*20}% ${Math.floor(i/6)*20}%`
    else if(model==='tanya'||model==='minus')sprite.textContent=model==='tanya'?'?':'−'
    if(label!=null&&label!==''&&model!=='minus'){
      const badge=document.createElement('span')
      badge.className='badge '+(state||'')+(item.attached||balance&&state==='selected'?' small':'')+(item.total?' total':'')
      badge.style.cssText=geometry
      badge.textContent=label
      badges.append(badge)
      piece.classList.add('numbered')
    }
    piece.append(sprite)
    controls.append(piece)
    const display={...item,element:sprite}
    if(model==='roket'&&flight&&tapped&&!reduced){
      const next=items[items.indexOf(item)+1]
      const factor=flight.chosen>flight.answer?Math.min(1.28,(9.57-x)/(next.x-x)):.54
      display.fly={dx:(next.x-x)*factor/10,dy:(next.y-y)*factor/7}
      piece.style.setProperty('--flight-x',(next.x-x)*factor+'')
      piece.style.setProperty('--flight-y',(next.y-y)*factor+'')
      piece.classList.add('fly')
    }
    return display
  })
  field.querySelector('.pieces').replaceChildren(controls)
  field.querySelector('.badges').replaceChildren(badges)
  return result
}

// The ghost moves between real DOM centres, without playing a turn for the child.
export function illustrate(field,{from,to},reduced){
  const layer=field.querySelector('.arc-path')
  layer.replaceChildren()
  for(const piece of field.querySelectorAll('.show-from,.show-to'))piece.classList.remove('show-from','show-to')
  if(!from)return
  const find=id=>field.querySelector('[data-piece="'+id+'"]')
  const a=find(from),b=to&&find(to)
  a?.classList.add('show-from')
  b?.classList.add('show-to')
  if(!a||!b)return
  const path=`M${a.offsetLeft} ${a.offsetTop} L${b.offsetLeft} ${b.offsetTop}`
  layer.setAttribute('viewBox',`0 0 ${field.clientWidth} ${field.clientHeight}`)
  layer.innerHTML=`<path d="${path}" stroke="#155182" stroke-width="6" fill="none" stroke-dasharray="2 11" stroke-linecap="round"/>
    <path d="${path}" stroke="#fff193" stroke-width="3.5" fill="none" stroke-dasharray="2 11" stroke-linecap="round"/>`
  if(!reduced)layer.innerHTML+=`<circle r="9" stroke="white" stroke-width="3" fill="#ff9931"><animateMotion dur="1.25s" repeatCount="3" fill="freeze" path="${path}"/></circle>`
}

// For tap/keyboard play, make the path from a pack or pattern choice visible.
// The 2D fallback also shows the same moves the Three.js renderer interpolates.
export function animateMove(field,game,id,old,items){
  if(!field.animate)return
  const flat=field.dataset.mode==='2d'
  const start=old.find(p=>p.id===id)
  const source=game==='pasar'&&id.startsWith('pick')||game==='pola'&&id.startsWith('pilih')
  if(!source&&!flat)return
  const w=field.clientWidth/10,h=field.clientHeight/7
  for(const item of items){
    const previous=old.find(p=>p.id===item.id)
    const deliver=source&&(game==='pasar'
      ?item.id.startsWith('order')&&item.model===start.model
      :item.hole&&item.model!==previous.model)
    const transport=flat&&(game==='laut'&&item.model==='kapal'||game==='angkasa'&&item.model==='roket')
    const from=deliver?start:transport?old.find(p=>p.model===item.model):previous
    if(!from)continue
    const dx=(from.x-item.x)*w,dy=(from.y-item.y)*h
    if(!dx&&!dy)continue
    const sprite=item.element
    let flying=sprite
    if(deliver){
      flying=document.createElement('i')
      flying.className='arc-package'
      flying.style.cssText=`left:${item.x*10}%;top:${item.y*100/7}%;background-position:${sprite.style.backgroundPosition}`
      field.append(flying)
    }
    const animation=flying.animate([
      {translate:`${dx}px ${dy}px`,scale:.78},
      {translate:`${dx*.47}px ${dy*.47-h*.44}px`,scale:1.05,offset:.45},
      {translate:'0 0',scale:deliver?.65:1}
    ],{duration:380,easing:'ease-out'})
    if(deliver)animation.onfinish=animation.oncancel=()=>flying.remove()
  }
}
