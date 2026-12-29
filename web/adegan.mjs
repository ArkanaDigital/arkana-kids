import {timbangan,weigh} from './timbangan.mjs'
import {orbit,fly} from './roket.mjs'
import {jejak} from './jejak.mjs'
import {observe} from './amati.mjs'
import {persona} from './hidup.mjs'
import {objects} from './objek.mjs'

export const guides={
  laut:'kapal',angkasa:'roket',pasar:'apel',kereta:'kereta',
  ingatan:'kado',kastel:'kastel',timbang:'lonceng',pola:'permata'
}
export function scenery(game){
  switch(game){
    case 'timbang':return timbangan()
    case 'kereta':return '<div class="rail"></div>'
    case 'angkasa':return orbit()
    case 'pasar':return '<div class="shelf"></div><div class="tray"></div>'
    case 'pola':return '<div class="mat"></div>'
    case 'kastel':return '<div class="wall"></div>'
    default:return ''
  }
}


export function drawPieces(field,view,tapped,won,reduced,tone){
  const {balance}=view
  if(view.fuel)fly(field,view.fuel)
  field.querySelector('.arc-package')?.remove()
  const tilt=balance?Math.max(-1,Math.min(1,(balance.left-balance.right)/balance.left)):0
  field.style.setProperty('--slope',tilt)
  const items=balance?weigh(field,view,tilt):view.items
  const game=field.closest('[data-game]').dataset.game
  const tappedItem=items.find(item=>item.id===tapped)
  const fill=/^fill(\d)-(\d)$/.exec(tapped||'')
  const swap=/^swap(\d)-(\d)$/.exec(tapped||'')
  const correction=tone==='retry'||tone==='heavy'
  const controls=document.createDocumentFragment(),badges=document.createDocumentFragment()
  const result=items.map(item=>{
    const {id,model,x,y,size,state,label,disabled,tile,height}=item
    const piece=document.createElement('button')
    piece.type='button'
    piece.dataset.piece=id
    piece.dataset.object=model
    piece.disabled=!!disabled||won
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
    const actor=game==='laut'&&model==='kapal'||game==='angkasa'&&model==='roket'
    const receiving=game==='pasar'&&id.startsWith('order')&&tappedItem?.model===model||
      game==='kastel'&&id.startsWith('pick')&&tapped==='down'+id.slice(-1)||
      /^tukar/.test(tapped)&&id.startsWith('pola')&&tapped.slice(5).includes(id.slice(4))||
      game==='pasar'&&/^ambil/.test(tapped)&&id.startsWith('order')&&model===items.find(s=>s.id==='pick'+tapped.slice(-1))?.model||
      game==='kastel'&&id.startsWith('pick')&&view.castle.influence[Number(tapped?.slice(-1))]?.[id.slice(-1)]>0||
      fill&&id==='pola'+fill[2]||swap&&id.startsWith('gerbong')&&swap.slice(1).includes(id.slice(-1))
    const reacts=tapped&&(id===tapped||receiving||actor||state==='danger'||
      game==='timbang'&&(id==='pan0'||state==='selected'))
    const mood=won?'win':reacts?(correction?'heavy':'land'):'idle'
    if(i>=0){
      sprite.style.backgroundPosition=`${i%6*20}% ${Math.floor(i/6)*20}%`
      sprite.innerHTML=persona(model,mood)
      piece.dataset.mood=mood
    }
    else if(model==='tanya'||model==='minus')sprite.textContent=model==='tanya'?'?':'−'
    if(label!=null&&label!==''&&model!=='minus'){
      const badge=document.createElement('span')
      badge.dataset.labelFor=id
      badge.className='badge '+(state||'')+(item.attached||balance&&state==='selected'?' small':'')+(item.total?' total':'')
      badge.style.cssText=geometry
      badge.textContent=label
      badges.append(badge)
      piece.classList.add('numbered')
    }
    piece.append(sprite)
    controls.append(piece)
    const display={...item,element:sprite,mood,actor}
    return display
  })
  field.querySelector('.pieces').replaceChildren(controls)
  field.querySelector('.badges').replaceChildren(badges)
  jejak(field,view)
  observe(field,view)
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
      flying.innerHTML=persona(item.model,'drag')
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
