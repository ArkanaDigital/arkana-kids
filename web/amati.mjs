// Keep cause and effect in the scene. Both renderers use the same measurements.
function basket(box,slot,count) {
  const {goal,total,stack}=box
  const percent=amount=>100*amount/goal+'%'
  // Each segment is one pack. Extra units remain visible beyond the last cell.
  let sum=0
  const strips=stack.map((v,i)=>{
    const width=Math.min(v,Math.max(0,goal-sum))
    sum+=v
    return width?`<i style="width:${percent(width)}" class="pack-${i%2}"></i>`:''
  }).join('')
  const delta=total-goal
  return `<div class="order-meter" style="left:${slot.x*10}%;width:${count===2?39:88/count}%;--cell:${goal<=12?percent(1):'100%'}">
    <div class="goods">${strips}</div>
    ${delta>0?' <b>+'+delta+'</b>':delta===0?'<b class="exact">✓</b>':''}
    <em></em></div>`
}
function ruler({heights,goal,highest},i,x,count){
  const percent=n=>100*n/highest+'%'
  const value=heights[i],target=goal[i]
  return `<div class="castle-ruler" style="left:${x*10-44/count}%;--step:${percent(1)}">
    <i style="height:${percent(value)}" class="${value===target?'exact':value>target?'over':''}"></i>
    <em></em><b style="bottom:${percent(target)}"></b></div>`
}
export function observe(field,{items,baskets,castle}){
  const layer=field.querySelector('.badges')
  if(baskets)layer.insertAdjacentHTML('beforeend',baskets.map((b,i)=>basket(b,items[i],baskets.length)).join(''))
  if(castle)layer.insertAdjacentHTML('beforeend',castle.heights.map((_,i)=>ruler(castle,i,items[i].x,castle.heights.length)).join(''))
}
export function preview(field,view,item,dy){
  const {baskets,castle,items}=view
  if(!baskets&&!castle)return
  const index=Number(item?.id.slice(-1))
  if(castle){
    const down=dy>0
    const reverse=items.find(v=>v.id==='down'+index)
    const moving=item&&Math.abs(dy)>.35&&!(down?reverse.disabled:item.disabled)
    field.querySelectorAll('.castle-ruler em').forEach((mark,j)=>{
      const diff=moving?castle.influence[index][j]*(down?-1:1):0
      mark.hidden=!diff
      if(!diff)return
      const next=castle.heights[j]+diff
      mark.style.bottom=100*next/castle.highest+'%'
      mark.textContent=(diff>0?'+':'−')+Math.abs(diff)
    })
  }else{
    field.querySelectorAll('.order-meter em').forEach((mark,j)=>{
      const {stack,goal,total}=baskets[j]
      mark.hidden=!item||items[j].model!==item.model
      if(mark.hidden)return
      const next=total+(item.id.startsWith('pick')?Number(item.label):-stack.at(-1))
      mark.style.left=Math.min(100,100*next/goal)+'%'
      mark.textContent=next>goal?'+'+(next-goal):next
    })
  }
}
